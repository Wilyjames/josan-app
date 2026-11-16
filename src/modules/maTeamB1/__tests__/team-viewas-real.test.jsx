// 09.11.2026 · LAUF 4 · B1-r9 — banc viewAs RÉEL (cets1 MJ1 + aud, relayés par B) : la règle viewAs de A
//  (une action impossible en Nur-Ansicht est ABSENTE du DOM, jamais grisée) lue sur le RENDU, pas sur la source.
//  TeamFuerDich au seed (une demande TS-1 ouverte, un Tausch an mich, une checklist ouverte) et TeamChats avec héros :
//    w-ja, w-nein, w-senden, w-checkin et button.mx-chk ABSENTS sous nurLesen, PRÉSENTS sans.
//  Mutants tués (chacun ROUGE, cf. RENDU B1-r9) : V-fuerdich-antw (garde de <Antwort> ôtée), V-senden ({!nurLesen && …}
//  ôté du bouton Senden), V-checkliste (<button className="mx-chk"> rendu aussi sous nurLesen), V-checkin ({!nurLesen && …}
//  ôté de « Ich bin da » du héros) = mc, md, me, mf de cets1.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

// Le rendu serveur ne clique pas : la carte checklist « f1 » est ouverte au premier rendu (état `auf` de TeamFuerDich),
// en enveloppant le vrai useState (l'ordre des hooks est inchangé). Seul l'état initial `null` de `auf` est touché.
vi.mock("react", async (importOriginal) => {
  const R = await importOriginal();
  const useState = (init) => {
    const r = R.useState(init);
    return init === null && globalThis.__b1AufStart ? [globalThis.__b1AufStart, r[1]] : r;
  };
  return { ...R, default: { ...R.default, useState }, useState };
});

const { fuerDichOffen } = await import("../fuerDichPalette.js");
const { default: TeamFuerDich } = await import("../TeamFuerDich.jsx");
const { default: TeamChats } = await import("../TeamChats.jsx");
const { SEED_MA_TEAM_B1 } = await import("../seedPalette.maTeamB1.js");

const FD = { offen: [
  { id: "f1", typ: "checkliste", titel: "Checkliste", von_name: "Disposition", details: { punkte: ["PSA", "Werkzeug"] }, faelligkeit: { gruppe: "dringend", etikett: "Überfällig", ueberfaellig: true } }] };
const TA = { eintraege: [{ id: "t1", fuer_dich: true, von: { name: "MA-17" }, schicht: { woche: "KW 47", d: 2 } }] };
const UE = { antraege: [{ id: "a1", typ: "tausch", status: "kollege", zielMitarbeiterId: "ma-13", name: "MA-7", schichtRef: { label: "Mi · Frühschicht" }, grund: "Arzt" }] };
const DATEN = fuerDichOffen({ fuerDich: FD, tausch: TA, uebersicht: UE, meId: "ma-13" });

const fuerDich = (nurLesen) => {
  globalThis.__b1AufStart = "f1";
  try { return renderToStaticMarkup(<TeamFuerDich daten={DATEN} nurLesen={nurLesen} />); } finally { delete globalThis.__b1AufStart; }
};
const chats = (nurLesen) => renderToStaticMarkup(<TeamChats zeilen={[]} held={SEED_MA_TEAM_B1.held} nurLesen={nurLesen} />);
const chk = (h) => (h.match(/<button[^>]*class="mx-chk"/g) || []).length;

describe("Team MA · viewAs RÉEL : actions absentes sous nurLesen, présentes sans", () => {
  it("le seed porte bien une demande ouverte, un Tausch et une checklist ouverte (sinon le banc ne prouve rien)", () => {
    expect(DATEN.ts1.map((a) => a.id)).toEqual(["a1"]);
    expect(DATEN.tausch.map((t) => t.id)).toEqual(["t1"]);
    expect(DATEN.gruppen[0].karten[0].punkte).toEqual(["PSA", "Werkzeug"]);
    expect(SEED_MA_TEAM_B1.held.da).toBe(false);
  });
  it("TeamFuerDich mode normal : w-ja ×2, w-nein ×2, w-senden, 2 × button.mx-chk", () => {
    const h = fuerDich(false);
    expect(h.match(/data-a="w-ja"/g)).toHaveLength(2);
    expect(h.match(/data-a="w-nein"/g)).toHaveLength(2);
    expect(h).toContain('data-a="w-senden"');
    expect(chk(h)).toBe(2);
  });
  it("TeamFuerDich nurLesen : ni w-ja, ni w-nein, ni w-senden, ni button.mx-chk (les points restent LISIBLES)", () => {
    const h = fuerDich(true);
    expect(h).not.toContain('data-a="w-ja"');      // V-fuerdich-antw
    expect(h).not.toContain('data-a="w-nein"');    // V-fuerdich-antw
    expect(h).not.toContain('data-a="w-senden"');  // V-senden
    expect(chk(h)).toBe(0);                        // V-checkliste
    expect(h).toContain("PSA");
    expect(h).toContain('<span class="mx-chk">');
  });
  it("TeamChats held : w-checkin présent en mode normal, ABSENT sous nurLesen ; le Chat du héros reste", () => {
    expect(chats(false)).toContain('data-a="w-checkin"');
    const h = chats(true);
    expect(h).not.toContain('data-a="w-checkin"');  // V-checkin
    expect(h).toContain("mx-team-held");
  });
});
