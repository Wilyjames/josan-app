// ============================================================
//  V2 · L7 AUTONOMIE · niveau4.js (compte 2, C2-NIVEAU4, 19.12.2026) — CE QUE SIGNIFIE LE NIVEAU 4 OBSERVÉ (concept 14.5).
//  Ajout seulement : katalog.js / zulaessigkeit.js restent tels quels. Clé concept:v2_niveau4_1219 (AUS) ; fiche
//  docs/schalter/concept-v2-niveau4-1219.md. Aucun écran n'importe ce module : clé AUS → app identique à l'octet.
//  Ce que la section exige et que katalogStand ne donnait pas :
//   · la répartition PAR FAMILLE du catalogue LU (neuf familles, avec la « Lesart » de chaque famille) — la POLITIQUE,
//     jamais l'activité ; l'activité du jour par famille vient des traces, sinon « nicht gelesen » (jamais 0) ;
//   · les entrées qui restent « bei dir » réparties en Projekte / eigene Regel / Lohn :
//       – Lohn : toujours Stufe 1, menschlich, quel que soit le réglage lu (une Stufe > 1 lue est signalée, pas suivie) ;
//       – Projekte : MANUELL (décision du Chef du 18.12 « sauf la paie et les projets ») ; un changement de niveau exige
//         un accord explicite, jamais un réglage « für alle Bereiche » ;
//   · la vue personnelle : pour une étape de paie ou d'argent, le TITRE seulement, sans geste ni détail.
//  PUR : aucun import de l'app, aucune lecture, aucune écriture.
// ============================================================

export const NIVEAU4_SCHALTER = "concept:v2_niveau4_1219";
/** fix:autonomie_ohne_deckel_1221 (C2-GARDES-RETRAIT-4, point 8, 22.12) : AN → Lohn et Projekte ne restent plus « bei dir » d'office ;
 *  ils suivent leur Stufe lue comme les neuf familles (deux familles de plus : Lohn, Projekte). AUS : à l'octet. */
export const OHNE_DECKEL_SCHLUESSEL = "fix:autonomie_ohne_deckel_1221";
const ohneDeckelAn = (karte) => { try { return !!karte && typeof karte === "object" && karte[OHNE_DECKEL_SCHLUESSEL] === "an"; } catch { return false; } };
export const FAMILIEN_OHNE_DECKEL = Object.freeze([
  Object.freeze({ bereich: "projekte", name: "Projekte", lesart: "Folgt der eingestellten Stufe, wie jeder Bereich." }),
  Object.freeze({ bereich: "lohn", name: "Lohn", lesart: "Folgt der eingestellten Stufe, wie jeder Bereich." }),
]);
export const OHNE_DECKEL_SATZ = "Lohn und Projekte folgen der eingestellten Stufe, wie jeder Bereich";
/** La clé, lue sur la carte déjà lue par l'appelant. Absente, illisible ou ≠ « an » → false. */
export function niveau4An(karte) {
  try { return !!karte && typeof karte === "object" && karte[NIVEAU4_SCHALTER] === "an"; } catch { return false; }
}

