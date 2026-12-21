// ============================================================
//  UPDATE 2 · 29.09.2026 — L'ADAPTATEUR DE LA GRAMMAIRE DE LA DISPO.
//
//  Concept section 3 phase B, clause 219 : « L'importeur reçoit un adaptateur
//  dédié à la grammaire mesurée de la Dispo ». Le relevé D1 du 28.09 a mesuré
//  cette grammaire au caractère près, et il a mesuré aussi le verdict de
//  l'importeur de la maison sur le vrai classeur : zéro semaine, zéro Kasten,
//  zéro ligne. Pas une erreur, un SILENCE — `verbrauch` et `preis` revenaient
//  même peuplés par les défauts du code.
//
//  CE FICHIER NE REMPLACE PAS `excel.js`. `parseWorkbook` relit l'export de la
//  MAISON (marqueurs T/D/P/A/R/M/G/S en colonne A, groupes de neuf colonnes) ;
//  ici on lit le classeur de la DISPO, qui n'a ni marqueurs ni groupes de neuf.
//  Deux grammaires, deux lecteurs — les mélanger aurait fait un lecteur qui se
//  trompe silencieusement sur les deux.
//
//  IL EST PUR. Il reçoit un classeur DÉJÀ lu par `xlsx` (un objet
//  `{ SheetNames, Sheets }`), il rend des données, il n'écrit rien, il ne lit
//  aucun fichier et il n'importe même pas `xlsx` : les adresses de cellules se
//  fabriquent ici (`zellAdresse`). L'écriture est le geste de l'appelant,
//  APRÈS l'aperçu et la sauvegarde que le concept exige.
//
//  CE QU'IL NE FAIT JAMAIS.
//    · Il ne touche pas au PERSONNEL de la maison : il n'existe pas de feuille
//      `Stammdaten` dans ce classeur (D1 §4, quatrième cause), et
//      `Mitarbeiter-Liste` est une matrice de qualifications. Une lecture naïve
//      de ses colonnes H, I et J produirait des fiches FAUSSES et non vides —
//      « ce qui est pire » (D1). Les noms lus ici restent dans la Schicht et
//      n'ouvrent aucune fiche.
//    · Il ne pose jamais `einweisung.status`, ni `einweisung.pflicht` : une
//      obligation et un état sont des couches SUPÉRIEURES de vérité, et une
//      note importée est une couche inférieure. Seul un geste humain les pose.
//    · Il ne pose jamais `days[].status` ni `days[].kritisch` depuis une note :
//      « Abgesagt … » reste un avertissement sur SA cellule, il n'annule rien
//      et surtout il n'annule aucun autre jour.
//    · Il ne convertit jamais une quantité en Box : « 4TD » est une quantité de
//      quatre unités des articles TD du catalogue (Wortlaut 224 ②), jamais un
//      nombre de Box, qui reste le champ propre des ATWS (clause 220).
//
//  LA FENÊTRE EST OBLIGATOIRE (Wortlaut 223, règle 31 : « À chaque import,
//  l'utilisateur choisit date de début et date de fin ; par défaut, la semaine
//  sélectionnée, jamais toute l'année sans choix »). Sans `von` ni `bis`,
//  `dispoLesen` ne rend AUCUNE semaine et le dit (`fenster.fehlt`). C'est le
//  seul endroit où cette règle peut être tenue : un défaut « toutes les
//  semaines » ici ferait entrer 54 onglets au premier clic distrait.
// ============================================================
import { clean, isX, slug } from "./format.js";
import { isoDay, revDate, weekTagFor } from "./dates.js";
import { emptyBlock, zusatzNormalisieren } from "./woche.js";
// Wortlaut 254 : la marque du Kasten a UNE règle, celle de `zusatz.js`.
import { kastenEigentumNormalisieren } from "../modules/einsatzsteuerung/zusatz.js";
import { funktionsCode, funktionenTeilen, normFunktion } from "./funktionen.js";
import { schalterAn } from "./schalterKarte.js";   // dispo:g_projektnr_1211 (AUS)

// ------------------------------------------------------------
//  1. La grille mesurée (D1 §2.1)
// ------------------------------------------------------------
/** Le nom d'un onglet de semaine. Le filtre de `parseWorkbook`
 *  (`/^\d\d\.\d\d-\d\d\.\d\d\.\d\d$/`) retenait ZÉRO onglet sur 67 : le
 *  classeur écrit l'année aussi sur la date de DÉBUT. Ce motif-ci accepte les
 *  deux écritures, et la séparation par une espace des deux formes
 *  irrégulières mesurées (`29.12-04.01.2026`, `04.05.26 10.05.26`). Sur le
 *  classeur réel il retient 54 onglets sur 67, et exactement les 54 onglets de
 *  semaine : ni les sept listes de secteur, ni `Mitarbeiter-Liste`, ni les
 *  cinq `TabelleN` vides. */
export const DISPO_BLATT_MUSTER =
  /^(\d{2})\.(\d{2})(?:\.(\d{2,4}))?(?:\s*[-–—]\s*|\s+)(\d{2})\.(\d{2})\.(\d{2,4})$/;
/** Le jour occupe SIX colonnes, et les sept groupes commencent en A, G, M, S,
 *  Y, AE, AK — mesuré sur les quatre onglets de septembre, trois preuves
 *  indépendantes (D1 §2.1). La dernière colonne utile est AP, la 42e. */
export const DISPO_SPALTEN_SCHRITT = 6;
export const DISPO_TAG_SPALTEN = Object.freeze([1, 7, 13, 19, 25, 31, 37]);
/** Les deux articles TD du catalogue (`MATERIAL_STAMMDATEN`). Wortlaut 224 ② :
 *  « TD est un MATÉRIEL, la Technische Detektion ». Ils sont nommés ici et non
 *  importés, pour la même raison qu'en tête d'`atws.js` : le catalogue vit dans
 *  `modules/material/logic.js`, qui importe `lib/woche.js`, et le banc
 *  confronte cette liste au catalogue RÉEL, article par article.
 *  AUCUN identifiant n'est POSÉ à l'import : « 4TD » ne dit pas lequel des
 *  deux, et choisir serait inventer (n°450). La position garde son nom. */
export const DISPO_TD_ARTIKEL = Object.freeze(["std-atws-zollner-td", "std-atws-se-td"]);
/** Les natures qu'une cellule peut recevoir dans l'aperçu. */
export const DISPO_ARTEN = Object.freeze(["titel", "personal", "etikette", "material",
  "hinweis", "warnung", "absenz", "kontakt", "unbekannt"]);
/** Où la valeur atterrit dans le modèle : sur le Kasten, sur la cellule de
 *  jour, dans le Zusatz de la cellule — ou nulle part. */
export const DISPO_ZIELE = Object.freeze(["kasten", "tag", "feld"]);
/**
 *  LES ÉCRITURES DE FONCTION PROPRES À LA DISPO, et seulement celles que le
 *  Wortlaut a déjà TRANCHÉES.
 *
 *  Wortlaut 223, règle 28, confirmée mot pour mot par 223 bis : « BAE =
 *  Bahnerder (250 BE dans l'application) ». `ALTE_SCHREIBWEISEN`
 *  (`funktionen.js`) ne porte pas encore ce sigle ; mesuré le 29.09 sur le
 *  vrai classeur, 110 lignes de personnel perdaient pour ce seul mot leur
 *  fonction ET les deux noms de la ligne.
 *
 *  `BED` Y ENTRE DEPUIS LE 29.09 AU SOIR. Le Wortlaut 223 disait « BED désigne
 *  ici un Bediener, GÉNÉRALEMENT ATWS-Bediener (400 ATWS B) ; vérifier la
 *  qualification sur la Schicht », et un « généralement » n'était pas une
 *  correspondance : 41 lignes sortaient en « à classifier ». Le Wortlaut 250
 *  (4) tranche : « BED = Bedienner ». La maison n'a qu'une fonction « Bediener »
 *  sans qualificatif, 400 ATWS B (375 HIB est le Hilfsbediener) : BED se lit
 *  donc 400 ATWS B. La qualification reste jugée par la porte du plan, comme
 *  pour toute fonction lue dans un classeur.
 *
 *  La table est ici et non dans `funktionen.js` parce que c'est une règle de
 *  LECTURE du classeur de la Dispo, pas une écriture de la maison ; le banc la
 *  confronte au catalogue réel, sigle par sigle.
 *
 *  07.10.2026 — « BAE » SORT DE LA TABLE. Proprietaire : « BE ( Bahnerder ) doit
 *  etre BAE ». BAE est désormais le sigle OFFICIEL de 250 : la maison le lit
 *  elle-même, comme « SA », et une table de la Dispo ne traduit que ce que la
 *  maison ne connaît pas. « BED » reste : la maison écrit « ATWS BED ».
 */
export const DISPO_SCHREIBWEISEN = Object.freeze({ BED: "ATWS BED",
  // 08.10.2026 · Wortlaut 463 ① : « Absperrposten » est SIPO (code 100).
  // Proprietaire, à la question « Absperrposten vaut-il SIPO, code 100 ? » : « oui ».
  // L'original du Tagesnachweis FWD et FSG l'imprime sur la même ligne :
  // « A = Sicherungsposten / Absperrposten ».
  ABSPERRPOSTEN: "SIPO" });
/**
 *  08.10.2026 · Wortlaut 463 ② : « Helfer ATWS », « ATWS Helfer », « HFE
 *  Helfer » ; Proprietaire : « regarde sur le nachweis pdf ». La fonction qui paie
 *  est celle qui a sa LETTRE dans la légende « beschäftigt als / Tätigkeit »
 *  des originaux (docs/AUTOPILOT/V10/VORLAGEN/leer/), et « Helfer » n'est que
 *  la précision.
 *    · « HFE » : l'original InfraGO imprime « V: HFE-Bediener ATWS », la
 *      lettre de 425 WS HFE (`ROLLEN_MAPPING`, kunden.js). « HFE Helfer » et
 *      « Helfer HFE » se lisent 425.
 *    · « ATWS » (code 400) : 200 ARB. Proprietaire, le 08.10.2026 : « helfer atws
 *      n est pas hiba » (Wortlaut 464), « athelfer atws et hib n est pas la
 *      meme chose » et « 400 est mit pourquoi? » (Wortlaut 465), puis « je
 *      crois  que Helfer atws = arbeiter » (Wortlaut 466). « Helfer ATWS » et
 *      « ATWS Helfer » se lisent 200 ARB, la tête entière en remarque. Un
 *      Arbeiter n'entre jamais au Leistungsnachweis (Wortlaut 410 ④).
 *  Clé : le code de l'AUTRE mot ; valeur : la fonction posée.
 */
export const DISPO_HELFER_MIT = Object.freeze({ "400": "ARB", "425": "HFE" });
/**
 *  08.10.2026 · Wortlaut 463 ③ : « RINGO » (05.10!G30, seul dans la colonne
 *  fonction du mardi de « Bf Einsiedlerhof ») est Ringo Fischer ; Proprietaire :
 *  « oui ». Un nom court que la Dispo écrit SEUL sur sa ligne, et que Proprietaire
 *  a nommé : la table ne devine aucun autre nom.
 */
export const DISPO_KURZNAMEN = Object.freeze({ RINGO: "Ringo Fischer" });
const dispoFunktion = (t) => DISPO_SCHREIBWEISEN[clean(t).toUpperCase()] || clean(t);
/** Les trois étiquettes mesurées en offset 0 d'une ligne d'étiquette. */
const ETIKETTEN = { "ansprechpartner": "ap", "treffpunkt": "tp", "art der arbeit": "artDerArbeit",
  // 07.10.2026 · Wortlaut 377 : l'onglet de la KW 41 écrit aussi « Art de
  // Arbeit » (AE45). La même étiquette ; sa valeur (« ASS ») partait en note.
  "art de arbeit": "artDerArbeit",
  // 08.10.2026 · Wortlaut 440 : « Trefpunkt » (une lettre de moins), mesuré
  // neuf fois sur l'année. Les noms suivants de cette table sont des fautes
  // de frappe mesurées, jamais des synonymes devinés.
  "trefpunkt": "tp", "ansprecchpartner": "ap", "ansprehpartner": "ap", "ansprechpart": "ap",
  "ansprechtpartner": "ap" };
/** 08.10.2026 · Wortlaut 440 : L'ÉTIQUETTE AVEC SES DEUX POINTS, ET SA VALEUR
 *  DANS LA MÊME CELLULE. L'année écrit « Treffpunkt: » (200 lignes),
 *  « Treffpunkt: 07:00 » (199), « Ansprechpartner: » et « Ansprechpartner:
 *  Ismail Dagasan 0162 1956784 ». L'ancienne table ne connaissait que le mot
 *  nu : la ligne entière partait « à classifier », et la valeur de la cellule
 *  voisine avec elle. Rend `{ etikett, inline }` ou `null`. */
function etikettLesen(text) {
  const t = clean(text);
  const nu = ETIKETTEN[norm(t)];
  if (nu) return { etikett: nu, inline: "" };
  const m = /^([^:]+?)\s*:\s*([\s\S]*)$/.exec(t);
  if (!m) return null;
  const e = ETIKETTEN[norm(m[1])];
  return e ? { etikett: e, inline: clean(m[2]) } : null;
}
/** Le triplet qui reconnaît une ligne de titre, aux offsets 1, 2 et 3. */
const TITEL_TRIPLET = ["ln", "lo", "re"];

// ------------------------------------------------------------
//  2. Lire une cellule sans dépendre de `xlsx`
// ------------------------------------------------------------
/** 1 → `A`, 27 → `AA`. */
export function spalteName(c) {
  let s = "", n = Math.trunc(c);
  while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); }
  return s;
}
/** (2, 34) → `B34`. */
export const zellAdresse = (c, r) => `${spalteName(c)}${r}`;
/** La valeur BRUTE d'une cellule — `v` d'abord, `w` (le texte formaté) à
 *  défaut. Une cellule de type date rend un `Date`. */
function zellWert(ws, c, r) {
  const z = ws && ws[zellAdresse(c, r)];
  if (!z) return "";
  return z.v != null ? z.v : (z.w != null ? z.w : "");
}
/** Le TEXTE d'une cellule, SANS normalisation : `roh` doit rester lisible au
 *  caractère près — D1 a mesuré « ACHTUNG  MAßNAHME … » avec ses deux espaces
 *  et son espace finale, et les normaliser rendrait la preuve irretrouvable
 *  dans le classeur. Une date rend une chaîne vide : ce n'est pas du texte. */
function zellText(ws, c, r) {
  const v = zellWert(ws, c, r);
  // 08.10.2026 · Wortlaut 440 : LA DATE N'EST PLUS UN SILENCE. L'écran lit le
  // classeur avec `cellDates: true` (`leseWorkbook`, excel.js) : une cellule
  // de type date ou heure y arrive en objet `Date`, et cette fonction rendait
  // "" : la cellule disparaissait sans trace (25.05, C28 « 28-May »). Elle
  // rend désormais son texte : l'heure seule en « HH:MM », une date en
  // « JJ.MM.AAAA ».
  if (v instanceof Date) return isNaN(v) ? "" : dateText(v, zellRoh(ws, c, r));
  return typeof v === "number" ? String(v) : String(v == null ? "" : v);
}
const zellRoh = (ws, c, r) => (ws && ws[zellAdresse(c, r)]) || null;
/** Une `Date` de `xlsx` en texte. Le jour et l'heure se lisent sur le nombre
 *  de série (UTC, arrondi) et jamais sur le fuseau de la machine : une date
 *  de 1899 n'a pas le même décalage horaire qu'une date de 2026. */
function dateText(v, z) {
  const serie = v.getTime() / 864e5 + 25569;
  if (serie < 2) {
    const w = clean(z && z.w);
    if (/^\d{1,2}:\d{2}/.test(w)) return w.replace(/^(\d):/, "0$1:").slice(0, 5);
    const min = Math.round((serie - Math.floor(serie)) * 1440) % 1440;
    return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
  }
  const t = new Date(Math.round(serie - 25569) * 864e5);
  return `${String(t.getUTCDate()).padStart(2, "0")}.${String(t.getUTCMonth() + 1).padStart(2, "0")}.${t.getUTCFullYear()}`;
}
/** 07.10.2026 · Wortlaut 377 — L'HEURE SAISIE COMME HEURE EXCEL. L'onglet de
 *  la KW 41 porte en E30 une cellule de type heure (« 21:00:00 ») : sa valeur
 *  brute est la fraction de jour 0,875, et la Schicht d'Offenbach recevait
 *  « 0.875 » pour horaire. Une fraction entre 0 et 1 dans la colonne de
 *  l'heure se relit en « HH:MM » ; tout le reste garde son texte. */
