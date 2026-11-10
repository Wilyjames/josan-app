// ============================================================
//  MOD-DATENCENTER 1111 — l'établi des bancs d'écran de ce dossier.
//
//  Les écrans du Datencenter sont APPELÉS comme des fonctions (la façon du
//  banc `sim5-abw-fuhrpark-02-familie-…` du module) : les crochets de React
//  sont doublés, l'arbre rendu est parcouru, et les gestionnaires RÉELS
//  reçoivent le clic. Aucune dépendance ajoutée. Ce fichier n'importe pas
//  React : il est chargé depuis la fabrique `vi.mock("react")`.
// ============================================================
export const krochen = { zustaende: [], refs: [], i: 0, j: 0 };

export function krochenNeu() { krochen.zustaende = []; krochen.refs = []; krochen.i = 0; krochen.j = 0; }

/** Le double de React : un état par position, gardé d'un rendu au suivant. */
export function reactDoppel(vrai) {
  return {
    ...vrai,
    useState: (anfang) => {
      const i = krochen.i++;
      if (!(i in krochen.zustaende)) krochen.zustaende[i] = typeof anfang === "function" ? anfang() : anfang;
      return [krochen.zustaende[i], (v) => { krochen.zustaende[i] = typeof v === "function" ? v(krochen.zustaende[i]) : v; }];
    },
    useRef: (anfang) => {
      const j = krochen.j++;
      if (!(j in krochen.refs)) krochen.refs[j] = { current: anfang };
      return krochen.refs[j];
    },
    useEffect: () => {},
    useMemo: (f) => f(),
    useCallback: (f) => f,
  };
}

const istElement = (x) => !!x && typeof x === "object" && "type" in x && "props" in x;

function baum(el, aus) {
  if (Array.isArray(el)) { for (const k of el) baum(k, aus); return; }
  if (!istElement(el)) return;
  if (typeof el.type === "function") {
    aus.push({ el, tag: "#bauteil" });
    let innen;
    try { innen = el.type(el.props || {}); } catch { return; }
    baum(innen, aus);
    return;
  }
  aus.push({ el, tag: String(el.type) });
  const kinder = el.props && el.props.children;
  if (kinder !== undefined) baum(kinder, aus);
}

/** Rend `Bauteil(props)` et rend la liste plate de ses nœuds. */
export function rendern(Bauteil, props) {
  krochen.i = 0; krochen.j = 0;
  const aus = [];
  baum(Bauteil(props), aus);
  return aus;
}

/** Tout le texte d'un nœud (chaînes et nombres de ses descendants). */
export function textVon(el) {
  if (el == null || typeof el === "boolean") return "";
  if (typeof el === "string" || typeof el === "number") return String(el);
  if (Array.isArray(el)) return el.map(textVon).join("");
  if (!istElement(el)) return "";
  if (typeof el.type === "function") { try { return textVon(el.type(el.props || {})); } catch { return ""; } }
  return textVon(el.props && el.props.children);
}

export const knoepfe = (knoten) => knoten.filter((k) => k.tag === "button");
export const knopfMit = (knoten, wort) => knoepfe(knoten).find((k) => textVon(k.el).includes(wort)) || null;
export const mitAnker = (knoten, anker) => knoten.filter((k) => k.el.props && k.el.props["data-anker"] === anker);
export const mitKlasse = (knoten, klasse) =>
  knoten.filter((k) => String((k.el.props && k.el.props.className) || "").split(/\s+/).includes(klasse));

/** Le double de `useDatencenter` : l'écran est APPELABLE sans magasin ni réseau. */
export function dzDoppel(ueber = {}) {
  return {
    laedt: false, papierkorb: false, imPapierkorb: 0, sichtbar: [], alleSichtbar: [], alle: [],
    sichtbarOhneSuche: [], meine: [], nurMeine: false, nurOffen: false, suche: "",
    kategorie: null, einst: { sortFeld: "datum", sortRichtung: "desc", kategorien: null }, quellen: null, zaehler: {}, statusOverlay: {},
    bilanz: { neu: 0, in_bearbeitung: 0, bearbeitet: 0, archiviert: 0, offen: 0, gesamt: 0 },
    fehlendeQuellen: [], quellenFehler: false, statusFehler: false,
    setKategorie: () => {}, setNurMeine: () => {}, setNurOffen: () => {}, setPapierkorb: () => {},
    setSuche: () => {}, sortSetzen: () => {}, kategorienSetzen: () => {}, dokumentSetzen: async () => true,
    bearbStatusSetzen: async () => true, unterlageAnfordern: async () => true, refresh: () => {},
    ...ueber,
  };
}
