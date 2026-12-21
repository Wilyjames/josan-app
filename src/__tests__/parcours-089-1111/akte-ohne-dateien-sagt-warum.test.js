// VERT depuis rev-phasec 1 (renommé .rouge.test.js → .test.js par M1.ba-10, 11.11, vert sur 32m) — constat d’origine : après « Akte anlegen und Entwurf erzeugen », un profil qui a `akte` sans `dateien` (Lagerist « material », aussi statistiker, projektmanager, unterkunft, fahrgemeinschaft) lit « Keine Berechtigung für dieses Dokument » — à verdir par la correction dans src/modules/phasec/PhaseCSchirme.jsx (akteAnlegen, l. 311)
// ============================================================
//  PARCOURS 089 (11.11.2026) — Material / Lager · Projekte.
//
//  JOUÉ AU NAVIGATEUR (monde de banc local, compte p-rolle-material) :
//  Disposition › Baustellen-Postfach › « Checkliste » › « Akte anlegen und
//  Entwurf erzeugen ». Toasts obtenus :
//     ok   « Akte angelegt: AKTE-2026-0001 »
//     warn « Keine Berechtigung für dieses Dokument »
//  Le second ne dit ni QUEL document (aucun n'est visible : la Checkliste
//  n'a pas été déposée), ni POURQUOI, ni QUI peut le faire. Le Lagerist croit
//  que son Akte a échoué à moitié. La règle de la maison (PhaseCSchirme.jsx,
//  commentaire de `akteAnlegen`) : « la différence entre "rien à faire" et
//  "je n'ai pas le droit", que la maison refuse de confondre » — le refus doit
//  être DIT, et il doit être compris.
//
//  CE QUE LE BANC NE DEMANDE PAS : aucun droit de plus. `dateien` reste fermé
//  au Lagerist (roles.js, décision : « la Geschäftsführung peut les ajouter
//  d'un clic »). Aucune Checkliste n'est écrite pour lui.
//
//  ATTENDU : le second mot nomme le droit qui manque (« Dateien & Postfach »)
//  et ne parle pas d'un « dieses Dokument » invisible ; l'Akte reste créée, le
//  magasin des documents reste vide.
//
//  Données inventées (« Beispielbaustelle », « Musterkunde », 2099).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock } from "../../lib/woche.js";
import { DOKUMENTE_QK } from "../../lib/dokument/ablage.js";
import { PHASEC_SCHIRME } from "../../lib/phasec.js";

const Q = vi.hoisted(() => ({ antworten: new Map(), checkliste: null }));
vi.mock("@tanstack/react-query", async (orig) => ({
  ...(await orig()),
  useQuery: ({ queryKey }) => ({ data: Q.antworten.get(JSON.stringify(queryKey)), isError: false }),
  useQueryClient: () => ({ invalidateQueries: () => {} }),
}));
vi.mock("../../modules/projekte/components/Checkliste.jsx", async (orig) => {
  const echt = await orig();
  const react = await import("react");
  return { default: (props) => { Q.checkliste = props; return react.createElement(echt.default, props); } };
});
vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));

await import("../../modules/phasec/PhaseCSchirme.jsx");
vi.resetModules();

const JAHR = String(new Date().getFullYear());
const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function wochen() {
  const b = emptyBlock();
  b.titles[0] = "Beispielbaustelle";
  b.days[0] = { ...b.days[0], uhrzeit: "06:00 - 14:30", kunde: "Musterkunde", anr: "A-9999" };
  b.pers = [mkPers()];
  b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Max Muster", abgerechnet: "", auto: "" };
  return [{ tag: "05.01-11.01.99", monday: new Date(2099, 0, 5).toISOString(), blocks: [b] }];
}
const KEY = "05.01-11.01.99|0";
function lesen() {
  Q.antworten.clear();
  Q.antworten.set(JSON.stringify(["akten", "raw"]), null);
  Q.antworten.set(JSON.stringify(["akten", "zaehler"]), null);
  Q.antworten.set(JSON.stringify(DOKUMENTE_QK), []);
  Q.antworten.set(JSON.stringify(["projekte"]), []);
}
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const warteBis = async (b, n = 600) => { for (let i = 0; i < n && !b(); i++) await pause(1); return b(); };

/** Le magasin comme supabase.js le sert ; ce que le profil n'a pas le droit d'écrire, la RLS le refuse (403). */
function welt(verboten = []) {
  const tisch = new Map(); const lager = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (lager.has(k) ? lager.get(k) : null), setItem: (k, v) => lager.set(k, String(v)), removeItem: (k) => lager.delete(k) });
  vi.stubGlobal("window", { addEventListener: () => {}, storage: {
    async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
    async set(key, value) {
      if (verboten.includes(key)) { const v = new Error("new row violates row-level security policy for table \"app_state\""); v.status = 403; v.code = "42501"; throw v; }
      const r = tisch.get(key); const v = (r ? r.version : 0) + 1; tisch.set(key, { value, version: v }); return { version: v };
    },
    subscribe() { return () => {}; },
  } });
  return { lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; } };
}

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); Q.antworten.clear(); Q.checkliste = null; });

describe("PARCOURS 089 · le Lagerist ouvre l'Akte d'un chantier depuis la Checkliste", () => {
  it("l'Akte naît, et le mot qui suit dit pourquoi la Checkliste n'est pas déposée — pas « Keine Berechtigung für dieses Dokument »", async () => {
    const U = welt(["state:dokumente"]);
    lesen();
    const toast = vi.fn();
    // La session du Lagerist, comme App.jsx la déclare : les gardes jugent le profil de la SESSION.
    const V = await import("../../lib/verlauf.js");
    V.setVerlaufAkteur({ name: "Beispiel Lager", rolle: "material", drole: "material" });
    const { default: PhaseCSchirme } = await import("../../modules/phasec/PhaseCSchirme.jsx");
    renderToStaticMarkup(createElement(PhaseCSchirme, {
      ziel: { schirm: PHASEC_SCHIRME.CHECKLISTE, baustelleKey: KEY },
      data: { weeks: wochen() }, drole: "material", akteur: "Beispiel Lager", schreibRechte: null, toast,
    }));
    const props = Q.checkliste;
    expect(typeof props.onAkteAnlegen, "le Lagerist a `akte` : le geste lui est offert").toBe("function");
    expect(props.onEntwurfSpeichern, "il n'a pas `dateien` : pas de dépôt").toBeUndefined();
    props.onAkteAnlegen(props.gruppe);
    expect(await warteBis(() => toast.mock.calls.length > 1), "deux mots : l'Akte, puis la Checkliste").toBe(true);
    await pause(30);
    const mots = toast.mock.calls.map((c) => String(c[0]));
    expect(mots[0]).toBe(`Akte angelegt: AKTE-${JAHR}-0001`);
    expect(U.lies("state:akten").eintraege, "l'Akte est bien écrite").toHaveLength(1);
    expect(U.lies("state:dokumente"), "aucune Checkliste n'est écrite pour lui").toBeNull();
    // LE ROUGE : le second mot.
    expect(mots[1], "un refus qui nomme un document invisible n'est pas compris").not.toBe("Keine Berechtigung für dieses Dokument");
    expect(mots[1], "le refus nomme le droit qui manque").toMatch(/Dateien & Postfach/);
  });
});
