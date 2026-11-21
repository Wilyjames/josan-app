// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · n°229a (M6 ojns, F3) — BANC SEUL sur la course de ErsatzKetteHost.jsx l. 205.
//  Soupçon (Projektierung) : à l'ouverture, l'hôte lit la chaîne (`kettenRepository.holen`) ; si un geste répond AVANT
//  cette lecture, `nachGeste` (l. 205) pose la chaîne rendue par la porte — puis la lecture partie plus tôt répond et
//  repose son état ANTÉRIEUR par-dessus (le drapeau `lebt` ne tombe qu'au changement de contexte).
//  Même gabarit que rev-ketten-1111-host : hooks remplacés par un registre, VRAIS gestionnaires, vraie porte (démo).
//  Le banc : chaîne existante ; hôte remonté, sa lecture `holen` retenue ; geste « Als Ersatz wählen » ; PUIS la lecture
//  retenue répond avec une copie antérieure marquée. Constat : ROUGE sur 726322 (la copie antérieure écrase la chaîne du geste).
//  Lot sous la clé AUS ketten:spaete_lesung_verworfen_1121 : « an » → l'écran garde la chaîne du geste ; AUS → aujourd'hui.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const H = { st: [], i: 0, eff: [], ei: 0, faellig: [], schmutzig: false, cb: [], ci: 0 };
vi.mock("react", async (orig) => {
  const R = await orig();
  const useState = (init) => {
    const k = H.i++;
    if (!(k in H.st)) H.st[k] = typeof init === "function" ? init() : init;
    return [H.st[k], (v) => {
      const neu = typeof v === "function" ? v(H.st[k]) : v;
      if (!Object.is(neu, H.st[k])) { H.st[k] = neu; H.schmutzig = true; }
    }];
  };
  const useEffect = (fn, deps) => {
    const k = H.ei++;
    const alt = H.eff[k];
    const gleich = alt && deps && alt.deps && deps.length === alt.deps.length && deps.every((d, j) => Object.is(d, alt.deps[j]));
    if (!gleich) H.faellig.push({ k, fn, deps });
  };
  // comme React : la MÊME fonction tant que ses dépendances ne changent pas (sinon l'effet qui la cite se relancerait
  //  à chaque rendu et son nettoyage masquerait la course — artefact du gabarit, pas de l'app)
  const useCallback = (fn, deps) => {
    const k = H.ci++; const alt = H.cb[k];
    if (alt && deps && alt.deps && deps.length === alt.deps.length && deps.every((d, j) => Object.is(d, alt.deps[j]))) return alt.fn;
    H.cb[k] = { fn, deps }; return fn;
  };
  const useMemo = (fn) => fn();
  return { ...R, useState, useEffect, useCallback, useMemo, default: { ...R.default, useState, useEffect, useCallback, useMemo } };
});

