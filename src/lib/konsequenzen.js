// ============================================================
//  LE VERLAUF QUI EXPLIQUE — Konzept Optimierung 08.08 §12.3, PURE.
//
//  « Expliquer ce qui s'est passé : acteur, changement, motif,
//    CONSÉQUENCES (“6 confirmations réinitialisées, FG à revoir,
//    Kraftstoff recalculé”). »
//
//  Un journal qui dit « Uhrzeit geändert » ne sert qu'à prouver qu'on a
//  changé quelque chose. Celui qui dit ce que ça a ENTRAÎNÉ sert à
//  comprendre pourquoi six personnes n'ont plus confirmé. La différence
//  n'est pas cosmétique : c'est la seule qui permette de répondre à
//  « qu'est-ce qui s'est passé la semaine dernière ? ».
//
//  Et la règle qui protège tout le reste : UN ÉVÉNEMENT NE SE MODIFIE
//  PAS. Une correction crée un nouvel événement qui pointe l'ancien.
// ============================================================
import { clean, euro } from "../lib/format.js";
import { berlinTag, isoTageLesbar, DAYS } from "../lib/dates.js";
import { DROLE_LABEL } from "../lib/roles.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;

/**
 * §12.3 — les conséquences d'un changement, en clair. Chaque domaine dit
 * ce qui a bougé chez lui ; ce qui n'a pas bougé ne dit rien.
 *  wirkung : { bestaetigungenZurueck, fahrgemeinschaft, kraftstoffCt,
 *              unterkunft, material, lohnStunden, statistik, notifikationen,
 *              ln, betroffene: [names] }
 */
export function konsequenzen(wirkung = {}) {
  const w = wirkung || {};
  const out = [];
  const P = (bereich, text) => out.push({ bereich, text });

  if (+w.bestaetigungenZurueck > 0)
    P("bestaetigung", `${w.bestaetigungenZurueck} Bestätigung(en) zurückgesetzt`);
  if (w.fahrgemeinschaft) P("fahrgemeinschaft", "Fahrgemeinschaft muss neu geprüft werden");
  if (w.kraftstoffCt != null && +w.kraftstoffCt !== 0)
    P("kraftstoff", `Kraftstoff neu berechnet (${euro(R2(+w.kraftstoffCt / 100))})`);
  if (w.unterkunft) P("unterkunft", "Unterkunft betroffen");
  if (+w.material > 0) P("material", `${w.material} Material-Position(en) betroffen`);
  // DEFAUT S068-2 — LA GARDE ET LE TEXTE NE LISAIENT PAS LE MEME NOMBRE.
  // La condition testait la valeur EXACTE, le texte l arrondissait a deux
  // decimales : 0,004 h passait la garde et s imprimait « 0 h im Lohn », un
  // point de consequence qui annonce qu il n y a pas de consequence. Les deux
  // lisent desormais le nombre arrondi.
  if (w.lohnStunden != null && R2(+w.lohnStunden) !== 0)
    P("lohn", `${R2(w.lohnStunden) > 0 ? "+" : ""}${String(R2(w.lohnStunden)).replace(".", ",")} h im Lohn`);   // K3 (mod-lib, 11.11) : virgule allemande (« +1,5 h »)
  if (w.statistik) P("statistik", "Statistik neu gerechnet");
  if (+w.ln > 0) P("ln", `${w.ln} Leistungsnachweis(e) betroffen`);
  if (+w.notifikationen > 0) P("meldung", `${w.notifikationen} Benachrichtigung(en) verschickt`);

  const namen = (w.betroffene || []).map(clean).filter(Boolean);
  return {
    punkte: out,
    betroffene: namen,
    // la phrase que l'on lit dans le journal, à la place de « geändert »
    text: out.length ? out.map((p) => p.text).join(", ") : "keine weiteren Auswirkungen",
    // les gens d'abord : ce sont eux qui appellent le lendemain
    langtext: [namen.length ? `${namen.length} Mitarbeiter betroffen (${namen.slice(0, 5).join(", ")}${namen.length > 5 ? " …" : ""})` : "",
      out.map((p) => p.text).join(", ")].filter(Boolean).join(" — "),
  };
}

