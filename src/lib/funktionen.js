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
import { clean } from "./format.js"; import { einsatzWeltGeaendert } from "./einsatzWelt.js";

const GROSS_PUFFER = new Map(); const grossRoh = (s) => clean(s).normalize("NFC").toUpperCase().replace(/\s+/g, " "); const gross = (s) => { if (typeof s !== "string" || s.length > 256) return grossRoh(s); let r = GROSS_PUFFER.get(s); if (r === undefined) { r = grossRoh(s); if (GROSS_PUFFER.size >= 20000) GROSS_PUFFER.clear(); GROSS_PUFFER.set(s, r); } return r; };   // R3.3 P5b : profil Staging — funktionen.js:27 188 ms au boot ; même résultat, mis en mémoire (fonction pure de la chaîne)

// ============================================================
//  14.09.2026 — LE CATALOGUE S'ÉTEND DEPUIS LA MAISON, SANS DÉPLOIEMENT.
//
//  Ordre de Proprietaire, mot pour mot : « tu dois permettre qu on einstellen les
//  fonction dans l app ». Le motif est venu d'un fait : la Dispo de KW 37 et
//  KW 38 porte « FLAPO », que ce fichier ne connaissait pas, et une fonction
//  sans code est EFFACÉE (Wortlaut 04.08). Trois Schichten réelles auraient
//  donc disparu du plan — et chaque nouvelle écriture aurait exigé un build.
//
//  CE QUI NE CHANGE PAS : les treize lignes officielles du Nachweis restent
//  ici, dans le code, et ne se suppriment pas depuis l'écran. Le Wortlaut
//  25.07 (« toutes les fonctions doivent avoir les numéros comme dans ce
//  pdf ») vaut toujours : une fonction maison EXIGE elle aussi son code à
//  trois chiffres, sinon elle n'entre pas.
//
//  COMMENT. `FUNKTIONS_KATALOG` et `FUNKTIONEN` gardent leur IDENTITÉ : les
//  quinze écrans qui les importent tiennent la même référence depuis le
//  premier rendu, et un `export const` réassigné ne les atteindrait jamais.
//  `setEigeneFunktionen` remplace donc le CONTENU des deux tableaux, jamais
//  le tableau. Même geste que `setPausenregel` pour la règle de pause :
//  `normSd` l'appelle à chaque lecture des Stammdaten, et c'est le seul
//  endroit d'où le réglage entre.
//
//  CE QUE ÇA COÛTE, ET IL FAUT LE SAVOIR : le Nachweis du Lohn porte UNE
//  COLONNE PAR CODE (`NachweisTab`, `nachweis.js`, `nachweisVorlage.js`).
//  Une fonction ajoutée ajoute donc une colonne au Nachweis, pour tous les
//  mois. La décision du 08.08 « le Nachweis garde son gabarit » visait sa
//  mise en page, pas l'interdiction d'une fonction nouvelle ; l'écran le dit
//  à celui qui ajoute, pour que personne ne le découvre sur un bulletin.
// ============================================================
/** Les treize lignes officielles du Nachweis. Elles ne se suppriment pas.
 *  07.10.2026, Proprietaire, mot pour mot : « BE ( Bahnerder ) doit etre BAE et
 *  ATWS -B doit etre ATWS -BED ». Les CODES ne bougent pas (250, 400) : c'est
 *  le code qui porte la paie, les taux et le Nachweis ; seul le sigle change.
 *  Les anciens sigles restent lus (`ALTE_SCHREIBWEISEN`), et `normSd` réécrit
 *  à la lecture les clés déjà enregistrées (« 250 BE » → « 250 BAE »).
 *  21.10.2026, Wortlaut 552 : « la fonction 200 Arb tu la remplace par 200
 *  Helfer ». Même geste : le code 200 reste, le sigle devient HELFER, en
 *  capitales comme les douze autres et comme la Dispo l'écrit
 *  (« HELFER/BAE ») ; « ARB » et « ARBEITER » restent lus. Le 225 ARB W n'est
 *  pas nommé par la dictée et ne bouge pas. */
const EINGEBAUT = Object.freeze([
  { code: "100", kuerzel: "SI",      name: "Sicherungsposten" },
  { code: "150", kuerzel: "SA",      name: "Sakra" },
  { code: "175", kuerzel: "SA W",    name: "Sakra Weiche" },
  { code: "200", kuerzel: "HELFER",  name: "Helfer" },
  { code: "225", kuerzel: "ARB W",   name: "Arbeiter Weiche" },
  { code: "250", kuerzel: "BAE",     name: "Bahnerder" },
  { code: "275", kuerzel: "MO LF",   name: "Monteur / Lokführer" },
  { code: "300", kuerzel: "SAS",     name: "Schaltantragsteller" },   // 14.10.2026, Proprietaire : « SAS = Schaltantragsteller »
  { code: "325", kuerzel: "BÜP",     name: "Bahnübergangsposten" },
  { code: "350", kuerzel: "HBÜP",    name: "Hilfs-Bahnübergangsposten" },
  { code: "375", kuerzel: "HIB",     name: "Hilfsbediener" },
  { code: "400", kuerzel: "ATWS BED", name: "ATWS-Bediener" },
  { code: "425", kuerzel: "WS HFE",  name: "Weichenschließer / HFE" },
].map((f) => Object.freeze(f)));

/** Les sigles OFFICIELS d'avant un renommage, par code. La maison les lit
 *  encore (`ALTE_SCHREIBWEISEN`) ; ceux qui cherchent un sigle dans une PHRASE
 *  (l'assistant) les lisent aussi, parce que les gens diront « BE » longtemps. */
export const FRUEHERE_KUERZEL = Object.freeze({
  "200": Object.freeze(["ARB"]),
  "250": Object.freeze(["BE"]),
  "400": Object.freeze(["ATWS B"]),
});

/** Les NOMS complets d'avant un renommage, par code. 21.10.2026 (Wortlaut
 *  552) : avec le sigle ARB, le nom « Arbeiter » devient « Helfer ». Ceux qui
 *  fabriquent un nom de papier à partir du catalogue (le Prüfungsschein,
 *  « Prüfungsschein 200 ARB Arbeiter ») les relisent : un registre semé sous
 *  l'ancien nom doit se retrouver sous le nouveau. */
