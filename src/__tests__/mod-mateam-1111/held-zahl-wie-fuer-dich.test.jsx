// mod-mateam 4 — la carte verte et la pilule « Für dich » disent le MÊME chiffre, et il suit les réponses.
// Avant : la carte lisait team_fuer_dich_lesen UNE fois au montage (sans les Tausch) ; la pilule lisait Für dich
// (Anforderungen + Tausch an mich + TS-1) et se relisait après chaque réponse. Un Mitarbeiter avec 1 Checkliste et
// 1 Tausch voyait « Für dich 2 » à côté de « 1 offene Punkte » ; la Checkliste envoyée, la carte disait encore « 1 ».
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { heldMitFuerDich, heldOhneEinsatz } from "../../modules/maTeamB1/heldImmer.js";
import { fuerDichOffen } from "../../modules/maTeamB1/fuerDichPalette.js";
import { FUER_DICH_LEER } from "../../modules/maTeamB1/useTeamFuerDich.js";
import TeamChats from "../../modules/maTeamB1/TeamChats.jsx";

const HELD = { ...heldOhneEinsatz(null, new Date("2026-11-09T08:00:00Z")), offen: 1, ueberfaellig: 1 };
const FD = { ueberfaellig: 1, offen: [{ id: "f1", typ: "checkliste", titel: "Checkliste", faelligkeit: { gruppe: "dringend", ueberfaellig: true }, details: {} }] };
const TA = { eintraege: [{ id: "t1", fuer_dich: true, von_name: "Jonas" }] };

describe("mod-mateam 4 · carte verte = Für dich", () => {
  it("1 Checkliste + 1 Tausch an mich : la carte dit 2, comme la pilule", () => {
    const d = fuerDichOffen({ fuerDich: FD, tausch: TA, meId: "ma-13" });
    expect(d.n).toBe(2);
    const held = heldMitFuerDich(HELD, d);
    expect(held).toMatchObject({ offen: 2, ueberfaellig: 1 });
    const h = renderToStaticMarkup(<TeamChats zeilen={[]} held={held} zahlen={{ fuerDich: d.n }} />);
    expect(h).toMatch(/<i class="mx-ub">2<\/i><span>offene Punkte<\/span>/);
  });
  it("la Checkliste envoyée, Für dich relu (rien d'ouvert) : la carte dit « Keine offenen Punkte », plus « 1 »", () => {
    const d = fuerDichOffen({ fuerDich: { offen: [], ueberfaellig: 0 }, tausch: { eintraege: [] }, meId: "ma-13" });
    const h = renderToStaticMarkup(<TeamChats zeilen={[]} held={heldMitFuerDich(HELD, d)} />);
    expect(h).toContain("Keine offenen Punkte");
    expect(h).not.toContain("überfällig");
  });
  // rev-mateam : la carte n'a plus de lecture à elle (une seule lecture, celle de Für dich) — chargement et échec se DISENT
  it("tant que Für dich n'est pas lu (chargement, échec) : la carte le dit, jamais « Keine offenen Punkte » ; Nur-Ansicht : inchangée", () => {
    const laedt = renderToStaticMarkup(<TeamChats zeilen={[]} held={heldMitFuerDich(HELD, FUER_DICH_LEER)} />);
    expect(laedt).toContain("Offene Punkte werden geladen");
    expect(laedt).not.toContain("Keine offenen Punkte");
    const aus = renderToStaticMarkup(<TeamChats zeilen={[]} held={heldMitFuerDich(HELD, { n: 0, ue: 0, fehler: true })} />);
    expect(aus).toContain("Offene Punkte nicht geladen");
    expect(aus).not.toContain("Keine offenen Punkte");
    expect(heldMitFuerDich(HELD, { n: 2, ue: 0, fehler: true })).toMatchObject({ offen: 2, unbekannt: null });   // échec partiel : ce qui est lu
    expect(heldMitFuerDich(HELD, null)).toBe(HELD);
    expect(heldMitFuerDich(null, { n: 3, ue: 0 })).toBe(null);
  });
});
