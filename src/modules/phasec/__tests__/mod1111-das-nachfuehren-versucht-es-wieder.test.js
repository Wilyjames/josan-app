// ============================================================
//  MOD-PHASEC 2 · 11.11.2026 — UN SUIVI RATÉ SE RÉESSAIE.
//
//  Wortlaut 452 : tant que la Checkliste est ouverte, sa préparation suit le
//  plan — la porte relie une version neuve quand le plan est plus récent.
//  La marque `checklisteNachgefuehrt` empêche qu'un rendu de plus relance le
//  même geste ; elle est posée AVANT l'appel.
//
//  LE FAIT. Elle n'était jamais rendue. Un appel qui échouait — réseau coupé
//  sur le chantier, porte qui refuse — gelait donc le suivi de CE contenu
//  pour toute la vie du panneau : la Checkliste à l'écran restait celle
//  d'avant le changement du plan, sans un mot. C'est BUGS-947 S184-6, corrigé
//  le 16.10 dans l'écran voisin (KontrolleVorbereiten) et pas ici.
//
//  Et la leçon de L02/L13 vaut ici aussi : on ne rend QUE sa propre marque.
//
//  COMMENT CE BANC JOUE L'EFFET. `renderToStaticMarkup` n'exécute aucun
//  `useEffect` et rend un `useRef` neuf à chaque rendu. Ce banc double donc
//  ces deux crochets : l'effet de l'hôte est recueilli puis joué à la main,
//  et les refs survivent d'un rendu à l'autre, comme dans le navigateur.
//
//  DONNÉES INVENTÉES : « Beispielstrecke Ost », 2099.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock } from "../../../lib/woche.js";
import { DOKUMENTE_QK } from "../../../lib/dokument/ablage.js";
import { CHECKLISTE_VORLAGE } from "../../../lib/checkliste.js";
import { PHASEC_SCHIRME } from "../../../lib/phasec.js";

const Q = vi.hoisted(() => ({
  antworten: new Map(), effekte: [], refs: [], refNr: 0,
  nachfuehren: null, variante: "eins", toasts: [],
}));

vi.mock("react", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    useEffect: (fn, deps) => { Q.effekte.push(fn); return echt.useEffect(fn, deps); },
    useRef: (anfang) => { const i = Q.refNr++; return Q.refs[i] || (Q.refs[i] = { current: anfang }); },
  };
});
vi.mock("@tanstack/react-query", async (orig) => ({
  ...(await orig()),
  useQuery: ({ queryKey }) => ({ data: Q.antworten.get(JSON.stringify(queryKey)), isError: false }),
  useQueryClient: () => ({ invalidateQueries: () => {} }),
}));
vi.mock("../../projekte/components/Checkliste.jsx", () => ({ default: () => null }));
vi.mock("../../material/hooks.js", () => ({
  useMaterial: () => ({ laedt: false, nichtErhalten: false, bewegungen: [], verbrauch: [], inventar: [] }),
}));
vi.mock("../../../lib/dokument/ablage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, dokumentAblage: { ...echt.dokumentAblage, nachfuehren: (...a) => Q.nachfuehren(...a) } };
});
// La décision « le plan est plus récent » est mesurée ailleurs (wortlaut-452) :
// ici elle dit toujours « nachziehen », avec un contenu que le banc choisit.
vi.mock("../../../lib/dokument/nachfuehrung.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    nachfuehrEntscheid: () => ({
      art: echt.NACHFUEHRUNG.NACHZIEHEN, von: "Beispiel Planerin", ohneDatum: false,
      inhalt: { vorlage: "baustellen-checkliste", felder: { bemerkung: { wert: Q.variante, schicht: "plan" } }, tabellen: {}, zuErgaenzen: [] },
    }),
    vorbereitungInhalt: (inhalt) => JSON.stringify(inhalt.felder),
  };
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
  b.pers[0].perDay[1] = { gemeldet: "Anna Beispiel", funktion: "150 SA" };
  return [{ tag: TAG, monday: new Date(2099, 0, 5).toISOString(), blocks: [b] }];
}
const WEEKS = wochen();
const KETTE = [{ id: "ckl-1", wurzel: "ckl-1", version: 1, vorlage: CHECKLISTE_VORLAGE, zustand: "entwurf",
  akte: null, baustelle: KEY, anr: ANR, zeitraum: null, felder: {}, tabellen: {} }];

