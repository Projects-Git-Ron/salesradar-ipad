/* Salesradar 1.4.7 — gebundeld uit broncode/src door ipad/bouw.js; niet met de hand wijzigen */
(() => {
const __stub = { fs: { readFileSync() { throw new Error('geen bestand'); } }, path: { join: (...a) => a.join('/'), resolve: () => '' } };
const __def = {}, __mod = {};
const __req = (n) => { n = n.replace(/^\.\//, ''); if (__stub[n]) return __stub[n]; if (!__mod[n]) { const m = { exports: {} }; __mod[n] = m; __def[n](m, m.exports, __req, ''); } return __mod[n].exports; };
__def["taxonomie"] = function (module, exports, require, __dirname) {
'use strict';
// Woordenlijsten voor de indeling van aanvragen. Uitbreiden zonder code te wijzigen kan via
// taxonomie.json in de build-map (zie README): die wordt hier bovenop gelegd.
const fs = require('fs');
const path = require('path');

// Expertisegebieden met hun harde kennis (technologieën/producten). Elke term is een regex-fragment
// (hoofdletterongevoelig, met woordgrenzen). Eerste term is ook de weergavenaam.
// Let op: '|' scheidt varianten, ook binnen haakjes. Zet dus geen '|' in een (?!…)-uitzondering, maar schrijf (?!a)(?!b).
const GEBIEDEN = {
  // ── Dienstlijnen van ICU IT (www.icu-it.nl: Mainframe & Linux Systems, Cloud Computing, Container Platforms,
  //    DevOps & Automation, Data Management, middleware/API's (ACCESS), Enterprise IT Solutions, Security, Service Operations)
  'Mainframe & Linux': ['z/?OS', 'COBOL', 'CICS', 'JCL', 'IMS', 'PL/I|PL1', 'RACF', 'Natural/?Adabas|Adabas', 'Mainframe', 'z/?VM|zLinux|Linux on Z',
                        'RHEL|Red ?Hat Enterprise Linux|Red ?Hat(?! ?OpenShift)(?! ?Ansible)(?! ?Satellite)(?! ?JBoss)(?! ?AMQ)(?! ?Fuse)(?! ?Quay)(?! ?3scale)(?! ?Integration)(?! ?Middleware)(?! ?Developer)(?! ?Single Sign)(?! ?SSO)(?! ?Process)(?! ?Decision)(?! ?Data Grid)(?! ?Advanced Cluster)(?! ?ACM)(?! ?ACS)(?! ?Service Mesh)(?! ?Cloud)(?! ?Summit)',
                        'Linux', 'SUSE|SLES', 'Ubuntu', 'Debian', 'CentOS', 'Rocky ?Linux', 'AlmaLinux|Alma ?Linux', 'Oracle ?Linux|OEL', 'Fedora',
                        'AIX', 'Unix', 'Solaris'],
  'Cloud computing': ['Azure', 'AWS|Amazon Web Services', 'GCP|Google Cloud', 'VMware|vSphere', 'Nutanix', 'private cloud', 'hybrid cloud|hybride cloud|multicloud|multi-cloud'],
  'Containerplatforms': ['OpenShift', 'Kubernetes|k8s', 'Docker', 'Helm', 'Rancher', 'Tanzu', 'containerplatform|container ?platform'],
  'DevOps & automatisering': ['Ansible', 'Terraform', 'Jenkins', 'GitLab', 'GitHub( Actions)?', 'Azure DevOps', 'ArgoCD|Argo CD', 'Tekton', 'Puppet', 'Chef', 'CI/CD', 'Bash|shell ?scripting', 'PowerShell'],
  'Data management & databases': ['Db2|DB2', 'Oracle(?! E-?Business)(?! ?Linux)', 'SQL Server|MSSQL', 'PostgreSQL|Postgres', 'MySQL|MariaDB', 'MongoDB', 'Cosmos ?DB', 'Informix', 'Sybase', 'Redis', 'IMS DB', 'data ?pipelines?', 'ETL'],
  'Middleware, API\'s & integratie': ['IBM MQ|MQSeries|WebSphere MQ', 'WebSphere', 'Kafka', 'TIBCO', 'MuleSoft', 'BizTalk', 'IBM ACE|App Connect|IIB', 'API ?Management|Apigee', 'REST ?API|API-first|API ?development', 'microservices?', 'JBoss|WildFly', 'Tomcat', 'DataPower', 'z/?OS Connect', 'Pulsar|Apache Pulsar', 'event[- ]?streaming', 'RabbitMQ', 'NiFi|Apache NiFi'],
  'Enterprise IT solutions': ['Java', '\.NET|dotnet|C#', 'Python', 'JavaScript|TypeScript', 'React', 'Angular', 'Vue\.?js', 'Node\.?js', 'Spring( Boot)?', 'Golang|Go developer', 'Kotlin', 'PHP', 'OutSystems|Mendix', 'Robot Framework', 'JMeter', 'Selenium', 'Cypress', 'Playwright', 'testautomatisering|test automation',
                              'Power ?BI', 'Databricks', 'Snowflake', 'Informatica', 'Qlik', 'Tableau', 'SAS', 'Spark', 'Data ?Factory', 'dbt', 'Synapse'],
  'Security': ['CISSP', 'CISM', 'SIEM', 'Splunk', 'IAM|Identity( and|&) Access', 'CyberArk', 'SailPoint', 'Fortinet|FortiGate', 'Palo Alto', 'ISO ?27001', 'BIO', 'SOC', 'Pentest(ing)?', 'zero ?trust', 'Keycloak', 'OpenText Identity|NetIQ', 'Application Security|AppSec'],
  'Service operations & monitoring': ['Dynatrace', 'Grafana', 'Prometheus', 'Elastic|ELK', 'Zabbix', 'Nagios', 'SCOM', 'Tivoli', 'Instana', 'performance ?tuning', 'capacity ?management'],
  // ── Buiten het ICU-portfolio
  'ERP & bedrijfsapplicaties': ['SAP', 'ABAP', 'S/4 ?HANA', 'Dynamics 365|Dynamics', 'Salesforce', 'ServiceNow', 'TOPdesk', 'Oracle E-?Business'],
  'Netwerk': ['Cisco', 'Juniper', 'CCNA|CCNP|CCIE', 'SD-?WAN', 'Firewall', 'Load ?balancer|Load ?balancing|F5', 'Aruba', 'DNS|DHCP'],
  'Werkplek & Microsoft 365': ['Microsoft 365|Office 365|M365', 'Intune', 'Active Directory|Entra( ID)?', 'Exchange', 'SharePoint', 'Citrix', 'Windows Server', 'SCCM|MECM', 'Power Platform|Power Apps|Power Automate'],
  'Informatiebeheer & DIV': ['Corsa', 'Mozard', 'Decos', 'OpenText', 'Verseon', 'Djuma', 'JOIN Zaak', 'Zaakgericht werken|zaaksysteem'],
};

// Welke gebieden horen bij de diensten van ICU IT (de rest telt als 'buiten portfolio').
const ICU_GEBIEDEN = ['Mainframe & Linux', 'Cloud computing', 'Containerplatforms', 'DevOps & automatisering', 'Data management & databases',
  'Middleware, API\'s & integratie', 'Enterprise IT solutions', 'Security', 'Service operations & monitoring'];


// Functies (rollen). Volgorde telt: specifieke rollen eerst.
const FUNCTIES = {
  // Volgorde telt: bij meerdere treffers in de functietitel wint de bovenste (specifiek vóór algemeen).
  'DBA / databasespecialist': ['DBA', 'database ?(beheerder|administrator|specialist|engineer|ontwikkelaar|developer)'],
  'Mainframe specialist': ['mainframe ?(specialist|engineer|beheerder|developer|programmeur)', 'COBOL ?(developer|programmeur)', 'systeemprogrammeur'],
  'Platform / DevOps engineer': ['devops ?engineer', 'platform ?engineer', 'site reliability|SRE', 'OpenShift ?(engineer|specialist|beheerder)', 'kubernetes ?(engineer|specialist)'],
  'Cloud engineer': ['cloud ?(engineer|specialist|consultant)', 'azure ?(engineer|specialist)', 'aws ?(engineer|specialist)'],
  'Middleware engineer': ['middleware ?(engineer|specialist|beheerder|developer)', 'integratie ?(specialist|developer|engineer)', 'MQ ?(specialist|engineer)'],
  'Security specialist': ['security ?(specialist|engineer|officer|consultant|analist|analyst)', 'CISO', 'SOC ?analist'],
  'Architect': ['architect'],
  'Data engineer / analist': ['data ?(engineer|analist|analyst|scientist|specialist)', 'BI ?(specialist|developer|consultant)'],
  'Product owner': ['product ?owner', 'PO'],
  'Scrum master / agile coach': ['scrum ?master', 'agile ?coach', 'release ?train ?engineer|RTE'],
  'Projectmanager': ['project ?(manager|leider)', 'programma ?manager', 'PMO'],
  'Tester / QA': ['test ?(er|engineer|analist|manager|automation|automatisering|coördinator|coordinator)', 'tester', 'QA', 'quality ?assurance'],
  'Developer': ['developer', 'ontwikkelaar', 'programmeur', 'software ?engineer', 'full[- ]?stack', 'back[- ]?end', 'front[- ]?end'],
  'Systeem- / applicatiebeheerder': ['systeem ?beheerder', 'system ?administrator', 'linux ?(beheerder|engineer|specialist)', 'unix ?(beheerder|engineer)', 'applicatie ?beheerder', 'technisch ?applicatiebeheerder|TAB', 'middleware ?beheerder', 'infra(structuur)? ?(specialist|engineer|beheerder)'],
  'Netwerkbeheerder': ['netwerk ?(beheerder|engineer|specialist|architect)', 'network ?engineer'],
  'Werkplekspecialist': ['werkplek ?(specialist|beheerder|engineer)', 'workplace', 'servicedesk|service ?desk'],
  'Functioneel beheerder': ['functioneel ?beheerder', 'functional ?administrator'],
  'DIV / informatiebeheer': ['DIV', 'documentaire ?informatievoorziening', 'document ?management ?(medewerker|specialist)', 'informatiebeheerder', 'archivaris'],
  'Project engineer': ['project ?engineer'],
  'Business- / informatieanalist': ['business ?analist|business ?analyst', 'informatie ?analist', 'requirements ?engineer'],
  'Adviseur / consultant': ['adviseur', 'consultant'],
};

// Algemene (zachte) kennis en methodes: tellen mee in de verhouding harde ↔ algemene kennis.
const ALGEMEEN = [
  'communicatief|communicatieve|communicatievaardig\\w*', 'stakeholder ?management', 'teamspeler|team ?player', 'proactief|proactieve', 'zelfstandig',
  'analytisch', 'klantgericht|klantgerichte', 'resultaatgericht|resultaatgerichte', 'flexibel', 'samenwerken|samenwerking', 'overtuigingskracht',
  'Agile', 'Scrum', 'SAFe', 'Prince ?2', 'ITIL', 'Kanban', 'BiSL', 'ASL', 'TOGAF', 'Lean',
  'coachend', 'verbinder', 'helikopterview', 'leergierig', 'nauwkeurig', 'stressbestendig',
];

// Bemiddelaars/brokers: afzenders die aanvragen doorsturen namens een eindklant. Match op e-maildomein.
const BEMIDDELAARS = {
  'striive': 'Striive', 'headfirst': 'Headfirst', 'hfgroup': 'Headfirst', 'bloqs': 'Bloqs', 'myler': 'Myler',
  'circle8': 'Circle8', 'harveynash': 'Harvey Nash', 'yacht': 'Yacht', 'randstad': 'Randstad', 'hays': 'Hays',
  'brainnet': 'Brainnet', 'nidap': 'Nidap', 'flextender': 'Flextender', 'between': 'Between',
  'inhuurdesk': 'Inhuurdesk', 'werkenvoornederland': 'Werken voor Nederland', 'mercell': 'Mercell',
  'negometrix': 'Negometrix', 'magnit': 'Magnit', 'sourcepower': 'SourcePower', 'tenderned': 'TenderNed', 'magnitglobal': 'Magnit', 'ctac': 'Ctac',
  'linkedin': 'LinkedIn', 'freelance': 'Freelance.nl', 'computerfutures': 'Computer Futures',
  'itrockstars': 'IT Rockstars', 'synprofs': 'Synprofs', 'ukomst': 'Ukomst', 'sevenstars': 'Seven Stars', 'needstaffing': 'Need Staffing', 'need staffing': 'Need Staffing',
  'ncim': 'NCIM', 'harvey nash': 'Harvey Nash', 'brightfox': 'Brightfox', 'interimnetwerk': 'Interim Netwerk', 'jobdigger': 'Jobdigger', 'onlyhuman': 'Only Human',
};

// Organisatiepatronen om een eindklant in tekst te herkennen (veel aanvragen komen uit de publieke sector).
const ORG_PATRONEN = [
  'Gemeente [A-Z][\\w\'’-]+(?: [A-Z][\\w-]+)?', 'Provincie [A-Z][\\w-]+(?:[- ][A-Z][\\w-]+)?', 'Ministerie van [A-Z][\\w]+(?:,? (?:[A-Z][\\w]+|en|van|voor))*',
  'Waterschap [A-Z][\\w-]+(?: [A-Z][\\w-]+)?', 'Hoogheemraadschap [\\w -]{3,40}?(?=[,.\\n]|$)',
  'Belastingdienst', 'UWV', 'SVB', 'DUO', 'Rijkswaterstaat', 'Politie', 'Defensie', 'RIVM', 'CJIB', 'Kadaster', 'KvK|Kamer van Koophandel',
  'Instituut Mijnbouwschade Groningen|IMG', 'Havenbedrijf Rotterdam|Port of Rotterdam', 'Nederlandse Zorgautoriteit|NZa', 'Hogeschool [A-Z][\\w-]+|[A-Z][\\w-]+ Hogeschool', 'Universiteit [A-Z][\\w-]+', 'Digitale Werkomgeving Rijk|DWR', 'Dienst [Uu]itvoering Onderwijs', 'APG', 'Kerndepartement [A-Z][\\w&-]+', 'EZK', 'BZK', 'VWS', 'OCW', 'LNV', 'IenW|I&W', 'JenV|J&V', 'Logius', 'SSC-ICT', 'DICTU', 'RvIG', 'IND', 'CBS', 'Rijksoverheid', 'DJI', 'Justis', 'RDW', 'ProRail', 'NS', 'KLM', 'Schiphol',
  'Rabobank', 'ING', 'ABN ?AMRO', 'De Volksbank', 'Achmea', 'NN Group|Nationale-Nederlanden', 'a\\.s\\.r\\.|ASR', 'APG', 'PGGM', 'Aegon',
  'Alliander', 'Enexis', 'Stedin', 'TenneT', 'Vattenfall', 'Eneco', 'KPN', 'VodafoneZiggo', 'Philips', 'ASML', 'Shell', 'Ahold( Delhaize)?',
  'UMC Utrecht|UMCU', 'Erasmus MC', 'Amsterdam UMC', 'Radboudumc', 'LUMC', 'Maastricht UMC\\+?', 'UMCG',
];

// Varianten van dezelfde klant samenvoegen: [regex, naam]
const KLANT_NORMEN = [
  ['Economische Zaken|\\bEZK\\b', 'Ministerie van EZK'], ['Binnenlandse Zaken|\\bBZK\\b', 'Ministerie van BZK'],
  ['Volksgezondheid|\\bVWS\\b', 'Ministerie van VWS'], ['Onderwijs, Cultuur|\\bOCW\\b', 'Ministerie van OCW'],
  ['Landbouw|\\bLNV\\b', 'Ministerie van LNV'], ['Infrastructuur en Waterstaat|\\bIenW\\b|\\bI&W\\b', 'Ministerie van IenW'],
  ['Justitie en Veiligheid|\\bJenV\\b|\\bJ&V\\b', 'Ministerie van JenV'], ['Mijnbouwschade|^IMG$', 'Instituut Mijnbouwschade Groningen'],
  ['^SSC-?ICT', 'SSC-ICT'], ['Dienst uitvoering Onderwijs|^DUO$', 'DUO'], ['^NZa$|Zorgautoriteit', 'Nederlandse Zorgautoriteit'], ['^Saxion', 'Saxion Hogeschool'], ['Port of Rotterdam', 'Havenbedrijf Rotterdam'], ['^(Ministerie van )?Defensie$', 'Ministerie van Defensie'], ['^Belastingdienst', 'Belastingdienst'], ['^UWV', 'UWV'],
];

const FREEMAIL = /^(gmail|hotmail|outlook|live|yahoo|icloud|me|ziggo|kpnmail|kpnplanet|planet|home|xs4all|hetnet|chello|upcmail|casema)\./i;

function eigen(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return {}; }
}

/** Leest de standaardlijsten en legt taxonomie.json (in de build-map) eroverheen. */
function laad(root = path.resolve(__dirname, '..')) {
  const x = eigen(path.join(root, 'taxonomie.json'));
  const gebieden = { ...GEBIEDEN };
  for (const [g, termen] of Object.entries(x.gebieden || {})) gebieden[g] = [...(gebieden[g] || []), ...termen];
  const functies = { ...FUNCTIES };
  for (const [f, termen] of Object.entries(x.functies || {})) functies[f] = [...(functies[f] || []), ...termen];
  return {
    gebieden, functies,
    icuGebieden: [...ICU_GEBIEDEN, ...(x.icuGebieden || [])],
    algemeen: [...ALGEMEEN, ...(x.algemeen || [])],
    bemiddelaars: { ...BEMIDDELAARS, ...(x.bemiddelaars || {}) },
    orgPatronen: [...ORG_PATRONEN, ...(x.klantpatronen || [])],
    klantNormen: [...KLANT_NORMEN, ...Object.entries(x.klantnormen || {})],
    klantAliassen: x.klantaliassen || {},          // { "gem. utrecht": "Gemeente Utrecht" }
    geenAanvraag: x.geenAanvraag || [],             // extra onderwerpwoorden die nooit een aanvraag zijn
    freemail: FREEMAIL,
  };
}

module.exports = { laad, ICU_GEBIEDEN, GEBIEDEN, FUNCTIES, ALGEMEEN, BEMIDDELAARS };

};
__def["classify"] = function (module, exports, require, __dirname) {
'use strict';
// Deelt één e-mail in: is het een aanvraag, welke functie, expertisegebieden, harde kennis,
// algemene kennis, eindklant, kanaal (bemiddelaar), uren en tarief. Puur regels, geen AI:
// voorspelbaar, snel en te testen. Bijsturen kan via taxonomie.json (zie README).
const { laad } = require('./taxonomie');

const ROL_GEBIED = {
  'DBA / databasespecialist': 'Data management & databases', 'DIV / informatiebeheer': 'Informatiebeheer & DIV',
  'Mainframe specialist': 'Mainframe & Linux', 'Platform / DevOps engineer': 'Containerplatforms', 'Cloud engineer': 'Cloud computing',
  'Middleware engineer': "Middleware, API's & integratie", 'Security specialist': 'Security', 'Developer': 'Enterprise IT solutions',
  'Data engineer / analist': 'Enterprise IT solutions', 'Netwerkbeheerder': 'Netwerk', 'Werkplekspecialist': 'Werkplek & Microsoft 365',
  'Systeem- / applicatiebeheerder': 'Mainframe & Linux',
};

const AANVRAAG_WOORDEN = [
  'aanvraag', 'uitvraag', 'opdracht', 'inhuur', 'inhuuraanvraag', 'vacature', 'functieomschrijving', 'functieprofiel',
  'profiel', 'kandidaat', 'kandidaten', 'cv', "cv's", 'uurtarief', 'tarief', 'startdatum', 'start', 'looptijd', 'verlenging',
  'uur per week', 'uren per week', 'inzet', 'knock-?out', 'eisen', 'wensen', 'gunningscriteria', 'sluitingsdatum',
  'deadline', 'reageren voor', 'aanbieden', 'beschikbaarheid', 'detachering', 'interim', 'freelance', 'zzp',
  'standplaats', 'werklocatie', 'functie', 'rol', 'request', 'assignment', 'position',
];
const GEEN_AANVRAAG = /^(re|antw|aw|sv)\s*:|automatisch antwoord|automatic reply|out of office|afwezig|undeliverable|niet bezorgd|delivery status|leesbevestiging|read receipt|factuur|invoice|herinnering betaling|uitnodiging:|invitation:|geaccepteerd:|accepted:|\bwtta\b|webinar|whitepaper|evenement|nieuwsbrief|newsletter|actie vereist|overgangsregeling|leveranciersportaal|wijziging (?:in )?(?:voorwaarden|tarieven)/i;
const NIEUWSBRIEF = /afmelden|uitschrijven|unsubscribe|nieuwsbrief|newsletter|bekijk deze e-?mail in je browser/i;
const GEHEIM = /vertrouwelijk|anoniem|confidential|niet bekend|onbekend|n\.?t\.?b\.?|nader te bepalen|zie (onder|hieronder|bijlage)|n\.?v\.?t\.?/i;
const VOOR_ZIN = /\b[Vv]oor\s+(?:onze\s+|de\s+|haar\s+)?(?:(?:eind)?opdrachtgever|eindklant|klant|relatie)?\s*((?:een\s+\w+)|[A-Z][^\n.,;:]{1,80}?)\s+(?:zoeken|zoekt|zijn|is|hebben|heeft|op zoek)\b/;
// Tekenen dat de afzender een tussenpartij is (dan is het afzenderdomein NIET de eindklant)
const TUSSENPARTIJ = /onze (?:eind)?opdrachtgever|eindklant|voorkeursleverancier|beste relatie|hi partner|namens (?:onze|de) klant|aanvraagnummer|uw kandidaat|jullie kandida/i;
const KLANT_LABEL = /^[ \t>*•·\-–]*(?:eind ?klant|eindopdrachtgever|klant|opdrachtgever|organisatie|client|end ?client|inlener|inlenende organisatie|aanbestedende dienst|werkgever)(?:\s*[:：]|\t)\s*(.+)$/im;

/** Bouwt een regex voor één term: afkortingen in hoofdletters (PO, QA, ING) hoofdlettergevoelig. */
function termRe(term) {
  const delen = term.split('|');
  const strikt = delen.filter(d => /^[A-Z0-9/+\-.]{2,6}$/.test(d) && !/[a-z]/.test(d));
  const los = delen.filter(d => !strikt.includes(d));
  const b = (s) => `(?<![\\w])(?:${s})(?![\\w])`;
  return {
    los: los.length ? new RegExp(b(los.join('|')), 'i') : null,
    strikt: strikt.length ? new RegExp(b(strikt.join('|'))) : null,
  };
}
const raakt = (r, t) => (r.los && r.los.test(t)) || (r.strikt && r.strikt.test(t));
const naamVan = (term) => term.split('|')[0]
  .replace(/\(\?[!=<][^)]*\)/g, '')      // vooruit/terugkijken weg
  .replace(/\([^)]*\)\?/g, '')           // optionele delen weg: "Spring( Boot)?" -> "Spring"
  .replace(/\[([^\]])[^\]]*\]/g, '$1')       // tekenklasse: "event[- ]?streaming" -> "event-streaming"
  .replace(/\\\./g, '.').replace(/\?/g, '').replace(/[()\\]/g, '').replace(/\s+/g, ' ').trim();

