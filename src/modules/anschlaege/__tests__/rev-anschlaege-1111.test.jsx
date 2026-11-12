import process from "node:process";
// ============================================================
//  REVUE anschlaege (11.11.2026) — fautes trouvées au second audit.
//  Le VRAI hook et les VRAIS écrans sont joués : React et TanStack Query
//  sont doublés par un mini-rendu à emplacements (pas de DOM dans ce dépôt),
//  sur le magasin en mémoire (mode démo). Données inventées.
//
//   R1  Dispo : la signature valable sous une ANCIENNE clé (frueher, R3.3)
//       s'affiche « gelesen ✓ ↩ », mais ↩ échouait (« keine Lesebestätigung »).
//   R2  « Geändert am » prenait le jour UTC : corrigé à 00:30 (Berlin), l'avis
//       disait la veille.
//   R3  `gueltigBis` horodaté (restauration) : « bis 31T00:00:00.000Z.12.2026 ».
//   R4  pièce jointe illisible : rejet non attrapé, aucun mot à l'écran.
//   R5  ✎ « Änderung speichern » tapé deux fois : deux corrections au Verlauf.
//   R6  un envoi que la porte refuse vide (`leer`) faisait sonner toute la
//       maison avec une cloche sans id.
// ============================================================
const TZ_VORHER = process.env.TZ; process.env.TZ = "Europe/Berlin";
import { describe, it, expect, beforeEach, afterEach, afterAll, vi } from "vitest";

const QDATA = new Map();
const H = { slots: [], i: 0 };
vi.mock("react", async (orig) => {
  const R = await orig();
  const slot = (init) => { const k = H.i++; if (!(k in H.slots)) H.slots[k] = typeof init === "function" ? init() : init; return k; };
  return { ...R, default: R,
    useMemo: (f) => f(), useEffect: (f) => { f(); }, useCallback: (f) => f,
    useContext: (c) => c._currentValue,
    useRef: (x) => { const k = slot(() => ({ current: x })); return H.slots[k]; },
    useState: (x) => { const k = slot(x); return [H.slots[k], (v) => { H.slots[k] = typeof v === "function" ? v(H.slots[k]) : v; }]; },
  };
});
vi.mock("@tanstack/react-query", async (orig) => {
  const R = await orig();
  return { ...R, useQuery: ({ queryKey }) => ({ data: QDATA.get(JSON.stringify(queryKey)), isLoading: false, refetch: async () => {} }) };
});
vi.mock("../../../data/broadcast.js", () => ({ subscribeBroadcast: () => () => {} }));
const FILES = vi.hoisted(() => ({ fehler: false }));
vi.mock("../../../lib/files.js", () => ({
  prepFile: async (f) => f, saveFile: async () => {},
  getFile: async () => { if (FILES.fehler) throw new Error("IndexedDB weg"); return null; },
}));

import { setDemo, MEM } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { anschlaegeRepository, ANSCHLAEGE_QK, LESUNGEN_QK, ANSCHLAEGE_KEY } from "../repository.js";
import { useAnschlaege } from "../hooks.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import SchwarzesBrett from "../components/SchwarzesBrett.jsx";
import MaAnschlaege from "../components/MaAnschlaege.jsx";
import { sSet } from "../../../lib/storage.js";

const Q = { mitarbeiter: [{ id: "m-anna", name: "Anna Test", funktion: "SAKRA" }], droles: ["einsatzleiter"] };
const DISPO = { istDispo: true, drole: "einsatzleiter", name: "Eva Leitung", id: "d:eva@test.invalid", frueher: ["d:eva"] };
async function laden() {
  QDATA.set(JSON.stringify(ANSCHLAEGE_QK), await anschlaegeRepository.list());
  QDATA.set(JSON.stringify(LESUNGEN_QK), await anschlaegeRepository.lesungen());
}
const rendern = (C, props) => { H.i = 0; return C(props); };
function* knoten(el) {
  if (Array.isArray(el)) { for (const x of el) yield* knoten(x); return; }
  if (!el || typeof el !== "object" || !el.props) return;
  yield el; yield* knoten(el.props.children);
}
const text = (el) => (el == null || el === false ? "" : typeof el === "string" || typeof el === "number" ? String(el)
  : Array.isArray(el) ? el.map(text).join("") : el.props ? text(el.props.children) : "");
const finde = (baum, pred) => [...knoten(baum)].find(pred);

beforeEach(async () => {
  setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); QDATA.clear();
  H.slots = []; FILES.fehler = false;
  setVerlaufAkteur({ name: "Eva Leitung", rolle: "einsatzleiter" });
  await laden();
});
afterEach(() => setDemo(false));
afterAll(() => { if (TZ_VORHER === undefined) delete process.env.TZ; else process.env.TZ = TZ_VORHER; });

