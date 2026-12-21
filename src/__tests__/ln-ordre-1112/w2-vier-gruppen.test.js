// ============================================================
//  LN-ORDRE · WAGON W2 (12.11.2026) — QUATRE GROUPES AU LIEU DE CINQ BEREICHE.
//  Interrupteur `ln:ordre_reiter` ("an"), AUS par défaut. Concept :
//  docs/ln-ordre/KONZEPT.md §5. Banc node seulement (react-dom/server, aucun
//  DOM, aucun réseau). Noms neutres (MA-1, Baustelle-A).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { setActiveLang } from "../../i18n.js";
import { emptyBlock } from "../../lib/woche.js";
import { LN_BEREICHE, lnZielReiter } from "../../modules/ln/lnBereiche.js";
import { LN_ORDRE_GRUPPEN, LN_ORDRE_START, gruppeVon, ersterOrdreReiter, ordreZahlen,
  lnOrdreReiterAn, lnOrdreReiterSetzen, LN_ORDRE_REITER_SCHALTER } from "../../modules/ln/lnOrdre.js";
import { LN_MODUL_CSS } from "../../styles/lnModul.js";
import LnManagementView from "../../modules/ln/components/LnManagementView.jsx";

const SRC = readFileSync("src/modules/ln/components/LnManagementView.jsx", "utf8");
const SEGS = [...new Set([...SRC.matchAll(/seg === "([a-z]+)"/g)].map((m) => m[1]))];

const TAG = "09.11-15.11";
const MONTAG = new Date("2026-11-09T00:00:00.000Z").toISOString();
function woche() {
  const b = emptyBlock();
  b.addr = "Adresse-A";
  for (let d = 0; d < 5; d++) { b.titles[d] = "Baustelle-A"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Kunde-A", anr: "A-0001" }; }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d < 5 ? "150 SA" : "", gemeldet: d < 5 ? "MA-1" : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}
const rendre = (extra = {}) => {
  const w = woche();
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(LnManagementView, { data: { weeks: [w], stammdaten: { mitarbeiter: [{ id: "ma-1", name: "MA-1" }] } },
      week: w, wi: 0, lnState: {}, setLnState: () => {}, updateWeek: () => {}, msgs: [], setMsgs: () => {},
      toast: () => {}, akteur: "LN-Management", drole: "lnb", ...extra })));
};

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setActiveLang("de"); queryClient.clear(); });
afterEach(() => lnOrdreReiterSetzen(null));

describe("W2 · la table des quatre groupes", () => {
  it("chaque onglet de l'écran appartient à EXACTEMENT un groupe — aucun onglet perdu", () => {
    for (const s of SEGS) expect(LN_ORDRE_GRUPPEN.filter((g) => g.segs.includes(s)).length, s).toBe(1);
    expect(LN_ORDRE_GRUPPEN.flatMap((g) => g.segs).sort()).toEqual([...SEGS].sort());
    // les mêmes onglets qu'hier, seulement regroupés
    expect(LN_ORDRE_GRUPPEN.flatMap((g) => g.segs).sort()).toEqual(LN_BEREICHE.flatMap((b) => b.segs).sort());
  });
  it("chaque bouton d'onglet porte son groupe (data-ordre) — sans toucher data-gruppe d'hier", () => {
    for (const s of SEGS) expect(SRC, s).toMatch(new RegExp(`<button className=\\{seg === "${s}" \\? "on" : ""\\} data-gruppe="[a-z]+" data-ordre="${gruppeVon(s)}"`));
  });
  it("« Vorbereiten » est dans « Mehr » (D3 : LN préparé seulement sur commande), l'entrée est la file du jour", () => {
    expect(gruppeVon("lnw")).toBe("mehr");
    expect(LN_ORDRE_START).toBe("offen");
    expect(gruppeVon(LN_ORDRE_START)).toBe("zutun");
    expect(LN_ORDRE_GRUPPEN.map((g) => g.id)).toEqual(["zutun", "baustellen", "abrechnung", "mehr"]);
  });
  it("les cibles des liens (`lnZiel`) existent toujours dans un groupe", () => {
    for (const u of ["dossier", "klassisch", "postfach", "zeitraum"]) expect(gruppeVon(lnZielReiter({ unteransicht: u }, { [u]: true }))).not.toBe(undefined);
    expect(lnZielReiter(null)).toBe("offen");
  });
  it("le premier onglet visible d'un groupe saute un onglet absent", () => {
    expect(ersterOrdreReiter("mehr", (s) => s !== "lnw")).toBe("kanal");
    expect(ersterOrdreReiter("inconnu")).toBe(LN_ORDRE_START);
    expect(ordreZahlen({ zuPruefen: 2, ohneLn: 3, rechnungen: 1, tankbelege: 4 })).toEqual({ zutun: 2, baustellen: 3, abrechnung: 5, mehr: 0 });
  });
  it("la feuille cache les onglets des autres groupes, pour les quatre groupes", () => {
    for (const g of ["zutun", "baustellen", "abrechnung", "mehr"])
      expect(LN_MODUL_CSS).toContain(`.plan-toolbar[data-ln-ordre="${g}"] .ln-reiter>button[data-ordre]:not([data-ordre="${g}"])`);
  });
});

describe("W2 · l'interrupteur", () => {
  it("AUS par défaut (aucune carte read_from) et le nom est celui du runbook", () => {
    lnOrdreReiterSetzen(null);
    expect(lnOrdreReiterAn()).toBe(false);
    expect(LN_ORDRE_REITER_SCHALTER).toBe("ln:ordre_reiter");
    expect(readFileSync("docs/schalter/ln-ordre-reiter.md", "utf8")).toContain("ln:ordre_reiter");
  });
  it("AUS : l'écran d'hier — cinq Bereiche, data-ln-gruppe, onglet « Ohne LN (Zeitraum) » ouvert", () => {
    lnOrdreReiterSetzen(false);
    const h = rendre();
    for (const b of LN_BEREICHE) expect(h).toContain(`data-anker="ln.bereich-${b.id}"`);
    expect(h).toContain('data-ln-gruppe="zuordnung"');
    expect(h).not.toContain("data-ln-ordre=");
    expect(h).toContain("LNW-Vorbereitung");
    expect(h).not.toContain("Vorbereiten (auf Bestellung)");
  });
  it("AN : quatre groupes, on entre sur « Zu tun » (Nach Tag), « Vorbereiten (auf Bestellung) » dans Mehr", () => {
    lnOrdreReiterSetzen(true);
    const h = rendre();
    for (const g of LN_ORDRE_GRUPPEN) expect(h).toContain(`data-anker="ln.bereich-${g.id}"`);
    for (const b of ["eingang", "zuordnung", "vorbereitung", "archiv"]) expect(h).not.toContain(`data-anker="ln.bereich-${b}"`);
    expect(h).toContain('data-ln-ordre="zutun"');
    expect(h).not.toContain("data-ln-gruppe=");
    expect(h).toContain("Vorbereiten (auf Bestellung)");
    expect(h).toMatch(/<button class="on" data-gruppe="eingang" data-ordre="zutun">Nach Tag<\/button>/);
  });
  it("AN : un lien qui vise un onglet l'ouvre toujours (postfach)", () => {
    lnOrdreReiterSetzen(true);
    const h = rendre({ lnZiel: { key: "", unteransicht: "postfach", t: 1 } });
    expect(h).toContain('data-ln-ordre="zutun"');
    expect(h).toMatch(/class="on" data-gruppe="eingang" data-ordre="zutun" data-anker="ln-volet-postfach"/);
  });
});