function compileer(tax) {
  const skills = [];
  for (const [gebied, termen] of Object.entries(tax.gebieden)) for (const t of termen) skills.push({ gebied, naam: naamVan(t), re: termRe(t) });
  const functies = Object.entries(tax.functies).map(([naam, termen]) => ({ naam, re: termen.map(termRe) }));
  const algemeen = tax.algemeen.map(t => ({ naam: naamVan(t), re: termRe(t) }));
  const org = new RegExp(`(?<![\\w])(${tax.orgPatronen.join('|')})(?![\\w])`);
  const aanvraag = new RegExp(`(?<![\\w])(${AANVRAAG_WOORDEN.join('|')})(?![\\w])`, 'gi');
  const geenExtra = tax.geenAanvraag.length ? new RegExp(tax.geenAanvraag.join('|'), 'i') : null;
  const aliassen = Object.fromEntries(Object.entries(tax.klantAliassen).map(([k, v]) => [k.toLowerCase(), v]));
  const normen = tax.klantNormen.map(([re, naam]) => [new RegExp(re, 'i'), naam]);
  return { tax, skills, functies, algemeen, org, aanvraag, geenExtra, aliassen, normen };
}

let STANDAARD = null;
function regels() { return STANDAARD || (STANDAARD = compileer(laad())); }

