// ============================================================
//  PLANSPIEL 1222 · MOTOR — les neuf moteurs du concept (M.1–M.9), chacun avec un nom simple, son état LU et le bouton vers
//  l'endroit de la ville où il travaille déjà (rien n'est recalculé ni recopié ici). PUR.
//  État : « läuft » (il travaille tout seul, avec un nombre lu), « bereit » (il calcule quand on le demande), « aus » (sa clé est
//  éteinte), « gesperrt » (réservé à un autre profil), « ungelesen » (la carte des clés n'est pas lue).
// ============================================================
import { obj, mehrzahl } from "./_form.js";

/** `ziel` : { geh } un lieu de la ville, { frage } une question de la barre, { teil } une partie de ce lieu-ci, { schirm } un écran de l'app. */
export const MOTOREN = Object.freeze([
  { id: "ziel", name: "Vom Ziel zum Plan", macht: "Du nennst das Ergebnis. Der Zwilling sucht den Weg dorthin.", schluessel: ["planspiel:konzept_inverse_1221"], ziel: { teil: '.pki [data-teil="8-1"]' }, knopf: "Ziel wählen" },
  { id: "geht", name: "Geht das überhaupt?", macht: "Prüft je Baustelle, ob Personen und Nachweise reichen.", schluessel: ["planspiel:machbarkeit_1221"], ziel: { frage: "baustellen" }, knopf: "Baustellen prüfen" },
  { id: "folgen", name: "Was folgt daraus?", macht: "Zeigt, wen ein Ereignis betrifft und was danach kommt.", schluessel: ["concept:v2_propagation_1216"], ziel: { frage: "laeuft" }, knopf: "Folgen ansehen" },
  { id: "plan", name: "Der beste Plan", macht: "Vergleicht drei Pläne für eine Krise und nennt den besten.", schluessel: ["planspiel:konzept_krise_1221"], ziel: { geh: "rk.stoerung", dann: "[data-planspiel-krise-1221]" }, knopf: "Pläne vergleichen" },
  { id: "halt", name: "Was hält die Woche aus?", macht: "Findet Stellen, die an einer einzigen Person hängen.", schluessel: ["planspiel:konzept_inverse_1221"], ziel: { teil: '.pki [data-teil="8-3"]' }, knopf: "Schwache Stellen ansehen" },
  { id: "kommt", name: "Was kommt auf uns zu?", macht: "Schaut voraus und vergleicht die Schätzung mit dem, was war.", schluessel: ["planspiel:v2_zeit_ort_1221", "concept:v2_prognose_echt_1219"], ziel: { geh: "ort.zeit" }, knopf: "Vorausschau öffnen" },
  { id: "kosten", name: "Was es kostet", macht: "Zeigt Kosten und Erlöse.", schluessel: [], nur: ["chefin", "master"], ziel: { schirm: "finanzen" }, knopf: "Kosten und Erlöse öffnen" },
  { id: "gelernt", name: "Was wir gelernt haben", macht: "Merkt sich Entscheidungen und ihre Wirkung.", schluessel: ["planspiel:konzept_lernen_1221", "planspiel:v2_gedaechtnis_ort_1221"], ziel: { geh: "org.gedaechtnis" }, knopf: "Gedächtnis öffnen" },
  { id: "selbst", name: "Was der Zwilling selbst macht", macht: "Erledigt freigegebene Schritte. Du kannst widersprechen.", schluessel: ["zwilling:autopilot_1214"], ziel: { teil: '[data-motor-teil="autopilot"]' }, knopf: "Ansehen, was er gemacht hat" },
]);
/** Ceux qui calculent sur demande : leur phrase vient de werte.js ; les autres disent un compte lu. */
const AUF_FRAGE = Object.freeze(["ziel", "geht", "plan", "halt", "kosten"]);
const WORT = Object.freeze({ laeuft: "läuft", bereit: "bereit", aus: "ausgeschaltet", gesperrt: "nur Geschäftsführung", ungelesen: "nicht gelesen" });

export function motorenModell({ karte = null, stoerungen, autonomie, autopilot, folgen = null, ansichten = null, werte = null } = {}, { profil = "" } = {}) {
  const K = obj(karte) ? karte : null, s = stoerungen && stoerungen.gelesen ? stoerungen : null;
  const eins = (n, ja, nein) => (n > 0 ? { an: true, text: ja } : { an: false, text: nein });
  const nF = folgen && Array.isArray(folgen.dossiers) && folgen.gelesen !== false && !folgen.simuliert ? folgen.dossiers.length : null, nL = s && s.laeuft && !s.nichtGelesen.some((x) => x.id === "dossiers") ? s.laeuft.length : null, nT = autopilot && autopilot.gelesen ? autopilot.taten.filter((t) => !t.nachJa).length : null, nG = autonomie && autonomie.summe ? autonomie.summe.ausgefuehrt : null;
  /** Ce que le moteur dit en ce moment ; null = rien de lu à dire. */
  const jetzt = {
    folgen: nF != null ? eins(nF, `${mehrzahl(nF, "Ereignis hat", "Ereignisse haben")} gerade Folgen.`, "Gerade hat kein Ereignis Folgen.") : nL != null ? eins(nL, `${mehrzahl(nL, "Ablauf ist", "Abläufe sind")} gerade in Bearbeitung.`, "Gerade ist kein Ablauf offen.") : null,
    kommt: s ? eins(s.voraus.length, `${mehrzahl(s.voraus.length, "Sache", "Sachen")} in Sicht.`, "Gerade ist nichts in Sicht.") : null,
    gelernt: nG == null ? null : eins(nG, `${mehrzahl(nG, "Ausführung", "Ausführungen")} in 28 Tagen gemessen.`, "In 28 Tagen noch nichts gemessen."),
    selbst: nT == null ? null : eins(nT, `${mehrzahl(nT, "Schritt", "Schritte")} in 28 Tagen selbst gemacht.`, "In 28 Tagen noch nichts selbst gemacht."),
  };
  const zeilen = MOTOREN.map((m) => {
    const zu = (m.nur && !m.nur.includes(profil)) || (m.ziel.schirm && !(Array.isArray(ansichten) ? ansichten : []).includes(m.ziel.schirm));
    const zustand = zu ? "gesperrt" : m.schluessel.length && !K ? "ungelesen" : m.schluessel.length && !m.schluessel.some((k) => K[k] === "an") ? "aus" : jetzt[m.id] && jetzt[m.id].an ? "laeuft" : "bereit";
    return { id: m.id, name: m.name, macht: m.macht, zustand, wort: WORT[zustand], gerade: !["laeuft", "bereit"].includes(zustand) ? null : jetzt[m.id] ? jetzt[m.id].text : !AUF_FRAGE.includes(m.id) ? "Noch keine Zahl: nicht gelesen." : werte ? werte[m.id] || "Noch keine Zahl: Dieser Plan lässt sich gerade nicht berechnen." : "Wird gerade gerechnet.", ziel: ["laeuft", "bereit"].includes(zustand) ? m.ziel : null, knopf: m.knopf };
  });
  const an = zeilen.filter((z) => z.ziel).length;
  return { zeilen, satz: `${an} von ${zeilen.length} Motoren kannst du hier öffnen.`, quelle: werte && werte.um ? `Gerechnet um ${werte.um} Uhr mit einer Kopie des geladenen Wochenplans. Nichts wird geändert.` : null };
}