/**
 * §12.3 — UN ÉVÉNEMENT NE SE MODIFIE PAS. Corriger, c'est écrire une
 * nouvelle entrée qui dit ce qu'elle corrige et pourquoi. L'ancienne
 * reste — sinon le journal ne prouve plus rien, il raconte la dernière
 * version de l'histoire.
 */
export function korrekturEintrag({ original, akteur, grund, aenderung } = {}) {
  const o = original || {};
  if (!o.id) return { fehler: "das zu korrigierende Ereignis fehlt" };
  if (!clean(grund)) return { fehler: "Grund ist Pflicht — eine Korrektur ohne Grund erklärt nichts" };
  if (!clean(akteur)) return { fehler: "Akteur fehlt" };
  return {
    fehler: null,
    eintrag: {
      art: "korrektur",
      korrigiert: o.id,
      akteur: clean(akteur),
      grund: clean(grund),
      aenderung: aenderung || null,
      // ce que disait l'entrée d'origine, figé : on ne relit pas l'ancien
      // enregistrement pour l'afficher — il pourrait avoir changé de sens.
      vorher: { aktion: o.aktion || null, text: o.text || null, ts: o.ts || null },
    },
  };
}

/** Une entrée est-elle une correction, et de quoi ? La marque vit soit à la
 *  racine (usage direct), soit sous `details` (ce que `logEreignis` écrit). */
export function istKorrektur(e) {
  const d = (e && e.details) || {};
  const art = (e && e.art) || d.art || "";
  const korrigiert = (e && e.korrigiert) || d.korrigiert
    || ((e && e.ref && e.ref.korrigiert) || null);
  return { korrektur: art === "korrektur", korrigiert: korrigiert || null };
}

/** Une entrée corrigée reste lisible telle qu'elle a été écrite — mais
 *  elle porte le renvoi vers sa correction. */
export function mitKorrekturen(eintraege = []) {
  const korrekturen = new Map();
  for (const e of eintraege || []) {
    // `logEreignis` range ce qu'on lui donne sous `details` : la correction
    // se lit donc AUX DEUX endroits. Un lecteur qui n'en connaît qu'un ne
    // voit rien — et le journal ment par omission.
    const k = istKorrektur(e);
    if (k.korrektur && k.korrigiert) {
      if (!korrekturen.has(k.korrigiert)) korrekturen.set(k.korrigiert, []);
      korrekturen.get(k.korrigiert).push(e);
    }
  }
  return (eintraege || []).map((e) => {
    const k = e && korrekturen.get(e.id);
    return k ? { ...e, korrigiertDurch: k, ueberholt: true } : e;
  });
}

/** Le texte lisible d'une référence — `{ tag, name, schichtKey }` devient
 *  « tag: … · name: … ». La recherche libre doit pouvoir l'atteindre :
 *  c'est là que vivent les noms de chantier et les clés de Schicht. */
export function refText(ref) { return refTextRoh(ref, false); }
// P020-F7 (11.11.2026) : à l'AFFICHAGE (`bezugText`, `kurz`), une valeur UUID (« korrigiert: <36 signes> »)
// se montre courte, « #8 signes », comme pour un `ref` chaîne (n°136). `refText` lui-même garde
// l'identifiant entier : la recherche libre (`verlaufSuchen`) doit toujours l'atteindre.
const UUID_WERT = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function refTextRoh(ref, kurz) {
  if (!ref) return "";
  if (typeof ref === "string") return ref;
  return Object.entries(ref)
    .filter(([, v]) => v != null && v !== "")
    .map(([k, v]) => (kurz && typeof v === "string" && UUID_WERT.test(v) ? `${feldWort(k)}: #${v.slice(0, 8)}` : paarLesbar(k, v, ref, kurz)))
    .join(" · ");
}

