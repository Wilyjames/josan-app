// ============================================================
//  NETZ · COCKPIT — RENDU SERVEUR (M9, 02.12, lot netz-cockpit-1202 ; clé client netz:cockpit_1202). VRAI React (aucun mini-rendu).
//   ① AUS : l'onglet d'hier À L'OCTET — empreinte prise sur la prod 35c22e004f (fixtures/netz-cockpit-1202-aus.json) : clé
//      absente, « aus », « AN » (seul « an » allume), prop false, clé AN hors Leitung ;
//   ② AN : le Cockpit en tête, l'écran d'hier replié ; textes d'aide, niveaux avec exemples, nombres, phrases Ja / Nein ;
//   ③ aucun identifiant technique dans le DOM du Cockpit (uuid, « :S\d+ », « starten: », darf_3, Stufe, jeton pt_…).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup as roh } from "react-dom/server"; import { vorJahr } from "./_datumMitJahr1223.js"; const renderToStaticMarkup = (e) => vorJahr(roh(e));
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { NETZ_COCKPIT_SCHALTER } from "../schalter.js";
import { ohneTechnik, COCKPIT_TEXT, KNOPF_TEXT, STUFEN } from "../netzCockpit.js";
import { M, F, LAUFEND, VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "./_netz-cockpit-daten.js";
import { GF } from "./_netz-leitstand-daten.js";

const BASIS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/netz-cockpit-1202-aus.json"), "utf8"));
const P = { ich: { name: "Leitung", drole: "chefin" }, repo: {}, gesten: {}, stamm: {} };
const START = { modelle: M, funktionen: F, laufend: LAUFEND, vorschlaege: VORSCHLAEGE, leitstand: GF };
const ssr = (karte, p = {}) => {
  schalterLeserSetzen(karte === null ? null : () => karte);
  try { return renderToStaticMarkup(createElement(AblaufVerwaltung, { ...P, start: START, ...p })); } finally { schalterLeserSetzen(null); }
};

describe("NETZ · Cockpit — rendu serveur", () => {   // FUSION (15.12, ordre DOK) : horloge FIGÉE au 04.12.2026 12:00Z — la liste du Motor se trie par âge relatif à « maintenant » ; depuis le 15.12 l'ordre change (rouge sans changement de corps) ; assertions inchangées
  beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-04T12:00:00Z")); });
  afterAll(() => { vi.useRealTimers(); });
  it("① AUS : l'onglet d'hier à l'octet (empreinte de prod), sous toutes les formes d'AUS", () => {
    expect(NETZ_COCKPIT_SCHALTER).toBe("netz:cockpit_1202");
    for (const aus of [{}, { [NETZ_COCKPIT_SCHALTER]: "aus" }, { [NETZ_COCKPIT_SCHALTER]: "AN" }]) {
      expect(ssr({ ...KARTE_NETZ, ...aus })).toBe(BASIS.netz);
      expect(ssr({ ...KARTE_NETZ, ...aus, "netz:qe_saisie_1202": "an" })).toBe(BASIS.netzQe);
      expect(ssr({ ...KARTE_NETZ, ...aus }, { start: { modelle: [], funktionen: [], laufend: [], vorschlaege: [] } })).toBe(BASIS.leer);
    }
    expect(ssr(null)).toBe(BASIS.ohne);
    expect(ssr({ ...KARTE_NETZ, [NETZ_COCKPIT_SCHALTER]: "an" }, { cockpit: false })).toBe(BASIS.netz);
    expect(ssr({ ...KARTE_NETZ, [NETZ_COCKPIT_SCHALTER]: "an" }, { leitung: false })).toBe(BASIS.netz);   // hors Leitung : rien
  });

  it("② AN : le Cockpit en tête, l'écran d'hier replié ; textes d'aide, niveaux, nombres", () => {
    const h = ssr({ ...KARTE_NETZ, [NETZ_COCKPIT_SCHALTER]: "an" }, { start: { ...START, cockpit: { vorschlaege: VORSCHLAEGE, leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN } }, jetzt: JETZT });
    expect(h).toContain('data-anker="tagesbericht.netz.cockpit"');
    expect(h).not.toContain("Ablaufvorlagen");                 // replié : l'écran d'hier n'est pas monté
    expect(h).not.toContain("tagesbericht.netz.cockpit.experten");
    for (const t of [COCKPIT_TEXT.was_titel, COCKPIT_TEXT.warten_was, COCKPIT_TEXT.laufen_was, COCKPIT_TEXT.probleme_was, COCKPIT_TEXT.wie_link,
      COCKPIT_TEXT.lohn, "Das Netz arbeitet automatisch", KNOPF_TEXT.pause.unter, KNOPF_TEXT.pruefen.unter, KNOPF_TEXT.experten.text,
      ...STUFEN.flatMap((s) => [s.text, s.beispiel])]) expect(h).toContain(t.replace(/„/g, "„").replace(/&/g, "&amp;"));
    expect(h).toContain("Heute erledigt: 4 · Wartet auf dich: 5 · Probleme: 3");
    expect(h).toContain("Dann bekommt Disposition eine Erinnerung.");
    expect(h).toContain("Dann wird es weitergegeben an Disposition.");
    expect(h).toContain("Dann wird der Ablauf gestartet.");
    expect(h).toContain("Dann passiert nichts.");
    expect(h).toContain("Nur Lohn: immer du");                // la proposition de paie porte son niveau
    expect(h).toContain("<b>1/3</b> erledigt");                // Urlaubsantrag : une étape faite sur trois
    expect(h).toContain("Heute bei: <b>Disposition</b>");
    expect(h.match(/Lohn entscheidest immer du\./g)).toHaveLength(1);   // r2 (P3) : une seule fois, en petit (r1 : 2, « Was ist das hier? » aussi)
  });

  it("③ aucun identifiant technique dans le DOM du Cockpit", () => {
    const h = ssr({ ...KARTE_NETZ, [NETZ_COCKPIT_SCHALTER]: "an" }, { start: { ...START, cockpit: { vorschlaege: VORSCHLAEGE, leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN } }, jetzt: JETZT });
    const cockpit = h.slice(h.indexOf('data-anker="tagesbericht.netz.cockpit"')).split(KNOPF_TEXT.pause.unter.replace(/‚/g, "‚")).join("");   // r2 (M1) : le sous-texte du ⏸ voulu par M3 (« Alle Stufen gehen zurück … ») est le seul « Stufe » admis
    const sichtbar = cockpit.replace(/<[^>]*>/g, " ");
    for (const re of [/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i, /:S\d+/, /starten:/, /darf_3/, /Stufe/, /\bpt_[0-9a-f]/, /funktion_folge/, /Signal/, /Empfänger/])
      expect(cockpit, String(re)).not.toMatch(re);
    expect(sichtbar).not.toMatch(/urlaubsantrag:|tankbeleg:/);
    expect(ohneTechnik("starten:S31:plan Start · pt_0123456789ab 11111111-1111-4111-8111-111111111111")).toBe("Start");   // r3 (M3) : « starten: » seulement en tête, suivi d'un motif technique
  });

});
