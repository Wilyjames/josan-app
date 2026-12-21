// ============================================================
//  22.11.2026 · M8 · E2 (mesure du lot l4c-d2 @1a04d3d858, LAUF 4 D2) —
//  « FEHLENDE ANMAHNEN » : LA VUE LN-MANAGEMENT ENVOIE SANS DEMANDER.
//
//  LE DÉFAUT, MESURÉ SUR LA PROD 1b24a72e31. Le même geste existe deux fois :
//   · la vue classique (`src/legacy/App.jsx`, `anmahnen`, ÉCRITURE ⑥) demande
//     « Fehlende LN anmahnen? » avant d'écrire la moindre lettre ;
//   · la vue LN-Management (`useLnManagement.anmahnen`, src/modules/ln/hooks.js,
//     bouton « ⏰ Fehlende anmahnen » de LnManagementView.jsx) écrit tout de
//     suite les App-Mitteilungen dans la boîte de chaque Sakra et de chaque
//     équipe, et trace « sakra_angeschrieben » — sans rien demander.
//   Un clic distrait envoie donc N lettres à N personnes réelles.
//
//  LE CORRECTIF, SOUS LA CLÉ NEUVE `ln:anmahnen_bestaetigen_1122` (AUS) :
//   · AUS (absente, autre valeur, carte illisible) : le geste d'aujourd'hui,
//     octet pour octet — aucune question, mêmes lettres, même trace, même toast ;
//   · AN : s'il y a au moins une lettre à écrire, la boîte de la maison
//     (`lib/frage.js`) demande d'abord, avec le nombre EXACT de lettres
//     construites et les chantiers ; « Abbrechen » : rien n'est écrit (ni
//     lettre, ni trace, ni toast) ; « Anmahnen » : exactement le geste d'AUS.
//     Rien à envoyer : aucune question, le toast « Nichts anzumahnen » d'hier.
//
//  CE BANC JOUE LE VRAI HOOK (rendu serveur, effets joués pendant le rendu,
//  comme hotfix-ln-papier-beweis-1112) ; seule la boîte `frage` est doublée
//  pour répondre oui ou non. DONNÉES INVENTÉES (monde démo).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const h = vi.hoisted(() => ({ antwort: true, fragen: [] }));
vi.mock("react", async (orig) => { const m = await orig(); const useEffect = (fn) => { fn(); }; return { ...m, default: { ...m.default, useEffect }, useEffect }; });
vi.mock("../../../lib/frage.js", async (orig) => ({ ...(await orig()), frage: async (o) => { h.fragen.push(o); return h.antwort; } }));
vi.mock("@tanstack/react-query", async (orig) => {
  const m = await orig();
  const leer = { data: undefined, isFetching: false, isLoading: true, isSuccess: false, isError: false, error: null, refetch: () => {} };
  return {
    ...m,
    useQuery: () => leer,
    useQueries: ({ queries = [] } = {}) => queries.map(() => leer),
    useQueryClient: () => ({ invalidateQueries() {}, setQueryData() {}, getQueryData() {}, refetchQueries() {} }),
  };
});

const { MEM, setDemo } = await import("../../../lib/storage.js");
setDemo(true);
const { setVerlaufAkteur, verlaufListe } = await import("../../../lib/verlauf.js");
const { schalterLeserSetzen } = await import("../../../lib/schalterKarte.js");
const { demoData } = await import("../../../lib/demoData.js");
const { useLnManagement } = await import("../hooks.js");
const M = await import("../management.js");

const SCHALTER = "ln:anmahnen_bestaetigen_1122";
let KARTE = {};
schalterLeserSetzen(() => KARTE);

/** Une semaine démo où « Fehlende anmahnen » a des lettres à écrire. */
function welt() {
  const data = JSON.parse(JSON.stringify(demoData()));
  for (let wi = 0; wi < data.weeks.length; wi++) {
    const week = data.weeks[wi];
    const offen = M.arbeitsliste(M.lnManagementListe(week, {}, data.stammdaten)).filter((e) => e.needsLn);
    if (offen.length) return { data, week, wi };
  }
  throw new Error("le monde démo n'a aucune entrée ohne LN");
}

/** Le vrai hook, avec une boîte de messages observée. */
function hookFuer(w, spur) {
  let mgmt = null;
  function Sonde() {
    mgmt = useLnManagement(w.data, w.week, w.wi, {
      lnState: {}, setLnState: () => {}, akteur: "LN Test",
      msgs: [], setMsgs: (neu) => { spur.schreiben.push(neu); },
      updateWeek: (i, mut) => mut(w.week),
      toast: (t, art) => spur.toasts.push([art, t]),
    });
    return null;
  }
  renderToStaticMarkup(createElement(Sonde));
  return mgmt;
}
const neueSpur = () => ({ schreiben: [], toasts: [] });
const spurenImVerlauf = async () => (await verlaufListe("ln")).filter((e) => e && e.aktion === "sakra_angeschrieben");

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  h.antwort = true; h.fragen = []; KARTE = {};
});
afterEach(() => { KARTE = {}; setVerlaufAkteur(null); });

