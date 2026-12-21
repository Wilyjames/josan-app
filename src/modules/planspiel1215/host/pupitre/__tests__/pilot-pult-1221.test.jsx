// ============================================================
//  L11 P-V2-PILOT-PULT (planspiel:v2_pilot_pult_1221, ordre n°138) — banc.
//   ① la clé : seul « an » allume ; illisible ou absente = AUS ;
//   ② AUS : le Steuerpult de la prod 173df27d63 à l'octet (empreintes relevées sur la prod avant le lot), profils et Bereiche ;
//   ③ AN, §17.1 : « Reihenfolge L0–L7 », huit lots, livraison + validation, AUCUN état affirmé (« Stand: nicht gelesen ») ;
//   ④ AN, §17.3 + §17.4 : « Phasen und Ablauf » monte l'écran « Pilot » de la Zwilling-Steuerung TEL QUEL (mêmes octets) ;
//   ⑤ profil : Geschäftsführung et Administrator seulement ; le chargement est à la demande (rien d'importé clé AUS).
//  DONNÉES INVENTÉES (Steuerpult lu sur pupitre.gen.json, sans nom) ; aucune lecture réseau, rien écrit.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import Pupitre from "../Pupitre.jsx";
import PilotPult from "../PilotPult.jsx";
import PilotPultPlatz from "../PilotPultPlatz.jsx";
import { REIHENFOLGE } from "../pilotReihenfolge.js";
import { pupitreLesen, DOMAENEN } from "../../../lesen/pupitre.js";
import GEN from "../../../lesen/pupitre.gen.json";
import { V2_PILOT_PULT_SCHALTER, v2PilotPultAn } from "../../schalter.js";
import { V2Pilot } from "../../../../v2/ansicht/pilot/V2Pilot.jsx";
import { appTorSetzen, _appTorLeeren } from "../../../../v2/kern/appTor.js";
import { SCHLUESSEL } from "../../../../v2/pilot/plan.js";

vi.setConfig({ testTimeout: 120000 });
const HIER = path.dirname(new URL(import.meta.url).pathname);
const WURZEL = path.resolve(HIER, "../../../../../..");
const sha = (s) => createHash("sha256").update(s).digest("hex");
const AN = { "concept:vernetzung_1217": "an", ...Object.fromEntries(DOMAENEN.map((d) => [`vernetzung:wirkung_${d}_1217`, "an"])) };
const P = pupitreLesen({ gen: GEN, karte: AN, ablaufStufen: { stufen: {}, darf: true }, autopilot: { plan: 2 }, auftraege: [] });
// relevées sur la prod 173df27d63, AVANT le lot (même scène, mêmes props)
const PROD = {
  "chefin|plan|false": "dea47fd5edab9d6bcb85eb7c084bca81659407c40735ddc4962526c8618e4f60",
  "chefin|plan|true": "0f1f307cad53632a2eaed87eecd15a9c227c1e1f3890fd1113a5c460c0adc86a",
  "chefin|lohn|false": "850328cd5f07e40e120ba91b286fa094dd34cced6f42aa279e076f9f39d17497",
  "chefin|lohn|true": "efb3d9ab8bd0b32ae9f2c9662cceb88909451c77b467e9fcf71e2ac48d7113a0",
  "master|plan|false": "dea47fd5edab9d6bcb85eb7c084bca81659407c40735ddc4962526c8618e4f60",
  "master|plan|true": "871bcd6499b26ebca35648263e879c0268f2278a7a123a61fca6477d5035520f",
  "master|lohn|false": "850328cd5f07e40e120ba91b286fa094dd34cced6f42aa279e076f9f39d17497",
  "master|lohn|true": "430b7046f6ea53193f41f96b972feb4d236cb3774842900b66bedf52925a7bda",
  "einsatzleiter|plan|false": "dea47fd5edab9d6bcb85eb7c084bca81659407c40735ddc4962526c8618e4f60",
  "einsatzleiter|plan|true": "871bcd6499b26ebca35648263e879c0268f2278a7a123a61fca6477d5035520f",
  "einsatzleiter|lohn|false": "850328cd5f07e40e120ba91b286fa094dd34cced6f42aa279e076f9f39d17497",
  "einsatzleiter|lohn|true": "430b7046f6ea53193f41f96b972feb4d236cb3774842900b66bedf52925a7bda",
};
const pupitre = (profil, bereich, alle, extra = {}) => r(h(Pupitre, { start: P, profil, bereich, ...(alle ? { regelnAn: () => true, motorAn: () => true, stoppAn: () => true } : {}), ...extra }));
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

describe("① la clé", () => {
  it("seul « an » allume ; illisible ou absente = AUS ; aucun mot de paie ni de projet", () => {
    expect(V2_PILOT_PULT_SCHALTER).toBe("planspiel:v2_pilot_pult_1221");
    expect(v2PilotPultAn(() => false)).toBe(false);
    expect(v2PilotPultAn(() => "an")).toBe(false);
    expect(v2PilotPultAn(() => { throw new Error("x"); })).toBe(false);
    expect(v2PilotPultAn((k) => k === V2_PILOT_PULT_SCHALTER)).toBe(true);
    expect(v2PilotPultAn()).toBe(false);   // carte non posée : AUS
    expect(/lohn|projekt/i.test(V2_PILOT_PULT_SCHALTER)).toBe(false);
  });
  it("une ligne au plan du pilote et une fiche (Profil, Rückweg)", () => {
    expect(SCHLUESSEL.filter((s) => s.key === V2_PILOT_PULT_SCHALTER)).toHaveLength(1);
    const f = fs.readFileSync(path.join(WURZEL, "docs/schalter/planspiel-v2-pilot-pult-1221.md"), "utf8");
    expect(f).toMatch(/\*\*Profil\*\*/); expect(f).toMatch(/Rückweg/);
  });
});

