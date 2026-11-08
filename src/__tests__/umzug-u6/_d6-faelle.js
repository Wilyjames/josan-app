// ============================================================
//  K1-UMZUG-D6 — die Fälle der Bank : je Domäne zwei Einträge (e1, e2) in der
//  Form, die die Schreiber des Codes tragen (Inhalt ERFUNDEN), und je Eintrag
//  eine Änderung. `id` = die eintrag_id der Entitätstabelle (kv4_teile).
// ============================================================
const W = "19.10-25.10.26";
const objekt = (e1, e2, a1, a2, i1, i2) => ({
  start: () => ({ [i1]: e1, [i2]: e2 }),
  aendere: (w, welcher, wert) => ({ ...w, [welcher === 1 ? i1 : i2]: wert }),
  neu1: a1, neu2: a2, ids: [i1, i2],
});
const liste = (e1, e2, a1, a2) => ({
  start: () => [e1, e2],
  aendere: (w, welcher, wert) => w.map((x) => (x.id === (welcher === 1 ? e1.id : e2.id) ? wert : x)),
  neu1: a1, neu2: a2, ids: [e1.id, e2.id],
});

export const FAELLE = [
  { key: "state:conf2", spiegel: "bestaetigungen", ...objekt(
    // R9 : die Änderung setzt einen Index, den der Eintrag schon trägt (ein NEUER Index nimmt den heutigen Weg, Bank R9)
    { gedeckt: { am: "2026-10-19T08:00:00.000Z", schluessel: [] }, schichten: { "b8:t1": "offen" }, ts: "2026-10-19T08:00:00.000Z" },
    { gedeckt: { am: "2026-10-19T08:01:00.000Z", schluessel: [] }, schichten: { "b8:t2": "offen" }, ts: "2026-10-19T08:01:00.000Z" },
    { gedeckt: { am: "2026-10-19T08:00:00.000Z", schluessel: [] }, schichten: { "b8:t1": "bestaetigt" }, ts: "2026-10-19T09:00:00.000Z" },
    { gedeckt: { am: "2026-10-19T08:01:00.000Z", schluessel: [] }, schichten: { "b8:t2": "abgelehnt" }, ts: "2026-10-19T09:01:00.000Z" },
    W + "_anna probe", W + "_bert probe") },
  { key: "state:conf", spiegel: "bestaetigungen", ...objekt(
    "2026-10-19T08:00:00.000Z", "2026-10-19T08:01:00.000Z", "2026-10-19T10:00:00.000Z", "2026-10-19T10:01:00.000Z",
    W + "_anna probe", W + "_bert probe") },
  { key: "state:ist", spiegel: "ist", ...objekt(
    { von: "07:00", bis: "15:30", st: "ok", ts: "2026-10-20T16:00:00Z", plan: 480, pause: 30 },
    { von: "07:00", bis: "15:00" },
    { von: "07:00", bis: "16:00", st: "ok", ts: "2026-10-20T17:00:00Z", plan: 480, pause: 30 },
    { von: "06:30", bis: "15:00" },
    W + "_8_1_0", W + "_8_1_1") },
  { key: "state:anwesen", spiegel: "anwesen", ...objekt(
    { da: true, ts: "2026-10-20T07:00:00Z", wer: "EL" }, { da: false, ts: "2026-10-20T07:01:00Z", wer: "EL" },
    { da: true, ts: "2026-10-20T07:10:00Z", wer: "EL", spaet: 10 }, { da: true, ts: "2026-10-20T07:20:00Z", wer: "EL" },
    W + "_0_2_0", W + "_0_2_1") },
  { key: "state:zeitbefunde", spiegel: "zeitbefunde", ...objekt(
    { sid: "sid-1", tag: "2026-10-20", person: { maId: "m1", name: "Anna" }, ort: { weekTag: W, d: 1, bi: 8, pi: 0 }, quellen: {}, korrekturen: [] },
    { sid: "sid-1", tag: "2026-10-20", person: { maId: "m2", name: "Bert" }, ort: { weekTag: W, d: 1, bi: 8, pi: 1 }, quellen: {}, korrekturen: [] },
    { sid: "sid-1", tag: "2026-10-20", person: { maId: "m1", name: "Anna" }, ort: { weekTag: W, d: 1, bi: 8, pi: 0 }, quellen: { ist: { von: "07:00" } }, korrekturen: [] },
    { sid: "sid-1", tag: "2026-10-20", person: { maId: "m2", name: "Bert" }, ort: { weekTag: W, d: 1, bi: 8, pi: 1 }, quellen: { ist: { von: "06:30" } }, korrekturen: [] },
    "s:sid-1|p:anna", "s:sid-1|p:bert") },
  { key: "state:verf", spiegel: "verf",
    start: () => ({ vf1: { "2026-11-02": "ja" }, vf2: { "2026-11-02": "nein" } }),
    aendere: (w, welcher, wert) => (welcher === 1 ? { ...w, vf1: { ...w.vf1, "2026-11-02": wert } } : { ...w, vf2: { ...w.vf2, "2026-11-02": wert } }),
    neu1: "plus", neu2: "ja", ids: ["vf1|2026-11-02", "vf2|2026-11-02"], kernIds: ["vf1", "vf2"] },
  { key: "state:elkontrolle", spiegel: "elkontrolle", ...objekt(
    { status: "bestaetigt", wer: "EL", ts: "2026-10-20T16:00:00Z" }, { status: "bestaetigt", wer: "EL", ts: "2026-10-20T16:01:00Z" },
    { status: "abgeschlossen", wer: "EL", ts: "2026-10-21T16:00:00Z" }, { status: "abgeschlossen", wer: "EL", bemerkung: "ok" },
    W + "|8|1", W + "|8|2") },
  { key: "state:durchfuehrung", spiegel: "durchfuehrung", ...objekt(
    // R9 : Änderungen an Indizes, die der Eintrag schon trägt
    { schichten: { "b8:t1": "ok" }, ts: "2026-10-20T16:00:00Z" }, { schichten: { "b8:t1": "ok" }, ts: "2026-10-20T16:01:00Z" },
    { schichten: { "b8:t1": "fehlt" }, ts: "2026-10-21T16:00:00Z" }, { schichten: { "b8:t1": "fehlt" }, ts: "2026-10-21T16:01:00Z" },
    W + "_anna probe", W + "_bert probe") },
  { key: "state:warueck", spiegel: "warueck", ...liste(
    { id: "wr1", tag: W, name: "Anna Probe", antwort: "ja", status: "offen" }, { id: "wr2", tag: W, name: "Bert Probe", antwort: "nein", status: "offen" },
    { id: "wr1", tag: W, name: "Anna Probe", antwort: "ja", status: "angewendet" }, { id: "wr2", tag: W, name: "Bert Probe", antwort: "nein", status: "verworfen" }) },
  { key: "state:erinner", spiegel: "erinner",
    start: () => ({ [W + "_Anna Probe"]: ["2026-10-18T10:00:00Z"], [W + "_Bert Probe"]: ["2026-10-18T10:00:00Z"] }),
    aendere: (w, welcher, wert) => { const k = W + (welcher === 1 ? "_Anna Probe" : "_Bert Probe"); return { ...w, [k]: [...w[k], wert] }; },
    neu1: "2026-10-19T10:00:00Z", neu2: "2026-10-19T11:00:00Z",
    ids: [W + "_Anna Probe|2026-10-18T10:00:00Z", W + "_Bert Probe|2026-10-18T10:00:00Z"], kernIds: [W + "_Anna Probe", W + "_Bert Probe"] },
  { key: "state:wa", spiegel: "wa", ...objekt(
    "2026-10-18T10:00:00Z", "2026-10-18T10:01:00Z", "2026-10-19T10:00:00Z", "2026-10-19T10:01:00Z",
    W + "_anna probe", W + "_bert probe") },
  { key: "state:psaq", spiegel: "psaq", ...objekt(
    { ts: "2026-10-20T07:00:00Z", name: "A" }, { ts: "2026-10-20T07:01:00Z", name: "B" },
    { ts: "2026-10-20T07:05:00Z", name: "A" }, { ts: "2026-10-20T07:06:00Z", name: "B" },
    W + "_8_1_1", W + "_8_1_2") },
  { key: "state:hinweise", spiegel: "hinweise", ...objekt(
    "Schlüssel beim Pförtner", "Zufahrt Tor 2", "Schlüssel beim Pförtner holen", "Zufahrt Tor 3", "0_3", "1_0") },
  { key: "state:msgs", spiegel: "msgs", ...liste(
    { id: "m1", maId: "ma1", name: "A", from: "dispo", text: "x", ts: "1" }, { id: "m2", maId: "ma2", name: "B", from: "dispo", text: "y", ts: "2" },
    { id: "m1", maId: "ma1", name: "A", from: "dispo", text: "x2", ts: "1" }, { id: "m2", maId: "ma2", name: "B", from: "dispo", text: "y2", ts: "2" }) },
  { key: "plan:index", spiegel: "plan_index",
    // Menge von Wochen-Tags : „ändern“ = einen Tag hinzufügen (e1 → neuer Tag hinter e1, e2 → hinter e2)
    start: () => ["12.10-18.10.26", "19.10-25.10.26"],
    aendere: (w, welcher, wert) => [...w, wert],
    neu1: "26.10-01.11.26", neu2: "02.11-08.11.26", ids: ["12.10-18.10.26", "19.10-25.10.26"], menge: true },
];
