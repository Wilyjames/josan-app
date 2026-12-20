// ============================================================
//  NETZ · le texte de « Vorschläge des Netzes » sous la décision « tous les Abläufe » (M9, 02.12, lot netz-echt-alles ;
//  clé netz:echt_alles_1202, 20261202000520). Rendu serveur :
//   ① clé AUS (absente, "aus") : le rendu d'avant À L'OCTET (Leitung ET Büro), même si l'état lu porte `alles: true` ;
//   ② clé AN, réseau réel, automatique ET `alles` : « tout automatique, la paie seulement proposée », dans le MÊME
//      <p class="tb-hinweis"> (rien d'autre ne change) ;
//   ③ clé AN sans `alles` (décision non appliquée ou revenue), ou sans netz:echt_anwenden_1202 : le texte d'avant ;
//   ④ le dépôt rend `alles` tel que lu (netz_echt_status) ; la clé côté client ; aucune règle CSS neuve.
//  Le banc Chromium netz-echt-alles-text-1202-chromium mesure 320 / 390 px. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import NetzVorschlaege from "../components/NetzVorschlaege.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { NETZ_ECHT_SCHALTER, NETZ_ECHT_ALLES_SCHALTER, netzEchtAllesAnzeigeAn } from "../schalter.js";
import { NETZ_ECHT_TEXT_LEITUNG, NETZ_ECHT_TEXT_BUERO, NETZ_ECHT_ALLES_TEXT_LEITUNG, NETZ_ECHT_ALLES_TEXT_BUERO, netzRepository, _bancNetzClientSetzen } from "../netzVorschlaege.js";

const KARTE = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", [NETZ_ECHT_SCHALTER]: "an" };
const V = [{ id: "11111111-1111-4111-8111-111111111111", tun: "starten", ablauf_id: "arbeitsunfall", nr: null, anlass: "arbeitsunfall:u1",
  quelle: "glocke:arbeitsunfall", draht_id: "S07", stufe: 1, erstellt_am: "2026-12-01T08:15:00Z" }];
