// RETEST l.216 (audit plan, banc d'A.chef-lib m2/audit-plan-1111 alt-retest216-vt15, version VERTE, partie RETEST seule) :
// l'indicateur « Schicht prête » (lib/bereitschaft.js) sait proposer un conducteur, mais l'appel du Wochenplan
// ne lui passait jamais `fahrerKandidaten`. Patch A.chef-lib : la source est la Schicht elle-même — les gens sans
// auto, planifiables et présents. La partie VT2609 #15 (adresseNachUmbenennen) est une correction de lib
// (a/l-audit-mix-1111) : elle n'est pas ici.
//
// T44 · 41 P44, M3.ma-b, 16.11.2026 — CE QUI CHANGE PAR RAPPORT AU DÉPÔT DE LIGNES.
// La ligne posée dit un mot de plus que celle de `travail/M4/lignes/T41/P44.txt` :
// la liste ne se remplit QUE derrière `read_from["planung:fahrer_kandidaten"]`,
// livrée ÉTEINTE. Raison : l'infobulle de la pastille « ⚙ … % » gagne sinon une
// phrase qu'elle n'avait pas (« möglich: … », des noms de personnes) — c'est un
// changement visible, et la maison les livre éteints.
// La clé ne pouvait PAS se poser dans `lib/bereitschaft.js` : trois bancs d'autres
// couloirs (lauf500.familie01 ④, vt2609-15, et le témoin ci-dessous) donnent
// `fahrerKandidaten` au module en direct et attendent la proposition. Le module
// reste donc intact ; la porte est à l'appel, dans App.jsx.
// Les trois essais du dépôt décrivent la position ALLUMÉE et sont gardés mot pour
// mot ; le quatrième tient la position ÉTEINTE. Aucune assertion retirée.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { schichtBereitschaft } from "../../lib/bereitschaft.js";

const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

//  Le fragment posé appelle `authSchalterAn` — un nom du module, pas de la
//  Schicht. Le banc du dépôt jouait le fragment avec trois noms ; il en reçoit
//  un quatrième, qui EST l'interrupteur. C'est le seul ajout au harnais.
const fragment = () => {
  const m = app.match(/ersatzKandidaten:ersatz,unterkunftFrei:ukFrei,fahrerKandidaten:(leute\.filter\(.*?\)\.filter\(Boolean\)),/);
  expect(m, "fahrerKandidaten après unterkunftFrei").toBeTruthy();
  const isX = (v) => v === "x" || v === "X";
  const clean = (s) => String(s || "").trim();
  const leute = [
    { pd: { gemeldet: "P-Ohne Auto" } },
    { pd: { gemeldet: "P-Mit Auto", auto: "x" } },
    { pd: { gemeldet: "P-Gesperrt" }, nichtPlanbar: "gesperrt" },
    { pd: { gemeldet: "P-Krank" }, abwesend: "AU" },
    { pd: { gemeldet: "P-Gemeldet", abgerechnet: "P-Abgerechnet" } },
    { pd: {} },
  ];
  return (an) => new Function("leute", "isX", "clean", "authSchalterAn", `return ${m[1]};`)(
    leute, isX, clean, (k) => k === "planung:fahrer_kandidaten" && an);
};

describe("RETEST l.216 — Bereitschaft sans fahrerKandidaten", () => {
  it("le module propose un conducteur quand on le lui donne (témoin)", () => {
    const base = { personen: [{ name: "A", funktion: "150 SA", bestaetigt: true }], zeitOk: true,
      fahrer: { noetig: true, vorhanden: false }, fahrgemeinschaft: "unnoetig", unterkunft: { fehlt: 0, pruefen: 0 },
      material: { geplant: 0, problem: 0 }, stundenBisStart: null, ersatzKandidaten: [], unterkunftFrei: 0, hinweise: [] };
    const r = schichtBereitschaft({ ...base, fahrerKandidaten: ["Fahrer Fiktiv"] });
    expect(JSON.stringify(r.offen)).toContain("Fahrer Fiktiv");
  });
  it("l'appel du Wochenplan passe fahrerKandidaten", () => {
    const i = app.indexOf("schichtBereitschaft({");
    expect(i).toBeGreaterThan(0);
    expect(app.slice(i, i + 900)).toContain("fahrerKandidaten");
  });
  it("la source est la Schicht : sans auto, planifiable, présent", () => {
    expect(fragment()(true)).toEqual(["P-Ohne Auto", "P-Abgerechnet"]);
  });
});

describe("T44 P44 · ÉTEINT (défaut) : l'infobulle est exactement celle d'aujourd'hui", () => {
  it("clé absente : la liste reste vide, donc aucune phrase « möglich: … »", () => {
    expect(fragment()(false)).toEqual([]);
  });
  it("le module, sans candidats, ne propose rien — l'écran d'avant, au mot près", () => {
    const base = { personen: [{ name: "A", funktion: "150 SA", bestaetigt: true }], zeitOk: true,
      fahrer: { noetig: true, vorhanden: false }, fahrgemeinschaft: "unnoetig", unterkunft: { fehlt: 0, pruefen: 0 },
      material: { geplant: 0, problem: 0 }, stundenBisStart: null, ersatzKandidaten: [], unterkunftFrei: 0, hinweise: [] };
    const f = schichtBereitschaft({ ...base, fahrerKandidaten: [] }).checks.find((c) => c.bereich === "fahrer");
    expect(f.ok).toBe(false);
    expect(f.loesung).toBe(null);
  });
  it("la clé est nommée dans la ligne posée, pas dans lib/bereitschaft.js", () => {
    expect(app).toContain('fahrerKandidaten:leute.filter(x=>authSchalterAn("planung:fahrer_kandidaten")');
    expect(readFileSync(new URL("../../lib/bereitschaft.js", import.meta.url), "utf8"))
      .not.toContain("planung:fahrer_kandidaten");
  });
});
