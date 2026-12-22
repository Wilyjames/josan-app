// AU-7.6 (C4, 22.12) : une personne qui va à sa Schicht planifiée n'est pas « libre » pour la suivante, même si son dossier y est bloqué.
// Dora tient 150 SA ; le plan l'a mise en 100 SI (fonction bloquée pour elle) la nuit qui finit deux heures avant West, Do 17.12. 08:00.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { personalPruefen } from "../../../v2/personal/motor.js";
import * as M from "../wennEinsModell1222.js";
import { ruheAchtung } from "../plan1222/hand/planPorten.js";
import { handPlan } from "../plan1222/hand/index.js";
import { falscheWelt, ZELLE } from "../plan1222/hand/__tests__/_falsch.js";
import { weltStand, H, P, LESER } from "./_wennEinsWelt.js";

const mitDora = (nacht) => {   // nacht : jour (0 = lundi) où la nuit 22:00–06:00 de Dora commence
  const s = weltStand(), b = JSON.parse(JSON.stringify(s.week.blocks[2]));
  s.sd.mitarbeiter.push({ id: "p14", name: "Dora SA-4", kuerzel: "K-SA4", gesperrteFunktionen: ["100"] });
  s.verf.p14 = { ...s.verf[P.SA3] }; s.qualis.push({ maId: "p14", name: "Prüfungsschein SAKRA", ablauf: "2027-06-30" });
  b.titles = b.titles.map((_, i) => (i === nacht ? "Ufer" : "")); b.days = b.days.map((_, i) => (i === nacht ? { uhrzeit: "22:00-06:00" } : {}));
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, i) => (i === nacht ? { gemeldet: "Dora SA-4", maId: "p14", funktion: "SIPO" } : {})) }];
  for (const k of [P.SA1, P.SA2]) s.verf[k] = { ...s.verf[k], "2026-12-17": "nein" };   // seule Dora pourrait venir
  s.week.blocks.push(b); return s;
};
const west = (stand) => {
  const b = M.basisLesen(stand, { heute: H, profil: "chefin", leser: LESER }), r = M.durchspielen(b, [M.ereignis("person", P.SA3)]);
  const [id, x] = [...r.roh.je].find(([, y]) => y.weg.includes(P.SA3)), v = r.roh.g.personal.verdikte.find((y) => y.engagementId === id);
  return { b, r, ersatz: x.ersatz, dora: v.detail.teams.flatMap((t) => t.posten).filter((p) => p.funktion === "150").flatMap((p) => p.kandidaten).find((k) => k.ressourceId === "p14") };
};
beforeEach(() => schalterLeserSetzen(() => ({ "plan.sperre_serveur": "ein" })));
afterEach(() => schalterLeserSetzen(null));

describe("« Wenn? » : le repos après une Schicht planifiée", () => {
  it("nuit jusqu'à 06:00, West à 08:00 : jamais proposée, et le motif est le repos", () => {
    const { ersatz, dora } = west(mitDora(2));
    expect(ersatz).toEqual([]); expect(dora.zulaessig).toBe(false); expect(dora.gruende).toContain("RUHE");
  });
  it("nuit finie la veille (26 h de repos) : proposée comme avant", () => {
    const { ersatz, dora } = west(mitDora(1));
    expect(ersatz).toEqual(["p14"]); expect(dora.zulaessig).toBe(true);
  });
});

describe("le moteur : `planZaehlt`", () => {
  const seg = (von, bis) => ({ von: von * 60, bis: bis * 60 }), A = { gueltig: [seg(0, 1000)] };
  const x = (plan, extra = {}) => personalPruefen({ regeln: extra, quellen: {},
    bedarfe: [["n", 22, 30], ["m", 24, 32], ["t", 32, 40]].map(([engagementId, v, b]) => ({ engagementId, segment: seg(v, b), posten: [{ funktion: engagementId === "n" ? "SI" : "SA", anzahl: 1 }] })),
    ressourcen: [{ typ: "person", id: "d", verfuegbar: [], eigenschaften: { funktionen: { SA: A } } }],
    zuteilungen: plan.map((e) => ({ ressourceId: "d", engagementId: e, segment: { n: seg(22, 30), m: seg(24, 32) }[e], rolle: e === "n" ? "SI" : "SA" })) }).zuteilungen.map((z) => z.engagementId);
  it("absent : la sortie d'aujourd'hui ; présent : ni la Schicht qui chevauche, ni celle sans repos", () => {
    expect(x(["n"])).toHaveLength(1); expect(x(["n"], { planZaehlt: true })).toEqual([]);
  });
  it("inscrite deux fois à la même heure : elle garde un de ses postes, elle ne part pas sur un troisième", () => {
    expect(x(["n", "m"], { planZaehlt: true })).toEqual(["m"]);
  });
  it("rien de rouvert : rien ne change", () => { expect(x(["m"], { planZaehlt: true })).toEqual(x(["m"])); });
});

describe("la phrase lue avant le « Ja »", () => {
  const woche = weltStand().week, block = 3, pi = 1, basis = { week: woche, block, tag: 3, pi, wochen: [woche], feld: "abgerechnet" };   // West, Do 08:00, la ligne de SA3
  const mit = (tag, uhr) => { const w = JSON.parse(JSON.stringify(woche)); w.blocks[0].titles[tag] = "Ufer"; w.blocks[0].days[tag] = { uhrzeit: uhr }; w.blocks[0].pers.push({ perDay: Array.from({ length: 7 }, (_, i) => (i === tag ? { gemeldet: "Dora", funktion: "SAKRA" } : {})) }); return w; };
  it("ruheAchtung : nuit jusqu'à 06:00 puis 08:00 → averti ; 26 h de repos → rien", () => {
    const eng = mit(2, "22:00-06:00"), weit = mit(1, "22:00-06:00");
    expect(ruheAchtung({ ...basis, week: eng, wochen: [eng], name: "Dora" })).toBe("Achtung: Dora hat dann weniger als 11 Stunden Ruhe zwischen zwei Schichten.");
    expect(ruheAchtung({ ...basis, week: weit, wochen: [weit], name: "Dora" })).toBe("");
  });
  it.each([["plan.besetzen", { name: "Berta Muster", maId: "m2", statt: "Anton Beispiel" }], ["plan.ersatz", { abwesender: "Anton Beispiel", ersatz: "Berta Muster", ersatzMaId: "m2" }]])("%s : la phrase la porte, et seulement quand il y a quelque chose à dire", async (art, werte) => {
    const satz = async (text) => { const x = falscheWelt(), alt = x.p.einplanen; const p = { ...x.p, einplanen: async () => ({ ...(alt ? await alt() : {}), ruheAchtung: () => text }) }; return (await handPlan([{ id: "a", art, werte: { ...ZELLE, ...werte } }], { porten: p })).schritte[0].satz; };
    expect(await satz("Achtung: Ruhe.")).toMatch(/\. Achtung: Ruhe\.$/); expect(await satz("")).not.toContain("Achtung");
  });
});