const M = [{ id: "arbeitsunfall", name: "Arbeitsunfall", version: 1, schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Unfall", frist_werktage: 0 }] }];
const ALLES = { echt: true, automatisch: true, alles: true };
const ECHT = { echt: true, automatisch: true };
const html = (karte, p = {}) => {
  schalterLeserSetzen(karte === null ? null : () => karte);
  return renderToStaticMarkup(createElement(NetzVorschlaege, { darfEntscheiden: true, modelle: M, start: V, startStand: { lauf: "x" },
    jetzt: Date.parse("2026-12-02T10:00:00Z"), ...p }));
};
const ESC = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const HINWEIS = (t) => `<p class="tb-hinweis">${ESC(t)}</p>`;
afterEach(() => { schalterLeserSetzen(null); _bancNetzClientSetzen(null); });

describe("NETZ · texte de « Vorschläge des Netzes » — clé netz:echt_alles_1202", () => {
  it("① AUS : le rendu d'avant à l'octet (Leitung et Büro), même avec alles: true dans l'état lu", () => {
    expect(NETZ_ECHT_ALLES_SCHALTER).toBe("netz:echt_alles_1202");
    for (const darfEntscheiden of [true, false]) {
      const vorher = html(KARTE, { darfEntscheiden, startEcht: ECHT });
      expect(vorher).toContain(HINWEIS(darfEntscheiden ? NETZ_ECHT_TEXT_LEITUNG : NETZ_ECHT_TEXT_BUERO));
      for (const k of [KARTE, { ...KARTE, [NETZ_ECHT_ALLES_SCHALTER]: "aus" }]) expect(html(k, { darfEntscheiden, startEcht: ALLES })).toBe(vorher);
    }
  });

  it("② AN, réel, automatique et alles : « tout automatique, la paie proposée » dans le même <p class=\"tb-hinweis\"> ; le reste à l'octet", () => {
    const an = { ...KARTE, [NETZ_ECHT_ALLES_SCHALTER]: "an" };
    const l = html(an, { startEcht: ALLES });
    expect(l).toContain(HINWEIS(NETZ_ECHT_ALLES_TEXT_LEITUNG));
    expect(l.replace(HINWEIS(NETZ_ECHT_ALLES_TEXT_LEITUNG), HINWEIS(NETZ_ECHT_TEXT_LEITUNG))).toBe(html(KARTE, { startEcht: ECHT }));
    const b = html(an, { darfEntscheiden: false, startEcht: ALLES });
    expect(b).toContain(HINWEIS(NETZ_ECHT_ALLES_TEXT_BUERO));
    expect(b.replace(HINWEIS(NETZ_ECHT_ALLES_TEXT_BUERO), HINWEIS(NETZ_ECHT_TEXT_BUERO))).toBe(html(KARTE, { darfEntscheiden: false, startEcht: ECHT }));
    expect(NETZ_ECHT_ALLES_TEXT_LEITUNG).toBe("Das Netz läuft im Echtbetrieb: Alle eingestuften Abläufe laufen automatisch. Neue oder geänderte Abläufe fragen vorher, bis sie eingestuft sind. Lohn schlägt das Netz nur vor; darüber entscheiden Sie.");   // M9 (02.12) 000530 (M3, règle A) : le texte suit « neu ≤ 1 » (hier : « … auch neue. Nur Lohn-Abläufe … »)
    expect(NETZ_ECHT_ALLES_TEXT_BUERO).toBe("Das Netz läuft im Echtbetrieb: Alle eingestuften Abläufe laufen automatisch. Neue oder geänderte Abläufe fragen vorher, bis sie eingestuft sind. Lohn schlägt das Netz nur vor; darüber entscheidet die Geschäftsführung.");
    expect(NETZ_ECHT_ALLES_TEXT_BUERO).toMatch(/darüber entscheidet die Geschäftsführung\.$/);
  });

  it("③ AN sans alles, réseau en test ou sans netz:echt_anwenden_1202 : le texte d'avant", () => {
    const an = { ...KARTE, [NETZ_ECHT_ALLES_SCHALTER]: "an" };
    expect(html(an, { startEcht: ECHT })).toBe(html(KARTE, { startEcht: ECHT }));
    for (const s of [{ echt: false, automatisch: false, alles: true }, { echt: true, automatisch: false, alles: true }, null]) {
      expect(html(an, { startEcht: s })).toBe(html(KARTE, { startEcht: s }));
    }
    const ohneEcht = { ...KARTE, [NETZ_ECHT_SCHALTER]: "aus", [NETZ_ECHT_ALLES_SCHALTER]: "an" };
    expect(html(ohneEcht, { startEcht: ALLES })).toBe(html({ ...KARTE, [NETZ_ECHT_SCHALTER]: "aus" }));
  });

  it("④ le dépôt rend alles ; la clé côté client ; aucune règle CSS neuve", async () => {
    const rpc = vi.fn(async () => ({ data: ALLES, error: null }));
    _bancNetzClientSetzen({ rpc });
    expect(await netzRepository.echtStatus()).toEqual(ALLES);
    schalterLeserSetzen(() => ({ ...KARTE, [NETZ_ECHT_ALLES_SCHALTER]: "an" }));
    expect(netzEchtAllesAnzeigeAn()).toBe(true);
    schalterLeserSetzen(() => ({ ...KARTE, [NETZ_ECHT_SCHALTER]: "aus", [NETZ_ECHT_ALLES_SCHALTER]: "an" }));
    expect(netzEchtAllesAnzeigeAn()).toBe(false);
    schalterLeserSetzen(() => KARTE);
    expect(netzEchtAllesAnzeigeAn()).toBe(false);
    const jsx = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components/NetzVorschlaege.jsx"), "utf8");
    expect(jsx.match(/className="tb-hinweis">\{tt\(echt/g)).toHaveLength(1);
    expect(jsx).not.toMatch(/style=\{/);
    expect(`${NETZ_ECHT_ALLES_TEXT_LEITUNG}${NETZ_ECHT_ALLES_TEXT_BUERO}`).not.toMatch(/[0-9a-f]{8}-/);
  });
});
