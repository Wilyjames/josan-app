// ============================================================
//  PLANSPIEL · WENN-EINS P2 (C2, 22.12.2026, clé planspiel:wenn_eins_optionen_1222) — valeurs calculées À LA MAIN sur _wennEinsWelt.js.
//   ① la clé : AUS → le résultat de P1, module jamais chargé ; ② chaque possibilité et ses chiffres ; ③ effets croisés ;
//   ④ recommandation ; ⑤ maillons ; ⑥ propagation pas à pas (mots sans chiffre) ; ⑦ rien n'est écrit, arrêt dans le temps ; ⑧ l'écran.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { gesamtPruefen } from "../../../v2/szenario/gesamt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { berlinMinuten } from "../../../v2/kern/zeit.js";
import * as M from "../wennEinsModell1222.js";
import * as O from "../wennEinsOptionen1222.js";
import { optionenAn, WENN_EINS_OPTIONEN } from "../wennEins1222.js";
import { WennEins } from "../WennEins1222.jsx";
import { WennEinsOptionen } from "../WennEinsOptionen1222.jsx";
import { weltStand, H, P, LESER, leserMit } from "./_wennEinsWelt.js";

const lies = (p) => fs.readFileSync(path.resolve(__dirname, "../../../../..", p), "utf8");
const person = (k) => M.ereignis("person", P[k]);
const auftrag = (n = 1) => M.ereignis("auftrag", `neu${n}`, { tag: "2026-12-15", uhr: { von: "22:00", bis: "06:00" }, posten: [{ funktion: "150", anzahl: n }] });
const rechnen = async (w) => gesamtPruefen(w);
const spiel = async (E, { stand = weltStand(), leser = LESER, ...o } = {}) => {
  const b = M.basisLesen(stand, { heute: H, profil: "chefin", leser }), r = M.durchspielen(b, E), x = await O.optionenRechnen(b, E, r, { rechnen, ...o });
  return { b, r, x, von: (id) => x.optionen.find((y) => y.id === id), namen: new Map(E.map((e) => [e.id, M.ereignisText(b, e)])) };
};
/** Britta SA-2 (Süd) tient aussi 100 SI ; Carla SA-3 est libre cette nuit-là. */
const mitBeidem = () => { const s = weltStand(); s.sd.mitarbeiter.find((m) => m.id === P.SA2).gesperrteFunktionen = []; s.qualis.push({ maId: P.SA2, name: "Prüfungsschein SIPO", ablauf: "2027-06-30" }); return s; };
/** Une 4e SA libre toute la semaine. */
const mitDora = () => { const s = weltStand(); s.sd.mitarbeiter.push({ id: "p14", name: "Dora SA-4", kuerzel: "K-SA4", gesperrteFunktionen: ["100"] }); s.verf.p14 = { ...s.verf[P.SA3] }; s.qualis.push({ maId: "p14", name: "Prüfungsschein SAKRA", ablauf: "2027-06-30" }); return s; };

beforeEach(() => schalterLeserSetzen(() => ({ "plan.sperre_serveur": "ein" })));
afterEach(() => schalterLeserSetzen(null));