function domeinVan(adres = '') { return String(adres).toLowerCase().split('@')[1] || ''; }

function bemiddelaar(domein, tax, naam = '') {
  const n = String(naam).toLowerCase();
  for (const [sleutel, b] of Object.entries(tax.bemiddelaars)) if (domein.includes(sleutel) || (n && n.includes(sleutel))) return b;
  return null;
}

function netjes(s) {
  return s.replace(/\s+/g, ' ').replace(/[*_]+/g, '').split(/\s+[-–|]\s+|\s*\(|\s*;|\s{2,}/)[0].replace(/[.,:;]+$/, '').trim().slice(0, 60);
}

function normaliseer(klant, R) {
  if (!klant) return klant;
  const a = R.aliassen[klant.toLowerCase()];
  if (a) return a;
  klant = klant.replace(/\s+(en|van|voor|de)$/i, '');
  if (/^[A-Z\s-]{6,}$/.test(klant)) klant = klant.toLowerCase().replace(/(^|[\s-])\w/g, c => c.toUpperCase());   // "DEFENSIE" -> "Defensie"
  for (const [re, naam] of R.normen) if (re.test(klant)) return naam;
  return klant.replace(/^gem\.?\s+/i, 'Gemeente ').replace(/^(gemeente|provincie|waterschap|ministerie)\b/i, w => w[0].toUpperCase() + w.slice(1).toLowerCase());
}

/** Eindklant: 1) een veld "Klant:/Opdrachtgever:", 2) een bekende organisatie in onderwerp of tekst, 3) het afzenderdomein. */
function vindKlant(onderwerp, tekst, afzenderDomein, eigenDomeinen, R) {
  const tussen = TUSSENPARTIJ.test(tekst);
  const veld = tekst.match(KLANT_LABEL);
  if (veld) {
    const v = netjes(veld[1]);
    if (GEHEIM.test(v)) return { klant: 'Vertrouwelijk', bron: 'veld' };
    const inVeld = v.match(R.org);
    if (v.length >= 2) return { klant: normaliseer(inVeld ? inVeld[1] : v, R), bron: 'veld' };
  }
  // "Voor onze opdrachtgever Belastingdienst zoeken wij…" / "We zijn voor Instituut Mijnbouwschade Groningen op zoek…"
  const zin = tekst.match(VOOR_ZIN);
  if (zin) {
    const v = netjes(zin[1]);
    if (/^(een|de|onze|haar)\b/i.test(v) || GEHEIM.test(v)) {
      const o2 = onderwerp.match(R.org) || tekst.match(R.org);           // tekst noemt de klant soms toch ("…voor het Havenbedrijf Rotterdam")
      return o2 ? { klant: normaliseer(o2[1].trim(), R), bron: 'tekst' } : { klant: 'Vertrouwelijk', bron: 'zin' };
    }
    const isKennis = R.skills.some(x => raakt(x.re, v)) || R.functies.some(f => f.re.some(r => raakt(r, v)));
    if (!isKennis && v.length >= 2 && v.split(' ').length <= 8) return { klant: R.normen.some(([re]) => re.test(v)) ? normaliseer(v, R) : normaliseer((v.match(R.org) || [v])[0], R), bron: 'zin' };
  }
  // onderwerp als "Belastingdienst 12425 | Operationeel Database Ontwikkelaar"
  const nr = onderwerp.match(/^(?:\w+\s*:\s*)?(?:Aanvraag\s+)?([A-Z][^|]{1,70}?)\s+\d{3,7}\s*\|/);
  if (nr) return { klant: normaliseer(netjes(nr[1]), R), bron: 'onderwerp' };
  const o = onderwerp.match(R.org) || tekst.match(R.org);
  if (o) return { klant: normaliseer(o[1].trim(), R), bron: 'tekst' };
  const d = afzenderDomein;
  if (d && !tussen && !eigenDomeinen.some(e => d.endsWith(e)) && !bemiddelaar(d, R.tax) && !R.tax.freemail.test(d)) {
    const deel = d.replace(/^(mail|email|e-mail|info|noreply|no-reply)\./, '').split('.').slice(-2, -1)[0] || d;
    return { klant: normaliseer(deel.charAt(0).toUpperCase() + deel.slice(1), R), bron: 'domein' };
  }
  return { klant: 'Onbekend', bron: 'onbekend' };
}

function vindUren(t) {
  const veld = t.match(/^[ \t]*(?:uren|uren per week|aantal uur per week|uur per week|hours(?: per week)?)\s*[:：\t]\s*:?\s*(\d{1,2})\b/im);
  if (veld) { const n = Number(veld[1]); if (n >= 4 && n <= 48) return n; }
  const m = t.match(/(\d{1,2})(?:\s*(?:-|–|tot|à|a)\s*(\d{1,2}))?\s*(?:uur|uren|u\.?)\s*(?:per|p\/|\/|in de)\s*(?:week|wk)/i);
  if (!m) return null;
  const n = Math.max(Number(m[1]), Number(m[2] || 0));
  return n >= 4 && n <= 48 ? n : null;
}

function vindTarief(t) {
  const veld = t.match(/^[ \t]*(?:max(?:imaal|imum|\.)?\s*)?(?:uur)?(?:tarief|rate|hourly rate)\s*[:：\t]\s*(?:[A-Za-z ,]*?)(?:€\s?)?(\d{2,3})(?:[,.]\d{1,2})?\b/im);
  if (veld) { const n = Number(veld[1]); if (n >= 30 && n <= 300) return n; }
  const m = t.match(/(?:uur)?tarief[^€\d\n]{0,40}€\s?(\d{2,3})(?:[,.]\d{1,2})?/i) ||
            t.match(/€\s?(\d{2,3})(?:[,.]\d{1,2})?\s*(?:,-\s*)?(?:per uur|p\/u|\/u\b|\/uur|per hour|excl)/i);
  if (!m) return null;
  const n = Number(m[1]);
  return n >= 30 && n <= 300 ? n : null;
}

// Contractvorm: mag een zzp'er aangeboden worden? (Wet DBA-handhaving maakt dit een belangrijke marktindicator)
const ZZP_NEE = /zzp[\s'’a-z]{0,15}?(?:niet|geen)\s*(?:mogelijk|toegestaan|toegelaten|welkom)|niet geschikt voor zzp|geen zzp|zzp(?:'?ers?)?\s*(?:toegestaan|mogelijk)?\s*\?*\s*[:：]\s*nee|uitsluitend (?:via )?(?:detachering|loondienst|payroll)|no (?:freelancers|self-employed)/i;
const ZZP_JA = /zzp[\s'’a-z]{0,15}?(?:mogelijk|toegestaan|welkom)|zzp(?:'?ers?)?\s*(?:toegestaan|mogelijk)?\s*\?*\s*[:：]\s*ja|freelancers? (?:allowed|welcome)/i;
function vindZzp(t) { return ZZP_NEE.test(t) ? 'nee' : ZZP_JA.test(t) ? 'ja' : null; }

// Looptijd in maanden: uit start- en einddatum, anders uit "6 maanden"
function vindLooptijd(onderwerp, t) {
  const d = t.match(/start(?:datum)?[^\n\d]{0,30}(\d{1,2})-(\d{1,2})-(\d{4})[\s\S]{0,250}?(?:eind(?:datum)?|t\/m|tot en met)[^\n\d]{0,30}(\d{1,2})-(\d{1,2})-(\d{4})/i);
  if (d) {
    const m = (Number(d[6]) - Number(d[3])) * 12 + (Number(d[5]) - Number(d[2])) + (Number(d[4]) - Number(d[1])) / 30;
    if (m >= 0.5 && m <= 48) return Math.round(m);
  }
  const x = onderwerp.match(/(\d{1,2})\s*maanden/i) || t.match(/(?:looptijd|duur|periode|duration)[^\n]{0,30}?(\d{1,2})\s*(?:maanden|months)/i);
  if (x) { const n = Number(x[1]); if (n >= 1 && n <= 48) return n; }
  return null;
}

// Publieke sector (overheid, uitvoering, onderwijs, zorg-toezicht) of privaat
const PUBLIEK = /\b(Gemeente|Provincie|Ministerie|Waterschap|Hoogheemraadschap|Belastingdienst|UWV|SVB|DUO|Rijkswaterstaat|Rijks|Politie|Defensie|RIVM|CJIB|Kadaster|KvK|Logius|SSC-ICT|DICTU|RvIG|IND|CBS|DJI|Justis|RDW|Kerndepartement|Instituut|Hogeschool|Universiteit|UMC|Zorgautoriteit|Autoriteit|Raad|Dienst|Inspectie|Havenbedrijf|ProRail|Digitale Werkomgeving)\b|^(?:EZK|BZK|VWS|OCW|LNV|IenW|JenV|NZa|IMG|DWR|APG)$/;
function sector(klant) { return !klant || ['Onbekend', 'Vertrouwelijk'].includes(klant) ? 'Onbekend' : PUBLIEK.test(klant) ? 'Publiek' : 'Privaat'; }

// Onderwerp als "Functioneel Beheerder – Den Haag – 36 uur - €85 - €90"
function vindUrenOnderwerp(o) { const m = o.match(/(?<!\d)(\d{2})\s*(?:uur|u)\b/i); const n = m && Number(m[1]); return n >= 8 && n <= 40 ? n : null; }
function vindTariefOnderwerp(o) {
  const m = o.match(/€\s?(\d{2,3})(?:[,.]\d{1,2})?(?:\s*[-–]\s*€?\s?(\d{2,3}))?/);
  if (!m) return null; const n = Math.max(Number(m[1]), Number(m[2] || 0)); return n >= 30 && n <= 300 ? n : null;
}

/**
 * @param {{id:string, subject:string, from:{name?:string,address?:string}, received:string, body:string}} mail
 * @param {{eigenDomeinen?:string[], regels?:object}} opties
 */
function deelIn(mail, opties = {}) {
  const R = opties.regels || regels();
  const eigen = (opties.eigenDomeinen || ['icu-it.nl']).map(s => s.toLowerCase());
  const onderwerp = String(mail.subject || '');
  const tekst = `${onderwerp}\n${String(mail.body || '').slice(0, 20000)}`;
  const afzDomein = domeinVan(mail.from && mail.from.address);
  const vanEigen = eigen.some(e => afzDomein.endsWith(e));

  // kanaal: bemiddelaar van de afzender, of (bij een doorgestuurde mail van een collega) van de oorspronkelijke afzender
  let kanaal = vanEigen ? null : bemiddelaar(afzDomein, R.tax, mail.from && mail.from.name);
  if (!kanaal && vanEigen) {
    const oorspr = tekst.match(/^(?:Van|From)\s*:.*?[\w.+-]+@([\w.-]+\.\w+)/im);
    if (oorspr) kanaal = bemiddelaar(oorspr[1].toLowerCase(), R.tax);
  }

  // is het een aanvraag?
  let reden = '';
  const treffers = new Set((tekst.match(R.aanvraag) || []).map(w => w.toLowerCase()));
  const functies = R.functies.filter(f => f.re.some(r => raakt(r, tekst))).map(f => f.naam);
  // voorkeur: functie uit een veld "Functie:/Rol:", dan uit het onderwerp, dan de volgorde van de lijst
  const veldF = (tekst.match(/^[ \t>*•\-]*(?:functie|functietitel|rol|positie|functienaam|opdracht|job request|new job request)(?:\s*[:：–-]|\t)\s*(.+)$/im) || [])[1] || '';
  const gewicht = (naam) => { const f = R.functies.find(x => x.naam === naam); return (veldF && f.re.some(r => raakt(r, veldF)) ? 2 : 0) + (f.re.some(r => raakt(r, onderwerp)) ? 1 : 0); };
  functies.sort((a, b) => gewicht(b) - gewicht(a));
  const titel = netjes(veldF) || (onderwerp.split('|')[1] || '').trim() || '';
  let isAanvraag = treffers.size >= 3 || (treffers.size >= 2 && functies.length > 0) || (!!kanaal && treffers.size >= 1);
  if (GEEN_AANVRAAG.test(onderwerp)) { isAanvraag = false; reden = 'antwoord/automatisch bericht'; }
  else if (vanEigen && !/^(fw|fwd|doorst|wg)\s*:/i.test(onderwerp)) { isAanvraag = false; reden = 'eigen uitgaande mail'; }
  else if (NIEUWSBRIEF.test(tekst) && treffers.size < 4) { isAanvraag = false; reden = 'nieuwsbrief'; }
  else if (R.geenExtra && R.geenExtra.test(onderwerp)) { isAanvraag = false; reden = 'uitgesloten via taxonomie.json'; }
  else if (!isAanvraag) reden = `te weinig aanvraagkenmerken (${treffers.size})`;

  const skills = [];
  const gezien = new Set();
  for (const s of R.skills) if (!gezien.has(s.naam) && raakt(s.re, tekst)) { gezien.add(s.naam); skills.push({ naam: s.naam, gebied: s.gebied }); }
  const algemeen = R.algemeen.filter(a => raakt(a.re, tekst)).map(a => a.naam);

  const tel = {};
  for (const s of skills) tel[s.gebied] = (tel[s.gebied] || 0) + 1;
  let gebieden = Object.entries(tel).sort((a, b) => b[1] - a[1]).map(([g]) => g);
  if (!gebieden.length) gebieden = [...new Set(functies.map(f => ROL_GEBIED[f]).filter(Boolean))];
  if (!gebieden.length) gebieden = ['Overig'];

  const icuSet = new Set(R.tax.icuGebieden);
  for (const sk of skills) sk.icu = icuSet.has(sk.gebied);
  const icu = gebieden.some(g => icuSet.has(g));
  const icuGebieden = gebieden.filter(g => icuSet.has(g));
  const profiel = skills.length >= 2 ? 'Specialistisch' : skills.length === 1 ? 'Gemengd' : 'Generiek';
  const { klant, bron: klantBron } = vindKlant(onderwerp, tekst, vanEigen ? '' : afzDomein, eigen, R);
  if (!kanaal && !vanEigen && afzDomein && TUSSENPARTIJ.test(tekst) && !R.tax.freemail.test(afzDomein)) {
    const deel = afzDomein.split('.').slice(-2, -1)[0] || afzDomein;       // onbekende bemiddelaar: naam uit domein
    kanaal = deel.charAt(0).toUpperCase() + deel.slice(1) + ' (nieuw)';
  }
  if (!kanaal) kanaal = klantBron === 'domein' ? 'Direct' : 'Overig';

  return {
    isAanvraag, reden,
    functie: functies[0] || 'Overig', functies,
    gebied: gebieden[0], gebieden, icu, icuGebieden, icuDienst: icuGebieden[0] || null,
    skills, algemeen,
    hardAandeel: skills.length + algemeen.length ? +(skills.length / (skills.length + algemeen.length)).toFixed(2) : null,
    profiel, klant, klantBron, kanaal,
    titel: titel.slice(0, 80),
    zzp: vindZzp(tekst), looptijd: vindLooptijd(onderwerp, tekst), sector: sector(klant),
    viaBemiddelaar: !['Direct', 'Overig'].includes(kanaal),
    uren: vindUren(tekst) || vindUrenOnderwerp(onderwerp), tarief: vindTarief(tekst) || vindTariefOnderwerp(onderwerp),
  };
}

// Verzamelmails (bijv. Magnit "Jouw nieuwe aanvragen") bevatten meerdere aanvragen: splits ze.
const SPLITS = /^[ \t>*•\-]*(?:(?:Nieuwe|Herhaalde|Gewijzigde|Aangepaste) aanvraag|New (?:job )?(?:request|opportunity|assignment)|Repeated (?:job )?request)\s*[-–:]\s*/gim;
/** Geeft één of meer deel-mails terug. */
function splitsVerzamelmail(mail) {
  const body = String(mail.body || '');
  const delen = body.split(SPLITS);
  if (delen.length < 2) return [mail];                       // geen marker: gewone mail
  return delen.slice(1).map((d, i) => ({ ...mail, id: `${mail.id}#${i + 1}`, subject: d.split('\n')[0].trim().slice(0, 150) || mail.subject, body: d.slice(0, 4000), verzamel: true }));
}

/** Dezelfde aanvraag komt vaak via meerdere bemiddelaars binnen: sleutel om dubbelingen te herkennen. */
function dubbelSleutel(r) {
  if (!r.klant || ['Onbekend', 'Vertrouwelijk'].includes(r.klant)) return null;
  return [r.klant.toLowerCase(), r.functie, (r.skills[0] || {}).naam || ''].join('|');
}

module.exports = { deelIn, dubbelSleutel, splitsVerzamelmail, compileer, termRe, naamVan };

};
__def["dubbel"] = function (module, exports, require, __dirname) {
'use strict';
// Herkent dezelfde aanvraag die via meerdere bemiddelaars (of als herinnering) binnenkomt.
// Twee aanvragen binnen VENSTER_DAGEN zijn dubbel als één van deze regels klopt:
//  A  ze delen een referentienummer (bijv. "2026-IBS-0418") én de klant of de functie;
//  B  de opdrachttekst is grotendeels gelijk (bemiddelaars kopiëren de omschrijving van de klant);
//  C  zelfde bekende klant + zelfde functie + sterk gelijkende functietitel;
//  D  hetzelfde onderwerp (herhaling of herinnering).
// De eerste mail is de "hoofdaanvraag"; die krijgt de kanalen, het aantal mails en ontbrekende gegevens van de dubbele.

const VENSTER_DAGEN = 21;
const MAX_DF = 5;                // een tekstreeks die in meer dan 5 aanvragen voorkomt is sjabloontekst (aanhef, voettekst, disclaimer)
const TEKST_DREMPEL = 0.5;      // Jaccard van 5-woordsreeksen
const TITEL_DREMPEL = 0.5;       // Jaccard van titelwoorden

const RUIS = new Set(('aanvraag aanvragen vacature opdracht nieuwe new job request senior medior junior ervaren hybride hybrid den haag utrecht ' +
  'amsterdam apeldoorn groningen rotterdam uur uren per week maanden maand zzp mogelijk niet toegestaan verlenging vervanging vervangingsaanvraag ' +
  'bestaande inzet locatie de het een van voor bij en of in op met fw fwd re wg doorst sp vv').split(' '));
const ONBEKEND = new Set(['Onbekend', 'Vertrouwelijk']);

const woorden = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]+/g) || [];

