// A5 (23.12.2026) — une cloche se ferme quand son affaire est réglée. Les cloches viennent des vraies fabriques ; noms inventés.
import { it, expect, vi, afterEach } from "vitest";
import { erledigteIds, istErledigt, erledigtLauf, glockenErledigt, glockenErledigtWo, problemGlockeWeg, postfachGesehen } from "../erledigtSieben1223.js";
import { absageLesen } from "../../planspielFassung/direkt/teile/absage_gemeldet.js";
import { abwesenheitNotif, abwesenheitMaNotif } from "../../bestaetigung/absenz.js";
import { maMeldungNotifs } from "../maMeldung.js";
import { postfachEingangNotif } from "../repository.js";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";

const HEUTE = "2026-12-23";   // mercredi
const block = (titel, jeTag, status = "") => {
  const b = emptyBlock();
  for (const [d, name] of Object.entries(jeTag)) {
    b.titles[+d] = titel; b.days[+d] = { ...b.days[+d], uhrzeit: "07:00-16:00", kunde: "Musterkunde", status };
    const p = { perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
    p.perDay[+d] = { funktion: "100 SI", gemeldet: name, abgerechnet: "", auto: "" }; b.pers.push(p);
  }
  return b;
};
const woche = (...blocks) => [{ tag: "KW52", monday: new Date(2026, 11, 21).toISOString(), blocks }];
const K = { name: "Dario Beispiel", maId: "p1", tag: "KW52", day: 3, tagIso: "2026-12-24", schichtKey: "b0:t3:p0", baustelle: "Musterbrücke", grund: "krank" };
const NACHR = { id: "m1", maId: "p1", name: K.name, from: "ma", topic: "allgemein", ts: "2026-12-23T06:00:00Z", text: "✋ ABSAGE · Musterbrücke · Donnerstag 24.12.26: Auto kaputt" };
const absage = { lesen: absageLesen, zugesagt: () => false };
const plan = (name, titel = "Musterbrücke", mehr = []) => woche(block(titel, { 3: name }), ...mehr);
const urteil = (n, k) => istErledigt(n, { heute: HEUTE, msgs: [], antraege: [], weeks: [], absage, ...k });

it("le plan d'essai est lu par le vrai lecteur", () => { expect(weekEinsaetze(plan(K.name)[0]).map((e) => [e.name, e.tag, e.baustelle, e.wirk.zaehlt])).toEqual([[K.name, 3, "Musterbrücke", true]]); });
it("Abwesenheit : la personne encore au plan garde la cloche ; remplacée ou jour passé, elle se ferme ; semaine non chargée : rien", () => {
  const n = abwesenheitNotif(K);
  expect(urteil(n, { weeks: plan(K.name) })).toBe(false); expect(urteil(n, { weeks: plan("Mara Muster") })).toBe(true);
  expect(urteil(n, { weeks: woche(block("Musterbrücke", { 3: K.name }, "Storniert")) }), "Schicht storniert").toBe(true);
  expect(urteil(n, {})).toBe(false); expect(urteil(n, { heute: "2026-12-25" })).toBe(true);
});
it("la personne garde « du musst nicht antreten » jusqu'à la fin du jour", () => {
  const n = abwesenheitMaNotif(K);
  expect(urteil(n, { weeks: plan("Mara Muster") })).toBe(false); expect(urteil(n, { heute: "2026-12-25" })).toBe(true);
});
it("Absage : Ersatz posé, autre Baustelle, jour passé, ou Zusage après coup", () => {
  const [n] = maMeldungNotifs("absage", { msgId: "m1", text: NACHR.text, rollen: ["einsatzleiter"] }), msgs = [NACHR];
  expect(urteil(n, { msgs, weeks: plan(K.name) })).toBe(false);
  expect(urteil(n, { msgs, weeks: plan("Mara Muster") })).toBe(true);
  expect(urteil(n, { msgs, weeks: plan("Mara Muster", "Musterbrücke", [block("Tunnel", { 3: K.name })]) })).toBe(true);
  expect(urteil(n, { msgs, weeks: plan(K.name, "Musterbrücke Nord") }), "Baustelle renommée").toBe(false);
  expect(urteil(n, { msgs: [], weeks: plan("Mara Muster") }), "message pas lu").toBe(false);
  expect(urteil(n, { heute: "2026-12-25" })).toBe(true);
  expect(urteil(n, { msgs, weeks: plan(K.name), absage: { ...absage, zugesagt: () => true } })).toBe(true);
});
it("Problem : une réponse écrite par la Disposition ferme ; un avis automatique, une réponse d'avant ou à un autre, non", () => {
  const [n] = maMeldungNotifs("problem", { msgId: "m1", text: "Kein Strom", rollen: ["einsatzleiter"] }), p = { ...NACHR, topic: "problem", text: "Kein Strom" };
  const re = (x) => ({ id: "r", maId: "p1", from: "dispo", von: "Mara Muster", topic: "allgemein", text: "Wir kommen", ts: "2026-12-23T07:00:00Z", ...x });
  expect(urteil(n, { msgs: [p, re()] })).toBe(true);
  for (const x of [{ von: "" }, { ts: "2026-12-23T05:00:00Z" }, { maId: "p2" }]) expect(urteil(n, { msgs: [p, re(x)] })).toBe(false);
  expect(urteil(n, { msgs: [re()] })).toBe(false);
});
it("AU : la décision prise après l'arrivée de la pièce ferme ; celle d'avant, non", () => {
  const n = { id: "au-eingegangen:a1", typ: "au_eingegangen" }, a = (entschieden, status = "genehmigt") => ({ antraege: [{ id: "a1", status, entschieden, auNachgereicht: { am: "2026-12-22T10:00:00Z" } }] });
  expect(urteil(n, a("2026-12-22T11:00:00Z"))).toBe(true); expect(urteil(n, a("2026-12-20T11:00:00Z"))).toBe(false);
  expect(urteil(n, a("2026-12-22T11:00:00Z", "in_pruefung"))).toBe(false); expect(urteil(n, {})).toBe(false);
});
it("les autres sortes ne sont jamais jugées ici", () => { expect(erledigteIds([{ id: "x", typ: "ma_notfall", text: "2020" }, null, { typ: "ma_problem" }], { heute: HEUTE })).toEqual([]); });
it("un tour : une lecture, un seul retrait avec toutes les réglées ; rien de réglé : aucun retrait", async () => {
  const liste = [{ ...abwesenheitNotif(K), id: "zufall" }, abwesenheitMaNotif(K)], r = { meldungenVomTyp: vi.fn(async () => liste), zurueckziehenAlle: vi.fn(async () => ({ entfernt: 1 })) };
  expect(await erledigtLauf({ heute: HEUTE, weeks: plan("Mara Muster"), msgs: [], antraege: [] }, async () => r)).toEqual(["zufall"]);
  expect(r.zurueckziehenAlle.mock.calls).toEqual([[["zufall"]]]);
  await erledigtLauf({ heute: HEUTE, weeks: plan(K.name), msgs: [], antraege: [] }, async () => r); expect(r.zurueckziehenAlle).toHaveBeenCalledTimes(1);
});
it("clé éteinte : aucun appel ; le « Problem » supprimé ferme les siennes", async () => {
  const r = { zurueckziehenAlle: vi.fn(async () => ({ entfernt: 1 })), meldungenVomTyp: vi.fn(async () => []) }, repo = async () => r, p = { ...NACHR, topic: "problem" };
  expect(glockenErledigt(["a"], { an: false, repo })).toBeNull(); expect(glockenErledigtWo(["a"], () => true, { an: false, repo })).toBeNull(); expect(problemGlockeWeg(p, { an: false, repo })).toBeNull();
  expect(problemGlockeWeg({ ...p, topic: "allgemein" }, { an: true, repo })).toBeNull(); expect(problemGlockeWeg({ ...p, text: "🚨 NOTFALL-STANDORT von Dario Beispiel: https://example.invalid" }, { an: true, repo }), "un Notfall supprimé garde sa cloche").toBeNull(); expect(r.zurueckziehenAlle).not.toHaveBeenCalled();
  const { ids } = await problemGlockeWeg(p, { an: true, repo }); expect(ids).toContain("ma-meldung:m1:dispo:einsatzleiter");
});
afterEach(() => vi.useRealTimers());
it("Postfach : l'Einsatzleitung a la Baustelle ouverte, ses photos se ferment, pas celles d'à côté ; un autre profil ne ferme rien", async () => {
  vi.useFakeTimers();
  const n = (bi, f) => postfachEingangNotif({ baustelleKey: `KW52|${bi}`, fileId: f }), liste = [n(1, "f1"), n(1, "f2"), n(10, "f3")];
  const r = { meldungenVomTyp: vi.fn(async () => liste), zurueckziehenAlle: vi.fn(async () => ({ entfernt: 2 })) }, w = { an: true, repo: async () => r };
  expect(postfachGesehen("KW52|1", "chefin", w)).toBeUndefined(); expect(postfachGesehen("KW52|1", "einsatzleiter", { ...w, an: false })).toBeUndefined();
  postfachGesehen("KW52|1", "einsatzleiter", w)(); await vi.advanceTimersByTimeAsync(3000); expect(r.meldungenVomTyp).not.toHaveBeenCalled();
  postfachGesehen("KW52|1", "einsatzleiter", w); await vi.advanceTimersByTimeAsync(3000); expect(r.zurueckziehenAlle.mock.calls).toEqual([[[liste[0].id, liste[1].id]]]);
});
