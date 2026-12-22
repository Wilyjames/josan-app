// SIMKERN 1222 — le panneau sous la ville : les droits, les Baustellen cachées, les noms, l'heure du rouge ; rien d'écrit.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../../../../data/backendFlag.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";
import { wochenbildRechnen, wocheBauen, codesKlar } from "../wochenbild.js";
import { firmaRechnen } from "../firma.js";
import { WocheTeil, HeuteTeil } from "../GanzeWoche.jsx";
import teil from "../teil.js";
import { stand, bloecke, kasten, KARTE, MO } from "./_woche.js";

beforeAll(() => _readFromFuerBank(KARTE)); afterAll(() => _readFromFuerBank({}));
const L = (mehr = {}) => ({ profil: "einsatzleiter", gelesen: true, darf: { plan: true, antraege: true, verwaltung: true, personalakte: true, fuhrpark: true, unterkunft: true, material: true }, ...mehr });
// lundi : Ost 14–22, une place SIPO vide ; mardi : Mitte cherche deux SAKRA de plus que l'entreprise n'en a de libres
const welt = () => stand({ blocks: [...bloecke(), kasten("Ost", [[0, "14:00-22:00"]], [["SIPO", null]], [{ funktion: "SIPO", anzahl: 1 }]), kasten("Mitte", [[1, "22:00-06:00"]], [["SAKRA", null], ["SAKRA", null], ["SAKRA", null], ["SAKRA", null]], [{ funktion: "SAKRA", anzahl: 4 }])] });
const eingang = (s = welt(), uhr = "08:00") => ({ stand: s, heute: MO, jetzt: berlinMinuten(MO, uhr) });
const text = (el) => renderToStaticMarkup(el).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("la semaine entière", () => {
  it("à la main : 60 + 7,5 + 30 = 97,5 Std. ; ouvert 37,5 ; Ost se règle, Mitte (équipe indivisible) reste : 30", async () => {
    const { woche } = await wochenbildRechnen(eingang(), { leser: L() });
    expect([woche.zahlen, woche.antwort]).toEqual([{ gesamt: "97,5 Std.", offenHeute: "37,5 Std.", offenDanach: "30 Std." }, "nein"]);
    expect(woche.engpaesse.map((e) => e.text)).toEqual(["Personen fehlen: 30 Std. in 1 Schicht."]);
    expect(woche.baustellen.slice(0, 2).map((b) => [b.baustelle, b.zustand])).toEqual([["Mitte", "offen"], ["Ost", "loesbar"]]);
    const t = text(<WocheTeil w={woche} />);
    expect(t).toMatch(/geht ab jetzt nicht ganz auf/); expect(t).toMatch(/Person p\d: 100 SI auf „Ost“/);
    expect(t).not.toMatch(/undefined|null|NaN|\.\./);
  });
  it("sans droit sur le Wochenplan : aucun chiffre, la raison ; le calcul n'est pas lancé", async () => {
    let n = 0; const e = eingang(); const s = new Proxy(e, { get: (o, k) => { if (k === "stand") n += 1; return o[k]; } });
    const b = await wochenbildRechnen(s, { leser: L({ darf: { plan: false } }) });
    expect([b.woche.gelesen, b.heute, n]).toEqual([false, null, 0]);
    expect(text(<WocheTeil w={b.woche} />)).toMatch(/Keine Berechtigung/);
  });
  it("un Mitarbeiter ne lit aucun nom", async () => {
    const { woche } = await wochenbildRechnen(eingang(), { leser: L({ profil: "mitarbeiter" }) });
    expect(JSON.stringify(woche)).not.toMatch(/Person p\d/);
  });
  it("Wochenplan absent : dit, sans chiffre", () => {
    const w = wocheBauen(firmaRechnen({ stand: null, heute: MO }), { leser: L(), stand: null });
    expect(text(<WocheTeil w={w} />)).toMatch(/Der Wochenplan ist nicht gelesen/);
  });
});

describe("aujourd'hui", () => {
  it("08:00 : Ost est rouge à 14:00, avec le geste ; à 15:00 il est déjà rouge ; Mitte (demain) n'y est pas", async () => {
    const a = (await wochenbildRechnen(eingang(), { leser: L() })).heute, b = (await wochenbildRechnen(eingang(welt(), "15:00"), { leser: L() })).heute;
    expect([a.punkte.map((p) => [p.wo, p.wann]), b.punkte[0].wann]).toEqual([[["Ost", "rot ab 14:00 Uhr"]], "schon rot"]);
    expect(a.punkte[0].geste.length).toBeGreaterThan(5);
    const t = text(<HeuteTeil h={a} />); expect(t).toMatch(/Es fehlt: 100 SI/); expect(t).not.toMatch(/8 Std\. verloren|undefined/);
  });
  it("tout tenu : « Keine Schicht von heute ist rot. »", async () => {
    const h = (await wochenbildRechnen(eingang(stand()), { leser: L() })).heute;
    expect(text(<HeuteTeil h={h} />)).toMatch(/Keine Schicht von heute ist rot/);
  });
  it("le calcul est par tranches : d'abord la semaine, puis la journée ; arrêté, il ne rend plus rien", async () => {
    const folge = []; await wochenbildRechnen(eingang(), { leser: L(), fertig: (b) => folge.push([!!b.woche, b.heute === undefined]) });
    expect(folge).toEqual([[true, true], [true, false]]);
    const nie = []; expect(await wochenbildRechnen(eingang(), { leser: L(), lebt: () => false, fertig: (b) => nie.push(b) })).toBeNull(); expect(nie).toEqual([]);
  });
});
it("une Schicht finie n'est plus à pourvoir : mardi midi, Nord lundi et Ost sont sortis des heures", async () => {
  const { woche } = await wochenbildRechnen({ stand: welt(), heute: MO, jetzt: berlinMinuten("2026-12-22", "12:00") }, { leser: L() });
  expect([woche.zahlen.gesamt, woche.zahlen.offenHeute, woche.baustellen.some((b) => b.baustelle === "Ost")]).toEqual(["75 Std.", "30 Std.", false]);   // 97,5 − 15 − 7,5
});
it("Nachweise nicht lesbar : dit en clair, une lecture qui manque peut cacher des heures ouvertes", async () => {
  const ohne = (await wochenbildRechnen(eingang(), { leser: L() })).woche, mit = (await wochenbildRechnen(eingang({ ...welt(), maDokumente: [], dokumentTypen: [] }), { leser: L() })).woche;
  expect([/Es kann mehr offen sein/.test(text(<WocheTeil w={ohne} />)), /Es kann mehr offen sein/.test(text(<WocheTeil w={mit} />))]).toEqual([true, false]);
});
it("les codes nus deviennent des mots ; les quantités et les heures restent", () => {
  expect(codesKlar("Ersatz einteilen (200); Bett klären")).toBe("Ersatz einteilen (200 HELFER); Bett klären");
  expect(codesKlar("Nachweis für 200 noch nicht geprüft")).toBe("Nachweis für 200 HELFER noch nicht geprüft");
  expect(codesKlar("Es fehlt: 100 SI, 150 SA. 120 Std., 100 Min.")).toBe("Es fehlt: 100 SI, 150 SA. 120 Std., 100 Min.");
});
it("inscrit au registre, sous la ville", () => expect([teil.id, Object.keys(teil.plaetze)]).toEqual(["simkern", ["unter_kette"]]));
