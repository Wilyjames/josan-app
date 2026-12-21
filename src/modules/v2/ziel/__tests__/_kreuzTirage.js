// Testdaten · C2-BANC-CROISE (concept 8.1) — des MONDES DIRECTS (format szenario/gesamt.js : personnel R-B, Fuhrpark R-C)
// tirés à graine fixe, sur trois calendriers : décembre, la nuit du passage à l'heure d'hiver (24./25.10.2026, 9 Std.) et
// celle du passage à l'heure d'été (28./29.03.2026, 7 Std.). Plus trois états « réalistes » écrits à la main.
// Codes A–D, P0–P9, V0–V3, M-x : aucune personne réelle, aucun motif d'absence (seulement l'existence d'un jour bloqué).
import { schichtSegment, tagSegment } from "../../kern/index.js";

export const IMMER = [{ von: -1e12, bis: 1e12 }];
const Q = () => ({ Wochenplan: "gelesen", Qualifikationen: "gelesen", Abwesenheiten: "gelesen" });

const satz = (tag1, tag2) => ({ tag1, tag2, N1: schichtSegment(tag1, "22:00", "06:00"), N2: schichtSegment(tag2, "22:00", "06:00"), T2: schichtSegment(tag2, "14:00", "21:00") });
export const SAETZE = Object.freeze({
  dezember: satz("2026-12-14", "2026-12-15"),
  winterzeit: satz("2026-10-24", "2026-10-25"),     // N1 = 540 min (25.10 : l'heure 2–3 compte deux fois)
  sommerzeit: satz("2026-03-28", "2026-03-29"),     // N1 = 420 min (29.03 : l'heure 2–3 n'existe pas)
});
export const SATZ_NAMEN = Object.keys(SAETZE);

export function zufallsWelt(seed, satzName = "dezember") {
  const S = SAETZE[satzName];
  let s = (seed * 2654435761) >>> 0 || 1;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const nE = 2 + Math.floor(rnd() * 3);
  const ids = ["A", "B", "C", "D"].slice(0, nE);
  const teil = () => { const z = ids.filter(() => rnd() < 0.5); return z.length && rnd() < 0.7 ? z : null; };
  const engagements = ids.map((id, i) => {
    const e = { engagementId: id, baustelle: id, segment: { ...pick([S.N1, S.N1, S.N2, S.T2]) },
      posten: rnd() < 0.7 ? [{ funktion: "R", anzahl: 1, pflicht: true }, { funktion: "SI", anzahl: 1, pflicht: true }] : [{ funktion: "R", anzahl: 1, pflicht: true }] };
    if (i === 0 || rnd() < 0.3) e.geschuetzt = true;
    if (rnd() < 0.6) e.fahrzeug = {};
    return e;
  });
  const personen = [];
  const nP = 2 + Math.floor(rnd() * 6);
  for (let k = 0; k < nP; k += 1) {
    let funktionen = null;
    if (rnd() >= 0.08) {
      funktionen = {};
      for (const f of pick([["R"], ["SI"], ["R", "SI"], ["SI"], ["R"]])) {
        const art = pick(["g", "g", "g", "offen", "ablauf"]);
        funktionen[f] = art === "g" ? { gueltig: IMMER } : art === "offen" ? { gueltig: [], offen: IMMER }
          : { gueltig: [{ von: -1e12, bis: S.N1.von + 120 }], abgelaufen: [{ von: S.N1.von + 120, bis: 1e12 }] };
      }
    }
    const eig = { funktionen, sperren: rnd() < 0.15 ? [tagSegment(S.tag2)] : [], nein: rnd() < 0.1 ? [tagSegment(S.tag1)] : [],
      unsicher: rnd() < 0.1 ? [tagSegment(S.tag2)] : [], anzeige: `P${k}`, fuehrerschein: pick(["gueltig", "gueltig", "unbekannt", "abgelaufen"]) };
    const b = teil();
    if (b) eig.baustellen = b;
    if (rnd() < 0.1) eig.fiktiv = true;
    personen.push({ typ: "person", id: `P${k}`, verfuegbar: pick([[], [], [{ ...S.N1 }], [{ ...S.N2 }, { ...S.T2 }]]), eigenschaften: eig });
  }
  const fahrzeuge = [];
  const nF = Math.floor(rnd() * 4);
  for (let k = 0; k < nF; k += 1) {
    const eig = { kennzeichen: `V${k}`, status: pick(["verfuegbar", "verfuegbar", "verfuegbar", "werkstatt"]) };
    const sitze = pick([2, 2, 3, 1, null]);
    if (sitze != null) eig.sitze = sitze;
    const z = teil();
    if (z) eig.zulaessigFuer = z;
    if (rnd() < 0.15) eig.extern = true;
    if (rnd() < 0.15) eig.reserve = true;
    const v = pick([[{ von: 0, bis: 9e12 }], [{ von: 0, bis: 9e12 }], [{ ...S.N1 }], [{ ...S.N2 }, { ...S.T2 }], null]);
    fahrzeuge.push({ typ: "fahrzeug", id: `V${k}`, verfuegbar: v, eigenschaften: eig });
  }
  const zuteilungen = [];
  if (personen.length && rnd() < 0.2) zuteilungen.push({ ressourceId: pick(personen).id, engagementId: "X", segment: { ...S.T2 }, rolle: "R" });
  const belegt = [];
  if (fahrzeuge.length && rnd() < 0.2) belegt.push({ ressourceId: pick(fahrzeuge).id, engagementId: "X", segment: { ...S.N1 }, rolle: "fahrzeug" });
  return {
    engagements,
    personal: { ressourcen: personen, zuteilungen, quellen: Q(), regeln: { ruheMinuten: 660 } },
    fahrzeug: { fahrzeuge, belegt, quellen: { fuehrerscheine: "gelesen" } },
    betten: null, material: null,
  };
}

