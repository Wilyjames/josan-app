// ============================================================
//  A31 (CORRECTIONS-AUDIT, DOSSIER 17.3b / 17.3g / 17.4e-f) — l'écran « Pilot » (V2Pilot.jsx) reçoit enfin ses données :
//  sous concept:v2_vergleich_1219, `vergleichEcht` (sans appelant jusqu'ici) lit la semaine déjà chargée ; le registre
//  devient les différences par motif, « Kritische Fälle erklärt » est mesuré, la carte « Vergleich V1 / V2 » est montée
//  et `ProfilPilotTor` reçoit `vergleich` + `v2`. Les compteurs de suspension n'ont aucune source : « nicht gemessen ».
//  ① clé AUS (absente, « aus », « AN », vide) : le même écran qu'hier — pilotDaten jamais appelé, aucune carte neuve.
//  ② pilotDaten (pur) : mesuré / non mesuré, rien d'inventé.
//  ③ clé AN : Geschäftsführung voit les chiffres ; autre profil : rien, rien calculé.
//  ④ gardes : pas de <select>, pas de px hors 1px, aucun nom de Baustelle ni id de Schicht à l'écran, aucun import
//    supabase ni paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest"; import "../../../../../lib/rechte.js"; import "../../../../../lib/fixProfileSicht1216.js";   // A61 : comme l'app, les deux se déposent dans kern/appTor.js (V2Pilot les lit par la porte)
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_VERGLEICH_SCHALTER } from "../../../vergleich/schalter.js";
import { v1v2Vergleichen } from "../../../vergleich/vergleich.js";
import { PROFIL_SCHALTER } from "../../../pilot/profilSchalter.js";
import { schluesselDerPhase } from "../../../pilot/plan.js";
import { setRechteZeilen } from "../../../../../lib/rechteSpeicher.js";

const ruf = { n: 0, ersatz: null };
vi.mock("../pilotDaten.js", async (orig) => {
  const m = await orig();
  return { ...m, pilotDaten: (...a) => { ruf.n += 1; return ruf.ersatz ? ruf.ersatz(...a) : m.pilotDaten(...a); } };
});
const { V2Pilot } = await import("../V2Pilot.jsx");
const { pilotDaten, PILOT_RECHT } = await vi.importActual("../pilotDaten.js");

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { schalterLeserSetzen(null); setRechteZeilen([]); ruf.n = 0; ruf.ersatz = null; });
const GF = { drole: "chefin" };
const HEUTE = "2026-12-22";
const REF = Object.fromEntries(schluesselDerPhase("referenz").map((s) => [s.key, "an"]));

// La semaine synthétique : e1 V2 strenger (wichtig, motif offen), e2 gleich, e3 nur V1 (umfang, wichtig).
const V2 = [
  { engagementId: "eng-geheim-1", zustand: "nicht_moeglich", tag: HEUTE, baustelle: "Baustelle Nordring" },
  { engagementId: "eng-geheim-2", zustand: "bereit", tag: HEUTE, baustelle: "Baustelle Nordring" },
];
const V1 = { gelesen: true, jeSchicht: { "eng-geheim-1": { status: "gedeckt", offen: 0 }, "eng-geheim-2": { status: "gedeckt", offen: 0 }, "eng-geheim-3": { status: "luecke", offen: 1 } } };
const GEMESSEN = (stand, heute) => pilotDaten(stand, heute, { vergleichen: () => v1v2Vergleichen({ v2: V2, v1: V1, versionen: { rechnungsId: "r-1" } }), verdikte: () => V2 });

