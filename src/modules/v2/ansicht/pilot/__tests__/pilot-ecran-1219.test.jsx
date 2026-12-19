// ============================================================
//  V2 · ÉCRANS · pilot (compte 2, fenêtre C2-PILOT) — l'écran « Pilot » pour la Geschäftsführung (concept 17.3, 17.4).
//  ① clé AUS (absente, « aus », « AN », « true », vide, « ein ») : l'hôte rend "" et n'est pas chargé ; l'onglet Übersicht
//    de la Zwilling-Steuerung n'a qu'une ligne existante complétée, gardée par la clé.
//  ② clé AN : Geschäftsführung et Administrator voient le plan EN LECTURE (cinq phases et leur stand lu, arrêt « nicht
//    gemessen », sept jours datés, différences, passage, 15 profils) ; tout autre profil : rien.
//  ③ gardes : pas de <select>, pas de px hors 1px, « Std. » jamais « h », aucun bouton qui écrit, aucun import supabase ni paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest"; import "../../../../../lib/rechte.js"; import "../../../../../lib/fixProfileSicht1216.js";   // A61 : comme l'app, les deux se déposent dans kern/appTor.js (V2Pilot les lit par la porte)
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_PILOT_SCHALTER, v2PilotAn } from "../../../pilot/schalter.js";
import { SCHLUESSEL, schluesselDerPhase } from "../../../pilot/plan.js";
import { V2PilotTor } from "../pilotHost.jsx";
import { V2Pilot, pilotModell } from "../V2Pilot.jsx";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const GF = { drole: "chefin" };
const REF = Object.fromEntries(schluesselDerPhase("referenz").map((s) => [s.key, "an"]));

