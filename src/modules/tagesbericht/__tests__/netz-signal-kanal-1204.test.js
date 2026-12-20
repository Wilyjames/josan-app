// ============================================================
//  M10-A14 (04.12) lot t6b — signalKanal.js (PUR) : la règle (miroir du serveur) et le rejeu de 4 semaines. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { ruheEnde, ruheBis, berlinStunde, kanalZeile, kanalVon, kanalGeste, kanalForm, kanalAenderung, kanalVergleich, kanalSignale, kanalZeilen,
  kanalText, kanalFehler, kanalVersionZeilen, kanalWorte, KANAL_TEXT } from "../signalKanal.js";

const Z = (iso) => Date.parse(iso);
describe("la règle", () => {
  it("berlinStunde : heure d'hiver / d'été ; heure absente (29.03 02:00) et double (25.10 02:00) → décalage d'hiver, comme PostgreSQL", () => {
    expect(new Date(berlinStunde("2026-12-04", 6)).toISOString()).toBe("2026-12-04T05:00:00.000Z");
    expect(new Date(berlinStunde("2026-07-01", 6)).toISOString()).toBe("2026-07-01T04:00:00.000Z");
    expect(new Date(berlinStunde("2026-03-29", 2)).toISOString()).toBe("2026-03-29T01:00:00.000Z");
    expect(new Date(berlinStunde("2026-10-25", 2)).toISOString()).toBe("2026-10-25T01:00:00.000Z");
  });
  it("ruheEnde : dedans → la fin ; dehors → null ; passe minuit ; fenêtre invalide → null", () => {
    expect(new Date(ruheEnde(22, 6, Z("2026-12-04T22:30:00Z"))).toISOString()).toBe("2026-12-05T05:00:00.000Z");   // 23:30 Berlin
    expect(new Date(ruheEnde(22, 6, Z("2026-12-05T03:00:00Z"))).toISOString()).toBe("2026-12-05T05:00:00.000Z");   // 04:00 Berlin
    expect(ruheEnde(22, 6, Z("2026-12-04T11:00:00Z"))).toBe(null);
    expect(new Date(ruheEnde(8, 12, Z("2026-12-04T08:59:00Z"))).toISOString()).toBe("2026-12-04T11:00:00.000Z");   // 09:59 Berlin
    expect(ruheEnde(8, 12, Z("2026-12-04T11:00:00Z"))).toBe(null);   // 12:00 : fini
    for (const [v, b] of [[5, 5], [-1, 3], [3, 24], [1.5, 3], [null, 3]]) expect(ruheEnde(v, b, Z("2026-12-04T03:00:00Z"))).toBe(null);
  });
  it("kanalZeile / kanalVon : défauts (« * » glocke, keine ; un type suit « * ») ; un type a sa fenêtre ou « keine » ; digest sans battement = glocke", () => {
    expect(kanalZeile([], "*")).toEqual({ kanal: "glocke", ruhe: "keine", ruhe_von: null, ruhe_bis: null, digest_stunde: 7, wochenende: false, version: 0 });
    expect(kanalZeile([], "glocke:x")).toMatchObject({ kanal: "standard", ruhe: "standard" });
    const k = [{ signal: "*", kanal: "digest", ruhe: "fenster", ruhe_von: 22, ruhe_bis: 6, digest_stunde: 7, wochenende: false, version: 2 },
      { signal: "glocke:unfall", kanal: "glocke", ruhe: "keine", version: 3 }, { signal: "glocke:leise", kanal: "still", ruhe: "standard", version: 4 }];
    expect(kanalVon(k, "glocke:x", { digestBereit: true })).toEqual({ kanal: "digest", ruhe_von: 22, ruhe_bis: 6, wochenende: false });
    expect(kanalVon(k, "glocke:x", { digestBereit: false })).toEqual({ kanal: "glocke", ruhe_von: 22, ruhe_bis: 6, wochenende: false });
    expect(kanalVon(k, null, { digestBereit: true })).toEqual({ kanal: "digest", ruhe_von: 22, ruhe_bis: 6, wochenende: false });
    expect(kanalVon(k, "glocke:unfall")).toEqual({ kanal: "glocke", ruhe_von: null, ruhe_bis: null, wochenende: false });
    expect(kanalVon(k, "glocke:leise")).toEqual({ kanal: "still", ruhe_von: 22, ruhe_bis: 6, wochenende: false });
    expect(kanalGeste(k, "glocke:x", Z("2026-12-04T23:00:00Z"))).toEqual({ kanal: "glocke", bis: Z("2026-12-05T05:00:00Z") });
    expect(kanalGeste(k, "glocke:unfall", Z("2026-12-04T23:00:00Z"))).toEqual({ kanal: "glocke", bis: null });
    expect(kanalGeste(k, "glocke:leise", Z("2026-12-04T23:00:00Z"))).toEqual({ kanal: "still", bis: null });
  });
  it("décisions M10 : escalade Leitung / GF toujours en Glocke ; samedi / dimanche calmes si « wochenende » (→ lundi 0 h)", () => {
    const k = [{ signal: "*", kanal: "still", ruhe: "fenster", ruhe_von: 22, ruhe_bis: 6, digest_stunde: 7, wochenende: true, version: 1 },
      { signal: "glocke:unfall", kanal: "glocke", ruhe: "keine", version: 2 }];
    const sa = Z("2026-12-05T11:00:00Z");   // samedi 12:00 Berlin
    expect(kanalGeste(k, "glocke:x", sa, { geste: { aktion: "erinnern", palier: 3 } })).toEqual({ kanal: "glocke", bis: Z("2026-12-06T23:00:00Z") });
    expect(kanalGeste(k, "glocke:x", sa, { geste: { aktion: "erinnern", palier: 2 } })).toEqual({ kanal: "still", bis: null });
    expect(kanalGeste(k, "glocke:unfall", sa)).toEqual({ kanal: "glocke", bis: null });   // « keine » : ni fenêtre ni week-end
    expect(ruheBis({ wochenende: true, ruhe_von: null, ruhe_bis: null }, Z("2026-12-06T22:30:00Z"))).toBe(Z("2026-12-06T23:00:00Z"));   // dimanche 23:30
    expect(ruheBis({ wochenende: true, ruhe_von: null, ruhe_bis: null }, Z("2026-12-04T11:00:00Z"))).toBe(null);   // vendredi
    expect(ruheBis({ wochenende: true, ruhe_von: null, ruhe_bis: null }, Z("2026-03-28T11:00:00Z"))).toBe(Z("2026-03-29T22:00:00Z"));   // lundi 30.03 0 h, heure d'été
  });
  it("kanalForm : la forme fermée du serveur", () => {
    expect(kanalForm("*", { kanal: "glocke", ruhe: "fenster", ruhe_von: 22, ruhe_bis: 6 })).toEqual({ kanal: "glocke", ruhe: "fenster", ruhe_von: 22, ruhe_bis: 6, digest_stunde: 7, wochenende: false });
    expect(kanalForm("*", { kanal: "digest", ruhe: "keine", digest_stunde: 6, wochenende: true })).toMatchObject({ digest_stunde: 6, wochenende: true });
    for (const e of [{ digest_stunde: 24 }, { digest_stunde: 6.5 }, { wochenende: "ja" }]) expect(kanalForm("*", { kanal: "glocke", ruhe: "keine", ...e }).fehler, J(e)).toBeTruthy();
    expect(kanalForm("glocke:x", { kanal: "glocke", ruhe: "keine", wochenende: true }).fehler).toBeTruthy();
    expect(kanalForm("glocke:x", { kanal: "standard", ruhe: "standard" })).toEqual({ kanal: "standard", ruhe: "standard", ruhe_von: null, ruhe_bis: null, digest_stunde: null, wochenende: null });
    for (const e of [{ kanal: "standard", ruhe: "keine" }, { kanal: "glocke", ruhe: "standard" }, { kanal: "laut", ruhe: "keine" }, { kanal: "glocke", ruhe: "fenster", ruhe_von: 3, ruhe_bis: 3 },
      { kanal: "glocke", ruhe: "fenster", ruhe_von: "3", ruhe_bis: 4 }, { kanal: "glocke", ruhe: "keine", ruhe_von: 3 }]) expect(kanalForm("*", e).fehler, J(e)).toBeTruthy();
  });
});
const J = (x) => JSON.stringify(x);

