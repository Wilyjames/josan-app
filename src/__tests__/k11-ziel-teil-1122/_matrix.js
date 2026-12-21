// K11 ziel partiel (22.11.2026) — la MATRICE de l'empreinte AUS.
// Chaque cas est un avis + des options ; `aus-empreinte.json` tient la sortie de
// `aktionenFuer` pour chacun, MESURÉE SUR 1b24a72e31 (avant le correctif), sous
// forme compacte (table des sorties distinctes + un indice par cas).
export const JETZT = new Date("2026-11-22T10:00:00.000Z");
const ZUKUNFT = "07.12-13.12.26";
const VORBEI = "09.11-15.11.26";

export const TYPEN = ["schicht_zuweisung", "schicht_aenderung", "tankbeleg_fehlt", "baustelle_storniert"];
export const ZIELE = [
  ["absent", undefined],
  ["null", null],
  ["leer", {}],
  ["tab-plan", { tab: "plan" }],
  ["view-seul", { view: "plan" }],   // la forme mesurée en prod par M6 (71 avis ouverts, 22.11)
  ["view-weektag-tagnull", { view: "plan", weekTag: ZUKUNFT, tag: null }],
  ["weektag", { weekTag: ZUKUNFT }],
  ["nur-block", { tab: "plan", weekTag: ZUKUNFT, block: 0 }],
  ["nur-tag", { tab: "plan", weekTag: ZUKUNFT, tag: 2 }],
  ["tag-leer", { tab: "plan", weekTag: ZUKUNFT, block: 1, tag: "" }],
  ["voll-zukunft", { tab: "plan", weekTag: ZUKUNFT, block: 0, tag: 2 }],
  ["voll-vorbei", { tab: "plan", weekTag: VORBEI, block: 0, tag: 2 }],
  ["gruppe-voll", { tab: "plan", weekTag: ZUKUNFT, block: 0, tag: 1, schichten: [{ block: 0, tag: 1, pi: 0 }, { block: 1, tag: 3, pi: 0 }] }],
  ["gruppe-loch", { tab: "plan", weekTag: ZUKUNFT, block: 0, tag: 1, schichten: [{ block: 0, tag: 1, pi: 0 }, { block: 1, pi: 0 }] }],
];

export function faelle() {
  const out = [];
  for (const typ of TYPEN) for (const [zn, ziel] of ZIELE)
    for (const nurAnsicht of [false, true]) for (const prioritaet of ["wichtig", "kritisch"])
      for (const gelesen of [false, true]) for (const bestaetigt of [false, true])
        for (const an of [undefined, true]) {
          const n = {
            id: `k11:${typ}:${zn}`, an: "ma:m-1", typ, prioritaet, titel: "T", text: "",
            created_at: "2026-11-20T08:00:00.000Z",
            gelesen_am: gelesen ? "2026-11-20T09:00:00.000Z" : null,
            bestaetigt_am: bestaetigt ? "2026-11-20T09:30:00.000Z" : null,
          };
          if (ziel !== undefined) n.ziel = ziel === null ? null : JSON.parse(JSON.stringify(ziel));
          if (nurAnsicht) n.nurAnsicht = true;
          const opts = an === undefined ? { now: JETZT } : { now: JETZT, an };
          out.push({ name: `${typ}|${zn}|ansicht=${nurAnsicht}|${prioritaet}|g=${gelesen}|b=${bestaetigt}|an=${an}`, n, opts });
        }
  return out;
}

export function empreinte(aktionenFuer, mehrOpts = {}) {
  const table = []; const pos = new Map(); const idx = [];
  for (const f of faelle()) {
    const s = JSON.stringify(aktionenFuer(f.n, { ...f.opts, ...mehrOpts }));
    if (!pos.has(s)) { pos.set(s, table.length); table.push(s); }
    idx.push(pos.get(s));
  }
  return { faelle: idx.length, table, idx };
}
