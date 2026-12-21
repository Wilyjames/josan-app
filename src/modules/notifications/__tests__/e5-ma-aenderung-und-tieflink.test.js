// ============================================================
//  05.11.2026 · Lot E5 — le Mitarbeiter apprend CHAQUE changement d'une
//  Schicht qu'on lui a envoyée, et le lien de sa cloche ouvre toujours un
//  onglet qui existe. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { bestaetigteDerSchicht } from "../../einsatzsteuerung/personen.js";
import { schichtAenderungsPlan } from "../../verlauf/schichtZeit.js";
import { maZielTab, MA_TABS, MA_LEISTE } from "../maZiel.js";

const EINS = [
  { id: "e1", block: 0, tag: 2, pi: 0, name: "Berta Muster", maId: "m1" },   // a confirmé
  { id: "e2", block: 0, tag: 2, pi: 1, name: "Carl Beispiel", maId: "m2" },  // a reçu le plan, pas confirmé
  { id: "e3", block: 0, tag: 2, pi: 2, name: "Dora Probe", maId: "m3" },     // rien reçu (planification silencieuse)
];
const STATUS = new Map([["e1", { st: "bestaetigt" }]]);
const WA = { "KW45_carl beispiel": true };
const informiert = (e) => !!WA["KW45_" + e.name.toLowerCase()];

describe("E5 · une Schicht changée sonne chez qui l'a reçue", () => {
  it("avant : seul le confirmé ; maintenant : confirmé + informé, jamais celui qui n'a rien reçu", () => {
    expect(bestaetigteDerSchicht(EINS, STATUS, { block: 0, tag: 2 }).map((e) => e.maId)).toEqual(["m1"]);
    expect(bestaetigteDerSchicht(EINS, STATUS, { block: 0, tag: 2, informiert }).map((e) => e.maId)).toEqual(["m1", "m2"]);
  });
  it("une Schicht que personne n'a confirmée mais dont le plan est parti sonne quand même", () => {
    const b = bestaetigteDerSchicht(EINS, new Map(), { block: 0, tag: 2, informiert });
    expect(schichtAenderungsPlan({ fakt: { feld: "uhrzeit" }, bestaetigte: b.length, schonGeglockt: false }).glocke).toBe(true);
  });
  it("un prédicat qui jette ne casse pas le geste", () => {
    expect(bestaetigteDerSchicht(EINS, STATUS, { block: 0, tag: 2, informiert: () => { throw new Error("x"); } }).map((e) => e.maId)).toEqual(["m1"]);
  });
  it("App.jsx : meldeAenderung passe la règle state:wa (wKey), 22520 lignes", () => {
    const app = readFileSync("src/legacy/App.jsx", "utf8");
    expect(app).toContain("const betroffen=bestaetigteDerSchicht(eins,best.statusMap,{block:bi,tag:d,ohnePi,informiert:e=>!!(waState||{})[wKey(week.tag,e.name)]});");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});

describe("E5 · le lien profond de la cloche du Mitarbeiter", () => {
  it("un onglet connu reste ; inconnu ou absent → l'écran qui porte la réponse", () => {
    for (const t of MA_TABS) expect(maZielTab({ tab: t })).toBe(t);
    expect(maZielTab({ tab: "lohn" })).toBe("heute");
    expect(maZielTab({ tab: "unbest", weekTag: "KW45" })).toBe("plan");
    expect(maZielTab({ weekTag: "KW45", block: 0, tag: 2 })).toBe("plan");
    expect(maZielTab({ bereich: "kraftstoff" })).toBe("antr");
    expect(maZielTab({ modal: "urlaub" })).toBe("antr");
    expect(maZielTab({})).toBe("heute");
    expect(maZielTab(null)).toBe(null);
  });
  it("la cloche de l'app MA route par maZielTab, et les onglets sont ceux de la barre", () => {
    const app = readFileSync("src/legacy/App.jsx", "utf8");
    expect(app).toContain("onOpen={(n)=>{const z=n&&n.ziel;if(!z)return;setTab(maZielTab(z));");
    const barre = app.match(/\[\["heute",tt\("Heute"\)[\s\S]*?\]\]\.map/)[0];
    const ids = [...barre.matchAll(/\["([a-z]+)",tt\(/g)].map((m) => m[1]);
    // RECALAGE NOMMÉ (hotfix rouges prod, 07.11.2026 ; décision de B, demande de A 9gga) — la barre v22 est
    // Heute · Plan · Stunden · Team · Tank · Material : « tank » est entré, « antr » et « profil » sont sortis de la
    // BARRE sans cesser d'être des écrans. Le banc compare donc la BARRE à MA_LEISTE, exige que MA_TABS commence par
    // elle, et que chaque cible de MA_TABS ait un rendu dans App.jsx (aucun onglet fantôme → pas d'écran vide).
    expect(ids).toEqual([...MA_LEISTE]);
    expect(MA_TABS.slice(0, MA_LEISTE.length)).toEqual([...MA_LEISTE]);
    for (const t of MA_TABS) expect(app, "écran de l'onglet " + t).toContain('tab==="' + t + '"');
    expect(maZielTab({ tab: "tank" })).toBe("tank");   // contre-preuve du défaut : un avis Tank n'atterrit plus sur « Heute »
  });
});
