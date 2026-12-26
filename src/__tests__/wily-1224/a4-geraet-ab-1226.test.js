// A4, 26.12.2026 — ein altes Gerät aus einem Konto abmelden : zwei echte Wege (neues Passwort, Zugang sperren), nie die Karte « Diensthandy ausgeben ». Alles erfunden.
import { it, expect, vi } from "vitest"; import * as A from "./a4-welt-1225.js"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = { "josan:zwilling_eins_1223": "an", "josan:wissen_voll_1213": "an" };
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const { unterwegs } = await import("../../modules/assistent/unterwegs.js"), { bueroBefehl } = await import("../../modules/assistent/handelnBuero.js"), { mundAmt } = await import("../../modules/assistent/voll1224/mundAmt1225.js"); schalterLeserSetzen(() => KARTE);
const o = (drole) => ({ welt: A.welt, kontext: { drole }, jetzt: A.JETZT }), F = { bueroBefehl, unterwegs };
it.each(["dem linus sein altes handy, schmeiß des aus der app raus", "Joris hat ein neues Handy, melde das alte Gerät ab", "log bitte das alte tablet von Cleo aus", "wirf das alte telefon vom Linus aus der app raus", "das gestohlene Handy von Bruno muss abgemeldet werden", "Cleo auf allen Geräten abmelden", "altgerät sverre raus aus konto", "Piet hat das Tablet verkauft und ist da noch eingeloggt", "alle aktiven sitzungen von ida beenden", "kein zugriff mehr für das verlorene tablet von nico"])("%s", (q) => {
  const r = mundAmt(q, o("master")); expect(r && r.kopf).toMatch(/^Ein einzelnes Gerät/u); expect(r.chips.map((c) => c.text).sort()).toEqual(["Neues Passwort schicken", "Zugang sperren"]);
  if (/gestohlen|verlor/u.test(q)) expect(r.chips[0].text).toBe("Zugang sperren");
  const u = unterwegs(q, o("master")); expect(JSON.stringify(u)).toContain("Neues Passwort schicken");
  for (const c of r.chips) expect(A.satzVon(c.frage, "master", F), c.frage).toMatch(/Passwort|Zugang/u);
});
it("andere Büros geben es an den Administrator, für sich selbst gilt das eigene Passwort", () => {
  expect(mundAmt("melde das alte Handy von Joris ab", o("verwaltung")).chips[0].frage).toMatch(/^Frag den Administrator: /u);
  expect(mundAmt("melde mich auf allen Geräten ab", o("lohn")).kopf).toMatch(/dein Passwort/u); expect(mundAmt("melde das alte Gerät ab", o("master")).kopf).toMatch(/^Wessen/u);
});
it.each(["Gib Joris ein Diensthandy aus", "Das Handy von Cleo ist kaputt", "Joris hat das Diensthandy zurückgegeben", "Melde Joris für heute krank", "Nimm Cleo aus der Schicht raus", "Cleo hat eine neue Handynummer: 0151 0000000", "Melde Linus von der Fahrt morgen ab", "Nimm Piet das alte Diensthandy ab", "Das alte Messgerät von Cleo muss weg", "Joris hat sein Handy verloren", "Bruno ist noch angemeldet für die Schulung", "Lösch das Konto von Sverre Morgental", "Cleo ist am Telefon, sie soll raus nach Testdorf", "Trag das Diensthandy von Linus aus dem Bestand aus", "Ruf Kira auf dem Handy an, sie muss weg"])("bleibt, was es war: %s", (q) => { const r = mundAmt(q, o("master")); expect(r && r.kopf ? r.kopf : "").not.toMatch(/Gerät/u); });
// Drei Sätze, die auf demselben Weg noch falsch ankamen : das Haus ohne « Haus », das Zimmer nach einem Streit, zwei Autos zusammenlegen.
it.each([["unterkunft", "dusche im übungsblick ist kaputt, sag dem vermieter bescheid", /^Melde ein Problem im Haus Übungsblick: Dusche ist kaputt, Vermieter informieren$/u], ["fahrgemeinschaft", "dario kommt di statt mo mit", /^Nimm Dario Beispiel am Montag aus der Fahrgemeinschaft\. Dann trag Dario Beispiel am Dienstag als Mitfahrer ins Auto ein$/u], ["unterkunft", "cleo und linus verstehen sich nicht, steck den linus in zimmer zwei", /^Leg Linus Tannreich in Zimmer 2$/u], ["fahrgemeinschaft", "die zwei wagen nach testdorf am dienstag zusammenpacken, reicht bus 6", /^⇢fg-f10 .*Testdorf BÜ am 29\.12\.2026/u]])("%s: %s", (d, q, soll) => { expect(A.satzVon(q, d, F)).toMatch(soll); });
// Nur gefragt oder zurückgenommen : nie die Karte, die das Gegenteil tut.
it("« ist der wieder gesund » beendet nichts, « wann zieht sie aus » trägt nichts aus, eine falsche Rückgabe gibt nichts aus", () => {
  expect(A.satzVon("der piet, is der wieder jesund oder wat", "material", F)).toMatch(/^⇢plan-f8 .*Piet Entwurf/u); expect(A.karteVon("Piet ist wieder gesund", "einsatzleiter", F)).toBe("krank_ende");
  expect(A.satzVon("cleo wann zieht aus und wer kommt nach ihr in das bett", "unterkunft", F)).toMatch(/^⇢unt-f8 /u); expect(A.karteVon("Cleo zieht am Montag aus", "unterkunft", F)).toBe("uk_auszug");
  const r = mundAmt("die rückgabe von der cleo war falsch, mach dit rückgängig und buch vier baken statt vierzehn", o("material")); expect(r.kopf).toMatch(/4 statt 14/u); expect(r.chips.at(-1).frage).toMatch(/Aufgabe an: Rückgabe von Cleo/u);
  expect(A.satzVon("heizung im bad kaputt, sag dem vermieter bescheid", "unterkunft", F)).toBe("Melde ein Problem in der Unterkunft: Heizung im bad kaputt, Vermieter informieren");
});
it("eine Sperre ist keine Ausgabe, und was die App nicht dauerhaft führt, sagt Wily", () => {
  expect(A.karteVon("Alba kriegt keine Lampe mehr ausgehändigt, bis die alte wieder da ist, schreib das dazu", "material", F)).toBe("aufgabe"); expect(A.karteVon("Gib Alba noch eine Handlampe", "material", F)).toBe("ausgabe_geben");
  expect(mundAmt("den Piet als Fahrer überall raus, der darf nicht mehr fahren", o("fahrgemeinschaft")).kopf).toMatch(/Fahrt für Fahrt/u); expect(mundAmt("Dario kommt künftig immer mit dem eigenen Auto", o("fahrgemeinschaft")).kopf).toMatch(/nicht dauerhaft/u);
  expect(A.satzVon("Nimm Dario morgen aus der Fahrgemeinschaft", "fahrgemeinschaft", F)).toMatch(/^Nimm Dario/u); expect(A.satzVon("kilometerstand kaschta zwoi?", "fuhrpark", F)).toBe("⇢fz-f9 Kilometerstand vom Kastenwagen 2");
  expect(A.satzVon("cleo wann zieht aus und wer kommt nach ihr in das bett", "unterkunft", F)).toMatch(/#nachfolge$/u);
});