export const FRUEHERE_NAMEN = Object.freeze({
  "200": Object.freeze(["Arbeiter"]),
});

/** Les codes qu'on ne peut ni renommer ni retirer depuis l'écran. */
export const EINGEBAUTE_CODES = Object.freeze(EINGEBAUT.map((f) => f.code));

/** Le catalogue officiel, dans l'ordre du Nachweis, PLUS les fonctions
 *  réglées dans la maison. Son identité ne change jamais. */
export const FUNKTIONS_KATALOG = EINGEBAUT.map((f) => ({ ...f }));

/** Les sigles des fonctions maison, pour que `funktionsCode` les relise.
 *  Vidé et refait à chaque réglage : une fonction retirée cesse de compter. */
const EIGENE_SCHREIBWEISEN = {};

/** Une ligne de catalogue valable, ou `null`. Le code à trois chiffres est la
 *  condition (Wortlaut 04.08) ; un code officiel ne se redéfinit pas.
 *
 *  29.09.2026 — UPDATE 1 : un code déjà tenu par une COMBINAISON active n'est
 *  pas libre non plus. Sans cette porte, `302` pouvait devenir une fonction
 *  maison alors que `302 SAS/BE` désigne déjà une paire, et l'app aurait eu
 *  deux sens pour un même code — dont l'un paie et l'autre non. Le motif du
 *  refus se lit par `eigeneFunktionGrund` (un refus exige son motif). */
export function eigeneFunktionPruefen(f, sd) {
  const g = eigeneFunktionGrund(f, sd);
  return g.ok ? g.wert : null;
}

/** Le même jugement, AVEC son motif : `{ ok, wert, grund, code, text }`.
 *  `eigeneFunktionPruefen` garde sa forme d'avant (l'entrée ou `null`) parce
 *  que quatre appels de `App.jsx` la lisent comme un booléen ; le motif est
 *  donc une porte à côté, pas un changement de contrat. */
export function eigeneFunktionGrund(f, sd) {
  const code = clean(f && f.code);
  const refus = (grund, text) => ({ ok: false, wert: null, grund, code, text });
  const basis = eigeneFunktionBasis(f);
  if (basis.grund) return refus(basis.grund, basis.text);
  if (kombiCodesAktiv(sd).has(code))
    return refus("kombination", "Dieser Code gehört schon zu einer Kombination.");
  // l-revue-b (11.11.2026) · P099-04 : un code, une fonction. La ligne de
  // `sd.funktionen` qui vient APRÈS une ligne valable de même code ne devient
  // pas une fonction (`setEigeneFunktionen` garde la première) — et le dit.
  // Jugé par identité de la ligne : un brouillon hors liste n'est pas refusé.
  if (Array.isArray(sd && sd.funktionen)) {
    const erste = sd.funktionen.find((x) => { const w = eigeneFunktionBasis(x).wert; return !!w && w.code === code; });
    if (erste && erste !== f && sd.funktionen.includes(f))
      return refus("doppelt", "Dieser Code ist in der Liste schon vergeben.");
  }
  return { ok: true, wert: basis.wert, grund: "", code, text: "" };
}

/** Le jugement SANS la porte des combinaisons. C'est lui, et lui seul, que
 *  `setEigeneFunktionen` emploie : au chargement, une fonction maison déjà
 *  enregistrée ne doit pas disparaître parce que le catalogue préréglé porte
 *  `302` (concept update 1 : « `302` existant n'est jamais écrasé »). C'est la
 *  COMBINAISON qui cède — `normKombinationen` écarte un code devenu fonction —
 *  et l'écran de l'administrateur montre la collision. */
function eigeneFunktionBasis(f) {
  const code = clean(f && f.code);
  const kuerzel = clean(f && f.kuerzel);
  if (!/^\d{3}$/.test(code)) return { grund: "code", text: "Ein Code hat genau drei Ziffern." };
  if (EINGEBAUTE_CODES.includes(code))
    return { grund: "eingebaut", text: "Dieser Code gehört zum Nachweis und lässt sich nicht neu belegen." };
  if (!kuerzel) return { grund: "kuerzel", text: "Ohne Kürzel gibt es keine Funktion." };
  return { grund: "", text: "", wert: { code, kuerzel, name: clean(f && f.name) || kuerzel } };
}

/** Pose les fonctions de la maison. Appelé par `normSd`, et par personne
 *  d'autre : deux entrées auraient donné deux catalogues. */
export function setEigeneFunktionen(liste) { einsatzWeltGeaendert("funktionen", JSON.stringify(liste == null ? null : liste));
  const parCode = new Map();
  for (const f of Array.isArray(liste) ? liste : []) {
    const ok = eigeneFunktionBasis(f).wert;
    if (ok && !parCode.has(ok.code)) parCode.set(ok.code, ok);   // P099-04 : « un code existant n'est jamais écrasé » — la première ligne garde le code
  }
  const alle = [...EINGEBAUT.map((f) => ({ ...f })), ...parCode.values()]
    .sort((a, b) => a.code.localeCompare(b.code));
  FUNKTIONS_KATALOG.splice(0, FUNKTIONS_KATALOG.length, ...alle);
  FUNKTIONEN.splice(0, FUNKTIONEN.length, ...alle.map((f) => `${f.code} ${f.kuerzel}`));
  for (const k of Object.keys(EIGENE_SCHREIBWEISEN)) delete EIGENE_SCHREIBWEISEN[k];
  for (const f of parCode.values()) EIGENE_SCHREIBWEISEN[gross(f.kuerzel)] = f.code;
  return FUNKTIONS_KATALOG.length;
}

/** Ce que l'écran des Stammdaten montre et modifie. */
export const eigeneFunktionen = () =>
  FUNKTIONS_KATALOG.filter((f) => !EINGEBAUTE_CODES.includes(f.code)).map((f) => ({ ...f }));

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

