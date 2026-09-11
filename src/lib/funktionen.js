// ============================================================
//  LE CATALOGUE DES FONCTIONS — codes officiels du Nachweis
//
//  Wortlaut 25.07 : « 100 = fonction Sipo, 200 fonction Sakra .. et tout ca ce
//  sont les codes pour les fonctions .. bref toutes les fonctions qui sont dans
//  l app doivent etre selon le model du pdf .. donc toutes les fonctions
//  doivent avoir les numero comme dans ce pdf ».
//
//  POURQUOI CE FICHIER EXISTE. Les fonctions étaient une simple liste de
//  chaînes, écrite à la main dans woche.js. Deux d'entre elles n'avaient même
//  pas de code (« ATWS-BED », « HFE »), et trois n'existaient pas dans le
//  Nachweis officiel. Or c'est LE CODE qui va porter le Funktionszusatz du
//  chapitre 6 : sans identifiant stable, on ne peut pas dire « +2 € pour
//  l'ATWS-Bediener » — on ne saurait pas de quoi on parle.
//
//  LA MIGRATION. Wortlaut 04.08 : « je ne veux que les fonctions avec numero
//  de code..c est ca qui remontera au lohn..pas de fonction sans code..les
//  anciennes fonctions sans code doivent etre effacées ». Les anciennes
//  écritures ne sont donc plus tolérées à l'affichage : `funktionsCode()` les
//  RECONNAÎT (c'est le moteur de la migration), et `normFunktion()` les
//  RÉÉCRIT en écriture officielle partout où une semaine est lue
//  (unpackWeek / weekEinsaetze). Une chaîne qui ne désigne AUCUNE fonction
//  codée est effacée — rien sans code ne remonte au Lohn.
// ============================================================
import { clean } from "./format.js";

const gross = (s) => clean(s).toUpperCase().replace(/\s+/g, " ");

/** Le catalogue officiel, dans l'ordre du Nachweis. */
export const FUNKTIONS_KATALOG = [
  { code: "100", kuerzel: "SI",      name: "Sicherungsposten" },
  { code: "150", kuerzel: "SA",      name: "Sakra" },
  { code: "175", kuerzel: "SA W",    name: "Sakra Weiche" },
  { code: "200", kuerzel: "ARB",     name: "Arbeiter" },
  { code: "225", kuerzel: "ARB W",   name: "Arbeiter Weiche" },
  { code: "250", kuerzel: "BE",      name: "Bahnerder" },
  { code: "275", kuerzel: "MO LF",   name: "Monteur / Lokführer" },
  { code: "300", kuerzel: "SAS",     name: "Sakra Selbstsicherung" },
  { code: "325", kuerzel: "BÜP",     name: "Bahnübergangsposten" },
  { code: "350", kuerzel: "HBÜP",    name: "Hilfs-Bahnübergangsposten" },
  { code: "375", kuerzel: "HIB",     name: "Hilfsbediener" },
  { code: "400", kuerzel: "ATWS B",  name: "ATWS-Bediener" },
  { code: "425", kuerzel: "WS HFE",  name: "Weichenschließer / HFE" },
];