function zeitText(ws, c, r) {
  const v = zellWert(ws, c, r);
  if (typeof v === "number" && v >= 0 && v < 1) {
    const min = Math.round(v * 1440) % 1440;
    return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
  }
  return zellText(ws, c, r);
}
/**
 *  LES FUSIONS VERTICALES, colonne par colonne.
 *
 *  D1 §2.3 : « les fusions sont nombreuses et verticales autant
 *  qu'horizontales ; une fusion verticale comme AC66:AD67 fait qu'une même
 *  valeur couvre deux lignes, et la valeur n'est stockée que dans la cellule
 *  en haut à gauche ». Mesuré le 29.09 sur les quatre onglets de septembre :
 *  207 fusions, dont 87 verticales.
 *
 *  Conséquence mesurée : une cellule de FONCTION fusionnée sur deux lignes
 *  laisse la seconde ligne sans fonction, et ses noms — 350 cellules des
 *  colonnes « Gemeldet als » et « Abgerechnet als » — repartaient en « à
 *  classifier » alors que ce sont des noms, tout simplement.
 *
 *  La carte ne sert QU'À CELA : dire quelle ligne du dessus couvre une
 *  cellule VIDE de la même colonne. La valeur, elle, n'est lue qu'une fois, à
 *  son ancre — sinon une note fusionnée sur six colonnes deviendrait six
 *  notes. Seules les fusions verticales PURES entrent (même colonne) : une
 *  fusion horizontale comme `B34:F34` n'a rien à dire des colonnes voisines.
 */
function fusionKarte(ws) {
  const karte = new Map();
  for (const m of (ws && ws["!merges"]) || []) {
    if (!m || !m.s || !m.e || m.s.c !== m.e.c || m.e.r <= m.s.r) continue;
    for (let r = m.s.r + 1; r <= m.e.r; r++) karte.set(zellAdresse(m.s.c + 1, r + 1), m.s.r + 1);
  }
  return karte;
}
/** La dernière ligne écrite. `!ref` déborde souvent la plage réellement
 *  remplie (D1 §1) — ce n'est pas grave en lecture, on s'arrête plus loin que
 *  nécessaire ; l'absence de `!ref`, elle, se rattrape sur les adresses. */
function blattMaxZeile(ws) {
  const ref = ws && ws["!ref"];
  const m = typeof ref === "string" ? /:[A-Z]+(\d+)$/.exec(ref) : null;
  if (m) return Number(m[1]);
  let max = 0;
  for (const k in ws) { const a = /^[A-Z]+(\d+)$/.exec(k); if (a) max = Math.max(max, Number(a[1])); }
  return max;
}

// ------------------------------------------------------------
//  3. Le texte, normalisé pour la RECONNAISSANCE seulement
// ------------------------------------------------------------
/** Minuscules, `ß` → `ss`, accents retirés, espaces réduits. Sert UNIQUEMENT à
 *  reconnaître ; la valeur gardée reste le texte d'origine. Sans le `ß`,
 *  « MAßNAHME » ne se serait jamais reconnu. */
const norm = (t) => String(t == null ? "" : t).toLowerCase().replace(/ß/g, "ss")
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();

/** `2026-09-28` \u2192 le 28 septembre \u00e0 MINUIT LOCAL. `revDate` passerait par
 *  `new Date("2026-09-28")`, que la norme lit en UTC : \u00e0 l'ouest de Greenwich
 *  le lundi serait devenu le dimanche, et toute la semaine avec lui. Les
 *  bornes de la fen\u00eatre, elles, se comparent en cha\u00eenes ISO \u2014 un ordre exact
 *  qui ne d\u00e9pend d'aucun fuseau. */
const isoZuDatum = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso == null ? "" : iso).trim());
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : revDate(iso);
};

// ------------------------------------------------------------
//  4. Le découpage du Kunde et de l'A-Nr (D1 §7, décision 1)
// ------------------------------------------------------------
//  Le classeur écrit Kunde et numéro d'affaire dans UNE seule cellule :
//  « Infrago A719293 », « FWD  A822635 », mais aussi « Arge Stölting »,
//  « Infrago Projekt FSG » et « FWD  » sans aucun numéro. Le modèle a deux
//  champs. La règle retenue est la PREMIÈRE des deux voies proposées par D1 :
//  couper sur le premier groupe qui ressemble à un numéro d'affaire, et
//  laisser `anr` VIDE quand il n'y en a pas.
//
//  Elle est AFFICHABLE : `regel` nomme la forme reconnue, pour que l'aperçu
//  dise POURQUOI il a coupé là. Et `verlustfrei` dit si le texte d'origine se
//  reconstruit depuis les deux champs ; quand il ne se reconstruit pas, le
//  brut est gardé à côté, parce que « le texte d'origine d'un import reste
//  accessible à côté de ce qui en a été classé ».
const ANR_FORMEN = [
  ["A-Nummer", /\bA\d{4,}\b/],
  ["SBR", /\bSBR\s*-\s*\d+\b/i],
  ["STG", /\bSTG\s*-\s*\d+\b/i],
  ["sechs Ziffern", /\b\d{6}\b/],
];
/** dispo:g_projektnr_1211 — la Projekt-Nr « G011513011 » / « G.016181911 »
 *  (G majuscule, point facultatif, neuf chiffres). */
export const G_PROJEKTNR = /\bG\.?\d{9}\b/;
export const DISPO_G_PROJEKTNR_1211 = "dispo:g_projektnr_1211";
/** Le texte se reconstruit-il depuis les deux champs, aux espaces près ? Les
 *  espaces ne comptent pas : le classeur écrit « FWD  A822635 » avec deux
 *  espaces, et recoller « FWD A822635 » n'a rien perdu. */
function istVerlustfrei(t, kunde, anr) {
  const a = clean(t).toLowerCase();
  return a === clean(`${kunde} ${anr}`).toLowerCase() || a === clean(`${anr} ${kunde}`).toLowerCase();
}
/**
 *  « Infrago A719293 » → `{ kunde: "Infrago", anr: "A719293" }`.
 *  Fonction PURE ; `roh` garde le texte d'origine.
 */
export function kundeAnrTeilen(text, optionen = {}) {
  const roh = String(text == null ? "" : text);
  const t = clean(roh);
  if (!t) return { kunde: "", anr: "", roh, regel: "leer", verlustfrei: true };
  for (const [regel, muster] of ANR_FORMEN) {
    const m = muster.exec(t);
    if (!m) continue;
    const anr = clean(m[0]);
    const kunde = clean(`${t.slice(0, m.index)} ${t.slice(m.index + m[0].length)}`);
    return { kunde, anr, regel, verlustfrei: istVerlustfrei(t, kunde, anr), roh };
  }
  // 11.12.2026 · dispo:g_projektnr_1211 (AUS) — ordre de la propriétaire : dans
  // « Infrago G011513011 », « Infrago » est le Kunde et « G011513011 » la
  // PROJEKT-NR (elle tient la place de l'A-Nummer). Sans A-Nummer, le jeton
  // G (9 chiffres, point permis : « G.016181911 ») va dans `pnr`, écrit tel
  // quel ; le reste est le Kunde. AUS : la branche ne s'ouvre pas, rien ne change.
  if (optionen && optionen.gProjektnr) {
    const m = G_PROJEKTNR.exec(t);
    if (m) {
      const pnr = m[0];
      const kunde = clean(`${t.slice(0, m.index)} ${t.slice(m.index + m[0].length)}`);
      return { kunde, anr: "", pnr, regel: "G-Projektnr", verlustfrei: istVerlustfrei(t, kunde, pnr), roh };
    }
  }
  return { kunde: t, anr: "", regel: "kein Aktenzeichen", verlustfrei: true, roh };
}

// ------------------------------------------------------------
//  5. Le téléphone et le contact (D1 §6, « Téléphones et contacts »)
// ------------------------------------------------------------
//  Les numéros ne sont presque jamais isolés : ils sont collés au nom, sous la
//  forme `<nom> : <numéro>`. Sur 269 valeurs d'Ansprechpartner mesurées, la
//  très grande majorité porte un numéro.
const TEL_MUSTER = /\+?\d[\d\s/\-().]{7,}\d/g;
/** Au moins neuf chiffres : « 15H », « 4500 » ou « km 190,1 » ne sont pas des
 *  téléphones, et les prendre pour tels aurait fabriqué des contacts vides. */
const istTelefon = (s) => String(s).replace(/\D/g, "").length >= 9;
/**
 *  « T. Muster : 01512345678 » → `{ name: "T. Muster", tel: "01512345678" }`.
 *  Fonction PURE ; le texte d'origine reste dans `roh` chez l'appelant.
 *
 *  `etikettSegmente` dit combien de segments de tête sont l'ÉTIQUETTE et non
 *  le nom : « Einweisung SAS: T. Muster: 0151… » en a un (`Einweisung SAS`),
 *  « T. Muster : 0151… » n'en a aucun.
 */
export function dispoKontaktLesen(text, etikettSegmente = 0) {
  const roh = String(text == null ? "" : text);
  const treffer = (roh.match(TEL_MUSTER) || []).filter(istTelefon);
  let rest = roh;
  for (const t of treffer) rest = rest.replace(t, " ");
  const teile = rest.split(":");
  const name = clean(teile.slice(etikettSegmente).join(" ")).replace(/^[\s:/,;-]+|[\s:/,;-]+$/g, "");
  return { name: clean(name), tel: treffer.map((x) => clean(x)).join(" / ") };
}

// ------------------------------------------------------------
//  6. Le matériel (D1 §7, décision 2)
// ------------------------------------------------------------
//  Le classeur écrit la quantité et l'article DANS LA MÊME cellule, sans
//  aucune ligne d'en-tête : « 3 X Edungsgarnitur », « 6 X Sh2 », « 130m
//  ATWS », « 4TD », « 5Sh2 Scheiben ». D1 pose la question du risque
//  d'attraper une consigne ; la règle est donc ANCRÉE et étroite :
//    · la cellule COMMENCE par un nombre ;
//    · ce qui reste après le nombre, l'unité éventuelle et le `x` de
//      multiplication COMMENCE PAR UNE LETTRE ;
//    · l'article reste court — une phrase n'est pas un article.
//  « hier wurde nur 100m aufgebaut », « Gleismagnet 1000 Hz » et
//  « FA  70 M  + 30 WEICHE » ne commencent pas par un nombre : ils ne sont PAS
//  reconnus, et ce silence est voulu — ils sortent en « à classifier » avec
//  leur texte entier, jamais en matériel inventé.
const EINHEITEN = ["m", "cm", "mm", "km", "meter", "stk", "st", "stck", "stueck", "satz", "set", "paar", "kg", "t", "l"];
const MATERIAL_MAX = 40;
/**
 *  « 130m ATWS » → `{ menge: "130", einheit: "m", name: "ATWS" }`.
 *  « 4TD »       → `{ menge: "4",   einheit: "",  name: "TD" }`.
 *  Rend `null` quand la cellule n'est pas une quantité de matériel.
 *  Fonction PURE.
 */
export function dispoMengeTeilen(text) {
  const roh = String(text == null ? "" : text);
  const t = clean(roh);
  if (!t || t.length > 60) return null;
  const m = /^(\d{1,4}(?:[.,]\d{1,2})?)\s*(.*)$/.exec(t);
  // 07.10.2026 · Wortlaut 377 — L'ARTICLE AVANT SA LONGUEUR. Les onglets de la
  // KW 41 et 42 écrivent « FA 55 M », « FA 300 M », « ATWS 60 M » : l'article,
  // puis des mètres. L'unité est EXIGÉE ici, sans quoi « Altschotter 2600587 »
  // ou « Strecke 3610 » deviendraient du matériel.
  if (!m) {
    const h = /^([A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß-]{0,15})\s+(\d{1,4}(?:[.,]\d{1,2})?)\s*(m)\.?$/i.exec(t);
    if (!h) return null;
    return { menge: h[2], einheit: "m", name: h[1], roh };
  }
  const menge = m[1];
  let rest = m[2];
  let einheit = "";
  // L'unité colle au nombre (« 130m ») ou s'en détache (« 130 m ATWS ») ; elle
  // ne se DEVINE jamais : « 4TD » n'a pas d'unité, et lui en poser une serait
  // un fait inventé. `TD` est l'ARTICLE (Wortlaut 224 ②), pas une unité.
  const e = /^([A-Za-zÄÖÜäöüß]{1,6})\b\s*(.*)$/.exec(rest);
  if (e && EINHEITEN.includes(norm(e[1])) && clean(e[2])) { einheit = e[1]; rest = e[2]; }
  rest = rest.replace(/^\s*[xX×]\s*/, "");   // « 3 X Edungsgarnitur »
  const name = clean(rest);
  if (!name || name.length > MATERIAL_MAX) return null;
  if (!/^[A-Za-zÄÖÜäöüß]/.test(name)) return null;   // « 09:00-17:00 » n'est pas du matériel
  // 08.10.2026 · Wortlaut 440 : « 4h20 - » (30.03, E26) est une heure. Une
  // lettre seule collée à un chiffre n'ouvre jamais un article.
  if (/^[A-Za-zÄÖÜäöüß]\d/.test(name)) return null;
  if (/[.!?]\s/.test(name)) return null;             // une phrase non plus
  return { menge, einheit, name, roh };
}

// ------------------------------------------------------------
//  7. Le classement par le TEXTE (concept, update 2)
// ------------------------------------------------------------
//  « Une détection par mots-clés propose une classification et demande
//  confirmation ; elle ne transforme jamais un avertissement en Treffpunkt, en
//  propriété ou en fait confirmé. » Tout ce qui sort d'ici porte donc
//  `klassifizierung: "vorgeschlagen"`.
//
//  L'ORDRE DE L'ÉCHELLE N'EST PAS DÉCORATIF, il tient trois des cinq faits de
//  la recette D1 :
//    ① la propriété AVANT la position — `28.09!B34` est en offset 1 d'une
//       ligne dont l'offset 0 porte l'étiquette `Treffpunkt`. Sans cette
//       priorité, l'avertissement DEVIENDRAIT le Treffpunkt, ce que le
//       concept interdit mot pour mot.
//    ② le contact d'Einweisung AVANT l'avertissement — « Einweisung Flapo … :
//       0151… » n'est pas une alerte, c'est un contact.
//    ③ l'avertissement AVANT le nom — la colonne « Gemeldet als » porte parfois
//       un avertissement (`21.09!AC23`), et « une lecture qui prendrait tout ce
//       qui est en offset 4 pour un nom fabriquerait deux faux Mitarbeiter ».
const EIGENTUM_FREMD = /\bnicht von josan\b/;
const WARNUNG_MUSTER = [
  /^achtung\b/, /\babgesagt\b/, /\bausfall\b/, /\bbitte\b[\s\S]{0,30}\bbeachten\b/,
  /\bvorsicht\b/, /\bgefahr\b/, /\bstorniert\b/,
];
/** Les mots qui PROPOSENT une catégorie. La catégorie retenue est celle dont
 *  le mot apparaît le PLUS TÔT dans le texte : `28.09!G9` dit « Unterlagen »
 *  au cinquième caractère et « PSA » au cent-onzième, c'est donc une consigne
 *  DOCUMENTAIRE, comme la recette l'exige. */
const KATEGORIE_WORTE = {
  dokumente: ["unterlagen", "papierform", "dokument", "nachweis", "vorlage", "formular",
    "archivieren", "unterschreiben", "unterschrift", "bescheinigung"],
  sicherheit: ["sipla", "psa", "sicherheit", "warnweste", "absperr", "schutz", "erste hilfe"],
  material: ["material", "atws", "sh2", "erdung", "magnet", "weiche", "signal"],
  organisation: ["einweisung", "treffpunkt", "vor ort", "termin", "abstimmung", "anfahrt",
    "meldung", "schicht", "uhrzeit"],
};
/** L'art d'un contact d'Einweisung, d'après le mot qui vient le plus tôt. */
function einweisungArt(n) {
  const f = n.indexOf("flapo");
  const s = /\bsas\b/.exec(n);
  const si = s ? s.index : -1;
  if (f < 0 && si < 0) return "einweisung_sonstige";
  if (f < 0) return "einweisung_sas";
  if (si < 0) return "einweisung_flapo";
  return f < si ? "einweisung_flapo" : "einweisung_sas";
}
function kategorieVorschlag(n) {
  let beste = "", pos = Infinity;
  for (const [kat, worte] of Object.entries(KATEGORIE_WORTE))
    for (const w of worte) { const i = n.indexOf(w); if (i >= 0 && i < pos) { pos = i; beste = kat; } }
  return beste;
}
/**
 *  Ce qu'une cellule DIT, lu sur son seul texte. Fonction PURE, sans un mot
 *  d'écran : elle rend des CODES, l'écran les traduit.
 *
 *  Rend `null` quand le texte ne déclenche aucune règle — la position reprend
 *  alors la main, et si elle n'a rien à dire non plus, la cellule sort en
 *  « à classifier » avec son texte entier.
 */
