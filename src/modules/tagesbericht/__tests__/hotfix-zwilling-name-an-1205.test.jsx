// ============================================================
//  HOTFIX 05.12 « Digitaler Zwilling » (clé ui:ressort_zwilling_1205 = "an") — demande de la propriétaire relayée par M10
//  (09:31Z et 09:36Z, point 1). Ce banc tient :
//   ① le ressort s'appelle « Digitaler Zwilling », avec la phrase « Der Betrieb als lebendes Modell: Abläufe, Ziele,
//     Vertretung, Lernen. » (bande du Ressort, ligne de titre de l'écran sans la bande, entrée du menu) ;
//   ② toutes les clés d'onglet allumées : UNE rangée, dans l'ordre Übersicht · Kalender · Berichte · Offene Berichte ·
//     Abläufe · Aufträge · Vertretung · Ziele · Lernen · Einstellungen (onglets de l'écran ET Bereiche de la bande) ;
//   ③ les keys, les segs (segments d'URL), les icônes et la vue ne changent pas ; seul le libellé et la place bougent ;
//   ④ un onglet sous clé garde sa condition : clé éteinte, il n'apparaît pas, et les autres gardent l'ordre neuf ;
//   ⑤ les menus des Tagesberichte (Kalender, Berichte, Offene Berichte) restent ; « Mein Tagesbericht » garde son nom ;
//   ⑥ le renvoi de l'onglet « Berichte » du GF-Cockpit nomme « Digitaler Zwilling » sous la clé, l'ancien nom sinon.
//  Aucune personne réelle : la démo de la maison.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";

