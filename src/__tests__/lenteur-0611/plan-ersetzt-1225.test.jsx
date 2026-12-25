// planung:plan_ersetzt_ungelesen_1225 — par la vraie porte « Plan senden » : AUS empile comme avant ; AN un seul plan non lu par homme et par semaine, l'ancien gardé dedans. DONNÉES INVENTÉES.
import { afterEach, beforeEach, expect, it } from "vitest";
import { renderToStaticMarkup as html } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { unpackWeek } from "../../lib/woche.js";
import { planAnAlleSenden } from "../../modules/einsatzsteuerung/planSenden.js";
import { PLAN_ERSETZT, planVorher } from "../../lib/planErsetzt1225.js";
import PlanVorher from "../../modules/mitteilungen/components/PlanVorher.jsx";

const zelle = (n, id) => ["300", n, "", "", id, ""];
const woche = (uhr, tag = "02.11-08.11.26", mo = "2026-11-02T00:00:00") => unpackWeek({ tag, monday: mo, blocks: [{ a: "Probe-1", rn: "", t: ["", "", "Probe-1", "", "", "", ""],
  d: [null, null, [uhr, "Kunde"], null, null, null, null], p: [[null, null, zelle("Paul Test", "m05"), null, null, null, null], [null, null, zelle("Rita Test", "m06"), null, null, null, null]], m: [] }] });
const STAMM = { mitarbeiter: [{ id: "m05", name: "Paul Test" }, { id: "m06", name: "Rita Test" }] };
let msgs;
const senden = (week) => planAnAlleSenden({ week, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [week], setMsgs: (f) => { msgs = f(msgs); return Promise.resolve(true); },
  setWaState: () => {}, toast: () => {}, bestaetigen: async () => true, meldeAlle: async (l) => l, antraege: [], freigaben: {}, statusMap: new Map() });
const an = (w) => schalterLeserSetzen(() => (w ? { [PLAN_ERSETZT]: w } : {}));
const von = (id) => msgs.filter((m) => m.maId === id);
beforeEach(() => { msgs = []; }); afterEach(() => schalterLeserSetzen(null));

it("AUS : chaque plan changé s'ajoute, et le message n'a aucun champ de plus", async () => {
  an(null); await senden(woche("07:00-15:30")); await senden(woche("06:00-14:30"));
  expect(von("m05")).toHaveLength(2); for (const m of msgs) { expect(m).not.toHaveProperty("planTag"); expect(m).not.toHaveProperty("vorher"); }
});
it("AN : trois envois jamais lus → un seul message, le dernier ; les deux d'avant sont dedans, dans l'ordre", async () => {
  an("an"); for (const u of ["07:00-15:30", "06:00-14:30", "08:00-16:30"]) await senden(woche(u));
  for (const id of ["m05", "m06"]) { const l = von(id); expect(l).toHaveLength(1); expect(l[0].text).toContain("08:00"); expect(l[0].rm).toBe(false);
    expect(planVorher(l[0]).map((x) => /0\d:00/.exec(x.text)[0])).toEqual(["07:00", "06:00"]); }
});
it("AN : lu par l'homme → gardé dans le fil, rien n'est remplacé ; l'autre, non lu, est remplacé", async () => {
  an("an"); await senden(woche("07:00-15:30")); msgs = msgs.map((m) => (m.maId === "m05" ? { ...m, rm: true } : m)); await senden(woche("06:00-14:30"));
  expect(von("m05")).toHaveLength(2); expect(planVorher(von("m05")[1])).toEqual([]); expect(von("m06")).toHaveLength(1);
});
it("AN : une autre semaine, un mot du bureau, une réponse, un plan d'avant la clé : intouchés", async () => {
  an(null); await senden(woche("07:00-15:30")); an("an");
  msgs.push({ id: "w", maId: "m05", from: "dispo", text: "Ruf mich an", rm: false }, { id: "r", maId: "m05", from: "ma", text: "Ja", rm: true });
  await senden(woche("07:00-15:30", "09.11-15.11.26", "2026-11-09T00:00:00")); const n = msgs.length; expect(n).toBe(6);
  await senden(woche("06:00-14:30")); expect(msgs).toHaveLength(8); expect(msgs.map((m) => m.id)).toEqual(expect.arrayContaining(["w", "r"]));
});
it("AN : le même plan renvoyé n'ajoute rien et ne perd pas l'ancien", async () => {
  an("an"); await senden(woche("07:00-15:30")); await senden(woche("06:00-14:30")); const vorher = JSON.stringify(msgs); await senden(woche("06:00-14:30")); expect(JSON.stringify(msgs)).toBe(vorher);
});
it("AN : une collision rejoue la fonction sur la liste relue : même résultat, pas de doublon", async () => {
  an("an"); await senden(woche("07:00-15:30")); const week = woche("06:00-14:30");
  await planAnAlleSenden({ week, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [week], setMsgs: (f) => { const basis = msgs; f(basis); msgs = f(basis); return Promise.resolve(true); }, setWaState: () => {}, toast: () => {}, bestaetigen: async () => true, meldeAlle: async (l) => l, antraege: [], freigaben: {}, statusMap: new Map() });
  expect(von("m05")).toHaveLength(1); expect(planVorher(von("m05")[0])).toHaveLength(1);
});
it("l'écran : rien pour un message d'avant ; sinon la phrase, l'heure de Berlin et l'ancien texte", () => {
  expect(html(<PlanVorher m={{ text: "x" }} />)).toBe("");
  const h = html(<PlanVorher m={{ vorher: [{ id: "a", ts: "2026-11-02T08:05:00Z", text: "Alter Plan" }] }} />);
  expect(h).toContain("Ersetzt einen früheren Plan, der noch nicht gelesen war"); expect(h).toContain("02.11., 09:05"); expect(h).toContain("Alter Plan");
});