export function dispoTextErkennen(text) {
  const roh = String(text == null ? "" : text);
  const t = clean(roh);
  if (!t) return null;
  const n = norm(t);
  // ① La propriété de la Maßnahme. Elle n'affirme QUE la mesure : le
  //    personnel, le matériel et chaque prestation restent à renseigner —
  //    « entreprise étrangère inconnue = champ à renseigner, jamais Josan ».
  if (EIGENTUM_FREMD.test(n))
    return { art: "warnung", regel: "eigentum-fremd", eigentum: "fremd", kategorie: "organisation", kritisch: true };
  // ② Le contact d'Einweisung — il lui faut un VRAI numéro. « EINWEISUNG VOR
  //    ORT » et « EINWEISUNG um 15H voer Ort : » n'en ont pas : ce sont des
  //    consignes, et les prendre pour des contacts aurait fabriqué des
  //    contacts sans personne ni téléphone.
  if (/\beinweisung\b/.test(n) && istTelefon(t))
    return { art: "kontakt", regel: "einweisung-kontakt", kontaktArt: einweisungArt(n) };
  // ③ L'avertissement.
  if (WARNUNG_MUSTER.some((m) => m.test(n)))
    return { art: "warnung", regel: "warnung", kategorie: kategorieVorschlag(n) || "organisation", kritisch: true };
  // ④ Le matériel.
  const mat = dispoMengeTeilen(t);
  if (mat) return { art: "material", regel: "menge-artikel", material: mat };
  // ⑤ La consigne, quand un mot propose une catégorie.
  const kat = kategorieVorschlag(n);
  if (kat) return { art: "hinweis", regel: `kategorie:${kat}`, kategorie: kat };
  return null;
}

// ------------------------------------------------------------
//  8. Les absences de la colonne A (D1 §2.3 et §6)
// ------------------------------------------------------------
//  « <nom> : Von 14.09.2026 bis 25.09.2026 », neuf lignes sur les quatre
//  onglets, sous un bandeau `Mitarbeiter Abwesendheit`. Elles n'appartiennent à
//  aucun chantier et à aucun jour. D1 §7 décision 4 laisse à Proprietaire le choix
//  de les faire entrer au module Urlaub ; tant qu'il n'a pas tranché, elles
//  sont RENDUES À PART et rien ne les écrit — un rapprochement de noms fait
//  ici poserait une absence sur la mauvaise personne.
const ABSENZ_MUSTER = /^(.+?)\s*:\s*von\s+(\d{1,2}\.\d{1,2}\.\d{2,4})\s+bis\s+(\d{1,2}\.\d{1,2}\.\d{2,4})\s*$/i;
const ABSENZ_BANNER = /^mitarbeiter\s*abwesend/;
function deutschesDatum(s) {
  const m = /^(\d{1,2})\.(\d{1,2})\.(\d{2,4})$/.exec(String(s || "").trim());
  if (!m) return "";
  const j = Number(m[3]);
  return isoDay(new Date(j < 100 ? 2000 + j : j, Number(m[2]) - 1, Number(m[1])));
}
// 07.10.2026 · Wortlaut 377 — LA SECONDE FORME. L'onglet de la KW 41 écrit
// « Boris Mbatchou  06.10.2026  Bahnarzt » : un nom, UNE date, un motif, et
// l'heure et le lieu dans les colonnes D et E de la même ligne (« 13h », « In
// frankfurt »). La première forme n'acceptait que « von … bis … » : ces trois
// lignes revenaient « unbekannt », et la lecture rendait `absenzen: []` alors
// que l'onglet en portait. Une date seule vaut pour ce jour (von = bis).
const ABSENZ_TAG_MUSTER = /^(.+?)\s+(\d{1,2}\.\d{1,2}\.\d{2,4})\s*(.*)$/;
/** Une ligne d'absence, ou `null`. Le nom n'est PAS rapproché d'un
 *  Mitarbeiter : c'est une décision humaine. Fonction PURE. */
export function dispoAbsenzLesen(text) {
  const roh = String(text == null ? "" : text);
  const m = ABSENZ_MUSTER.exec(clean(roh));
  if (m) return { name: clean(m[1]), von: deutschesDatum(m[2]), bis: deutschesDatum(m[3]), roh };
  const t = ABSENZ_TAG_MUSTER.exec(clean(roh));
  if (!t) return null;
  const tag = deutschesDatum(t[2]);
  if (!tag) return null;
  const grund = clean(t[3]);
  return { name: clean(t[1]), von: tag, bis: tag, ...(grund ? { grund } : {}), roh };
}

// ------------------------------------------------------------
//  9. Reconnaître les onglets de semaine
// ------------------------------------------------------------
/** Le lundi d'un nom d'onglet. Quand l'année manque sur la date de début
 *  (`29.12-04.01.2026`), elle se déduit de la date de fin : un début dont le
 *  mois est PLUS GRAND que celui de la fin appartient à l'année d'avant. */
function montagVonName(name) {
  const m = DISPO_BLATT_MUSTER.exec(String(name || "").trim());
  if (!m) return null;
  const jahrEnde = Number(m[6]) < 100 ? 2000 + Number(m[6]) : Number(m[6]);
  const monatA = Number(m[2]), monatE = Number(m[5]);
  const jahrA = m[3] ? (Number(m[3]) < 100 ? 2000 + Number(m[3]) : Number(m[3]))
    : (monatA > monatE ? jahrEnde - 1 : jahrEnde);
  const d = new Date(jahrA, monatA - 1, Number(m[1]));
  return isNaN(d) ? null : d;
}
/**
 *  Les onglets de semaine du classeur, avec leur lundi.
 *
 *  Le lundi se lit en `A1`, une VRAIE cellule de date (D1 §2.1) ; `C4`, où
 *  `parseWorkbook` le cherche, est VIDE sur les quatre onglets mesurés. À
 *  défaut, il se reconstruit depuis le nom de l'onglet.
 *
 *  Rend `[{ blatt, tag, montag, quelle }]` — `tag` est l'étiquette de semaine
 *  de la MAISON (`14.09-20.09.26`), pour que la semaine importée retrouve la
 *  semaine déjà à l'écran ; `blatt` garde le nom de l'onglet d'origine.
 */
export function dispoErkennen(workbook) {
  const wb = workbook || {};
  // `Sheets` vient de `xlsx`, pas de la maison. Un `|| {}` en ferait un
  // classeur VIDE au lieu d'un classeur ILLISIBLE — c'est le silence exact
  // que D1 a mesuré, et le banc « aucun garde-fou ne cache un manque » le
  // refuse. Absent, on le dit en rendant une liste vide, sans rien lire.
  const blaetter = wb.Sheets;
  if (!blaetter || typeof blaetter !== "object") return [];
  const namen = Array.isArray(wb.SheetNames) ? wb.SheetNames : Object.keys(blaetter);
  const out = [];
  for (const name of namen) {
    if (!DISPO_BLATT_MUSTER.test(String(name).trim())) continue;
    const ws = blaetter[name];
    const a1 = ws ? zellWert(ws, 1, 1) : "";
    const ausA1 = a1 instanceof Date && !isNaN(a1) ? a1 : null;
    const montag = ausA1 || montagVonName(name);
    if (!montag) continue;
    out.push({ blatt: name, tag: weekTagFor(montag), montag: isoDay(montag), quelle: ausA1 ? "A1" : "blattname" });
  }
  return out;
}

// ------------------------------------------------------------
//  10. Lire une semaine
// ------------------------------------------------------------
/** L'enregistrement d'une cellule pour l'aperçu `cellule → chantier, date,
 *  champ` que le concept exige AVANT toute écriture. */
function zelleNotieren(zellen, e) {
  zellen.push({ adresse: e.adresse, wert: e.wert, ziel: e.ziel || null, art: e.art,
    klassifizierung: e.klassifizierung || "", tag: e.tag == null ? null : e.tag,
    datum: e.datum || "", kasten: e.kasten == null ? null : e.kasten,
    baustelle: e.baustelle || "", feld: e.feld || "", regel: e.regel || "" });
}
/** Le Zusatz d'une cellule de jour, créé À LA DEMANDE : une cellule sans note
 *  ne doit pas recevoir un `z` vide — `packWeek` ne l'écrirait pas, mais le
 *  modèle en mémoire porterait un champ que personne n'a rempli. */
function zHolen(tagZelle) {
  if (!tagZelle.z) tagZelle.z = {};
  return tagZelle.z;
}
const zListe = (z, feld) => { if (!Array.isArray(z[feld])) z[feld] = []; return z[feld]; };

/** Une ligne est-elle une ligne de TITRE pour ce groupe ? Le triplet `LN` /
 *  `LO` / `RE` aux offsets 1, 2 et 3 — D1 §2.1, deuxième preuve. C'est une
 *  reconnaissance STRUCTURELLE, la plus fiable des quatre, et c'est pour cela
 *  qu'une ligne de titre est lue par la POSITION seule, sans classement par le
 *  texte : l'horaire de l'offset 4 ressemblerait sinon à une quantité. */
function istTitelGruppe(ws, b, r) {
  return TITEL_TRIPLET.every((w, i) => norm(zellText(ws, b + 1 + i, r)) === w);
}

/** La ligne 1 : date, abréviation du jour, « Gemeldet als », « Abgerechnet
 *  als ». C'est de la STRUCTURE, pas de la donnée (D1 §6). */
function kopfZeile(ws, b, r, zellen, gemein) {
  for (let o = 0; o <= 5; o++) {
    const w = zellWert(ws, b + o, r);
    if (w === "" || w == null) continue;
    zelleNotieren(zellen, { ...gemein, adresse: zellAdresse(b + o, r),
      wert: w instanceof Date ? isoDay(w) : String(w), ziel: null, art: "etikette", regel: "kopfzeile" });
  }
}

/** La ligne de titre : offset 0 = chantier, 1-3 = `LN`/`LO`/`RE`, 4 = horaire,
 *  5 = Kunde ET A-Nr dans une seule cellule. */
function titelZeile(ws, b, r, d, cur, zellen, gemein, optionen = {}) {
  if (!cur) return;
  const adr = (o) => zellAdresse(b + o, r);
  const titel = zellText(ws, b, r);
  if (clean(titel)) {
    cur.titles[d] = clean(titel);
    zelleNotieren(zellen, { ...gemein, adresse: adr(0), wert: titel, ziel: "kasten", art: "titel",
      feld: `titles[${d}]`, regel: "titelzeile", baustelle: clean(titel) });
  }
  for (let o = 1; o <= 3; o++) {
    const v = zellText(ws, b + o, r);
    if (clean(v)) zelleNotieren(zellen, { ...gemein, adresse: adr(o), wert: v, ziel: null, art: "etikette", regel: "ln-lo-re" });
  }
  const zeit = zeitText(ws, b + 4, r);
  // 07.10.2026 · Wortlaut 377 : « BETRA » écrit à la place de l'heure (onglet
  // de la KW 41, K29) n'est pas une heure. Il entre dans la Betra du jour
  // (Zusatz, Wortlaut 247), et l'heure reste VIDE : la Schicht se montre alors
  // incomplète (Wortlaut 374), au lieu de porter une fausse heure.
  if (clean(zeit) && /^betra\b/i.test(clean(zeit)) && !/\d{1,2}[:.h]\d{0,2}/i.test(clean(zeit))) {
    zHolen(cur.days[d]).betra = clean(zeit);
    zelleNotieren(zellen, { ...gemein, adresse: adr(4), wert: zeit, ziel: "feld", art: "titel", feld: "z.betra", regel: "betra-statt-uhrzeit" });
  } else if (clean(zeit)) {
    cur.days[d].uhrzeit = clean(zeit);
    zelleNotieren(zellen, { ...gemein, adresse: adr(4), wert: zeit, ziel: "tag", art: "titel", feld: "uhrzeit", regel: "titelzeile" });
  }
  const kunde = zellText(ws, b + 5, r);
  if (clean(kunde)) {
    const t = kundeAnrTeilen(kunde, optionen);
    cur.days[d].kunde = t.kunde;
    cur.days[d].anr = t.anr;
    // dispo:g_projektnr_1211 : la Projekt-Nr du titre entre dans `pnr` si le
    // jour n'en a pas ; une AUTRE déjà posée reste, et le jeton se garde en
    // remarque — la même règle que les kennungen (« un champ rempli ne s'écrase pas »).
    if (t.pnr) {
      const tag = cur.days[d];
      if (!clean(tag.pnr)) tag.pnr = t.pnr;
      else if (clean(tag.pnr) !== t.pnr) {
        zListe(zHolen(tag), "hinweise").push({ id: `dispo:${adr(5)}`, text: t.pnr,
          geltung: "schicht", quelle: "import", roh: kunde, klassifizierung: "vorgeschlagen" });
      }
    }
    // « Le texte d'origine d'un import reste accessible à côté de ce qui en a
    // été classé. » Quand la découpe se recolle sans perte, les deux champs
    // SONT le texte d'origine et une copie n'ajouterait rien ; quand elle perd
    // des caractères, le brut est gardé à côté, en clair.
    if (!t.verlustfrei) {
      zListe(zHolen(cur.days[d]), "bemerkungen").push({ id: `dispo:${adr(5)}`, text: clean(kunde),
        kategorie: "organisation", geltung: "schicht", quelle: "import", roh: kunde });
    }
    zelleNotieren(zellen, { ...gemein, adresse: adr(5), wert: kunde, ziel: "tag", art: "titel",
      feld: t.anr ? "kunde + anr" : (t.pnr ? "kunde + pnr" : "kunde"), regel: t.pnr ? `kunde-pnr:${t.regel}` : `kunde-anr:${t.regel}` });
  }
}

/** La valeur d'un `Ansprechpartner`, d'un `Treffpunkt` ou d'un `Art der
 *  Arbeit`. D1 §2.3 : elle se pose en offset 1, 2 ou 4 selon les cas, c'est
 *  pourquoi on balaye 1 à 5 (décision 6, voie du balayage). */
function etikettWert(etikett, roh, adresse, d, cur, zellen, gemein) {
  const tagZelle = cur.days[d];
  if (etikett === "artDerArbeit") {
    zHolen(tagZelle).artDerArbeit = clean(roh);
    zelleNotieren(zellen, { ...gemein, adresse, wert: roh, ziel: "feld", art: "etikette",
      feld: "z.artDerArbeit", regel: "etikettwert" });
    return;
  }
  tagZelle[etikett] = clean(roh);
  // Un Ansprechpartner porte presque toujours un numéro collé au nom. Le champ
  // `ap` garde l'écriture d'origine, comme avant ; le contact structuré vient
  // EN PLUS, il ne le remplace pas — l'existant ne change ni de nom ni de sens.
  if (etikett === "ap" && istTelefon(roh)) {
    const k = dispoKontaktLesen(roh, 0);
    zListe(zHolen(tagZelle), "kontakte").push({ id: `dispo:${adresse}`, art: "ansprechpartner",
      name: k.name, tel: k.tel, geltung: "schicht", quelle: "import", roh });
    zelleNotieren(zellen, { ...gemein, adresse, wert: roh, ziel: "tag", art: "kontakt",
      klassifizierung: "vorgeschlagen", feld: "ap + z.kontakte[]", regel: "ansprechpartner" });
    return;
  }
  zelleNotieren(zellen, { ...gemein, adresse, wert: roh, ziel: "tag", art: "etikette", feld: etikett, regel: "etikettwert" });
}

/** Poser ce que l'échelle du texte a reconnu. Tout ce qui sort d'ici porte
 *  `klassifizierung: "vorgeschlagen"`, `quelle: "import"` et `geltung:
 *  "schicht"` — une note importée vaut pour CE jour, pas pour la Baustelle :
 *  « copier une note sur plusieurs jours exige une portée explicite ». */
