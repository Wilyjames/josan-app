// ============================================================
//  r363.8 · KRAFTSTOFF-ANFRAGE — TREFFPUNKT ALS KARTEN-LINK ODER KOORDINATE :
//  DAS SYSTEM SUCHT DIE ADRESSE, DAS FELD BLEIBT FREI.
//
//  Inhaber, 01.11. ~02:10 Paris (Zusatz an den Koordinator K1, Auftrag
//  K1-BAU-FUELZIEL, gekuerzt) : « Le trèffpunkt peut être un lien map ou un
//  point cardinal. Il faudrait que le système puisse [trouver] de ce genre de
//  choses l'adresse correspondante. … Mais le style adresse doit rester
//  éditable. On doit pouvoir, malgré tout, mettre l'adresse qu'on veut. »
//
//  MESSUNG VORHER (104e82889 und b79c0cfb8) : ein Link oder eine Koordinate im
//  Treffpunkt wird nie zur Ziel-Adresse — `treffpunktAdresse` gibt fuer einen
//  Link `nurLink` zurueck, fuer eine Koordinate `ohneStrasse` ; es gibt weder
//  einen Punkt-Leser noch ein Rueckwaerts-Geocoding noch einen Server-Weg fuer
//  Kurz-Links.
//
//  Netz IMMER gemockt. Alle Koordinaten und Adressen sind erfundene Testdaten.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";

const lade = async (pfad) => { try { return await import(/* @vite-ignore */ pfad); } catch { return {}; } };
let tpMod = {}, kp = {}, kl = {}, geo = {}, regeln = {}, komp = {};
beforeEach(async () => {
  setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k];
  try { localStorage.clear(); } catch { /* ohne DOM */ }
  tpMod = await lade("../treffpunkt.js");
  kp = await lade("../../../lib/kartenpunkt.js");
  kl = await lade("../../../lib/kartenlink.js");
  geo = await lade("../../../lib/geo.js");
  regeln = await lade("../../../../supabase/functions/kartenlink/regeln.js");
  komp = await lade("../components/KraftstoffAnfrage.jsx");
});
const echterFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = echterFetch; vi.restoreAllMocks(); });

const fn = (mod, name) => {
  expect(typeof mod[name], `${name} fehlt`).toBe("function");
  return mod[name];
};
const ADR = "Musterweg 5, 67346 Speyer";
const adresseAusPunktMock = () => vi.fn(async () => ({ adresse: { anzeige: ADR }, grund: null }));
const aufloesen = (tp, wege) => fn(tpMod, "treffpunktZielAufloesen")(tp, wege);

describe("① Lang-Link mit @lat,lng", () => {
  it("der Punkt wird gelesen und seine Adresse wird das Ziel", async () => {
    const rev = adresseAusPunktMock();
    const r = await aufloesen("https://www.google.com/maps/@49.4012,8.4123,17z", { adresseAusPunkt: rev });
    expect(rev).toHaveBeenCalledWith({ lat: 49.4012, lon: 8.4123 });
    expect(r.adresse).toBe(ADR);
  });

  it("Google-Ort mit !3d/!4d : der Ort, nicht die Kartenmitte", () => {
    expect(fn(kp, "punktAusKartenUrl")("https://www.google.com/maps/place/X/@49.40,8.41,17z/data=!4m5!3m4!8m2!3d49.40123!4d8.41234"))
      .toEqual({ lat: 49.40123, lon: 8.41234 });
  });
});

describe("② ?q=lat,lng (und Apple/OSM)", () => {
  for (const u of ["https://www.google.com/maps?q=49.4012,8.4123", "https://maps.google.de/?q=49.4012%2C8.4123",
    "https://maps.apple.com/?ll=49.4012,8.4123&q=Pin", "https://www.openstreetmap.org/?mlat=49.4012&mlon=8.4123#map=17/49.4012/8.4123"])
    it(u, async () => {
      const rev = adresseAusPunktMock();
      const r = await aufloesen(u, { adresseAusPunkt: rev });
      expect(rev).toHaveBeenCalledWith({ lat: 49.4012, lon: 8.4123 });
      expect(r.adresse).toBe(ADR);
    });

  it("ein Link ohne Karte (fremder Host) ist kein Ort", () => {
    expect(fn(kp, "punktAusKartenUrl")("https://example.com/?q=49.4,8.4")).toBe(null);
  });
});