describe("REVUE anschlaege 1111", () => {
  it("R1 Dispo : ↩ retire la signature valable posée sous l'ANCIENNE clé (d:Vorname)", async () => {
    const r = await anschlaegeRepository.erstellen({ titel: "PSA", text: "Helm", zielgruppe: "alle", von: "Chefin", vonRolle: "chefin" });
    const id = r.anschlag.id;
    await anschlaegeRepository.alsGelesen({ id, leserId: "d:eva" });
    await laden();
    const an = useAnschlaege(DISPO, { verwalten: true, empfaengerQuellen: Q });
    expect(an.hatGelesen(id), "l'écran affiche « gelesen ✓ » et le bouton ↩").toBe(true);
    await an.lesungZuruecknehmen(id, null, "versehentlich");
    const les = await anschlaegeRepository.lesungen();
    expect(les[id] || {}).not.toHaveProperty("d:eva");
  });

  it("R6 un envoi refusé vide ne fait sonner personne", async () => {
    const an = useAnschlaege(DISPO, { verwalten: true, empfaengerQuellen: Q });
    const vorher = (await notificationsRepository.meldungenVomTyp(["anschlag"])).length;   // le monde démo porte déjà ses cloches
    const r = await an.erstellen({ titel: "  ", text: "\n" });
    expect(r.leer).toBe(true);
    expect((await notificationsRepository.meldungenVomTyp(["anschlag"])).length).toBe(vorher);
  });

  it("R2 « Geändert am » dit le jour LOCAL (corrigé à 00:30 à Berlin)", async () => {
    await sSet(ANSCHLAEGE_KEY, { items: [{ id: "a1", titel: "PSA", text: "Helm", zielgruppe: "alle", von: "Chefin",
      ts: "2026-07-14T08:00:00.000Z", geaendertAm: "2026-07-14T22:30:00.000Z", geaendertVon: "Chefin", geaendertGrund: "Tippfehler" }] });
    await laden();
    const ma = text(rendern(MaAnschlaege, { me: { id: "m-anna", name: "Anna Test" }, toast: () => {} }));
    expect(ma).toContain("15.07.2026");
    const brett = text(rendern(SchwarzesBrett, { leser: DISPO, darfVerwalten: true, empfaengerQuellen: Q, toast: () => {} }));
    expect(brett).toContain("15.07.2026");
    expect(brett).not.toContain("14.07.2026");
  });

  it("R3 un « Gültig bis » horodaté s'affiche en jour, et le champ ✎ reçoit le jour", async () => {
    await sSet(ANSCHLAEGE_KEY, { items: [{ id: "a1", titel: "PSA", text: "Helm", zielgruppe: "alle", von: "Chefin",
      ts: "2026-07-14T08:00:00.000Z", gueltigBis: "2099-12-31T00:00:00.000Z" }] });
    await laden();
    const props = { leser: DISPO, darfVerwalten: true, empfaengerQuellen: Q, toast: () => {} };
    let baum = rendern(SchwarzesBrett, props);
    expect(text(baum)).toContain("31.12.2099");
    expect(text(baum)).not.toContain("T00:00");
    finde(baum, (e) => e.type === "button" && e.props.title === "Bearbeiten").props.onClick();
    baum = rendern(SchwarzesBrett, props);
    const feld = finde(baum, (e) => e.props && e.props.value === "2099-12-31");
    expect(feld, "le champ date reçoit « 2099-12-31 »").toBeTruthy();
  });

  it("R4 une pièce jointe illisible le dit, sans rejet muet", async () => {
    await sSet(ANSCHLAEGE_KEY, { items: [{ id: "a1", titel: "PSA", text: "Helm", zielgruppe: "alle", von: "Chefin",
      ts: "2026-07-14T08:00:00.000Z", dateiId: "f1", dateiName: "plan.pdf" }] });
    await laden();
    FILES.fehler = true;
    for (const [C, props] of [[SchwarzesBrett, { leser: DISPO, darfVerwalten: true, empfaengerQuellen: Q }],
      [MaAnschlaege, { me: { id: "m-anna", name: "Anna Test" } }]]) {
      const toast = vi.fn();
      H.slots = [];
      const baum = rendern(C, { ...props, toast });
      const knopf = finde(baum, (e) => e.type === "button" && text(e).includes("plan.pdf"));
      await knopf.props.onClick();
      expect(toast).toHaveBeenCalledWith("Datei nicht gefunden", "err");
    }
  });

  it("R5 ✎ tapé deux fois : UNE correction au Verlauf", async () => {
    const r = await anschlaegeRepository.erstellen({ titel: "PSA", text: "Helm", zielgruppe: "alle", von: "Chefin", vonRolle: "chefin" });
    await laden();
    const props = { leser: DISPO, darfVerwalten: true, empfaengerQuellen: Q, toast: () => {} };
    let baum = rendern(SchwarzesBrett, props);
    finde(baum, (e) => e.type === "button" && e.props.title === "Bearbeiten").props.onClick();
    baum = rendern(SchwarzesBrett, props);
    finde(baum, (e) => e.type === "input" && e.props.className === "inp an-grund").props.onChange({ target: { value: "Tippfehler" } });
    baum = rendern(SchwarzesBrett, props);
    const speichern = finde(baum, (e) => e.type === "button" && text(e) === "Änderung speichern").props.onClick;
    await Promise.all([speichern(), speichern()]);
    const zeilen = (await verlaufListe("anschlaege")).filter((e) => e.aktion === "anschlag_geaendert" && e.ref === r.anschlag.id);
    expect(zeilen.length).toBe(1);
  });
});

