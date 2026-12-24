// ============================================================
//  L11 P-V2-PILOT-PULT (planspiel:v2_pilot_pult_1221, ordre n°138) — banc.
//   ① la clé : seul « an » allume ; illisible ou absente = AUS ;
//   ② AUS : le Steuerpult de la prod 173df27d63 à l'octet (empreintes relevées sur la prod avant le lot), profils et Bereiche ;
//   ③ AN, §17.1 : « Reihenfolge L0–L7 », huit lots, livraison + validation, AUCUN état affirmé (« Stand: nicht gelesen ») ;
//   ④ AN, §17.3 + §17.4 : BLOQUÉ (n°146 COORD2 + K-PS-FIX-PROD 21.12) — « nicht verfügbar », aucun import de v2, §17.1 entier ;
//   ⑥ HÔTES (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) : clé fix:planspiel_l11_ecrans_v2_1221 AUS = ④ à l'octet, aucun
//      module V2 chargé ; AN = §17.3 + §17.4 l'écran Pilot (V2Pilot) monté tel quel dans « Phasen und Ablauf ».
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
import PilotPult, { ECRANS_V2_SCHALTER, ecransV2An, ecransV2Laden, ecransV2Stand } from "../PilotPult.jsx";
import * as SK from "../../../../../lib/schalterKarte.js";
import PilotPultPlatz from "../PilotPultPlatz.jsx";
import { REIHENFOLGE } from "../pilotReihenfolge.js";
import { pupitreLesen, DOMAENEN } from "../../../lesen/pupitre.js";
import { pupitreGen as d1Pupitre } from "../../../lesen/katalogD1Schalter1222.js";
const GEN = d1Pupitre();   // fix:planspiel_katalog_d1_1222 (C2-ROUGES p14) : le Steuerpult que la ville lit — clé absente = celui de la prod, à l'octet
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
// WILY-1224 (ordre du Chef, 24.12.) : les empreintes de la prod se comparent avec les noms d'avant (la liste est triée par nom) ; le reste au même octet.
const P_VORHER = pupitreLesen({ gen: JSON.parse(JSON.stringify(GEN).replace(/(Einplanung|Meldung) über Wily/g, "$1 über den Josan-Assistenten").replaceAll("Wily", "Josan")), karte: AN, ablaufStufen: { stufen: {}, darf: true }, autopilot: { plan: 2 }, auftraege: [] });
// relevées sur la prod 173df27d63, AVANT le lot (même scène, mêmes props) ; « true » renouvelées le 24.12 (K7) : motif facultatif, seule différence
const PROD = {
  "chefin|plan|false": "dea47fd5edab9d6bcb85eb7c084bca81659407c40735ddc4962526c8618e4f60",
  "chefin|plan|true": "12afd3a7872ccfb8e614579471af6070fc6a2b2c0139cbae944a7a9847c7350e",
  "chefin|lohn|false": "850328cd5f07e40e120ba91b286fa094dd34cced6f42aa279e076f9f39d17497",
  "chefin|lohn|true": "e23f7d09101e6695cdc4965068c93ddd8dbc39fecd4c2cf8a5d451b3d01937aa",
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
      expect(sha(pupitre(profil, bereich, alle === "true", { start: P_VORHER })), k).toBe(PROD[k]);
      expect(sha(pupitre(profil, bereich, alle === "true", { start: P_VORHER, pilotPultGate: () => false })), k).toBe(PROD[k]);
      expect(sha(pupitre(profil, bereich, alle === "true", { start: P_VORHER, pilotPultGate: () => { throw new Error("x"); } })), k).toBe(PROD[k]);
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
  // 22.12 (C2-GARDES-RETRAIT-4, point 5) : règles d'écran du Planspiel retirées (select, px, tailles, #000, heures).
});