function titelSet(r) {
  return new Set(woorden(r.titel || r.onderwerp).filter(w => w.length > 1 && !RUIS.has(w) && !/^\d+$/.test(w)));
}

function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

/** Links, mailadressen en voettekstregels (KvK, telefoon, disclaimer) weg: die zijn per afzender steeds gelijk. */
function schoon(tekst) {
  return String(tekst || '')
    .replace(/<\s*(?:https?|mailto):[^>]*>/gi, ' ').replace(/(?:https?:\/\/|www\.)\S+/gi, ' ').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, ' ')
    .split(/\r?\n/).filter(l => !/\b(kvk|btw|iban|tel(?:efoon)?|mobiel|t\s*\+|\+31|registered office|statutair|disclaimer|privacy ?statement|afmelden|uitschrijven|unsubscribe|schrijf je)\b/i.test(l)).join('\n');
}

/** Vingerafdruk van de opdrachttekst: gehashte reeksen van 5 woorden (aanhef en afsluiting tellen niet mee). */
function tekstSet(body) {
  const w = woorden(schoon(body).replace(/^(beste|hi|hallo|goedendag|dear)[^\n]*\n/gim, '').replace(/met vriendelijke groet[\s\S]*$/i, '')).slice(0, 1500);
  const s = new Set();
  for (let i = 0; i + 5 <= w.length; i++) s.add(hash(w.slice(i, i + 5).join(' ')));
  return s;
}