// ============================================================
//  AUD-D19-G1-009 (04.11.2026) — LE VERLAUF MONTRAIT LA CELLULE MACHINE.
//  « bi: 6 · tag: 3 · datum: 2026-11-26 · weekTag: 23.11-29 » : l'index du
//  Kasten (base 0), l'index du jour, le jour ISO et le nom de champ de la
//  semaine. Ces quatre clés sont celles de la cellule du Wochenplan ; elles
//  se lisent désormais « Kasten 7 · Donnerstag · Datum 26.11.2026 · Woche
//  23.11-29… ». `tag` n'est traduit QUE s'il est un index 0–6 (une semaine
//  « 10.08-16.08.26 » rangée sous `tag` reste telle quelle, n°136). Tout
//  autre jour ISO d'une valeur passe en TT.MM.JJJJ. Les autres clés gardent
//  leur nom : la recherche libre (`verlaufSuchen`) les atteint toujours.
// ============================================================
const ZELLE_WORT = Object.freeze({ bi: "Kasten", datum: "Datum", weekTag: "Woche" });
// S2 · Texte (23.12.2026) : « empfaenger: … · ganzesTeam: false · key: … » se lisait en noms de champs. À L'AFFICHAGE seulement (`bezugText`) :
// le nom du champ en allemand lisible, oui/non en « ja / nein ». `refText`, donc la recherche libre, garde les noms d'origine.
const FELD_WORT = Object.freeze({ anr: "Auftragsnr.", pnr: "Projektnr.", lnr: "LN-Nr.", nr: "Nr.", kw: "KW", ts: "Zeitpunkt", am: "am", an: "an", ab: "ab", von: "von", bis: "bis", km: "km", ln: "LN", ln_fehlt: "LN fehlt",
  key: "Schlüssel", ref: "Bezug", maId: "Mitarbeiter-Kennung", maName: "Mitarbeiter", fname: "Datei", drole: "Profil", rolle: "Profil", typ: "Art", std: "Stunden", quelle: "Quelle", massnahme: "Maßnahme", groesse: "Größe" });
export function feldWort(k) {
  if (FELD_WORT[k]) return FELD_WORT[k];
  const w = String(k).replace(/Ids$/, "-Kennungen").replace(/Id$/, "-Kennung").replace(/Key$/, "-Schlüssel").replace(/([a-zäöüß])([A-Z])/g, "$1 $2").replace(/_+/g, " ").trim().replace(/ (Vorher|Nachher|Bis|Von|Am|An|Ab|Alt|Neu|Je|Ohne|Mit|Zu|Behalten|Fehlt)\b/g, (m) => m.toLowerCase())
    .replace(/ae/g, "ä").replace(/oe/g, "ö").replace(/(^|[^aeäqAEQ])ue(?!ll)/g, "$1ü").replace(/massnahme/gi, "maßnahme").replace(/größse|grösse/gi, "größe");
  return w.charAt(0).toUpperCase() + w.slice(1);
}
const feldWert = (s) => (s === "true" ? "ja" : s === "false" ? "nein" : isoTageLesbar(s));
function paarLesbar(k, v, alle, schoen = false) {
  if (v !== null && typeof v === "object") return `${schoen ? feldWort(k) : k}: ${JSON.stringify(v)}`;
  const s = String(v);
  // P020-F15 (11.11.2026) : la ligne « Mitteilung gesendet » (details { typ, an, prioritaet },
  // notifications/repository.js) se lisait en codes internes. Seulement sur CETTE forme
  // (`an` ET `prioritaet` présents) : ailleurs, `typ` et `an` gardent leur écriture.
  if (alle && "an" in alle && "prioritaet" in alle) {
    if (k === "typ") { const w = s.replace(/[_-]+/g, " ").trim(); return `Art: ${w.charAt(0).toUpperCase()}${w.slice(1)}`; }
    if (k === "an" && /^dispo:[a-z_]+$/.test(s)) return `an: ${DROLE_LABEL[s.slice(6)] || s.slice(6)}`;
    if (k === "prioritaet") return `Priorität: ${s.charAt(0).toUpperCase()}${s.slice(1)}`;
  }
  if (k === "bi" && /^\d+$/.test(s)) return `${ZELLE_WORT.bi} ${Number(s) + 1}`;
  if (k === "tag" && /^[0-6]$/.test(s) && alle && ("bi" in alle || "datum" in alle || "weekTag" in alle)) return DAYS[Number(s)];
  if (ZELLE_WORT[k]) return `${ZELLE_WORT[k]} ${isoTageLesbar(s)}`;
  return schoen ? `${feldWort(k)}: ${feldWert(s)}` : `${k}: ${isoTageLesbar(s)}`;
}
/** Une clé technique « art:id:…:… » (zuweisung:m04:23,
 *  material-rg-faellig:…:2026-09-24:ma:m03) : un identifiant, pas un sujet. */
