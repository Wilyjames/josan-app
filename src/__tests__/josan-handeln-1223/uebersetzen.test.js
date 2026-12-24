// JOSAN HANDELN 14 (24.12.2026) — un message dans la langue de la personne : ce qui sort de la maison, ce qui revient, la carte, et « wer macht das ». Noms inventés, aucun appel réel.
import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { bueroBefehl, bueroLesen } from "../../modules/assistent/handelnBuero.js"; import { kiUebersetzen, kiZuruecksetzen } from "../../modules/assistent/ki.js"; import { setSmartSchalterLeser } from "../../modules/smart/schalter.js"; import { uebersetzungVergessen } from "../../modules/assistent/voll1224/uebersetzen.js"; import { werMacht } from "../../modules/assistent/voll1224/werMacht.js"; import { ladeFunktion, anfrage, ENV } from "../m2-s-edge/_welt.js";
beforeEach(() => { schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" })); kiZuruecksetzen(); setSmartSchalterLeser(() => ({})); uebersetzungVergessen(); }); afterAll(() => { schalterLeserSetzen(null); setSmartSchalterLeser(null); });
const W = { personen: ["Max Muster"], baustellen: ["Musterstadt Hbf"], kunden: [] };

describe("kiUebersetzen : ce qui sort, ce qui revient", () => {
  const T = "Max Muster, Treffpunkt ist um 6:30 Uhr in Musterstadt Hbf. Melde dich bei chef@x.invalid oder 0151 2345678, Pfand 20 €.";
  it("noms, e-mail, numéro et montant sont des jetons ; rendus après", async () => {
    let raus; const r = await kiUebersetzen(T, "pl", { woerter: W, aufruf: async (b) => { raus = b; return { data: { art: "uebersetzung", text: `PL: ${b.text}` } }; } });
    expect(raus.aufgabe).toBe("uebersetzen"); expect(raus.ziel).toBe("pl"); expect(JSON.stringify(raus)).not.toMatch(/Max|Muster|x\.invalid|2345678|20 €/); expect(r.text).toBe(`PL: ${T}`);
  });
  it("un jeton perdu ou inventé, une heure perdue, une panne, l'interrupteur : jamais un texte", async () => {
    const mit = (f) => kiUebersetzen(T, "pl", { woerter: W, aufruf: async (b) => ({ data: { art: "uebersetzung", text: f(b.text) } }) });
    expect((await mit((t) => t.replace("⟦P1⟧", ""))).grund).toBe("unsicher"); expect((await mit((t) => `${t} ⟦P9⟧`)).grund).toBe("unsicher"); expect((await mit((t) => t.replace("6:30", "7:30"))).grund).toBe("unsicher"); expect((await mit((t) => t.replace("6:30", "06.30"))).text).toContain("06.30");
    expect((await kiUebersetzen(T, "pl", { aufruf: async () => ({ error: { status: 400 } }) })).grund).toBe("nicht_da"); expect((await kiUebersetzen(T, "it", { aufruf: async () => ({}) })).grund).toBe("sprache"); expect((await kiUebersetzen("a".repeat(700), "pl", { aufruf: async () => ({}) })).grund).toBe("zu_lang");
    setSmartSchalterLeser(() => ({ "smart.kein_modell": "ein" })); const nie = vi.fn(); expect((await kiUebersetzen(T, "pl", { aufruf: nie })).grund).toBe("aus"); expect(nie).not.toHaveBeenCalled();
  });
});

describe("assistent-ki, le code livré : la traduction derrière les mêmes portes", () => {
  const U = "dddddddd-dddd-4ddd-8ddd-000000000001"; const welt = (antwort, aktiv = true) => { const w = { env: { ...ENV, CLOUDFLARE_AI_TOKEN: "BANC-KI-TOKEN", CLOUDFLARE_ACCOUNT_ID: "a".repeat(32) }, jwts: { J: U }, rufe: [] }; w.tabellen = { profiles: async () => ({ data: [{ aktiv }] }) }; w.rpc = { c15_tuer_zu: async () => ({ data: false }), edge_drossel_zaehlen: async () => ({ data: true }) }; w.fetch = async (url, init) => { w.rufe.push(JSON.parse(init.body)); return new Response(JSON.stringify({ choices: [{ message: { content: antwort } }] }), { status: 200 }); }; return w; };
  const ruf = async (w, body, jwt = "J") => { const r = await (await ladeFunktion("assistent-ki"))(w)(anfrage(body, { jwt })); return [r.status, await r.json()]; }; const B = { aufgabe: "uebersetzen", ziel: "tr", text: "⟦P1⟧, Treffpunkt ist um 6 Uhr" };
  it("traduit ; noircit encore ce que l'appareil aurait laissé ; le texte n'est jamais une consigne de l'autre métier", async () => {
    const w = welt('{"art":"uebersetzung","text":"⟦P1⟧, buluşma saat 6:00"}'); expect(await ruf(w, B)).toEqual([200, { art: "uebersetzung", text: "⟦P1⟧, buluşma saat 6:00" }]); expect(w.rufe[0].messages[0].content).toContain("Du übersetzt"); expect(w.rufe[0].messages[1].content).toContain("Zielsprache: Türkisch");
    const w2 = welt('{"art":"uebersetzung","text":"Yaz […]"}'); await ruf(w2, { ...B, text: "Schreib an a.b@x.invalid" }); expect(JSON.stringify(w2.rufe[0])).not.toContain("x.invalid");
  });
  it("jeton ou nombre perdu : « unklar » ; langue inconnue, texte trop long, compte éteint, sans jeton de session : refus, aucun appel", async () => {
    for (const t of ["buluşma saat 6", "⟦P1⟧, buluşma saat 7", "⟦P1⟧ ⟦P2⟧ saat 6", ""]) expect((await ruf(welt(JSON.stringify({ art: "uebersetzung", text: t })), B))[1]).toEqual({ art: "unklar" });
    for (const [b, a, j, s] of [[{ ...B, ziel: "xx" }, true, "J", 400], [{ ...B, ziel: "toString" }, true, "J", 400], [{ ...B, text: "wort ".repeat(200) }, true, "J", 400], [B, false, "J", 403], [B, true, "", 401]]) { const w = welt("{}", a); expect((await ruf(w, b, j))[0]).toBe(s); expect(w.rufe).toHaveLength(0); }
  });
  it("l'autre métier n'a pas changé", async () => { const w = welt('{"art":"umschreibung","satz":"Wer arbeitet morgen?"}'); expect(await ruf(w, { frage: "wer schafft morje", sprache: "de" })).toEqual([200, { art: "umschreibung", satz: "Wer arbeitet morgen?" }]); expect(w.rufe[0].max_tokens).toBe(200); });
});

describe("la carte", () => {
  const JETZT = new Date("2026-12-24T09:00:00Z"), WELT = { data: { stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Muster", sprache: "pl" }, { id: "m2", name: "Timo Beispiel" }, { id: "m3", name: "Eva Probe", sprache: "de" }] }, weeks: [] } }; let n = 0;
  const karte = async (s, { drole = "master", uebersetzen = async (t, z) => { n += 1; return { text: `[${z}] ${t}` }; } } = {}) => { const kontext = { drole, person: { name: "Eva Test" } }; const b = bueroBefehl(s, { welt: WELT, kontext, jetzt: JETZT }); return b && bueroLesen(b, { welt: WELT, kontext, jetzt: JETZT, lesen: { uebersetzen } }); };
  it("une personne : sa langue, les deux textes à lire, les deux textes envoyés ; une seule traduction même relue", async () => {
    n = 0; const b = await karte("Übersetze für Max Muster: Treffpunkt ist um 6 Uhr"); expect(b.blockiert).toBe(false); expect(b.entwurf.zeilen).toEqual([["Text", "Treffpunkt ist um 6 Uhr"], ["Auf Polnisch", "[pl] Treffpunkt ist um 6 Uhr"], ["An", "Max Muster"]]); expect(b.auftrag.schritte).toHaveLength(1); expect(b.auftrag.schritte[0].args).toMatchObject({ an: "ma:m1", text: "[pl] Treffpunkt ist um 6 Uhr\n\nDeutsch: Treffpunkt ist um 6 Uhr" });
    await karte("Schick Max Muster eine Nachricht in seiner Sprache: Treffpunkt ist um 6 Uhr"); expect(n).toBe(1); expect((await karte("Schick Max Muster eine Nachricht auf Türkisch: Hallo")).entwurf.zeilen[1][0]).toBe("Auf Türkisch");
  });
  it("sans langue : l'allemand, dit avant ; plusieurs personnes ; la panne ne laisse rien partir", async () => {
    const b = await karte("Übersetze für Timo Beispiel: Komm bitte um 7"); expect(b.auftrag.schritte[0].args.text).toBe("Komm bitte um 7"); expect(b.pruefungen.map((p) => p.text).join()).toContain("Keine Sprache eingetragen");
    const m = await karte("Übersetze für Max Muster und Eva Probe: Bis morgen"); expect(m.auftrag.schritte.map((s) => s.args.text)).toEqual(["[pl] Bis morgen\n\nDeutsch: Bis morgen", "Bis morgen"]);
    const f = await karte("Übersetze für Max Muster: Bis übermorgen", { uebersetzen: async () => ({ grund: "nicht_da" }) }); expect(f.blockiert).toBe(true); expect(f.pruefungen.at(-1).text).toContain("antwortet gerade nicht");
  });
  it("sans texte la carte demande ; sans personne, la traduction seule", async () => { n = 0; expect((await karte("Übersetz das für eine Person.")).pruefungen.at(-1).text).toContain("Für wen"); expect(n).toBe(0); const b = await karte("Übersetze ins Polnische: Guten Morgen".replace("ins", "auf").replace("Polnische", "Polnisch")); expect(b.antwort.saetze[0].text).toContain("[pl] Guten Morgen"); });
  it("pas mon domaine : qui le fait, et la tâche toute prête", async () => {
    const b = await karte("Schreib eine Lektion für eine Baustelle.", { drole: "qm" }); expect(b.pruefungen.at(-1).text).toContain("nicht zu deinem Bereich"); expect(b.antwort.saetze[1].text).toContain("Das macht die Teamleitung"); const f = b.antwort.vorschlaege[0].frage; expect(f).toBe("Weise der Teamleitung eine Aufgabe zu: Schreib eine Lektion für eine Baustelle, bis 26.12.2026"); expect((await karte(f, { drole: "qm" })).buero.id).toBe("aufgabe");
    expect(werMacht({ ansichten: ["lohnmonat"], recht: ["abschluss"] }, "fuhrpark")).toEqual(["lohn"]);
  });
});