/** Referentienummers uit het onderwerp en uit regels als "Referentie:", "Kenmerk:", "Aanvraag:" (niet uit links of voetteksten). */
function referenties(onderwerp, body = '') {
  const regels = schoon(body).split(/\n/).filter(l => /^\s*(?:referentie|ref\.?|kenmerk|aanvraag(?:nummer)?|job request|opdracht(?:nummer)?|nummer)\b[^\n]{0,4}[:\t]/i.test(l) || /referentie|kenmerk/i.test(l));
  const tekst = [onderwerp, ...regels].join('\n');
  const out = new Set();
  for (const m of String(tekst || '').matchAll(/\b[A-Z0-9][A-Z0-9.\-/]{3,}[A-Z0-9]\b/gi)) {
    const t = m[0];
    if ((t.match(/\d/g) || []).length >= 4 && !/^\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}$/.test(t) && !/^\d{4}$/.test(t) && !/^(?:\+?31|06)\d+$/.test(t.replace(/[\s-]/g, ''))) out.add(t.toUpperCase());
  }
  return out;
}

function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let n = 0; const [k, g] = a.size < b.size ? [a, b] : [b, a];
  for (const x of k) if (g.has(x)) n++;
  return n / (a.size + b.size - n);
}
const deelt = (a, b) => { for (const x of a) if (b.has(x)) return true; return false; };
const normOnderwerp = (s) => woorden(s).filter(w => !['re', 'fw', 'fwd', 'wg', 'doorst'].includes(w)).join(' ');