// TRANCHÉ (délégation de le propriétaire du 10.11) — D1 et D2.
async function bearbeiten(props, felder) {
  let baum = rendern(SchwarzesBrett, props);
  finde(baum, (e) => e.type === "button" && e.props.title === "Bearbeiten").props.onClick();
  baum = rendern(SchwarzesBrett, props);
  for (const [cls, wert] of felder) {
    [...knoten(baum)].filter((e) => (e.type === "input" || e.type === "textarea")   // le DERNIER : le panneau ✎, pas le formulaire de création
      && (cls === "textarea" ? e.type === "textarea" : e.type === "input" && e.props.className === cls)).pop().props.onChange({ target: { value: wert } });
    baum = rendern(SchwarzesBrett, props);
  }
  await finde(baum, (e) => e.type === "button" && text(e) === "Änderung speichern").props.onClick();
}

describe("TRANCHÉ D1/D2", () => {
  it("D1 ✎ change le texte d'un avis signé : le toast dit combien doivent relire", async () => {
    const r = await anschlaegeRepository.erstellen({ titel: "PSA", text: "Helm", zielgruppe: "alle", von: "Chefin", vonRolle: "chefin" });
    await anschlaegeRepository.alsGelesen({ id: r.anschlag.id, leserId: "m-anna", wann: "2026-01-01T08:00:00.000Z" });
    await laden();
    const toast = vi.fn();
    await bearbeiten({ leser: DISPO, darfVerwalten: true, empfaengerQuellen: Q, toast },
      [["textarea", "Helm und Weste"], ["inp an-grund", "Weste fehlte"]]);
    expect(toast).toHaveBeenCalledWith("✎ Anschlag geändert — 1 · Bitte erneut lesen");
  });

  it("D1 témoin : seule la date change → « Unterschriften bleiben » reste vrai", async () => {
    const r = await anschlaegeRepository.erstellen({ titel: "PSA", text: "Helm", zielgruppe: "alle", von: "Chefin", vonRolle: "chefin" });
    await anschlaegeRepository.alsGelesen({ id: r.anschlag.id, leserId: "m-anna" });
    await laden();
    const toast = vi.fn();
    await bearbeiten({ leser: DISPO, darfVerwalten: true, empfaengerQuellen: Q, toast }, [["inp an-grund", "Datum"]]);
    expect(toast).toHaveBeenCalledWith("✎ Anschlag geändert — Unterschriften bleiben");
  });

  it("D2 un avis à DEUX cibles corrigé au seul titre garde ses deux cibles", async () => {
    await sSet(ANSCHLAEGE_KEY, { items: [{ id: "a2", titel: "PSA", text: "Helm", zielgruppe: ["sakra", "dispo"], von: "Chefin",
      ts: "2026-07-14T08:00:00.000Z" }] });
    await laden();
    await bearbeiten({ leser: DISPO, darfVerwalten: true, empfaengerQuellen: Q, toast: () => {} },
      [["inp", "PSA neu"], ["inp an-grund", "Titel"]]);
    const a = (await anschlaegeRepository.list()).items.find((x) => x.id === "a2");
    expect(a.titel).toBe("PSA neu");
    expect(a.zielgruppe).toEqual(["sakra", "dispo"]);
  });

  it("D2 témoin : la cible choisie EXPRÈS dans le <select> s'applique", async () => {
    await sSet(ANSCHLAEGE_KEY, { items: [{ id: "a3", titel: "PSA", text: "Helm", zielgruppe: ["sakra", "dispo"], von: "Chefin",
      ts: "2026-07-14T08:00:00.000Z" }] });
    await laden();
    const props = { leser: DISPO, darfVerwalten: true, empfaengerQuellen: Q, toast: () => {} };
    let baum = rendern(SchwarzesBrett, props);
    finde(baum, (e) => e.type === "button" && e.props.title === "Bearbeiten").props.onClick();
    baum = rendern(SchwarzesBrett, props);
    const wahl = [...knoten(baum)].filter((e) => e.props && e.props.className === "inp" && typeof e.props.onChange === "function"
      && e.props.value === "sakra").pop();
    wahl.props.onChange({ target: { value: "alle" } });
    baum = rendern(SchwarzesBrett, props);
    finde(baum, (e) => e.type === "input" && e.props.className === "inp an-grund").props.onChange({ target: { value: "alle" } });
    baum = rendern(SchwarzesBrett, props);
    await finde(baum, (e) => e.type === "button" && text(e) === "Änderung speichern").props.onClick();
    expect((await anschlaegeRepository.list()).items.find((x) => x.id === "a3").zielgruppe).toBe("alle");
  });
});
