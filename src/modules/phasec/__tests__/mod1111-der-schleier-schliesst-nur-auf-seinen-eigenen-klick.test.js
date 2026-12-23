// ============================================================
//  MOD-PHASEC 3 · 11.11.2026 — LE VOILE NE FERME QUE SUR SON PROPRE CLIC.
//
//  LA CAUSE est prouvée à l'écran ailleurs (ABW-FUHRPARK-02, puis la famille
//  des cinq fonds du Datencenter, corrigée à la demande de Proprietaire) : un
//  `click` n'est pas dispatché sur la cible du `mousedown` mais sur le PLUS
//  PROCHE ANCÊTRE COMMUN du `mousedown` et du `mouseup`. Qui sélectionne un
//  texte dans un champ du panneau (Bemerkung de la Kontrolle, Zeitraum de la
//  Checkliste, motif d'une Rückgabe) et relâche la souris sur le fond produit
//  donc un `click` dont la cible EST le voile — et l'idiome
//  `ev.target === ev.currentTarget` est alors vrai : le panneau se fermait
//  sous la main, avec sa saisie.
//
//  Le voile de la phase C était resté hors de cette famille. Il porte
//  maintenant le motif de la maison : le fond ne ferme que si le geste a
//  COMMENCÉ et FINI sur lui.
//
//  Les crochets de React sont doublés (la façon du banc de la famille,
//  `datencenter/__tests__/sim5-abw-fuhrpark-02-familie-…`) : le composant est
//  APPELÉ, et ses gestionnaires réels reçoivent la séquence du DOM.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const K = vi.hoisted(() => ({ zustaende: [], refs: [], i: 0, j: 0, antworten: new Map() }));
vi.mock("react", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    useSyncExternalStore: (_, lesen) => lesen(),   // 23.12 : la porte des automates (lib/automatikTor.js)
    useState: (anfang) => {
      const i = K.i++;
      if (!(i in K.zustaende)) K.zustaende[i] = typeof anfang === "function" ? anfang() : anfang;
      return [K.zustaende[i], (v) => { K.zustaende[i] = typeof v === "function" ? v(K.zustaende[i]) : v; }];
    },
    useRef: (anfang) => { const j = K.j++; if (!(j in K.refs)) K.refs[j] = { current: anfang }; return K.refs[j]; },
    useEffect: () => {},
    useMemo: (f) => f(),
  };
});
vi.mock("@tanstack/react-query", async (orig) => ({
  ...(await orig()),
  useQuery: ({ queryKey }) => ({ data: K.antworten.get(JSON.stringify(queryKey)), isError: false }),
  useQueryClient: () => ({ invalidateQueries: () => {} }),
}));
vi.mock("../../material/hooks.js", () => ({
  useMaterial: () => ({ laedt: false, nichtErhalten: false, bewegungen: [], verbrauch: [], inventar: [] }),
}));
vi.mock("../../../lib/dokument/useVersionenArchiv.js", () => ({ useVolleVersionsKette: (k) => k }));
vi.mock("../../projekte/components/AkteAnsicht.jsx", () => ({ default: () => null }));
vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

const { default: PhaseCSchirme } = await import("../PhaseCSchirme.jsx");
const { phaseCHostSetzen, phaseCOeffnen, phaseCStand, phaseCZuruecksetzen, PHASEC_SCHIRME } = await import("../../../lib/phasec.js");
const { DOKUMENTE_QK } = await import("../../../lib/dokument/ablage.js");

/** Le voile et son panneau, tels que l'hôte les rend pour ce descripteur. */
function voile(descr) {
  phaseCZuruecksetzen();
  const empfangen = [];
  phaseCHostSetzen((z) => empfangen.push(z));
  expect(phaseCOeffnen(descr)).toBeNull();
  K.i = 0; K.j = 0;
  const el = PhaseCSchirme({ ziel: phaseCStand(), data: { weeks: [], stammdaten: {} }, drole: "chefin", akteur: "Beispiel Chefin", toast: () => {} });
  expect(el.props.className).toBe("phc-voile");
  const panneau = Array.isArray(el.props.children) ? el.props.children[0] : el.props.children;
  expect(panneau.props.className).toBe("phc-panel");
  /** `typ` part de `ziel` et bulle jusqu'au voile, comme dans le DOM. */
  const senden = (typ, ziel) => {
    const h = el.props[{ mousedown: "onMouseDown", mouseup: "onMouseUp", click: "onClick" }[typ]];
    if (typeof h === "function") h({ type: typ, target: ziel, currentTarget: el });
  };
  /** Un geste entier : le `click` part de l'ancêtre commun des deux bouts. */
  const geste = async (von, bis) => {
    senden("mousedown", von); senden("mouseup", bis);
    senden("click", von === bis ? von : el);
    await new Promise((r) => setTimeout(r, 0));
  };
  return { el, panneau, geste, zu: () => empfangen[empfangen.length - 1] === null };
}

beforeEach(() => {
  K.zustaende.length = 0; K.refs.length = 0; K.antworten.clear();
  K.antworten.set(JSON.stringify(DOKUMENTE_QK), []);
});

const FAELLE = [
  ["le panneau plein (Akte)", { schirm: PHASEC_SCHIRME.AKTE, baustelleKey: "2099-KW01|0" }],
  ["l'état vide (document disparu)", { schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId: "gibt-es-nicht" }],
];

describe.each(FAELLE)("MOD-PHASEC 3 · le voile de la phase C — %s", (_nom, descr) => {
  it("un glissé qui part du panneau et finit sur le fond NE FERME PAS", async () => {
    const v = voile(descr);
    await v.geste(v.panneau, v.el);
    expect(v.zu(), "avant : le panneau se fermait, avec la saisie en cours").toBe(false);
  });

  it("un glissé qui part du fond et finit dans le panneau ne ferme pas non plus", async () => {
    const v = voile(descr);
    await v.geste(v.el, v.panneau);
    expect(v.zu()).toBe(false);
  });

  it("un clic dans le panneau ne ferme pas", async () => {
    const v = voile(descr);
    await v.geste(v.panneau, v.panneau);
    expect(v.zu()).toBe(false);
  });

  it("un vrai clic sur le fond ferme toujours — et encore après un glissé raté", async () => {
    const v = voile(descr);
    await v.geste(v.panneau, v.el);
    expect(v.zu()).toBe(false);
    await v.geste(v.el, v.el);
    expect(v.zu(), "le fond reste une porte de sortie").toBe(true);
  });
});
