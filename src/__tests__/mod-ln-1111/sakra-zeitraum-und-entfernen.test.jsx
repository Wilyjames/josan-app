// ============================================================
//  MOD-LN 1111 · 1 et 2 — L'ÉCRAN DU SAKRA (SakraLnBereich).
//
//  ① LA PÉRIODE AFFICHÉE EST CELLE QUI PART. La Schicht est le 10.11. Le
//     Sakra pose « von » = 12.11 : `sakraZeitraum` retourne von/bis (règle
//     R3.3, « von nach bis wird gedreht ») et le dépôt part pour 10.11 → 12.11.
//     Mais les deux champs affichaient 12.11 → 12.11 : l'homme croyait ne
//     couvrir que le 12, son Nachweis éteignait le 10 et le 11 aussi.
//  ② UN RETRAIT REFUSÉ SE DIT. `entfernen` JETTE son refus (porte gardée,
//     panne d'écriture) ; l'écran ne l'attrapait pas : la boîte se fermait,
//     rien ne bougeait, pas un mot.
//
//  Hooks remplacés par des doublures, l'écran appelé comme une fonction, les
//  gestes conduits directement (modèle : src/__tests__/k1sig/pad-abbruch).
//  DONNÉES INVENTÉES : « Musterstrecke Nord », « Zora Musterfall ».
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const lauf = { zustand: [], n: 0, gesetzt: [] };
vi.mock("react", async (orig) => {
  const R = await orig();
  return {
    ...R,
    useRef: (v) => ({ current: v }),
    useEffect: () => {},
    useState: (v) => {
      const i = lauf.n++;
      const wert = i in lauf.zustand ? lauf.zustand[i] : (typeof v === "function" ? v() : v);
      return [wert, (x) => lauf.gesetzt.push([i, x])];
    },
  };
});
const sakra = { entfernen: null, einreichen: null, eintraege: [] };
vi.mock("../../modules/ln/hooks.js", () => ({
  useSakraLn: () => ({ laedt: false, eintraege: sakra.eintraege, nichtMoeglich: [],
    bilanz: { offen: 1, angefordert: 1, abgelehnt: 0 },
    einreichen: (...a) => sakra.einreichen(...a), entfernen: (...a) => sakra.entfernen(...a) }),
}));
vi.mock("../../components/dateiAnsicht.js", () => ({ useDateiAnsicht: () => ({ datei: null, oeffnen() {}, schliessen() {} }) }));
vi.mock("../../lib/frage.js", () => ({ frage: async () => ({ ok: true, text: "falsche Datei" }) }));
vi.mock("../../modules/ln/components/SakraKanal.jsx", () => ({ default: () => null }));

const { default: SakraLnBereich } = await import("../../modules/ln/components/SakraLnBereich.jsx");
const { default: DatumFeld } = await import("../../components/DatumFeld.jsx");
const { sakraZeitraum } = await import("../../modules/ln/logic.js");

const TAG = "09.11-15.11.26";
const eintrag = (extra = {}) => ({
  tag: TAG, bi: 0, d: 1, key: `${TAG}|0|1`, baustelle: "Musterstrecke Nord", dd: new Date(2026, 10, 10),
  uhrzeit: "07:00-15:00", funktion: "150 SA", kunde: "Muster GmbH", status: "angefordert",
  rec: null, dateien: [], gedecktVon: null, ...extra,
});

const alle = (el, pruefe, out = []) => {
  if (Array.isArray(el)) { el.forEach((c) => alle(c, pruefe, out)); return out; }
  if (!el || typeof el !== "object") return out;
  if (pruefe(el)) out.push(el);
  if (el.props) alle(el.props.children, pruefe, out);
  return out;
};
const text = (el) => (Array.isArray(el) ? el.map(text).join("") : el == null || el === false ? ""
  : typeof el === "object" ? text(el.props && el.props.children) : String(el));
const zeichne = (zustand = [], toast = () => {}) => {
  lauf.zustand = zustand; lauf.n = 0; lauf.gesetzt = [];
  return SakraLnBereich({ data: { weeks: [] }, name: "Zora Musterfall", me: { id: "ma-1" }, toast });
};
/** Le geste d'un champ, puis l'écran redessiné avec l'état que ce geste pose. */
const tippe = (zr, feld, wert) => {
  const felder = alle(zeichne([null, "", zr]), (x) => x.type === DatumFeld);
  felder[feld === "von" ? 0 : 1].props.onChange({ target: { value: wert } });
  const [, neu] = lauf.gesetzt.find(([i]) => i === 2);
  return typeof neu === "function" ? neu(zr) : neu;
};
const gezeigt = (zr) => alle(zeichne([null, "", zr]), (x) => x.type === DatumFeld).map((f) => f.props.value);

