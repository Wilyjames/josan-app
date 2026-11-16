// ============================================================
//  T44 · 41 P74, part ménage — L'APPEL DEPUIS L'ÉCRAN.
//
//  Le point disait : `menageArchivieren` n'est appelé par AUCUN écran, et
//  `ln:menage` reste sans effet. Un banc sur la fonction seule ne l'aurait pas
//  prouvé — il en existait déjà un, et la clé promettait quand même un
//  comportement qui n'arrivait pas. Celui-ci prouve L'APPEL.
//
//  Verdict M6 (20261116T153433Z-M6-M3_ma-b-g8ar) : hôte LnManagementView,
//  auditoire Verwaltung + master, couloir `ln` accordé pour ce lot.
//
//   ① AUS : rien n'est visible, pour personne — et l'hôte ne monte rien.
//   ② AN, sans le droit d'écriture « ln » : toujours rien — aucun droit neuf
//     n'est créé, c'est celui de l'écran qui décide (décision M6 4f5o).
//   ③ AN, Verwaltung : le panneau lit, compte, et N'ARCHIVE RIEN tant que la
//     personne n'a pas confirmé — serrure n°2.
//   ④ AN, confirmation donnée : `ablage.archivieren` est appelée, avec le
//     MOTIF obligatoire, pour les seules pièces encore inutilisées — serrure
//     n°3, une pièce devenue utilisée entre l'inventaire et le clic est
//     sautée, jamais touchée.
//   ⑤ la clé reste la serrure n°1 : même confirmée, clé éteinte = refus.
//  Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const H = vi.hoisted(() => ({ vals: [], i: 0 }));
const spy = vi.hoisted(() => ({ an: false, liste: null, archivieren: null, frage: null, toast: null, invalid: null }));
vi.mock("react", () => ({
  useState: (v) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = typeof v === "function" ? v() : v;
    return [H.vals[k], (x) => { H.vals[k] = typeof x === "function" ? x(H.vals[k]) : x; }]; },
  useRef: (init) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = { current: init }; return H.vals[k]; },
  useEffect: (fn) => { H.i++; fn(); },
  useMemo: (fn) => { H.i++; return fn(); },
}));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()),
  useQueryClient: () => ({ invalidateQueries: (...a) => spy.invalid(...a) }),
  useQuery: ({ enabled }) => (enabled ? { data: spy.liste(), isLoading: false } : { data: undefined, isLoading: false }),
}));
vi.mock("../../../i18n.js", async (orig) => ({ ...(await orig()), tt: (s) => s }));
vi.mock("../../../lib/frage.js", () => ({ frage: (...a) => spy.frage(...a) }));
//  La clé `ln:menage` est lue ICI par le module de garde ET par `menageAktiv`
//  (import dynamique) : UNE seule source, donc une seule bascule dans le banc.
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => (k === "ln:menage" || k === "ln:menage_panel") && spy.an }));   /* T44 : DEUX cles ; le cas qui les separe est plus bas, par le forceur */
vi.mock("../../../lib/dokument/ablage.js", async (orig) => ({ ...(await orig()),
  dokumentAblage: { liste: async () => spy.liste(), archivieren: (...a) => spy.archivieren(...a) } }));

const { default: PanelFn } = await import("../components/LnMenagePanel.jsx");
const { menageSichtbar, menageSchalterSetzen, menagePanelSetzen, MENAGE_PANEL } = await import("../menageSchalter.js");
const { SCHREIB_BEREICHE } = await import("../../../lib/roles.js");
const { MENAGE_GRUND } = await import("../../../lib/dokument/menage.js");
const HOST = (await import("node:fs")).readFileSync(
  (await import("node:url")).fileURLToPath(new URL("../components/LnManagementView.jsx", import.meta.url)), "utf8");

