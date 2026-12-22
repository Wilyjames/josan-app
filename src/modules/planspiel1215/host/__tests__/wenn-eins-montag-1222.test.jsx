// ============================================================
//  PLANSPIEL · WENN-EINS P4 (C2, 22.12.2026, clé planspiel:wenn_eins_montag_1222) — le lundi 05:40 → 05:52 (concept 1213, ch. 16).
//  À LA MAIN : Museum 14–22 Uhr = 8 Std. × 2 postes = 16 Std., équipe indivisible ; un seul poste à reconfirmer = 8 Std. ;
//  SI libres le lundi : Eli, Fio, Gio ; Chris est à Brücke à la même heure ; Dani commence mardi 06:00, 8 Std. après 22:00 (< 11 Std.).
//   ① la clé ; ② le récit calculé ; ③ la liste honnête, vérifiée dans le code ; ④ l'écran.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { gesamtPruefen, variante } from "../../../v2/szenario/gesamt.js";
import { _laufZaehler } from "../../../v2/anschluss/echt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { berlinMinuten } from "../../../v2/kern/zeit.js";
import { montagSpielen, montagStand, NICHT_GERECHNET, MONTAG } from "../wennEinsMontag1222.js";
import { montagAn, WENN_EINS_MONTAG } from "../wennEins1222.js";
import * as M from "../wennEinsModell1222.js";
import { WennEinsMontag } from "../WennEinsMontag1222.jsx";
import { WennEins } from "../WennEins1222.jsx";
import { weltStand, H, P, LESER } from "./_wennEinsWelt.js";

const lies = (p) => fs.readFileSync(path.resolve(__dirname, "../../../../..", p), "utf8");
const rechnen = async (w) => gesamtPruefen(w);
/** Les clés de la prod qui changent le jugement (relevé du 22.12.2026) : le récit doit tenir avec et sans. */
const KARTEN = [["sans clé", {}], ["clés de la prod", { "plan.sperre_serveur": "ein", "concept:v2_echte_daten_1217": "an", "concept:v2_perf_1219": "an", "fix:v2_fahrer_echt_1219": "an", "concept:v2_domaenen_alle_1219": "an", "hotfix:abdeckung_1214": "an" }]];
afterEach(() => schalterLeserSetzen(null));