beforeEach(() => { sakra.eintraege = [eintrag()]; sakra.entfernen = null; sakra.einreichen = null; });

describe("① la période affichée est celle qui part", () => {
  it("« von » posé APRÈS le jour de la Schicht : les champs montrent 10.11 → 12.11, comme le dépôt", () => {
    const e = sakra.eintraege[0];
    const zr = tippe({}, "von", "2026-11-12");
    const sendet = sakraZeitraum(e, zr[e.key]);
    expect(sendet).toEqual({ von: "2026-11-10", bis: "2026-11-12" });
    expect(gezeigt(zr), "l'écran montre ce que le dépôt enverra").toEqual([sendet.von, sendet.bis]);
  });

  it("« bis » posé AVANT le jour de la Schicht : 08.11 → 10.11 des deux côtés", () => {
    const e = sakra.eintraege[0];
    const zr = tippe({}, "bis", "2026-11-08");
    const sendet = sakraZeitraum(e, zr[e.key]);
    expect(sendet).toEqual({ von: "2026-11-08", bis: "2026-11-10" });
    expect(gezeigt(zr)).toEqual(["2026-11-08", "2026-11-10"]);
  });

  it("la suite de la saisie part de ce qui est affiché : 10 → 12, puis « bis » = 14 donne 10 → 14", () => {
    const e = sakra.eintraege[0];
    const zr = tippe(tippe({}, "von", "2026-11-12"), "bis", "2026-11-14");
    expect(sakraZeitraum(e, zr[e.key])).toEqual({ von: "2026-11-10", bis: "2026-11-14" });
    expect(gezeigt(zr)).toEqual(["2026-11-10", "2026-11-14"]);
  });

  it("une saisie dans l'ordre ne change pas : von 10, bis 13 ; un champ vidé retombe sur le jour", () => {
    const e = sakra.eintraege[0];
    const zr = tippe({}, "bis", "2026-11-13");
    expect(gezeigt(zr)).toEqual(["2026-11-10", "2026-11-13"]);
    const leer = tippe(zr, "bis", "");
    expect(sakraZeitraum(e, leer[e.key])).toEqual({ von: "2026-11-10", bis: "2026-11-10" });
    expect(gezeigt(leer)).toEqual(["2026-11-10", "2026-11-10"]);
  });

  it("la correction d'un refus garde la période déposée (R3.3) tant que rien n'est saisi", () => {
    sakra.eintraege = [eintrag({ status: "abgelehnt", rec: { st: "abgelehnt", zeitraum: { von: "2026-11-09", bis: "2026-11-13" } } })];
    expect(gezeigt({})).toEqual(["2026-11-09", "2026-11-13"]);
  });
});

describe("② un retrait refusé se dit", () => {
  const eingereicht = () => eintrag({ status: "eingereicht", fileId: "f1", fname: "ln.pdf",
    rec: { st: "hochgeladen", fileId: "f1", fname: "ln.pdf" }, dateien: [{ fileId: "f1", fname: "ln.pdf" }] });
  const knopf = (toast) => alle(zeichne([], toast), (x) => x.type === "button" && text(x) === "entfernen")[0];

  it("la porte jette : le texte du refus arrive en toast d'erreur, la promesse ne reste pas rejetée", async () => {
    sakra.eintraege = [eingereicht()];
    sakra.entfernen = async () => { throw new Error("Speichern fehlgeschlagen"); };
    const toast = vi.fn();
    await expect(knopf(toast).props.onClick()).resolves.not.toThrow();
    expect(toast).toHaveBeenCalledTimes(1);
    expect(toast.mock.calls[0]).toEqual(["Speichern fehlgeschlagen", "err"]);
  });

  it("témoins : le retrait réussi dit « Upload entfernt », le Nachweis déjà jugé dit pourquoi", async () => {
    sakra.eintraege = [eingereicht()];
    const gerufen = [];
    sakra.entfernen = async (e, grund) => { gerufen.push([e.key, grund]); return { ln: {} }; };
    const ok = vi.fn();
    await knopf(ok).props.onClick();
    expect(gerufen).toEqual([[`${TAG}|0|1`, "falsche Datei"]]);
    expect(ok.mock.calls).toEqual([["Upload entfernt"]]);
    sakra.entfernen = async () => ({ ln: {}, verweigert: true });
    const nein = vi.fn();
    await knopf(nein).props.onClick();
    expect(nein.mock.calls).toEqual([["Bereits geprüft — kann nicht entfernt werden", "warn"]]);
  });
});