describe("④ AN · §17.3 + §17.4 : BLOQUÉ, « nicht verfügbar »", () => {
  // BLOQUÉ, ordre n°146 de COORD2 (V2_HOSTS inchangé) + rendu K-PS-FIX-PROD 21.12 : PilotPult.jsx n'est pas un hôte V2_HOSTS, et aucun
  // hôte inscrit ne rend ansicht/pilot/V2Pilot.jsx de façon synchrone (pilotHost.jsx le charge à la demande). Banc périmé remplacé
  // par l'état réel, clé AN : « Phasen und Ablauf » dit « nicht verfügbar » ; §17.1 reste entier.
  it("« Phasen und Ablauf » affiche exactement « nicht verfügbar », jamais l'écran de la Zwilling-Steuerung", () => {
    _appTorLeeren(); appTorSetzen({ meineProfile: () => ["chefin"], hatRecht: () => true });
    try {
      const pilot = r(h(V2Pilot, {}));
      expect(pilot).toContain('data-anker="v2.pilot"');
      const html = r(h(PilotPult, { profil: "chefin", start: "phasen" }));
      expect(html).toContain('<div data-pilot-teil="phasen"><p class="pp-hinweis" data-pilot-nicht-verfuegbar="">nicht verfügbar</p></div>');
      expect(html).not.toContain(pilot);
      expect(html).not.toContain('data-anker="v2.pilot"');
      expect(text(html)).toBe("Pilot der V2 Nur lesen: in welcher Reihenfolge die V2 gebaut wird, in welchen Phasen sie zu den Teams kommt und wie der Pilot abläuft. Hier wird nichts eingeschaltet und niemand benachrichtigt. Reihenfolge L0–L7 Phasen und Ablauf nicht verfügbar");
    } finally { _appTorLeeren(); }
  });
  it("la cause est écrite dans l'hôte ; l'hôte n'importe pas la V2 en statique, seulement V2Pilot par import() (⑥, autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221)", () => {
    const src = fs.readFileSync(path.join(HIER, "../PilotPult.jsx"), "utf8");
    expect(src).toMatch(/BLOQUÉ, cause : pas d'hôte inscrit vers ansicht\/pilot\/V2Pilot\.jsx/);
    const ziele = [...src.matchAll(/(?:\bfrom\s*|^\s*import\s+)["']([^"']+)["']/gm)].map((m) => m[1]);
    expect(ziele).toEqual(["react", "../../../../i18n.js", "./pilotReihenfolge.js", "../../../../lib/schalterKarte.js",
      "./losStandLesen1222.js"]);   // C2 22.12 : + le lecteur du Stand der Lose (planspiel:konzept_auftrag_daten_1222), hors V2
    expect(ziele.filter((z) => /(^|\/)v2\//.test(z))).toEqual([]);
    expect([...src.matchAll(/\bimport\s*\(\s*["']([^"']+)["']/g)].map((m) => m[1])).toEqual(["../../../v2/ansicht/pilot/V2Pilot.jsx"]);
  });
  it("§17.1 toujours présent avec la clé AN : huit lots, « Stand: nicht gelesen »", () => {
    const t = text(r(h(PilotPult, { profil: "chefin" })));
    for (const l of REIHENFOLGE) expect(t).toContain(`${l.los} · ${l.name}`);
    expect((t.match(/Stand: nicht gelesen/g) || []).length).toBe(8);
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

describe("⑥ écrans V2 (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221)", () => {
  it("la clé : littérale, fix:, exactement « an » ; illisible = AUS ; aucune ligne dans plan.js", () => {
    expect(ECRANS_V2_SCHALTER).toBe("fix:planspiel_l11_ecrans_v2_1221");
    expect(ecransV2An((k) => k === ECRANS_V2_SCHALTER)).toBe(true);
    for (const f of [() => false, () => "an", () => { throw new Error("x"); }]) expect(ecransV2An(f)).toBe(false);
    expect(SCHLUESSEL.filter((x) => x.key === ECRANS_V2_SCHALTER)).toHaveLength(0);
  });
  it("AUS : aucun module V2 chargé ; « nicht verfügbar », même HTML avant et après un chargement ; empreintes de la prod (②) intactes", async () => {
    const vor = ["chefin", "master"].map((p) => r(h(PilotPult, { profil: p, start: "phasen" })));
    expect(ecransV2Stand()).toBeNull();
    for (const x of vor) expect(x).toContain('<div data-pilot-teil="phasen"><p class="pp-hinweis" data-pilot-nicht-verfuegbar="">nicht verfügbar</p></div>');
    await ecransV2Laden();
    expect(["chefin", "master"].map((p) => r(h(PilotPult, { profil: p, start: "phasen" })))).toEqual(vor);
    for (const k of Object.keys(PROD)) { const [profil, bereich, alle] = k.split("|"); expect(sha(pupitre(profil, bereich, alle === "true", { start: P_VORHER })), k).toBe(PROD[k]); }
  });
  it("AN : « Phasen und Ablauf » = l'écran Pilot de la Zwilling-Steuerung, monté tel quel ; §17.1 entier", async () => {
    await ecransV2Laden();
    _appTorLeeren(); appTorSetzen({ meineProfile: () => ["chefin"], hatRecht: () => true });
    SK.schalterLeserSetzen(() => ({ [ECRANS_V2_SCHALTER]: "an" }));
    try {
      const pilot = r(h(V2Pilot, {}));
      expect(pilot).toContain('data-anker="v2.pilot"');
      const html = r(h(PilotPult, { profil: "chefin", start: "phasen" }));
      expect(html).toContain(`<div data-pilot-teil="phasen">${pilot}</div>`);
      expect(html).not.toContain("data-pilot-nicht-verfuegbar");
      const t = text(r(h(PilotPult, { profil: "chefin" })));
      expect((t.match(/Stand: nicht gelesen/g) || []).length).toBe(8);
      expect(html).not.toMatch(/<select/);
    } finally { _appTorLeeren(); SK.schalterLeserSetzen(null); }
  });
});
