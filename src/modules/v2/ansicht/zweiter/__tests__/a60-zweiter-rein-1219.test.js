// A60 (DOSSIER, 19.12.2026) — zweiterStand.js sans paie : plus de lib/rechte.js ni de lib/fixProfileSicht1216.js
// (roles → lohnKontoProfile). Le droit est injecté par l'hôte ; les profils sont lus par lib/akteurKarte.js.
// Preuve : mêmes profils que fixProfileSicht1216.meineProfile, même verdict que l'ancienne porte (meineProfile + hatRecht),
// clé AUS → faux sans lire le droit, et le traceur de paie à 0 pour zweiterStand.js et V2Zweiter.jsx.
import { describe, it, expect, afterEach } from "vitest";
import { join } from "node:path";
import { readFileSync } from "node:fs";
import { meineProfile as altProfile } from "../../../../../lib/fixProfileSicht1216.js";
import { hatRecht } from "../../../../../lib/rechte.js";
import { setRechteZeilen } from "../../../../../lib/rechteSpeicher.js";
import { setVerlaufAkteur } from "../../../../../lib/verlauf.js";
import { SPEICHER_SCHALTER } from "../../../dossier/speicher.js";
import { ZWEITER_SCHALTER } from "../../../dossier/zweiter.js";
import { ZWEITER_RECHT, zweiterSichtbar, meineProfile } from "../zweiterStand.js";
import { paieSpur } from "../../../__tests__/_paieSpur.js";

const AN = (k) => k === ZWEITER_SCHALTER || k === SPEICHER_SCHALTER;
const ICHS = [null, {}, { drole: "" }, { drole: "chefin" }, { drole: "mitarbeiter" }, { drole: "qm", droles: [] },
  { drole: "chefin", droles: ["chefin", "qm"] }, { droles: ["einsatzleiter", "einsatzleiter", "lohn"] },
  { drole: "x", droles: ["master"] }, { drole: 7 }, ...["master", "chefin", "teamleiter", "einsatzleiter", "lohn", "fuhrpark", "sakra", "qm"].map((p) => ({ drole: p }))];
const alt = (o) => { const p = altProfile(o.ich); return zweiterSichtbarAlt(o.karte, p); };
const zweiterSichtbarAlt = (karte, p) => (AN === karte ? p.length > 0 && hatRecht(ZWEITER_RECHT, p) : false);

afterEach(() => { setVerlaufAkteur(null); setRechteZeilen(null); });

describe("A60 — mêmes profils, même porte", () => {
  it("meineProfile = fixProfileSicht1216.meineProfile, acteur passé", () => {
    for (const ich of ICHS) expect(meineProfile(ich), JSON.stringify(ich)).toEqual(altProfile(ich));
  });
  it("meineProfile = fixProfileSicht1216.meineProfile, acteur courant (verlauf → akteurKarte)", () => {
    for (const ich of ICHS) { setVerlaufAkteur(ich); expect(meineProfile(), JSON.stringify(ich)).toEqual(altProfile()); }
  });
  it("droit standard puis table vivante : même verdict que meineProfile + hatRecht", () => {
    for (const zeilen of [null, [{ rolle: "einsatzleiter", permission: ZWEITER_RECHT }], []]) {
      if (zeilen) setRechteZeilen(zeilen);
      for (const ich of ICHS) expect(zweiterSichtbar({ karte: AN, ich, recht: hatRecht }), `${JSON.stringify(zeilen)} ${JSON.stringify(ich)}`).toBe(alt({ karte: AN, ich }));
    }
  });
  it("clé AUS : faux, et le droit n'est jamais lu", () => {
    const recht = () => { throw new Error("lu"); };
    for (const karte of [() => false, (k) => k === ZWEITER_SCHALTER, (k) => k === SPEICHER_SCHALTER]) expect(zweiterSichtbar({ karte, ich: { drole: "chefin" }, recht })).toBe(false);
  });
  it("sans lecteur du droit, ou s'il lève : faux", () => {
    expect(zweiterSichtbar({ karte: AN, ich: { drole: "chefin" } })).toBe(false);
    expect(zweiterSichtbar({ karte: AN, ich: { drole: "chefin" }, recht: () => { throw new Error("x"); } })).toBe(false);
    expect(zweiterSichtbar({ karte: AN, ich: { drole: "chefin" }, recht: () => "ja" })).toBe(false);
  });
});

describe("A60 — sans paie", () => {
  const R = join(process.cwd(), "src/modules/v2/ansicht/zweiter");
  it("zweiterStand.js et V2Zweiter.jsx : 0 fichier de paie au traceur", () => {
    for (const f of ["zweiterStand.js", "V2Zweiter.jsx"]) expect(paieSpur(join(R, f)).paie, f).toEqual([]);
  });
  it("zweiterStand.js n'importe ni rechte.js ni fixProfileSicht1216.js", () => {
    const s = readFileSync(join(R, "zweiterStand.js"), "utf8");
    expect(s.match(/from\s+"[^"]+"/g)).toEqual(['from "../../dossier/zweiter.js"', 'from "../../../../lib/akteurKarte.js"', 'from "../ausfuehrung/stand.js"']);
  });
});
