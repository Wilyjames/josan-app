// ============================================================
//  AUD-D08-418 (05.11.2026, lot E1) — app MA › Anträge › Leistungsnachweise :
//  les cartes se rangent par Baustelle et période (un Nachweis je Baustelle
//  und Leistungszeitraum, LN_EINHEIT_REGEL), chaque carte garde son geste.
//  AUD-D08-410 — « 9 Schichten ohne LN » puis 5 sans geste : tant que la
//  Dokumentenablage se lit, l'en-tête et les tuiles ne disent aucun compte.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { sakraLnGruppen, sakraLnGruppenTitel } from "../../modules/ln/sakraLnGruppen.js";
import LnKopf from "../../modules/ln/components/LnKopf.jsx";

const lies = (p) => readFileSync(new URL("../../" + p, import.meta.url), "utf8");
const e = (tag, d, baustelle, status = "angefordert") => ({ tag, key: `${tag}|0|${d}`, baustelle, status, dd: new Date(2026, 10, 2 + d + (tag === "09.11-15.11.26" ? 7 : 0)) });

describe("AUD-D08-418 — cartes LN par période", () => {
  it("① une Baustelle × une semaine = un groupe ; ouvertes comptées", () => {
    const g = sakraLnGruppen([
      e("02.11-08.11.26", 0, "AUDIT Strecke A"), e("02.11-08.11.26", 1, "AUDIT Strecke A", "eingereicht"),
      e("02.11-08.11.26", 2, "AUDIT Strecke B"), e("09.11-15.11.26", 0, "AUDIT Strecke A", "abgelehnt"),
    ]);
    expect(g.map((x) => [x.baustelle, x.eintraege.length, x.offen])).toEqual([
      ["AUDIT Strecke A", 2, 1], ["AUDIT Strecke B", 1, 1], ["AUDIT Strecke A", 1, 1]]);
    expect(sakraLnGruppenTitel(g[0])).toBe("KW 45 · 02.11.–03.11.2026");
    expect(sakraLnGruppenTitel(g[1])).toBe("KW 45 · 04.11.2026");
  });
  it("② l'écran du salarié rend les groupes", () => {
    const s = lies("modules/ln/components/SakraLnBereich.jsx");
    expect(s).toContain("{sakraLnGruppen(eintraege).map((g) =>");
    expect(s).toContain('data-anker="ln-sakra.periode"');
    // 07.11.2026 · recalage documenté 269 → 282 (13 lignes) : da9eb8459d « ln-nur-bestaetigt » (décision de
    // Proprietaire, B w1zj, 07.11 11:52) ajoute la section « Nicht möglich » — les Schichten sans LN se DISENT avec
    // leur raison. L'ancre de longueur reste : le fichier ne bouge pas en silence.
    expect(s).toContain('data-anker="ln-sakra.nicht-moeglich"');
    expect(s).toContain('data-anker={"ln-sakra.nicht-moeglich." + n.grund}');
    expect(s).toContain("{tt(n.text)}");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});

describe("AUD-D08-410 — pas de compte pendant le chargement", () => {
  const bilanz = { ohneLn: 9, gesamt: 10, komplett: 0 };
  it("③ LnKopf : chargement → aucun nombre, aucun bouton « bearbeiten »", () => {
    const html = renderToStaticMarkup(createElement(LnKopf, { bilanz, laedt: true }));
    expect(html).not.toContain("Schichten ohne LN");
    expect(html).not.toContain("Baustellen ohne LN bearbeiten");
    expect(html).toContain("Stand wird geladen");
    const fertig = renderToStaticMarkup(createElement(LnKopf, { bilanz }));
    expect(fertig).toContain("9 Schichten ohne LN");
  });
  it("④ la vue passe l'état de lecture (hook → en-tête, bandeau, tuiles)", () => {
    expect(lies("modules/ln/hooks.js")).toContain("zaehlerLaedt: !!dokQ.isLoading");
    const v = lies("modules/ln/components/LnManagementView.jsx");
    expect(v).toContain("laedt={!!mgmt.zaehlerLaedt}");
    expect(v).toContain("{!mgmt.zaehlerLaedt && bilanz.ohneLn > 0 &&");
    expect(v).toContain('<Kpi l="Ohne LN" v={mgmt.zaehlerLaedt ? "…" : bilanz.ohneLn}');
  });
});