describe("② AUS = le Steuerpult de la prod, à l'octet", () => {
  it("sans la clé, et clé AUS explicite : mêmes empreintes que la prod 173df27d63", () => {
    for (const k of Object.keys(PROD)) {
      const [profil, bereich, alle] = k.split("|");
      expect(sha(pupitre(profil, bereich, alle === "true")), k).toBe(PROD[k]);
      expect(sha(pupitre(profil, bereich, alle === "true", { pilotPultGate: () => false })), k).toBe(PROD[k]);
      expect(sha(pupitre(profil, bereich, alle === "true", { pilotPultGate: () => { throw new Error("x"); } })), k).toBe(PROD[k]);
    }
  });
  it("Pupitre n'importe pas l'écran du pilote : seulement la place, qui le charge par import() clé AN", () => {
    const src = fs.readFileSync(path.join(HIER, "../Pupitre.jsx"), "utf8");
    expect(src).not.toMatch(/V2Pilot|PilotPult\.jsx/);
    const platz = fs.readFileSync(path.join(HIER, "../PilotPultPlatz.jsx"), "utf8");
    expect(platz).toMatch(/import\("\.\/PilotPult\.jsx"\)/);
    expect(platz).not.toMatch(/^import .*PilotPult\.jsx/m);
  });
});

describe("③ AN · §17.1 Reihenfolge L0–L7", () => {
  const html = r(h(PilotPult, { profil: "chefin", Pilot: () => null }));
  it("huit lots, dans l'ordre, chacun avec Lieferung et Prüfen vor dem Ausweiten", () => {
    expect(REIHENFOLGE.map((l) => l.los)).toEqual(["L0", "L1", "L2", "L3", "L4", "L5", "L6", "L7"]);
    const t = text(html);
    expect(t).toContain("Pilot der V2"); expect(t).toContain("Reihenfolge L0–L7");
    for (const l of REIHENFOLGE) { expect(html).toContain(`data-los="${l.los}"`); expect(t).toContain(`${l.los} · ${l.name}`); expect(t).toContain(l.liefert); expect(t).toContain(l.pruefen); }
    expect((t.match(/Lieferung:/g) || []).length).toBe(8);
    expect((t.match(/Prüfen vor dem Ausweiten:/g) || []).length).toBe(8);
  });
  it("aucun état affirmé : « Stand: nicht gelesen » pour chaque lot, aucun ✓ ni « fertig » posé", () => {
    const t = text(html);
    expect((t.match(/Stand: nicht gelesen/g) || []).length).toBe(8);
    expect(t).not.toMatch(/✓|✔|erledigt/);
    expect(t).not.toMatch(/\bfertig\b(?! ist, steht hier nicht)/);
  });
  it("interface : aucun <select>, aucune taille en px sauf 1px", () => {
    expect(html).not.toMatch(/<select/);
    expect(html.replace(/\b1px\b/g, "")).not.toMatch(/\d+px/);
  });
});

describe("④ AN · §17.3 + §17.4 : l'écran « Pilot » monté tel quel", () => {
  it("« Phasen und Ablauf » rend exactement l'écran de la Zwilling-Steuerung (mêmes octets)", () => {
    _appTorLeeren(); appTorSetzen({ meineProfile: () => ["chefin"], hatRecht: () => true });
    try {
      const pilot = r(h(V2Pilot, {}));
      expect(pilot).toContain('data-anker="v2.pilot"');
      const html = r(h(PilotPult, { profil: "chefin", start: "phasen" }));
      expect(html).toContain(`<div data-pilot-teil="phasen">${pilot}</div>`);
      const t = text(html);
      for (const w of ["Fünf Phasen", "Referenz", "Vergleich", "Pilot auf Lesen", "Vorbereitung", "Erweiterung", "Sofort anhalten, wenn", "Umfang des Piloten", "Ablauf Tag für Tag", "Abweichungen je Motiv", "Übergang in die Vorbereitung", "Schalter je Profil"]) expect(t, w).toContain(w);
      // le stand des phases vient de la carte read_from (ici : aucune clé posée) ; les compteurs sans source : « nicht gemessen »
      expect(html).toContain("data-pilot-stand");
      expect(t).toMatch(/Schalter: nicht gelesen\.|Noch keine Phase vollständig eingeschaltet\./);
      expect(t).toContain("nicht gemessen");
    } finally { _appTorLeeren(); }
  });
});

describe("⑤ profil et place", () => {
  it("Geschäftsführung et Administrator seulement", () => {
    for (const p of ["chefin", "master"]) expect(r(h(PilotPult, { profil: p, Pilot: () => null }))).toContain('data-anker="planspiel-pilot-pult"');
    for (const p of ["einsatzleiter", "teamleiter", "lohn", "projektmanager", null]) expect(r(h(PilotPult, { profil: p, Pilot: () => null }))).toBe("");
  });
  it("la place rend le morceau reçu ; vide tant qu'il n'est pas chargé", () => {
    expect(r(h(PilotPultPlatz, { profil: "chefin" }))).toBe("");
    expect(r(h(PilotPultPlatz, { profil: "chefin", Teil: PilotPult }))).toContain('data-anker="planspiel-pilot-pult"');
  });
});
