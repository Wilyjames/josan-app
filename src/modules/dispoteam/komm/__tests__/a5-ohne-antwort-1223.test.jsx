// A5 (23.12.2026) — qui attend une réponse dans Team › Chats. Noms inventés.
import { it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ohneAntwort, ohneAntwortSatz, ohneAntwortAn } from "../ohneAntwort.js";
import OhneAntwort from "../OhneAntwort.jsx";
import { emptyBlock } from "../../../../lib/woche.js";

const NOW = new Date("2026-12-23T09:30:00Z");
const m = (maId, ts, text, x = {}) => ({ id: maId + ts, maId, name: "P " + maId, from: "ma", topic: "allgemein", text, ts: `2026-12-${ts}:00.000Z`, ...x });
const buero = (maId, ts, x = {}) => m(maId, ts, "Kommt", { from: "dispo", von: "Mara Muster", ...x });
const ids = (l, k) => ohneAntwort(l, { now: NOW, ...k }).map((x) => x.maId);

it("répondu : n'attend plus ; un avis automatique ne répond pas ; depuis le PREMIER message sans réponse", () => {
  expect(ids([m("a", "23T04:00", "?"), buero("a", "23T05:00")])).toEqual([]);
  expect(ids([m("a", "23T04:00", "?"), buero("a", "23T05:00", { von: "" })])).toEqual(["a"]);
  const [x] = ohneAntwort([m("a", "22T04:00", "alt"), buero("a", "22T05:00"), m("a", "23T04:12", "?"), m("a", "23T06:00", "??")], { now: NOW });
  expect(x.satz).toBe("Ohne Antwort seit heute, 05:12 Uhr");
});
it("l'ordre : Notfall, Problem, puis le plus ancien ; au-delà de sept jours, plus une attente ; l'Absage automatique n'attend pas", () => {
  expect(ids([m("alt", "22T04:00", "?"), m("neu", "23T04:00", "?"), m("prob", "23T08:00", "Tor zu", { topic: "problem" }), m("not", "23T09:00", "🚨 NOTFALL", { topic: "problem" }), m("lang", "10T04:00", "?"), m("abs", "23T04:00", "✋ ABSAGE · X")])).toEqual(["not", "prob", "alt", "neu"]);
});
it("un thème que ce profil ne lit pas ne compte pas", () => { expect(ids([m("a", "23T04:00", "?", { topic: "lohn" })], { themen: ["allgemein"] })).toEqual([]); });
it("la Schicht d'aujourd'hui vient du plan, par la personne et jamais par le nom", () => {
  const b = emptyBlock(); b.titles[2] = "Musterbrücke"; b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "K" };
  const p = { maId: "a", perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }; p.perDay[2] = { funktion: "100 SI", gemeldet: "P a", abgerechnet: "", auto: "", maId: "a" }; b.pers.push(p);
  const weeks = [{ tag: "21.12-27.12.26", monday: new Date(2026, 11, 21).toISOString(), blocks: [b] }];
  expect(ohneAntwort([m("a", "23T04:12", "?")], { now: NOW, weeks })[0].satz).toBe("Ohne Antwort seit heute, 05:12 Uhr · heute auf Musterbrücke, 07:00-15:00");
  expect(ohneAntwort([m("b", "23T04:12", "?", { name: "P a" })], { now: NOW, weeks })[0].satz).not.toMatch(/Musterbrücke/);
});
it("la phrase, et rien quand personne n'attend ; clé absente : éteinte", () => {
  expect(ohneAntwortSatz([{ name: "Mara Muster" }])).toBe("1 Person wartet auf Antwort: Mara Muster"); expect(ohneAntwortSatz([{ name: "Mara Muster" }, {}])).toBe("2 Personen warten auf Antwort, zuerst Mara Muster");
  expect(renderToStaticMarkup(<OhneAntwort liste={[]} />)).toBe(""); expect(renderToStaticMarkup(<OhneAntwort liste={[{ name: "A" }]} an />)).toMatch(/Alle Chats zeigen/); expect(ohneAntwortAn()).toBe(false);
});