// ------------------------------------------------------------
//  LA SECONDE FAMILLE : les catégories SANS code
//
//  Wortlaut : « Le document contient également les catégories sans code
//  numérique : Unproduktiv · Krank · Urlaub · Feiertag · AZK Auf · AZK Ab.
//  UP est mis pour unproduktiv, c'est-à-dire les heures qu'on met quand ils
//  vont au Schulung, et cela se calcule avec le Grundlohn. »
//
//  Ce ne sont PAS des fonctions : personne ne les « exerce ». Ce sont des
//  natures d'heures. Les confondre avec les fonctions serait la porte ouverte
//  au Funktionszusatz sur une heure de maladie — exactement ce que le cahier
//  interdit.
// ------------------------------------------------------------
export const ZEIT_KATEGORIEN = [
  { id: "up",       kuerzel: "UP",      name: "Unproduktiv (Schulung)", bezahlt: true,  zusatz: false },
  { id: "krank",    kuerzel: "Krank",   name: "Krank",                  bezahlt: true,  zusatz: false },
  { id: "urlaub",   kuerzel: "Urlaub",  name: "Urlaub",                 bezahlt: true,  zusatz: false },
  { id: "feiertag", kuerzel: "Feiertag", name: "Feiertag",              bezahlt: true,  zusatz: false },
  // n°71 (04.08) : les heures BÜRO validées remontent dans le Nachweis —
  // payées au Grundlohn NU (le Büro ne connaît ni Zusatz ni Zuschlag).
  { id: "buero",    kuerzel: "Büro",    name: "Büro",                   bezahlt: true,  zusatz: false },
  // Les deux dernières ne paient rien : elles déplacent le compteur d'heures.
  { id: "azk_auf",  kuerzel: "AZK Auf", name: "AZK Aufbau",             bezahlt: false, zusatz: false },
  { id: "azk_ab",   kuerzel: "AZK Ab",  name: "AZK Abbau",              bezahlt: false, zusatz: false },
];

const ZEIT_ALIAS = {
  "UP": "up", "UNPRODUKTIV": "up", "SCHULUNG": "up",
  "KRANK": "krank", "KRANKHEIT": "krank",
  "URLAUB": "urlaub",
  "FEIERTAG": "feiertag",
  "BÜRO": "buero", "BUERO": "buero", "BURO": "buero",
  "AZK AUF": "azk_auf", "AZKAUF": "azk_auf", "AZK AUFBAU": "azk_auf",
  "AZK AB": "azk_ab", "AZKAB": "azk_ab", "AZK ABBAU": "azk_ab",
};

/** La catégorie de temps désignée par une chaîne — ou `null` si c'en est une
 *  autre (une fonction, par exemple). */
export function zeitKategorie(s) {
  const k = ZEIT_ALIAS[gross(s)];
  return k ? ZEIT_KATEGORIEN.find((z) => z.id === k) || null : null;
}

/** Cette heure se paie-t-elle au Grundlohn NU, sans supplément de fonction ?
 *  Wortlaut : « Aucun Funktionszusatz ne doit être ajouté pour ces
 *  catégories. » C'est la règle que ce booléen protège. */
export function nurGrundlohn(s) {
  const z = zeitKategorie(s);
  return !!(z && z.bezahlt && !z.zusatz);
}

/** L'écriture officielle d'une fonction : « 150 SA ». C'est celle qui doit
 *  apparaître partout dans l'app et sur le Nachweis. */
export const funktionsLabel = (code) => {
  const f = FUNKTIONS_KATALOG.find((x) => x.code === String(code));
  return f ? `${f.code} ${f.kuerzel}` : String(code || "");
};

/** Le SIGLE seul d'une fonction : « HIB », « SI ». C'est ce que dit un motif
 *  de blocage (« nicht planbar als HIB », ordre du 11.09.2026) : le code y est
 *  déjà, porté par le nom du type, et le répéter alourdirait la phrase. Un
 *  code inconnu du catalogue rend sa propre écriture — jamais rien de vide,
 *  sinon la phrase perdrait ce qu'elle nomme. */
export const funktionsKuerzel = (code) => {
  const f = FUNKTIONS_KATALOG.find((x) => x.code === String(code));
  return f ? f.kuerzel : String(code || "");
};

/** Le nom complet d'une fonction : « Hilfsbediener ». */
export const funktionsName = (code) => {
  const f = FUNKTIONS_KATALOG.find((x) => x.code === String(code));
  return f ? f.name : "";
};

/** La liste telle que les menus déroulants la présentent. */
export const FUNKTIONEN = FUNKTIONS_KATALOG.map((f) => `${f.code} ${f.kuerzel}`);