// P070-09 : la clé peut porter un nom (espaces) et des segments en « | » (uk-pruefung:nom|lieu|date).
const TECHNISCHER_SCHLUESSEL = /^[a-z][a-z0-9_-]*:[^\s·][^·]*[:|][^·]+$|^[a-z]+_[a-z_]+:[^\s·]+$/i;

// ============================================================
//  14.08 · DÉFAUT n°136 — LE JOURNAL DISAIT « b5df3f5b-b1f3-4ab9… ».
//
//  Mesuré au TEST 30, après le circuit complet de Klärung. Le Verlauf portait
//  bien les trois étapes, avec acteur et transition :
//
//      💶 Lohn · lohnklaerung freigegeben · Master · geklärt → für Lohn freigegeben
//         b5df3f5b-b1f3-4ab9-8a80-6fb565d53daa
//
//  Le sujet — QUI, QUEL MOIS, QUELLE SCHICHT — était rangé dans `details`,
//  que l'afficheur ne rend pas ; `ref` ne portait que l'UUID du dossier.
//
//  TROISIÈME FOIS. C'est le n°129 (la suppression ne nommait pas son objet),
//  puis le n°134 dans sa première version (mon propre `details`), et enfin
//  celui-ci. Relevé à ce moment-là : 38 émissions dans 7 fichiers passent un
//  identifiant nu à `ref` — unterkunft (17), fahrgemeinschaft (12),
//  entscheidungen, material, verwaltung, klaerung, kraftstoff.
//
//  On corrige donc À LA LECTURE, pas aux 38 émissions. Deux raisons :
//  le journal est APPEND-ONLY — les 158 entrées déjà écrites portent cette
//  forme et aucune correction d'émetteur ne les réparera ; et une règle lue
//  en un seul endroit ne peut pas être oubliée au trente-neuvième appel.
// ============================================================
/** Les pièces d'un Bezug que seul un programmeur lit (« View: ln · Stufe: 4 · Quelle: src/… · Schlüssel: band|ln|… ») : elles restent dans `details` et dans la recherche, l'écran ne les écrit pas. */
const NUR_TECHNIK = (k, v) => ["katalog_id", "stufe", "sitzung"].includes(k) || (k === "quelle" && /^src\//.test(String(v))) || (k === "schluessel" && /\|/.test(String(v)));
/** Un identifiant technique : UUID, ou suite courte sans espace ni « : ». */
const NUR_ID = /^[0-9a-z]{6,12}$|^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Ce qu'une entrée de journal dit d'elle-même : son sujet en clair.
 *  Quand `ref` ne porte qu'un identifiant, on va chercher dans `details` ce
 *  qui se lit — et l'identifiant reste, raccourci, pour retrouver le dossier. */
export function bezugText(ereignis) {
  const e = ereignis || {};
  // AUD-D19-G1-009 : une clé technique se traite comme un identifiant — le
  // sujet se lit dans `details` quand il y est ; sans `details`, la clé reste
  // (rien n'est caché sans remplaçant).
  const technisch = typeof e.ref === "string" && TECHNISCHER_SCHLUESSEL.test(e.ref);
  if (typeof e.ref !== "string" || (!NUR_ID.test(e.ref) && !technisch)) return refTextRoh(e.ref, true);
  const d = e.details && typeof e.details === "object" && !Array.isArray(e.details)
    ? Object.entries(e.details)
        .filter(([k, v]) => v != null && v !== "" && typeof v !== "object" && k !== "wirkung")
        .filter(([k, v]) => !(e.details.regel && NUR_TECHNIK(k, v)) && !(k === "view" && e.details.regel))
        .map(([k, v]) => (k === "regel" ? `Anlass: ${feldWort(v)}` : paarLesbar(k, v, e.details, true)))
        .join(" · ")
    : "";
  if (technisch) return d || `${feldWort(e.ref.slice(0, e.ref.indexOf(":")))}: ${isoTageLesbar(e.ref.slice(e.ref.indexOf(":") + 1))}`;
  return d ? `${d} · #${e.ref.slice(0, 8)}` : e.ref;
}

/**
 * §12.3 — la recherche multi-critères. Rien d'exotique : ce sont les
 * quatre questions qu'on pose vraiment (« qui », « quoi », « quand »,
 * « à propos de qui/quoi »).
 *
 * UNE SEULE RECHERCHE. L'écran Verlauf tenait la sienne, écrite à part, et
 * les deux ne cherchaient pas la même chose : celle-ci lisait `text` et
 * `konsequenzen` — des champs que les entrées réelles ne portent pas — et
 * ignorait `rolle`, `vorher/nachher`, la référence et les détails, où se
 * trouvent justement les noms de chantier. Une recherche qui ne trouve pas
 * est pire qu'aucune : on en conclut que le fait n'existe pas.
 * `akteur` filtre par MORCEAU de nom : on tape « anna », pas l'orthographe
 * exacte de la fiche.
 */
export function verlaufSuchen(eintraege = [], { akteur, bereich, von, bis, text, betrifft } = {}) {
  const n = (s) => clean(s).toLowerCase();
  // DEFAUTS S068-1 et S068-3 — DIX CARACTERES D UN HORODATAGE UTC NE SONT PAS
  // UN JOUR. `e.ts` est un horodatage ISO en UTC : une entree de 01:30 a
  // Berlin le 05.10 s ecrit « 2026-10-04T23:30… », et le decoupage a dix
  // rendait le 04. Une recherche « du 05 au 05 » ne la trouvait donc pas, et
  // une recherche qui ne trouve pas fait conclure que le fait n existe pas.
  // Un horodatage se traduit en JOUR DE BERLIN (par Intl, jamais un decalage
  // ecrit a la main) ; un jour deja ecrit en clair se garde tel quel.
  const tag = (d) => {
    const t = String(d == null ? "" : d).trim();
    if (!t) return "";
    return t.length > 10 ? (berlinTag(t) || t.slice(0, 10)) : t.slice(0, 10);
  };
  return (eintraege || []).filter((e) => {
    if (!e) return false;
    if (akteur && !n(e.akteur).includes(n(akteur))) return false;
    if (bereich && n(e.bereich || e.domaene) !== n(bereich)) return false;
    if (von && tag(e.ts) < tag(von)) return false;
    if (bis && tag(e.ts) > tag(bis)) return false;
    if (betrifft && !(e.betroffene || []).some((x) => n(x).includes(n(betrifft)))) return false;
    if (text) {
      const heu = [e.aktion, e.akteur, e.rolle, e.text, e.grund, e.konsequenzen,
        e.vorher, e.nachher, refText(e.ref),
        e.details ? JSON.stringify(e.details) : ""].map(n).join(" ");
      if (!heu.includes(n(text))) return false;
    }
    return true;
  });
}
