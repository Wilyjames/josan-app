// ============================================================
//  V2-MZ · LOT C · F (E1-374, E1-179) — les pièces du parcours entier, hors navigateur (le parcours lui-même :
//  warum-parcours-1218-chromium.test.js) : le point de départ retenu quand « Warum? » est quitté par la navigation, rouvert
//  une fois au retour à la même adresse ; « Dossier schließen » dépile jusqu'à son propre point ; hôte V2LageKopf.jsx.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_WARUM } from "../schalter.js";
import { V2_ECRAN_LAGE } from "../../schalter.js";
import { merken, pileTiefe, offenVerlassen, wiederOffen, wiederDa, verlassenVergessen, stelleHier, _pileLeeren } from "../ruecksprung.js";
import { useWochenplanRueck } from "../DossierWarum.jsx";
import { V2LageKopf } from "../../V2LageKopf.jsx";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const BASIS = "80b7e6fb5a";   // reprise/pose-1217-l au départ du Lot C
const amBasis = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 });
afterEach(() => { schalterLeserSetzen(null); _pileLeeren(); });
const fenster = (pfad) => { const f = { location: { pathname: pfad, search: "" } }; f.gehe = (p) => { const [a, b = ""] = p.split("?"); f.location = { pathname: a, search: b ? `?${b}` : "" }; }; return f; };

describe("① le point de départ retenu par la navigation", () => {
  it("quitté par la navigation, revenu à la même adresse : rouvert une fois", () => {
    const f = fenster("/lage");
    const von = stelleHier(f);
    f.gehe("/plan/kw51-2026?v2fall=x");
    expect(offenVerlassen("v2-b", von, f)).toBe(true);
    expect(wiederOffen("v2-b", f)).toBe(false);          // ailleurs : rien
    f.gehe("/lage");
    expect(wiederDa(["v2-a", "v2-b"], f)).toBe(true);
    expect(wiederOffen("v2-a", f)).toBe(false);          // un autre cas : rien
    expect(wiederOffen("v2-b", f)).toBe(true);
    expect(wiederOffen("v2-b", f)).toBe(false);          // une seule fois
    expect(wiederDa(["v2-b"], f)).toBe(true);            // la liste reste dépliée tant que le cas est ouvert
    verlassenVergessen(f);                               // « Zurück zum Verdikt »
    expect(wiederDa(["v2-b"], f)).toBe(false);
  });
  it("fermé sur place (même adresse) : rien n'est retenu", () => {
    const f = fenster("/lage");
    expect(offenVerlassen("v2-b", "/lage", f)).toBe(false);
    expect(wiederDa(["v2-b"], f)).toBe(false);
  });
  it("sans fenêtre, sans id, sans adresse : rien, ne lève jamais", () => {
    expect(offenVerlassen("v2-b", "/lage", null)).toBe(false);
    expect(offenVerlassen("", "/lage", fenster("/x"))).toBe(false);
    expect(wiederOffen("v2-b", null)).toBe(false);
    expect(wiederDa(["v2-b"], null)).toBe(false);
    expect(stelleHier(null)).toBe("");
  });
});

describe("② « Dossier schließen » dépile jusqu'à son propre point", () => {
  it("un « Warum? » ouvert dans le dossier (arrivée par le lien) se ferme avec lui : la ligne de départ revient", async () => {
    schalterLeserSetzen(() => ({ [V2_WARUM]: "an" }));
    merken({ anker: "warum:v2-b", auswahl: "v2-b" });                // la Lage
    let auf = "B", dossier = false;
    const W = useWochenplanRueck({ auf, setAuf: (x) => { auf = x; }, dossier, setDossier: (x) => { dossier = x; } });
    W.hin();                                                         // wochenplan:B
    expect(dossier).toBe(true);
    merken({ anker: "warum:v2-b", auswahl: "v2-b" });                // dans le dossier : « Warum? » arrivé par le lien
    const W2 = useWochenplanRueck({ auf, setAuf: (x) => { auf = x; }, dossier: true, setDossier: (x) => { dossier = x; } });
    W2.zu();
    expect(dossier).toBe(false);
    expect(auf).toBe("B");                                           // et non l'id du verdict
    expect(pileTiefe()).toBe(1);                                     // le point de la Lage reste
  });
});

describe("③ hôte V2LageKopf.jsx", () => {
  it("une ligne existante complétée (l'import et la ligne de la liste), aucune ligne ajoutée", () => {
    const p = "src/modules/v2/ansicht/V2LageKopf.jsx";
    const neu = lies(p), alt = amBasis(p);
    expect(neu.split("\n").length).toBe(alt.split("\n").length);
    // C 19.12 : V2LageKopf a depuis été complété par d'autres lots (C2-MONTAGES F33 7c62bc90a8, audit-04-05 eb93563eca, tafel
    // 49c83d489b), lignes complétées elles aussi. Le contrôle porte donc sur le commit du lot (48b34b50f5) : son diff sur ce
    // fichier = exactement les deux compléments ; et les deux sont toujours là, une fois chacun (nombre de lignes : base ci-dessus).
    const K = [' import { wiederDa } from "./warum/ruecksprung.js";', " || wiederDa(verdikte.map((x) => x.id))"];
    const vor = execFileSync("git", ["show", `48b34b50f5^:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 });
    const lot = execFileSync("git", ["show", `48b34b50f5:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 });
    expect(K.reduce((t, k) => t.replace(k, ""), lot) === vor ? "" : "48b34b50f5 change V2LageKopf.jsx au-delà du complément").toBe("");
    for (const k of K) expect(neu.split(k).length - 1, k).toBe(1);
  });
  it.each([[undefined], ["aus"], ["an"]])("clé warum %s, rien retenu : la Lage est rendue comme avant (liste repliée)", (v) => {
    schalterLeserSetzen(() => ({ [V2_ECRAN_LAGE]: "an", ...(v === undefined ? {} : { [V2_WARUM]: v }) }));
    const html = r(h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-14" }));
    expect(html).toContain("data-v2-verdikte");
    expect(html).not.toMatch(/<details data-v2-verdikte="" open/);
  });
});