/** Waarom is r een dubbele van h? Geeft de regel (A-D) of null. */
function reden(r, h) {
  // dezelfde bemiddelaar met verschillende eigen aanvraagnummers = verschillende aanvragen
  if (r.kanaal === h.kanaal && r._ref.size && h._ref.size && !deelt(r._ref, h._ref)) return null;
  const zelfdeKlant = !ONBEKEND.has(r.klant) && r.klant === h.klant;
  const zelfdeFunctie = r.functie === h.functie && r.functie !== 'Overig';
  const klantBotst = !ONBEKEND.has(r.klant) && !ONBEKEND.has(h.klant) && r.klant !== h.klant;
  if (deelt(r._ref, h._ref) && (zelfdeKlant || zelfdeFunctie) && !klantBotst) return 'A';
  const titelPast = zelfdeFunctie || r.functie === 'Overig' || h.functie === 'Overig' || jaccard(r._titel, h._titel) >= 0.3;
  if (Math.min(r._tekst.size, h._tekst.size) >= 20 && jaccard(r._tekst, h._tekst) >= TEKST_DREMPEL && !klantBotst && titelPast) return 'B';
  if (zelfdeKlant && zelfdeFunctie && jaccard(r._titel, h._titel) >= TITEL_DREMPEL) return 'C';
  if (r._onderwerp && r._onderwerp === h._onderwerp && !r._sjabloonOnderwerp && !klantBotst) return 'D';
  return null;
}

