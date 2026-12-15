'use strict';
// Salesradar voor iPad: dezelfde indeling en hetzelfde dashboard als op de Mac, maar zonder server.
// Inloggen gaat met MSAL (authorization code + PKCE), ophalen rechtstreeks bij Microsoft Graph,
// en de mails blijven alleen op dit apparaat (IndexedDB). Het dashboard praat nog steeds met
// "/api/…"; deze laag beantwoordt die verzoeken zelf, zodat de layout en functies gelijk blijven.
(() => {
  const CFG = {
    clientId: '63972bda-e93b-4b13-9f0f-f401c812404e',
    tenant: 'f7964415-e9b4-4a90-a04e-696bb7cefe00',
    mailbox: 'sales@icu-it.nl',
    eigenDomeinen: ['icu-it.nl'],
    tijden: '07:00,13:00',
    startDagen: 365,
    bewaarDagen: 400,
  };
  const SCOPES = ['https://graph.microsoft.com/Mail.Read', 'https://graph.microsoft.com/Mail.Read.Shared'];
  const SR = window.SR;                         // indeling, dubbel-herkenning en planner (uit salesradar.js)
  const TEST = window.__SR_TEST__ || null;      // alleen voor de automatische controle

  // ───────── opslag op dit apparaat (IndexedDB) ─────────
  let db = { laatsteOphaal: null, laatsteNieuw: null, laatsteOntvangen: null, mails: {} };
  const idb = () => new Promise((ok, nee) => {
    const r = indexedDB.open('salesradar', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => ok(r.result); r.onerror = () => nee(r.error);
  });
  async function leesOpslag() {
    try {
      const d = await idb();
      const v = await new Promise((ok, nee) => { const q = d.transaction('kv').objectStore('kv').get('db'); q.onsuccess = () => ok(q.result); q.onerror = () => nee(q.error); });
      if (v && v.mails) db = v;
    } catch (e) { console.warn('Opslag niet beschikbaar', e); }
  }
  async function bewaar() {
    try {
      const d = await idb();
      await new Promise((ok, nee) => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(db, 'db'); t.oncomplete = ok; t.onerror = () => nee(t.error); });
    } catch (e) { console.warn('Opslaan mislukt', e); }
  }
  function voegToe(mails, nu = Date.now()) {
    let nieuw = 0;
    for (const m of mails) {
      if (!db.mails[m.id]) nieuw++;
      db.mails[m.id] = m;
      if (!db.laatsteOntvangen || m.received > db.laatsteOntvangen) db.laatsteOntvangen = m.received;
    }
    const grens = new Date(nu - CFG.bewaarDagen * 864e5).toISOString();
    for (const [id, m] of Object.entries(db.mails)) if (m.received < grens) delete db.mails[id];
    db.laatsteOphaal = new Date(nu).toISOString();
    db.laatsteNieuw = nieuw;
    return nieuw;
  }
  const alle = () => Object.values(db.mails).sort((a, b) => (a.received < b.received ? -1 : 1));
  function ophaalVanaf(nu = Date.now()) {
    const t = db.laatsteOntvangen ? Date.parse(db.laatsteOntvangen) - 864e5 : nu - CFG.startDagen * 864e5;
    return new Date(t).toISOString().replace(/\.\d{3}Z$/, 'Z');
  }

  // ───────── inloggen (MSAL) ─────────
  let pca = null, account = null, loginNodig = false;
  const fout = (message, code) => Object.assign(new Error(message), { code });
  async function startMsal() {
    if (TEST) { account = TEST.account || null; return; }
    pca = new msal.PublicClientApplication({
      auth: { clientId: CFG.clientId, authority: `https://login.microsoftonline.com/${CFG.tenant}`, redirectUri: location.origin + location.pathname },
      cache: { cacheLocation: 'localStorage' },
    });
    await pca.initialize();
    const res = await pca.handleRedirectPromise().catch((e) => { inlogFout = e.message; return null; });
    if (res && res.account) { pca.setActiveAccount(res.account); account = res.account; naInloggen = true; }
    account = account || pca.getActiveAccount() || pca.getAllAccounts()[0] || null;
    if (account) pca.setActiveAccount(account);
  }
  let inlogFout = null, naInloggen = false;
  async function token() {
    if (TEST) { if (!account) throw fout('Inloggen bij Microsoft nodig.', 'login'); return 'test'; }
    if (!account) throw fout('Inloggen bij Microsoft nodig.', 'login');
    try { return (await pca.acquireTokenSilent({ scopes: SCOPES, account })).accessToken; }
    catch (e) { loginNodig = true; throw fout('Opnieuw inloggen bij Microsoft nodig.', 'login'); }
  }
  async function login() {
    if (TEST) return;
    await pca.loginRedirect({ scopes: SCOPES, loginHint: CFG.mailbox, prompt: 'select_account' });
  }

  // ───────── ophalen bij Microsoft Graph ─────────
  async function graph(url, poging = 0) {
    const r = await (TEST ? TEST.graph(url) : fetchOrigineel(url, { headers: { Authorization: `Bearer ${await token()}`, Prefer: 'outlook.body-content-type="text"' } }));
    if (r.status === 429 || r.status === 503) {
      if (poging >= 5) throw fout('Microsoft Graph blijft "te druk" melden.', 'net');
      await new Promise(ok => setTimeout(ok, Number(r.headers.get('retry-after') || 10) * 1000));
      return graph(url, poging + 1);
    }
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && poging === 0) { loginNodig = true; throw fout('Opnieuw inloggen bij Microsoft nodig.', 'login'); }
    if (!r.ok) {
      const m = (j.error && j.error.message) || r.statusText;
      if (r.status === 403 || r.status === 404) throw fout(`Geen toegang tot ${CFG.mailbox}: ${m}. Log in als ${CFG.mailbox}.`, 'toegang');
      throw fout(`Microsoft Graph: ${m}`, 'graph');
    }
    return j;
  }
  async function haalMails(sinds) {
    const sel = 'id,subject,from,receivedDateTime,body,webLink,isDraft';
    let url = `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(CFG.mailbox)}/messages` +
      `?$filter=${encodeURIComponent(`receivedDateTime ge ${sinds}`)}&$orderby=receivedDateTime asc&$select=${sel}&$top=50`;
    const uit = [];
    while (url) {
      const j = await graph(url);
      for (const m of j.value || []) {
        if (m.isDraft) continue;
        uit.push({
          id: m.id, subject: m.subject || '', received: m.receivedDateTime, webLink: m.webLink,
          from: { name: m.from && m.from.emailAddress && m.from.emailAddress.name, address: m.from && m.from.emailAddress && m.from.emailAddress.address },
          body: String((m.body && m.body.content) || '').slice(0, 20000),
        });
      }
      url = j['@odata.nextLink'] || null;
    }
    return uit;
  }

  let bezig = false, foutStatus = null, laatsteNieuw = null;
  // Gepubliceerde versie (buiten de cache om): hoger dan SR_VERSIE = de app op het beginscherm draait nog een oude kopie
  let laatsteVersie = null;
  fetch('VERSION', { cache: 'no-store' }).then(r => (r.ok ? r.text() : null)).then(v => { laatsteVersie = v ? v.trim() : null; }).catch(() => {});
  async function ophalen(reden = 'gepland') {
    if (bezig) return;
    bezig = true;
    try {
      const vanaf = ophaalVanaf();
      const mails = await haalMails(vanaf);
      laatsteNieuw = voegToe(mails);
      await bewaar();
      foutStatus = null; loginNodig = false;
      console.log(reden, mails.length, 'mails,', laatsteNieuw, 'nieuw');
    } catch (e) {
      foutStatus = { time: new Date().toISOString(), message: e.message, code: e.code || null };
    } finally { bezig = false; }
  }
  function tik() {
    if (!account || loginNodig) return;
    if (SR.planner.moetOphalen(Date.now(), db.laatsteOphaal, CFG.tijden)) ophalen();
  }

  // ───────── indeling (zelfde code als op de Mac) ─────────
  let cache = { sleutel: null, rijen: [] };
  const regels = SR.classify.compileer(SR.taxonomie.laad());
  function ingedeeld() {
    const sleutel = `${db.laatsteOphaal}|${Object.keys(db.mails).length}`;
    if (cache.sleutel === sleutel) return cache.rijen;
    const rijen = alle().flatMap(SR.classify.splitsVerzamelmail).map((m) => {
      const c = SR.classify.deelIn(m, { eigenDomeinen: CFG.eigenDomeinen, regels });
      return { id: m.id, verzamel: !!m.verzamel, datum: m.received, onderwerp: m.subject, van: (m.from && (m.from.name || m.from.address)) || '', webLink: m.webLink, body: m.body, ...c };
    });
    SR.dubbel.markeerDubbel(rijen);
    for (const r of rijen) delete r.body;
    cache = { sleutel, rijen };
    return rijen;
  }
  function csv(rijen) {
    const kol = ['datum', 'aanvraag', 'reden', 'onderwerp', 'van', 'kanaal', 'klant', 'klantBron', 'functie', 'gebied', 'profiel', 'harde kennis', 'algemene kennis', 'uren', 'tarief', 'looptijd (mnd)', 'zzp toegestaan', 'sector', 'icu-dienst', 'dubbel'];
    const q = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    return '﻿' + [kol.join(';'), ...rijen.map(r => [r.datum, r.isAanvraag ? 'ja' : 'nee', r.reden, r.onderwerp, r.van, r.kanaal, r.klant, r.klantBron, r.functie, r.gebied, r.profiel,
      r.skills.map(s => s.naam).join(', '), r.algemeen.join(', '), r.uren, r.tarief, r.looptijd, r.zzp, r.sector, r.icuDienst, r.dubbel ? 'ja' : ''].map(q).join(';'))].join('\r\n');
  }
  function data(dagen) {
    const vanaf = new Date(Date.now() - dagen * 864e5).toISOString();
    const r = ingedeeld().filter(x => x.datum >= vanaf);
    const aanvragen = r.filter(x => x.isAanvraag);
    const ingelogd = !!account && !loginNodig;
    const fout = foutStatus || (inlogFout ? { time: new Date().toISOString(), message: inlogFout, code: 'inloggen' } : null);
    return {
      meta: {
        dubbelVenster: 21, versie: window.SR_VERSIE, laatsteVersie, mailbox: CFG.mailbox, dagen, laatsteOphaal: db.laatsteOphaal,
        laatsteNieuw: laatsteNieuw ?? db.laatsteNieuw ?? null, bezig, fout,
        achter: !!db.laatsteOphaal && SR.planner.moetOphalen(Date.now(), db.laatsteOphaal, CFG.tijden),
        volgendeOphaal: new Date(SR.planner.volgende(Date.now(), CFG.tijden)).toISOString(), ophaalTijd: CFG.tijden,
        icuGebieden: SR.taxonomie.laad().icuGebieden, auth: { mode: 'device', ingelogd, login: null },
        eersteMail: (alle()[0] || {}).received || null, mailsInPeriode: r.length, geenAanvraag: r.length - aanvragen.length,
      },
      aanvragen: aanvragen.map(({ reden, ...x }) => x),
    };
  }

  // ───────── "/api/…" beantwoorden in plaats van een server ─────────
  const fetchOrigineel = window.fetch.bind(window);
  const klaar = (async () => {
    await leesOpslag();
    await startMsal();
    if (naInloggen) ophalen('na inloggen'); else tik();
    setInterval(tik, 5 * 60e3);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') tik(); });
  })().catch((e) => { inlogFout = e.message; });
  const json = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: { 'Content-Type': 'application/json' } });
  window.fetch = async (u, o = {}) => {
    const url = new URL(String(u), location.href);
    if (url.origin !== location.origin || !/\/api\//.test(url.pathname)) return fetchOrigineel(u, o);
    await klaar;
    const pad = url.pathname.replace(/^.*\/api\//, '');
    const dagen = Math.min(Math.max(Number(url.searchParams.get('dagen') || 182), 1), CFG.bewaarDagen);
    if (pad === 'data') return json(data(dagen));
    if (pad === 'refresh') { if (account && !loginNodig) ophalen('handmatig'); else login(); return json({ ok: true }, 202); }
    if (pad === 'login') { login(); return json({ ok: true }); }
    return json({ error: 'onbekend' }, 404);
  };

  // CSV: zelf maken en aanbieden (geen server om naar te linken)
  document.addEventListener('click', async (e) => {
    const a = e.target.closest('#csv');
    if (!a) return;
    e.preventDefault();
    await klaar;
    const dagen = Number(new URL(a.href, location.href).searchParams.get('dagen') || 182);
    const vanaf = new Date(Date.now() - dagen * 864e5).toISOString();
    const blob = new Blob([csv(ingedeeld().filter(r => r.datum >= vanaf && r.isAanvraag))], { type: 'text/csv;charset=utf-8' });
    const l = document.createElement('a');
    l.href = URL.createObjectURL(blob); l.download = `salesradar-${dagen}d.csv`;
    document.body.appendChild(l); l.click(); l.remove();
    setTimeout(() => URL.revokeObjectURL(l.href), 60e3);
  }, true);

  window.SR_IPAD = { ophalen, login, klaar, _db: () => db };
})();
