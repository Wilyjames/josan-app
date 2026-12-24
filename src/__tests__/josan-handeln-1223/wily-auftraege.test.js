// S2 24.12 — la porte de l'onglet « Aufträge » : ce que Wily a fait, et le retour, même après un rechargement. Rien de vrai : un magasin en mémoire.
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const lager = new Map(); const sp = { getItem: (k) => (lager.has(k) ? lager.get(k) : null), setItem: (k, v) => { lager.set(k, String(v)); }, removeItem: (k) => { lager.delete(k); } };
vi.mock("../../modules/smart/speicher.js", async (o) => ({ ...(await o()), geraeteSpeicher: () => sp }));
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js"); const { laeufeVergessen, laufFinden } = await import("../../lib/assistent/laufSpeicher1224.js");
const { wilyAuftraege, wilyZurueck } = await import("../../modules/assistent/wilyAuftraege.js"); const { entwurfMerken, entwurfNachLauf } = await import("../../modules/assistent/handeln.js"); const G = await import("../../lib/assistent/gedaechtnis.js"); const { mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
beforeEach(() => { lager.clear(); laeufeVergessen(); schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" })); }); afterAll(() => schalterLeserSetzen(null));
const eva = { name: "Eva Test", rolle: "einsatzleiter" }, basis = { gehZu: () => true }, auftrag = { id: "x", titel: "Frage merken", stufe: "ausfuehren", schritte: [{ porte: "selbstFrageMerken", args: { text: "Wer arbeitet morgen?" }, text: "Die Frage merken" }] };
const tun = (a = auftrag, wer = eva) => auftragAusfuehren(a, { akteur: wer, tueren: mitBueroTueren(basis), speicher: sp, frage: "Merk dir das", wahl: true });

const { abendBericht } = await import("../../lib/assistent/abend.js");
describe("l'onglet « Aufträge »", () => {
  it("dit l'ordre, son état et ce que le retour ferait ; le retour le défait une fois", async () => {
    const r = await tun(); expect(r.ok).toBe(true); expect(G.favoritenLesen(sp)).toEqual(["Wer arbeitet morgen?"]);
    expect(wilyAuftraege({ person: eva })).toMatchObject([{ id: r.auftragId, titel: "Frage merken", stand: "erledigt", standText: "Ausgeführt", zurueck: ["Die Frage wieder aus den Favoriten nehmen"] }]);
    expect(await wilyZurueck(r.auftragId, { tueren: basis, akteur: eva })).toMatchObject({ ok: true, text: "Zurückgenommen.", gegen: null }); expect(G.favoritenLesen(sp)).toEqual([]);
    expect(wilyAuftraege({ person: eva })[0]).toMatchObject({ stand: "zurueck", standText: "Zurückgenommen", zurueck: [] });
    expect((await wilyZurueck(r.auftragId, { tueren: basis, akteur: eva })).text).toContain("schon zurückgenommen"); G.favoritUmschalten(sp, "Wer arbeitet morgen?");
    await rueckgaengigAusfuehren(r, { tueren: mitBueroTueren(basis), akteur: eva, wahl: true }); expect(G.favoritenLesen(sp)).toEqual(["Wer arbeitet morgen?"]);   // la carte ne le défait pas une seconde fois
  });
  it("retiré, il le reste après une nouvelle connexion : le livre le garde, pas seulement la fenêtre — par la carte comme par l'onglet ; à moitié retiré, il ne le dit pas", async () => {
    const stand = () => wilyAuftraege({ person: eva }).map((z) => z.standText), neueFenster = () => laeufeVergessen();
    const r = await tun(); await rueckgaengigAusfuehren(r, { tueren: mitBueroTueren(basis), akteur: eva, wahl: true }); neueFenster(); expect(stand()).toEqual(["Zurückgenommen"]);   // la carte
    const s = await tun(); expect(stand()).toEqual(["Ausgeführt", "Zurückgenommen"]); expect((await wilyZurueck(s.auftragId, { tueren: basis, akteur: eva })).ok).toBe(true); neueFenster(); expect(stand()).toEqual(["Zurückgenommen", "Zurückgenommen"]);   // l'onglet
    expect(JSON.parse(lager.get("josan:assistent:auftraege"))[0]).toMatchObject({ stand: "erledigt", zurueck: true });
    const h = await tun(), nein = { ...mitBueroTueren(basis), selbstFrageVergessen: async () => ({ ok: false, refus: { code: "x", text: "Gerade nicht." } }) };
    await rueckgaengigAusfuehren(h, { tueren: nein, akteur: eva, wahl: true }); neueFenster(); expect(stand()[0]).toBe("Ausgeführt");
  });
  it("un « Ja » se montre une fois : l'ordre exécuté, pas aussi son brouillon ; un brouillon qui attend, ou seul à le dire, reste", async () => {
    const t0 = "2026-12-24T08:00:00.000Z", befehl = { wartetAufJa: true, auftrag }, titel = () => wilyAuftraege({ person: eva }).map((z) => [z.titel, z.standText]);
    const id = entwurfMerken(sp, befehl, { akteur: eva, frage: "Merk dir das", jetzt: t0 }); expect(titel()).toEqual([["Frage merken", "Wartet auf dein Ja"]]);
    const r = await tun(); entwurfNachLauf(sp, id, r); expect(r.ok).toBe(true); expect(wilyAuftraege({ person: eva })).toMatchObject([{ id: r.auftragId, standText: "Ausgeführt", zurueck: ["Die Frage wieder aus den Favoriten nehmen"] }]);
    const zwei = entwurfMerken(sp, befehl, { akteur: eva, frage: "Merk dir das" }); expect(titel()).toEqual([["Frage merken", "Wartet auf dein Ja"], ["Frage merken", "Ausgeführt"]]);
    const nein = await auftragAusfuehren(auftrag, { akteur: eva, tueren: {}, speicher: sp, frage: "Merk dir das" }); entwurfNachLauf(sp, zwei, nein); expect(titel()).toEqual([["Frage merken", "Nicht ausgeführt"], ["Frage merken", "Ausgeführt"]]);
    const allein = entwurfMerken(sp, befehl, { akteur: eva, frage: "Noch eine" }); entwurfNachLauf(sp, allein, { ok: false, refus: { text: "Nicht erreichbar." } }); expect(titel()[0]).toEqual(["Frage merken", "Nicht ausgeführt"]); expect(titel()).toHaveLength(3);
  });
  it("le compte rendu du soir compte un « Ja » une fois, et plus du tout s'il est retiré", async () => {
    const getan = () => abendBericht(JSON.parse(lager.get("josan:assistent:auftraege"))).getan.map((x) => x.titel), id = entwurfMerken(sp, { wartetAufJa: true, auftrag }, { akteur: eva, frage: "Merk dir das" });
    const r = await tun(); entwurfNachLauf(sp, id, r); expect(getan()).toEqual(["Frage merken"]); await wilyZurueck(r.auftragId, { tueren: basis, akteur: eva }); expect(getan()).toEqual([]);
  });
  it("une autre personne sur le même appareil ne voit ni ne défait cet ordre ; un livre illisible se dit", async () => {
    const r = await tun(); const max = { name: "Max Test", rolle: "lohn" }; expect(wilyAuftraege({ person: max })).toEqual([]); expect((await wilyZurueck(r.auftragId, { tueren: basis, akteur: max })).ok).toBe(false); expect(G.favoritenLesen(sp).length).toBe(1);
    lager.set("josan:assistent:auftraege", "{kaputt"); expect(wilyAuftraege({ person: eva })).toBeNull();
  });
  it("un retour refusé à moitié garde l'étape qui reste ; un message parti est proposé à nouveau, jamais effacé", async () => {
    const T = { ...basis, sende: async () => ({ id: "n1" }), a: async () => ({ ok: true }) }; const a2 = { ...auftrag, schritte: [...auftrag.schritte, { porte: "sende", args: { an: "ma:m1", titel: "Hallo", text: "Hallo" }, text: "Senden" }] };
    const r = await auftragAusfuehren(a2, { akteur: eva, tueren: { ...mitBueroTueren(T), sende: T.sende, empfaengerFuer: async () => "m1@example.test" }, speicher: sp, wahl: true }); expect(r.ok).toBe(true);
    const z = { ...mitBueroTueren(T), selbstFrageVergessen: async () => ({ ok: false, refus: { code: "x", text: "Gerade nicht." } }) };
    expect((await rueckgaengigAusfuehren(r, { tueren: z, akteur: eva, wahl: true })).ok).toBe(false); expect(laufFinden(r.auftragId).rueckgaengig.map((s) => s.porte)).toEqual(["selbstFrageMerken"]);
  });
  it("un message déjà parti : le retour rend la seconde nouvelle à proposer", async () => {
    const T = { ...basis, sende: async () => ({ id: "n1" }), empfaengerFuer: async () => "m1@example.test" }, a = { ...auftrag, schritte: [{ porte: "sende", args: { an: "ma:m1", titel: "Hallo", text: "Hallo" }, text: "Senden" }] };
    const r = await auftragAusfuehren(a, { akteur: eva, tueren: T, speicher: sp, wahl: true }); expect(r.ok).toBe(true); expect((await wilyZurueck(r.auftragId, { tueren: T, akteur: eva })).gegen.titel).toBe("Zweite Nachricht senden");
  });
});
