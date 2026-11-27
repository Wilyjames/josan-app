// ============================================================
//  TAGESBERICHT · M3 train10 (27.11.2026, retouches validées par la propriétaire) — trois changements de STRUCTURE,
//  tous sous la clé tagesbericht:design :
//   ① Kalender › Jahr : douze mini-cartes de mois (quote teintée, jauge, « n erfasst · m offen »), un tap ouvre le mois ;
//   ② Lesen au téléphone : « Aa » sur la ligne de « ‹ Andere Person », qui ouvre Schrift / Größe (plus de rangée seule) ;
//   ③ Status-Spiegel : la colonne « Verteilung » dit la part dominante en texte (« 78 % Büro »), sans mini-barre.
//  Clé AUS : les octets de f54f4570cd (la prod) — empreintes prises par CE banc sur f54f4570cd (TRAIN10_EMPREINTE_AUFNEHMEN),
//  avec ces mêmes doubles et les données de démo de la maison (noms inventés, uuid inventés).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { appendFileSync } from "node:fs";
import { isValidElement } from "react";

// les crochets de React en doubles (comme team-kalender) : l'arbre se déplie hors rendu, l'état survit entre deux passes
const H = vi.hoisted(() => ({ cases: [], i: 0 }));
vi.mock("react", async (orig) => {
  const R = await orig();
  const useState = (init) => {
    const k = H.i++;
    if (!(k in H.cases)) H.cases[k] = typeof init === "function" ? init() : init;
    return [H.cases[k], (v) => { H.cases[k] = typeof v === "function" ? v(H.cases[k]) : v; }];
  };
  return { ...R, useState, useEffect: () => {}, useLayoutEffect: () => {}, useMemo: (f) => f(), useCallback: (f) => f,
    useRef: (v) => ({ current: v }), useId: () => ":t10:" };
});
const S = vi.hoisted(() => ({ design: false }));
vi.mock("../schalter.js", async (orig) => ({ ...(await orig()), tagesberichtDesignAn: () => S.design, tagesberichtDatenschutzAn: () => false }));
vi.mock("../components/MeinTagesbericht.jsx", () => ({ default: function MeinTagesbericht() { return null; } }));

import { renderToStaticMarkup } from "react-dom/server";
import { demoSpeicherErstellen } from "../demo.js";
import TeamKalender from "../components/TeamKalender.jsx";
import PersonLeser from "../components/PersonLeser.jsx";
import StatusSpiegel, { dominanz } from "../components/StatusSpiegel.jsx";

const sha = (x) => createHash("sha256").update(x).digest("hex");
const HEUTE = "2026-11-25";
const JETZT = new Date("2026-11-25T10:00:00Z");
const telefon = (an) => vi.stubGlobal("window", { matchMedia: () => ({ matches: an, addEventListener() {}, removeEventListener() {} }) });

/** Déplie l'arbre (les composants fonctions appelés avec leurs props) et garde les éléments hôtes qui passent `pred`. */
function alle(el, pred, out = []) {
  if (Array.isArray(el)) { el.forEach((x) => alle(x, pred, out)); return out; }
  if (!isValidElement(el)) return out;
  if (typeof el.type === "function") return alle(el.type(el.props), pred, out);
  if (typeof el.type === "string" && pred(el)) out.push(el);
  alle(el.props && el.props.children, pred, out);
  return out;
}
const klasse = (k) => (el) => String(el.props.className || "").split(/\s+/).includes(k);

let speicher;
const team = (von, bis) => speicher.team({ von, bis });
const personen = () => team("2026-11-01", "2026-11-30").personen;
const FAELLE = {
  "kalender jahr": () => <TeamKalender team={team("2026-01-01", "2026-12-31")} von="2026-01-01" bis="2026-12-31" heute={HEUTE} />,
  "kalender monat": () => <TeamKalender team={team("2026-11-01", "2026-11-30")} von="2026-11-01" bis="2026-11-30" heute={HEUTE} />,
  "lesen person": () => <PersonLeser profil={personen()[1].profil_id} personen={personen()} />,
  "lesen wahl": () => <PersonLeser profil={null} personen={personen()} />,
  "spiegel": () => <StatusSpiegel zeilen={personen().map((p, i) => ({ profil_id: p.profil_id, name: "Person " + i,
    k: { status: { buero: 14 + i, homeoffice: 3, urlaub: i }, themen: 2, geplant: 1, ziel: 0, erfasst: 18, offen: 1 } }))}
    summe={{ status: { buero: 40, homeoffice: 9, urlaub: 3 }, themen: 6, geplant: 3, ziel: 0, erfasst: 54, offen: 3 }} />,
};
const rendern = (fall) => { H.cases = []; H.i = 0; return renderToStaticMarkup(FAELLE[fall]()); };

