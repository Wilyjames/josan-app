// Bank K3-HELFER-D2 (#36 6501764298 Befund 1, #20 6502577032 Punkt 3) :
// LES GESTES QUI LISENT LE CONTENU D'UNE FICHE, SOUS kvs:dokumente = tables.
//
// Des six vues de D2 (listenLeser.js), un seul geste lit le CONTENU d'une
// fiche depuis la liste : `sendenGeste` de LnwTab, qui bâtit le gabarit
// (`gabaritFuerDokument` : `tabellen.blatt*`, `tabellen.material_bestellt`,
// `felder.qm_freigabe`). Les autres passent un `id` à une porte d'ablage.js
// (freigeben, akzeptieren, zuordnen, korrekturAnfordern, zustand), qui relit
// la fiche rangée, ou ne lisent que la tête (zuErgaenzen, zustand, ausgabe).
//
// LnwTab est appelé comme une fonction (pas de DOM ici) : les hooks de React
// sont des cases tenues par la bank, les effets jouent tout de suite, et la
// bank lit `onSenden` sur l'élément LnwVorbereitung rendu. La liste vient de
// `useQuery` : sous kv la ligne entière, sous tables les têtes ;
// `einDokument.lesen` rend la fiche complète (la porte dokument_lesen).
// Attendu sous tables : le gabarit envoyé = celui de la fiche complète.
import { describe, it, expect, vi, beforeEach } from "vitest";

const h = vi.hoisted(() => ({
  modus: "kv", katalog: [], koepfe: [], sel: "", gesendet: [], gelesen: 0, lesenFehlt: null,
  slots: [], idx: 0,
}));

vi.mock("react", async (orig) => {
  const m = await orig();
  const useState = (init) => {
    const i = h.idx++;
    if (!(i in h.slots)) h.slots[i] = init === "" && h.sel ? h.sel : (typeof init === "function" ? init() : init);
    return [h.slots[i], (v) => { h.slots[i] = typeof v === "function" ? v(h.slots[i]) : v; }];
  };
  return { ...m, useState, useMemo: (f) => f(), useRef: (v) => ({ current: v }), useEffect: (f) => { f(); } };
});
vi.mock("@tanstack/react-query", async (orig) => {
  const m = await orig();
  return {
    ...m,
    useQuery: (o) => ({ data: o.queryKey[1] === "koepfe" ? h.koepfe : h.katalog, isFetching: false, isError: false, error: null }),
    useQueryClient: () => ({ invalidateQueries() {}, setQueryData() {}, getQueryData() {}, refetchQueries() {} }),
  };
});
vi.mock("../../data/backendFlag.js", async (orig) => {
  const m = await orig();
  return { ...m, modusFuer: (d) => (d === "kvs:dokumente" ? h.modus : m.modusFuer(d)) };
});
vi.mock("../../modules/dateien/logic.js", async (orig) => {
  const m = await orig();
  return { ...m, postfachBaustellen: () => [{ key: "K1", title: "Muster", kunde: "", wi: 0, bi: 0 }] };
});
vi.mock("../../modules/phasec/gruppe.js", async (orig) => ({ ...(await orig()), gruppeAusBaustelleKey: () => ({ key: "K1" }) }));
vi.mock("../../lib/checkliste.js", async (orig) => ({ ...(await orig()), gruppenKaesten: () => [] }));
vi.mock("../../lib/lnwPlanEingaben.js", async (orig) => ({
  ...(await orig()),
  lnwPlanGrundlage: () => ({ kopf: {}, bund: null, einsaetze: [], eingaben: {}, baustelleKey: "K1", baustellen: ["K1"], offen: null, kundeName: "" }),
}));
vi.mock("../../lib/roles.js", async (orig) => ({ ...(await orig()), darfSchreiben: () => true }));
vi.mock("../../lib/dokument/einDokument.js", async (orig) => {
  const m = await orig();
  return { ...m, einDokument: { ...m.einDokument, lesen: async (id) => { h.gelesen += 1; if (h.lesenFehlt === "wirft") throw new Error("netz"); if (h.lesenFehlt === "nicht_da") return { da: false }; const d = h.katalog.find((x) => x.id === id); return d ? { da: true, dokument: d } : { da: false }; } } };
});

const { dokumentAblage } = await import("../../lib/dokument/ablage.js");
const { dokumentKopf } = await import("../../lib/dokument/koepfe.js");
const { normDokument } = await import("../../lib/dokument/objekt.js");
const { gabaritFuerDokument } = await import("../../lib/dokument/gabarite.js");
const { KONTROLLE_VORLAGE_ID } = await import("../../lib/kontrolle.js");
const LnwTab = (await import("../../modules/ln/components/LnwTab.jsx")).default;
const LnwVorbereitung = (await import("../../modules/ln/components/LnwVorbereitung.jsx")).default;
dokumentAblage.versenden = async (id, gab) => { h.gesendet.push({ id, gab }); return { ok: true }; };