/** Un rendu du panneau CHECKLISTE, puis SON effet de suivi, joué comme le navigateur le joue. */
async function rendu() {
  const { default: PhaseCSchirme } = await import("../PhaseCSchirme.jsx");
  Q.effekte.length = 0; Q.refNr = 0;
  renderToStaticMarkup(createElement(PhaseCSchirme, {
    ziel: { schirm: PHASEC_SCHIRME.CHECKLISTE, baustelleKey: KEY, dokumentId: null, tag: null },
    data: { weeks: WEEKS, stammdaten: {} }, drole: "chefin", akteur: "Beispiel Chefin",
    schreibRechte: null, toast: (t) => Q.toasts.push(t),
  }));
  const suivi = Q.effekte.filter((fn) => /checklisteNachfuehrBereit/.test(String(fn)));
  expect(suivi, "l'effet de suivi de l'hôte est monté").toHaveLength(1);
  suivi[0]();
  await new Promise((r) => setTimeout(r, 0));   // la promesse de la porte se règle
}

beforeEach(() => {
  Q.antworten.clear(); Q.refs.length = 0; Q.toasts.length = 0; Q.variante = "eins";
  Q.antworten.set(JSON.stringify(DOKUMENTE_QK), KETTE);
  Q.antworten.set(JSON.stringify(["akten", "raw"]), { eintraege: [] });
  Q.antworten.set(JSON.stringify(["akten", "zaehler"]), null);
  Q.antworten.set(JSON.stringify(["projekte"]), []);
});

describe("MOD-PHASEC 2 · le suivi automatique de la Checkliste", () => {
  it("témoin : un suivi RÉUSSI ne repart pas au rendu suivant (une fois par contenu)", async () => {
    Q.nachfuehren = vi.fn(async () => ({ art: "neue_version", dokument: { version: 2 } }));
    await rendu();
    await rendu();
    expect(Q.nachfuehren).toHaveBeenCalledTimes(1);
    expect(Q.nachfuehren.mock.calls[0][0].von, "au nom de qui a changé le plan").toBe("Beispiel Planerin");
    expect(Q.toasts.some((t) => /nachgeführt/.test(t))).toBe(true);
  });

  it("le réseau tombe pendant le suivi : le rendu suivant RÉESSAIE, et la version se relie", async () => {
    let reseau = false;
    Q.nachfuehren = vi.fn(async () => {
      if (!reseau) throw new Error("Failed to fetch");
      return { art: "neue_version", dokument: { version: 2 } };
    });
    await rendu();
    expect(Q.nachfuehren).toHaveBeenCalledTimes(1);
    reseau = true;
    await rendu();
    expect(Q.nachfuehren, "avant : gelé pour toute la vie du panneau").toHaveBeenCalledTimes(2);
    expect(Q.toasts.some((t) => /nachgeführt/.test(t)), "et l'utilisateur lit que la Checkliste a suivi").toBe(true);
  });

  it("la porte refuse : rien n'est écrit, la marque est rendue, le rendu suivant redemande", async () => {
    Q.nachfuehren = vi.fn(async () => ({ refus: { code: "keine_berechtigung", text: "Keine Berechtigung" } }));
    await rendu();
    await rendu();
    expect(Q.nachfuehren).toHaveBeenCalledTimes(2);
  });

  it("on ne rend QUE sa marque : l'échec de l'appel A ne relance pas l'appel B, encore en vol", async () => {
    const vols = [];
    Q.nachfuehren = vi.fn(() => new Promise((ja, nein) => { vols.push({ ja, nein }); }));
    await rendu();                       // A part sur le contenu « eins »
    Q.variante = "zwei";
    await rendu();                       // le plan a bougé : B part sur « zwei »
    expect(Q.nachfuehren).toHaveBeenCalledTimes(2);
    vols[0].nein(new Error("Failed to fetch"));   // A échoue — la marque est celle de B
    await new Promise((r) => setTimeout(r, 0));
    await rendu();
    expect(Q.nachfuehren, "B est en vol : il ne part pas une seconde fois").toHaveBeenCalledTimes(2);
    vols[1].ja({ art: "neue_version", dokument: { version: 2 } });
  });
});
