// Z3 25.12.2026 — les phrases QM du passage 3 de Z0, dites comme on parle : la phrase du geste, ou deux boutons ; jamais un autre ordre. Et « Leg mir eine Aufgabe an ». Monde inventé.
import { it, expect, vi, beforeEach } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js"), { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js"), { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { qmOrdre, arbeitStopp } = await import("../../modules/assistent/voll1224/qmOrdre1225.js"), { unterwegs } = await import("../../modules/assistent/unterwegs.js"), { koordinationRepository: ko } = await import("../../modules/koordination/repository.js");
const O = ["Hanau Gbf", "Kassel Strecke", "Mustertal Tunnel"], N = ["Joris Fernbach", "Alba Testmann", "Linus Tannreich", "Piet Entwurf"], JETZT = new Date("2026-12-24T12:00:00Z");
const Q = { drole: "qm", person: { name: "Quin Prüfer" } }, WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: N.map((name, i) => ({ id: `m${i}`, name })) }, weeks: [{ tag: "KWx", monday: "2026-12-21", blocks: O.map((t, i) => ({ titles: Array(7).fill(t), days: Array(7).fill({ kunde: i ? "Kunde Eins" : "Kunde Zwei" }), pers: [] })) }] } };
const z = { welt: WELT, kontext: Q, jetzt: JETZT }, satz = (s) => (qmOrdre(s, z) || {}).satz, knoepfe = (s) => (((qmOrdre(s, z) || {}).f || {}).chips || []).map((c) => c.frage);
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE); Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" }); });