const basis = { wurzel: null, version: 1, zustand: "entwurf", akte: "AKTE-1", baustelle: "K1", zeitraum: { von: "2026-09-28", bis: "2026-10-04" } };
const fiche = (o) => normDokument({ ...basis, wurzel: o.id, ...o });
const FICHEN = {
  // ① le LNW FWD à deux feuilles : sans `tabellen.blatt*` le gabarit est null
  lnw: fiche({ id: "dok-lnw", vorlage: "LNW-FWD",
    felder: { anr: { wert: "A-1" }, lnNr: { wert: "LN-1" }, baustelle: { wert: "Muster" }, b1_datum: { wert: "28.09.2026" }, b2_datum: { wert: "29.09.2026" } },
    tabellen: { blatt1: [{ tag: 1 }], blatt2: [{ tag: 2 }] } }),
  // ② le LNW avec son matériel commandé : la section tient à `tabellen.material_bestellt`
  material: fiche({ id: "dok-mat", vorlage: "LNW-INFRAGO",
    felder: { anr: { wert: "A-2" }, b1_datum: { wert: "28.09.2026" } },
    tabellen: { blatt1: [{ tag: 1 }], material_bestellt: [{ art: "Schotter", menge: 3 }] } }),
  // ③ le Kontrollbogen préparé sous une QM-Freigabe : `felder.qm_freigabe`
  kontrolle: fiche({ id: "dok-kb", vorlage: KONTROLLE_VORLAGE_ID,
    felder: { anr: { wert: "A-3" }, qm_freigabe: { wert: "Version 2.0 · 30.09.2026 · QM" } },
    tabellen: { punkte: [{ nr: 1, ok: true }] } }),
};
h.katalog = Object.values(FICHEN);
h.koepfe = h.katalog.map((d) => normDokument(dokumentKopf(d)));

const DATA = { weeks: [{ tag: "W1", blocks: [{ titles: ["Muster"], days: [], pers: [] }] }], stammdaten: {} };
function finde(el) {
  if (!el || typeof el !== "object") return null;
  if (Array.isArray(el)) { for (const x of el) { const r = finde(x); if (r) return r; } return null; }
  if (el.type === LnwVorbereitung) return el;
  return el.props ? finde(el.props.children) : null;
}
/** LnwTab rendu deux fois (le rechargement des fiches pleines a lieu), puis `onSenden(id)`. */
async function senden(id) {
  h.slots = []; h.sel = "K1"; h.gesendet = [];
  const props = { data: DATA, drole: "master", akteur: "Bank", darfSchreiben: true, toast: () => {} };
  h.idx = 0; LnwTab(props);
  await new Promise((r) => setTimeout(r, 0));
  h.idx = 0; const el = finde(LnwTab(props));
  expect(el, "LnwVorbereitung est monté").toBeTruthy();
  expect(typeof el.props.onSenden, "onSenden est passé").toBe("function");
  let r; try { r = await el.props.onSenden(id, { ziele: [], von: "Bank" }); } catch (e) { r = { refus: { text: String(e && e.message) } }; }   // une erreur levée n'envoie rien
  return { r, gesendet: h.gesendet };
}

beforeEach(() => { h.gelesen = 0; h.lesenFehlt = null; });

describe("D2 · Senden (LnwTab.sendenGeste) lit la fiche ENTIÈRE", () => {
  it("contrôle : la tête perd ce que le gabarit lit (sinon la bank ne prouve rien)", () => {
    for (const d of h.katalog) {
      expect(gabaritFuerDokument(d), d.id).not.toBe(null);
      expect(gabaritFuerDokument(normDokument(dokumentKopf(d))), d.id).not.toEqual(gabaritFuerDokument(d));
    }
  });
  for (const modus of ["kv", "tables"]) {
    describe(modus, () => {
      beforeEach(() => { h.modus = modus; });
      it("① LNW FWD : le gabarit part, avec ses deux feuilles", async () => {
        const { r, gesendet } = await senden("dok-lnw");
        expect(r && r.refus, "pas de « Dieses Dokument gibt es nicht »").toBeFalsy();
        expect(gesendet).toHaveLength(1);
        expect(gesendet[0].gab).toEqual(gabaritFuerDokument(FICHEN.lnw));
      });
      it("② LNW avec matériel : la section matériel part", async () => {
        const { gesendet } = await senden("dok-mat");
        expect(gesendet).toHaveLength(1);
        expect(gesendet[0].gab).toEqual(gabaritFuerDokument(FICHEN.material));
      });
      it("③ Kontrollbogen : la ligne QM-Freigabe de la fiche, pas « offen »", async () => {
        const { gesendet } = await senden("dok-kb");
        expect(gesendet).toHaveLength(1);
        expect(gesendet[0].gab).toEqual(gabaritFuerDokument(FICHEN.kontrolle));
      });
    });
  }
  // ④ la fiche pleine ne vient pas (réseau, ou dokument_lesen la dit absente) :
  // useVolleDokumente / volleLaden (listenLeser.js:47-49, 60) gardent alors la
  // TÊTE. Envoyer refuse — jamais un gabarit tiré d'une tête (le Kontrollbogen
  // partirait « QM-Freigabe offen » sans que personne ne le voie).
  for (const fehlt of ["wirft", "nicht_da"]) {
    it(`④ tables · dokument_lesen ${fehlt} : Senden refuse, n'envoie pas la tête`, async () => {
      h.modus = "tables"; h.lesenFehlt = fehlt;
      for (const id of ["dok-lnw", "dok-kb"]) {
        const { gesendet } = await senden(id);
        expect(gesendet.filter((g) => !g.gab || JSON.stringify(g.gab) !== JSON.stringify(gabaritFuerDokument(h.katalog.find((d) => d.id === id)))), id).toEqual([]);
      }
    });
  }
});
