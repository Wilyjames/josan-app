// ============================================================
//  N3 « reste Q2 », A5 = ligne 159 de C (13.12.2026) — « VOM EREIGNIS GESTARTET », côté client (clé n3:q2_reste_1213).
//  Données INVENTÉES. Le manque (AUS, hier) : aucune carte ne dit qu'un événement a posé son Ablauf ; aucune porte appelée.
//   ① la porte : AUS → null sans appel ; profil principal hors GF / Administrator / Einsatzleitung → null sans appel ;
//      refus du serveur → { fehler, code }
//   ② les mots : l'événement (jamais de santé), le geste, le stand (gestartet, wartet auf Ja, Stufe 0, Ja, Nein, geschlossen)
//   ③ l'écran : AUS l'Ablauf-Kontrolle d'hier à l'octet ; AN la carte sous la Kontrolle pour les trois profils ; aucun
//      <select>, aucun champ date, aucun mot de santé, « Zu den Vorschlägen » n'est qu'un lien
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import * as F from "../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { ereignisStartAn, ereignisStartsLesen, ereignisWort, startStand, startMeta, startSatz, EREIGNIS_WORT } from "../../modules/zwillingRegler/q2rest/ereignisStart.js";
import EreignisStartKarte from "../../modules/zwillingRegler/q2rest/EreignisStartKarte.jsx";
import AblaufKontrolle from "../../modules/zwillingRegler/etape6/components/AblaufKontrolle.jsx";

const CLE = "n3:q2_reste_1213";
const AK = "zwilling:ablauf_kontrolle_1213";
function karte(k) { F._readFromFuerBank(k); schalterLeserSetzen(() => k); }
afterEach(() => { F._readFromFuerBank({}); schalterLeserSetzen(F.readFromKarte); setVerlaufAkteur(null); });

const S1 = { art: "neuer_auftrag", tun: "starten", ablauf: "neue_baustelle", nr: 1, stufe: 1, name: "Neue Baustelle", stand: "offen", gestartet: true, am: "2026-12-13T09:41:00Z" };
const S2 = { art: "baustellenende", tun: "starten", ablauf: "baustellenende", nr: 1, stufe: 1, name: "Baustellenende", stand: "offen", gestartet: false, am: "2026-12-13T08:15:00Z" };
const S3 = { art: "ausfall", tun: "starten", ablauf: "abwesenheit_ersatz", nr: 1, stufe: 0, name: "Abwesenheit · Ersatz", stand: "offen", gestartet: false, am: "2026-12-12T16:02:00Z" };
const S4 = { art: "ln_abgelehnt", tun: "melden", ablauf: "ln_anforderung", nr: 4, stufe: 1, name: "LN-Anforderung", stand: "offen", gestartet: false, am: "2026-12-12T11:30:00Z" };
const D = { starts: [S1, S2, S3, S4] };
const AKD = { gelesen: true, tag: "2026-12-13", alles: true, befunde: [] };
const GESUNDHEIT = /krank|unfall|urlaub|diagnos|attest|verletz|arzt/i;
const ohneStil = (s) => s.replace(/<style>[\s\S]*?<\/style>/g, "");

describe("① la porte", () => {
  it("AUS : null, aucun appel", async () => {
    karte({});
    const rpc = vi.fn(async () => D);
    expect(ereignisStartAn()).toBe(false);
    expect(await ereignisStartsLesen({ drole: "chefin", rpc })).toBeNull();
    karte({ [CLE]: "aus" });
    expect(await ereignisStartsLesen({ drole: "master", rpc })).toBeNull();
    expect(rpc).not.toHaveBeenCalled();
  });
  it("AN : hors liste → null sans appel ; GF, Administrator, Einsatzleitung → la réponse ; refus → { fehler, code }", async () => {
    karte({ [CLE]: "an" });
    const rpc = vi.fn(async () => D);
    for (const d of ["lohn", "verwaltung", "teamleiter", "", null]) expect(await ereignisStartsLesen({ drole: d, rpc })).toBeNull();
    expect(rpc).not.toHaveBeenCalled();
    for (const d of ["chefin", "master", "einsatzleiter"]) expect(await ereignisStartsLesen({ drole: d, rpc })).toBe(D);
    expect(rpc).toHaveBeenCalledWith("n3_ereignis_starts_lesen", {});
    const nein = vi.fn(async () => { throw Object.assign(new Error("x"), { code: "42501" }); });
    expect(await ereignisStartsLesen({ drole: "chefin", rpc: nein })).toEqual({ fehler: true, code: "42501" });
    expect(await ereignisStartsLesen({ drole: "chefin", rpc: async () => ({}) })).toEqual({ fehler: true, code: "" });
  });
});