/**
 * Markeert dubbele aanvragen. `rijen` zijn ingedeelde aanvragen (oud → nieuw) met `body` erbij.
 * Zet op elke rij: dubbel, dubbelVan, dubbelRegel; op de hoofdaanvraag: kanalen, aantalMails.
 */
function markeerDubbel(rijen) {
  const hoofden = [];
  const df = new Map();
  for (const r of rijen) {
    r.dubbel = false; r.dubbelVan = null; r.dubbelRegel = null; r.kanalen = [r.kanaal]; r.aantalMails = 1;
    if (!r.isAanvraag) continue;
    r._titel = titelSet(r); r._tekst = tekstSet(r.body); r._ref = referenties(r.onderwerp, r.body); r._onderwerp = normOnderwerp(r.onderwerp);
    for (const h of r._tekst) df.set(h, (df.get(h) || 0) + 1);
  }
  for (const r of rijen) if (r._tekst) for (const h of [...r._tekst]) if (df.get(h) > MAX_DF) r._tekst.delete(h);
  // onderwerpen die een bemiddelaar voor alles gebruikt ("Opdracht die aansluit op het profiel van …") zeggen niets
  const odf = new Map(); for (const r of rijen) if (r._onderwerp) odf.set(r._onderwerp, (odf.get(r._onderwerp) || 0) + 1);
  for (const r of rijen) if (r._onderwerp) r._sjabloonOnderwerp = odf.get(r._onderwerp) > MAX_DF;
  for (const r of rijen) {
    if (!r.isAanvraag) continue;
    const t = Date.parse(r.datum);
    while (hoofden.length && t - Date.parse(hoofden[0].datum) > VENSTER_DAGEN * 864e5) hoofden.shift();
    let hit = null, regel = null;
    for (let i = hoofden.length - 1; i >= 0 && !hit; i--) { regel = reden(r, hoofden[i]); if (regel) hit = hoofden[i]; }
    if (!hit) { hoofden.push(r); continue; }
    r.dubbel = true; r.dubbelVan = hit.id; r.dubbelRegel = regel;
    if (!hit.kanalen.includes(r.kanaal)) hit.kanalen.push(r.kanaal);
    hit.aantalMails++;
    // ontbrekende gegevens aanvullen vanuit de dubbele mail
    if (ONBEKEND.has(hit.klant) && !ONBEKEND.has(r.klant)) { hit.klant = r.klant; hit.klantBron = r.klantBron; hit.sector = r.sector; }
    for (const k of ['tarief', 'uren', 'looptijd', 'zzp']) if (hit[k] == null && r[k] != null) hit[k] = r[k];
  }
  for (const r of rijen) { delete r._titel; delete r._tekst; delete r._ref; delete r._onderwerp; delete r._sjabloonOnderwerp; }
  return rijen;
}

