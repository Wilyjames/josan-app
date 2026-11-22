// ============================================================
//  M8 · E2 22.11 — repris tel quel de a/wagon-4-1-1111 (mod-rechte-1111/spiel.js) : le jouet des bancs de ce dossier (pas un banc).
//
//  Muster k4-rechte-schirm-m2-auswahl-je-profil : die React-Hooks als
//  Zustandstabelle, JosanWahl als schlichtes <select>, kein DOM. Ein Klick ist
//  der Aufruf des Handlers, den der Schirm gerendert hat ; danach wird neu
//  gerendert und gelesen, was der Mensch sähe.
//  Der Server ist eine Liste im Speicher : role_permissions (Standards des
//  Codes), rechte_katalog, und `rechte_setzen`, dessen Antwort die Bank selbst
//  freigibt (so lässt sich « noch unterwegs » spielen). Erfundene Welt.
// ============================================================
export const krochen = { zustaende: [], effekte: [], i: 0, k: 0 };
export function reactSpiel(vrai) {
  return {
    ...vrai,
    useState: (anfang) => {
      const i = krochen.i++;
      if (!(i in krochen.zustaende)) krochen.zustaende[i] = typeof anfang === "function" ? anfang() : anfang;
      return [krochen.zustaende[i], (v) => { krochen.zustaende[i] = typeof v === "function" ? v(krochen.zustaende[i]) : v; }];
    },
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
}
export async function josanWahlSpiel() {
  const { createElement } = await import("react");
  return { default: ({ children, ...p }) => createElement("select", p, children) };
}
export function neuesSpiel() { krochen.zustaende = []; krochen.effekte = []; }

const istElement = (x) => !!x && typeof x === "object" && "type" in x && "props" in x;
function baum(el, aus) {
  if (Array.isArray(el)) { for (const k of el) baum(k, aus); return; }
  if (!istElement(el)) return;
  if (typeof el.type === "function") { baum(el.type(el.props || {}), aus); return; }
  aus.push(el);
  if (el.props && el.props.children !== undefined) baum(el.props.children, aus);
}
/** Rendert den Schirm einmal und gibt alle Elemente flach zurück. */
export function rendern(Schirm, props) {
  krochen.i = 0; krochen.k = 0;
  const aus = [];
  baum(Schirm(props), aus);
  return aus;
}
export const anker = (k, a) => k.find((x) => x.props && x.props["data-anker"] === a);
export const text = (el) => {
  if (el == null || el === false || el === true) return "";
  if (typeof el === "string" || typeof el === "number") return String(el);
  if (Array.isArray(el)) return el.map(text).join("");
  return istElement(el) ? text(el.props.children) : "";
};
export const kurz = () => new Promise((r) => setTimeout(r, 0));

/** Der Server im Speicher. `zeilen` : role_permissions ; `rufe` : jeder Aufruf von rechte_setzen,
 *  mit `antworten(fehler?)`, das ihn freigibt (und die Zeilen wie der Server ändert). */
export function serverSpiel(zeilenAnfang, katalog) {
  const s = { zeilen: zeilenAnfang.slice(), rufe: [], sofort: false };
  const kette = (tab) => {
    let ab = 0, bis = 1e9;
    const k = { select: () => k, order: () => k, range: (a, b) => { ab = a; bis = b; return k; },
      then: (f, g) => Promise.resolve({ data: (tab === "role_permissions" ? s.zeilen : katalog).slice(ab, bis + 1), error: null }).then(f, g) };
    return k;
  };
  s.supabase = {
    from: kette,
    rpc: (name, arg) => {
      if (name !== "rechte_setzen") return Promise.resolve({ data: null, error: null });
      return new Promise((fertig) => {
        const ruf = { aenderungen: arg.p_aenderungen, offen: true, antworten: (fehler) => {
          ruf.offen = false;
          if (fehler) { fertig({ data: null, error: { message: fehler } }); return; }
          for (const a of arg.p_aenderungen) {
            s.zeilen = s.zeilen.filter((z) => !(z.rolle === a.rolle && z.permission === a.recht));
            if (a.an) s.zeilen.push({ rolle: a.rolle, permission: a.recht });
          }
          fertig({ data: { geaendert: arg.p_aenderungen.length }, error: null });
        } };
        s.rufe.push(ruf);
        if (s.sofort) ruf.antworten();
      });
    },
  };
  return s;
}