/** Deux absences que la firme ne paie pas, comptées à part (clé lohn:ausfall_motive_1224) ; hors du catalogue : le gabarit garde ses colonnes. */
export const AUSFALL_MOTIVE = [
  { id: "kurzarbeit",     kuerzel: "Kurzarbeit",     name: "Kurzarbeit",     bezahlt: false, zusatz: false, motiv: true },
  { id: "schlechtwetter", kuerzel: "Schlechtwetter", name: "Schlechtwetter", bezahlt: false, zusatz: false, motiv: true },
];

const ZEIT_ALIAS = {
  "KURZARBEIT": "kurzarbeit", "SCHLECHTWETTER": "schlechtwetter",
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
  return k ? ZEIT_KATEGORIEN.find((z) => z.id === k) || AUSFALL_MOTIVE.find((z) => z.id === k) || null : null;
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

/** La liste telle que les menus déroulants la présentent. Son CONTENU suit le
 *  catalogue (`setEigeneFunktionen` la réécrit sur place) ; son identité, elle,
 *  ne bouge jamais — quinze écrans la tiennent depuis leur premier rendu. */
export const FUNKTIONEN = FUNKTIONS_KATALOG.map((f) => `${f.code} ${f.kuerzel}`);

// ============================================================
//  30.10.2026 — MELDUNG DES INHABERS NR. 10 : « Standardmäßig haben alle
//  Mitarbeiter die Funktion Helfer. »
//
//  Une fiche NEUVE naît avec cette fonction (écran des Stammdaten, Dispo), et
//  elle reste modifiable comme avant. Un homme dont la liste est VIDE se LIT
//  comme Helfer (`funktionenVon`) — en lecture seulement : aucune fiche
//  existante n'est réécrite, c'est au Inhaber d'en décider.
//  Le CODE porte le standard, pas le sigle : un renommage (ARB → HELFER,
//  Wortlaut 552) ne le déplace pas.
// ============================================================
export const STANDARD_FUNKTION_CODE = "200";
export const standardFunktion = () => funktionsLabel(STANDARD_FUNKTION_CODE);
/** Ce que les PORTES et les CALCULS lisent pour un homme : ses fonctions, ou
 *  Helfer quand la liste est vide. `funktionenVon` (verwaltung/logic.js) garde
 *  la donnée telle quelle — la Funktionsliste continue de compter « nicht
 *  eingeordnet » (Wortlaut 259), et rien de dérivé ne s'écrit sur un Helfer
 *  présumé. */
export const mitStandardFunktion = (liste) => {
  const l = Array.isArray(liste) ? liste.filter((x) => clean(x)) : [];
  return l.length ? l : [standardFunktion()];
};

// ------------------------------------------------------------
//  Les anciennes écritures — pour ne rien perdre du passé
// ------------------------------------------------------------
//  À gauche : ce qui a été tapé pendant des mois dans le plan.
//  À droite : le code officiel. Une Schicht de mars doit continuer de dire
//  quelle fonction elle portait.
const ALTE_SCHREIBWEISEN = {
  "SIPO": "100", "SI": "100", "SICHERUNGSPOSTEN": "100",
  // 16.09.2026, Proprietaire : « ASP c'est SIPO ». 81 lignes de la Dispo 2026
  // portent cette écriture ; sans cette ligne elles perdraient leur fonction.
  "ASP": "100",
  "SA": "150", "SAKRA": "150",
  "SA W": "175", "SAW": "175",
  "ARB": "200", "ARBEITER": "200",
  "ARB W": "225", "ARBW": "225",
  // 07.10.2026 : le sigle officiel devient BAE ; « BE » reste lu, c'est
  // l'écriture de tout ce qui a été enregistré avant.
  "BAE": "250", "BE": "250", "BAHNERDER": "250",
  "MO LF": "275", "MOLF": "275", "MO": "275", "LF": "275",
  "SAS": "300",
  "BÜP": "325", "BUEP": "325", "BUP": "325",
  "HBÜP": "350", "HBUEP": "350", "HBUP": "350",
  "HIB": "375", "HIBA": "375",
  // 07.10.2026 : le sigle officiel devient ATWS BED ; « ATWS B » reste lu.
  "ATWS BED": "400", "ATWS B": "400", "ATWS-BED": "400", "ATWSBED": "400", "ATWS-B": "400", "ATWS": "400",
  "WS HFE": "425", "HFE": "425", "WSHFE": "425",
  // Trois fonctions vivaient dans l'app sans figurer au Nachweis. Elles sont
  // rattachées à la ligne officielle la plus proche plutôt que jetées : les
  // Schichten qui les portent gardent un sens.
  "HELFER FA": "375", "SA-UV": "150", "SAUV": "150", "KOORDINATOR": "275",
  // 29.09.2026, Proprietaire (Wortlaut 224 ①) : « Helfer » sans autre précision
  // vaut 200 Arbeiter. Les 38 fiches réelles de la Checkliste écrivent
  // « Helfer (9) » et la Dispo « HELFER/BAE » ; jusqu'ici le mot seul rendait
  // null et la ligne disparaissait. « HELFER FA » reste 375, comme avant.
  "HELFER": "200",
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
  // 29.09.2026 — UPDATE 1 : UN CODE DE COMBINAISON N'EST PAS UNE FONCTION.
  // Sans cette ligne, « 302 SAS/BE » tombait au dernier recours ci-dessous :
  // le texte après le code inconnu (« SAS/BE ») ne rendait rien, mais une
  // écriture voisine comme « 302 SAS » aurait rendu 300 — et une paie se
  // serait calculée sous un code qui n'en porte aucune. Un code de
  // combinaison rend donc `null`, franchement.
  if (m && KOMBI_CODES.has(m[1])) return null;
  // Sinon on lit le libellé, ancien ou nouveau.
  if (ALTE_SCHREIBWEISEN[s]) return ALTE_SCHREIBWEISEN[s];
  // 14.09.2026 : le sigle d'une fonction réglée dans la maison se relit comme
  // un ancien libellé — sans quoi « FLAPO » écrit seul dans un plan importé
  // serait effacé alors même que la maison vient de créer la fonction.
  if (EIGENE_SCHREIBWEISEN[s]) return EIGENE_SCHREIBWEISEN[s];
  // Dernier recours : le texte APRÈS un éventuel code inconnu.
  const ohneZahl = s.replace(/^\d+\s*/, "");
  return ALTE_SCHREIBWEISEN[ohneZahl] || EIGENE_SCHREIBWEISEN[ohneZahl] || null;
}

// ============================================================
//  21.10.2026 — CE QUI A ÉTÉ BESTÄTIGT RESTE BESTÄTIGT QUAND UN SIGLE CHANGE.
//
//  Proprietaire, mot pour mot : « le änderung qui a ete fait ne doit pas pousser
//  les mitarbeiter a neue bestätigen...tt ce qui AVAI ETE BESTÄTIG T DOIS
//  RESTER BESTÄTIGT », puis « LA ENCE MOMENT LA NOTIFICATION A ENVOYER AU
//  MITARBEITER DE NEUE BESTÄTIGEN A CAUSE U CHANGEMNT ARB -> HELFER ».
//
//  LA CAUSE, MESURÉE. La confirmation d'une Schicht garde l'empreinte de ce
//  qui a été confirmé, et la fonction y entre par son LIBELLÉ (`snap.f`,
//  woche.js `schnappschuss`). `normFeld` comparait ce libellé en minuscules :
//  « 200 arb » n'était plus « 200 helfer », toute Schicht Helfer confirmée se
//  lisait « geändert », la cloche « neu bestätigen » partait, et la porte
//  « sans confirmation, rien ne compte » retirait ses heures de la paie. Le
//  renommage du 07.10 (BE → BAE, ATWS B → ATWS BED) portait le même défaut.
//
//  LA RÈGLE : deux écritures de fonction se comparent par leur CODE, comme
//  la paie les lit. Un sigle renommé n'est pas un changement de Schicht ; un
//  vrai changement de fonction (100 SI → 325 BÜP) en reste un. Une écriture
//  sans code se compare comme avant, pliée.
// ============================================================
/** La clef de comparaison d'une écriture de fonction : ses codes (« 200 »,
 *  « 300/250 » pour une paire ou une combinaison), sinon le texte plié. */
export function funktionsSchluessel(wert) {
  const s = clean(wert).replace(/\s+/g, " ");
  if (!s) return "";
  const kombi = kombiAusText(s);
  if (kombi) return `${kombi.erste}/${kombi.zweite}`;
  const codes = s.split("/").map((x) => funktionsCode(x));
  return codes.every(Boolean) ? codes.join("/") : s.toLowerCase();
}

/** L'écriture officielle d'une fonction quelconque. Une chaîne sans code est
 *  EFFACÉE (Wortlaut 04.08 : « pas de fonction sans code ») — elle ne peut
 *  ni s'afficher ni remonter au Lohn. */
export function normFunktion(fn) {
  const code = funktionsCode(fn);
  return code ? funktionsLabel(code) : "";
}

/** L'affichage d'une cellule à une OU deux fonctions : « 300 SAS / 250 BE ».
 *  Décision de Proprietaire du 17.09.2026 : une personne peut tenir deux fonctions
 *  le même jour (la Dispo écrivait « SAS/BAE »). L'écran et le Nachweis
 *  montrent les deux ; la paie ne compte que la PREMIÈRE. Sans seconde
 *  fonction, l'écriture reste exactement celle d'avant. */
export const funktionAnzeige = (funktion, zweitfunktion = "") => {
  const a = String(funktion || "").trim(), b = String(zweitfunktion || "").trim();
  return a && b ? `${a} / ${b}` : (a || b);
};

/** Découpe « 300 SAS / 250 BE » (classeur Baukasten, Dispo) en ses deux
 *  fonctions. Une écriture simple rend une seconde fonction vide ; une
 *  troisième est ignorée, la maison n'en connaît que deux. */
export const funktionenTeilen = (text) => {
  // 29.09.2026 — WORTLAUT 229 : un CODE DE COMBINAISON se découpe en ses deux
  // fonctions (« 302 SAS/BE », « 302 » → « 300 SAS » / « 250 BE »). Sans
  // cela, la barre du sigle combiné donnait « 302 SAS » + « BE » : une
  // première moitié sans code, donc des heures sans fonction au Nachweis.
  const kombi = kombiAusText(text);
  if (kombi) return { funktion: funktionsLabel(kombi.erste), zweitfunktion: funktionsLabel(kombi.zweite) };
  const teile = String(text || "").split("/").map((x) => x.trim()).filter(Boolean);
  return { funktion: teile[0] || "", zweitfunktion: teile[1] || "" };
};

/** La combinaison qu'un texte désigne, ou null : par son code en tête
 *  (« 302 SAS/BE », « 302 ») ou par son sigle seul (« SAS/BE »). */
export const kombiAusText = (text) => {
  const s = gross(text);
  if (!s) return null;
  const m = s.match(/^(\d{3})\b/);
  if (m && KOMBI_CODES.has(m[1])) return KOMBINATIONEN.find((k) => k.code === m[1]) || null;
  const direkt = KOMBINATIONEN.find((k) => gross(k.kuerzel) === s);
  if (direkt) return direkt;
  // 07.10.2026 — UN SIGLE PEUT CHANGER, UN CODE NON. « SAS/BE » écrit avant le
  // renommage (BE → BAE) désigne toujours la paire 300/250 : on lit chaque
  // moitié par son code, et l'ORDRE reste un fait (BE/SAS n'est pas SAS/BE).
  const teile = s.split("/").map((x) => x.trim());
  if (teile.length !== 2) return null;
  const a = funktionsCode(teile[0]), b = funktionsCode(teile[1]);
  if (!a || !b) return null;
  return KOMBINATIONEN.find((k) => k.erste === a && k.zweite === b) || null;
};

/** LE CODE SOUS LEQUEL LA PAIE COMPTE — Wortlaut 229 (29.09.2026) : « les
 *  doubles fonctions sont abgerechnet en fonction de la première fonction
 *  utilisée, donc SAS/BE est abgerechnet comme la fonction SAS ». Une paire
 *  (« 300 SAS / 250 BE », « SAS/BE ») compte sous sa PREMIÈRE fonction ; un
 *  code de combinaison (« 302 SAS/BE », « 302 ») compte sous sa première
 *  fonction (`erste`), parce qu'il ne porte aucun taux propre ; une fonction
 *  seule compte sous son code. `funktionsCode`, lui, garde son verdict
 *  (« un code de combinaison n'est pas une fonction ») pour les portes qui
 *  jugent une qualification : là, les DEUX fonctions se jugent. */
export const abrechnungsCode = (fn) => {
  const kombi = kombiAusText(fn);
  if (kombi) return kombi.erste;
  const s = String(fn || "");
  if (s.includes("/")) return funktionsCode(funktionenTeilen(s).funktion);
  return funktionsCode(fn);
};

/** « SA/BE » — l'écriture COURTE d'une paire, celle de la Dispo, du menu du
 *  Wochenplan et de la carte de la mosaïque (Proprietaire, 17.09.2026 : « choisir la
 *  seconde en bas ne me plaît pas, ça sort SA/BE »). Une fonction seule garde
 *  son écriture officielle ; le Nachweis garde la forme longue avec les codes. */
export const funktionKurz = (funktion, zweitfunktion = "") => {
  const a = funktionsCode(funktion), b = funktionsCode(zweitfunktion);
  if (a && b && a !== b) return `${funktionsKuerzel(a)}/${funktionsKuerzel(b)}`;
  return funktionAnzeige(funktion, a && b ? "" : zweitfunktion);
};

/** Les paires que le menu propose d'un seul geste, en CODES (un sigle peut
 *  changer, un code non). Sans réglage de la maison : les paires que la Dispo
 *  écrivait (SA/BAE, SAS/BAE, SI/BAE, HIBA/SIPO, SA/BED, HELFER/BAE). La
 *  PREMIÈRE compte pour le Lohn. Une liste vide réglée = aucune paire. */
export const DOPPELFUNKTIONEN_STANDARD = Object.freeze([
  ["150", "250"], ["300", "250"], ["100", "250"], ["375", "100"], ["150", "400"], ["200", "250"],
]);

/** La liste stricte : codes connus, jamais la même fonction deux fois, sans
 *  doublon. Accepte [a, b] ou { erste, zweite }, codes ou écritures. */
export const normDoppelfunktionen = (liste) => {
  const out = []; const gesehen = new Set();
  for (const p of (Array.isArray(liste) ? liste : [])) {
    const a = funktionsCode(Array.isArray(p) ? p[0] : (p && p.erste));
    const b = funktionsCode(Array.isArray(p) ? p[1] : (p && p.zweite));
    if (!a || !b || a === b) continue;
    const k = `${a}/${b}`;
    if (gesehen.has(k)) continue;
    gesehen.add(k); out.push([a, b]);
  }
  return out;
};

/** Les paires en vigueur : celles des Stammdaten si la maison en a réglé,
 *  sinon le standard. */
export const doppelfunktionenVon = (sd) =>
  (Array.isArray(sd && sd.doppelfunktionen) ? normDoppelfunktionen(sd.doppelfunktionen) : DOPPELFUNKTIONEN_STANDARD.map((p) => [...p]));

/** Les entrées du menu : la VALEUR porte les deux fonctions en écriture
 *  officielle (« 150 SA / 250 BE », ce que la cellule découpe), le LIBELLÉ est
 *  court (« SA/BE »). */
export const doppelfunktionOptionen = (sd) => doppelfunktionenVon(sd).map(([a, b]) => ({
  erste: a, zweite: b,
  wert: funktionAnzeige(funktionsLabel(a), funktionsLabel(b)),
  kurz: `${funktionsKuerzel(a)}/${funktionsKuerzel(b)}`,
}));

// ============================================================
//  29.09.2026 — UPDATE 1 : LE CATALOGUE DES COMBINAISONS (« 302 SAS/BE »).
//
//  Concept de professionnalisation, update 1 (Wortlaut 219) : « S'ajoute une
//  entrée de combinaison au catalogue, DISTINCTE d'une fonction simple : code,
//  libellé, code primaire, code secondaire, actif, date d'effet. 302 = SAS/BE
//  est préréglé. »
//
//  CE QUI DISTINGUE UNE COMBINAISON D'UNE FONCTION, ET POURQUOI ÇA COMPTE.
//  Une fonction PAIE : `rateFor` lit son code, `funktionsZusatz` y accroche
//  des euros. Une combinaison ne paie RIEN : elle NOMME une paire déjà
//  stockée en deux composantes. C'est pour cela que `funktionsCode("302
//  SAS/BE")` rend `null` (voir la porte posée plus haut) : si le code combiné
//  pouvait se résoudre en fonction, une paie se calculerait sous 302 — un
//  salaire sous un code qui n'a pas de barème.
//
//  LE STOCKAGE NE CHANGE PAS. La cellule garde `funktion` et `zweitfunktion`,
//  `packWeek` garde son index 6, le Nachweis garde ses deux codes. 302 est une
//  LECTURE, jamais une écriture. Rien ici ne convertit une cellule.
//
//  L'ORDRE COMPTE. `SAS/BE` et `BE/SAS` ne fusionnent jamais : la première
//  fonction est celle qui paie (`lohn.js` l. 597, `rateFor(..., e.funktion)`),
//  donc deux paires inversées sont deux faits différents, pas deux écritures
//  du même.
//
//  LES CINQ AUTRES PAIRES DE LA DISPO restent des `DOPPELFUNKTIONEN` sans
//  code : la maison n'en a réglé aucune. Une paire sans code garde l'écriture
//  courte d'avant (« SA/BE ») — un code inventé ici serait un fait inventé.
// ============================================================
/** La seule combinaison préréglée. Wortlaut 219 : « 302 = SAS/BE ». */
export const KOMBINATIONEN_STANDARD = Object.freeze([
  Object.freeze({ code: "302", kuerzel: "SAS/BAE", name: "Schaltantragsteller / Bahnerder",
    erste: "300", zweite: "250", aktiv: true, gueltigAb: "" }),
]);

/** Les codes tenus par une combinaison, pour que `funktionsCode` les refuse.
 *  Semé avec le standard : la porte doit tenir AVANT le premier `normSd`,
 *  sinon un banc — ou le premier rendu — lirait « 302 SAS » comme du 300. */
const KOMBI_CODES = new Set(KOMBINATIONEN_STANDARD.map((k) => k.code));

/** Les combinaisons en vigueur pour le module, posées par `setKombinationen`.
 *  Même doctrine que `FUNKTIONS_KATALOG` : le CONTENU change, jamais la
 *  référence — les écrans qui la tiennent depuis leur premier rendu la
 *  voient bouger. */
export const KOMBINATIONEN = KOMBINATIONEN_STANDARD.map((k) => ({ ...k }));

/** La date d'effet, normalisée : `""` (depuis toujours) ou `YYYY-MM-DD`.
 *  Même doctrine que `gueltigAbVon` de `lohn.js` — recopiée et non importée,
 *  `lohn.js` important déjà ce fichier. */
const kombiGueltigAb = (k) => {
  const s = clean(k && k.gueltigAb);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : "";
};

/** Le JOUR nommé par l'appelant : une `Date`, `YYYY-MM-DD`, ou `YYYY-MM` (jugé
 *  à son premier jour, comme la paie juge un mois). `null` = aucun jour nommé ;
 *  `""` = un jour donné mais illisible. */
const kombiTag = (d) => {
  if (d == null || d === "") return null;
  if (d instanceof Date) return isNaN(d.getTime()) ? ""
    : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const s = clean(d);
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  if (/^\d{4}-\d{2}$/.test(s)) return `${s}-01`;
  return "";
};

/** Cette combinaison vaut-elle CE jour-là ? Sans date d'effet : toujours.
 *  Aucun jour nommé : aujourd'hui — un menu qui ne dit pas de quel jour il
 *  parle parle du jour même, et il ne doit pas proposer un code qui n'existe
 *  pas encore. Un jour donné mais illisible ne vaut rien : on ne devine pas. */
export function kombiGiltAm(k, datum) {
  const ab = kombiGueltigAb(k);
  if (!ab) return true;
  const tag = kombiTag(datum);
  if (tag === null) return kombiTag(new Date()) >= ab;
  if (!tag) return false;
  return tag >= ab;
}

/** La liste STRICTE. Une entrée entre si, et seulement si : son code a trois
 *  chiffres, ce code n'est ni une fonction intégrée ni une fonction maison,
 *  ses deux fonctions sont connues et différentes, elle porte un sigle, et son
 *  code n'a pas déjà été pris par une entrée précédente de la même liste.
 *  Tout le reste est écarté — silencieusement ici, avec son motif dans
 *  `kombinationGrund`, qui est la porte de l'écran. */
export const normKombinationen = (liste, sd) => {
  const out = []; const gesehen = new Set();
  for (const k of (Array.isArray(liste) ? liste : [])) {
    const g = kombinationGrund(k, sd, gesehen);
    if (!g.ok) continue;
    gesehen.add(g.wert.code);
    out.push(g.wert);
  }
  return out;
};

/** Le jugement d'UNE entrée, AVEC son motif : `{ ok, wert, grund, code, text }`.
 *  `vergeben` (facultatif) porte les codes déjà pris par la liste en cours —
 *  c'est LUI qui dit le doublon, et pas les Stammdaten : une entrée déjà
 *  enregistrée doit pouvoir se relire sans se refuser elle-même.
 *  `sd` sert aux fonctions MAISON, que `FUNKTIONS_KATALOG` porte déjà dès que
 *  `normSd` est passé ; il reste au rang deux pour la symétrie avec
 *  `eigeneFunktionGrund`. */
export function kombinationGrund(k, sd, vergeben) {
  const code = clean(k && k.code);
  const refus = (grund, text) => ({ ok: false, wert: null, grund, code, text });
  if (!/^\d{3}$/.test(code)) return refus("code", "Ein Code hat genau drei Ziffern.");
  // 29.09.2026 — LES CODES DÉJÀ TENUS PAR UNE FONCTION. `FUNKTIONS_KATALOG`
  // porte les intégrées et, dès que `normSd` est passé, les fonctions maison ;
  // `sd` sert à juger AVANT ce passage, pour que l'écran des Stammdaten montre
  // la collision à l'instant de la frappe et non au rechargement suivant.
  // Une ligne de `sd.funktionen` est jugée par LA MÊME règle que
  // `setEigeneFunktionen` (`eigeneFunktionBasis`) : une ligne encore incomplète
  // ne tient aucun code. Sans cela, le « 302 » tapé dans une ligne de fonction
  // sans sigle — une ligne qui ne deviendra jamais une fonction — faisait
  // disparaître la combinaison 302 de l'écran, puis revenir : une collision
  // inventée, et les deux listes du module se seraient contredites.
  const funktionen = new Set(FUNKTIONS_KATALOG.map((f) => f.code));
  if (Array.isArray(sd && sd.funktionen))
    for (const f of sd.funktionen) {
      const w = eigeneFunktionBasis(f).wert;
      if (w) funktionen.add(w.code);
    }
  if (funktionen.has(code))
    return refus("funktion", "Dieser Code gehört schon zu einer Funktion.");
  if (vergeben && vergeben.has(code))
    return refus("doppelt", "Dieser Code ist in der Liste schon vergeben.");
  const erste = funktionsCode(k && k.erste), zweite = funktionsCode(k && k.zweite);
  if (!erste || !zweite) return refus("unbekannt", "Beide Funktionen müssen im Funktionskatalog stehen.");
  if (erste === zweite) return refus("gleich", "Erste und zweite Funktion müssen verschieden sein.");
  // 07.10.2026 — un sigle qui n'est que l'écriture courte de ses deux codes
  // (« SAS/BE ») suit le catalogue : il se réécrit avec les sigles du jour
  // (« SAS/BAE »). Un libellé choisi par la maison, lui, ne se touche pas.
  const roh = clean(k && k.kuerzel);
  const kurz = `${funktionsKuerzel(erste)}/${funktionsKuerzel(zweite)}`;
  const rohTeile = roh.split("/").map((x) => x.trim());
  const nurKurzform = rohTeile.length === 2
    && funktionsCode(rohTeile[0]) === erste && funktionsCode(rohTeile[1]) === zweite;
  const kuerzel = !roh || nurKurzform ? kurz : roh;
  return { ok: true, grund: "", code, text: "", wert: {
    code, kuerzel, erste, zweite,
    name: clean(k && k.name) || `${funktionsName(erste)} / ${funktionsName(zweite)}`,
    aktiv: (k && k.aktiv) !== false,
    gueltigAb: kombiGueltigAb(k),
  } };
}

/** L'entrée valable, ou `null`. Symétrique d'`eigeneFunktionPruefen`. */
export function kombinationPruefen(k, sd) {
  const g = kombinationGrund(k, sd);
  return g.ok ? g.wert : null;
}

/** Pose les combinaisons de la maison. Appelé par `normSd`, et par personne
 *  d'autre — comme `setEigeneFunktionen`, et APRÈS lui : une fonction maison
 *  déjà enregistrée bat une combinaison préréglée qui voudrait son code. */
export function setKombinationen(liste) { einsatzWeltGeaendert("kombinationen", JSON.stringify(liste == null ? null : liste));
  // Le STANDARD passe lui aussi par la liste stricte : si la maison a déjà une
  // fonction 302, la combinaison préréglée doit en sortir — sinon un même code
  // désignerait à la fois une fonction qui paie et une paire qui ne paie pas.
  const alle = normKombinationen(Array.isArray(liste) ? liste : KOMBINATIONEN_STANDARD);
  KOMBINATIONEN.splice(0, KOMBINATIONEN.length, ...alle);
  KOMBI_CODES.clear();
  // Une combinaison DÉSACTIVÉE réserve encore son code à `funktionsCode` :
  // « 302 SAS/BE » ne doit pas redevenir lisible comme du 300 le jour où
  // quelqu'un décoche la case, sinon d'anciennes écritures changeraient de sens.
  for (const k of alle) KOMBI_CODES.add(k.code);
  return KOMBINATIONEN.length;
}

/** Les combinaisons en vigueur : celles des Stammdaten si la maison en a
 *  réglé, sinon le standard. Une liste vide réglée = aucune combinaison. */
export const kombinationenVon = (sd) =>
  normKombinationen(Array.isArray(sd && sd.kombinationen) ? sd.kombinationen : KOMBINATIONEN_STANDARD, sd);

/** Les codes qu'une combinaison ACTIVE tient — ce qu'`eigeneFunktionGrund`
 *  refuse d'attribuer à une fonction. Une combinaison encore à venir
 *  (`gueltigAb` future) réserve elle aussi son code : sinon la collision
 *  éclaterait le jour de son entrée en vigueur, quand il serait trop tard. */
const kombiCodesAktiv = (sd) =>
  new Set((sd ? kombinationenVon(sd) : KOMBINATIONEN).filter((k) => k.aktiv).map((k) => k.code));

/** L'entrée de catalogue qui nomme CETTE paire ORDONNÉE, ou `null`.
 *  `BE/SAS` ne trouve pas l'entrée de `SAS/BE` : l'ordre est un fait. */
export const kombiFuer = (funktion, zweitfunktion, sd, datum) => {
  const a = funktionsCode(funktion), b = funktionsCode(zweitfunktion);
  if (!a || !b || a === b) return null;
  return kombinationenVon(sd).find((k) => k.erste === a && k.zweite === b && k.aktiv && kombiGiltAm(k, datum)) || null;
};

/** Ce que l'œil lit d'une paire : « 302 SAS/BE » quand un code existe et vaut
 *  ce jour-là, sinon l'écriture courte d'avant (« SAS/BE », « 150 SA »).
 *  Jamais une écriture vide : une paire sans code garde celle qu'elle avait. */
export const kombiLabel = (funktion, zweitfunktion, sd, datum) => {
  const k = kombiFuer(funktion, zweitfunktion, sd, datum);
  return k ? `${k.code} ${k.kuerzel}` : funktionKurz(funktion, zweitfunktion);
};

/** LES ENTRÉES DU MENU DU WOCHENPLAN, NOMMÉES. Concept update 1 : « Dans le
 *  Wochenplan, 302 SAS/BE se sélectionne EN UN GESTE. »
 *
 *  `doppelfunktionOptionen` reste intacte — quatre assertions du banc du 17.09
 *  la tiennent à `{ erste, zweite, wert, kurz }` exactement, et une paire sans
 *  code n'a rien de neuf à dire. Cette porte-ci est la MÊME liste avec deux
 *  champs de plus : `code` (vide tant que la maison n'a rien réglé) et
 *  `label`, qui est ce que l'œil doit lire. La VALEUR ne bouge pas : c'est
 *  toujours « 300 SAS / 250 BE » que la cellule découpe en deux composantes,
 *  parce que le code combiné n'entre JAMAIS dans une cellule.
 *
 *  Une combinaison réglée pour une paire absente des `Doppelfunktionen` n'a
 *  pas d'entrée de menu : le menu est la liste des paires, pas celle des
 *  codes. C'est l'écran des Stammdaten (B4) qui règle les deux ensemble. */
export const kombiOptionen = (sd, datum) => doppelfunktionOptionen(sd).map((o) => {
  const k = kombiFuer(o.erste, o.zweite, sd, datum);
  return { ...o, code: k ? k.code : "", label: k ? `${k.code} ${k.kuerzel}` : o.kurz };
});

/** LA PHRASE DE LA PAIE, pour le bulletin et le Nachweis. Concept update 1 :
 *  « La règle de paie de la fonction primaire reste jusqu'à décision
 *  explicite ; elle s'affiche sur le bulletin et le Nachweis. » Sans
 *  combinaison en vigueur, il n'y a rien à dire : chaîne vide, et l'écran
 *  n'affiche pas une règle qui ne s'applique à personne. */
export const kombiLohnHinweis = (sd) =>
  kombinationenVon(sd).some((k) => k.aktiv)
    ? "Bei einer Kombination zählt für den Lohn nur die erste Funktion; die zweite wird nicht vergütet."
    : "";

/** LE RATTACHEMENT DES PAIRES HISTORIQUES — jamais une conversion.
 *  Concept update 1 : « les paires historiques 300 SAS + 250 BE sont
 *  converties vers la nouvelle entrée SEULEMENT si la correspondance est sans
 *  ambiguïté ; les deux composantes d'origine, les montants passés et les
 *  codes de fonctions simples sont conservés. »
 *
 *  Ce que rend cette fonction n'écrit RIEN : `{ zuordnung, offen }`. Les
 *  cellules stockées gardent leurs deux composantes ; ce qui change, c'est ce
 *  que l'écran en dit. `offen` liste les paires laissées telles quelles — une
 *  paire qu'on ne sait pas nommer reste visible, jamais absorbée en silence. */
export function kombinationenMigrieren(sd, datum) {
  const kombis = kombinationenVon(sd);
  const zuordnung = [], offen = [];
  for (const [a, b] of doppelfunktionenVon(sd)) {
    const treffer = kombis.filter((k) => k.erste === a && k.zweite === b && k.aktiv && kombiGiltAm(k, datum));
    if (treffer.length === 1) zuordnung.push({ erste: a, zweite: b, code: treffer[0].code, kuerzel: treffer[0].kuerzel });
    else offen.push({ erste: a, zweite: b, kurz: `${funktionsKuerzel(a)}/${funktionsKuerzel(b)}`,
      grund: treffer.length ? "mehrdeutig" : "kein_code" });
  }
  return { zuordnung, offen };
}

// ------------------------------------------------------------
//  LES TROIS ACTES DU CATALOGUE, RENDUS COMME ENTRÉES DE JOURNAL.
//
//  Ils ne SONT PAS écrits ici : c'est l'écran qui les passe à `logEreignis`.
//  Même geste que `modules/verlauf/baustellenName.js` (05.09.2026) — la règle
//  sort du composant pour qu'un banc puisse la jouer, et le refus porte son
//  motif au journal, sans quoi « refusé » ne dirait rien à celui qui relit.
// ------------------------------------------------------------
/** La combinaison est entrée au catalogue. */
export const kombinationAngelegtEreignis = (k) => ({
  aktion: "kombination_angelegt",
  detail: `${k && k.code || ""} ${k && k.kuerzel || ""}`.trim(),
  erste: (k && k.erste) || "", zweite: (k && k.zweite) || "", gueltigAb: (k && k.gueltigAb) || "",
});

/** La combinaison a quitté le catalogue. Les cellules, elles, ne bougent pas :
 *  elles portaient deux composantes avant, elles les portent encore. */
export const kombinationEntferntEreignis = (k) => ({
  aktion: "kombination_entfernt",
  detail: `${k && k.code || ""} ${k && k.kuerzel || ""}`.trim(),
  erste: (k && k.erste) || "", zweite: (k && k.zweite) || "",
});

/** Le code demandé était pris. Le motif entre au journal AVEC le refus —
 *  « un refus exige son motif » (09.08.2026). */
export const kombinationKollisionEreignis = (g) => ({
  aktion: "kombination_kollision_verweigert",
  detail: (g && g.code) || "",
  grund: (g && g.grund) || "",
  text: (g && g.text) || "",
});

/** La fonction est-elle celle du Sakra ? Le Sakra porte la responsabilité de
 *  la sécurité du chantier : plusieurs écrans en dépendent, donc la question
 *  se pose ici une seule fois. */
export function istSakra(fn) {
  const c = funktionsCode(fn);
  return c === "150" || c === "175" || c === "300";
}

// ============================================================
//  21.10.2026 — WORTLAUT 552 : QUI REÇOIT TOUTE LA SCHICHT.
//
//  Proprietaire, mot pour mot : « ce n est que le Sakra , le SAS , et le Büp qui
//  recoit tout les infos avec les ansprechpartner et tout les autres infos.
//  mais tout les autres fonctions ne recois que sa fonctions dans le
//  baustelle avec juste les noms des collegues ( et leur fnction) ».
//
//  LE SAKRA est celui que le plan reconnaît déjà comme tel quand il cherche
//  le Sakra d'une équipe (`isSakraFn`, lohn.js, lu par `sakraOf`) : 150 SA et
//  175 SA W. Le SAS est le 300, le BÜP le 325. Le 350 HBÜP n'est pas le BÜP,
//  c'est son aide, et la dictée ne le nomme pas : il reçoit la Schicht
//  courte, comme le SI ou le HELFER.
//
//  UNE PAIRE COMPTE PAR SES DEUX MOITIÉS. Un « SA/BAE » tient le poste de
//  Sakra ce jour-là : il reçoit tout. Un code de combinaison (« 302 SAS/BAE »)
//  se lit par ses deux fonctions, comme partout ailleurs dans ce fichier.
//  Une cellule sans fonction lisible ne reçoit pas tout : on n'ouvre pas les
//  contacts du client sur une ignorance.
// ============================================================
/** Les codes qui reçoivent la Schicht entière. */
export const VOLLE_SCHICHT_CODES = Object.freeze(["150", "175", "300", "325"]);

/** Les codes que porte une cellule, paire et combinaison dépliées. */
function zellenCodes(funktion, zweitfunktion) {
  const raus = [];
  for (const f of [funktion, zweitfunktion]) {
    const k = kombiAusText(f);
    if (k) { raus.push(k.erste, k.zweite); continue; }
    const t = funktionenTeilen(f);
    raus.push(funktionsCode(t.funktion), funktionsCode(t.zweitfunktion));
  }
  return raus.filter(Boolean);
}

/** Cette cellule reçoit-elle TOUTES les informations de la Schicht ? */
export function volleSchichtInfo(funktion, zweitfunktion = "") {
  return zellenCodes(funktion, zweitfunktion).some((c) => VOLLE_SCHICHT_CODES.includes(c));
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
