// ============================================================
//  MOD-PHASEC 4 · 11.11.2026 — UN RENDU LIT LE PLAN UNE FOIS PAR DOCUMENT.
//
//  LE FAIT, MESURÉ. `einsaetzeVon(dok)` refait la grappe du document à chaque
//  appel : `gruppeAusBaustelleKey` rebâtit le registre des chantiers sur
//  TOUTES les semaines du plan (211 ms par appel sur 40 semaines × 25 Kästen
//  × 6 personnes, mesuré le 11.11). Le panneau DOKUMENT l'appelait QUATRE
//  fois par rendu pour le même document (destinataires, signature, `einsaetze`,
//  `sammelKandidaten`) — et il se rend une fois par lecture qui arrive.
//
//  La règle ne change pas : mêmes Schichten, même résultat ; il est gardé
//  pour CE document tant que le plan (`weeks`) est le même.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock } from "../../../lib/woche.js";
import { DOKUMENTE_QK } from "../../../lib/dokument/ablage.js";
import { CHECKLISTE_VORLAGE } from "../../../lib/checkliste.js";
import { PHASEC_SCHIRME } from "../../../lib/phasec.js";

const Q = vi.hoisted(() => ({ antworten: new Map(), ansicht: null, register: 0 }));

vi.mock("@tanstack/react-query", async (orig) => ({
  ...(await orig()),
  useQuery: ({ queryKey }) => ({ data: Q.antworten.get(JSON.stringify(queryKey)), isError: false }),
  useQueryClient: () => ({ invalidateQueries: () => {} }),
}));
vi.mock("../../dateien/components/DokumentAnsicht.jsx", () => ({
  default: (props) => { Q.ansicht = props; return null; },
}));
vi.mock("../../projekte/logic.js", async (orig) => {
  const echt = await orig();
  return { ...echt, baustellenRegister: (...a) => { Q.register += 1; return echt.baustellenRegister(...a); } };
});
vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

const TAG = "05.01-11.01.99";
const KEY = TAG + "|0";
const ANR = "A-BSP-1";
function wochen() {
  const b = emptyBlock();
  b.titles[0] = "Beispielstrecke Ost";
  for (const d of [0, 1]) b.days[d] = { ...b.days[d], uhrzeit: "06:00-14:00", kunde: "Beispielkunde", anr: ANR };
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({})) }];
  b.pers[0].perDay[0] = { gemeldet: "Anna Beispiel", funktion: "150 SA" };
  b.pers[0].perDay[1] = { gemeldet: "Berta Beispiel", funktion: "150 SA" };
  return [{ tag: TAG, monday: new Date(2099, 0, 5).toISOString(), blocks: [b] }];
}

describe("MOD-PHASEC 4 · le panneau DOKUMENT et le plan", () => {
  it("un rendu bâtit le registre des chantiers UNE fois pour son document — et les quatre lecteurs voient les mêmes Schichten", async () => {
    const { default: PhaseCSchirme } = await import("../PhaseCSchirme.jsx");
    const dok = { id: "ckl-1", wurzel: "ckl-1", version: 1, vorlage: CHECKLISTE_VORLAGE, zustand: "entwurf",
      akte: null, baustelle: KEY, anr: ANR, zeitraum: null, felder: {}, tabellen: {} };
    Q.antworten.set(JSON.stringify(DOKUMENTE_QK), [dok]);
    Q.antworten.set(JSON.stringify(["projekte"]), []);
    Q.register = 0;
    renderToStaticMarkup(createElement(PhaseCSchirme, {
      ziel: { schirm: PHASEC_SCHIRME.DOKUMENT, baustelleKey: null, dokumentId: "ckl-1", tag: null },
      data: { weeks: wochen(), stammdaten: { mitarbeiter: [] } }, drole: "chefin", akteur: "Beispiel Chefin",
      schreibRechte: null, toast: () => {},
    }));
    expect(Q.ansicht, "le panneau est monté").not.toBeNull();
    // Le résultat d'abord : les Schichten du document sont bien lues au plan.
    expect(Q.ansicht.einsaetze.map((e) => e.name).sort()).toEqual(["Anna Beispiel", "Berta Beispiel"]);
    expect(Q.ansicht.empfaenger.map((p) => p.name).sort()).toEqual(["Anna Beispiel", "Berta Beispiel"]);
    expect(Q.register, "avant : 4 registres par rendu pour le même document").toBe(1);
  });
});