describe("① clé AUS : rien rendu, rien chargé", () => {
  it.each([[undefined], ["aus"], ["AN"], ["true"], [""], ["ein"]])("valeur %s : V2PilotTor rend \"\"", (v) => {
    karte(v === undefined ? {} : { [V2_PILOT_SCHALTER]: v });
    expect(v2PilotAn()).toBe(false);
    expect(V2PilotTor({})).toBe(null);
    expect(r(h(V2PilotTor))).toBe("");
  });
  it("sans lecteur de carte, ou lecteur qui lève : AUS", () => {
    schalterLeserSetzen(null); expect(v2PilotAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(v2PilotAn()).toBe(false);
  });
  it("Zwilling-Steuerung : une seule ligne existante complétée (onglet Übersicht) et l'import en bas, gardés par la clé", () => {
    const s = lies("src/modules/zwillingRegler/etape7/ReglerSeite.jsx");
    expect(s.match(/<V2PilotTor \/>/g)).toHaveLength(1);
    expect(s).toMatch(/\{ok && tab === "uebersicht" \? <V2PilotTor \/> : null\}/);
    expect(s.match(/import \{ V2PilotTor \} from "\.\.\/\.\.\/v2\/ansicht\/pilot\/pilotHost\.jsx";/g)).toHaveLength(1);
    const L = s.split("\n");
    expect(L.findIndex((l) => l.includes("<V2PilotTor />"))).toBe(L.findIndex((l) => l.includes('tab === "uebersicht" ? <Wahl p={UebersichtPremium}')));
    expect(L.every((l) => !/^\s*import \{ V2PilotTor \}/.test(l))).toBe(true);   // jamais une ligne neuve
  });
});

describe("② clé AN : le plan, en lecture, pour la Geschäftsführung", () => {
  it("Geschäftsführung : titre, cinq phases avec « n von m », arrêt « nicht gemessen », sept jours datés, passage", () => {
    karte({ [V2_PILOT_SCHALTER]: "an", ...REF });
    const s = r(h(V2Pilot, { ich: GF, karte: REF, heute: "2026-12-18" }));
    expect(s).toContain("Pilot · Plan und Stand");
    expect(s).toContain("neu · V2");
    expect(s.match(/data-phase="/g)).toHaveLength(5);
    expect(s).toContain(`${schluesselDerPhase("referenz").length} von ${schluesselDerPhase("referenz").length}`);
    expect(s).toContain("Erreicht: Referenz · als Nächstes: Vergleich");
    expect(s.match(/data-grund="/g)).toHaveLength(5);
    expect(s.match(/nicht gemessen/g).length).toBeGreaterThanOrEqual(5 + 6 + 7);
    expect(s.match(/data-tag="/g)).toHaveLength(7);
    expect(s).toContain("Tag 1 · Mo 21.12.");
    expect(s).toContain("Tag 7 · So 27.12.");
    expect(s).toContain("Pilot bleibt auf Lesen");
    expect(s.match(/<details data-profil="/g)).toHaveLength(15);   // la carte « Schalter je Profil » du plan ; la carte ProfilPilot (concept:v2_pilot_profil_1219, Referenz) a ses lignes <tr data-profil> et son banc
    expect(s).toContain("Lohn und Projekte: manuell, auf Wunsch des Chefs.");
  });
  it("Administrator : le même écran ; carte illisible → « nicht gelesen », jamais un chiffre inventé", () => {
    const s = r(h(V2Pilot, { ich: { drole: "master" }, karte: null, heute: null }));
    expect(s).toContain("Schalter: nicht gelesen.");
    expect(s.match(/nicht gelesen/g).length).toBeGreaterThanOrEqual(6);
    expect(s).toContain("Tag 1");
    expect(s).not.toMatch(/\d+ von \d+/);
  });
  it("saut de phase signalé ; toutes les clés an → Erweiterung, plus de « als Nächstes »", () => {
    const k = { ...REF, "concept:v2_ecran_lage_1217": "an" };
    expect(r(h(V2Pilot, { ich: GF, karte: k, heute: "2026-12-18" }))).toContain("Achtung: spätere Phase teilweise an");
    const alle = Object.fromEntries(SCHLUESSEL.map((x) => [x.key, "an"]));
    const s = r(h(V2Pilot, { ich: GF, karte: alle, heute: "2026-12-18" }));
    expect(s).toContain("Erreicht: Erweiterung");
    expect(s).not.toContain("als Nächstes");
  });
  it.each([["teamleiter"], ["einsatzleiter"], ["lohn"], ["fuhrpark"], ["projektmanager"]])("profil %s : rien", (p) => {
    expect(r(h(V2Pilot, { ich: { drole: p }, karte: REF, heute: "2026-12-18" }))).toBe("");
  });
  it("compte sans profil : rien ; compte à plusieurs profils dont chefin : l'écran (l'union, comme le serveur)", () => {
    expect(r(h(V2Pilot, { ich: null, karte: REF, heute: "2026-12-18" }))).toBe("");
    expect(r(h(V2Pilot, { ich: { drole: "lohn", droles: ["lohn", "chefin"] }, karte: REF, heute: "2026-12-18" }))).toContain("Pilot · Plan und Stand");
  });
  it("le modèle de l'écran est pur et rend la même chose à chaque appel", () => {
    const a = pilotModell({ karte: REF, heute: "2026-12-18" }), b = pilotModell({ karte: REF, heute: "2026-12-18" });
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(a.anhalten.zustand).toBe("nicht gemessen");
  });
});

describe("③ gardes", () => {
  const dateien = ["src/modules/v2/ansicht/pilot/V2Pilot.jsx", "src/modules/v2/ansicht/pilot/pilotHost.jsx", "src/modules/v2/pilot/plan.js", "src/modules/v2/pilot/schalter.js"];
  it("pas de <select>, pas de px hors 1px, « Std. » jamais « h », aucun import supabase ni paie, aucun geste qui écrit", () => {
    for (const f of dateien) {
      const s = lies(f);
      expect(s, f).not.toMatch(/supabase|\/lohn|lohn\.js|woche\.js|AbwesenheitenView|vertretungQuelle|lohnPruefung/i);
      expect(s, f).not.toMatch(/<select|createElement\(["']select/);
      expect(s.replace(/\b1px\b/g, ""), f).not.toMatch(/\d(\.\d+)?px\b/);
      expect(s, f).not.toMatch(/\d\s?h\b(?![-\w])/);
      expect(s, f).not.toMatch(/<button|onClick|\.rpc\(|fetch\(/);
    }
  });
  it("aucun montant ni motif d'absence ni ville à l'écran", () => {
    const s = r(h(V2Pilot, { ich: GF, karte: REF, heute: "2026-12-18" }));
    expect(s).not.toMatch(/€|EUR|krank|urlaub|Wohnort/i);
  });
  it("la fiche existe : Profil en allemand, Rückweg, Empfehlung an, Lohn/Projekte manuell", () => {
    const t = lies("docs/schalter/concept-v2-pilot-1219.md");
    expect(t).toMatch(/\*\*Profil\*\* : Geschäftsführung und Administrator/);
    expect(t).toMatch(/\*\*Rückweg\*\*/);
    expect(t).toMatch(/Empfehlung: an/);
    expect(t).toMatch(/Lohn\/Projekte : manuell, auf Wunsch des Chefs/);
    expect(JSON.parse(lies("src/modules/zwillingRegler/leitstand/fichenIndex.json")).keys[V2_PILOT_SCHALTER]).toBe(true);
  });
});
