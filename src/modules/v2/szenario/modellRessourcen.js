// ============================================================
//  V2 · SZENARIO · modellRessourcen.js (compte 2, fenêtre C2-SOLVEUR, lot F1, 19.12.2026) — N° D'INVENTAIRE ET DURÉE DE
//  TRAJET (F4, modell/ressourcen.js) COMME DOMAINES DE gesamtPruefen.
//  Concept 5.1 (matériel par numéro de série, état, réservation, retour + contrôle + transport avant réemploi), 7.3 (trajet,
//  source de la durée), 8.4 (préparation + trajet avant la prise de poste) ; LISTE-RESTE §F.
//  Clé concept:v2_modell_1218 (lue par l'appelant, jamais ici) : gesamtPruefen n'appelle ce fichier que si `welt.modell` est
//  un objet (anschluss/echt.js ne le pose que clé AN). Clé AUS → aucun appel → sortie identique.
//  Un domaine n'apparaît QUE pour un engagement qui le demande :
//   · `inventar` : engagement avec `inventar: [{ artikel, anzahl }]` ; unités lues dans `welt.modell.inventar`
//     (null/absent → « Inventar nicht gelesen », zu bestätigen). Les unités choisies sont réservées dans l'ordre (engagements
//     protégés d'abord, puis par début) : deux engagements simultanés ne prennent jamais la même unité.
//   · `anfahrt` : `welt.modell.anfahrten: [{ engagementId, wer, von (lieu), frei (minute) }]`, durées dans
//     `welt.modell.fahrzeiten` (mesurée > Planwert, la plus récente) ; lieu du chantier = `e.ort`, sinon `e.baustelle`.
//     Absence de durée → « Fahrzeit nicht gemessen », zu bestätigen ; trop tard → nicht möglich.
//  `wer` est un identifiant interne, jamais un nom. Lohn/Projekte : rien lu.
//  PUR : modell seulement.
// ============================================================
import { inventarPruefen, fahrzeitLesen, rechtzeitig } from "../modell/ressourcen.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const RANG = { bereit: 0, zu_bestaetigen: 1, nicht_moeglich: 2 };
const schlechter = (a, b) => (RANG[b] > RANG[a] ? b : a);
const kopie = (x) => JSON.parse(JSON.stringify(x));

/** Le domaine « inventar » : Map engagementId → { engagementId, domaene, zustand, gruende, fehlend, gewaehlt, vorbehalt }. */
export function inventarDomaene(engagements, modell) {
  const out = new Map();
  const fragen = liste(engagements).filter((e) => liste(e.inventar).length)
    .sort((a, b) => (b.geschuetzt ? 1 : 0) - (a.geschuetzt ? 1 : 0) || a.segment.von - b.segment.von || (txt(a.engagementId) < txt(b.engagementId) ? -1 : 1));
  if (!fragen.length) return out;
  const gelesen = Array.isArray(modell && modell.inventar);
  const einheiten = gelesen ? kopie(modell.inventar) : null;
  for (const e of fragen) {
    let zustand = "bereit";
    const gruende = [], fehlend = [], gewaehlt = [], vorbehalt = [];
    for (const a of liste(e.inventar)) {
      const r = inventarPruefen(einheiten, { engagementId: e.engagementId, artikel: a.artikel, anzahl: a.anzahl, segment: e.segment, ort: txt(e.ort) || txt(e.baustelle) });
      zustand = schlechter(zustand, r.zustand);
      for (const t of r.gruende) gruende.push({ code: gelesen ? "INVENTAR" : "INVENTAR_NICHT_GELESEN", text: t, quelle: "Inventar" });
      if (r.fehlen) fehlend.push({ artikel: txt(a.artikel), segment: { ...e.segment }, anzahl: r.fehlen });
      for (const v of r.vorbehalt) gruende.push({ code: "INVENTAR_VORBEHALT", text: `${v.inventarNr}: ${v.text}`, quelle: "Inventar" });
      gewaehlt.push(...r.gewaehlt); vorbehalt.push(...r.vorbehalt);
      if (einheiten) for (const nr of r.gewaehlt) {
        const u = einheiten.find((x) => x && txt(x.inventarNr) === nr);
        if (u) u.reserviert = [...liste(u.reserviert), { engagementId: e.engagementId, segment: { ...e.segment } }];
      }
    }
    out.set(e.engagementId, { engagementId: e.engagementId, domaene: "inventar", zustand, gruende, fehlend, gewaehlt, vorbehalt });
  }
  return out;
}

/** Le domaine « anfahrt » : Map engagementId → { engagementId, domaene, zustand, gruende, fehlend, jeWer }. */
export function anfahrtDomaene(engagements, modell) {
  const out = new Map();
  const an = liste(modell && modell.anfahrten).filter((a) => a && txt(a.engagementId));
  if (!an.length) return out;
  const vorbereitungMin = Number.isInteger(modell.vorbereitungMin) && modell.vorbereitungMin >= 0 ? modell.vorbereitungMin : 0;
  for (const e of liste(engagements)) {
    const eigene = an.filter((a) => txt(a.engagementId) === txt(e.engagementId));
    if (!eigene.length) continue;
    let zustand = "bereit";
    const gruende = [], fehlend = [], jeWer = [];
    for (const a of eigene) {
      const fz = fahrzeitLesen(a.von, txt(e.ort) || txt(e.baustelle), modell.fahrzeiten);
      const r = rechtzeitig({ frei: a.frei, beginn: e.segment.von, fahrzeit: fz, vorbereitungMin });
      const z = r.zustand === "ja" ? "bereit" : r.zustand === "nein" ? "nicht_moeglich" : "zu_bestaetigen";
      zustand = schlechter(zustand, z);
      jeWer.push({ wer: txt(a.wer), zustand: z, fahrzeit: fz.text, spaetesteAbfahrt: r.spaetesteAbfahrt });
      if (z !== "bereit") gruende.push({ code: z === "nicht_moeglich" ? "ANFAHRT_ZU_SPAET" : "ANFAHRT_UNBEKANNT", text: `${txt(a.wer) || "Anfahrt"}: ${z === "nicht_moeglich" ? r.text : fz.minuten == null ? fz.text : r.text}`, quelle: "Fahrzeiten" });
      if (z === "nicht_moeglich") fehlend.push({ anfahrt: txt(a.wer), segment: { ...e.segment }, anzahl: 1 });
    }
    out.set(e.engagementId, { engagementId: e.engagementId, domaene: "anfahrt", zustand, gruende, fehlend, jeWer });
  }
  return out;
}
