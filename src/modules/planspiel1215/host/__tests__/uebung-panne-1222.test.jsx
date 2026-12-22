// C2-KONZEPT-RESTE P9 · 22.12.2026 — banc de planspiel:uebung_panne_1222 (concept V2, R15 à R18). Semaine INVENTÉE de SIM-KERN, rien n'est lu ni écrit.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { berlinMinuten } from "../../../v2/kern/zeit.js";
import { DI, SUED, voll, KARTE } from "../plan1222/simkern/__tests__/_woche.js";
import { basisLesen } from "../wennEinsModell1222.js";
import { PIEDS, piedFuer } from "../innenPied1221.js";
import * as PIED from "../pied1221/uebungPanne.js";
import ZUORDNUNG from "../../lesen/innen/zuordnung.gen.json";
import { PANNEN, uebungsSchichten, uebungSpielen } from "../uebungPanne1222.js";
import { UEBUNG_ORTE, UEBUNG_SCHALTER, uebungPanneAn } from "../uebungPanneOrt1222.js";
import { UebungErgebnis, UebungPanne } from "../UebungPanne1222.jsx";

const HOST = resolve(__dirname, "..");
const alles = { darf: { plan: true, fuhrpark: true, unterkunft: true, verwaltung: true }, sieht: () => true };
beforeEach(() => { schalterLeserSetzen(() => ({ ...KARTE })); });
afterEach(() => { schalterLeserSetzen(null); });
const stand = voll(), basis = (leser = alles, st = stand) => basisLesen(st, { heute: DI, jetzt: berlinMinuten(DI, "06:00"), profil: "chefin", leser });
const text = (x) => renderToStaticMarkup(x).replace(/<style>.*?<\/style>/s, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const geste = (r, k) => r.gesten.find((g) => g.key === k);

describe("clé et lieux", () => {
  it("AUS : aucun pied ; AN : les deux lieux ; la fiche dit le retour", () => {
    expect(uebungPanneAn(() => "an")).toBe(false); expect(PIEDS).toContain(PIED);
    for (const o of UEBUNG_ORTE) { expect(ZUORDNUNG.elemente[o].domaene).toBeTruthy(); expect(piedFuer(o, { an: () => false })).toBeNull(); expect(piedFuer(o, { an: (k) => k === UEBUNG_SCHALTER }).pied).toBe(PIED); }
    expect(PIED.passt("g4")).toBeNull();
    expect(readFileSync(resolve(HOST, "../../../../docs/schalter/planspiel-uebung-panne-1222.md"), "utf8")).toMatch(/\*\*Rückweg\*\*[^\n]*identique/);
  });
});

describe("le choix : une vraie Schicht, avec son véhicule et sa maison", () => {
  it("seule la Schicht qui a un véhicule se joue ; sans droit, rien", () => {
    const w = uebungsSchichten(basis());
    expect(w.schichten.map((s) => [s.id, s.fahrzeug.name, s.haus && s.haus.name])).toEqual([[SUED, "XX-1", "Haus Süd"]]);
    expect(uebungsSchichten(basis({ ...alles, darf: { plan: true } })).grund).toMatch(/Fuhrpark: keine Berechtigung/);
    expect(uebungsSchichten(basis({ darf: {} })).schichten).toEqual([]);
    expect(uebungsSchichten(basis(alles, null)).grund).toMatch(/nicht gelesen/);
  });
});

describe("les quatre pannes", () => {
  const spiel = async (id) => { const b = basis(); return uebungSpielen(b, uebungsSchichten(b).schichten[0], id); };
  it("R15 : véhicule retiré → lui et ce qui en dépend s'arrêtent, le lit continue, rien n'est réservé", async () => {
    const r = await spiel("weg");
    expect([geste(r, "fahrzeug").ton, geste(r, "fahrt").ton, geste(r, "bett").ton]).toEqual(["rot", "rot", "offen"]);
    expect([r.gesendet, r.reserviert]).toEqual([0, 0]);
    expect(r.schritte[2].text).toContain("2 von 4 Schritten");
    expect(r.folge.stunden).toBe(900); expect(r.folge.text).toContain("15 Std.");   // 2 personnes × 7,5 Std. : SIM-KERN compte sans la pause
  });
  it("R16 : deux responsables → une réservation, le second apprend pourquoi, une autre voiture est calculée", async () => {
    const r = await spiel("zwei");
    expect(r.reserviert).toBe(1); expect(geste(r, "fahrzeug").wort).toBe("abgelehnt"); expect(geste(r, "fahrt").ton).toBe("warnt");
    expect(r.schritte[2].text).toContain("schon vergeben"); expect(r.schritte[3].titel).toBe("Neu gerechnet"); expect(r.schritte[3].text).toContain("XX-2 statt XX-1");
  });
  it("R17 : véhicule obtenu, lit refusé → le véhicule reste, l'arrivée attend, rien n'est redemandé", async () => {
    const r = await spiel("bett");
    expect([geste(r, "fahrzeug").wort, geste(r, "bett").wort, geste(r, "anreise").ton]).toEqual(["erledigt", "abgelehnt", "warnt"]);
    expect([r.gesendet, r.reserviert]).toEqual([1, 1]); expect(text(<UebungErgebnis r={r} />)).toContain("nicht noch einmal angefragt");
  });
  it("R18 : réponse perdue → on regarde d'abord ; un envoi, une réservation", async () => {
    const r = await spiel("netz");
    expect([r.gesendet, r.reserviert]).toEqual([1, 1]); expect(geste(r, "fahrzeug").wort).toBe("erledigt"); expect(r.schritte[2].text).toContain("hat die Zuteilung schon");
  });
  it("Schicht déjà incomplète : placée après, et la panne ne se mélange pas avec l'ancien trou", async () => {
    const weeks = JSON.parse(JSON.stringify(stand.weeks)); weeks[0].blocks[1].soll.push({ funktion: "BUEP", anzahl: 1 });
    const b = basis(alles, { ...stand, weeks }), s = uebungsSchichten(b).schichten[0]; expect(s.luecke).toBe(true);
    const r = await uebungSpielen(b, s, "weg"); expect(r.folge.text).toContain("schon vorher nicht vollständig"); expect(r.schritte[3].text).not.toMatch(/BÜP|BUEP|Bett/);
  });
  it("sans maison, la panne du lit ne se joue pas ; l'état de l'app n'est jamais touché", async () => {
    const vorher = JSON.stringify(stand), b = basis(alles, { ...stand, unterkuenfte: [] }), s = uebungsSchichten(b).schichten[0];
    expect(s.haus).toBeNull(); expect(await uebungSpielen(b, s, "bett")).toBeNull();
    for (const p of PANNEN) await spiel(p.id);
    expect(JSON.stringify(stand)).toBe(vorher);
  });
});

describe("l'écran", () => {
  it("dit que c'est un exercice ; pas de liste déroulante, pas de px sauf 1px, aucune porte réelle", () => {
    const t = text(<UebungPanne stand={stand} heute={DI} jetzt={berlinMinuten(DI, "06:00")} leser={alles} />);
    expect(t).toContain("Nichts wird reserviert, gesendet oder gespeichert"); expect(t).toContain("Haus Süd"); expect(t).not.toMatch(/planspiel:|R1\d/);
    const vue = readFileSync(resolve(HOST, "UebungPanne1222.jsx"), "utf8"), modell = readFileSync(resolve(HOST, "uebungPanne1222.js"), "utf8");
    expect(vue).not.toMatch(/<select/); expect((vue.match(/\d*\.?\d+px/g) || []).filter((x) => x !== "1px")).toEqual([]);
    expect(modell + vue).not.toMatch(/supabase|sSet|repository|speicher\.js|fetch\(/);
  });
});