describe("ln:anmahnen_bestaetigen_1122 · AUS (défaut) : le geste d'aujourd'hui", () => {
  it("aucune question ; les lettres partent en UNE écriture, la trace et le toast d'hier", async () => {
    const w = welt(); const spur = neueSpur();
    const n = await hookFuer(w, spur).anmahnen();
    expect(n).toBeGreaterThan(0);
    expect(h.fragen).toHaveLength(0);
    expect(spur.schreiben).toHaveLength(1);
    expect(spur.schreiben[0]).toHaveLength(n);
    expect(await spurenImVerlauf()).toHaveLength(1);
    expect(spur.toasts).toEqual([[undefined, `${n} Erinnerung(en) gesendet`]]);
  });
  it("une autre valeur que « an » vaut AUS", async () => {
    KARTE = { [SCHALTER]: "ein" };
    const w = welt(); const spur = neueSpur();
    const n = await hookFuer(w, spur).anmahnen();
    expect(h.fragen).toHaveLength(0);
    expect(spur.schreiben).toHaveLength(1);
    expect(spur.schreiben[0]).toHaveLength(n);
  });
  it("une carte illisible vaut AUS : le geste part comme hier", async () => {
    schalterLeserSetzen(() => { throw new Error("carte illisible"); });
    try {
      const w = welt(); const spur = neueSpur();
      const n = await hookFuer(w, spur).anmahnen();
      expect(n).toBeGreaterThan(0);
      expect(h.fragen).toHaveLength(0);
      expect(spur.schreiben).toHaveLength(1);
    } finally { schalterLeserSetzen(() => KARTE); }
  });
});

describe("ln:anmahnen_bestaetigen_1122 · AN : la vue LN-Management demande avant d'envoyer", () => {
  it("« Abbrechen » : la question est posée, et RIEN n'est écrit — ni lettre, ni trace, ni toast", async () => {
    KARTE = { [SCHALTER]: "an" }; h.antwort = false;
    const w = welt(); const spur = neueSpur();
    const n = await hookFuer(w, spur).anmahnen();
    expect(h.fragen).toHaveLength(1);
    expect(n).toBe(0);
    expect(spur.schreiben).toHaveLength(0);
    expect(await spurenImVerlauf()).toHaveLength(0);
    expect(spur.toasts).toHaveLength(0);
  });
  it("la question est celle de la vue classique, avec le nombre EXACT de lettres et les chantiers", async () => {
    KARTE = { [SCHALTER]: "an" }; h.antwort = true;
    const w = welt(); const spur = neueSpur();
    const n = await hookFuer(w, spur).anmahnen();
    const q = h.fragen[0];
    expect(q.titel).toBe("Fehlende LN anmahnen?");
    expect(q.gefahr).toBe(false);
    expect(q.okLabel).toBe("Anmahnen");
    expect(q.text).toBe(`${n} Erinnerung(en) gehen per App-Mitteilung an Sakra bzw. Team.`);
    const [trace] = await spurenImVerlauf();   // les chantiers que la trace d'hier nomme sont ceux que la question nomme
    const orte = (trace && trace.details && trace.details.baustellen) || [];
    expect(orte.length).toBeGreaterThan(0);
    expect(q.details).toBe(orte.join(", "));
  });
  it("« Anmahnen » : exactement le geste d'AUS (mêmes lettres, une trace, le même toast)", async () => {
    const w0 = welt(); const s0 = neueSpur();
    const n0 = await hookFuer(w0, s0).anmahnen();
    Object.keys(MEM).forEach((k) => delete MEM[k]);
    KARTE = { [SCHALTER]: "an" }; h.antwort = true;
    const w = welt(); const spur = neueSpur();
    const n = await hookFuer(w, spur).anmahnen();
    expect(h.fragen).toHaveLength(1);
    expect(n).toBe(n0);
    expect(spur.schreiben).toHaveLength(1);
    const ohneZeit = (l) => l.map(({ ts, id, ...r }) => r);
    expect(ohneZeit(spur.schreiben[0])).toEqual(ohneZeit(s0.schreiben[0]));
    expect(await spurenImVerlauf()).toHaveLength(1);
    expect(spur.toasts).toEqual(s0.toasts);
  });
  it("rien à envoyer : aucune question, le toast « Nichts anzumahnen » d'hier", async () => {
    KARTE = { [SCHALTER]: "an" };
    const w = welt();
    w.data.stammdaten = { ...(w.data.stammdaten || {}), mitarbeiter: [] };   // aucun destinataire connu : aucune lettre construite
    const spur = neueSpur();
    const n = await hookFuer(w, spur).anmahnen();
    expect(n).toBe(0);
    expect(h.fragen).toHaveLength(0);
    expect(spur.schreiben).toHaveLength(0);
    expect(spur.toasts).toEqual([["warn", "Nichts anzumahnen"]]);
  });
});

describe("ln:anmahnen_bestaetigen_1122 · la fiche", () => {
  it("docs/schalter/ln-anmahnen-bestaetigen-1122.md dit AUS, AN et le retour", () => {
    const f = readFileSync(fileURLToPath(new URL("../../../../docs/schalter/ln-anmahnen-bestaetigen-1122.md", import.meta.url)), "utf8");
    expect(f).toContain(SCHALTER);
    expect(f).toMatch(/## AUS/);
    expect(f).toMatch(/## AN/);
    expect(f).toMatch(/Retour arrière/);
  });
});