describe("② les mots", () => {
  it("les événements en allemand, aucun de santé", () => {
    expect(ereignisWort("ausfall")).toBe("Schicht ohne Besetzung");
    expect(ereignisWort("krankmeldung")).toBe("Ereignis");
    expect(J(EREIGNIS_WORT)).not.toMatch(GESUNDHEIT);
  });
  it("le stand de chaque départ", () => {
    expect(startStand(S1)).toMatchObject({ stand: "ok", wort: "Gestartet" });
    expect(startStand(S2)).toMatchObject({ stand: "warn", wort: "Wartet auf Ja" });
    expect(startStand(S3)).toMatchObject({ stand: "warn", wort: "Nur mit Ja" });
    expect(startStand(S4)).toMatchObject({ stand: "info", wort: "Wartet auf Ja", satz: "Meldung an Schritt 4 eines laufenden Ablaufs." });
    expect(startStand({ ...S2, stand: "angenommen" }).wort).toBe("Mit Ja bestätigt");
    expect(startStand({ ...S2, stand: "verworfen" }).wort).toBe("Abgelehnt");
    expect(startStand({ ...S2, stand: "automatisch" }).wort).toBe("Vom Netz geschlossen");
  });
  it("la méta et la phrase de tête", () => {
    expect(startMeta(S1)).toBe("Neuer Auftrag · startet den Ablauf · 13.12. 09:41");
    expect(startMeta(S4)).toBe("LN abgelehnt · meldet Schritt 4 · 12.12. 11:30");
    expect(startSatz(D)).toBe("4 Ereignisse haben ihren Ablauf angestoßen — 1 läuft — 3 warten auf Ja.");
    expect(startSatz({ starts: [] })).toBe("Noch kein Ereignis hat einen Ablauf angestoßen.");
  });
});

const J = (x) => JSON.stringify(x);

describe("③ l'écran", () => {
  it("AUS : l'Ablauf-Kontrolle d'hier à l'octet", () => {
    karte({ [AK]: "an" });
    setVerlaufAkteur({ name: "Leitung (erfunden)", drole: "chefin" });
    const aus = r(h(AblaufKontrolle, { start: AKD }));
    expect(aus).not.toContain("Vom Ereignis gestartet");
    karte({ [AK]: "an", [CLE]: "aus" });
    expect(r(h(AblaufKontrolle, { start: AKD }))).toBe(aus);
  });
  it("AN : la carte sous la Kontrolle pour GF, Administrator, Einsatzleitung ; pas pour un autre profil principal", () => {
    karte({ [AK]: "an", [CLE]: "an" });
    for (const d of ["chefin", "master", "einsatzleiter"]) {
      setVerlaufAkteur({ name: "Büro (erfunden)", drole: d });
      expect(r(h(AblaufKontrolle, { start: AKD, ereignisStart: { start: D } })), d).toContain("Vom Ereignis gestartet");
    }
    setVerlaufAkteur({ name: "Büro (erfunden)", drole: "verwaltung", droles: ["chefin"] });
    expect(r(h(AblaufKontrolle, { start: AKD, ereignisStart: { start: D } }))).not.toContain("Vom Ereignis gestartet");
  });
  it("le rendu : quatre départs, leurs stands, le lien ; aucun <select>, champ date ni mot de santé", () => {
    karte({ [CLE]: "an" });
    const html = r(h(EreignisStartKarte, { start: D, drole: "chefin" }));
    for (const t of ["Neue Baustelle", "Baustellenende", "Abwesenheit · Ersatz", "LN-Anforderung", "Gestartet", "Wartet auf Ja", "Nur mit Ja", "Zu den Vorschlägen", "Schicht ohne Besetzung"])
      expect(html).toContain(t);
    expect(html).toContain('data-anker="zwilling.ereignis_start"');
    expect(html).not.toMatch(/<select|type="date"/);
    expect(ohneStil(html)).not.toMatch(GESUNDHEIT);
    expect(ohneStil(html)).not.toMatch(/undefined|null|NaN|\[object/);
  });
  it("vide, chargement, panne : chaque état dit quelque chose", () => {
    karte({ [CLE]: "an" });
    expect(r(h(EreignisStartKarte, { start: { starts: [] }, drole: "master" }))).toContain("Noch nichts angestoßen.");
    expect(r(h(EreignisStartKarte, { drole: "master", lesen: async () => D }))).toContain("Ereignisse werden gelesen");
    expect(r(h(EreignisStartKarte, { start: { fehler: true, code: "" }, drole: "master" }))).toContain("konnten nicht gelesen werden");
    expect(r(h(EreignisStartKarte, { start: D, drole: "lohn" }))).toBe("");
  });
});