describe("le changement et le rejeu", () => {
  const ANTWORT = { kanaele: [], liste: [], digest: { stunde: 7, bereit: true, offen: 0 }, grenzen: { max_glocken_pro_empfaenger_tag: 3, max_glocken_pro_lauf: 10 } };
  const g = (id, aktion, signal, iso, n = 1, extra = {}) => ({ id, aktion, signal, erledigt_am: iso, erstellt_am: iso, durch_motor: true, zustand: "ausgefuehrt", empfaenger_n: n, ...extra });
  const VERLAUF = { stichtag: "2026-12-04", von: "2026-11-06", aktionen: [
    g("a1", "starten", "glocke:krank", "2026-12-01T22:30:00Z", 2),      // 23:30 Berlin
    g("a2", "erinnern", "glocke:krank", "2026-12-02T09:00:00Z", 1),     // 10:00
    g("a3", "weitergeben", "frist:tuev", "2026-12-02T04:00:00Z", 1),    // 05:00
    g("a4", "erinnern", "glocke:krank", "2026-12-03T10:00:00Z", 3, { durch_motor: false, durch_mensch: true }),   // Ja de la Leitung : jamais
    g("a5", "schliessen", "glocke:krank", "2026-12-03T10:00:00Z", 0),
    g("a6", "starten", "glocke:krank", "2026-12-03T10:00:00Z", 0, { zustand: "kein_empfaenger" }),
    g("a7", "starten", "glocke:pt_0123456789ab", "2026-10-01T10:00:00Z", 1),   // hors fenêtre, pseudonyme
  ] };
  it("kanalSignale : « * » d'abord, puis les types qui ont sonné (jamais un pseudonyme)", () => {
    expect(kanalSignale(VERLAUF, [{ signal: "glocke:alt", kanal: "still", ruhe: "standard" }])).toEqual(["*", "frist:tuev", "glocke:alt", "glocke:krank"]);
  });
  it("kanalAenderung : inchangé, type refusé, digest sans battement, stand = version lue", () => {
    expect(kanalAenderung({ art: "signal_kanal", signal: "*", kanal: "glocke", ruhe: "keine" }, ANTWORT)).toMatchObject({ gleich: true });
    expect(kanalAenderung({ art: "signal_kanal", signal: "glocke:pt_0123456789ab", kanal: "still", ruhe: "standard" }, ANTWORT)).toMatchObject({ typ: true });
    expect(kanalAenderung({ art: "signal_kanal", signal: "*", kanal: "digest", ruhe: "keine" }, { ...ANTWORT, digest: { bereit: false } })).toMatchObject({ nichtBereit: true });
    expect(kanalAenderung({ art: "signal_kanal", signal: "*", kanal: "glocke", ruhe: "keine" }, null)).toMatchObject({ nichtGelesen: true });
    const a = kanalAenderung({ art: "signal_kanal", signal: "glocke:krank", kanal: "still", ruhe: "standard" }, { ...ANTWORT, kanaele: [{ signal: "glocke:krank", kanal: "digest", ruhe: "standard", version: 7 }] });
    expect(a).toEqual({ art: "signal_kanal", signal: "glocke:krank", neu: { kanal: "still", ruhe: "standard", ruhe_von: null, ruhe_bis: null, digest_stunde: null, wochenende: null },
      alt: { kanal: "digest", ruhe: "standard", ruhe_von: null, ruhe_bis: null, digest_stunde: null, wochenende: null }, stand: 7 });
  });
  it("le rejeu : heures calmes 22–6 pour « * » — les gestes du Netz seul, qui ont sonné, dans la fenêtre ; rien d'autre", () => {
    const a = kanalAenderung({ art: "signal_kanal", signal: "*", kanal: "glocke", ruhe: "fenster", ruhe_von: 22, ruhe_bis: 6 }, ANTWORT);
    const r = kanalVergleich(VERLAUF, a, ANTWORT);
    expect(r.gesten).toBe(3);
    expect(r.alt).toEqual({ sofort: 4, verschoben: 0, digest: 0, still: 0, schritte_spaeter: 0, verschoben_median_h: null });
    expect(r.neu).toEqual({ sofort: 1, verschoben: 3, digest: 0, still: 0, schritte_spaeter: 2, verschoben_median_h: 3.8 });   // 6,5 h et 1 h : médiane 3,75 h, arrondie au dixième
    expect(r.ergebnis).toMatchObject({ art: "signal_kanal", von: "2026-11-06", stichtag: "2026-12-04", gesten: 3, geaendert: 2 });
    expect(kanalZeilen(r).map((z) => z.key)).toEqual(["gesten", "sofort", "verschoben", "spaeter", "digest", "still"]);
    expect(kanalText(a)).toBe("alle Signale: Glocke sofort · keine Ruhezeit · Sammelmeldung 07:00 → Glocke sofort · Ruhezeit 22:00–06:00 · Sammelmeldung 07:00");
  });
  it("le rejeu d'un type : seulement ce type ; still → aucune Glocke ; digest ; un signal sans geste → « nicht verfügbar »", () => {
    const a = kanalAenderung({ art: "signal_kanal", signal: "glocke:krank", kanal: "still", ruhe: "standard" }, ANTWORT);
    const r = kanalVergleich(VERLAUF, a, ANTWORT);
    expect([r.gesten, r.alt.sofort, r.neu.sofort, r.neu.still]).toEqual([2, 3, 0, 3]);
    const d = kanalVergleich(VERLAUF, kanalAenderung({ art: "signal_kanal", signal: "frist:tuev", kanal: "digest", ruhe: "standard" }, ANTWORT), ANTWORT);
    expect([d.gesten, d.neu.digest, d.neu.sofort]).toEqual([1, 1, 0]);
    expect(kanalVergleich(VERLAUF, kanalAenderung({ art: "signal_kanal", signal: "glocke:nie", kanal: "still", ruhe: "standard" }, ANTWORT), ANTWORT)).toMatchObject({ nichtVerfuegbar: true });
    expect(kanalVergleich(null, a, ANTWORT)).toMatchObject({ nichtGelesen: true, fehler: KANAL_TEXT.nicht_gelesen });
  });
  it("les mots : erreurs du serveur, versions", () => {
    expect(kanalFehler({ code: "42501" })).toMatchObject({ gesperrt: true });
    expect(kanalFehler({ code: "40001" })).toMatchObject({ neuLaden: true });
    expect(kanalFehler({ code: "55000", simulation: true })).toMatchObject({ gesperrt: false });
    expect(kanalFehler({ code: "55000", nichtBereit: true })).toMatchObject({ gesperrt: false, text: KANAL_TEXT.digest_nicht_bereit });
    expect(kanalFehler({ code: "55000" })).toMatchObject({ gesperrt: true, text: KANAL_TEXT.aus });
    expect(kanalVersionZeilen({ liste: [{ version: 2, art: "zurueck", signal: "*", alt: { kanal: "still", ruhe: "keine" }, neu: { kanal: "glocke", ruhe: "keine" }, grund: "x", gilt: true, zurueck_auf: 1 }] }))
      .toEqual([{ version: 2, art: "Zurückgesetzt", zurueckAuf: 1, text: "alle Signale: still (keine Glocke) · keine Ruhezeit → Glocke sofort · keine Ruhezeit", grund: "x", am: "", von: "Leitung", kannZurueck: true }]);
    expect(kanalWorte({ kanal: "standard", ruhe: "standard" })).toBe("wie alle Signale · Ruhezeit wie alle Signale");
  });
});