// ------------------------------------------------------------
//  Les anciennes écritures — pour ne rien perdre du passé
// ------------------------------------------------------------
//  À gauche : ce qui a été tapé pendant des mois dans le plan.
//  À droite : le code officiel. Une Schicht de mars doit continuer de dire
//  quelle fonction elle portait.
const ALTE_SCHREIBWEISEN = {
  "SIPO": "100", "SI": "100", "SICHERUNGSPOSTEN": "100",
  "SA": "150", "SAKRA": "150",
  "SA W": "175", "SAW": "175",
  "ARB": "200", "ARBEITER": "200",
  "ARB W": "225", "ARBW": "225",
  "BE": "250", "BAHNERDER": "250",
  "MO LF": "275", "MOLF": "275", "MO": "275", "LF": "275",
  "SAS": "300",
  "BÜP": "325", "BUEP": "325", "BUP": "325",
  "HBÜP": "350", "HBUEP": "350", "HBUP": "350",
  "HIB": "375", "HIBA": "375",
  "ATWS B": "400", "ATWS-BED": "400", "ATWSBED": "400", "ATWS": "400",
  "WS HFE": "425", "HFE": "425", "WSHFE": "425",
  // Trois fonctions vivaient dans l'app sans figurer au Nachweis. Elles sont
  // rattachées à la ligne officielle la plus proche plutôt que jetées : les
  // Schichten qui les portent gardent un sens.
  "HELFER FA": "375", "SA-UV": "150", "SAUV": "150", "KOORDINATOR": "275",
};


/** Le CODE d'une fonction, quelle que soit la façon dont elle a été écrite.
 *  Rend `null` si la chaîne ne désigne aucune fonction connue — on ne devine
 *  pas : une fonction inventée doit se voir, pas se faire absorber. */
export function funktionsCode(fn) {
  const s = gross(fn);
  if (!s) return null;
  // « 150 SA », « 150 », « 150-SA » : le nombre en tête fait foi.
  const m = s.match(/^(\d{3})\b/);
  if (m && FUNKTIONS_KATALOG.some((f) => f.code === m[1])) return m[1];
  // Sinon on lit le libellé, ancien ou nouveau.
  if (ALTE_SCHREIBWEISEN[s]) return ALTE_SCHREIBWEISEN[s];
  // Dernier recours : le texte APRÈS un éventuel code inconnu.
  const ohneZahl = s.replace(/^\d+\s*/, "");
  return ALTE_SCHREIBWEISEN[ohneZahl] || null;
}

/** L'écriture officielle d'une fonction quelconque. Une chaîne sans code est
 *  EFFACÉE (Wortlaut 04.08 : « pas de fonction sans code ») — elle ne peut
 *  ni s'afficher ni remonter au Lohn. */
export function normFunktion(fn) {
  const code = funktionsCode(fn);
  return code ? funktionsLabel(code) : "";
}

/** La fonction est-elle celle du Sakra ? Le Sakra porte la responsabilité de
 *  la sécurité du chantier : plusieurs écrans en dépendent, donc la question
 *  se pose ici une seule fois. */
export function istSakra(fn) {
  const c = funktionsCode(fn);
  return c === "150" || c === "175" || c === "300";
}

/** Le catalogue enrichi du Zusatz réglé pour chaque fonction (chapitre 6).
 *  `zusaetze` : { "250": 1, "400": 2 } — le Grundlohn reste individuel. */
export function katalogMitZusatz(zusaetze = {}) {
  return FUNKTIONS_KATALOG.map((f) => ({
    ...f,
    label: `${f.code} ${f.kuerzel}`,
    zusatz: +(zusaetze || {})[f.code] || 0,
  }));
}

/** Le supplément horaire d'une fonction. Zéro si rien n'est réglé — on
 *  n'invente pas d'argent. */
export function funktionsZusatz(fn, zusaetze = {}) {
  const c = funktionsCode(fn);
  if (!c) return 0;
  const z = (zusaetze || {})[c];
  return z == null || z === "" || isNaN(+z) ? 0 : +z;
}