function textEintragen(erkannt, roh, adresse, d, cur, zellen, gemein) {
  if (!cur) {
    zelleNotieren(zellen, { ...gemein, adresse, wert: roh, ziel: null, art: erkannt.art,
      klassifizierung: "vorgeschlagen", regel: `${erkannt.regel} (kein Kasten)` });
    return;
  }
  const tagZelle = cur.days[d];
  if (erkannt.art === "material") {
    // Wortlaut 224 ② : la quantité et l'article, jamais des Box. `boxen` reste
    // le champ propre des ATWS et ne se déduit d'aucune écriture de la Dispo.
    cur.mat.push({ tag: d, name: erkannt.material.name, menge: erkannt.material.menge,
      einheit: erkannt.material.einheit, status: "", standort: "" });
    zListe(zHolen(tagZelle), "bemerkungen").push({ id: `dispo:${adresse}`, text: clean(roh),
      kategorie: "material", geltung: "schicht", quelle: "import", roh });
    zelleNotieren(zellen, { ...gemein, adresse, wert: roh, ziel: "feld", art: "material",
      klassifizierung: "vorgeschlagen", feld: "mat[]", regel: erkannt.regel });
    return;
  }
  if (erkannt.art === "kontakt") {
    const k = dispoKontaktLesen(roh, 1);
    zListe(zHolen(tagZelle), "kontakte").push({ id: `dispo:${adresse}`, art: erkannt.kontaktArt,
      name: k.name, tel: k.tel, geltung: "schicht", quelle: "import", roh });
    zelleNotieren(zellen, { ...gemein, adresse, wert: roh, ziel: "feld", art: "kontakt",
      klassifizierung: "vorgeschlagen", feld: "z.kontakte[]", regel: erkannt.regel });
    return;
  }
  // Un avertissement de propriété dit DEUX choses : que la mesure n'est pas de
  // JOSAN, et le texte qui le dit. Les deux sont gardées — l'une se lit d'un
  // coup d'œil dans la cellule, l'autre reste la preuve, mot pour mot.
  if (erkannt.eigentum) {
    const z = zHolen(tagZelle);
    // `personal`, `material`, `leistung` et `firma` restent ABSENTS : la
    // cellule ne dit rien d'eux, et « entreprise étrangère inconnue = champ à
    // renseigner, jamais Josan ».
    z.eigentum = { ...(z.eigentum || {}), massnahme: erkannt.eigentum, quelle: "import", roh };
  }
  const h = { id: `dispo:${adresse}`, text: clean(roh), geltung: "schicht", quelle: "import",
    roh, klassifizierung: "vorgeschlagen" };
  if (erkannt.kategorie) h.kategorie = erkannt.kategorie;
  // `kritisch` n'est posé QUE pour un avertissement. Une consigne ne reçoit pas
  // `false` : on ne sait pas qu'elle est anodine, et absent se lit « à
  // renseigner » (n°450, « un inconnu montré comme un fait »).
  if (erkannt.kritisch) h.kritisch = true;
  zListe(zHolen(tagZelle), "hinweise").push(h);
  zelleNotieren(zellen, { ...gemein, adresse, wert: roh, ziel: "feld", art: erkannt.art,
    klassifizierung: "vorgeschlagen", regel: erkannt.regel,
    feld: erkannt.eigentum ? "z.eigentum + z.hinweise[]" : "z.hinweise[]" });
}

/** La fonction d'une ligne de personnel. L'écriture d'origine est GARDÉE
 *  telle quelle quand la maison sait déjà la relire (`unpackWeek` la
 *  normalise). Elle n'est TRADUITE que lorsque la maison ne la connaît pas :
 *  `normFunktion` efface une fonction sans code (Wortlaut 04.08), et « BAE » y
 *  serait mort en silence à la première relecture — la personne serait
 *  restée, sa fonction aurait disparu. */
function funktionSetzen(zeile, d, fz) {
  zeile.perDay[d].funktion = funktionsCode(fz.funktion) ? fz.funktion : normFunktion(dispoFunktion(fz.funktion));
  const zw = fz.zweitfunktion;
  if (zw) zeile.perDay[d].zweitfunktion = funktionsCode(zw) ? zw : (normFunktion(dispoFunktion(zw)) || zw);
}

/** Un NOM de personne, ou "" : des lettres (accents, trait d'union, apostrophe,
 *  virgule « Reza, Ansari »), deux à soixante signes, aucun chiffre, ni deux
 *  points, et rien que l'échelle du texte reconnaisse (un avertissement dans
 *  la colonne « Gemeldet als » n'est pas un homme, recette D1 ③). */
