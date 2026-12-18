// ============================================================
//  V2 · ÉCRANS · tranche172.js — LA PREMIÈRE TRANCHE (concept 17.2) : « Zwei Baustellen, ein Mitarbeiter ».
//  PUR : aucun React, aucune lecture, aucune écriture, aucune horloge. Le calcul est celui du moteur V2 en prod
//  (src/modules/v2/personal : koennenTeilen, mitVerstaerkung, personalPruefen) ; cette page ne refait rien.
//
//  État de référence (concept 17.3, phase « Référence » : données fictives stables, scénario daté) — tout est INVENTÉ :
//   Baustelle A : Team R + SI ; Baustelle B : Team R + SA ; même nuit, lundi 14.12.2026, 22–6 Uhr ; les deux fermes.
//   R-A seulement sur A, R-B seulement sur B ; Mitarbeiter X : SI et SA. Verstärkung Y (fictive) : SI seulement.
//   Fahrzeuge et Betten : « nicht gelesen » → jamais « bereit » (« nur Personal geprüft », concept 17.2 fin).
//  Les cinq étapes et les quatre contre-épreuves (17.2 points 1 à 7) :
//   normal · tausch (ordre des sites inversé) · sonntag (dimanche 13.12. au soir) · quelle (Abwesenheiten non lue).
//  L'id du verdict est celui du moteur (kern/verdikt.js stabileId) : le MÊME dans Lage, Wochenplan et Dossier.
//  Rien n'est écrit : `kopie: true`, `schreibt: false` ; aucun message, aucune affectation réelle (17.2 point 7).
// ============================================================
import { koennenTeilen, mitVerstaerkung } from "../personal/fragen.js";
import { schichtSegment, stundenText as std } from "../kern/index.js";

export const SZENARIEN = Object.freeze([
  { key: "normal", text: "Wie oben" },
  { key: "tausch", text: "Baustellen tauschen" },
  { key: "sonntag", text: "Sonntagabend" },
  { key: "quelle", text: "Eine Pflichtquelle fehlt" },
]);
export const FRAGE = "Können A und B sich Mitarbeiter X teilen?";
export const KOPIE_SATZ = "Kopie · nichts wird gespeichert, niemand wird benachrichtigt · alle Daten erfunden";

const IMMER = Object.freeze([{ von: -1e9, bis: 1e9 }]);
const TAG = { normal: "2026-12-14", tausch: "2026-12-14", sonntag: "2026-12-13", quelle: "2026-12-14" };
const TAG_TEXT = { "2026-12-14": "Mo 14.12., 22–6 Uhr", "2026-12-13": "So 13.12., 22–6 Uhr" };
const PFLICHT = Object.freeze(["Wochenplan", "Qualifikationen", "Abwesenheiten"]);

const segment = (iso) => { const s = schichtSegment(iso, "22:00", "06:00"); return { von: s.von, bis: s.bis }; };
const person = (id, funktionen, anzeige, extra = {}) => ({
  typ: "person", id, verfuegbar: [],
  eigenschaften: { funktionen: Object.fromEntries(funktionen.map((f) => [f, { gueltig: IMMER }])), sperren: [], nein: [], unsicher: [], anzeige, ...extra },
});
const bedarf = (id, posten, seg) => ({ engagementId: id, baustelle: id, segment: seg, geschuetzt: true, posten: posten.map((funktion) => ({ funktion, anzahl: 1, pflicht: true })) });

/** L'entrée du moteur pour un scénario (une copie neuve à chaque appel). */
export function eingabe(szenario = "normal") {
  const sz = TAG[szenario] ? szenario : "normal";
  const seg = segment(TAG[sz]);
  const a = bedarf("A", ["R", "SI"], seg), b = bedarf("B", ["R", "SA"], seg);
  return {
    bedarfe: sz === "tausch" ? [b, a] : [a, b],
    ressourcen: [person("R-A", ["R"], "R-A", { baustellen: ["A"] }), person("R-B", ["R"], "R-B", { baustellen: ["B"] }), person("X", ["SI", "SA"], "Mitarbeiter X")],
    zuteilungen: [],
    quellen: { Wochenplan: "gelesen", Qualifikationen: "gelesen", Abwesenheiten: sz === "quelle" ? "nicht gelesen" : "gelesen", Fahrzeuge: "nicht gelesen", Betten: "nicht gelesen" },
    pflichtQuellen: [...PFLICHT],
  };
}

export const VERSTAERKUNG = Object.freeze({ id: "Y", eigenschaften: { funktionen: { SI: { gueltig: IMMER } }, anzeige: "Verstärkung Y" } });

const kurzId = (id) => `v2·${String(id || "").replace(/^v2-/, "").slice(0, 4)}`;
const teamText = (b) => `Team ${b.posten.map((p) => p.funktion).join(" + ")}`;
const stdMoeglich = (s) => std(s.minutenGefordert - s.minutenBetroffen);