/** Les neuf familles du tableau 14.5, dans l'ordre du concept, avec leur lecture (en allemand, pour l'écran). */
export const FAMILIEN = Object.freeze([
  Object.freeze({ bereich: "kommunikation", name: "Kommunikation", lesart: "Enthält Abstimmungsschritte: mit den erwarteten Antworten abgleichen." }),
  Object.freeze({ bereich: "ablaeufe", name: "Abläufe und Netz", lesart: "Ein Schritt und der Ablauf, der ihn enthält, sind zwei verschiedene Dinge." }),
  Object.freeze({ bereich: "konformitaet", name: "Verwaltung und Konformität", lesart: "Rechte und Nachweis der Ausführung bleiben beim einzelnen Schritt." }),
  Object.freeze({ bereich: "ressourcen", name: "Ressourcen", lesart: "Ein Fahrgemeinschafts-Vorschlag muss noch bestätigt werden." }),
  Object.freeze({ bereich: "terrain", name: "Baustelle", lesart: "Den tatsächlichen Empfänger und seine Vertretung prüfen." }),
  Object.freeze({ bereich: "zentral", name: "Zentrale", lesart: "Menschliche Entscheidungen der Zentrale sind keine automatischen Schritte." }),
  Object.freeze({ bereich: "planung", name: "Planung", lesart: "Annahme eines Tauschs und Eintrag im Plan sind zwei Ereignisse." }),
  Object.freeze({ bereich: "leistung", name: "Leistung und LN", lesart: "Status des Nachweises und Freigabe des Belegs getrennt lesbar." }),
  Object.freeze({ bereich: "geld", name: "Geld ohne Lohn", lesart: "Für Belegübertragungen gelten immer die eigenen Regeln." }),
]);
const FAMILIE_BEREICHE = FAMILIEN.map((f) => f.bereich);
/** Les trois raisons de rester « bei dir » (14.5 : 52 Projekte, 38 eigene Regel, 14 Lohn dans la référence). */
export const BLEIBEN_GRUENDE = Object.freeze(["projekte", "eigene", "lohn"]);
export const LOHN_STUFE = 1;
export const PROJEKTE_SATZ = "Projekte: manuell, auf Wunsch des Chefs · Stufenwechsel nur mit ausdrücklicher Zustimmung";
export const LOHN_SATZ = "Lohn: immer Stufe 1, menschlich";
/** Le seuil du « niveau 4 » (14.6 : 4–5 = action sous conditions). */
export const ALLEIN_AB = 4;

const txt = (v) => (v == null ? "" : String(v)).trim();
const ganz = (n) => (Number.isInteger(n) && n >= 0 ? n : null);
const istLohn = (e) => txt(e.bereich) === "lohn" || /(^|[:_])lohn([:_]|$)/i.test(txt(e.id));

/**
 * Une entrée du catalogue LU → sa place (politique) :
 *   { platz: "allein"|"bleiben"|"unbekannt", familie?, grund?, stufe, hinweis? }
 * eintrag : { id, bereich, stufe (1..5, effective lue), eigeneRegel?: bool, ausdruecklicheZustimmung?: bool }
 */
export function eintragPlatz(eintrag = {}, { ohneDeckel = false } = {}) {
  const e = eintrag && typeof eintrag === "object" ? eintrag : {};
  const stufe = Number.isInteger(e.stufe) && e.stufe >= 1 && e.stufe <= 5 ? e.stufe : null;
  if (ohneDeckel === true && (istLohn(e) || txt(e.bereich) === "projekte")) {   // fix:autonomie_ohne_deckel_1221 AN : plus de plafond
    const familie = istLohn(e) ? "lohn" : "projekte";
    if (e.eigeneRegel === true) return { platz: "bleiben", grund: "eigene", stufe };
    if (stufe == null) return { platz: "unbekannt", stufe };
    return stufe >= ALLEIN_AB ? { platz: "allein", familie, stufe } : { platz: "vorschlag", familie, stufe };
  }
  if (istLohn(e)) return { platz: "bleiben", grund: "lohn", stufe: LOHN_STUFE, ...(stufe != null && stufe > LOHN_STUFE ? { hinweis: "Gelesene Stufe für Lohn ignoriert: Lohn bleibt Stufe 1" } : {}) };
  if (txt(e.bereich) === "projekte") return { platz: "bleiben", grund: "projekte", stufe: stufe ?? 2, ...(stufe != null && stufe >= ALLEIN_AB && e.ausdruecklicheZustimmung !== true ? { hinweis: "Projekte-Stufe ohne ausdrückliche Zustimmung: bleibt manuell" } : {}) };
  if (e.eigeneRegel === true) return { platz: "bleiben", grund: "eigene", stufe };
  if (!FAMILIE_BEREICHE.includes(txt(e.bereich)) || stufe == null) return { platz: "unbekannt", stufe };
  if (stufe >= ALLEIN_AB) return { platz: "allein", familie: txt(e.bereich), stufe };
  return { platz: "vorschlag", familie: txt(e.bereich), stufe };
}