const alle = (el, f, out = []) => {
  if (!el || typeof el !== "object") return out;
  if (Array.isArray(el)) { el.forEach((x) => alle(x, f, out)); return out; }
  if (el.props) { if (f(el)) out.push(el); alle(el.props.children, f, out); }
  return out;
};
const tief = (e) => { if (e == null || typeof e === "boolean") return ""; if (typeof e === "string" || typeof e === "number") return String(e);
  if (Array.isArray(e)) return e.map(tief).join(""); return e.props ? tief(e.props.children) : ""; };
const ruhe = async () => { for (let i = 0; i < 3; i++) await new Promise((r) => setTimeout(r, 0)); };
const panel = (p = {}) => { H.i = 0; return PanelFn({ akteur: "LN-Management", toast: spy.toast, ...p }); };
const anker = (t, a) => alle(t, (e) => e.props && e.props["data-anker"] === a)[0];

//  Deux pièces nées du Wochenplan : `auto-1` n'a jamais servi, `auto-2` a été
//  signée depuis (elle est donc BENUTZT et ne doit pas être touchée).
const AUTO = "Wochenplan";   // AUTO_AUTOREN (lnZeitraum.js:278) : c est ce nom qui fait « nee du Wochenplan »
const DOKS = () => ([
  { id: "auto-1", vorlage: "LN vorbereitet", erstelltVon: AUTO, zustand: "entwurf", felder: {} },
  { id: "auto-2", vorlage: "Checkliste", erstelltVon: AUTO, zustand: "entwurf", unterschriften: [{ wer: "Probe" }], felder: {} },
  { id: "hand-1", vorlage: "LN", erstelltVon: "Verwaltung", zustand: "entwurf", felder: {} },   // ecrite a la main : jamais du menage
]);

beforeEach(() => {
  H.vals = []; H.i = 0; spy.an = false;
  spy.liste = vi.fn(() => DOKS());
  spy.archivieren = vi.fn(async () => ({ ok: true }));
  spy.frage = vi.fn(async () => ({ ok: true }));
  spy.toast = vi.fn(); spy.invalid = vi.fn();
  menageSchalterSetzen(null); menagePanelSetzen(null);
});