// prises sur f54f4570cd (la prod), clé design AUS, téléphone simulé (matchMedia vrai) : le téléphone n'y change rien
const AUS = {
  "kalender jahr": "9b33f60fb3edb257a529995802316672ad7e49e7aedee1fd20176730955d327f",
  "kalender monat": "0e7a22f75f37bf79d163646f56ee8214c73179dd1c1f5befab79d710558d5b11",
  "lesen person": "1decd6655d402a1f77c7432020fba4c3d970e67fa62325e185b8bb210f3abd7c",
  "lesen wahl": "7f031abfd564b276723f6637229f5821a78cc5ff211f56b27801ae242f8f75b7",
  "spiegel": "0fcf0e37ead45b72e89b154a2323fd3d68dc14b797800548c3cf48420da9a111",
};

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); speicher = demoSpeicherErstellen({ heute: HEUTE }); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); S.design = false; });

describe("train10 · clé design AUS : les octets de la prod", () => {
  it("Kalender (Jahr, Monat), Lesen (personne, choix) et Spiegel = les empreintes de f54f4570cd, au téléphone comme sans matchMedia", () => {
    S.design = false;
    telefon(true);
    const ist = Object.fromEntries(Object.keys(FAELLE).map((f) => [f, sha(rendern(f))]));
    if (process.env.TRAIN10_EMPREINTE_AUFNEHMEN) {
      appendFileSync(process.env.TRAIN10_EMPREINTE_AUFNEHMEN, JSON.stringify(ist) + "\n");
      throw new Error("TRAIN10_EMPREINTE_AUFNEHMEN posée : empreintes enregistrées, rien vérifié");
    }
    expect(ist).toEqual(AUS);
    vi.unstubAllGlobals();
    expect(Object.fromEntries(Object.keys(FAELLE).map((f) => [f, sha(rendern(f))]))).toEqual(AUS);
    const h = Object.keys(FAELLE).map(rendern).join("");
    for (const neu of ["tb-tk-jahr", "tb-tk-monat", "tb-lz-aa", "tb-cp-sp-anteil", "data-fuell"]) expect(h).not.toContain(neu);
    expect(rendern("spiegel")).toContain("tb-spiegel-balken");
  });
});

describe("train10 ① · Kalender › Jahr (clé design) : douze mini-cartes de mois, un tap ouvre le mois", () => {
  it("Jahr : 12 boutons de mois, dans l'ordre, quote teintée et jauge par pas de 5 % ; plus de liste de 365 jours", () => {
    S.design = true;
    const h = rendern("kalender jahr");
    expect(h).toContain('class="tb-tk-jahr"');
    expect(h).not.toContain('class="tb-tk-liste"');
    const monate = [...h.matchAll(/class="tb-tk-monat" data-monat="([0-9-]+)" data-stufe="(ok|warn|gefahr|leer)"/g)];
    expect(monate.map((m) => m[1])).toEqual(Array.from({ length: 12 }, (_, i) => "2026-" + String(i + 1).padStart(2, "0")));
    expect(monate[11][2]).toBe("leer");                       // décembre : aucun jour dû encore
    expect(h).toMatch(/data-monat="2026-11"[^>]*data-heute="ja"/);
    for (const f of h.matchAll(/data-fuell="(\d+)"/g)) expect(Number(f[1]) % 5).toBe(0);
    expect(h).not.toContain("style=");
  });
  it("le tap d'un mois appelle onMonatWaehlen(jahr, monat)", () => {
    S.design = true;
    const gew = [];
    H.cases = []; H.i = 0;
    const el = <TeamKalender team={team("2026-01-01", "2026-12-31")} von="2026-01-01" bis="2026-12-31" heute={HEUTE} onMonatWaehlen={(j, m) => gew.push([j, m])} />;
    const knoepfe = alle(el, klasse("tb-tk-monat"));
    expect(knoepfe).toHaveLength(12);
    knoepfe[2].props.onClick();
    expect(gew).toEqual([[2026, 3]]);
    expect(knoepfe[2].props["aria-label"]).toMatch(/^Mär 2026 · /);
  });
  it("Monat et KW gardent la liste du téléphone (aucune mini-carte de mois)", () => {
    S.design = true;
    const h = rendern("kalender monat");
    expect(h).toContain('class="tb-tk-liste"');
    expect(h).not.toContain("tb-tk-jahr");
  });
});