const D = vi.hoisted(() => ({ speicher: null, bandAn: false, band: null }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => null }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));
vi.mock("../../gemeinsam/enteteModell.js", async (orig) => ({ ...(await orig()),
  useModulBandMelden: (view, daten) => { D.band = { view, daten }; }, enteteVueAn: () => D.bandAn }));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  useBericht: (profil, von, bis) => ({ bericht: D.speicher.lesen({ profil, von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useTagSpeichern: () => ({ speichern: async () => null, laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  useTeam: (von, bis) => ({ team: von ? D.speicher.team({ von, bis }) : null, laedt: false, fehler: null, neuLaden: () => {} }),
  useStamm: () => ({ stamm: D.speicher.stammLesen(), laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false, schreibFehler: null }),
  useStand: (von, bis) => ({ stand: D.speicher.standLesen({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  tagesberichtNeuLaden: () => {},
}));

import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { demoSpeicherErstellen } from "../demo.js";
import { tagesberichtNav, TAGESBERICHT_ANSICHT, TEAM_ANSICHT, STAND_ANSICHT, MENUE_EINTRAG, ZWILLING_TITEL, ZWILLING_SATZ, ressortZwillingAn } from "../schalter.js";
import TagesberichteTeam, { TB_TEAM_VIEW } from "../components/TagesberichteTeam.jsx";

const HEUTE = "2026-11-25";
const Z = { "ui:ressort_zwilling_1205": "an" };
const REITER_KEYS = ["erinnerung", "lernen", "vertretung", "ziele", "auftrag", "ablauf"];
const karte = (mit, { design = true, ohne = [] } = {}) => ({ "tagesbericht:modul": "an", ...(design ? { "tagesbericht:design": "an" } : {}),
  ...Object.fromEntries(REITER_KEYS.filter((k) => !ohne.includes(k)).map((k) => ["tagesbericht:" + k, "an"])), ...(mit ? Z : {}) });
const ORDNUNG = ["Übersicht", "Kalender", "Berichte", "Offene Berichte", "Abläufe", "Aufträge", "Vertretung", "Ziele", "Lernen", "Einstellungen"];
const KEYS = ["cockpit", "kalender", "lesen", "stand", "ablauf", "auftraege", "vertretung", "ziele", "vorschlaege", "stamm"];

function rendern(k, { bandAn = false } = {}) {
  schalterLeserSetzen(() => k);
  D.speicher = demoSpeicherErstellen();
  D.bandAn = bandAn; D.band = null;
  const html = renderToStaticMarkup(<QueryClientProvider client={new QueryClient()}><TagesberichteTeam heute={HEUTE} start="cockpit" /></QueryClientProvider>);
  const reiter = [...html.matchAll(/data-reiter="([^"]+)"[^>]*>([^<]+)</g)].map((m) => ({ key: m[1], label: m[2] }));
  const band = D.band;
  schalterLeserSetzen(null);
  return { html, reiter, band };
}
const nav = (k) => { schalterLeserSetzen(() => k); try {
  return tagesberichtNav([["KONTO", [["konto", "Mein Konto", "i"]]]], [TAGESBERICHT_ANSICHT, TEAM_ANSICHT, STAND_ANSICHT], "doc");
} finally { schalterLeserSetzen(null); } };

describe("hotfix Digitaler Zwilling · clé AN", () => {
  it("la clé : « an » seulement ; absente, « aus », autre valeur, carte illisible → éteinte", () => {
    for (const [v, soll] of [["an", true], ["aus", false], ["ein", false], [undefined, false]]) {
      schalterLeserSetzen(() => (v === undefined ? {} : { "ui:ressort_zwilling_1205": v }));
      expect(ressortZwillingAn(), String(v)).toBe(soll);
    }
    schalterLeserSetzen(() => { throw new Error("illisible"); });
    expect(ressortZwillingAn()).toBe(false);
    schalterLeserSetzen(null);
    expect(ressortZwillingAn()).toBe(false);
  });

  it("① le nom et la phrase : bande du Ressort (zentrale) et ligne de titre de l'écran", () => {
    const { band, html } = rendern(karte(true));
    expect(band.view).toBe(TB_TEAM_VIEW);
    expect(band.daten.zentrale).toEqual({ id: "tagesbericht", linie: "doc", titel: "Digitaler Zwilling",
      satz: "Der Betrieb als lebendes Modell: Abläufe, Ziele, Vertretung, Lernen." });
    expect(ZWILLING_TITEL).toBe("Digitaler Zwilling");
    expect(ZWILLING_SATZ).toBe("Der Betrieb als lebendes Modell: Abläufe, Ziele, Vertretung, Lernen.");
    expect(html).toContain("<strong>Digitaler Zwilling</strong>");
    expect(html).not.toContain("Tagesberichte · Team");
    // sans tagesbericht:design : la même phrase (le nom ne dépend pas du design)
    expect(rendern(karte(true, { design: false })).band.daten.zentrale).toMatchObject({ titel: "Digitaler Zwilling", satz: ZWILLING_SATZ });
  });

  it("① l'entrée du menu s'appelle « Digitaler Zwilling » ; « Mein Tagesbericht » garde son nom ; même vue, même place", () => {
    const an = nav(karte(true));
    const aus = nav(karte(false));
    const eintraege = (n) => n.find((g) => g[0] === "TAGESBERICHT")[1];
    expect(eintraege(an).map((e) => e[0])).toEqual(eintraege(aus).map((e) => e[0]));
    expect(eintraege(an).find((e) => e[0] === TEAM_ANSICHT)[1]).toBe("Digitaler Zwilling");
    expect(eintraege(aus).find((e) => e[0] === TEAM_ANSICHT)[1]).toBe("Tagesberichte Team");
    expect(eintraege(an).find((e) => e[0] === TAGESBERICHT_ANSICHT)[1]).toBe(MENUE_EINTRAG);
    expect(an.map((g) => g[0])).toEqual(aus.map((g) => g[0]));
  });

  for (const design of [true, false]) {
    it(`② ③ toutes les clés AN${design ? "" : " (sans tagesbericht:design)"} : une rangée, l'ordre et les noms neufs ; keys, segs, icônes inchangés`, () => {
      const { reiter } = rendern(karte(true, { design }));
      expect(reiter.map((r) => r.label)).toEqual(ORDNUNG);
      expect(reiter.map((r) => r.key)).toEqual(KEYS);
      const { band } = rendern(karte(true, { design }), { bandAn: true });
      expect(band.daten.bereiche.map((b) => b.titel)).toEqual(ORDNUNG);
      expect(band.daten.bereiche.map((b) => b.id)).toEqual(KEYS);
      expect(band.daten.bereiche.map((b) => b.segs)).toEqual(KEYS.map((k) => [k]));
      // même Bereich, même icône et même sous-titre qu'hier (sauf Einstellungen, ajusté au nom) — par id
      const hier = rendern(karte(false, { design }), { bandAn: true }).band.daten.bereiche;
      for (const b of band.daten.bereiche) {
        const h = hier.find((x) => x.id === b.id);
        expect(h, b.id).toBeTruthy();
        expect(b.icon, b.id).toBe(h.icon);
        if (b.id === "stamm") expect(b.unter).toBe("Funktionen, Aufgaben und Zuordnungen.");
        else expect(b.unter, b.id).toBe(h.unter);
      }
      expect(band.daten.bereiche.length).toBe(hier.length);
    });
  }

  it("④ un onglet sous clé garde sa condition : clé éteinte, absent ; les autres gardent l'ordre neuf", () => {
    for (const ohne of [["erinnerung"], ["ablauf"], ["auftrag", "ziele"], ["vertretung", "lernen"], REITER_KEYS]) {
      const { reiter } = rendern(karte(true, { ohne }));
      const fehlt = { erinnerung: "stand", ablauf: "ablauf", auftrag: "auftraege", ziele: "ziele", vertretung: "vertretung", lernen: "vorschlaege" };
      const soll = KEYS.filter((k) => !ohne.map((o) => fehlt[o]).includes(k));
      expect(reiter.map((r) => r.key), ohne.join(",")).toEqual(soll);
      expect(reiter.map((r) => r.label)).toEqual(soll.map((k) => ORDNUNG[KEYS.indexOf(k)]));
    }
  });

  it("⑤ les menus des Tagesberichte restent (Kalender, Berichte, Offene Berichte) et ouvrent les mêmes écrans", () => {
    const { reiter } = rendern(karte(true));
    expect(reiter.slice(1, 4)).toEqual([{ key: "kalender", label: "Kalender" }, { key: "lesen", label: "Berichte" }, { key: "stand", label: "Offene Berichte" }]);
  });

  it("une liste stable : deux rendus de suite donnent LE MÊME objet à la bande (pas de repeinte pour rien)", () => {
    const k = karte(true);
    const a = rendern(k, { bandAn: true }).band.daten.bereiche;
    const b = rendern(k, { bandAn: true }).band.daten.bereiche;
    expect(a).toBe(b);
    expect(Object.isFrozen(a)).toBe(true);
  });

  it("⑥ GF-Cockpit, onglet Berichte : le renvoi nomme « Digitaler Zwilling » sous la clé, « Tagesberichte Team » sinon", () => {
    const quelle = readFileSync(new URL("../../koordination/components/GfCockpit.jsx", import.meta.url), "utf8");
    expect(quelle).toContain('ressortZwillingAn() ? tt("Die täglichen Berichte der Büros stehen unter „Digitaler Zwilling“.") : tt("Die täglichen Berichte der Büros stehen unter „Tagesberichte Team“.")');
    expect(quelle).toContain('ressortZwillingAn() ? tt("Zu „Digitaler Zwilling“") : tt("Zu „Tagesberichte Team“")');
  });
});