describe("T44 · P74 · le ménage a enfin un appelant, et il reste éteint", () => {
  it("① AUS : invisible pour TOUS les profils, et l'hôte ne monte rien", () => {
    for (const d of ["master", "chefin", "lnb", "verwaltung", "einsatzleiter", "teamleiter", "mitarbeiter", null]) {
      expect(menageSichtbar(d), `AUS, profil ${d}`).toBe(false);
    }
    //  L'hôte : le montage existe, et il est gardé par `menageSichtbar(drole)`.
    expect(HOST).toContain("menageSichtbar(drole, (data.stammdaten && data.stammdaten.schreibrechte) || null) && <LnMenagePanel");
    expect(HOST).toContain('import LnMenagePanel from "./LnMenagePanel.jsx"');
  });

  it("② AN : SEULS les profils qui ont déjà le droit d'écriture « ln » voient l'outil", () => {
    spy.an = true;
    //  La décision M6 (4f5o) nomme Verwaltung ; la mesure dit qu'elle n'a pas ce
    //  droit. Aucun droit n'est créé pour autant : elle ne voit donc PAS l'outil,
    //  et ce banc le fige — le jour où le catalogue la lui donne, il bascule seul.
    expect(SCHREIB_BEREICHE.ln.standard).toEqual(["master", "chefin", "lnb"]);
    expect(menageSichtbar("verwaltung"), "Verwaltung n'a pas le droit d'écriture ln : absent").toBe(false);
    expect(menageSichtbar("master"), "master l'a : présent").toBe(true);
    for (const d of ["einsatzleiter", "teamleiter", "mitarbeiter", "", null]) {
      expect(menageSichtbar(d), `AN, profil ${d}`).toBe(false);
    }
    //  La surcharge des Stammdaten est la porte prévue : elle suffit, sans droit neuf.
    expect(menageSichtbar("verwaltung", { ln: ["master", "verwaltung"] }), "surcharge Stammdaten : présent").toBe(true);
  });

  it("③ AN : fermé, la liste n'est même pas lue ; ouvert, il compte les pièces inutilisées — et n'archive rien", async () => {
    spy.an = true;
    let t = panel();
    expect(spy.liste, "panneau fermé : aucune lecture").not.toHaveBeenCalled();
    anker(t, "ln.menage-oeffnen").props.onClick(); await ruhe();
    t = panel();
    expect(anker(t, "ln.menage-zahl"), "le compte est affiché").toBeTruthy();
    expect(tief(anker(t, "ln.menage-zahl"))).toContain("1");   // auto-1 seule : auto-2 est signée
    expect(spy.archivieren, "rien n'est archivé sans un clic").not.toHaveBeenCalled();
  });

  it("④ AN + confirmation : archivieren est appelée, avec le motif, pour la SEULE pièce encore inutilisée", async () => {
    spy.an = true;
    panel(); anker(panel(), "ln.menage-oeffnen").props.onClick(); await ruhe();
    await anker(panel(), "ln.menage-archivieren").props.onClick(); await ruhe();
    expect(spy.frage, "la confirmation est demandée").toHaveBeenCalledTimes(1);
    expect(spy.frage.mock.calls[0][0].gefahr, "le geste est marqué comme grave").toBe(true);
    expect(spy.archivieren, "une seule pièce, la jamais utilisée").toHaveBeenCalledTimes(1);
    expect(spy.archivieren.mock.calls[0][0]).toBe("auto-1");
    expect(spy.archivieren.mock.calls[0][1].grund, "le motif est obligatoire").toBe(MENAGE_GRUND);
    expect(spy.archivieren.mock.calls[0][1].von).toBe("LN-Management");
    expect(spy.invalid, "la liste est relue après coup").toHaveBeenCalled();
  });

  it("⑤ confirmation refusée : rien ne part ; et clé éteinte, même confirmée, le fabricant refuse", async () => {
    spy.an = true; spy.frage = vi.fn(async () => ({ ok: false }));
    panel(); anker(panel(), "ln.menage-oeffnen").props.onClick(); await ruhe();
    await anker(panel(), "ln.menage-archivieren").props.onClick(); await ruhe();
    expect(spy.archivieren, "sans confirmation, rien").not.toHaveBeenCalled();

    const { menageArchivieren } = await import("../../../lib/dokument/menage.js");
    spy.an = false;
    const r = await menageArchivieren({ ablage: { archivieren: spy.archivieren }, dokumente: DOKS(), ids: ["auto-1"], bestaetigt: true });
    expect(r.refus.code, "serrure n°1 : la clé").toBe("schalter_aus");
    expect(r.archiviert).toHaveLength(0);
    expect(spy.archivieren).not.toHaveBeenCalled();
  });

  //  T44 (verdict CTRL 21nn, M6 7y87 point 3) — DEUX CLÉS, parce que
  //  `ln:menage` vaut DÉJÀ « an » en prod : elle a été posée le 11.11 pour le
  //  fabricant, quand aucun écran ne l'appelait. S'y fier seule aurait fait
  //  apparaître le panneau au premier déploiement.
  it("⑥ ln:menage seule ne suffit PAS : sans ln:menage_panel, rien n'apparaît", () => {
    expect(MENAGE_PANEL).toBe("ln:menage_panel");
    menageSchalterSetzen(true); menagePanelSetzen(false);
    expect(menageSichtbar("master"), "le fabricant allumé, l'écran éteint : rien").toBe(false);
    menageSchalterSetzen(false); menagePanelSetzen(true);
    expect(menageSichtbar("master"), "l'écran allumé, le fabricant éteint : rien").toBe(false);
    menageSchalterSetzen(true); menagePanelSetzen(true);
    expect(menageSichtbar("master"), "les deux allumées, et le droit : présent").toBe(true);
    expect(menageSichtbar("verwaltung"), "les deux allumées, mais pas le droit : rien").toBe(false);
    menageSchalterSetzen(null); menagePanelSetzen(null);
  });
});
