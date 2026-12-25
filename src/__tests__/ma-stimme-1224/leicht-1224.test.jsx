// MA-1 (24.12.2026) — wer wenig Deutsch kann, bekommt eine kurze Antwort in einfachen Worten ; dieselben Angaben, und wer Deutsch spricht, sieht alles wie bisher.
import { it, expect, vi, beforeAll } from "vitest";
import { renderToStaticMarkup } from "react-dom/server"; import { createElement } from "react";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { PROD } from "../josan-handeln-1223/browser/prod-karte.js";
import { SAETZE, SPRACHEN } from "./_saetze.js";
const K = {}; vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => K, schalterAn: (k) => K[k] === "an" }));
const { laden, welt, lauf } = await import("./_lauf.js"); const { sprichtLeicht, leichteAntwort, leichterEintrag, leichtErbt, leichtText, leichteKarte } = await import("../../lib/assistent/leicht1224.js");
const { frageStellen } = await import("../../lib/assistent/faktenraum.js"); const { formulieren } = await import("../../lib/assistent/formulierung.js"); const { maStimme } = await import("../../lib/assistent/maStimme1224.js"); const { gliedern, sprechtext } = await import("../../lib/assistent/lesart.js"); const { default: AuftragKarte } = await import("../../modules/assistent/components/AuftragKarte.jsx");
beforeAll(async () => { Object.assign(K, PROD, { "josan:zwilling_eins_1223": "an" }); schalterLeserSetzen(() => K); await laden(); });
const AMT = /Verwaltung|Einsatzleitung|Disposition|Lohnbuchhaltung|Fuhrpark|geladenen Wochen|zugeordnet|hinterlegt|Quelle|gelesen|Verlauf|Entwurf|auf deinen Namen|\bStd\b|\bKW\b/u;
const T = (f) => f.saetze.map((s) => s.text), zahlen = (t) => t.match(/\d+(?:[.,:]\d+)*/gu) || [];
it("jede Frage in jeder Sprache : kurz, ohne Büro-Wort, keine erfundene Zahl, die Knöpfe bleiben", () => {
  const w = welt(), kontext = { drole: null, person: { name: "Max Muster", maId: "m1" } }, schlecht = []; let n = 0;
  for (const z of SAETZE) for (const l of SPRACHEN) for (const q of z.s[l]) { if (["de", "akzent"].includes(l) && !sprichtLeicht(q)) continue;
    const de = maStimme(q); if (!de || /^(?:g|o):/.test(lauf(q, w).ziel)) continue; const e = frageStellen(de, kontext, w); if (!e.erkannt || !e.antwort) continue; const f = formulieren(e, "de"), x = leichterEintrag({ id: "a1", text: q, e, f }, true); n += 1;
    const t = T(x.f), voll = T(f).join(" "); if (!x.leicht || t.length > 9 || t.some((s) => AMT.test(s) || /undefined|\.\.$/u.test(s)) || zahlen(t.join(" ")).some((k) => !zahlen(voll).some((v) => v.startsWith(k))) || gliedern(x.f).hinweise.length || JSON.stringify(x.f.vorschlaege) !== JSON.stringify(f.vorschlaege) || x.e.verstanden.length) schlecht.push([q, t]);
  }
  expect(n).toBeGreaterThan(200); expect(schlecht).toEqual([]);
}, 90000);   // alle Fragen in allen Sprachen : auf einer vollen Maschine länger als 20 s
it("richtiges Deutsch und das Büro : derselbe Eintrag, unberührt", () => {
  const x = { id: "a", text: "Wo arbeite ich morgen?", f: { saetze: [{ text: "KW 53 (28.12.2026 bis 03.01.2027): Du hast 5 Schichten.", kopf: true }] } }; expect(leichterEintrag(x, true)).toBe(x); expect(leichterEintrag({ ...x, text: "yarın nerede çalışıyorum" }, false).leicht).toBe(undefined);
  for (const q of ["Muss ich morgen arbeiten?", "Ich bin krank", "Wann hab ich Feierabend?", "Abfahrt morgen", "wer ist mein chef", "", null, "blabla xyz"]) expect([q, sprichtLeicht(q)]).toEqual([q, false]); for (const q of ["wann ich morgen anfangen", "where do i work tomorrow", "hastayım", "überstunde wie viel", "wer mein chef"]) expect([q, sprichtLeicht(q)]).toEqual([q, true]);
});
it("eine Woche bleibt ganz, sonst drei Einzelheiten ; der Notruf bleibt ; das Geld bekommt eine ehrliche Antwort", () => {
  const tag = (d) => ({ text: `Montag, ${d}.12.2026: 07:00–15:00, Musterstadt Bf` }), k = { text: "KW 53 (28.12.2026 bis 03.01.2027): Du hast 5 Schichten.", kopf: true };
  expect(T(leichteAntwort({ saetze: [k, ...[21, 22, 23, 24, 25].map(tag)] })).length).toBe(6); expect(T(leichteAntwort({ saetze: [k, tag(21)] }))[0]).toBe("Vom 28.12. bis 03.01. hast du 5 Schichten.");
  expect(T(leichteAntwort({ saetze: [{ text: "In deiner App steht gerade keine Nummer.", kopf: true }, { text: "Die Nummer trägt die Einsatzleitung ein." }, { text: "Du kannst auch im Chat deiner Schicht schreiben. Im Notfall zuerst 112.", grenze: true }, { text: "Soll ich das Büro fragen?" }] }))).toEqual(["In deiner App steht gerade keine Nummer.", "Das macht das Büro.", "Du kannst auch im Chat deiner Schicht schreiben. Im Notfall zuerst 112.", "Soll ich das Büro fragen?"]);
  const g = leichteAntwort({ saetze: [{ text: "Deine Lohnabrechnung ist noch nicht da.", kopf: true }, { text: "Die Abrechnung stellt die Lohnbuchhaltung bereit." }, { text: "x Wann das Geld kommt und wie viel es ist, steht nicht in deiner App.", grenze: true }, { text: "Soll ich das Büro fragen?" }] }); expect(T(g)).toEqual(["Wann dein Geld kommt, steht nicht in der App. Deine Lohnabrechnung ist noch nicht da.", "Das macht das Büro.", "Soll ich das Büro fragen?"]); expect(sprechtext(g, "de")).toMatch(/^Wann dein Geld kommt/u);
  expect(leichtText("Dezember 2026: Du hast 144 Std.")).toBe("Im Dezember 2026 hast du 144 Stunden."); expect(leichtText("37,5 Std. sind noch geplant")).toBe("37,5 Stunden sind noch geplant"); expect(leichtText("Morgen ist deine Baustelle Verwaltung Musterstadt.")).toBe("Morgen ist deine Baustelle Verwaltung Musterstadt.");
});
it("die Karte : einfache Worte, der Text der Nachricht bleibt Wort für Wort", () => {
  const b = { titel: "Verspätung melden", wartetAufJa: true, entwurf: { zeilen: [["An", "Disposition"], ["Text", "Ich komme später. Die Disposition weiß es."]] }, pruefungen: [], auftrag: { id: "x", vorschau: ["Die Nachricht im Chat an die Disposition senden", "Den Vorgang im Verlauf eintragen"] } }, h = (leicht) => renderToStaticMarkup(createElement(AuftragKarte, { befehl: b, stand: "offen", onJa() {}, onNein() {}, leicht })).replace(/<[^>]+>/gu, "|").replace(/\|+/gu, "|");
  expect(h(true)).toBe("|Verspätung melden|Noch nicht gesendet. Drück auf „Ja“.|An|das Büro|Text|Ich komme später. Die Disposition weiß es.|Nach deinem „Ja“:|Die Nachricht im Chat an das Büro senden|Ja|Nein|"); expect(h(false)).toMatch(/Entwurf — wartet auf dein Ja\|An\|Disposition/u); expect(leichteKarte("Schicht bestätigen")).toBe("Schicht bestätigen");
});
it("nach einer leichten Antwort spricht auch die Karte nach dem « Ja » leicht, und das Gespräch bleibt leicht", () => {
  const a = { id: "a1", text: "kiedy dostanę wypłatę", f: { saetze: [], vorschlaege: [{ text: "Ja, Büro fragen", frage: "Frag das Büro nach meiner Lohnabrechnung" }] } }, neu = (text) => leichtErbt([{ id: "a2", text, f: {} }], [a])[0].leichtVor;
  expect(["ja", "Ja, Büro fragen", "Frag das Büro nach meiner Lohnabrechnung", "Tak"].map(neu)).toEqual([true, true, true, true]); expect(["Wo arbeite ich morgen?", "Ja, und wann hab ich frei?"].map(neu)).toEqual([true, true]);
  const b = { id: "a1", text: "Ist mein Lohn da?", f: {} }; expect(leichtErbt([{ id: "a2", text: "ja" }], [b])[0].leichtVor).toBe(undefined); expect(leichtErbt([a], [a])[0]).toBe(a);
});
it("nicht verstanden : ein ruhiger Satz und drei Fragen zum Antippen ; ein fremdes « ja » ist ein Ja", async () => {
  const f = formulieren(frageStellen("blub blab", { drole: null, person: { name: "Max Muster", maId: "m1" } }, welt()), "de"), x = leichterEintrag({ id: "a", text: "blub blab", f }, true); expect(T(x.f)[0]).toBe("Das habe ich nicht verstanden."); expect(T(x.f).join(" ")).not.toMatch(AMT); expect(x.f.vorschlaege.map((v) => v.frage)).toContain("Wo arbeite ich morgen?"); expect(leichterEintrag({ id: "a", text: "blub blab", f }, false).f).toBe(f);
  const { jaNein } = await import("../../lib/assistent/maStimme1224.js"), { unterwegs } = await import("../../modules/assistent/unterwegs.js"); expect(["evet", "Tak.", "oui", "hayır", "nu", "ja", "da ist er", "nie wieder"].map(jaNein)).toEqual(["Ja", "Ja", "Ja", "Nein", "Nein", null, null, null]);
  const o = (faden) => ({ welt: welt(), kontext: { drole: null, person: { name: "Max Muster", maId: "m1" } }, faden, ordre: () => false, kennt: () => false }), frage = { id: "a", f: { nachfrage: true, vorschlaege: [{ text: "Ja, Büro fragen", frage: "Frag das Büro nach meinem Vertrag", sofort: true }] } };
  expect(unterwegs("evet", o([frage]))).toEqual({ satz: "Frag das Büro nach meinem Vertrag", sofort: true }); expect(unterwegs("evet", o([]))).toBe(null); const karte = { id: "b", befehl: { auftrag: {}, pruefungen: [] }, stand: "offen" }; expect(unterwegs("tak", o([karte])).ja).toBe(karte); expect(unterwegs("hayır", o([karte])).nein).toBe(karte);
});