describe("① la clé", () => {
  it("absente = AUS, module chargé par import() seulement", () => {
    expect(montagAn()).toBe(false); expect(montagAn((k) => k === WENN_EINS_MONTAG)).toBe(true);
    const h = lies("src/modules/planspiel1215/host/wennSimulation1221.js"); expect(h).toContain("moAn() ? await moLaden()"); expect(h).not.toMatch(/from ".*Montag1222/);
  });
});

describe("② le récit, calculé", () => {
  for (const [name, karte] of KARTEN) it(`${name} : bereit → 16 Std. en jeu → A Eli, B Fio, C Gio → 8 Std. à confirmer, 16 Std. sans lit → bereit`, async () => {
    schalterLeserSetzen(() => karte);
    const n = _laufZaehler(), { schritte, werte: w } = await montagSpielen(rechnen);
    expect(_laufZaehler()).toBe(n);   // ni le cache ni la Neubewertung de `lauf`
    expect(schritte.map((s) => s.uhr)).toEqual(["05:40", "05:40", "05:41", "05:43", "05:44", "05:52"]);
    expect(w.vorher.map((x) => [x.wo, x.zustand])).toEqual([["Museum", "bereit"], ["Brücke", "bereit"], ["Tunnel", "bereit"]]);
    expect(w.offen).toMatchObject({ wo: "Museum", vorher: "bereit", nachher: "nicht_moeglich", fehlt: ["1 × 100 SI"] }); expect(w.stundenOffen).toBe("16 Std.");
    expect(w.optionen.map((o) => o.r.zeilen.map((z) => [z.wo, z.ersatz]))).toEqual([[["Museum", ["Eli"]]], [["Museum", ["Fio"]]], [["Museum", ["Gio"]]]]);   // une seule ligne : Brücke et Tunnel ne bougent pas
    for (const o of w.optionen) expect(o.k).toMatchObject({ nichtMoeglich: 0, bestaetigen: 480, geaendert: 1 });
    expect(w.g.bett).toMatchObject({ vorher: "0 Std.", nachher: "16 Std." }); expect(w.g.bestaetigung.nachher).toBe("8 Std.");
    expect(w.neu).toBe("eli"); expect(w.nachher.every((x) => x.zustand === "bereit")).toBe(true);
    for (const s of schritte) for (const [wort] of Object.values(s.marken.karte)) expect(wort).not.toMatch(/\d/);
  });
  it("contre-épreuve : le retour au vert n'est pas écrit en dur — sans le lit d'Eli, la semaine relue n'est pas « bereit »", async () => {
    const st = montagStand("eli"); st.unterkuenfte[0].belegungen = st.unterkuenfte[0].belegungen.filter((x) => x.id !== "mb1"); st.unterkuenfte[0].plaetze = 1;
    const b = M.basisLesen(st, { heute: MONTAG, jetzt: berlinMinuten(MONTAG, "05:40"), profil: "chefin", leser: LESER });
    expect((await M.zustaendeAsync(b, rechnen)).find((x) => x.wo === "Museum").zustand).not.toBe("bereit");
  });
});

describe("③ la liste honnête : chaque ligne vérifiée", () => {
  const eintrag = (n) => NICHT_GERECHNET.find(([a]) => a === n);
  it("onze lignes, sans doublon ; aucune ne promet", () => { expect(NICHT_GERECHNET).toHaveLength(11); expect(new Set(NICHT_GERECHNET.map(([a]) => a)).size).toBe(11); });
  it("Geld, Fahrten, Leistungsnachweis : aucun de ces modules n'est importé par le calcul ni par le moteur", () => {
    for (const f of ["src/modules/planspiel1215/host/wennEinsModell1222.js", "src/modules/planspiel1215/host/wennEinsOptionen1222.js", "src/modules/v2/szenario/gesamt.js"]) expect(lies(f).split("\n").filter((l) => /^import/.test(l)).join("\n")).not.toMatch(/lohn|rechnung|kosten|fahrgemeinschaft|leistungsnachweis|\/ln/i);
    for (const n of ["Geld", "Fahrten", "Leistungsnachweis"]) expect(eintrag(n)).toBeTruthy();
  });
  it("Bett : le lit de l'absente reste occupé (Süd : 2 lits, Britta absente, Carla n'en a pas)", () => {
    const b = M.basisLesen(weltStand(), { heute: H, profil: "chefin", leser: LESER }), r = M.durchspielen(b, [M.ereignis("person", P.SA2)]);
    expect(r.zeilen[0].fehlt).toEqual(["1 × Bett"]); expect(eintrag("Bett")).toBeTruthy();
  });
  it("Zeitraum : une Schicht commencée n'est pas jouée ; Funktionen : seulement celles de la semaine", () => {
    const b = M.basisLesen(weltStand(), { heute: H, jetzt: berlinMinuten(H, "23:00"), profil: "chefin", leser: LESER });
    expect(M.auswahl(b, "baustelle").eintraege.map((x) => x.name)).toEqual(["West"]); expect(M.auftragVorgaben(b).funktionen.map((f) => f.id)).toEqual(["100", "150"]);
  });
});

describe("④ l'écran", () => {
  it("l'exercice se dit inventé ; il disparaît dès qu'un vrai événement est choisi ; la liste reste", () => {
    const a = renderToStaticMarkup(createElement(WennEinsMontag, { rechnen })), z = renderToStaticMarkup(createElement(WennEinsMontag, { rechnen, vorfuehren: false }));
    expect(a).toContain("Übungswelt · Personen und Baustellen erfunden"); expect(a).toContain("Vorführen"); expect(z).not.toContain("Vorführen"); expect(z).toContain("Was hier nicht gerechnet wird");
    expect((lies("src/modules/planspiel1215/host/WennEinsMontag1222.jsx").match(/(\d*\.?\d+)px/g) || []).filter((p) => p !== "1px")).toEqual([]);
    const p = { stand: weltStand(), heute: H, jetzt: berlinMinuten(H), profil: "chefin", leser: LESER };
    expect(renderToStaticMarkup(createElement(WennEins, { ...p, merk: {} }))).toBe(renderToStaticMarkup(createElement(WennEins, { ...p, merk: {}, Unten: null })));
  });
  it("le moteur ne garde rien d'un calcul à l'autre (copie JSON)", () => { const w = { engagements: [], personal: {} }, c = variante(w, {}); c.engagements.push(1); expect(w.engagements).toEqual([]); });
});
