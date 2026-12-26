// S2 24.12 — Wily über sich selbst : ce que l'écran fait d'un bouton se dit d'une phrase, avec le même droit, après le « Ja ». Rien de vrai : un magasin en mémoire.
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const lager = new Map(); const sp = { getItem: (k) => (lager.has(k) ? lager.get(k) : null), setItem: (k, v) => { lager.set(k, String(v)); }, removeItem: (k) => { lager.delete(k); } };
vi.mock("../../modules/smart/speicher.js", async (o) => ({ ...(await o()), geraeteSpeicher: () => sp }));
const KI = { an: true, darf: true, gesetzt: [] };
vi.mock("../../modules/smart/kiSchalter.js", () => ({ kiSchalterSichtbar: () => KI.darf, kiIstAn: () => KI.an, kiSetzen: async (an) => { KI.gesetzt.push(an); KI.an = an; return {}; } }));
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const G = await import("../../lib/assistent/gedaechtnis.js"); const D = await import("../../lib/assistent/dauerauftraege.js");
const { dauerKurz, schickDas } = await import("../../modules/assistent/voll1224/schickDas.js");
beforeEach(() => { lager.clear(); KI.an = true; KI.darf = true; KI.gesetzt = []; schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" })); }); afterAll(() => schalterLeserSetzen(null));
const JETZT = new Date("2026-12-24T10:00:00Z"), welt = { data: { stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Muster" }] }, weeks: [{ blocks: [{ titles: Array(7).fill("Musterstadt Gbf") }] }] } };
const karte = async (s, drole = "einsatzleiter") => { const kontext = { drole, person: { name: "Eva Test" } }; const b = bueroBefehl(s, { welt, kontext, jetzt: JETZT }); return b && bueroLesen(b, { welt, kontext, jetzt: JETZT }); };
const tun = async (k) => { const T = mitBueroTueren({ gehZu: () => true }); const s = k.auftrag.schritte[0]; return T[s.porte](s.args); };
const halt = (k) => k.pruefungen.at(-1).text;

describe("Verlauf und Favoriten", () => {
  it("« Vergiss alles » : la carte dit combien, le Ja vide ; un Verlauf vide se dit", async () => {
    G.verlaufMerken(sp, G.verlaufEintrag({ text: "Wer arbeitet morgen?" })); G.verlaufMerken(sp, G.verlaufEintrag({ text: "Was liegt bei mir?" }));
    const k = await karte("Vergiss alles"); expect(k.blockiert).toBe(false); expect(k.entwurf.zeilen).toContainEqual(["Einträge", "2"]); expect((await tun(k)).ok).toBe(true); expect(G.verlaufLesen(sp)).toEqual([]);
    expect(halt(await karte("Lösch den Verlauf"))).toContain("schon leer");
  });
  it("« Merk dir diese Frage » : la dernière question du Verlauf, une seule fois ; le retour l'enlève", async () => {
    expect(halt(await karte("Merk dir diese Frage"))).toContain("noch keine Frage"); G.verlaufMerken(sp, G.verlaufEintrag({ text: "Wer arbeitet morgen?" }));
    const k = await karte("Merk dir diese Frage"); expect(k.entwurf.zeilen).toEqual([["Frage", "Wer arbeitet morgen?"]]); const r = await tun(k); expect(r).toEqual({ ok: true, neu: true }); expect(G.favoritenLesen(sp)).toEqual(["Wer arbeitet morgen?"]);
    expect(halt(await karte("Merk dir das"))).toContain("schon bei deinen Favoriten");
    expect((await mitBueroTueren({}).selbstFrageVergessen({ text: "Wer arbeitet morgen?", ergebnis: r })).ok).toBe(true); expect(G.favoritenLesen(sp)).toEqual([]);
  });
});
describe("Dauerauftrag beenden", () => {
  const neu = (satz) => { const a = D.dauerauftragNeu({ satz, rhythmus: { tage: [0], uhrzeit: "08:00" } }); D.dauerauftragMerken(sp, a); return a; };
  it("un seul : celui-là ; plusieurs : Wily demande lequel, ou le titre dit le choisit ; le retour le relance", async () => {
    expect(halt(await karte("Lösch den Dauerauftrag"))).toContain("kein Dauerauftrag"); const a = neu("Zeig mir die offenen Posten"); if (a.refus) return;
    const k = await karte("Beende den Dauerauftrag"); expect(k.blockiert).toBe(false); expect((await tun(k)).ok).toBe(true); expect(D.dauerauftraegeLesen(sp).find((x) => x.id === a.id).stand).toBe("beendet");
    expect((await mitBueroTueren({}).selbstDauerWieder(k.auftrag.schritte[0].args)).ok).toBe(true); expect(D.dauerauftraegeLesen(sp).find((x) => x.id === a.id).stand).toBe("aktiv");
    neu("Zeig mir die fehlenden Leistungsnachweise"); expect(halt(await karte("Beende den Dauerauftrag"))).toContain("Welchen Dauerauftrag"); expect((await karte("Beende den Dauerauftrag „offenen Posten“")).auftrag.schritte[0].args.auftraege).toHaveLength(1); expect((await karte("Lösch alle Daueraufträge")).auftrag.schritte[0].args.auftraege).toHaveLength(2);
  });
});
describe("KI", () => {
  it("avec le droit : la carte, puis le serveur ; déjà ainsi : dit ; sans le droit : refus avant le Ja", async () => {
    const k = await karte("Schalte die KI aus"); expect(k.blockiert).toBe(false); expect((await tun(k)).ok).toBe(true); expect(KI.gesetzt).toEqual([false]);
    expect(halt(await karte("Schalte die KI aus"))).toContain("schon aus"); expect((await karte("KI an")).auftrag.schritte[0].args).toEqual({ an: true });
    KI.darf = false; const n = await karte("Schalte die KI an"); expect(n.blockiert).toBe(true); expect(halt(n)).toContain("nur die Profile");
  });
});
describe("Wörterbuch", () => {
  it("le mot et sa Bedeutung se lisent ; seule l'Administration écrit", async () => {
    const k = await karte("Merk dir das Wort „Musti“ für die Baustelle Musterstadt Gbf", "master"); expect(k.entwurf.zeilen.slice(0, 2)).toEqual([["Wort", "Musti"], ["Bedeutung", "Musterstadt Gbf"]]); expect(k.auftrag.schritte[0].args.bedeutung).toEqual({ art: "baustelle", name: "Musterstadt Gbf" });
    expect((await karte("Merk dir das Wort Maxi für Max Muster", "master")).auftrag.schritte[0].args.bedeutung).toEqual({ art: "person", name: "Max Muster" });
    expect(halt(await karte("Merk dir das Wort „Musti“ für die Baustelle Musterstadt Gbf"))).toContain("pflegt der Administrator"); expect(halt(await karte("Merk dir das Wort Blub für Irgendwas", "master"))).toContain("„Irgendwas“ kenne ich nicht");
  });
});
describe("les phrases courtes qui deviennent l'ordre connu", () => {
  it("« Sag mir jeden Montag die offenen Posten » → Dauerauftrag avec 8 Uhr ; l'heure dite reste", () => {
    expect(dauerKurz("Sag mir jeden Montag die offenen Posten")).toEqual({ satz: "Jeden Montag um 8 Uhr: Zeig mir die offenen Posten" }); expect(dauerKurz("Zeig mir täglich um 7:30 Uhr die fehlenden Leistungsnachweise.").satz).toBe("Täglich um 7:30 Uhr: Zeig mir die fehlenden Leistungsnachweise");
    expect(dauerKurz("Sag mir, wer morgen arbeitet")).toBeNull(); expect(dauerKurz("Sag mir jeden Abend, wo ich morgen arbeite")).toBeNull();
  });
  it("« Übergib die Sache an die Verwaltung » part comme « Frag die Verwaltung »", () => { const f = [{ f: { saetze: [{ text: "Der Ausweis fehlt" }] } }]; expect(schickDas("Übergib die Sache an die Verwaltung", f, { drole: "einsatzleiter" }, (x) => x.f.saetze[0].text).satz).toBe("Frag die Verwaltung: Zur Kenntnis: Der Ausweis fehlt"); });
});
