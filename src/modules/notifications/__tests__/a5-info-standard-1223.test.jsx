// A5 (23.12.2026) — INFO-STANDARD : dix cloches des vraies fabriques, comptées avant et après ; l'ordre ; clé éteinte = le panneau d'avant. Noms inventés.
import { it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { emptyBlock } from "../../../lib/woche.js";
import { INFO_STANDARD_SCHALTER, reich, nachStufen, lageSatz, buendelText, schichtVon, stufeVon, tagWort } from "../infoStandard1223.js";
import { maMeldungNotifs } from "../maMeldung.js";
import { zuweisungStatusNotif, schichtZuweisungNotif, schichtAenderungNotif, materialRueckgabeFaelligNotif } from "../ereignisse.js";
import { abwesenheitNotif, abwesenheitMaNotif } from "../../bestaetigung/absenz.js";
import { postfachEingangNotif } from "../repository.js";
import NotificationCenter from "../components/NotificationCenter.jsx";

const NOW = new Date("2026-12-23T09:30:00Z"), W = "21.12-27.12.26";   // mercredi 10:30 à Berlin
const block = (titel, jeTag, uhr = "07:00-15:00") => { const b = emptyBlock();
  for (const [d, namen] of Object.entries(jeTag)) { b.titles[+d] = titel; b.days[+d] = { ...b.days[+d], uhrzeit: uhr, kunde: "K" };
    for (const name of namen) { const p = { perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }; p.perDay[+d] = { funktion: "100 SI", gemeldet: name, abgerechnet: "", auto: "" }; b.pers.push(p); } }
  return b; };
const weeks = [{ tag: W, monday: new Date(2026, 11, 21).toISOString(), blocks: [block("Musterbrücke", { 2: ["Dario Beispiel", "Mara Muster"], 3: ["Dario Beispiel", "Mara Muster"] })] }];
const z = (d) => ({ weekTag: W, block: 0, tag: d }), an = (x) => ({ created_at: "2026-12-23T04:12:00Z", id: x.id || "x" + Math.random(), ...x });
const K = { name: "Dario Beispiel", maId: "p1", tag: W, tagIso: "2026-12-24", schichtKey: "b0:t3:p0", baustelle: "Musterbrücke", grund: "krank" };
const ABSAGE = "✋ ABSAGE · Musterbrücke · Donnerstag 24.12.26: Auto kaputt";
const absage = (von) => an(maMeldungNotifs("absage", { msgId: "m1", text: ABSAGE, rollen: ["einsatzleiter"], von })[0]);
const zehn = () => [
  absage(), an(maMeldungNotifs("problem", { msgId: "m2", text: "⚠ PROBLEM · Musterbrücke · Mittwoch 23.12.26: Kein Strom", rollen: ["einsatzleiter"] })[0]),
  an(maMeldungNotifs("notfall", { msgId: "m3", text: "🚨 NOTFALL-STANDORT", rollen: ["einsatzleiter"] })[0]), an(abwesenheitNotif(K)), an(abwesenheitMaNotif(K)),
  an(zuweisungStatusNotif({ name: "Mara Muster", maId: "p2", status: "abgelehnt", baustelle: "Musterbrücke", tag: W, datum: "24.12.2026", schichtKey: "b0:t3:p1", ziel: z(3) })),
  an(schichtZuweisungNotif("p1", "Musterbrücke", z(3))), an(schichtAenderungNotif("p1", "Musterbrücke", z(3))), an(materialRueckgabeFaelligNotif("p1", { artikel: "Lampe", menge: 1 })), an(postfachEingangNotif({ baustelleKey: `${W}|0`, fileId: "f1", baustelle: "Musterbrücke" })),
];
const schalter = (x) => schalterLeserSetzen(() => (x ? { [INFO_STANDARD_SCHALTER]: "an" } : {}));
afterEach(() => schalterLeserSetzen(null));

it("Absage : la Schicht de demain, la suite, le motif, qui est attendu", () => {
  const r = reich(absage(), { weeks, now: NOW }), k = Object.fromEntries(r.karte);
  expect(r.zeile).toBe("Schicht morgen, 07:00–15:00 Uhr · Wenn niemand etwas tut: der Platz fehlt auf der Baustelle");
  expect(k).toMatchObject({ "Wen betrifft es?": "2 Personen auf dieser Schicht: Dario Beispiel, Mara Muster", "Seit wann?": "gemeldet heute, 05:12 Uhr", "Warum?": "Auto kaputt", "Was tun?": "Ersatz einteilen · dran: Einsatzleitung" });
});
it("plan non lu : le jour seul, jamais une heure ni un nom inventés ; Schicht passée ou personne remplacée : aucune suite annoncée", () => {
  const r = reich(absage(), { weeks: null, now: NOW }); expect(r.zeile).toMatch(/^Schicht morgen · /); expect(Object.fromEntries(r.karte)["Wen betrifft es?"]).toBeUndefined();
  expect(reich(absage(), { weeks, now: new Date("2026-12-26T09:00:00Z") }).zeile).not.toMatch(/niemand/);
  const ohne = [{ ...weeks[0], blocks: [block("Musterbrücke", { 3: ["Mara Muster"] })] }], e = reich(an(abwesenheitNotif(K)), { weeks: ohne, now: NOW });
  expect(e.zeile).not.toMatch(/niemand/); expect(Object.fromEntries(e.karte)["Was tun?"]).toMatch(/steht nicht mehr/);
});
it("la personne ne voit pas les noms des autres par sa cloche", () => { expect(JSON.stringify(reich(zehn()[6], { weeks, now: NOW }).karte)).not.toMatch(/Mara/); });
it("cloche d'une personne sans App-Konto, remise au bureau : c'est elle qu'il faut prévenir", () => {
  const n = { ...an(abwesenheitMaNotif(K)), an: "dispo:einsatzleiter", prioritaet: "wichtig" }; n.text = `p9 · ohne App-Konto — ${n.text}`;
  const r = reich(n, { weeks, now: NOW }); expect(r.zeile).toMatch(/die Person hat keine App und erfährt es nicht/); expect(Object.fromEntries(r.karte)["Was tun?"]).toBe("anrufen · dran: Einsatzleitung");
});
it("l'ordre : passiert gerade, heute noch, diese Woche, später ; le nombre écrit = les lignes de la liste", () => {
  const spaet = { ...absage(), id: "s", text: ABSAGE.replace("24.12.26", "11.01.27") }, frist = an({ id: "f", typ: "antrag_neu", an: "dispo:verwaltung", prioritaet: "wichtig", text: "x", deadline: "2026-12-23T16:00:00Z" });
  const l = [spaet, absage(), frist, zehn()[1]], g = nachStufen(l, { weeks, now: NOW });
  expect(g.map((x) => [x.wort, x.zeilen.length])).toEqual([["Passiert gerade", 1], ["Heute noch", 1], ["Diese Woche", 1], ["Später", 1]]); expect(g[0].zeilen[0].typ).toBe("ma_problem");
  expect(lageSatz(g)).toBe("4 Sachen warten auf dich: 1 gerade jetzt, 1 heute noch, 1 diese Woche, 1 später."); expect(g.reduce((a, x) => a + x.zeilen.length, 0)).toBe(l.length); expect(lageSatz([])).toBe("Nichts wartet auf dich.");
});
it("Nachtschicht 22:00–06:00 en cours à 23 h ; dates en mots", () => {
  const nacht = [{ ...weeks[0], blocks: [block("Tunnel", { 2: ["A"] }, "22:00-06:00")] }], n = an(schichtZuweisungNotif("p1", "Tunnel", z(2))), spaet = new Date("2026-12-23T22:00:00Z");
  expect(stufeVon(n, schichtVon(n, nacht), spaet)).toBe(1); expect(tagWort("2027-01-04", "2026-12-23")).toBe("Montag, 04.01.2027");
});
it("un paquet reste une seule ligne, à la place de sa cloche la plus pressée", () => {
  const g = nachStufen([{ __buendel: true, id: "b", mitglieder: [absage(), zehn()[1]] }], { weeks, now: NOW }); expect(g).toHaveLength(1); expect(g[0]).toMatchObject({ stufe: 1, zeilen: [{ id: "b" }] });
});
it("un paquet nomme ses objets", () => { expect(buendelText([{ text: "Musterbrücke — bitte" }, { text: "Tunnel — bitte" }])).toBe("Musterbrücke, Tunnel"); expect(buendelText([{ text: "gleich" }, { text: "gleich" }])).toBe(""); });
it("dix cloches : combien des sept réponses (« seit » et « bis » comptent pour une), avant et après", () => {
  // avant : comptées à la main dans le titre, le texte et l'heure relative de chaque ligne ; après : le titre et la carte
  const vorher = [3, 2, 2, 4, 4, 3, 3, 3, 3, 2], nachher = zehn().map((n) => 1 + new Set(reich(n, { weeks, now: NOW }).karte.map(([f]) => (/wann/.test(f) ? "wann" : f))).size);
  expect(vorher.reduce((a, b) => a + b, 0)).toBe(29); expect(nachher).toEqual([7, 6, 5, 7, 5, 7, 5, 5, 5, 4]);
  if (globalThis.process?.env?.ZEIG) for (const n of zehn()) { const r = reich(n, { weeks, now: NOW }); globalThis.process.stderr.write(`\n${n.titel} # ${n.text}\n   → ${r.zeile}\n   ${r.karte.map((x) => x.join(" ")).join("\n   ")}`); }
});
it("le panneau : clé éteinte, rien de neuf ; allumée, la phrase, les groupes, la ligne ; le nom dans le titre seulement sous la clé", () => {
  const html = () => renderToStaticMarkup(<NotificationCenter list={zehn()} wochen={weeks} onOeffnen={() => {}} onAktion={() => {}} />);
  schalter(false); expect(html()).not.toMatch(/nc-reich|nc-lage|glocke\.stufe/); expect(html()).toMatch(/Zu erledigen/); expect(absage("Dario Beispiel").titel).toBe("✋ Absage einer Schicht");
  schalter(true); const h = html(); expect(h).toMatch(/glocke\.lage/); expect(h).toMatch(/Passiert gerade/); expect(h).toMatch(/nc-reich-z/); expect(h).not.toMatch(/>Zu erledigen</); expect(absage("Dario Beispiel").titel).toBe("✋ Absage einer Schicht: Dario Beispiel");
});
