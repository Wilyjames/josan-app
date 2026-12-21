// ============================================================
//  NETZ · le texte de « Vorschläge des Netzes » suit l'état effectif du réseau (M9, 02.12, lot netz-echt-anwenden ;
//  clé netz:echt_anwenden_1202). Rendu serveur :
//   ① clé AUS (absente, "aus", sans carte) : le rendu d'hier À L'OCTET — Leitung ET Büro — et aucun appel à echtStatus,
//      même avec un état « echt » d'ouverture ;
//   ② clé AN, réseau réel ET automatique : le texte du réel, dans le MÊME <p class="tb-hinweis"> (rien d'autre ne change) ;
//   ③ clé AN mais réseau en test, ou réel sans automatique, ou état illisible : le texte d'hier ;
//   ④ le dépôt lit netz_echt_status ; un montage sous la clé AN l'appelle, sous AUS jamais.
//  Aucune règle CSS neuve (le banc Chromium netz-echt-text-1202-chromium mesure 320 px). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import NetzVorschlaege from "../components/NetzVorschlaege.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { NETZ_ECHT_SCHALTER, netzEchtAnzeigeAn } from "../schalter.js";
import { NETZ_ECHT_TEXT_LEITUNG, NETZ_ECHT_TEXT_BUERO, netzRepository, _bancNetzClientSetzen } from "../netzVorschlaege.js";

const KARTE = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" };
const V = [{ id: "11111111-1111-4111-8111-111111111111", tun: "starten", ablauf_id: "arbeitsunfall", nr: null, anlass: "arbeitsunfall:u1",
  quelle: "glocke:arbeitsunfall", draht_id: "S07", stufe: 1, erstellt_am: "2026-12-01T08:15:00Z" }];
const M = [{ id: "arbeitsunfall", name: "Arbeitsunfall", version: 1, schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Unfall", frist_werktage: 0 }] }];
const ALT_L = "Das Netz schlägt nur vor. Nichts startet von allein: ein Ablauf beginnt erst mit Ihrem „Annehmen“.";
const ALT_B = "Das Netz schlägt nur vor. Über die Vorschläge entscheidet die Geschäftsführung.";
const repo = () => ({ lesen: vi.fn(), entscheiden: vi.fn(), stand: vi.fn(), echtStatus: vi.fn(async () => ({ echt: true, automatisch: true })) });
const html = (karte, p = {}) => {
  schalterLeserSetzen(karte === null ? null : () => karte);
  return renderToStaticMarkup(createElement(NetzVorschlaege, { darfEntscheiden: true, modelle: M, start: V, startStand: { lauf: "x" },
    jetzt: Date.parse("2026-12-02T10:00:00Z"), ...p }));
};
const ESC = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const HINWEIS = (t) => `<p class="tb-hinweis">${ESC(t)}</p>`;
afterEach(() => { schalterLeserSetzen(null); _bancNetzClientSetzen(null); });

describe("NETZ · texte de « Vorschläge des Netzes » — clé netz:echt_anwenden_1202", () => {
  it("① AUS : le rendu d'hier à l'octet (Leitung et Büro), quel que soit l'état passé ; aucun appel", () => {
    expect(NETZ_ECHT_SCHALTER).toBe("netz:echt_anwenden_1202");
    for (const darfEntscheiden of [true, false]) {
      const r = repo();
      const aus = html(KARTE, { darfEntscheiden, repo: r });
      expect(aus).toContain(HINWEIS(darfEntscheiden ? ALT_L : ALT_B));
      for (const k of [KARTE, { ...KARTE, [NETZ_ECHT_SCHALTER]: "aus" }]) {
        expect(html(k, { darfEntscheiden, repo: r, startEcht: { echt: true, automatisch: true } })).toBe(aus);
        expect(html(k, { darfEntscheiden, repo: r })).toBe(aus);
      }
      // la clé seule, sans « Vorschläge des Netzes » : rien de neuf
      const ohneNetz = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" };
      expect(html({ ...ohneNetz, [NETZ_ECHT_SCHALTER]: "an" }, { darfEntscheiden, repo: r, startEcht: { echt: true, automatisch: true } }))
        .toBe(html(ohneNetz, { darfEntscheiden, repo: r }));
      for (const f of Object.values(r)) expect(f).not.toHaveBeenCalled();
    }
  });

  it("② AN, réel et automatique : le texte du réel dans le même <p class=\"tb-hinweis\"> ; le reste à l'octet", () => {
    const an = { ...KARTE, [NETZ_ECHT_SCHALTER]: "an" };
    const l = html(an, { startEcht: { echt: true, automatisch: true } });
    expect(l).toContain(HINWEIS(NETZ_ECHT_TEXT_LEITUNG));
    expect(l).not.toContain("schlägt nur vor");
    expect(l.replace(HINWEIS(NETZ_ECHT_TEXT_LEITUNG), HINWEIS(ALT_L))).toBe(html(KARTE));
    const b = html(an, { darfEntscheiden: false, startEcht: { echt: true, automatisch: true } });
    expect(b).toContain(HINWEIS(NETZ_ECHT_TEXT_BUERO));
    expect(b.replace(HINWEIS(NETZ_ECHT_TEXT_BUERO), HINWEIS(ALT_B))).toBe(html(KARTE, { darfEntscheiden: false }));
    expect(NETZ_ECHT_TEXT_LEITUNG).toBe("Das Netz läuft im Echtbetrieb: Als „frei“ eingestufte Abläufe und Schritte laufen automatisch. Neue, noch nicht eingestufte Elemente schlägt das Netz nur vor; geschützte Entscheidungen (Personen, Lohn, Geld, Kunde, Unterschrift) bleiben bei Ihnen.");
    expect(NETZ_ECHT_TEXT_BUERO).toMatch(/bleiben bei der Geschäftsführung\.$/);
    expect(`${NETZ_ECHT_TEXT_LEITUNG}${NETZ_ECHT_TEXT_BUERO}`).not.toMatch(/[0-9a-f]{8}-/);
  });

  it("③ AN mais test, réel sans automatique, ou rien de lisible : le texte d'hier", () => {
    const an = { ...KARTE, [NETZ_ECHT_SCHALTER]: "an" };
    for (const s of [{ echt: false, automatisch: false }, { echt: true, automatisch: false }, { echt: false, automatisch: true }, null, { fehler: "x" }]) {
      expect(html(an, { startEcht: s })).toBe(html(KARTE));
      expect(html(an, { darfEntscheiden: false, startEcht: s })).toBe(html(KARTE, { darfEntscheiden: false }));
    }
  });

  it("④ le dépôt lit netz_echt_status ; la clé côté client", async () => {
    const rpc = vi.fn(async () => ({ data: { echt: true, automatisch: true }, error: null }));
    _bancNetzClientSetzen({ rpc });
    expect(await netzRepository.echtStatus()).toEqual({ echt: true, automatisch: true });
    expect(rpc).toHaveBeenCalledWith("netz_echt_status", {});
    schalterLeserSetzen(() => ({ ...KARTE, [NETZ_ECHT_SCHALTER]: "an" }));
    expect(netzEchtAnzeigeAn()).toBe(true);
    schalterLeserSetzen(() => KARTE);
    expect(netzEchtAnzeigeAn()).toBe(false);
    // aucune règle CSS neuve : les sources touchées ne posent ni style ni classe neuve
    const jsx = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components/NetzVorschlaege.jsx"), "utf8");
    expect(jsx.match(/className="tb-hinweis">\{tt\(echt/g)).toHaveLength(1);
    expect(jsx).not.toMatch(/style=\{/);
  });
});