// ---------- trois états réalistes (écrits à la main, forme d'une semaine lue par realZustand / personalEingabeAusApp) ----------
const team = () => [{ funktion: "R", anzahl: 1, pflicht: true }, { funktion: "SI", anzahl: 1, pflicht: true }];
const p = (id, f, extra = {}) => ({ typ: "person", id, verfuegbar: [], eigenschaften: { funktionen: f, sperren: [], nein: [], unsicher: [], anzeige: id, fuehrerschein: "gueltig", ...extra } });
const g = (...codes) => Object.fromEntries(codes.map((c) => [c, { gueltig: IMMER }]));
const fz = (id, eig = {}, verfuegbar = [{ von: 0, bis: 9e12 }]) => ({ typ: "fahrzeug", id, verfuegbar, eigenschaften: { kennzeichen: id, status: "verfuegbar", sitze: 2, ...eig } });

/** ① Semaine de décembre : 3 Baustellen × 3 nuits, postes déjà tenus au plan, une absence, un titre qui expire, un véhicule à l'atelier, une location. */
export function realWoche() {
  const tage = ["2026-12-14", "2026-12-15", "2026-12-16"];
  const engagements = [];
  for (const t of tage) for (const b of ["A", "B", "C"]) engagements.push({ engagementId: `${b}-${t.slice(8)}`, baustelle: b, segment: schichtSegment(t, "22:00", "06:00"), posten: team(), fahrzeug: {}, ...(b !== "C" ? { geschuetzt: true } : {}) });
  const ablauf = schichtSegment("2026-12-15", "22:00", "06:00").von + 60;
  const ressourcen = [
    p("M-1", g("R")), p("M-2", g("R")), p("M-3", g("R", "SI")), p("M-4", g("SI")), p("M-5", g("SI"), { sperren: [tagSegment("2026-12-15")] }),
    p("M-6", { SI: { gueltig: [{ von: -1e12, bis: ablauf }], abgelaufen: [{ von: ablauf, bis: 1e12 }] } }), p("M-7", g("SI"), { fuehrerschein: "unbekannt" }),
    p("M-8", g("R"), { baustellen: ["C"] }), p("M-9", { R: { gueltig: [], offen: IMMER } }, { fuehrerschein: "abgelaufen" }),
  ];
  const zuteilungen = [
    { ressourceId: "M-1", engagementId: "A-14", segment: engagements[0].segment, rolle: "R" },
    { ressourceId: "M-4", engagementId: "A-14", segment: engagements[0].segment, rolle: "SI" },
  ];
  return { engagements, personal: { ressourcen, zuteilungen, quellen: Q(), regeln: { ruheMinuten: 660 } },
    fahrzeug: { fahrzeuge: [fz("WAG-1"), fz("WAG-2"), fz("WAG-3", { status: "werkstatt" }), fz("MIET-1", { extern: true, zulaessigFuer: ["C"] })], belegt: [], quellen: { fuehrerscheine: "gelesen" } },
    betten: null, material: null };
}