describe("① la clé", () => {
  it("absente = AUS ; le module n'est chargé que par import(), sous la clé", () => {
    expect(optionenAn()).toBe(false); expect(optionenAn((k) => k === WENN_EINS_OPTIONEN)).toBe(true); expect(optionenAn(() => { throw new Error("x"); })).toBe(false);
    const h = lies("src/modules/planspiel1215/host/wennSimulation1221.js");
    expect(h).toContain("optAn() ? await optLaden()"); expect(h).not.toMatch(/from ".*WennEinsOptionen/);
    for (const f of ["WennEins1222.jsx", "wennEinsModell1222.js", "wennEins1222.js"]) expect(lies(`src/modules/planspiel1215/host/${f}`)).not.toMatch(/import .*Optionen1222/);
  });
});

describe("② les possibilités, à la main", () => {
  it("Britta fällt aus : une seule SA libre (Carla) → une seule possibilité, et on le dit", async () => {
    const { x, von } = await spiel([person("SA2")]);
    expect(x.optionen.map((o) => o.id)).toEqual(["ersatz"]);
    expect(von("ersatz").k).toMatchObject({ nichtMoeglich: 0, bestaetigen: 480, geaendert: 1, abgesagt: 0, fiktiv: 0, verlust: 0 });
  });
  it("avec une 2e SA libre : « Ersatz » puis « Anderer Ersatz », l'une avec Carla, l'autre avec Dora", async () => {
    const { x } = await spiel([person("SA2")], { stand: mitDora() });
    expect(x.optionen.map((o) => o.id)).toEqual(["ersatz", "ersatz2"]);
    expect(x.optionen.map((o) => o.r.zeilen.find((z) => z.wo === "Süd").ersatz[0]).sort()).toEqual(["Carla SA-3", "Dora SA-4"]);
    expect(x.optionen[0].empfohlen).toBe(true);
  });
  it("Bernd fällt aus : Plan lassen 16 Std. perdues ; Tausch 8 Std. (Ost, 1 poste) ; Verstärkung 1 × 100 SI, 8 Std. à promettre", async () => {
    const { x, von } = await spiel([person("SI1")]);
    expect(x.optionen.map((o) => o.id)).toEqual(["ersatz", "tausch", "verstaerkung"]);
    expect(von("ersatz").k).toMatchObject({ nichtMoeglich: 960, schichten: 1, bestaetigen: 0, geaendert: 0 }); expect(von("ersatz").name).toBe("Plan lassen");
    expect(von("tausch").k).toMatchObject({ nichtMoeglich: 480, schichten: 1, bestaetigen: 480, geaendert: 1 });
    expect(von("tausch").r.zeilen.map((z) => [z.wo, z.nachher])).toEqual([["Nord", "zu_bestaetigen"], ["Ost", "nicht_moeglich"]]);
    expect(von("verstaerkung").k).toMatchObject({ nichtMoeglich: 0, fiktiv: 480, fiktivPersonen: 1, geaendert: 0, verlust: 480 });
    expect(von("verstaerkung").r.zeilen[0].vorbehalt).toEqual(["Verstärkung 100 SI: Zusage fehlt"]);
    expect(x.tauschMoeglich).toBeGreaterThan(0); expect(x.tauschGeprueft).toBe(x.tauschMoeglich);
  });
  it("3 malades + 1 panne + 1 nouvel Auftrag : 24 Std. / renfort de 3 personnes 24 Std. / refus : 16 Std. + 8 Std. abgesagt", async () => {
    const { x, von } = await spiel([person("SI1"), person("SA1"), person("SA2"), M.ereignis("fahrzeug", "F1"), auftrag()]);
    expect(x.optionen.map((o) => o.id)).toEqual(["ersatz", "verstaerkung", "ablehnen"]);
    expect(von("ersatz").k).toMatchObject({ nichtMoeglich: 1440, schichten: 2, verlust: 1440 });
    expect(von("verstaerkung").k).toMatchObject({ nichtMoeglich: 0, fiktivPersonen: 3, fiktiv: 1440, bestaetigen: 1920 });
    expect(von("verstaerkung").satz).toBe("Von außen gebraucht: 1 × 100 SI, 2 × 150 SA. Die Zusage fehlt noch.");
    expect(von("ablehnen").k).toMatchObject({ nichtMoeglich: 960, abgesagt: 480, abgesagtSchichten: 1, verlust: 1440 });
  });
});

describe("③ effets croisés : un échange change AUSSI les autres maillons", () => {
  it("Britta passe à Nord, Carla la remplace à Süd, où un lit manque alors (2 lits, l'un pris par Britta)", async () => {
    const { b, von } = await spiel([person("SI1")], { stand: mitBeidem() }), t = von("tausch");
    expect(t.k).toMatchObject({ nichtMoeglich: 0, geaendert: 2, bestaetigen: 960, verlust: 0 }); expect(t.empfohlen).toBe(true);
    const [nord, sued] = ["Nord", "Süd"].map((o) => t.r.zeilen.find((z) => z.wo === o));
    expect(nord.ersatz).toEqual(["Britta SA-2"]); expect(sued).toMatchObject({ wechselt: ["Britta SA-2"], ersatz: ["Carla SA-3"], fehlt: ["1 × Bett"] });
    const g = Object.fromEntries(O.glieder(b, t.r).map((y) => [y.id, y]));
    expect(g.personal).toMatchObject({ vorher: "0 Std.", nachher: "0 Std." }); expect(g.bett).toMatchObject({ vorher: "0 Std.", nachher: "16 Std.", mehr: true }); expect(g.bestaetigung.nachher).toBe("16 Std.");
    expect(O.betroffene(b, t.r)).toEqual([{ was: "fällt aus", wer: ["Bernd SI-1"] }, { was: "könnte einspringen", wer: ["Carla SA-3"] }, { was: "würde die Schicht wechseln", wer: ["Britta SA-2"] }]);
  });
});

describe("④ la recommandation", () => {
  it("à heures égales : d'abord sans aide extérieure ; une seule recommandée ; jamais quand il n'y a qu'une possibilité", async () => {
    const a = await spiel([person("SI1")]); expect(a.x.optionen.filter((o) => o.empfohlen).map((o) => o.id)).toEqual(["tausch"]);   // 480 = 480, mais rien n'est promis dehors
    expect((await spiel([person("SA2")])).x.optionen.some((o) => o.empfohlen)).toBe(false);
  });
});

describe("⑤ les maillons", () => {
  it("nouvel Auftrag : 56 → 64 Std. ; matériel jamais demandé → « nicht geprüft », jamais 0 ; sans droit → « keine Berechtigung »", async () => {
    const { b, r } = await spiel([auftrag()]), g = Object.fromEntries(O.glieder(b, r).map((y) => [y.id, y]));
    expect(g.auftrag).toMatchObject({ vorher: "56 Std.", nachher: "64 Std." }); expect(g.material).toEqual({ id: "material", name: "Material", text: "nicht geprüft" });
    const c = await spiel([person("SA2")], { leser: leserMit(["unterkunft"]) }); expect(O.glieder(c.b, c.r).find((y) => y.id === "bett").text).toBe("keine Berechtigung");
  });
});

describe("⑥ la ville, pas à pas", () => {
  it("l'événement, l'Einsatzleitung, les services touchés, la possibilité, le chantier, l'état final ; aucune étiquette ne porte un chiffre", async () => {
    const { b, r, x, von, namen } = await spiel([person("SI1")], { stand: mitBeidem() }), o = { ...von("tausch"), buchstabe: "B" };
    const s = O.stadtSchritte(b, r, namen, o, [{ name: "Süd" }]);
    expect(s.map((y) => y.titel)).toEqual(["Es passiert", "Die Einsatzleitung sieht es", "Teamleiter ist betroffen", "Möglichkeit B: Tausch", "Unterkunft ist betroffen", "Auf den Baustellen", "So steht es danach"]);
    expect(s[1].text).toBe("1 Schicht im Spiel, zusammen 16 Std."); expect(s[6].text).toBe("Keine Schicht bleibt unmöglich.");
    expect(s[1].marken.signal).toEqual({ von: "org.sinne", nach: ["prof.einsatzleiter"] });
    for (const y of s) for (const [wort] of Object.values(y.marken.karte)) expect(wort).not.toMatch(/\d/);
    expect(s[6].marken.karte["prof.einsatzleiter"][1]).not.toBe("rot"); expect(x.optionen.length).toBe(3);
  });
});

describe("⑥b relevé par la recette (ABNAHME, 22.12.)", () => {
  const krank = (k, name) => ({ antraege: [{ id: "a1", typ: "krank", maId: P[k], name, status: "genehmigt", von: "2026-12-14", bis: "2026-12-20" }] });
  it("Britta est DÉJÀ malade dans l'app : la lecture a déjà pris Carla ; la Probe le dit (jamais « Fehlt » sans personne)", async () => {
    const s = weltStand(krank("SA2", "Britta SA-2")), b0 = M.basisLesen(s, { heute: H, profil: "chefin", leser: LESER });
    const { r, x } = await spiel([person("SA2")], { stand: s });
    expect(b0.gelesen).toBe(true); expect(r.zeilen.find((z) => z.wo === "Süd")).toMatchObject({ weg: ["Britta SA-2"], ersatz: ["Carla SA-3"] });
    expect(x.optionen.map((o) => [o.id, o.wer])).toEqual([["ersatz", "Carla SA-3"]]);
  });
  it("déjà malade, deux remplaçantes : des noms de possibilité différents, jamais « Es springen ein: . »", async () => {
    const s = mitDora(); Object.assign(s, krank("SA2", "Britta SA-2")); const { x } = await spiel([person("SA2")], { stand: s });
    expect(new Set(x.optionen.map((o) => o.name)).size).toBe(x.optionen.length); for (const o of x.optionen) { expect(o.satz).not.toMatch(/ein: \./); expect(o.k.geaendert).toBeGreaterThan(0); }
  });
  it("à heures égales, « Absagen » n'est jamais recommandé", async () => {
    for (const E of [[person("SI1"), person("SA1")], [person("SI2"), M.ereignis("fahrzeug", "F1"), M.ereignis("fahrzeug", "F2")], [person("SI3"), person("SA3")]]) {
      const { x } = await spiel(E), e = x.optionen.find((o) => o.empfohlen) || x.optionen[0], min = Math.min(...x.optionen.map((o) => o.k.verlust));
      expect(e.k.verlust).toBe(min); for (const o of x.optionen) if (o.k.abgesagt) { expect(o).toBe(x.optionen.at(-1)); expect(o.satz).toMatch(/Verloren gehen [\d,]+ Std\./); } if (x.optionen.some((o) => o.k.verlust === min && !o.k.abgesagt)) expect(e.k.abgesagt).toBe(0);
    }
  });
});

describe("⑦ rien n'est écrit, et le calcul s'arrête", () => {
  it("l'état de l'app ne bouge pas ; `weiter` faux → on s'arrête et on le dit", async () => {
    const st = weltStand(), avant = JSON.stringify(st); await spiel([person("SI1"), auftrag()], { stand: st }); expect(JSON.stringify(st)).toBe(avant);
    const { x } = await spiel([person("SI1")], { weiter: () => false }); expect(x.optionen.map((o) => o.id)).toEqual(["ersatz"]); expect(x.abgebrochen).toBe(true);
  });
});

describe("⑧ l'écran", () => {
  const bild = async (E, o = {}) => { const { b, r, x, namen } = await spiel(E, o); return renderToStaticMarkup(createElement(WennEinsOptionen, { b, ereignisse: E, r, namen, rechnen, schluessel: "s", start: x, Zeile: ({ z }) => createElement("li", null, z.wo) })); };
  it("côte à côte, une recommandée, les maillons, qui est touché, le bouton de la ville ; aucun id, aucun <select>, px seulement 1px", async () => {
    const h = await bild([person("SI1")]);
    expect(h.match(/data-wo-option=/g)).toHaveLength(3); expect(h.match(/· empfohlen/g)).toHaveLength(1); expect(h).toContain("In der Stadt zeigen"); expect(h).toContain("Nicht berechnet: Fahrgemeinschaft, Leistungsnachweis, Rechnung und Lohn.");
    expect(h.replace(/<style>[\s\S]*?<\/style>/, "").replace(/<[^>]*>/g, " ")).not.toMatch(/\bp\d\d\b|verstaerkung\||undefined|NaN|wenn-neu/); expect(h).not.toContain("<select");
    const q = lies("src/modules/planspiel1215/host/WennEinsOptionen1222.jsx"); expect((q.match(/(\d*\.?\d+)px/g) || []).filter((p) => p !== "1px")).toEqual([]);
  });
  it("une seule possibilité : pas de tableau, la phrase qui dit pourquoi", async () => {
    const h = await bild([person("SA2")]); expect(h).not.toContain("data-wo-option"); expect(h).toContain("Einen anderen Ersatz gibt es nicht.");
  });
  it("sans `Zusatz` (clé AUS) : l'écran de P1, à l'octet", () => {
    const merk = () => ({ ereignisse: [person("SI1")] }), p = { stand: weltStand(), heute: H, jetzt: berlinMinuten(H), profil: "chefin", leser: LESER };
    expect(renderToStaticMarkup(createElement(WennEins, { ...p, merk: merk() }))).toBe(renderToStaticMarkup(createElement(WennEins, { ...p, merk: merk(), Zusatz: null })));
  });
});