const { default: ErsatzKetteHost } = await import("../components/ErsatzKetteHost.jsx");
const { default: ErsatzVorbereiten } = await import("../components/ErsatzVorbereiten.jsx");
const { kettenRepository: K } = await import("../../../lib/ketten/repository.js");
const { MEM, setDemo, sSet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { _resetDemo } = await import("../../notifications/repository.js");
const { planungRepository } = await import("../../../data/repositories/planung.js");
const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
const { SPAETE_LESUNG_VERWORFEN } = await import("../spaeteLesung.js");
const schalter = (wert) => _readFromFuerBank(wert == null ? {} : { [SPAETE_LESUNG_VERWORFEN]: wert });

const TAG = "KW40-26";
const VON = "Gerda Muster";
const DROLE = "einsatzleiter";
const welt = () => ({ tag: TAG, monday: "2026-09-28",
  blocks: [{ titles: ["", "", "", "", "Musterstadt", "", ""],
    days: [{}, {}, {}, {}, { sid: "sid-muster-1", uhrzeit: "22:00-06:00" }, {}, {}],
    pers: [{ perDay: [{}, {}, {}, {}, { gemeldet: "Karim Muster", maId: "ma-karim", funktion: "150 SA" }, {}, {}] }] }] });

function rendre(props) {
  let t, n = 0;
  do { H.schmutzig = false; H.i = 0; H.ei = 0; H.ci = 0; H.faellig = []; t = ErsatzKetteHost(props); } while (H.schmutzig && ++n < 10);
  for (const e of H.faellig) { const alt = H.eff[e.k]; if (alt && typeof alt.ab === "function") alt.ab(); H.eff[e.k] = { deps: e.deps, ab: e.fn() }; }
  return t;
}
const kinder = (n) => (n && n.props ? [].concat(n.props.children ?? []) : []);
function trouve(n, vrai) {
  if (!n || typeof n !== "object") return null;
  if (Array.isArray(n)) { for (const x of n) { const t = trouve(x, vrai); if (t) return t; } return null; }
  if (vrai(n)) return n;
  return trouve(kinder(n), vrai);
}
const schirm = (t) => trouve(t, (n) => n.type === ErsatzVorbereiten).props;
const ruhe = async () => { for (let i = 0; i < 25; i++) await new Promise((r) => setTimeout(r, 0)); };

let woche;
const props = () => ({ kontext: { weekTag: TAG, block: 0, tag: 4, pi: 0, abwesender: "Karim Muster",
  baustelle: "Musterstadt", datum: "2026-10-02", funktion: "150 SA" }, woche,
  befund: { kandidaten: ["Adel Muster", "Bodo Muster"], gesperrt: null, nachgereiht: null },
  drole: DROLE, von: VON, darfEingeplant: DARF, toast: TOAST, onWoche: ON_WOCHE });
// fonctions STABLES d'un rendu à l'autre, comme chez l'hôte réel (sinon `sag` → `dossierLesen` changent et l'effet
//  d'ouverture se relance à chaque rendu : son nettoyage masquerait la course — artefact du gabarit)
const DARF = () => true; const TOAST = () => {}; const ON_WOCHE = (w) => { woche = w; };

beforeEach(async () => {
  H.st = []; H.eff = []; H.cb = [];
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  await planungRepository.writeWeek(TAG, welt());
  woche = await planungRepository.readWeek(TAG);
  await sSet("state:antraege", [{ id: "antrag-muster-1", typ: "Urlaub", name: "Karim Muster", von: "2026-10-02", bis: "2026-10-02", status: "genehmigt" }]);
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "ma-karim", name: "Karim Muster" }, { id: "ma-adel", name: "Adel Muster" }, { id: "ma-bodo", name: "Bodo Muster" }] });
  setVerlaufAkteur({ name: VON, drole: DROLE });
});
afterEach(() => { schalter(null); vi.restoreAllMocks(); setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

async function course() {
    // 1. une chaîne existe (premier geste, hôte monté normalement)
    rendre(props()); await ruhe();
    expect(await schirm(rendre(props())).onErsatzWaehlen("Adel Muster")).toBe(true); await ruhe();
    const erste = schirm(rendre(props())).kette;
    expect(erste && erste.id, "prémisse : la chaîne existe").toBeTruthy();
    // 2. l'hôte se remonte (nouvelle fenêtre) ; sa lecture `holen` est RETENUE
    H.st = []; H.eff = []; H.cb = [];
    const echt = K.holen.bind(K); let loslassen; const gehalten = new Promise((r) => { loslassen = r; });
    let alt = null;
    vi.spyOn(K, "holen").mockImplementationOnce(async (id) => { alt = await echt(id); await gehalten; return { ...alt, m8_antérieur: true }; });
    rendre(props()); await ruhe();
    // 3. un geste répond pendant que la lecture est retenue (vorbereiten → nachGeste l. 205 pose la chaîne de la porte)
    const s = schirm(rendre(props()));
    const ok = await s.onErsatzWaehlen("Adel Muster"); await ruhe();
    const nachGeste = schirm(rendre(props())).kette;
    expect(nachGeste && nachGeste.id, `le geste a rendu une chaîne (retour ${ok})`).toBeTruthy();
    expect(nachGeste.m8_antérieur, "avant la réponse tardive : chaîne du geste").toBeUndefined();
    // 4. la lecture partie AVANT répond APRÈS, avec l'état antérieur
    loslassen(); await ruhe();
    const danach = schirm(rendre(props())).kette;
    expect(alt, "la lecture retenue a bien lu").toBeTruthy();
    return { danach, nachGeste };
}

describe("n°229a · ErsatzKetteHost : une lecture partie avant un geste ne repose pas son état antérieur", () => {
  it("clé « an » : la réponse tardive de la lecture est écartée, l'écran garde la chaîne du geste", async () => {
    schalter("an");
    const { danach } = await course();
    expect(danach && danach.m8_antérieur, "la réponse tardive de la lecture a écrasé la chaîne rendue par le geste").toBeUndefined();
  });
  it("clé AUS (défaut) : aujourd'hui, octet pour octet — la réponse tardive repose l'état antérieur (le défaut constaté)", async () => {
    schalter(null);
    const { danach } = await course();
    expect(danach && danach.m8_antérieur, "AUS = comportement d'aujourd'hui").toBe(true);
  });
});