/** ② Passage à l'heure d'hiver : nuit de 9 Std. du 24. au 25.10, service de jour le 25 (repos), un véhicule pris ailleurs. */
export function realWinterzeit() {
  const N1 = schichtSegment("2026-10-24", "22:00", "06:00"), T2 = schichtSegment("2026-10-25", "14:00", "21:00"), N2 = schichtSegment("2026-10-25", "22:00", "06:00");
  return {
    engagements: [
      { engagementId: "A-N1", baustelle: "A", segment: N1, posten: team(), fahrzeug: {}, geschuetzt: true },
      { engagementId: "B-N1", baustelle: "B", segment: N1, posten: team(), fahrzeug: {} },
      { engagementId: "A-T2", baustelle: "A", segment: T2, posten: [{ funktion: "R", anzahl: 1, pflicht: true }] },
      { engagementId: "B-N2", baustelle: "B", segment: N2, posten: team(), fahrzeug: {} },
    ],
    personal: { ressourcen: [p("M-1", g("R")), p("M-2", g("R", "SI")), p("M-3", g("SI")), p("M-4", g("SI"), { nein: [tagSegment("2026-10-25")] }), p("M-5", g("R"), { unsicher: [tagSegment("2026-10-24")] })],
      zuteilungen: [{ ressourceId: "M-3", engagementId: "Z-alt", segment: schichtSegment("2026-10-24", "06:00", "14:00"), rolle: "SI" }], quellen: Q(), regeln: { ruheMinuten: 660 } },
    fahrzeug: { fahrzeuge: [fz("WAG-1"), fz("WAG-2", { sitze: 3 })], belegt: [{ ressourceId: "WAG-2", engagementId: "Z-alt", segment: N1, rolle: "fahrzeug" }], quellen: { fuehrerscheine: "gelesen" } },
    betten: null, material: null,
  };
}

/** ③ Passage à l'heure d'été : nuit de 7 Std. du 28. au 29.03, un renfort fictif, un registre non lu, un véhicule sans places connues. */
export function realSommerzeit() {
  const N1 = schichtSegment("2026-03-28", "22:00", "06:00"), N2 = schichtSegment("2026-03-29", "22:00", "06:00");
  return {
    engagements: [
      { engagementId: "A-N1", baustelle: "A", segment: N1, posten: team(), fahrzeug: {}, geschuetzt: true },
      { engagementId: "B-N1", baustelle: "B", segment: N1, posten: team(), fahrzeug: {} },
      { engagementId: "C-N2", baustelle: "C", segment: N2, posten: team() },
    ],
    personal: { ressourcen: [p("M-1", g("R")), p("M-2", g("SI")), p("M-3", g("R", "SI")), p("M-4", null), p("E-1", g("SI"), { fiktiv: true, baustellen: ["B"] }), p("M-6", g("SI"), { verfuegbar: [] })],
      zuteilungen: [], quellen: Q(), regeln: { ruheMinuten: 660 } },
    fahrzeug: { fahrzeuge: [fz("WAG-1"), (() => { const f = fz("WAG-4"); delete f.eigenschaften.sitze; return f; })()], belegt: [], quellen: { fuehrerscheine: "gelesen" } },
    betten: null, material: null,
  };
}