describe("train10 ② · Lesen au téléphone (clé design) : « Aa » sur la ligne de « ‹ Andere Person »", () => {
  it("téléphone : le bouton Aa dans .tb-lz-zurueck, fermé ; ouvert, il montre Schrift et Größe juste dessous", () => {
    S.design = true;
    telefon(true);
    H.cases = []; H.i = 0;
    const el = <PersonLeser profil={personen()[1].profil_id} personen={personen()} />;
    const zeile = alle(el, klasse("tb-lz-zurueck"));
    expect(zeile).toHaveLength(1);
    H.i = 0;
    const aa = alle(el, klasse("tb-lz-aa"));
    expect(aa).toHaveLength(1);
    expect(aa[0].props["aria-expanded"]).toBe(false);
    expect(aa[0].props["aria-label"]).toBe("Schrift und Größe");
    H.i = 0;
    expect(alle(el, klasse("tb-schriftwahl"))).toHaveLength(0);
    aa[0].props.onClick();
    H.i = 0;
    const feld = alle(el, klasse("tb-lz-aa-feld"));
    expect(feld).toHaveLength(1);
    H.i = 0;
    expect(alle(el, klasse("tb-schriftwahl"))).toHaveLength(1);
    H.i = 0;
    expect(alle(el, klasse("tb-lz-aa"))[0].props["aria-expanded"]).toBe(true);
  });
  it("bureau (ou sans matchMedia) : aucun Aa — la barre du panneau reste celle de train9", () => {
    S.design = true;
    expect(rendern("lesen person")).not.toContain("tb-lz-aa");
    telefon(false);
    expect(rendern("lesen person")).not.toContain("tb-lz-aa");
  });
  it("la feuille : au téléphone la barre du panneau se tait, Aa à droite de la ligne (≥ 44 px)", async () => {
    const { TAGESBERICHT_CSS } = await import("../../../styles/tagesbericht.js").then((m) => ({ TAGESBERICHT_CSS: Object.values(m).find((v) => typeof v === "string" && v.includes("M3 · train10")) }));
    const block = TAGESBERICHT_CSS.slice(TAGESBERICHT_CSS.indexOf("M3 · train10"), TAGESBERICHT_CSS.indexOf("fin M3 · train10"));
    expect(block).toMatch(/@media\(max-width:640px\)\{[^@]*\[data-panel=lesen\]>\.tb-schriftwahl\{display:none\}/);
    expect(block).toMatch(/\.tb-lz-zurueck>\.tb-lz-aa\{[^}]*min-height:var\(--tap\)[^}]*margin-inline-start:auto/);
  });
});

describe("train10 ③ · Status-Spiegel (clé design) : « Verteilung » en texte, sans mini-barre", () => {
  it("dominanz : la part la plus grande, arrondie, avec son libellé ; le reste pour le lecteur d'écran ; rien : null", () => {
    expect(dominanz({ buero: 18, homeoffice: 4, urlaub: 1 })).toEqual({ key: "buero", text: "78 % Büro", rest: "Homeoffice 17 %, Urlaub 4 %" });
    expect(dominanz({})).toBe(null);
    expect(dominanz({ urlaub: 2, buero: 2 }).key).toBe("buero");   // égalité : l'ordre de STATUS
  });
  it("clé AN : aucune tb-spiegel-balken, une part dominante par ligne (personnes et total)", () => {
    S.design = true;
    const h = rendern("spiegel");
    expect(h).not.toContain("tb-spiegel-balken");
    const teile = [...h.matchAll(/<span class="tb-cp-sp-anteil" data-status="([a-z]+)">([^<]+)</g)];
    expect(teile.length).toBe(personen().length + 1);
    expect(teile.at(-1)[2]).toBe("77 % Büro");
    expect(h).toContain('<span class="tb-cp-sp-sr">');
  });
});