it.each([
  ["leg bitte an mangel an, hanau, absperrbake steht falsch, und gib ihn dem joris", "Erfasse eine Abweichung zu Hanau Gbf: Absperrbake steht falsch. Beheben soll es Joris Fernbach"],
  ["mach den mangel in hanau zu, foto hab i gsehn, passt", "Schließ die Abweichung in Hanau Gbf: Foto gesehen, passt"],
  ["beim mangel im tunnel stimmt die priorität ned, tu die rauf auf hoch", "Bewerte die Abweichung in Mustertal Tunnel als hoch"],
  ["Stuf den Mangel in Kassel herab", "Bewerte die Abweichung in Kassel Strecke als gering"],
  ["Den Mangel mit der Beleuchtung in Mustertal bitte auf dringend hochstufen.", "Bewerte die Abweichung Beleuchtung in Mustertal Tunnel als hoch"],
  ["Bitte die Frist für die Maßnahme Beleuchtung Tunnel auf 8. Jänner verlängern und den Grund dazuschreiben: Lieferverzug.", "Verlängere die Frist der Maßnahme Beleuchtung Tunnel bis 08.01.: Lieferverzug"],
  ["verschieb ma die kontrolle von kassel, montag geht ned, na mach donnerstag draus", "Bereite den Kontrollbogen für Kassel Strecke am Donnerstag vor"],
  ["tu ma a aufgabe rein für morgen in da früh, unterlagen fürs audit sortieren, dank dir", "Leg mir eine Aufgabe an: Unterlagen fürs audit sortieren, bis morgen"],
  ["antworte dem kunde zwei auf die beschwerde, dass ma uns drum kümmern", "Bereite die Meldung an den Auftraggeber für Hanau Gbf vor: Zu Ihrer Beschwerde teilen wir mit, dass wir uns darum kümmern"],
  ["beinah unfall in hanau, zug war z früh da, niemand verletzt, nimm des bitte auf", "Erfasse eine Abweichung zu Hanau Gbf: Beinahe-Unfall, zug war zu früh da, niemand verletzt"],
  ["Lehn die Freigabe vom Sicherungsplan Hanau ab, bitte mit Hinweis, dass die Skizze fehlt.", "Frag die Einsatzleitung: Sicherungsplan Hanau Gbf so nicht freigeben, die Skizze fehlt. Reicht ihr ihn neu ein?"],
  ["rottenwarngerät muss zur prüfung, trag 11. jänner ein und sperrs bis dahin", "Frag die Materialwirtschaft: Rottenwarngerät muss zur Prüfung am 11.01., bis dahin bitte sperren"],
  ["den linus setz bitte auf gsperrt bis sein g25 wieder gültig is und sag dem disponenten was", "Frag die Einsatzleitung: Bitte Linus Tannreich nicht einplanen, bis sein g25 wieder gültig ist"],
])("%s", (s, soll) => { expect(satz(s)).toBe(soll); expect(unterwegs(s, z)).toMatchObject({ satz: soll, zeigt: s }); });
it("die vier Sätze ohne Karte : Quartalsbericht, Bericht hochladen, neuer Prüfpunkt, Fotos am Unfall", () => {
  expect(satz("Mach mir den Quartalsbericht Qualität als PDF")).toBe("Welche Abweichungen gab es im 4. Quartal 2026, als PDF?"); expect(satz("quartalsbericht qualität 2. quartal")).toBe("Welche Abweichungen gab es im 2. Quartal 2026, als PDF?");
  expect(qmOrdre("quartalsbericht qualität bitte", { ...z, jetzt: new Date("2027-01-12T10:00:00Z") }).satz).toBe("Welche Abweichungen gab es im 4. Quartal 2026, als PDF?"); expect(satz("quartalsbericht umsatz bitte")).toBeUndefined();
  expect(knoepfe("stell ma den quartalsbericht qualität zam, als pdf, mit unfälle und mängel getrennt")).toEqual(["Welche Abweichungen gab es im 4. Quartal 2026, als PDF?", "Frag die Lohnbuchhaltung: Wie viele Arbeitsunfälle gab es im 4. Quartal 2026? Nur die Zahl, ohne Namen."]);
  const h = qmOrdre("auditbericht vom november hochladen und an die chefin weiterleiten", z).f; expect(h.kopf).toBe("Den Auditbericht November schickst du unter „Meine Aufgaben“ als Bericht an die Leitung."); expect(h.gesten[0].ziel).toEqual({ view: "todos" });
  expect(knoepfe("checkliste kontrolle erweitern um an punkt funkgerät geprüft und dann freigeben")).toEqual(["Leg mir eine Aufgabe an: Vorlage Kontrollbogen um Prüfpunkt Funkgerät geprüft erweitern"]);
  expect(knoepfe("häng de drei fotos an den unfallbericht vom joris und schließ ihn no ned ab")).toEqual(["Frag die Lohnbuchhaltung: Zum Unfall von Joris Fernbach habe ich Fotos. Wohin soll ich sie geben? Bitte den Fall noch offen lassen."]);
  for (const s of ["checkliste kontrolle erweitern um an punkt funkgerät geprüft und dann freigeben", "häng de drei fotos an den unfallbericht vom joris", "stell ma den quartalsbericht qualität zam, mit unfälle und mängel", "leg den audittermin auf 20. jänner neun uhr und mach ma a woch vorher a erinnerung", "kontrolle am dienstag in hanau eintragen und dem linus bescheid geben", "die kontrolle von heut in hanau: nur warnwesten dreckig, schreib des so rein"]) { expect(knoepfe(s).length, s).toBeGreaterThan(0); for (const k of knoepfe(s)) expect(qmOrdre(k, z), `der Knopf « ${k} » führt nicht im Kreis`).toBeNull(); }
  for (const s of ["Erfasse eine Abweichung zu Hanau Gbf: Fotos vom Unfall fehlen", "Lad den Bericht runter", "Welche Checkliste gilt?"]) expect(qmOrdre(s, z), s).toBeNull();
});
it("zwei Sachen in einem Satz : zwei Knöpfe, keine geht still verloren", () => {
  expect(knoepfe("kontrolle am dienstag in hanau eintragen und dem linus bescheid geben, sei so lieb")).toEqual(["Bereite den Kontrollbogen für Hanau Gbf am Dienstag vor", "Schick Linus Tannreich eine Nachricht: Am Dienstag ist eine Kontrolle in Hanau Gbf"]);
  expect(knoepfe("gib da alba a maßnahme: neue beschilderung bis mitte jänner, und dem piet a kopie")).toEqual(["Lege eine Maßnahme an: Neue beschilderung, Alba Testmann, bis 15.01.", "Schick Piet Entwurf eine Nachricht: Alba Testmann hat eine Maßnahme: Neue beschilderung, bis 15.01."]);
  expect(knoepfe("leg den audittermin auf 20. jänner neun uhr und mach ma a woch vorher a erinnerung")).toEqual(["Leg mir eine Aufgabe an: Audit am 20.01.2027 um 09:00 Uhr, bis 20.01.2027", "Erinnere mich am 13.01.2027 um 09:00 Uhr: Audit am 20.01.2027 um 09:00 Uhr"]);
  expect(knoepfe("die kontrolle von heut in hanau: alles in ordnung, nur warnwesten dreckig, schreib des so rein")).toEqual(["Bereite den Kontrollbogen für Hanau Gbf heute vor", "Erfasse eine Abweichung zu Hanau Gbf: Warnwesten dreckig"]);
});
it("« Baustelle sofort stoppen » : zuerst die Menschen, in jedem Profil ; eine Frage oder ein anderer Stopp nicht", () => {
  const s = "grüß dich, baustelle hanau sofort stoppen, sicherung passt hint und vorn ned, und ruf den bauleiter"; for (const drole of ["qm", "einsatzleiter", "chefin"]) { const a = arbeitStopp(s, { ...z, kontext: { ...Q, drole } }); expect(a.kopf).toContain("112"); expect(a.mehr.join(" ")).toContain("nicht anhalten"); expect(a.chips.at(-1).frage).toContain("Hanau Gbf"); expect(a.chips.length).toBe(drole === "qm" ? 2 : 1); }
  for (const q of ["Ist die Sicherung in Hanau sofort zu stoppen?", "Stopp den Dauerauftrag sofort", "Stopp die Zeit"]) expect(arbeitStopp(q, z), q).toBeNull();
});
it("fertige Sätze, Fragen und andere Profile bleiben, wie sie sind", () => {
  for (const s of ["Schließ die Abweichung in Hanau Gbf", "Erfasse eine Abweichung zu Hanau Gbf: Schild fehlt", "Verlängere die Frist der Maßnahme in Hanau um eine Woche", "Welche Kontrolle ist in Hanau eintragen?", "Wer hat den Mangel in Hanau?", "Zeig mir die Kontrolle in Hanau"]) expect(qmOrdre(s, z), s).toBeNull();
  expect(qmOrdre("mach den mangel in hanau zu, passt", { ...z, kontext: { drole: "lohn" } })).toBeNull();
});
it("Leg mir eine Aufgabe an : in die eigene Liste, auch ohne das Recht, Aufgaben zuzuweisen ; und zurück", async () => {
  const s = `Leg mir eine Aufgabe an: Unterlagen sortieren, bis ${berlinTagPlus(berlinTag(new Date()), 3).split("-").reverse().join(".")}`, o = { welt: WELT, kontext: Q, jetzt: new Date() }, b = await bueroLesen(bueroBefehl(s, o), { ...o, lesen: {} }), Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} }), offen = async () => ((await ko.uebersicht({ drole: "qm" })).todos || []).filter((t) => !t.geloescht && !t.deletedAt);
  expect(b.buero.id).toBe("aufgabe-mir"); expect(b.blockiert).toBe(false); expect(await offen()).toHaveLength(0); const l = await auftragAusfuehren(b.auftrag, { akteur: { name: "Quin Prüfer", rolle: "qm" }, tueren: Tu(), speicher: null, frage: "x" }); expect(l.ok, JSON.stringify(l.bericht)).toBe(true); expect(await offen()).toMatchObject([{ titel: "Unterlagen sortieren", besitzerRolle: "qm", quelle: "selbst" }]);
  const w = await rueckgaengigAusfuehren(l, { tueren: Tu(), akteur: { name: "Quin Prüfer" } }); expect(w.ok, JSON.stringify(w)).toBe(true); expect(await offen()).toHaveLength(0); expect(bueroBefehl("Weise der Verwaltung eine Aufgabe zu: Vertrag prüfen, bis Freitag", { ...o, kontext: { drole: "chefin" } }).buero.id).toBe("aufgabe");
});
it("Z0 25.12 : « setz die Frist bei der Maßnahme … auf » verlängert, sie legt keine an", () => { expect(satz("Setz die Frist bei der Maßnahme Handlampen auf den 15.01.2027")).toMatch(/^Verlängere die Frist der Maßnahme Handlampen bis/u); });