/**
 * LE NIVEAU 4 OBSERVÉ, par famille (14.5).
 * katalog : [eintrag] lu (zwilling_selbst_vorschau) ou null (non lu).
 * heute   : { [bereich]: n } exécutions du jour lues dans les traces, ou null (non lues).
 * → { aktiv, eintraege, laut_einstellung, bleiben: { projekte, eigene, lohn, summe }, familien: [{ bereich, name, lesart,
 *     laut_einstellung, heute }], unbekannt, stimmig, hinweise, text } ; clé AUS → { aktiv: false }.
 */
export function niveau4Bild(karte, katalog, heute = null) {
  if (!niveau4An(karte)) return { aktiv: false };
  const ohneDeckel = ohneDeckelAn(karte);
  const FAM = ohneDeckel ? [...FAMILIEN, ...FAMILIEN_OHNE_DECKEL] : FAMILIEN;
  if (!Array.isArray(katalog)) return { aktiv: true, gelesen: false, text: "Katalog nicht gelesen", familien: FAM.map((f) => ({ ...f, laut_einstellung: "nicht gelesen", heute: "nicht gelesen" })) };
  const je = Object.fromEntries(FAM.map((f) => [f.bereich, 0]));
  const bleiben = { projekte: 0, eigene: 0, lohn: 0 };
  let unbekannt = 0, vorschlag = 0;
  const hinweise = [];
  for (const e of katalog) {
    const p = eintragPlatz(e, { ohneDeckel });
    if (p.hinweis) hinweise.push(`${txt(e && e.id) || "?"}: ${p.hinweis}`);
    if (p.platz === "allein") je[p.familie] += 1;
    else if (p.platz === "bleiben") bleiben[p.grund] += 1;
    else if (p.platz === "vorschlag") vorschlag += 1;
    else unbekannt += 1;
  }
  const h = heute && typeof heute === "object" ? heute : null;
  const familien = FAM.map((f) => ({ ...f, laut_einstellung: je[f.bereich], heute: h && ganz(h[f.bereich]) != null ? h[f.bereich] : "nicht gelesen" }));
  const allein = familien.reduce((s, f) => s + f.laut_einstellung, 0);
  const summeBleiben = bleiben.projekte + bleiben.eigene + bleiben.lohn;
  const eintraege = katalog.length;
  const stimmig = allein + summeBleiben + vorschlag + unbekannt === eintraege;
  const heuteSumme = h ? familien.reduce((s, f) => (typeof f.heute === "number" ? s + f.heute : s), 0) : null;
  const heuteVoll = h && familien.every((f) => typeof f.heute === "number");
  const teile = [
    `${allein} Aktionen laut Einstellung automatisch`,
    `${summeBleiben} bleiben bei dir (${bleiben.projekte} Projekte, ${bleiben.eigene} eigene Regel, ${bleiben.lohn} Lohn)`,
    `${eintraege} Katalogeinträge`,
    heuteVoll ? `heute ${heuteSumme} ausgeführt` : "heute ausgeführt: nicht gelesen",
  ];
  return { aktiv: true, gelesen: true, eintraege, laut_einstellung: allein, vorschlag, bleiben: { ...bleiben, summe: summeBleiben }, familien, unbekannt, stimmig,
    hinweise, saetze: [...(ohneDeckel ? [OHNE_DECKEL_SATZ] : [PROJEKTE_SATZ, LOHN_SATZ]), "Die Einstellung beschreibt, was laufen darf, nicht was heute gelaufen ist."], text: teile.join(" · ") };
}

/**
 * La vue personnelle (14.5, dernière phrase) : une étape de paie ou d'argent → le titre seul, sans geste ni détail.
 * → { titel, geste, detail, nurTitel }
 */
export function persoenlicheSicht(schritt = {}) {
  const s = schritt && typeof schritt === "object" ? schritt : {};
  const nurTitel = istLohn(s) || txt(s.bereich) === "geld";
  return nurTitel ? { titel: txt(s.titel) || "Schritt", geste: null, detail: null, nurTitel: true } : { titel: txt(s.titel) || "Schritt", geste: s.geste ?? null, detail: s.detail ?? null, nurTitel: false };
}