describe("① clé AUS : l'écran d'hier", () => {
  it.each([[undefined], ["aus"], ["AN"], [""]])("valeur %s : pilotDaten jamais appelé, aucune carte A31, même balisage", (w) => {
    const basis = r(h(V2Pilot, { ich: GF, karte: REF, heute: "2026-12-18" }));
    karte(w === undefined ? {} : { [V2_VERGLEICH_SCHALTER]: w });
    const s = r(h(V2Pilot, { ich: GF, karte: REF, heute: "2026-12-18" }));
    expect(ruf.n).toBe(0);
    expect(s).toBe(basis);
    for (const neu of ['data-pilot="vergleich"', "data-pilot-zaehler", "data-motiv-offen", "Zähler: keine Quelle"]) expect(s).not.toContain(neu);
  });
  it("le chemin AUS rend V2PilotKern avec les seules props d'hier", () => {
    const s = lies("src/modules/v2/ansicht/pilot/V2Pilot.jsx");
    expect(s).toContain("v2VergleichAn() ? <V2PilotEcht {...p} /> : <V2PilotKern {...p} />");
    expect(s).toContain("<ProfilPilotTor karte={m.karte} {...(daten ? { vergleich: daten.vergleich, v2: daten.v2 } : {})} />");
    expect(s).toMatch(/pilotModell\(\{ karte: k, heute: tag, \.\.\.\(daten \? /);
  });
});

describe("② pilotDaten : mesuré ou « nicht gemessen », rien d'inventé", () => {
  it("rien lu (stand absent) : vergleich nicht gemessen, aucune liste, aucun point de passage, aucun compteur", () => {
    const d = pilotDaten(null, HEUTE);
    expect(d.vergleich.stand).toBe("nicht gemessen");
    expect(d.vergleich.grund).toBe("V2-Verdikte nicht gelesen");
    expect(d.v2).toBe(null);
    expect(d.abweichungen).toBeUndefined();
    expect(d.uebergang).toEqual({ kritische_erklaert: null });
    expect(d.befunde).toBeUndefined();
  });
  it("semaine mesurée : registre = différences, critère mesuré, verdicts transmis", () => {
    const d = GEMESSEN({}, HEUTE);
    expect(d.vergleich.stand).toBe("gemessen");
    expect(d.abweichungen).toHaveLength(2);
    expect(d.uebergang).toEqual({ kritische_erklaert: false });
    expect(d.v2).toBe(V2);
    expect(d.befunde).toBeUndefined();
  });
  it("vergleichEcht est désormais appelé (par pilotDaten)", () => {
    expect(lies("src/modules/v2/ansicht/pilot/pilotDaten.js")).toMatch(/vergleichen = vergleichEcht/);
  });
});

describe("③ clé AN : la Geschäftsführung voit les chiffres", () => {
  it("semaine mesurée : carte V1/V2, motifs comptés, sans motif, critère « nein », compteurs « nicht gemessen »", () => {
    karte({ [V2_VERGLEICH_SCHALTER]: "an" });
    ruf.ersatz = GEMESSEN;
    const s = r(h(V2Pilot, { ich: GF, karte: REF, heute: HEUTE, stand: {} }));
    expect(ruf.n).toBe(1);
    expect(s).toContain('data-pilot="vergleich"');
    expect(s).toContain("3 Schichten verglichen · 1 gleich · 2 abweichend (2 wichtig)");
    expect(s).toContain("Nicht dieselbe Population: 1 Schicht(en) nur in der V1");
    expect(s).toContain("Alle wichtigen Abweichungen erklärt oder korrigiert · <b>nein · wichtig offen: 2</b>");
    expect(s).toMatch(/data-motiv="umfang">anderer Umfang · <b>1<\/b>/);
    expect(s).toMatch(/data-motiv="regel_falsch">falsche Regel · <b>0<\/b>/);
    expect(s).toMatch(/data-motiv-offen="">Ohne Motiv, vom Verantwortlichen einzuordnen · <b>1<\/b>/);
    expect(s).toMatch(/data-punkt="kritische_erklaert">Kritische Fälle erklärt · <b>nein<\/b>/);
    expect(s).toMatch(/data-punkt="rezepte_ok">[^<]*· <span class="v2e-ng">nicht gemessen/);
    expect(s).toContain("Zähler: keine Quelle angeschlossen");
    expect(s.match(/data-grund="/g)).toHaveLength(5);
  });
  it("semaine non lue : « nicht gemessen » avec la raison, aucun chiffre inventé", () => {
    karte({ [V2_VERGLEICH_SCHALTER]: "an" });
    const s = r(h(V2Pilot, { ich: GF, karte: REF, heute: HEUTE, stand: null }));
    expect(ruf.n).toBe(1);
    expect(s).toContain('data-vergleich-stand="nicht-gemessen"');
    expect(s).toContain("V2-Verdikte nicht gelesen");
    expect(s).not.toContain("data-motiv-offen");
    expect(s).toMatch(/data-motiv="umfang">anderer Umfang · <span class="v2e-ng">nicht gemessen/);
  });
  it("« Pilot je Profil » reçoit la comparaison (clé profil AN)", () => {
    const k = { [V2_VERGLEICH_SCHALTER]: "an", [PROFIL_SCHALTER]: "an", ...REF };
    karte(k);
    ruf.ersatz = GEMESSEN;
    const s = r(h(V2Pilot, { ich: GF, karte: k, heute: HEUTE, stand: {} }));
    expect(s).toContain('data-pilot="je-profil"');
    expect(s).toMatch(/data-profil="chefin">.*?data-label="V1\/V2-Abweichungen">2 · wichtig offen: 2</);
  });
  it.each([["teamleiter"], ["einsatzleiter"], ["mitarbeiter"], ["lohn"]])("profil %s : rien, rien calculé", (p) => {
    karte({ [V2_VERGLEICH_SCHALTER]: "an" });
    ruf.ersatz = GEMESSEN;
    expect(r(h(V2Pilot, { ich: { drole: p }, karte: REF, heute: HEUTE, stand: {} }))).not.toContain("v2e");
    expect(ruf.n).toBe(0);
  });
});

describe("③b clé AN : le droit vient de role_permissions (hatRecht), jamais d'un nom de rôle écrit", () => {
  it("le droit est sonder.vollzugriff ; aucun nom de profil dans le chemin AN", () => {
    expect(PILOT_RECHT).toBe("sonder.vollzugriff");
    const s = lies("src/modules/v2/ansicht/pilot/V2Pilot.jsx");
    const echt = s.slice(s.indexOf("function V2PilotEcht"), s.indexOf("function V2PilotKern"));
    expect(echt).toContain("hatRecht(PILOT_RECHT, profile)");
    expect(echt).not.toMatch(/PILOT_SICHT|"chefin"|"master"/);
  });
  it("table vivante : teamleiter reçoit le droit → il voit ; la Geschäftsführung le perd → rien", () => {
    karte({ [V2_VERGLEICH_SCHALTER]: "an" });
    ruf.ersatz = GEMESSEN;
    setRechteZeilen([{ rolle: "teamleiter", permission: PILOT_RECHT }, { rolle: "administrator", permission: PILOT_RECHT }]);
    expect(r(h(V2Pilot, { ich: { drole: "teamleiter" }, karte: REF, heute: HEUTE, stand: {} }))).toContain('data-pilot="vergleich"');
    expect(r(h(V2Pilot, { ich: GF, karte: REF, heute: HEUTE, stand: {} }))).not.toContain("v2e");
    expect(r(h(V2Pilot, { ich: { droles: ["chefin", "teamleiter"] }, karte: REF, heute: HEUTE, stand: {} }))).toContain('data-pilot="vergleich"');
  });
  it("table non lue : le standard du catalogue (master + chefin)", () => {
    karte({ [V2_VERGLEICH_SCHALTER]: "an" });
    ruf.ersatz = GEMESSEN;
    expect(r(h(V2Pilot, { ich: { drole: "master" }, karte: REF, heute: HEUTE, stand: {} }))).toContain('data-pilot="vergleich"');
    expect(r(h(V2Pilot, { ich: { drole: "fuhrpark" }, karte: REF, heute: HEUTE, stand: {} }))).toBe("");
  });
});

describe("④ gardes", () => {
  it("aucun nom de Baustelle ni id de Schicht ; pas de <select> ; pas de px hors 1px", () => {
    karte({ [V2_VERGLEICH_SCHALTER]: "an", [PROFIL_SCHALTER]: "an" });
    ruf.ersatz = GEMESSEN;
    const s = r(h(V2Pilot, { ich: GF, karte: REF, heute: HEUTE, stand: {} }));
    expect(s).not.toMatch(/Nordring|eng-geheim/);
    expect(s).not.toMatch(/<select/);
    expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\d+(\.\d+)?px/);
  });
  it("aucun import supabase, backendFlag ni paie dans les fichiers A31", () => {
    for (const f of ["src/modules/v2/ansicht/pilot/pilotDaten.js", "src/modules/v2/ansicht/pilot/V2Pilot.jsx"]) {
      const imp = lies(f).split("\n").filter((l) => /^\s*import\b/.test(l)).join("\n");
      expect(imp, f).not.toMatch(/supabase|backendFlag|lohn/i);
    }
  });
});
