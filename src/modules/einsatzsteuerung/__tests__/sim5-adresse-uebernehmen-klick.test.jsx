// ============================================================
//  SIM5 · 23.10.2026 — LE CLIC « ÜBERNEHMEN » EXERCÉ AU RENDU.
//
//  Trouvaille T3 de la relecture adverse (manifeste Istzeiten, bbac7a48a),
//  pas délégué par la coordination (03 h 34) : le banc de la principale
//  prouvait le repos (④) et le non-frappe (⑥), mais AUCUNE clause ne cliquait
//  « Übernehmen » — le câblage `onUebernehmen → setWerte` restait sans témoin.
//  CE BANC EST TEST SEUL : la source de la principale n'est pas touchée.
//
//  L'idiome est celui de sim5-abw-fuhrpark-02 : les hooks de React sont
//  remplacés par un magasin du banc, le composant est APPELÉ, son arbre
//  d'éléments marche avec ses handlers, et le clic est l'appel du
//  `props.onClick` — exactement ce que le DOM ferait. Ici `useEffect` EXÉCUTE
//  (contrairement au banc fuhrpark qui le tait) : c'est dans l'effet que la
//  recherche part, et c'est elle qui fait naître le bouton.
//
//  SERRURE DU BANC : `fetch` est remplacé par une main qui LÈVE — la
//  recherche est injectée (`adresseSuchen`), et si un chemin détourné
//  touchait le réseau, le banc rougit au lieu de sortir.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const krochen = vi.hoisted(() => ({ zustaende: [], refs: [], effekte: [], i: 0, j: 0, k: 0 }));
vi.mock("react", async (orig) => {
  const vrai = await orig();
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
    //  L'EFFET EXÉCUTE quand ses dépendances changent — la recherche d'adresse
    //  vit là. Le nettoyage de l'effet précédent court AVANT la relance, comme
    //  chez React ; sans changement de dépendances, rien ne bouge.
    useEffect: (f, deps) => {
      const k = krochen.k++;
      const alt = krochen.effekte[k];
      const gleich = alt && deps && alt.deps && deps.length === alt.deps.length && deps.every((d, n) => Object.is(d, alt.deps[n]));
      if (gleich) return;
      if (alt && typeof alt.weg === "function") alt.weg();
      krochen.effekte[k] = { deps, weg: f() };
    },
    useMemo: (f) => f(),
    useCallback: (f) => f,
  };
});

const { default: AdressenErfassen } = await import("../components/AdressenErfassen.jsx");

const istElement = (x) => !!x && typeof x === "object" && "type" in x && "props" in x;
function baum(el, eltern, aus) {
  if (Array.isArray(el)) { for (const k of el) baum(k, eltern, aus); return; }
  if (!istElement(el)) return;
  if (typeof el.type === "function") {
    let innen;
    try { innen = el.type(el.props || {}); } catch { return; }
    baum(innen, eltern, aus);
    return;
  }
  const knoten = { el, eltern, marke: String((el.props && el.props.className) || ""), tag: String(el.type) };
  aus.push(knoten);
  const kinder = el.props && el.props.children;
  if (kinder !== undefined) baum(kinder, knoten, aus);
}

const ADR = { anzeige: "Darmstadt Hauptbahnhof, Am Hauptbahnhof 20, 64293 Darmstadt",
  strasse: "Am Hauptbahnhof", hausnummer: "20", plz: "64293", ort: "Darmstadt", punkt: { lat: 49.87, lon: 8.63 } };
let gesucht;
function rendern() {
  krochen.i = 0; krochen.j = 0; krochen.k = 0;
  const el = AdressenErfassen({
    tt: (s) => s, mitarbeiter: [{ id: "m1", name: "Anna Muster" }], baustellen: [{ bi: 0, titel: "Darmstadt Hbf" }],
    onSpeichern: () => {}, onSchliessen: () => {},
    adresseSuchen: async (text) => { gesucht.push(text); return { adresse: ADR, grund: null }; },
  });
  const knoten = [];
  baum(el, null, knoten);
  return knoten;
}
const eingaben = (k) => k.filter((x) => x.tag === "input" && x.el.props && x.el.props.onChange);
//  LE bouton de la proposition, par son mot — « linkbtn » seul attraperait
//  aussi « Speichern » (mesuré : clause ② rouge sur le mauvais bouton).
const uebernehmenKnopf = (k) => k.find((x) => x.tag === "button"
  && x.marke.includes("linkbtn") && x.el.props.children === "Übernehmen") || null;
const mikrotakte = async () => { await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); };

const echterFetch = globalThis.fetch;
beforeEach(() => {
  krochen.zustaende = []; krochen.refs = []; krochen.effekte = []; gesucht = [];
  globalThis.fetch = () => { throw new Error("serrure du banc : le réseau est interdit ici"); };
});
afterEach(() => { globalThis.fetch = echterFetch; });

describe("le clic « Übernehmen » : la proposition ENTRE dans le champ, et seulement là", () => {
  it("① tapé, quitté, proposé, CLIQUÉ — le champ Baustelle prend l'adresse postale entière", async () => {
    // Taper le lieu (le premier input est celui de la Baustelle « Darmstadt Hbf »).
    let k = rendern();
    eingaben(k)[0].el.props.onChange({ target: { value: "Darmstadt Hbf" } });
    // Quitter le champ : le signal avance, la recherche part (effet), la réponse revient.
    k = rendern();
    eingaben(k)[0].el.props.onBlur();
    rendern(); // ce rendu-ci fait PARTIR l'effet (la recherche) ; sa réponse arrive aux microtâches
    await mikrotakte();
    // La proposition est là, avec SON bouton — et pas encore dans le champ.
    k = rendern();
    expect(gesucht, "une seule question, celle du champ quitté").toEqual(["Darmstadt Hbf"]);
    expect(eingaben(k)[0].el.props.value, "rien n'entre sans clic").toBe("Darmstadt Hbf");
    const knopf = uebernehmenKnopf(k);
    expect(knopf, "le bouton « Übernehmen » sous le champ").toBeTruthy();
    // LE CLIC — exactement le geste de l'écran.
    knopf.el.props.onClick({ stopPropagation: () => {} });
    // Le champ porte maintenant l'adresse postale entière : le câblage
    // `onUebernehmen → setBauWerte` est EXERCÉ (une mutation qui le casse
    // rougit ici, mesuré en local avant la pose de ce banc).
    k = rendern();
    expect(eingaben(k)[0].el.props.value).toBe(ADR.anzeige);
  });

  it("② après le clic, la proposition se tait (le texte EST l'adresse) et le réseau n'a jamais été touché", async () => {
    let k = rendern();
    eingaben(k)[0].el.props.onChange({ target: { value: "Darmstadt Hbf" } });
    k = rendern();
    eingaben(k)[0].el.props.onBlur();
    rendern();
    await mikrotakte();
    k = rendern();
    uebernehmenKnopf(k).el.props.onClick({ stopPropagation: () => {} });
    k = rendern();
    expect(uebernehmenKnopf(k), "plus de bouton : la proposition ne vaut plus pour ce texte").toBeFalsy();
    expect(gesucht.length, "le clic ne relance aucune question").toBe(1);
    // La serrure n'a jamais eu à lever : l'injection a tout servi.
  });
});