function personenName(v) {
  const t = clean(v);
  if (t.length < 2 || t.length > 60 || /[\d:@/]/.test(t)) return "";
  if (!/^[\p{L}][\p{L}\s´'’.,-]*$/u.test(t)) return "";
  if (t.split(/\s+/).length > 6 || dispoTextErkennen(t)) return "";
  return t;
}

/** Un rôle entre parenthèses (« KOORDINATOR ») : une remarque de la Schicht,
 *  avec le nom qu'il qualifie. */
function rolleMerken(cur, d, rolle, name, adresse) {
  zListe(zHolen(cur.days[d]), "bemerkungen").push({ id: `dispo:${adresse}:rolle`,
    text: name ? `${rolle}: ${name}` : rolle, kategorie: "organisation", geltung: "schicht", quelle: "import",
    roh: rolle });
}

/** Une personne sous un mot qui n'est pas une fonction. « Fahrer » dit qu'elle
 *  conduit : la croix `auto`, sur la ligne qui porte déjà ce nom ce jour-là,
 *  sinon sur une ligne nouvelle. Un premier mot qui EST une fonction
 *  (« BED Zöllner ») donne la fonction, le reste devient remarque. Sinon la
 *  personne entre sans fonction, et le mot d'origine est gardé en remarque. */
function rolleEintragen(cur, d, kopf, werte, verbraucht, adresse, b, r, zellen, gemein) {
  const gm = personenName(werte[4]), ab = personenName(werte[5]);
  const wer = ab || gm;
  const fahrer = /^fahrer(in)?\b/i.test(kopf);
  const vorhanden = fahrer && cur.pers.find((p) => [p.perDay[d].gemeldet, p.perDay[d].abgerechnet]
    .some((n) => clean(n) && clean(n).toLowerCase() === wer.toLowerCase()));
  const zeile = vorhanden || personalZeile(cur, d);
  const erstes = clean(kopf).split(/\s+/)[0];
  // 08.10.2026 · Wortlaut 440 : « ATWS Helfer » et « Helfer ATWS » portent
  // DEUX mots de fonction (400 et 200). Lequel paie ? La cellule ne le dit
  // pas : aucune fonction n'est posée, et la tête entière reste en remarque.
  const worte = clean(kopf).split(/[\s/+,]+/).filter(Boolean);
  const zweiFunktionen = worte.slice(1).some((w) => funktionsCode(dispoFunktion(w)));
  // 08.10.2026 · Wortlaut 463 ② : quand l'un des deux mots est « Helfer »,
  // l'AUTRE dit la fonction qui paie, lue sur la légende de l'original
  // (`DISPO_HELFER_MIT`) ; la tête entière reste en remarque.
  const anderes = worte.length === 2 && worte.some((w) => norm(w) === "helfer")
    ? worte.find((w) => norm(w) !== "helfer") : "";
  const helferMit = anderes ? DISPO_HELFER_MIT[funktionsCode(dispoFunktion(anderes)) || ""] || "" : "";
  const fnErst = fahrer ? null : helferMit ? funktionenTeilen(helferMit)
    : !zweiFunktionen && funktionsCode(dispoFunktion(erstes)) ? funktionenTeilen(erstes) : null;
  if (fnErst) funktionSetzen(zeile, d, fnErst);
  if (fahrer) zeile.perDay[d].auto = "X";
  if (!vorhanden) {
    if (gm) { zeile.perDay[d].gemeldet = gm; verbraucht[4] = true; }
    if (ab) { zeile.perDay[d].abgerechnet = ab; verbraucht[5] = true; }
  } else { if (gm) verbraucht[4] = true; if (ab) verbraucht[5] = true; }
  const rest = helferMit ? clean(kopf) : fnErst ? clean(clean(kopf).slice(erstes.length)) : (fahrer ? "" : clean(kopf));
  if (rest) rolleMerken(cur, d, rest, wer, adresse);
  zelleNotieren(zellen, { ...gemein, adresse, wert: kopf, ziel: "tag", art: "personal",
    klassifizierung: "vorgeschlagen", feld: fahrer ? "pers[].auto" : "pers[]",
    regel: fahrer ? "fahrer" : (fnErst ? "funktion-mit-zusatz" : "rolle-ohne-funktion") });
  for (const o of [4, 5]) if (clean(werte[o]) && verbraucht[o])
    zelleNotieren(zellen, { ...gemein, adresse: zellAdresse(b + o, r), wert: werte[o], ziel: "tag",
      art: "personal", feld: o === 4 ? "pers[].gemeldet" : "pers[].abgerechnet", regel: "name" });
  // 08.10.2026 · Wortlaut 440 : LES CROIX D'UNE LIGNE DE RÔLE. « SA UVV »,
  // « Räumer », « Scheibensteller », « BEB » portent leurs X en LN, LO, RE
  // comme toute ligne de personnel : 700 croix de l'année partaient « à
  // classifier ». Seule une croix (`isX`) se lit ainsi ; un texte reste au
  // reste de la ligne.
  ["ln", "lo", "re"].forEach((f, i) => {
    if (verbraucht[i + 1] || !isX(werte[i + 1])) return;
    verbraucht[i + 1] = true;
    cur.days[d][f] = clean(werte[i + 1]);
    zelleNotieren(zellen, { ...gemein, adresse: zellAdresse(b + i + 1, r), wert: werte[i + 1],
      ziel: "tag", art: "personal", feld: f, regel: "kreuz" });
  });
}

/** SAP, Share-ID et numéro de projet, dans les écritures mesurées sur les
 *  onglets de la KW 41 et 42 : « SAP:133088103 », « SAP : 133733589 »,
 *  « Share-ID :KAR-2271 », « ShareID: KAR - 3600 », « Share : KAR-4502 »,
 *  « Projekt Nr: 07352 », et la forme couplée « KAR-2815 / 130490121-133522723 »,
 *  « FFM-16068 / 134199575 », où la Share-ID précède les numéros SAP. Dans
 *  « FFM-16115 / DUA Stopfen », ce qui suit la barre n'est pas un numéro : il
 *  revient en `rest`, et l'appelant le garde en remarque.
 *  Rend `{ felder: [{ feld, wert }], rest }` ou `null`. */
export function kennungLesen(text) {
  const t = clean(text);
  // 08.10.2026 · Wortlaut 440 : « SAP ID : 133499505 » et « SAP-Nr. : … ».
  let m = /^sap(?:\s*-?\s*(?:id|nr\.?))?\s*:?\s*(\d{6,12})$/i.exec(t);
  if (m) return { felder: [{ feld: "sap", wert: m[1] }], rest: "" };
  // « 133211432, 133240925 », « SAP: 132994987, 133313587 » : plusieurs
  // numéros SAP dans une cellule.
  m = /^(?:sap(?:\s*-?\s*(?:id|nr\.?))?\s*:?\s*)?(\d{9}(?:\s*[,;/]\s*\d{9})+)$/i.exec(t);
  if (m) return { felder: [{ feld: "sap", wert: m[1].replace(/\s+/g, "") }], rest: "" };
  // Le numéro SAP SEUL, ou deux numéros séparés par une espace ou un tiret :
  // « 133306853 », « 133 714949 », « 133207874 - 501347784 ». Tous les
  // numéros que la Dispo écrit après « SAP » commencent par 13 ou 50 (mesuré
  // sur l'année) ; un autre nombre de neuf chiffres n'est pas pris.
  m = /^((?:13|50)\d\s?\d{6})(?:\s*[-,;/\s]\s*((?:13|50)\d\s?\d{6}))?$/.exec(t);
  if (m) return { felder: [{ feld: "sap", wert: [m[1], m[2]].filter(Boolean).map((x) => x.replace(/\s+/g, "")).join(",") }], rest: "" };
  // « SHAREPLAN: KAR-2243 » (12 fois) est la Share-ID sous un autre mot.
  m = /^share(?:\s*-?\s*id|plan)?\s*:?\s*([a-z]{2,5})\s*-?\s*(\d{2,6})$/i.exec(t);
  if (m) return { felder: [{ feld: "shareId", wert: `${m[1].toUpperCase()}-${m[2]}` }], rest: "" };
  // 08.10.2026 · Wortlaut 440 : « Share ID : 3861 », sans région. Le numéro
  // est gardé tel quel ; une région devinée serait un fait inventé.
  m = /^share(?:\s*-?\s*id)?\s*:?\s*(\d{2,6})$/i.exec(t);
  if (m) return { felder: [{ feld: "shareId", wert: m[1] }], rest: "" };
  m = /^projekt\s*-?\s*nr\.?\s*:?\s*([\w./-]{2,20})$/i.exec(t);
  if (m) return { felder: [{ feld: "pnr", wert: m[1] }], rest: "" };
  // « Projekt Nr: G.016181911 & G.016181912 » (51 fois) : deux numéros, gardés
  // ensemble tels qu'écrits.
  m = /^projekt\s*-?\s*nr\.?\s*:?\s*([\w./-]{2,20}(?:\s*[&,;+]\s*[\w./-]{2,20})+)$/i.exec(t);
  if (m) return { felder: [{ feld: "pnr", wert: clean(m[1]) }], rest: "" };
  // 08.10.2026 · Wortlaut 440 : LA LIGNE D'ORDRE. « 260409 F6563333 KAR-3333
  // 133520026 LU EP », « 260319 F656D008 Büp Kandel NW » : une date AAMMJJ,
  // un numéro F…, puis parfois la Share-ID et le numéro SAP. Mesurée plus de
  // 700 fois sur l'année. La Share-ID et le SAP qu'elle porte entrent dans
  // leurs champs ; la ligne ENTIÈRE reste en remarque, mot pour mot, parce
  // que le numéro F et la date n'ont pas de champ dans la maison.
  m = /^(\d{6})\s+(F[0-9A-Z]{5,}|[A-Z]{2,4}-\d{3,6}|Vegi-\S+)\b/.exec(t);
  if (m) {
    const felder = [];
    const sh = /\b([A-ZÄÖÜ]{2,4})-(\d{3,6})\b/.exec(t);
    if (sh) felder.push({ feld: "shareId", wert: `${sh[1]}-${sh[2]}` });
    const sap = /\b((?:13|50)\d{7})\b/.exec(t);
    if (sap) felder.push({ feld: "sap", wert: sap[1] });
    return { felder, rest: t };
  }
  m = /^([A-Z]{2,4})\s*-\s*(\d{3,6})\s*\/\s*(.+)$/.exec(t);
  if (m) {
    const felder = [{ feld: "shareId", wert: `${m[1]}-${m[2]}` }];
    const nach = clean(m[3]);
    if (/^\d{6,12}(?:\s*-\s*\d{6,12})*$/.test(nach)) {
      felder.push({ feld: "sap", wert: nach.replace(/\s+/g, "") });
      return { felder, rest: "" };
    }
    return { felder, rest: nach };
  }
  // 08.10.2026 · Wortlaut 440 : LA SHARE-ID SEULE, OU SUIVIE D'UN TEXTE PAR
  // « >> », « | », « // » ou « + » : « FFM-12868 », « WÜR-9144 »,
  // « SBR-3418 », « FFM-12714 >> Aschaffenburg Hbf | alle W+Gl > > 1x Sakra »,
  // « FFM-12584 + FFM-12586 ». Mesurées 141 fois sur l'année, dans une cellule
  // de contenu (la cellule Kunde d'une ligne de titre garde sa règle à elle).
  // Ce qui suit revient en `rest`, que l'appelant garde en remarque.
  m = /^([A-ZÄÖÜ]{2,4})\s*-\s*(\d{3,6})(?:\s*(?:>>|\||\/\/|\+)\s*([\s\S]+))?$/.exec(t);
  if (m) return { felder: [{ feld: "shareId", wert: `${m[1]}-${m[2]}` }], rest: clean(m[3] || "") };
  // « KAR 3710 » (19 fois), sans trait d'union : seulement pour les régions
  // que ce classeur écrit AUSSI avec trait d'union. « VEG 1208 » n'en est pas.
  m = /^(KAR|FFM|MZ|SBR|STG|WÜR|KSL)\s+(\d{3,6})$/.exec(t);
  if (m) return { felder: [{ feld: "shareId", wert: `${m[1]}-${m[2]}` }], rest: "" };
  // 08.10.2026 · Wortlaut 440 : LE NUMÉRO DE FACTURE. « RE2194 »,
  // « RE2205 01.01 -11.01 », « RE 2283 19.01-31.01 », « RE2238 26.01 STORNO » :
  // mesuré 2 185 fois sur l'année, presque toujours dans la colonne
  // « Abgerechnet als » de la dernière ligne du Kasten. C'est la Rechnungs-Nr.
  // du Kasten (`rechnr`, le champ que l'humain tape au Wochenplan). Ce qui
  // suit le numéro (période, « STORNO ») revient en `rest`.
  m = /^RE\s?(\d{3,6})\b\s*([\s\S]*)$/.exec(t);
  if (m) return { felder: [{ feld: "rechnr", wert: `RE${m[1]}`, kasten: true }], rest: clean(m[2]) };
  return null;
}

/** 08.10.2026 · Wortlaut 440 : CE QUI RESTE, RELU UNE DERNIÈRE FOIS.
 *
 *  Ces règles ne passent QU'APRÈS toutes les autres, sur une cellule que ni
 *  la position, ni l'échelle du texte, ni l'étiquette n'ont prise : placées
 *  plus haut, elles auraient volé au Treffpunkt son adresse (« 63075
 *  Offenbach ») ou à l'Ansprechpartner son numéro. Elles ne posent aucun
 *  fait : elles PROPOSENT une catégorie (`klassifizierung: "vorgeschlagen"`),
 *  comme l'échelle du texte, et le texte reste mot pour mot.
 *  Rend `null` quand rien ne s'applique : la cellule reste « à classifier ». */
const KONTAKT_ETIKETT_WORTE = /\b(?:tel|telefon|mobil|handy|tb|einweiser|herrn?|frau)\b\.?\s*:?/gi;
const ORT_MUSTER = [/\bkm\b/, /^strecke\b/, /\bstreckennummer\b/, /\bstr\.?\s*\d{4}\b/,
  /^-?\d{1,2}[.,]\d{3,}\s*,\s*-?\d{1,3}[.,]\d{3,}$/, /(?:^|\s)\d{5}\s+\p{L}/u, /maps\.app\.goo\.gl|google\.[a-z.]+\/maps/,
  /\bbu\b/, /\bbf\b/, /\bhbf\b/, /\bbahnsteig\b/, /\bgl\.?\s*\d/];
const ORGANISATION_WORTE = ["abnahme", "gultigkeit", "gultikeit", "zu klaren", "messung", "sanierung",
  "erneuerung", "umstellung", "vegetation", "winterdienst", "neubau", "umbau", "ruckbau", "bundel",
  "instandsetzung", "austausch", "schaltantrag", "bahnerder", "sicherungsleistung", "felshangsicherung",
  "felsverankerung", "schienenwechsel", "kabelarbeit", "kabel verlegung", "kampfmittel", "baugrund",
  "messleistung", "herstellung", "massnahme", "gmbh"];
export function dispoRestErkennen(text) {
  const t = clean(text);
  if (!t) return null;
  const n = norm(t);
  // La Betra (Wortlaut 247) : « Betra Antrag-Nr.: 454655 ».
  if (/^betra\b/.test(n)) return { art: "hinweis", regel: "betra", kategorie: "organisation", betra: true };
  // « STORNO », seul ou en fin de note : la Dispo annule. Un avertissement, et
  // il ne s'applique qu'à SA cellule (aucun statut n'est posé, voir l'en-tête).
  if (/\bstorno\b/.test(n)) return { art: "warnung", regel: "storno", kategorie: "organisation", kritisch: true };
  // Une adresse électronique : « liogkas@gral-rail.de ».
  if (/^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/.test(t)) return { art: "hinweis", regel: "e-mail", kategorie: "organisation" };
  // Un identifiant sans nom connu : « G.016183825 », « Altschotter 2600587 »,
  // « P.031022013.02 », « U-SW002654 », « IH-Nr.133071435 ». AVANT le
  // téléphone : neuf chiffres après « G. » ne sont pas un numéro.
  if (/^\p{L}{1,3}[.-]\s?\d{6,}[\d.]*$/u.test(t) || /^\p{L}{3,}\s+\d{6,8}$/u.test(t)
    || /^\p{L}{1,3}-\p{L}{1,3}\d{5,}$/u.test(t) || /^\p{L}{1,4}-?nr\.?\s*:?\s*\d{6,}$/iu.test(t))
    return { art: "hinweis", regel: "kennung-sonstige", kategorie: "organisation" };
  // Un numéro de téléphone avec un nom, sans étiquette : « Dennis Döpfner
  // 015237449617 », « TB:Temmes, Caroline Tel:0171-6025384 ». Ce qui reste
  // une fois le numéro et les mots d'étiquette ôtés doit être un NOM : sans
  // chiffre, sans phrase. « 260409 F6563333 KAR-3333 133520026 » n'en est pas.
  if (istTelefon(t)) {
    const k = dispoKontaktLesen(t, 0);
    const rest = clean(k.name.replace(KONTAKT_ETIKETT_WORTE, " ").replace(/[,:;/]+/g, " "));
    // Un numéro SEUL n'est un téléphone que s'il commence comme un téléphone
    // (« 0 » ou « + ») : « 133520026 » seul est un numéro SAP, pas un appel.
    if (!rest && /^[\d\s+/()\-.]+$/.test(t)) return /^\s*[+0]/.test(t)
      ? { art: "kontakt", regel: "telefon-allein", kontaktArt: "ansprechpartner" } : null;
    // « P.Nr : G.016263855 » n'est pas un contact : un « Nr » dit un numéro.
    // « SAP ID : 133499505 » non plus : le mot qui reste est une étiquette de
    // numéro, pas une personne.
    if (rest && !/\d/.test(rest) && /\p{L}{2,}/u.test(rest)
      && !/\b(?:nr|sap|share|shareplan|id|projekt|betra|gsm)\b/i.test(rest) && /^[\p{L}][\p{L}\s´'’.-]*$/u.test(rest) && rest.split(/\s+/).length <= 5)
      return { art: "kontakt", regel: "kontakt-ohne-etikett", kontaktArt: "ansprechpartner" };
  }
  if (/^\+?\s*td$/.test(n)) return { art: "hinweis", regel: "material-zusatz", kategorie: "material" };
  if (ORGANISATION_WORTE.some((w) => n.includes(w))) return { art: "hinweis", regel: "organisation-wort", kategorie: "organisation" };
  if (ORT_MUSTER.some((m) => m.test(n))) return { art: "hinweis", regel: "ortsangabe", kategorie: "organisation" };
  return null;
}

/** La ligne de personnel du Kasten où poser ce jour-là. Une ligne est REMPLIE
 *  avant qu'une autre s'ouvre : le classeur écrit une personne par ligne de
 *  feuille, et sept jours par ligne du modèle. */
function personalZeile(cur, d) {
  const frei = cur.pers.find((p) => !clean(p.perDay[d].funktion)
    && !clean(p.perDay[d].gemeldet) && !clean(p.perDay[d].abgerechnet));
  if (frei) return frei;
  const neu = { perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  cur.pers.push(neu);
  return neu;
}

/** Toutes les autres lignes : personnel, étiquettes, notes, matériel. */
function inhaltsZeile(ws, b, r, d, cur, zellen, gemein, karte) {
  const werte = [];
  for (let o = 0; o <= 5; o++) werte.push(zellText(ws, b + o, r));
  if (!werte.some((v) => clean(v))) return;
  // La tête de ligne : la cellule elle-même, ou celle qui la COUVRE quand une
  // fusion verticale descend jusqu'ici (voir `fusionKarte`). Elle sert à
  // CLASSER la ligne, jamais à produire une valeur — la valeur reste à son
  // ancre, qui l'a déjà enregistrée sur sa propre ligne.
  const ankerZeile = clean(werte[0]) ? 0 : (karte ? karte.get(zellAdresse(b, r)) || 0 : 0);
  let kopf = clean(werte[0]) || (ankerZeile ? zellText(ws, b, ankerZeile) : "");
  // 09.10.2026 · KW 42, classeur (8), ligne 112 de Main KORIDOR : « HIBA »
  // n'est écrit qu'une fois, dans la colonne du lundi (A112), et le samedi et
  // le dimanche portent leurs noms sans fonction. Les quatre cellules
  // repartaient en « à classifier » et la personne n'entrait pas dans la
  // Schicht. Quand la tête du jour est vide ET qu'un nom est là, la tête la
  // plus proche à GAUCHE sur la même ligne classe la ligne, si c'est une
  // fonction. Comme pour la fusion verticale, elle classe, elle ne produit
  // aucune valeur.
  if (!kopf && (clean(werte[4]) || clean(werte[5]))) {
    for (let bb = b - 6; bb >= 0; bb -= 6) {
      const links = clean(zellText(ws, bb, r));
      if (!links) continue;
      if (!etikettLesen(links) && funktionsCode(dispoFunktion(funktionenTeilen(links).funktion))) kopf = links;
      break;
    }
  }
  const etikettGelesen = etikettLesen(werte[0]);
  const etikett = etikettGelesen ? etikettGelesen.etikett : "";
  // D1 §2.2 : une ligne de personnel se reconnaît à DEUX choses ensemble — une
  // fonction en offset 0 ET un nom en offset 4 ou 5 (ou une croix en 1 à 3).
  // Exiger les deux évite d'ouvrir une ligne de personnel vide sur un mot qui
  // ressemble à une fonction (« ATWS » est le code 400) ; un mot seul repart
  // en « à classifier », où un humain le voit, plutôt qu'en fiche inventée.
  // 17.09.2026 : « SAS/BAE » dans la cellule fonction = une personne, DEUX
  // fonctions. La question se pose sur la PREMIÈRE composante — mesuré le
  // 29.09 sur le vrai classeur : interroger la chaîne entière rendait `null`
  // pour toutes les paires, et les noms de ces lignes repartaient en
  // « à classifier » alors que la maison sait exactement les lire.
  // 07.10.2026 · Wortlaut 377 — « SA ( KOORDINATOR ) » : la fonction, puis un
  // rôle entre parenthèses. Le rôle ne fait pas la fonction ; il se garde en
  // remarque de la Schicht (`rolle`), et Mitarbeiter X ne disparaît plus de
  // Lohr am Main.
  const klammer = !etikett && /^(.*?)\s*\(\s*([^)]*?)\s*\)\s*$/.exec(clean(kopf));
  let kopfKern = klammer && clean(klammer[1]) ? clean(klammer[1]) : clean(kopf);
  let rolle = klammer && clean(klammer[1]) ? clean(klammer[2]) : "";
  let fz = etikett ? { funktion: "", zweitfunktion: "" } : funktionenTeilen(kopfKern);
  let funktion = fz.funktion ? funktionsCode(dispoFunktion(fz.funktion)) : null;
  // 08.10.2026 · Wortlaut 440 : LA FONCTION SUIVIE D'UN NUMÉRO OU D'UN « + ».
  // « SIPO 1 », « SIPO 2 (07:00-17:00) », « SAS + 6 Std Einweisung »,
  // « SAS+6h einweisung » : mesuré 230 fois sur l'année, et chaque fois la
  // ligne perdait sa fonction ET ses deux noms. Le premier mot est la
  // fonction ; ce qui suit se garde en remarque de la Schicht, comme le rôle
  // entre parenthèses. Une quantité (« ATWS 60 M ») n'est jamais une fonction.
  if (!etikett && !funktion) {
    const s = /^([^\s+(]+)\s*([+(\d][\s\S]*)$/.exec(clean(kopf));
    // « ATWS 200 M TD » (20.04, G203) est une LONGUEUR d'ATWS : un nombre
    // suivi d'une unité, ou une tête que l'échelle lit comme du matériel, ne
    // fait jamais une fonction.
    const alsMaterial = (t) => { const e = dispoTextErkennen(t); return !!e && (e.art === "material" || e.kategorie === "material"); };
    if (s && funktionsCode(dispoFunktion(s[1])) && !dispoMengeTeilen(clean(kopf))
      && !/^\d+(?:[.,]\d+)?\s*(?:m|meter|x)\b/i.test(s[2]) && !alsMaterial(clean(kopf))) {
      kopfKern = s[1];
      rolle = clean(s[2]);
      fz = funktionenTeilen(kopfKern);
      funktion = funktionsCode(dispoFunktion(fz.funktion));
    }
  }
  const istPersonal = !!funktion && (!!clean(werte[4]) || !!clean(werte[5])
    || [1, 2, 3].some((i) => isX(werte[i])));
  // 07.10.2026 · Wortlaut 375 (« toutes les infos ») et 377 — LE POSTE OUVERT.
  // Une fonction SEULE sur sa ligne (« SIPO », « SAS/BAE », « HELFER ») est un
  // poste à pourvoir : la Dispo l'écrit avant de savoir qui ira. On ne le
  // reconnaît que si la cellule n'est QUE des fonctions (aucun chiffre, rien
  // que l'échelle du texte reconnaisse), pour qu'« ATWS 60 M » ne devienne
  // jamais un poste. Avant, ces lignes partaient en note : Ludwigshafen,
  // Kaiserslautern, Neustadt et Göppingen arrivaient sans un seul poste.
  const offenerPosten = !!funktion && !istPersonal && !!clean(werte[0])
    && werte.slice(1).every((v) => !clean(v)) && !/\d/.test(kopfKern) && !dispoTextErkennen(kopfKern);
  // 07.10.2026 · Wortlaut 377 — UN NOM SOUS UN MOT QUI N'EST PAS UNE FONCTION
  // (« Fahrer », « Scheibensteller ? », « BED Zöllner »). La personne va au
  // chantier : elle entre dans la Schicht, et ce qu'on ne sait pas d'elle se
  // voit (fonction vide, donc Schicht incomplète) au lieu de la perdre.
  const nameWert = !funktion && !etikett && cur ? personenName(werte[4]) || personenName(werte[5]) : "";
  // 08.10.2026 · Wortlaut 440 : LE MOT QUI PROPOSE UNE CATÉGORIE N'EMPÊCHE
  // PLUS LE RÔLE. « Absperrposten » (KW 42, S26 et S27) contient « absperr »,
  // « Helfer ATWS » et « ATWS Helfer » contiennent « atws » : l'échelle du
  // texte en faisait des consignes, et les noms de la ligne (« Artem,
  // Zuentin », « Mitarbeiter 86 ») partaient « à classifier ». Une tête d'au
  // plus trois mots que l'échelle ne lit QUE comme une consigne (ni
  // avertissement, ni matériel, ni contact) reste un rôle quand un nom suit.
  const kopfErkannt = clean(kopf) ? dispoTextErkennen(kopf) : null;
  const rolleWort = !kopfErkannt || (kopfErkannt.art === "hinweis" && clean(kopf).split(/\s+/).length <= 3);
  const unbekannteRolle = !!nameWert && !!clean(kopf) && !/\d/.test(clean(kopf)) && rolleWort;
  // 08.10.2026 · Wortlaut 440 : LA PERSONNE SANS FONCTION, AVEC SES CROIX.
  // « | X | X | | Mitarbeiter 39 | Mitarbeiter 39 » : la cellule fonction est
  // vide, mais les croix et les deux noms disent une ligne de personnel. Elle
  // entre sans fonction (la Schicht se montre incomplète) au lieu de partir
  // deux fois « à classifier ».
  const ohneFunktion = !!nameWert && !clean(kopf) && [1, 2, 3].some((i) => isX(werte[i]));
  const verbraucht = new Array(6).fill(false);

  // L'ÉTIQUETTE elle-même est de la structure ; sa valeur se cherche ensuite.
  if (etikett) {
    verbraucht[0] = true;
    // Une étiquette qui porte sa valeur (« Treffpunkt: 07:00 ») s'enregistre
    // UNE fois, avec sa destination : la compter aussi en structure ferait
    // deux cellules d'une seule.
    if (!etikettGelesen.inline || !cur) zelleNotieren(zellen, { ...gemein, adresse: zellAdresse(b, r), wert: werte[0], ziel: null,
      art: "etikette", regel: `etikett:${etikett}` });
  }
  if (istPersonal && cur) {
    // La cellule n'est enregistrée QUE si elle porte vraiment le texte : une
    // ligne couverte par une fusion n'ajoute pas une seconde fois la fonction
    // de l'ancre, elle en hérite seulement pour se faire reconnaître.
    if (clean(werte[0])) {
      verbraucht[0] = true;
      zelleNotieren(zellen, { ...gemein, adresse: zellAdresse(b, r), wert: werte[0], ziel: "tag",
        art: "personal", feld: "pers[].funktion", regel: `funktion:${funktion}` });
    }
    // Les croix `X` disent quel document la personne porte ce jour-là ; le
    // modèle les tient sur le JOUR (D1 §6), pas sur la personne.
    ["ln", "lo", "re"].forEach((f, i) => {
      if (!clean(werte[i + 1])) return;
      verbraucht[i + 1] = true;
      cur.days[d][f] = clean(werte[i + 1]);
      zelleNotieren(zellen, { ...gemein, adresse: zellAdresse(b + i + 1, r), wert: werte[i + 1],
        ziel: "tag", art: "personal", feld: f, regel: "kreuz" });
    });
  }

  if (offenerPosten && cur) {
    verbraucht[0] = true;
    funktionSetzen(personalZeile(cur, d), d, fz);
    if (rolle) rolleMerken(cur, d, rolle, "", zellAdresse(b, r));
    zelleNotieren(zellen, { ...gemein, adresse: zellAdresse(b, r), wert: werte[0], ziel: "tag",
      art: "personal", feld: "pers[].funktion", regel: `offener-posten:${funktion}` });
  }
  if (unbekannteRolle) {
    verbraucht[0] = true;
    rolleEintragen(cur, d, clean(kopf), werte, verbraucht, zellAdresse(b, r), b, r, zellen, gemein);
  }
  if (ohneFunktion) {
    ["ln", "lo", "re"].forEach((f, i) => {
      if (!clean(werte[i + 1])) return;
      verbraucht[i + 1] = true;
      cur.days[d][f] = clean(werte[i + 1]);
      zelleNotieren(zellen, { ...gemein, adresse: zellAdresse(b + i + 1, r), wert: werte[i + 1],
        ziel: "tag", art: "personal", feld: f, regel: "kreuz" });
    });
    const zeile = personalZeile(cur, d);
    for (const [feld, o] of [["gemeldet", 4], ["abgerechnet", 5]]) {
      const n = personenName(werte[o]);
      if (!n) continue;
      verbraucht[o] = true;
      zeile.perDay[d][feld] = n;
      zelleNotieren(zellen, { ...gemein, adresse: zellAdresse(b + o, r), wert: werte[o], ziel: "tag",
        art: "personal", klassifizierung: "vorgeschlagen", feld: `pers[].${feld}`, regel: "person-ohne-funktion" });
    }
  }
  // 08.10.2026 · Wortlaut 463 ③ : un nom court que Proprietaire a nommé
  // (`DISPO_KURZNAMEN`), SEUL sur sa ligne, est cette personne, sans fonction
  // (la cellule n'en dit aucune) ; son mot d'origine reste en remarque.
  const kurzname = !funktion && !etikett && cur && werte.slice(1).every((v) => !clean(v))
    ? DISPO_KURZNAMEN[clean(werte[0]).toUpperCase()] || "" : "";
  if (kurzname && !verbraucht[0]) {
    verbraucht[0] = true;
    const zeile = personalZeile(cur, d);
    zeile.perDay[d].gemeldet = kurzname;
    zeile.perDay[d].abgerechnet = kurzname;
    rolleMerken(cur, d, clean(werte[0]), kurzname, zellAdresse(b, r));
    zelleNotieren(zellen, { ...gemein, adresse: zellAdresse(b, r), wert: werte[0], ziel: "tag", art: "personal",
      klassifizierung: "vorgeschlagen", feld: "pers[].gemeldet + pers[].abgerechnet", regel: "kurzname" });
  }
  // 07.10.2026 · Wortlaut 377 — SAP, Share-ID et numéro de projet ont leurs
  // champs sur le jour (`sap`, `shareId`, `pnr`) ; ils partaient en note.
  for (let o = 0; o <= 5; o++) {
    if (verbraucht[o] || !clean(werte[o]) || !cur) continue;
    const k = kennungLesen(werte[o]);
    if (!k) continue;
    verbraucht[o] = true;
    const tag = cur.days[d];
    // Un champ déjà rempli par une AUTRE valeur ne s'écrase pas : la seconde
    // écriture reste lisible en remarque, comme ce qui suit la barre.
    // Wortlaut 440 : la Rechnungs-Nr. vit sur le KASTEN (`rechnr`), pas sur
    // le jour ; un second numéro d'un autre jour reste en remarque de ce jour.
    const behalten = [];
    for (const f of k.felder) {
      const traeger = f.kasten ? cur : tag;
      if (!clean(traeger[f.feld])) traeger[f.feld] = f.wert;
      else if (clean(traeger[f.feld]) !== f.wert) behalten.push(f.wert);
    }
    if (k.rest || behalten.length) {
      zListe(zHolen(tag), "hinweise").push({ id: `dispo:${zellAdresse(b + o, r)}`,
        text: k.rest && !behalten.length ? k.rest : clean(werte[o]),
        geltung: "schicht", quelle: "import", roh: werte[o], klassifizierung: "vorgeschlagen" });
    }
    zelleNotieren(zellen, { ...gemein, adresse: zellAdresse(b + o, r), wert: werte[o], ziel: "tag",
      art: "titel", feld: k.felder.map((f) => f.feld).join(" + "), regel: `kennung:${k.felder.map((f) => f.feld).join("+")}` });
  }

  // L'échelle du texte passe AVANT la position pour tout ce qui reste : c'est
  // elle qui tient les faits ①, ③ et ④ de la recette (voir la section 7).
  for (let o = 0; o <= 5; o++) {
    if (verbraucht[o] || !clean(werte[o])) continue;
    const erkannt = dispoTextErkennen(werte[o]);
    if (!erkannt) continue;
    verbraucht[o] = true;
    textEintragen(erkannt, werte[o], zellAdresse(b + o, r), d, cur, zellen, gemein);
  }

  // Ce qui reste : la valeur de l'étiquette, puis les noms du personnel.
  if (etikett && cur) {
    // Wortlaut 440 : « Treffpunkt: 07:00 » porte sa valeur dans la cellule de
    // l'étiquette ; elle passe avant toute cellule voisine.
    if (etikettGelesen.inline) etikettWert(etikett, etikettGelesen.inline, zellAdresse(b, r), d, cur, zellen, gemein);
    else for (let o = 1; o <= 5; o++) {
      if (verbraucht[o] || !clean(werte[o])) continue;
      verbraucht[o] = true;
      etikettWert(etikett, werte[o], zellAdresse(b + o, r), d, cur, zellen, gemein);
      break;
    }
  }
  if (istPersonal && cur) {
    // 13.11.2026 · A3-lib-11 : un nom DÉJÀ posé ce jour-là dans ce Kasten
    // (l'aperçu le marque « Doppelt ») ne s'écrit pas une seconde fois. La
    // cellule reste notée, pour que l'aperçu la montre.
    const nom = (clean(werte[5]) || clean(werte[4])).toLowerCase();
    const schonDa = nom && cur.pers.some((p) => { const x = (p.perDay || [])[d] || {};
      return [x.gemeldet, x.abgerechnet].some((v) => clean(v).toLowerCase() === nom); });
    const zeile = schonDa ? { perDay: Array.from({ length: 7 }, () => ({})) } : personalZeile(cur, d);
    for (const [feld, o] of [["gemeldet", 4], ["abgerechnet", 5]]) {
      if (verbraucht[o] || !clean(werte[o])) continue;
      verbraucht[o] = true;
      zeile.perDay[d][feld] = clean(werte[o]);
      zelleNotieren(zellen, { ...gemein, adresse: zellAdresse(b + o, r), wert: werte[o], ziel: "tag",
        art: "personal", feld: `pers[].${feld}`, regel: "name" });
    }
    funktionSetzen(zeile, d, fz);
    if (rolle && !schonDa) rolleMerken(cur, d, rolle, clean(werte[5]) || clean(werte[4]), zellAdresse(b, r));
  }

  // 08.10.2026 · Wortlaut 440 : CE QUI RESTE se relit une dernière fois
  // (`dispoRestErkennen`). Un numéro SEUL (« 01523-3361000 ») prend pour nom
  // la cellule de gauche quand elle n'est rien d'autre qu'un nom.
  if (cur) for (let o = 0; o <= 5; o++) {
    if (verbraucht[o] || !clean(werte[o])) continue;
    const rest = dispoRestErkennen(werte[o]);
    if (!rest) continue;
    verbraucht[o] = true;
    const adresse = zellAdresse(b + o, r);
    const tagZelle = cur.days[d];
    if (rest.art === "kontakt") {
      const links = o > 0 && !verbraucht[o - 1] ? personenName(werte[o - 1]) : "";
      const k = dispoKontaktLesen(werte[o], 0);
      const name = rest.regel === "telefon-allein" ? links
        : clean(k.name.replace(/[\s:,;/-]*\b(?:tel|telefon|mobil|handy)\b\.?\s*:?\s*$/i, ""));
      if (rest.regel === "telefon-allein" && links) {
        verbraucht[o - 1] = true;
        zelleNotieren(zellen, { ...gemein, adresse: zellAdresse(b + o - 1, r), wert: werte[o - 1], ziel: "feld",
          art: "kontakt", klassifizierung: "vorgeschlagen", feld: "z.kontakte[].name", regel: "name-zum-telefon" });
      }
      zListe(zHolen(tagZelle), "kontakte").push({ id: `dispo:${adresse}`, art: rest.kontaktArt, name, tel: k.tel,
        geltung: "schicht", quelle: "import", roh: werte[o] });
      zelleNotieren(zellen, { ...gemein, adresse, wert: werte[o], ziel: "feld", art: "kontakt",
        klassifizierung: "vorgeschlagen", feld: "z.kontakte[]", regel: rest.regel });
      continue;
    }
    // La Betra entre dans SON champ quand il est libre (Wortlaut 247) ; un
    // second texte reste une consigne, mot pour mot.
    if (rest.betra && !clean((tagZelle.z || {}).betra)) {
      zHolen(tagZelle).betra = clean(werte[o]);
      zelleNotieren(zellen, { ...gemein, adresse, wert: werte[o], ziel: "feld", art: "hinweis",
        klassifizierung: "vorgeschlagen", feld: "z.betra", regel: rest.regel });
      continue;
    }
    zListe(zHolen(tagZelle), "hinweise").push({ id: `dispo:${adresse}`, text: clean(werte[o]), kategorie: rest.kategorie,
      ...(rest.kritisch ? { kritisch: true } : {}),
      geltung: "schicht", quelle: "import", roh: werte[o], klassifizierung: "vorgeschlagen" });
    zelleNotieren(zellen, { ...gemein, adresse, wert: werte[o], ziel: "feld", art: rest.art,
      klassifizierung: "vorgeschlagen", feld: "z.hinweise[]", regel: rest.regel });
  }

  // Et tout ce qui n'a trouvé ni règle ni place. Il n'est PAS jeté : « les
  // notes ambiguës gardent leur texte brut en à classifier ». Sans catégorie
  // proposée et sans `kritisch` : un inconnu ne se montre pas comme un fait.
  for (let o = 0; o <= 5; o++) {
    if (verbraucht[o] || !clean(werte[o])) continue;
    const adresse = zellAdresse(b + o, r);
    if (!cur) {
      zelleNotieren(zellen, { ...gemein, adresse, wert: werte[o], ziel: null, art: "unbekannt",
        klassifizierung: "vorgeschlagen", regel: "kein Kasten" });
      continue;
    }
    zListe(zHolen(cur.days[d]), "hinweise").push({ id: `dispo:${adresse}`, text: clean(werte[o]),
      geltung: "schicht", quelle: "import", roh: werte[o], klassifizierung: "vorgeschlagen" });
    zelleNotieren(zellen, { ...gemein, adresse, wert: werte[o], ziel: "feld", art: "unbekannt",
      klassifizierung: "vorgeschlagen", feld: "z.hinweise[]", regel: "zu klassifizieren" });
  }
}

/** La semaine finie : les Zusatz normalisés une dernière fois (un `z` resté
 *  vide s'EFFACE), et les comptes. */
function fertig(blatt, week, zellen, absenzen) {
  for (const b of week.blocks) for (const D of b.days) {
    if (!D.z) continue;
    const n = zusatzNormalisieren(D.z);
    if (n) D.z = n; else delete D.z;
  }
  const statistik = { gelesen: zellen.length, zugeordnet: 0, vorgeschlagen: 0, unbekannt: 0, struktur: 0, ohneZiel: 0, duplikate: 0 };
  // LES DOUBLONS SONT MESURÉS, PAS SUPPOSÉS (29.09, B4 point 2 : l'aperçu
  // disait « Kein Doppel gefunden » sans avoir rien mesuré — un inconnu montré
  // comme un fait). Un doublon est une cellule qui redit, dans le MÊME Kasten
  // et le MÊME jour, avec la même nature, exactement le même texte qu'une
  // cellule déjà lue : la même personne deux fois sur un jour, la même
  // position de matériel deux fois. Les étiquettes de structure se répètent
  // par construction (chaque Kasten a son « LN », ses dates) et ne sont pas
  // des doublons ; une cellule sans destination non plus. Et « Gemeldet als »
  // à côté de « Abgerechnet als » portent le même nom sur la même ligne par
  // construction : la clé tient donc la COLONNE et le champ, un doublon est
  // une autre LIGNE. Le premier exemplaire reste tel quel, les suivants
  // portent `duplikat: true` ; la fusion ne les écrit pas deux fois, mais
  // l'aperçu doit le DIRE.
  const gesehen = new Set();
  for (const z of zellen) {
    if (z.ziel) statistik.zugeordnet++;
    else if (z.art === "etikette") statistik.struktur++;
    else statistik.ohneZiel++;
    if (z.klassifizierung === "vorgeschlagen") statistik.vorgeschlagen++;
    if (z.art === "unbekannt") statistik.unbekannt++;
    if (z.ziel && z.art !== "etikette") {
      const spalte = String(z.adresse || "").replace(/\d+$/, "");
      const schluessel = [z.kasten, z.tag, z.art, z.feld || "", spalte, clean(String(z.wert == null ? "" : z.wert)).toLowerCase()].join("|");
      if (gesehen.has(schluessel)) { z.duplikat = true; statistik.duplikate++; }
      else gesehen.add(schluessel);
    }
  }
  return { blatt, tag: week.tag, montag: week.monday ? isoDay(revDate(week.monday)) : "",
    week, zellen, statistik, absenzen };
}

/**
 *  08.10.2026 · Wortlaut 440 : LES GROUPES DE COLONNES, LUS SUR LA LIGNE 1.
 *
 *  La grille mesurée (`DISPO_TAG_SPALTEN`, sept groupes de six colonnes à
 *  partir de A) vaut pour 53 onglets sur 54. L'onglet « 31.08.26-06.09.26 »
 *  en porte HUIT : le vendredi y est écrit deux fois (Y1 et AE1 portent la
 *  même date, AA1 et AG1 disent « FR »), le samedi passe en AK et le dimanche
 *  en AQ. L'ancienne lecture prenait AE pour le samedi et AK pour le
 *  dimanche, et ne lisait jamais les colonnes AQ à AV : tout le dimanche de
 *  Lohr am Main manquait, et le samedi recevait le second vendredi.
 *
 *  La règle : un groupe commence là où la ligne 1 porte une date (nombre de
 *  série Excel, objet `Date`, ou texte « JJ.MM.AA… ») ou l'en-tête « Gemeldet
 *  als » en offset 4. Son jour est l'écart entre sa date et le lundi ; sans
 *  date lisible, c'est sa POSITION (comme avant). Un groupe dont la date
 *  tombe hors de la semaine n'est pas lu, et un onglet où rien ne se
 *  reconnaît garde la grille mesurée. Fonction PURE.
 *  Rend `[{ b, d }]` : la première colonne du groupe et son jour (0 = lundi).
 */
export function dispoTagGruppen(ws, montag) {
  const fest = DISPO_TAG_SPALTEN.map((b, d) => ({ b, d }));
  if (!ws) return fest;
  const mo = montag instanceof Date && !isNaN(montag) ? montag : null;
  const serieMontag = mo ? Math.round((Date.UTC(mo.getFullYear(), mo.getMonth(), mo.getDate()) - Date.UTC(1899, 11, 30)) / 864e5) : null;
  const tagVon = (v) => {
    if (serieMontag == null) return null;
    if (typeof v === "number" && v > 30000) return Math.floor(v) - serieMontag;
    // `cellDates: true` (l'écran) : le nombre de série se relit sur l'instant,
    // arrondi au jour, sans dépendre du fuseau de la machine.
    if (v instanceof Date && !isNaN(v)) return Math.round(v.getTime() / 864e5 + 25569) - serieMontag;
    const m = /^(\d{1,2})\.(\d{1,2})\.(\d{2,4})/.exec(String(v == null ? "" : v).trim());
    if (!m) return null;
    const j = Number(m[3]) < 100 ? 2000 + Number(m[3]) : Number(m[3]);
    return Math.round((Date.UTC(j, Number(m[2]) - 1, Number(m[1])) - Date.UTC(mo.getFullYear(), mo.getMonth(), mo.getDate())) / 864e5);
  };
  const out = [];
  for (let i = 0; i < 12; i++) {
    const b = 1 + i * DISPO_SPALTEN_SCHRITT;
    const kopf = zellWert(ws, b, 1);
    const gemeldet = norm(zellText(ws, b + 4, 1)) === "gemeldet als";
    // Une en-tête vide dans les sept premiers groupes garde la position (la
    // grille mesurée) ; au-delà, un groupe sans en-tête n'existe pas.
    if ((kopf === "" || kopf == null) && !gemeldet) { if (i >= 7) break; out.push({ b, d: i }); continue; }
    const t = tagVon(kopf);
    const d = t == null ? i : t;
    if (d < 0 || d > 6) continue;
    out.push({ b, d });
  }
  // Rien de reconnu, ou la grille exacte : la grille mesurée.
  return out.length ? out : fest;
}

function blattLesen(ws, erkannt, optionen = {}) {
  const zellen = [], absenzen = [];
  const montag = isoZuDatum(erkannt.montag);
  const week = { tag: erkannt.tag, monday: montag ? montag.toISOString() : null, blocks: [] };
  if (!ws) return fertig(erkannt.blatt, week, zellen, absenzen);
  const datumVon = (d) => (montag ? isoDay(new Date(montag.getFullYear(), montag.getMonth(), montag.getDate() + d)) : "");
  const maxZeile = blattMaxZeile(ws);
  const karte = fusionKarte(ws);
  // 07.10.2026 · Wortlaut 374 et 377 — CHAQUE JOUR LIT SA PROPRE COLONNE.
  // Le classeur empile, jour par jour, ses Baustellen de haut en bas ; deux
  // jours ne s'arrêtent pas à la même ligne. L'ancienne lecture ouvrait un
  // Kasten pour les SEPT jours dès qu'un titre paraissait dans l'un d'eux :
  // mesuré sur la KW 41, les huit dernières personnes du mercredi
  // « Niederbrechen/Bad Camberg » tombaient dans le Kasten ouvert le mardi
  // (« ( FSG ) Bf Lambrecht ») et son Ansprechpartner dans un troisième.
  // Désormais chaque jour garde SON Kasten courant jusqu'à son prochain titre.
  // Un même nom sur une même ligne est la même Baustelle (plusieurs jours) ;
  // un nom déjà ouvert dans la semaine, dont ce jour est encore libre, est
  // repris : une Baustelle, une ligne (Wortlaut 374).
  const proTag = Array(7).fill(null);       // { cur, nr } par jour
  let imAbsenzBlock = false;
  const titelSchluessel = (t) => clean(t).toLowerCase().replace(/\s+/g, " ");
  // Sur UNE MÊME ligne de titre, deux noms presque identiques sont la même
  // Baustelle mal recopiée (mesuré : « (FSG) Gelnhausen 5.17 » le lundi,
  // « (FSG) Gelnhause 5.17 » le mardi) : deux lettres d'écart au plus, sur
  // des noms d'au moins huit lettres. Une même A-Nummer le dit aussi.
  const fastGleich = (a, b) => {
    if (a === b) return true;
    if (Math.min(a.length, b.length) < 8 || Math.abs(a.length - b.length) > 2) return false;
    const v = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      let prev = v[0]; v[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const tmp = v[j];
        v[j] = Math.min(v[j] + 1, v[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = tmp;
      }
    }
    return v[b.length] <= 2;
  };
  // Wortlaut 440 : les groupes de six colonnes et LEUR jour, lus en ligne 1.
  const gruppen = dispoTagGruppen(ws, montag);
  const anrDerZeile = (g, r) => kundeAnrTeilen(zellText(ws, gruppen[g].b + 5, r)).anr || "";
  const tagFrei = (blk, d) => !clean(blk.titles[d]) && !clean(blk.days[d].uhrzeit) && !clean(blk.days[d].kunde);
  // 08.10.2026 · Wortlaut 440 : LA NOTE POSÉE JUSTE AU-DESSUS DU PREMIER
  // TITRE D'UN JOUR. KW 42, AE7 : « NOCH ZU KLÄREN », deux lignes au-dessus
  // de « Lohr Am Main » (AE9), et rien d'autre dans la colonne. Aucun Kasten
  // n'était ouvert ce jour-là : la cellule sortait « kein Kasten » et
  // n'entrait nulle part. Une ligne d'un jour SANS Kasten, à trois lignes au
  // plus de son premier titre, est mise de côté et lue dans ce Kasten-là.
  const VOR_TITEL = 3;
  const ersterTitel = gruppen.map(({ b }) => {
    for (let r = 2; r <= maxZeile; r++) if (istTitelGruppe(ws, b, r)) return r;
    return 0;
  });
  const vorTitel = gruppen.map(() => []);
  // `proTag` tient le Kasten courant de chaque GROUPE de colonnes (un jour
  // peut en avoir deux, voir `dispoTagGruppen`).
  proTag.length = gruppen.length;
  proTag.fill(null);

  for (let r = 1; r <= maxZeile; r++) {
    // La colonne A sert DEUX choses (D1 §2.3) : l'offset 0 du lundi, et le
    // bandeau d'absences tout en haut de l'onglet. Les absences se lisent
    // d'abord, sinon « X. Muster : Von … bis … » partirait en nom de chantier.
    const aRoh = zellText(ws, 1, r);
    const titelGruppen = gruppen.map(({ b }) => istTitelGruppe(ws, b, r));
    if (titelGruppen.some(Boolean)) imAbsenzBlock = false;
    if (aRoh && !titelGruppen[0]) {
      // 08.10.2026 · Wortlaut 440 : UNE ABSENCE NE SE LIT PAS DANS UN KASTEN.
      // L'onglet du 19.01, A109 : « Treffpunkt ist am Montag 19.1.2026 22:00
      // Uhr am Haltepunkt in Zwingen » se lisait comme l'absence d'une
      // personne nommée « Treffpunkt ist am Montag », et le Treffpunkt
      // quittait son Kasten. Les absences vivent au-dessus du premier titre du
      // lundi, ou sous leur bandeau ; plus bas, la colonne A est le lundi.
      const abs = !proTag[0] || imAbsenzBlock ? dispoAbsenzLesen(aRoh) : null;
      if (abs) {
        // L'heure et le lieu de la même ligne (colonnes D et E) font partie
        // de l'absence : « 13h », « In frankfurt ». Ils sont gardés tels quels.
        const zeit = clean(zellText(ws, 4, r)), ort = clean(zellText(ws, 5, r));
        absenzen.push({ ...abs, ...(zeit ? { zeit } : {}), ...(ort ? { ort } : {}) });
        zelleNotieren(zellen, { adresse: zellAdresse(1, r), wert: aRoh, ziel: null, art: "absenz", regel: "abwesenheit" });
        for (const [c, w] of [[4, zeit], [5, ort]]) if (w)
          zelleNotieren(zellen, { adresse: zellAdresse(c, r), wert: w, ziel: null, art: "absenz", regel: "abwesenheit" });
        continue;
      }
      if (ABSENZ_BANNER.test(norm(aRoh))) {
        imAbsenzBlock = true;
        zelleNotieren(zellen, { adresse: zellAdresse(1, r), wert: aRoh, ziel: null, art: "etikette", regel: "banner" });
        continue;
      }
      // Sous le bandeau, un nom sans date (« Hermann ») est une absence
      // INCOMPLÈTE : elle se montre comme telle, elle ne devient ni un
      // chantier ni une cellule inconnue.
      if (imAbsenzBlock && !gruppen.slice(1).some(({ b }) => clean(zellText(ws, b, r)))) {
        absenzen.push({ name: clean(aRoh), von: "", bis: "", unvollstaendig: true, roh: aRoh });
        zelleNotieren(zellen, { adresse: zellAdresse(1, r), wert: aRoh, ziel: null, art: "absenz", regel: "abwesenheit-ohne-datum" });
        continue;
      }
    }
    // Une ligne de titre : chaque jour qui en porte un reçoit SON Kasten.
    if (titelGruppen.some(Boolean)) {
      const dieseZeile = new Map();
      for (let g = 0; g < gruppen.length; g++) {
        if (!titelGruppen[g]) continue;
        const d = gruppen[g].d;
        const name = titelSchluessel(zellText(ws, gruppen[g].b, r));
        const anr = anrDerZeile(g, r);
        // Un Kasten de cette ligne n'est repris que si CE jour y est encore
        // libre : deux groupes du même vendredi sont deux Schichten.
        const nimmt = (z) => z && !z.tage.has(d);
        let ziel = name && nimmt(dieseZeile.get(name)) ? dieseZeile.get(name) : null;
        if (!ziel && name) for (const [n, z] of dieseZeile) {
          if (nimmt(z) && (fastGleich(n, name) || (anr && z.anr === anr))) { ziel = z; break; }
        }
        if (!ziel && name) {
          const nr = week.blocks.findIndex((blk) => titelSchluessel(blk.titles.find(Boolean) || "") === name && tagFrei(blk, d));
          if (nr >= 0) ziel = { cur: week.blocks[nr], nr, tage: new Set() };
        }
        if (!ziel) { const neu = emptyBlock(); week.blocks.push(neu); ziel = { cur: neu, nr: week.blocks.length - 1, tage: new Set() }; }
        ziel.tage.add(d);
        if (anr && !ziel.anr) ziel.anr = anr;
        if (name && !dieseZeile.has(name)) dieseZeile.set(name, ziel);
        proTag[g] = ziel;
      }
    }

    for (let g = 0; g < gruppen.length; g++) {
      const { b, d } = gruppen[g];
      const cur = proTag[g] ? proTag[g].cur : null;
      const kastenNr = proTag[g] ? proTag[g].nr : null;
      const gemein = { tag: d, datum: datumVon(d), kasten: cur ? kastenNr : null,
        baustelle: cur ? clean(cur.titles[d] || cur.titles.find(Boolean) || "") : "" };
      if (r === 1) { kopfZeile(ws, b, r, zellen, gemein); continue; }
      if (titelGruppen[g]) {
        titelZeile(ws, b, r, d, cur, zellen, gemein, optionen);
        for (const rv of vorTitel[g].splice(0)) inhaltsZeile(ws, b, rv, d, cur, zellen, gemein, karte);
        continue;
      }
      if (!cur && ersterTitel[g] > r && ersterTitel[g] - r <= VOR_TITEL) { vorTitel[g].push(r); continue; }
      inhaltsZeile(ws, b, r, d, cur, zellen, gemein, karte);
    }
  }
  // 08.10.2026 · Wortlaut 440 : CE QUI EST HORS DES GROUPES SE MONTRE. Mesuré
  // sur l'année : 3 300 cellules à droite du dimanche, sans en-tête de jour
  // (08.06!AQ175 « Tunnelsanierung » 03:00 - 05:00 et sa Schicht entière,
  // 16.02!AQ96 « NLA Aschaffenburg », 31.08!AW94 un Kasten daté du lundi
  // suivant). Elles n'étaient même pas lues : aucune trace, aucun aperçu. Un
  // jour ne se devine pas ; elles sont donc RENDUES à l'aperçu, sans
  // destination, et rien ne les écrit sans une décision humaine.
  const inGruppe = (c) => gruppen.some((g) => c >= g.b && c < g.b + DISPO_SPALTEN_SCHRITT);
  const draussen = [];
  for (const k of Object.keys(ws)) {
    const m = /^([A-Z]+)(\d+)$/.exec(k);
    if (!m) continue;
    let c = 0;
    for (const ch of m[1]) c = c * 26 + ch.charCodeAt(0) - 64;
    if (inGruppe(c)) continue;
    const r = Number(m[2]);
    const t = zellText(ws, c, r);
    if (!clean(t)) continue;
    draussen.push({ c, r, t });
  }
  draussen.sort((a, b) => a.r - b.r || a.c - b.c);
  for (const { c, r, t } of draussen)
    zelleNotieren(zellen, { adresse: zellAdresse(c, r), wert: t, ziel: null, art: "unbekannt",
      klassifizierung: "vorgeschlagen", regel: "ausserhalb der Tagesspalten" });
  zeilenZuordnen(week);
  return fertig(erkannt.blatt, week, zellen, absenzen);
}

// ------------------------------------------------------------
//  07.10.2026 · Wortlaut 374 et 375 — UNE BAUSTELLE, UNE LIGNE, SES SPUREN.
//
//  Le classeur écrit une Baustelle qui tourne « rund um die Uhr » en deux ou
//  trois bandes, une par Schicht (mesuré : « Main KORIDOR » 06:00-18:00 et
//  18:00-06:00, sept jours). Ces Kästen sont la MÊME Baustelle : même nom ET
//  même A-Nummer. Ils reçoivent la même ligne (`zeile`) et chacun sa Spur.
//
//  16.10.2026 · ORDRE DE PROPRIETAIRE (« non Früh c'est 06h-14h, Spät c'est
//  14h-22h et Nachtschicht c'est 22h-06h… ça doit être la règle même pour
//  les prochains ») — LA LOI DES TROIS BANDES. L'ancienne lecture (début
//  4-11 h = Früh, 11-18 h = Spät, sinon Nacht) classait un 21:00-05:00 hors
//  de la nuit et étiquetait le Kasten sur son seul PREMIER jour : à la
//  KW 43, le Kasten qui portait « N » tenait les journées 06:00-18:00 du
//  week-end. Désormais :
//    · la Spur d'une plage est la bande (06-14 F, 14-22 S, 22-06 N) où la
//      plage passe LE PLUS de temps — un 21:00-05:00 est une Nacht ;
//    · une plage de plus de dix heures qui COMMENCE dans la bande Früh
//      reste la Tagschicht (« T », 06:00-18:00, 07:00-18:00) ;
//    · le Kasten n'est étiqueté que si TOUS ses jours lisibles rendent la
//      MÊME Spur — des jours qui se contredisent ne devinent rien ;
//    · une heure illisible ne devine rien : la Spur reste vide.
//  Deux A-Nummern différentes sous le même nom restent deux Baustellen.
// ------------------------------------------------------------
const SPUR_BAENDER = [["N", 0, 360], ["F", 360, 840], ["S", 840, 1320], ["N", 1320, 1800], ["F", 1800, 2280], ["S", 2280, 2760], ["N", 2760, 2880]];
export function spurAusUhrzeit(uz) {
  const m = /^\s*(\d{1,2})[:.h]?(\d{2})?\s*[-–]\s*(\d{1,2})[:.h]?(\d{2})?/i.exec(clean(uz));
  if (!m) return "";
  const a = Number(m[1]) * 60 + Number(m[2] || 0);
  let e = Number(m[3]) * 60 + Number(m[4] || 0);
  if (e <= a) e += 1440;
  if (e - a > 600 && a >= 360 && a < 840) return "T";
  const minuten = { F: 0, S: 0, N: 0 };
  for (const [code, von, bis] of SPUR_BAENDER) minuten[code] += Math.max(0, Math.min(e, bis) - Math.max(a, von));
  const start = SPUR_BAENDER.find(([, von, bis]) => a >= von && a < bis)[0];
  return ["F", "S", "N"].reduce((best, code) => (minuten[code] > minuten[best] ? code : best), start);
}
function zeilenZuordnen(week) {
  const gruppen = new Map();
  (week.blocks || []).forEach((b, bi) => {
    const name = clean((b.titles || []).find(Boolean) || "").toLowerCase().replace(/\s+/g, " ");
    if (!name) return;
    const anr = clean(((b.days || []).find((D) => clean(D && D.anr)) || {}).anr);
    const k = `${name}\u0001${anr}`;
    if (!gruppen.has(k)) gruppen.set(k, []);
    gruppen.get(k).push(bi);
  });
  for (const [k, liste] of gruppen) {
    if (liste.length < 2) continue;
    // Un nom tronqué ferait se rencontrer deux Baustelles au même début de
    // nom : l'identifiant porte une empreinte du nom ENTIER (et de la semaine).
    let h = 5381;
    for (const ch of `${week.tag || ""}\u0001${k}`) h = ((h * 33) ^ ch.codePointAt(0)) >>> 0;
    const id = `zl-dispo-${slug(k.split("\u0001")[0]).slice(0, 16)}-${h.toString(36)}`;
    const vergeben = new Set();
    for (const bi of liste) {
      const b = week.blocks[bi];
      b.zeile = id;
      //  16.10.2026 (loi des trois bandes) : l'étiquette exige l'UNANIMITÉ
      //  des jours lisibles — le premier jour seul a étiqueté « N » un
      //  Kasten dont le week-end était une Tag (KW 43, Ludwigsburg).
      const spuren = new Set((b.days || []).map((D) => clean(D && D.uhrzeit) ? spurAusUhrzeit(D.uhrzeit) : "").filter(Boolean));
      const sp = spuren.size === 1 ? [...spuren][0] : "";
      if (sp && !vergeben.has(sp)) { b.spur = sp; vergeben.add(sp); }
    }
  }
}

/**
 *  Les semaines du classeur qui tombent dans la fenêtre, lues selon la
 *  grammaire mesurée de la Dispo.
 *
 *  @param workbook un classeur déjà lu par `xlsx`.
 *  @param fenster  `{ von, bis }`, deux dates (ISO ou `Date`). Une semaine
 *                  entre si ses sept jours COUPENT la fenêtre.
 *
 *  Rend
 *  `{ fenster, wochen: [{ blatt, tag, montag, week, zellen, statistik, absenzen }],
 *     absenzen, statistik, uebersprungen }`.
 *
 *  L'INVARIANT DES COMPTES, vérifié par le banc :
 *      `gelesen === zugeordnet + struktur + ohneZiel`.
 *  `vorgeschlagen` et `unbekannt` sont des RECOUPES, pas des parts : une
 *  cellule proposée est aussi une cellule attribuée, et c'est bien le but —
 *  elle est dans le modèle ET elle attend une confirmation.
 */
export function dispoLesen(workbook, fenster = {}) {
  const wb = workbook || {};
  // dispo:g_projektnr_1211 (AUS) : `fenster.gProjektnr` le dit explicitement
  // (l'outil woche-ersetzen-tabellen le lit dans read_from du monde visé) ;
  // absent, la carte des interrupteurs de l'app (schalterKarte, lecteur pur —
  // sans lecteur posé : AUS).
  const optionen = { gProjektnr: fenster && typeof fenster.gProjektnr === "boolean" ? fenster.gProjektnr : schalterAn(DISPO_G_PROJEKTNR_1211) };
  // S050-2 — LES BORNES FAISAIENT UN ALLER-RETOUR DE FUSEAU POUR RIEN.
  // `revDate("2026-03-30")` rend MINUIT UTC ; `isoDay` relit ensuite ce meme
  // instant en heure LOCALE : a l'ouest d'UTC la borne reculait d'un jour, et
  // une semaine entiere sortait ou entrait dans la fenetre sans un mot. Ces
  // bornes sont des JOURS, pas des instants : `isoZuDatum` les lit comme des
  // jours locaux, et la comparaison reste celle de chaines ISO.
  const von = isoZuDatum(fenster && fenster.von) || null;
  const bis = isoZuDatum(fenster && fenster.bis) || null;
  const rahmen = { von: von && !isNaN(von) ? isoDay(von) : "", bis: bis && !isNaN(bis) ? isoDay(bis) : "",
    fehlt: !(von && !isNaN(von)) && !(bis && !isNaN(bis)) };
  const wochen = [], uebersprungen = [], absenzen = [];
  for (const e of dispoErkennen(wb)) {
    if (rahmen.fehlt) { uebersprungen.push({ blatt: e.blatt, tag: e.tag, grund: "kein Zeitraum" }); continue; }
    const mo = isoZuDatum(e.montag);
    if (!mo || isNaN(mo)) { uebersprungen.push({ blatt: e.blatt, tag: e.tag, grund: "kein Montag" }); continue; }
    // Les bornes se comparent en CHAÎNES ISO : l'ordre y est exact et ne doit
    // rien à un fuseau. Une semaine entre si ses sept jours COUPENT la fenêtre.
    const sonntag = isoDay(new Date(mo.getFullYear(), mo.getMonth(), mo.getDate() + 6));
    if ((rahmen.bis && e.montag > rahmen.bis) || (rahmen.von && sonntag < rahmen.von)) {
      uebersprungen.push({ blatt: e.blatt, tag: e.tag, grund: "ausserhalb" }); continue;
    }
    const w = blattLesen(wb.Sheets ? wb.Sheets[e.blatt] : null, e, optionen);
    wochen.push(w);
    for (const a of w.absenzen) absenzen.push({ ...a, blatt: e.blatt });
  }
  const statistik = { gelesen: 0, zugeordnet: 0, vorgeschlagen: 0, unbekannt: 0, struktur: 0, ohneZiel: 0, duplikate: 0 };
  for (const w of wochen) for (const k of Object.keys(statistik)) statistik[k] += w.statistik[k] || 0;
  return { fenster: rahmen, wochen, absenzen, statistik, uebersprungen };
}

// ------------------------------------------------------------
//  11. La fusion d'un réimport (Wortlaut 223, règle 31)
// ------------------------------------------------------------
//  « Une réimportation fusionne sans dupliquer et n'écrase pas une correction
//  humaine plus récente. »
//
//  L'IDENTITÉ D'UNE NOTE est son ADRESSE de cellule plus son texte d'origine.
//  L'adresse vit dans `id` (`dispo:B34`) — le contrat du modèle n'a pas de
//  champ `adresse`, et l'inventer aurait été renégocier le contrat. Deux
//  imports du même classeur rendent la même paire : la note ne se dédouble
//  pas. Un texte CHANGÉ dans le classeur à la même adresse est une note
//  NOUVELLE, et c'est voulu — la Dispo a écrit autre chose.
//
//  CE QUE L'IMPORT NE TOUCHE JAMAIS : une valeur dont `quelle` vaut « hand »,
//  une note dont `klassifizierung` vaut « bestaetigt », et un champ de base
//  déjà rempli. Les champs de base (`uhrzeit`, `kunde`, `tp`, `ap`…) ne
//  portent PAS de provenance ; faute de pouvoir distinguer une correction
//  humaine d'un import précédent, la valeur en place est présumée humaine et
//  reste. L'écart, lui, reste visible : l'aperçu de `dispoLesen` montre la
//  cellule et ce qu'elle aurait écrit.
const noteSchluessel = (x) => `${String((x && x.id) || "")}\u0000${String((x && x.roh) || "")}`;
const vonHand = (x) => !!(x && (x.quelle === "hand" || x.klassifizierung === "bestaetigt"));

function listeFusionieren(bestehendeListe, importierteListe) {
  const out = (bestehendeListe || []).map((x) => ({ ...x }));
  const bekannt = new Set(out.map(noteSchluessel));
  for (const n of importierteListe || []) {
    const k = noteSchluessel(n);
    if (bekannt.has(k)) continue;
    bekannt.add(k);
    out.push({ ...n });
  }
  return out;
}

function zusatzFusionieren(bestehend, importiert) {
  const a = bestehend && typeof bestehend === "object" ? bestehend : null;
  const b = importiert && typeof importiert === "object" ? importiert : null;
  if (!a && !b) return null;
  const out = {};
  for (const feld of ["kontakte", "hinweise", "bemerkungen"]) {
    const l = listeFusionieren(a && a[feld], b && b[feld]);
    if (l.length) out[feld] = l;
  }
  // `eigentum` : intouchable quand la main l'a posé. Sinon, chaque champ DÉJÀ
  // rempli reste — l'import comble les trous, il ne contredit personne.
  if (a && a.eigentum && vonHand(a.eigentum)) out.eigentum = { ...a.eigentum };
  else if ((a && a.eigentum) || (b && b.eigentum)) out.eigentum = { ...((b && b.eigentum) || {}), ...((a && a.eigentum) || {}) };
  // `einweisung` : l'import n'en produit JAMAIS (voir l'en-tête du fichier) ;
  // celle de la maison passe telle quelle.
  if (a && a.einweisung) out.einweisung = { ...a.einweisung };
  else if (b && b.einweisung) out.einweisung = { ...b.einweisung };
  // « betra » (Wortlaut 247) : sans lui, un réimport effaçait la Betra saisie
  // à la main au Schicht-Detail — la fusion ne garde que ce qu'elle nomme.
  for (const feld of ["artDerArbeit", "betra", "sipla", "unterlagen"]) {
    const v = (a && a[feld]) || (b && b[feld]) || "";
    if (v) out[feld] = v;
  }
  // JOSAN-V2-R12 — LE VOLET DOCUMENTAIRE DU JOUR PARTAIT AU REIMPORT.
  // Cette fusion ne garde que ce qu'elle NOMME, et `z.lnw` — pose par l'ecran
  // et conserve par `zusatzNormalisieren` (woche.js, clause 231) — n'y etait
  // pas : un second import de la meme semaine effacait le Leistungsnachweis du
  // jour sans un mot. C'est exactement la perte silencieuse contre laquelle le
  // commentaire de `zusatzNormalisieren` met en garde. L'import n'en produit
  // JAMAIS, comme `einweisung` : celui de la maison passe tel quel.
  if (a && a.lnw) out.lnw = a.lnw;
  else if (b && b.lnw) out.lnw = b.lnw;
  return zusatzNormalisieren(out);
}

/** La clé d'un Kasten : ses sept titres. Deux lectures du même onglet rendent
 *  la même clé, ce qui rend le réimport IDEMPOTENT ; deux chantiers du même
 *  nom dans la même semaine restent deux Kästen, consommés dans l'ordre. */
const kastenSchluessel = (b) => ((b && b.titles) || []).map((t) => clean(t)).join("\u0001");

function blockFusionieren(ziel, quelle) {
  for (let d = 0; d < 7; d++) {
    if (!clean(ziel.titles[d]) && clean((quelle.titles || [])[d])) ziel.titles[d] = quelle.titles[d];
    const a = ziel.days[d], b = (quelle.days || [])[d];
    if (!a || !b) continue;
    // Un champ de base DÉJÀ rempli ne bouge pas (voir l'en-tête de la section).
    // Wortlaut 440 : SAP, Share-ID et numéro de projet (Wortlaut 377) sont
    // des champs de base du jour ; absents de cette liste, un réimport sur
    // une semaine qui ne les portait pas les perdait en silence.
    for (const f of ["uhrzeit", "kunde", "anr", "ln", "lo", "re", "tp", "ap", "pnr", "shareId", "sap"])
      if (!clean(a[f]) && clean(b[f])) a[f] = b[f];
    const z = zusatzFusionieren(a.z, b.z);
    if (z) a.z = z; else delete a.z;
  }
  // Le personnel : une ligne se reconnaît à la suite de ses fonctions et de ses
  // noms sur les sept jours. Une ligne déjà là n'est pas redoublée.
  // 08.10.2026 · Wortlaut 440 : LA FONCTION SE COMPARE PAR SON CODE. Mesuré
  // en rejouant l'écran sur la semaine écrite à 23 h 28 : la maison y garde
  // « 150 SA » (`unpackWeek` normalise), le classeur rend « SA » ; les deux
  // signatures différaient, et CHAQUE ligne de personnel revenait en double
  // (KW 41 : 145 personnes devenaient 279). « SA » et « 150 SA » sont la même
  // fonction ; une fonction sans code se compare sur son texte.
  const fnSchluessel = (f) => funktionsCode(f) || clean(f);
  const signatur = (p) => ((p && p.perDay) || []).map((x) =>
    `${fnSchluessel(x && x.funktion)}|${clean(x && x.gemeldet)}|${clean(x && x.abgerechnet)}`).join("\u0001");
  // 13.11.2026 · A3-lib-01 : la signature des SEPT jours ne suffit pas.
  // L'import remplit les lignes jour par jour : un jour qui change d'une ligne
  // (une personne ajoutée en tête du mardi) décalait toutes les lignes
  // suivantes, qui revenaient EN ENTIER — personnes et heures payées doublées,
  // correction humaine défaite. On fusionne donc JOUR PAR JOUR :
  //  ① une personne déjà posée ce jour-là (même nom) n'est pas reposée ;
  //  ② une place que la maison tient déjà pour la même fonction ce jour-là
  //     (un nom changé à la main) est gardée : le réimport ne la défait pas ;
  //  ③ seul ce qui reste en plus entre, dans une ligne libre ce jour-là.
  // Une ligne identique sur sept jours retombe dans ① chaque jour : rien ne change.
  const leer = (x) => !clean(x && x.funktion) && !clean(x && x.gemeldet) && !clean(x && x.abgerechnet);
  const namen = (x) => [clean(x && x.gemeldet).toLowerCase(), clean(x && x.abgerechnet).toLowerCase()].filter(Boolean);
  const kopie = (x) => JSON.parse(JSON.stringify(x));
  const bekannt = new Set((ziel.pers || []).map(signatur));
  const quellPers = (quelle.pers || []).filter((p) => !bekannt.has(signatur(p)));
  for (let d = 0; d < 7; d++) {
    // Le relevé de la maison ce jour-là, pris AVANT tout ajout.
    const haus = (ziel.pers || []).map((q) => q.perDay && q.perDay[d]).filter((y) => !leer(y));
    const rest = [];
    for (const p of quellPers) {
      const x = (p.perDay || [])[d];
      if (leer(x)) continue;
      const nx = namen(x);
      const i = nx.length ? haus.findIndex((y) => namen(y).some((n) => nx.includes(n))) : -1;
      if (i >= 0) { haus.splice(i, 1); continue; }                                                // ①
      rest.push({ p, x });
    }
    for (const { x } of rest) {
      const fk = fnSchluessel(x.funktion);
      // ② ne vaut que pour une fonction NOMMÉE : une personne sans fonction
      // n'est pas absorbée par n'importe quelle place sans fonction (relecture s-lib37 ①).
      const i = fk ? haus.findIndex((y) => fnSchluessel(y.funktion) === fk) : -1;
      if (i >= 0) { haus.splice(i, 1); continue; }                                                // ②
      let zeile = (ziel.pers || []).find((q) => leer(q.perDay && q.perDay[d]));                   // ③
      if (!zeile) {
        // Une ligne n'a que `perDay` (unpackWeek) : on ne copie que la forme (relecture s-lib37 ③).
        zeile = { perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
        ziel.pers.push(zeile);
      }
      zeile.perDay[d] = kopie(x);
    }
  }
  // 30.09.2026 · Wortlaut 254 — la marque « Eigentum der Maßnahme » du Kasten
  // suit la règle des champs de base : une marque DÉJÀ posée ne bouge pas, une
  // case vide prend celle de l'import. La Dispo ne la pose jamais elle-même ;
  // ce chemin existe pour qu'une fusion ne l'efface pas le jour où elle le fera.
  // Wortlaut 374/375 : la ligne et la Spur suivent la règle des champs de
  // base : déjà posées, elles ne bougent pas ; absentes, l'import les donne.
  if (!clean(ziel.zeile) && clean(quelle && quelle.zeile)) ziel.zeile = quelle.zeile;
  // Wortlaut 440 : la Rechnungs-Nr. du Kasten suit la même règle.
  if (!clean(ziel.rechnr) && clean(quelle && quelle.rechnr)) ziel.rechnr = quelle.rechnr;
  if (!clean(ziel.spur) && clean(quelle && quelle.spur)) ziel.spur = quelle.spur;
  if (!Array.isArray(ziel.soll) && Array.isArray(quelle && quelle.soll)) ziel.soll = JSON.parse(JSON.stringify(quelle.soll));
  if (!kastenEigentumNormalisieren(ziel.eigentum)) {
    const eig = kastenEigentumNormalisieren(quelle && quelle.eigentum);
    if (eig) ziel.eigentum = eig; else delete ziel.eigentum;
  }
  const matSchluessel = (m) => `${m && m.tag}|${clean(m && m.name)}|${clean(m && m.menge)}|${clean(m && m.einheit)}`;
  const matBekannt = new Set((ziel.mat || []).map(matSchluessel));
  for (const m of quelle.mat || []) {
    const s = matSchluessel(m);
    if (matBekannt.has(s)) continue;
    matBekannt.add(s);
    ziel.mat.push({ ...m });
  }
}

/**
 *  Une semaine de la maison fusionnée avec une semaine importée. Fonction
 *  PURE : elle rend une semaine NEUVE, aucune des deux entrées n'est touchée.
 */
export function dispoZusammenfuehren(bestehend, importiert) {
  const alt = bestehend && typeof bestehend === "object" ? bestehend : null;
  const neu = importiert && typeof importiert === "object" ? importiert : null;
  if (!neu) return alt ? JSON.parse(JSON.stringify(alt)) : null;
  if (!alt) return JSON.parse(JSON.stringify(neu));
  const out = JSON.parse(JSON.stringify(alt));
  out.blocks = Array.isArray(out.blocks) ? out.blocks : [];
  const nachSchluessel = new Map();
  out.blocks.forEach((b, i) => {
    const k = kastenSchluessel(b);
    if (!nachSchluessel.has(k)) nachSchluessel.set(k, []);
    nachSchluessel.get(k).push(i);
  });
  for (const nb of neu.blocks || []) {
    const frei = nachSchluessel.get(kastenSchluessel(nb));
    if (frei && frei.length) { blockFusionieren(out.blocks[frei.shift()], nb); continue; }
    out.blocks.push(JSON.parse(JSON.stringify(nb)));
  }
  return out;
}