module.exports = { markeerDubbel, reden, tekstSet, titelSet, referenties, jaccard, VENSTER_DAGEN };

};
__def["planner"] = function (module, exports, require, __dirname) {
'use strict';
// Wanneer halen we op? Dagelijks op elk tijdstip uit OPHAAL_TIJDEN (bijv. "07:00,13:00"),
// en meteen als de laatste geplande ronde gemist is (Mac stond uit of sliep).

/** "07:00, 13:00" → ["07:00","13:00"] (gesorteerd, ongeldige tijden weg; leeg → 07:00). */
function tijden(tijd) {
  const l = String(tijd || '').split(/[,;\s]+/).filter(t => /^\d{1,2}:\d{2}$/.test(t))
    .map(t => t.padStart(5, '0')).sort();
  return l.length ? [...new Set(l)] : ['07:00'];
}

/** Tijdstip "uu:mm" van de dag van `nu`, in lokale tijd. */
function vandaagOm(tijd, nu) {
  const [u, m] = String(tijd).split(':').map(Number);
  const d = new Date(nu); d.setHours(u || 0, m || 0, 0, 0);
  return d.getTime();
}

/** Laatste geplande ronde op of vóór `nu` (ms). */
function vorige(nu, tijd) {
  const kandidaten = [];
  for (const dag of [nu, nu - 864e5]) for (const t of tijden(tijd)) kandidaten.push(vandaagOm(t, dag));
  return Math.max(...kandidaten.filter(g => g <= nu));
}

/** true als er opgehaald moet worden. `laatste` = ISO-tijd van de laatste geslaagde ophaalronde of null. */
function moetOphalen(nu, laatste, tijd) {
  if (!laatste) return true;
  const l = Date.parse(laatste);
  if (l < vorige(nu, tijd)) return true;               // laatste geplande ronde nog niet gedaan
  return nu - l > 26 * 36e5;                           // vangnet
}

/** Volgende geplande ronde (ms). */
function volgende(nu, tijd) {
  const kandidaten = [];
  for (const dag of [nu, nu + 864e5]) for (const t of tijden(tijd)) kandidaten.push(vandaagOm(t, dag));
  return Math.min(...kandidaten.filter(g => g > nu));
}

/** Leesbaar: "07:00 en 13:00" (of "07:00 and 13:00"). */
function tekst(tijd, en = 'en') {
  const l = tijden(tijd);
  return l.length > 1 ? `${l.slice(0, -1).join(', ')} ${en} ${l[l.length - 1]}` : l[0];
}

module.exports = { moetOphalen, volgende, vorige, vandaagOm, tijden, tekst };

};
window.SR = { taxonomie: __req('taxonomie'), classify: __req('classify'), dubbel: __req('dubbel'), planner: __req('planner') };
window.SR_VERSIE = "1.4.7-ipad";
})();