describe("③ Kurz-Link ueber die (gemockte) Server-Aufloesung", () => {
  it("Client : der Server liefert den Punkt, daraus wird die Adresse", async () => {
    const aufruf = vi.fn(async () => ({ punkt: { lat: 49.4012, lon: 8.4123 } }));
    const rev = adresseAusPunktMock();
    const kurz = (u) => fn(kl, "kurzLinkPunkt")(u, { aufruf });
    const r = await aufloesen("https://maps.app.goo.gl/Test123Abc", { adresseAusPunkt: rev, kurzLinkPunkt: kurz });
    expect(aufruf).toHaveBeenCalledWith("https://maps.app.goo.gl/Test123Abc");
    expect(r.adresse).toBe(ADR);
  });

  it("Client : das Ergebnis wird gecacht — der Server wird nur einmal gefragt", async () => {
    const aufruf = vi.fn(async () => ({ punkt: { lat: 49.4, lon: 8.4 } }));
    await fn(kl, "kurzLinkPunkt")("https://maps.app.goo.gl/Cache1", { aufruf });
    await fn(kl, "kurzLinkPunkt")("https://maps.app.goo.gl/Cache1", { aufruf });
    expect(aufruf).toHaveBeenCalledTimes(1);
  });

  it("Server : folgt den Weiterleitungen und liest den Punkt aus der Ziel-URL", async () => {
    const fetchFn = vi.fn(async (u) => ({ status: 302, headers: { get: () =>
      String(u).includes("goo.gl") ? "https://www.google.com/maps/place/X/@49.4012,8.4123,17z" : null } }));
    const r = await fn(regeln, "kurzLinkAufloesen")("https://maps.app.goo.gl/Test123Abc", { fetchFn });
    expect(r.punkt).toEqual({ lat: 49.4012, lon: 8.4123 });
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(fetchFn.mock.calls[0][1].redirect).toBe("manual");
  });

  it("Server : KEIN offener Proxy — fremder Start-Host wird nie abgerufen", async () => {
    const fetchFn = vi.fn();
    for (const u of ["https://example.com/x", "http://maps.app.goo.gl/x", "https://goo.gl/abc",
      "https://user:pw@maps.app.goo.gl/x", "https://maps.app.goo.gl:8443/x", "https://evil.example/maps.app.goo.gl"]) {
      const r = await fn(regeln, "kurzLinkAufloesen")(u, { fetchFn });
      expect(r, u).toEqual({ punkt: null, grund: "nicht_erlaubt" });
    }
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("Server : eine Weiterleitung auf einen fremden Host wird NICHT verfolgt", async () => {
    const fetchFn = vi.fn(async () => ({ status: 302, headers: { get: () => "https://intern.example/@49.4,8.4" } }));
    const r = await fn(regeln, "kurzLinkAufloesen")("https://maps.app.goo.gl/Boese1", { fetchFn });
    expect(r).toEqual({ punkt: null, grund: "nicht_erlaubt" });
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it("Server : hoechstens 5 Spruenge, und ein Zeitlimit", async () => {
    const kreis = vi.fn(async () => ({ status: 302, headers: { get: () => "https://maps.app.goo.gl/Kreis" } }));
    expect((await fn(regeln, "kurzLinkAufloesen")("https://maps.app.goo.gl/Kreis", { fetchFn: kreis })).grund)
      .toBe("zu_viele_spruenge");
    expect(kreis.mock.calls.length).toBeLessThanOrEqual(regeln.MAX_SPRUENGE);
    const haengt = (u, o) => new Promise((_, nein) => o.signal.addEventListener("abort", () => nein(new Error("abort"))));
    expect((await fn(regeln, "kurzLinkAufloesen")("https://maps.app.goo.gl/Lang", { fetchFn: haengt, zeitMs: 20 })).grund)
      .toBe("zeit");
  });

  it("Client und Server lesen Google-URLs gleich", () => {
    for (const u of ["https://www.google.com/maps/@49.4012,8.4123,17z", "https://www.google.com/maps?q=49.4012,8.4123",
      "https://www.google.com/maps/place/X/@49.40,8.41,17z/data=!3d49.40123!4d8.41234"])
      expect(fn(regeln, "punktAusZielUrl")(u)).toEqual(fn(kp, "punktAusKartenUrl")(u));
  });
});

describe("④ Dezimal-Koordinate", () => {
  for (const t of ["49.4012, 8.4123", "49.4012 8.4123", "49.4012° N, 8.4123° E"])
    it(`« ${t} »`, async () => {
      const rev = adresseAusPunktMock();
      const r = await aufloesen(t, { adresseAusPunkt: rev });
      expect(rev).toHaveBeenCalledWith({ lat: 49.4012, lon: 8.4123 });
      expect(r.adresse).toBe(ADR);
    });
});

describe("⑤ Grad-Koordinate mit N/E (O = Ost)", () => {
  for (const t of [`49°24'04.3"N 8°24'44.3"E`, `N 49° 24.072' E 8° 24.738'`, `49° 24' N, 8° 24' O`])
    it(`« ${t} »`, async () => {
      const rev = adresseAusPunktMock();
      const r = await aufloesen(t, { adresseAusPunkt: rev });
      const p = rev.mock.calls[0][0];
      expect(p.lat).toBeCloseTo(49.4, 1);
      expect(p.lon).toBeCloseTo(8.41, 1);
      expect(r.adresse).toBe(ADR);
    });
});

describe("⑥ Fehlerfall : heutiges Ziel, Hinweis, Link zum Oeffnen", () => {
  it("keine Adresse zum Punkt → adresse null, der Link reist mit", async () => {
    const rev = vi.fn(async () => ({ adresse: null, grund: null }));
    const r = await aufloesen("https://www.google.com/maps/@49.4012,8.4123,17z", { adresseAusPunkt: rev });
    expect(r.adresse).toBe(null);
    expect(r.url).toContain("google.com/maps");
  });

  it("Kurz-Link, Server faellt aus → grund kurzlink, keine Adresse", async () => {
    const kurz = (u) => fn(kl, "kurzLinkPunkt")(u, { aufruf: async () => { throw new Error("weg"); } });
    const rev = adresseAusPunktMock();
    const r = await aufloesen("https://maps.app.goo.gl/Weg1", { adresseAusPunkt: rev, kurzLinkPunkt: kurz });
    expect(r).toMatchObject({ adresse: null, grund: "kurzlink", url: "https://maps.app.goo.gl/Weg1" });
    expect(rev).not.toHaveBeenCalled();
  });

  it("das Ecran sagt es und bietet den Link an — nichts ins Feld", () => {
    const html = renderToStaticMarkup(createElement(fn(komp, "ZielQuelleMarke"), { quelle: "baustelle",
      tpRoh: "https://maps.app.goo.gl/Weg1", lauf: { status: "fehler", url: "https://maps.app.goo.gl/Weg1" } }));
    expect(html).toMatch(/data-anker="kraftstoff\.treffpunkt-link-fehler"/);
    expect(html).toMatch(/Treffpunkt-Link konnte nicht in eine Adresse umgewandelt werden/);
    expect(html).toMatch(/data-anker="kraftstoff\.treffpunkt-link-oeffnen"[^>]*|href="https:\/\/maps\.app\.goo\.gl\/Weg1"/);
    expect(html).toMatch(/rel="noopener noreferrer"/);
  });

  it("waehrend der Suche : ein Hinweis, das Feld bleibt frei", () => {
    const html = renderToStaticMarkup(createElement(fn(komp, "ZielQuelleMarke"), { quelle: "baustelle",
      tpRoh: "https://maps.app.goo.gl/X", lauf: { status: "laedt" } }));
    expect(html).toMatch(/data-anker="kraftstoff\.treffpunkt-wird-aufgeloest"/);
  });
});

describe("⑦ Uhrzeit : nie ein Ort, nie ein Netzaufruf", () => {
  for (const t of ["07:00", "Treffpunkt: 07:00", "07.00", "Montag 19.1.2026 22:00", "6:30 h"])
    it(`« ${t} »`, async () => {
      expect(fn(tpMod, "treffpunktOrt")(t)).toBe(null);
      const rev = adresseAusPunktMock();
      expect(await aufloesen(t, { adresseAusPunkt: rev })).toBe(null);
      expect(rev).not.toHaveBeenCalled();
    });

  it("ein Adress-TEXT gewinnt vor jedem Link (kein Netz noetig)", () => {
    expect(fn(tpMod, "treffpunktOrt")(ADR + " https://www.google.com/maps/@49.4,8.4,17z")).toBe(null);
  });
});

describe("⑧ der Nutzer ueberschreibt : seine Eingabe gewinnt", () => {
  const r = { adresse: ADR };
  it("Ergebnis kommt an, MA hat nichts getippt → Ziel = gefundene Adresse", () => {
    const e = { schichtId: "s1", zielAdresse: "Musterbaustelle", zielQuelle: "baustelle" };
    expect(fn(tpMod, "zielNachAufloesung")(e, "s1", r)).toMatchObject({ zielAdresse: ADR, zielQuelle: "treffpunkt" });
  });

  it("MA hat waehrend der Suche getippt → seine Adresse bleibt", () => {
    const e = { schichtId: "s1", zielAdresse: "Eigene Str. 3, 67346 Speyer", zielQuelle: "manuell" };
    expect(fn(tpMod, "zielNachAufloesung")(e, "s1", r)).toBe(e);
  });

  it("Schicht inzwischen gewechselt oder Besonderheit → nichts", () => {
    const e = { schichtId: "s2", zielAdresse: "X", zielQuelle: "baustelle" };
    expect(fn(tpMod, "zielNachAufloesung")(e, "s1", r)).toBe(e);
    const b = { besonderheit: true, schichtId: "s1", zielAdresse: "X" };
    expect(fn(tpMod, "zielNachAufloesung")(b, "s1", r)).toBe(b);
  });

  it("das Ecran : die Suche laeuft nur bei Link/Koordinate, das Ergebnis geht durch zielNachAufloesung", () => {
    const src = readFileSync(fileURLToPath(new URL("../components/KraftstoffAnfrage.jsx", import.meta.url)), "utf8");
    const w = src.match(/const waehleSchicht = \(s\) => \{[\s\S]*?\n {2}\};/)[0];
    expect(w).toMatch(/treffpunktOrt\(s\.tp\)/);
    expect(src).toMatch(/setEntwurf\(\(e\) => zielNachAufloesung\(e, s\.schichtId, r\)\)/);
    // das Feld bleibt ein freies Eingabefeld (kein readOnly/disabled am Ziel)
    for (const m of src.match(/<input className="inp" value=\{entwurf\.zielAdresse\}[^>]*>/g) || [])
      expect(m).not.toMatch(/readOnly|disabled/);
  });
});

describe("⑨ Rueckwaerts-Geocoding (lib/geo.js), Netz gemockt", () => {
  const antwort = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
  it("Nominatim /reverse → die Adresse, Deutschland allein", async () => {
    globalThis.fetch = vi.fn(async (u) => antwort(200, String(u).includes("nominatim") ? {
      lat: "49.4012", lon: "8.4123", name: "",
      address: { road: "Musterweg", house_number: "5", postcode: "67346", city: "Speyer", country_code: "de" } }
      : { features: [] }));
    const r = await fn(geo, "adresseAusPunkt")({ lat: 49.4012, lon: 8.4123 });
    expect(r.adresse.anzeige).toBe(ADR);
    expect(String(globalThis.fetch.mock.calls[0][0])).toMatch(/nominatim\.openstreetmap\.org\/reverse\?.*lat=49\.4012.*lon=8\.4123/);
  });

  it("ausserhalb Deutschlands : keine Adresse (n°140 gilt auch rueckwaerts)", async () => {
    globalThis.fetch = vi.fn(async (u) => antwort(200, String(u).includes("nominatim")
      ? { lat: "48.85", lon: "2.35", address: { road: "Rue X", postcode: "75010", city: "Paris", country_code: "fr" } }
      : { features: [{ geometry: { coordinates: [2.35, 48.85] }, properties: { street: "Rue X", city: "Paris", countrycode: "FR" } }] }));
    const r = await fn(geo, "adresseAusPunkt")({ lat: 48.85, lon: 2.35 });
    expect(r.adresse).toBe(null);
  });
});

// ------------------------------------------------------------
//  FOLGE-DELTA A (Koordinator K1, 01.11. 01:55Z) — kein offener Proxy,
//  gemessen an dem, was ein Angreifer versucht : Loopback-IP, localhost,
//  IPv6, Ports, userinfo — beim START und bei jeder WEITERLEITUNG. Die
//  Mutation « Host-Pruefung beim Start entfernt » macht ⑩ ROT (Start-URLs
//  mit Pfad /maps/, die NUR die Host-Liste aufhaelt).
// ------------------------------------------------------------
describe("⑩ (Folge-Delta A) Start : Loopback, localhost, IPv6, Ports, userinfo — nie abgerufen", () => {
  const BOESE = [
    "https://127.0.0.1/maps/x", "https://127.1/maps/x", "https://2130706433/maps/x", "https://0x7f000001/maps/x",
    "https://10.0.0.5/maps/x", "https://169.254.169.254/maps/latest", "https://localhost/maps/x",
    "https://localhost./maps/x", "https://[::1]/maps/x", "https://[::ffff:127.0.0.1]/maps/x",
    "https://maps.app.goo.gl:8443/x", "https://goo.gl:444/maps/x", "https://127.0.0.1:8080/maps/x",
    "https://user@maps.app.goo.gl/x", "https://user:pw@maps.app.goo.gl/x", "https://maps.app.goo.gl@127.0.0.1/maps/x",
    "https://maps.app.goo.gl.evil.example/maps/x", "https://evil.example/maps/x",
  ];
  for (const u of BOESE)
    it(u, async () => {
      expect(fn(regeln, "startErlaubt")(u)).toBe(false);
      const fetchFn = vi.fn(async () => ({ status: 302, headers: { get: () => "https://www.google.com/maps/@49.4,8.4,17z" } }));
      const r = await fn(regeln, "kurzLinkAufloesen")(u, { fetchFn });
      expect(r).toEqual({ punkt: null, grund: "nicht_erlaubt" });
      expect(fetchFn, "ein verbotener Start darf NIE abgerufen werden").not.toHaveBeenCalled();
    });

  it("Gegenprobe : der echte Kurz-Link ist erlaubt", () => {
    expect(fn(regeln, "startErlaubt")("https://maps.app.goo.gl/Test123Abc")).toBe(true);
    expect(fn(regeln, "startErlaubt")("https://goo.gl/maps/Test123Abc")).toBe(true);
  });
});

describe("⑪ (Folge-Delta A) Weiterleitung auf IP, localhost, Port, userinfo — nicht verfolgt", () => {
  const ZIELE = [
    "https://127.0.0.1/maps/@49.4,8.4,17z", "https://localhost/maps/@49.4,8.4,17z", "https://[::1]/maps/@49.4,8.4,17z",
    "https://169.254.169.254/latest/meta-data", "https://www.google.com:8080/maps/@49.4,8.4,17z",
    "https://user:pw@www.google.com/maps/@49.4,8.4,17z", "https://www.google.com@127.0.0.1/maps/@49.4,8.4,17z",
    "http://www.google.com/maps/@49.4,8.4,17z", "//127.0.0.1/maps/@49.4,8.4,17z",
  ];
  for (const ziel of ZIELE)
    it(ziel, async () => {
      const fetchFn = vi.fn(async () => ({ status: 302, headers: { get: () => ziel } }));
      const r = await fn(regeln, "kurzLinkAufloesen")("https://maps.app.goo.gl/Boese2", { fetchFn });
      expect(r).toEqual({ punkt: null, grund: "nicht_erlaubt" });
      expect(fetchFn, "nach dem verbotenen Sprung kein zweiter Abruf").toHaveBeenCalledTimes(1);
      expect(fn(regeln, "sprungErlaubt")(new URL(ziel, "https://maps.app.goo.gl/").href)).toBe(false);
    });
});