/** Un verdict du moteur, prêt pour l'écran : { id, kurz, zustand, baustelle, gruende[], fehlend, quellen }. */
function anzeige(v) {
  return {
    id: v.id, kurz: kurzId(v.id), zustand: v.zustand, baustelle: v.baustelle || v.engagementId,
    gruende: v.gruende.map((g) => g.text), fehlend: v.fehlend.map((f) => `${f.anzahl} × ${f.funktion}`), quellen: { ...v.quellen },
  };
}

/**
 * Le dossier entier pour un scénario, avec ou sans le renfort fictif Y.
 * → { frage, tag, bedarf[], kandidaten[], vergleich[], antwort, satz, verdikte{A,B}, vorherNachher[], quelleFehlt, kopie, schreibt }
 */
export function dossier172({ szenario = "normal", mitY = false } = {}) {
  const sz = TAG[szenario] ? szenario : "normal";
  const e = eingabe(sz);
  const ids = e.bedarfe.map((b) => b.engagementId);
  const teilen = koennenTeilen(e, { ressourceId: "X", engagementIds: ids });
  const verst = mitVerstaerkung(e, VERSTAERKUNG);
  const ergebnis = mitY ? verst.mit : teilen.gemeinsam;
  const wer = (id) => { const z = ergebnis.zuteilungen.find((x) => x.engagementId === id && (x.ressourceId === "X" || x.ressourceId === "Y")); return z ? z.ressourceId : null; };
  const verdikte = {};
  for (const v of ergebnis.verdikte) verdikte[v.engagementId] = anzeige(v);
  const quelleFehlt = e.quellen.Abwesenheiten !== "gelesen";
  const funktionVon = (id) => e.bedarfe.find((b) => b.engagementId === id).posten.find((p) => p.funktion !== "R").funktion;
  return {
    frage: FRAGE, szenario: sz, tag: TAG_TEXT[TAG[sz]],
    bedarf: e.bedarfe.map((b) => ({
      id: b.engagementId, funktion: funktionVon(b.engagementId), team: teamText(b), fest: !!b.geschuetzt,
      // la case du plan, telle que la solution commune la remplit (sur la copie) : « SI · X », « SA · offen »
      posten: b.posten.map((p) => { const z = ergebnis.zuteilungen.find((x) => x.engagementId === b.engagementId && x.rolle === p.funktion); return { funktion: p.funktion, wer: z ? z.ressourceId : null }; }),
    })),
    kandidaten: [{ id: "X", text: "Mitarbeiter X", was: "SI und SA · frei", fiktiv: false }, ...(mitY ? [{ id: "Y", text: "Verstärkung Y", was: "nur SI · nur auf der Kopie", fiktiv: true }] : [])],
    vergleich: ids.map((id) => {
      const l = teilen.lokal.find((x) => x.engagementId === id);
      const w = wer(id);
      return { id, funktion: funktionVon(id), einzeln: l && l.brauchtIhn ? "machbar mit X" : "nicht besetzbar", zusammen: w || null };
    }),
    antwort: mitY ? (verst.weiterOffen.length ? "nein" : "unter_vorbehalt") : teilen.antwort,
    satz: mitY ? verst.text : teilen.text,
    verdikte,
    vorherNachher: [
      { was: "Posten besetzt", ohne: `${verst.ohne.summe.postenBesetzt} von ${verst.ohne.summe.postenGesamt}`, mit: `${verst.mit.summe.postenBesetzt} von ${verst.mit.summe.postenGesamt}` },
      { was: "Teams vollständig", ohne: `${verst.ohne.summe.teamsVollstaendig} von ${verst.ohne.summe.teamsGesamt}`, mit: `${verst.mit.summe.teamsVollstaendig} von ${verst.mit.summe.teamsGesamt}` },
      { was: "Std. Dienst möglich", ohne: stdMoeglich(verst.ohne.summe), mit: stdMoeglich(verst.mit.summe) },
      { was: "Kosten der Verstärkung", ohne: "—", mit: null },   // aucun prix de renfort dans l'app : « nicht gemessen »
    ],
    quelleFehlt,
    kopie: true, schreibt: false,
  };
}

/** Les verdicts de référence (scénario « normal », sans Y) : ceux que la Lage et le Wochenplan montrent. */
export function referenzVerdikte() {
  const d = dossier172();
  return d.bedarf.map((b) => ({ ...d.verdikte[b.id], tag: d.tag, team: b.team }));
}

/** « 1 zu bestätigen · 1 nicht möglich » — dans l'ordre bereit, zu bestätigen, nicht möglich ; un état absent n'est pas dit. */
export function verdikteZaehlen(liste = []) {
  const n = { bereit: 0, zu_bestaetigen: 0, nicht_moeglich: 0 };
  for (const v of liste) if (v && v.zustand in n) n[v.zustand] += 1;
  return [["bereit", "bereit"], ["zu_bestaetigen", "zu bestätigen"], ["nicht_moeglich", "nicht möglich"]].filter(([k]) => n[k]).map(([k, t]) => `${n[k]} ${t}`).join(" · ");
}
