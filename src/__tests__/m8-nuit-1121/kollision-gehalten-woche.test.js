// ============================================================
//  M8.planung · nuit 21.11.2026 · lot n°97 (n°72-bis) — LA RÉPONSE GARDÉE N'EST PAS UN ÉCHEC, AUSSI POUR
//  « GANZE WOCHE BESTÄTIGEN » ET POUR LA RÉPONSE DONNÉE PAR LA CLOCHE DU MITARBEITER.
//
//  Le n°72 a couvert le geste d'UNE Schicht sur la carte du plan. Restaient, avec le même défaut :
//   · MaPlan.jsx `wocheOk` + hooks.js `wocheBestaetigen` : la semaine entière confirmée dans un tunnel après une
//     1re réponse lève « Kollision (veraltet) » alors que la saisie est GARDÉE en file ; l'écran disait
//     « Daten wurden zwischenzeitlich geändert … » (toast d'erreur) et remettait l'affichage d'avant ;
//   · la cloche du Mitarbeiter (legacy/App.jsx, `onAction`) : le catch disait l'échec pour une réponse gardée, et
//     le toast de succès annonçait « ✓ Abgelehnt — die Einsatzplanung wurde informiert » sans regarder la file.
//  Même partage qu'au n°72 : le TOAST sans clé (la phrase d'attente de la maison), l'AFFICHAGE gardé sous la
//  MÊME clé `bestaetigung:kollision_gehalten_1121` (AUS).
//  Le monde réel de la Kollision (file, tunnel, serveur) est au banc kollision-gehalten-pglite. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, default: R, useRef: (v) => ({ current: v }), useState: (v) => [typeof v === "function" ? v() : v, () => {}],
    useEffect: () => {}, useMemo: (fn) => fn() };
});
const zustand = { daten: undefined };
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => ({ data: zustand.daten, isLoading: false }) }));
const tuer = { fehler: null, beimAufruf: null };
vi.mock("../../modules/bestaetigung/befehle.js", async (orig) => ({ ...(await orig()),
  wocheBestaetigen: async () => {
    tuer.beimAufruf = structuredClone(queryClient.getQueryData(QK) ?? null);
    if (tuer.fehler) throw tuer.fehler;
    return { auswirkungen: null };
  } }));
// Le juge de la liste (wochenplanListe) est tenu par le banc : les deux Schichten ouvertes de la semaine ; l'acte (wochenplanBestaetigen) est le vrai.
vi.mock("../../modules/bestaetigung/wochenplanBestaetigen.js", async (orig) => ({ ...(await orig()),
  wochenplanListe: () => ({ faellige: [E1, E2], aktualisiert: [] }) }));
const FILE = { liste: [], eintrag: null };
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()),
  ausstehendeSchreibungen: () => FILE.liste, ausstandEintrag: (k) => (k === "state:conf2" ? FILE.eintrag : null) }));

import { queryClient } from "../../data/queryClient.js";
import { useBestaetigung } from "../../modules/bestaetigung/hooks.js";
import { wKey, sKey } from "../../modules/bestaetigung/logic.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const SCHALTER = "bestaetigung:kollision_gehalten_1121";
const WARTET = "Noch nicht gesendet — wird übertragen, sobald wieder Netz da ist.";
const PLAN_GEAENDERT = "Deine Antwort wurde nicht übernommen, weil der Plan inzwischen geändert wurde — bitte neu ansehen.";   // n°98
const FREMDE_SCHICHT = "Keine Berechtigung — diese Schicht gehört nicht zu dir. Bitte die Einsatzplanung fragen.";
const WEEK = { tag: "07.12-13.12.26", monday: "2026-12-07", blocks: [] };
const NAME = "Erika Muster";
const E1 = { id: "b0:t2:p1", block: 0, tag: 2, pi: 1, name: NAME, baustelle: "ERFUNDEN-NORD", von: "07:00", bis: "15:00" };
const E2 = { id: "b0:t3:p1", block: 0, tag: 3, pi: 1, name: NAME, baustelle: "ERFUNDEN-NORD", von: "07:00", bis: "15:00" };
const QK = ["bestaetigung", WEEK.tag];
const W = wKey(WEEK.tag, NAME);
const st = (d) => [E1, E2].map((e) => (d && d.conf2 && d.conf2[W] && d.conf2[W].schichten[sKey(e)] && d.conf2[W].schichten[sKey(e)].st) || null);
const VORHER = () => ({ conf: {}, conf2: { [W]: { schichten: { [sKey(E1)]: { st: "offen" }, [sKey(E2)]: { st: "offen" } } } } });
const kollision = () => Object.assign(new Error("Kollision (veraltet): state:conf2"), { kollision: true });
/** La file garde la saisie « kollision » qui porte `s1` pour E1 et `s2` pour E2. */
const gehalten = (s1 = "bestaetigt", s2 = "bestaetigt", mehr = {}) => {
  FILE.liste = [{ key: "state:conf2", ts: 1, grund: "kollision", wartetAufBestaetigung: false, nurImSpeicher: false, ...mehr }];
  FILE.eintrag = { grund: mehr.grund || "kollision", teilVersuche: 0, server: null, alle: [],
    json: JSON.stringify({ [W]: { schichten: { [sKey(E1)]: { st: s1 }, [sKey(E2)]: { st: s2 } } } }) };
};
const karte = (wert) => schalterLeserSetzen(() => (wert === undefined ? {} : { [SCHALTER]: wert }));
/** « Ganze Woche bestätigen » par le vrai crochet ; rend l'erreur, l'affichage vu par la porte, puis après le refus. */
async function geste() {
  const vorher = VORHER(); zustand.daten = vorher; queryClient.setQueryData(QK, vorher);
  let fehler = null;
  // eslint-disable-next-line react-hooks/rules-of-hooks -- banc : React est simulé (vi.mock plus haut), le crochet s'appelle comme une fonction
  try { await useBestaetigung(WEEK, NAME).wocheBestaetigen(); } catch (e) { fehler = e; }
  return { fehler, beimAufruf: st(tuer.beimAufruf), danach: st(queryClient.getQueryData(QK)) };
}
const laden = () => import("../../modules/bestaetigung/kollisionGehalten.js");

beforeEach(() => { queryClient.clear(); tuer.fehler = null; tuer.beimAufruf = null; zustand.daten = undefined; FILE.liste = []; FILE.eintrag = null; karte(undefined);
  vi.spyOn(queryClient, "invalidateQueries").mockImplementation(() => Promise.resolve()); });

describe("lot n°97 · la semaine entière GARDÉE (vrai crochet useBestaetigung.wocheBestaetigen)", () => {
  it("clé AUS (absente) : l'erreur remonte, MARQUÉE gardée (pour le toast) ; l'affichage d'avant est remis — comme aujourd'hui", async () => {
    gehalten(); tuer.fehler = kollision();
    const r = await geste();
    expect(r.fehler).toBe(tuer.fehler);
    expect(r.beimAufruf).toEqual(["bestaetigt", "bestaetigt"]);                   // le clic se voit avant la réponse du magasin
    expect(r.danach).toEqual(["offen", "offen"]);
    expect(r.fehler.wocheGehalten).toBe(true);
    expect((await laden()).wocheFehlerMeldung(r.fehler)).toEqual([WARTET]);       // la phrase de la maison, toast neutre — SANS clé
  });
  it("clé « an » : la semaine gardée RESTE affichée confirmée, l'erreur remonte toujours", async () => {
    karte("an"); gehalten(); tuer.fehler = kollision();
    const r = await geste();
    expect(r.fehler).toBe(tuer.fehler);
    expect(r.danach).toEqual(["bestaetigt", "bestaetigt"]);
    expect((await laden()).wocheFehlerMeldung(r.fehler)).toEqual([WARTET]);
  });
  it("témoin des cartes : absente, \"\", \"aus\", \"ein\", true, \"AN\" → AUS (affichage remis) ; « an » seul allume ; carte illisible = AUS", async () => {
    for (const wert of [undefined, "", "aus", "ein", true, "AN"]) {
      karte(wert); gehalten(); tuer.fehler = kollision();
      expect([wert, (await geste()).danach]).toEqual([wert, ["offen", "offen"]]);
    }
    karte("an"); gehalten(); tuer.fehler = kollision();
    expect((await geste()).danach).toEqual(["bestaetigt", "bestaetigt"]);
    schalterLeserSetzen(() => { throw new Error("Karte unlesbar"); }); gehalten(); tuer.fehler = kollision();
    expect((await geste()).danach).toEqual(["offen", "offen"]);
  });
  it("clé « an », témoins : toute AUTRE erreur remet l'affichage d'avant et garde sa phrase (toast d'erreur)", async () => {
    const { wocheFehlerMeldung } = await laden();
    const faelle = {
      "Kollision sans saisie en file": () => { tuer.fehler = kollision(); },
      "Kollision, la file ne porte qu'UNE des deux Schichten": () => { gehalten("bestaetigt", "offen"); tuer.fehler = kollision(); },
      "Kollision, saisie GARÉE (attend une décision)": () => { gehalten("bestaetigt", "bestaetigt", { wartetAufBestaetigung: true }); tuer.fehler = kollision(); },
      "Kollision, saisie en file « netz »": () => { gehalten("bestaetigt", "bestaetigt", { grund: "netz" }); tuer.fehler = kollision(); },
      "refus 403, même avec une saisie gardée": () => { gehalten(); tuer.fehler = Object.assign(new Error("Keine Berechtigung — fremder Eintrag wird nicht verändert"), { status: 403 }); },
      "erreur inconnue, même avec une saisie gardée": () => { gehalten(); tuer.fehler = new Error("Failed to fetch"); },
    };
    for (const [fall, stellen] of Object.entries(faelle)) {
      FILE.liste = []; FILE.eintrag = null; karte("an"); stellen();
      const r = await geste();
      expect([fall, r.fehler === tuer.fehler, r.danach, r.fehler.wocheGehalten === true]).toEqual([fall, true, ["offen", "offen"], false]);
      expect([fall, wocheFehlerMeldung(r.fehler)]).toEqual([fall, [tuer.fehler.kollision ? PLAN_GEAENDERT : tuer.fehler.status === 403 ? FREMDE_SCHICHT : fehlerKlartext(tuer.fehler.message), "err"]]);   // n°98 : les phrases au travailleur · J2 13.12 (Z1 d) : l'erreur inconnue passe par fehlerKlartext (la phrase que le toast montrait déjà)
    }
  });
});

describe("lot n°97 · le câblage des écrans (lu dans la source : pas de DOM au dépôt)", () => {
  it("MaPlan.jsx : « Ganze Woche bestätigen » passe par wocheFehlerMeldung ; plus de toast(err.message) nu dans wocheOk", () => {
    const maplan = fs.readFileSync(path.join(SRC, "modules/ma/MaPlan.jsx"), "utf8");
    const i = maplan.indexOf("const wocheOk=async()=>{"); const k = maplan.slice(i, maplan.indexOf("const[open,setOpen]", i));
    expect(k).toContain("catch(err){toast(...wocheFehlerMeldung(err));}");
    expect(k).not.toContain('catch(err){toast(err.message,"err");}');
  });
  it("la cloche du Mitarbeiter (legacy/App.jsx) : le succès regarde la file, le catch reconnaît la réponse gardée ; 22520 lignes", () => {
    const app = fs.readFileSync(path.join(SRC, "legacy/App.jsx"), "utf8");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    const i = app.indexOf("await bestaetigungRepository.antwort({tag:w.tag,name:e.name,maId:e.maId||null,monday:w.monday,"); const k = app.slice(i, i + 1400);
    expect(i).toBeGreaterThan(-1);
    expect(k).toContain('toast(wartetInSchlange("state:conf2")?tt(WARTET_TEXT):"✓ "+(kind==="ablehnen"?tt("Abgelehnt — die Einsatzplanung wurde informiert"):tt("Schicht bestätigt")));');
    expect(k).toContain('.catch((err)=>{try{err.gehalteneMeldung=antwortFehlerMeldung(err,w,e,kind==="ablehnen"?"abgelehnt":"bestaetigt");}catch{');
    expect(k).toContain('}catch(err){toast(...((err&&err.gehalteneMeldung)||[tt(err.message),"err"]));return false;}');
    expect(app).toContain('import { antwortFehlerMeldung } from "../modules/bestaetigung/kollisionGehalten.js";');
  });
  it("la cloche EXÉCUTÉE depuis App.jsx (onEntscheidung, idiome du banc R09 PORTE ⑤) : refus gardé → phrase d'attente ; Kollision non gardée → sa phrase en toast d'erreur ; 1re réponse en file → phrase d'attente, pas « informiert »", async () => {
    const app = fs.readFileSync(path.join(SRC, "legacy/App.jsx"), "utf8");
    const a = app.indexOf("onEntscheidung={"); const b = app.indexOf("onOpen={(n)=>{", a);
    const src = app.slice(a + "onEntscheidung={".length, b).trim().replace(/\}\}$/, "}");
    const { antwortFehlerMeldung } = await laden();
    const w = { tag: WEEK.tag, monday: WEEK.monday };
    const lauf = async ({ antwort, wartet = false }) => { const toasts = [];
      const deps = { nurLesen: false, sperrHinweis: () => {}, data: { weeks: [w] }, weekEinsaetze: () => [E2], gleicherName: (x, y) => x === y, selbstAntwortErlaubt: () => true,
        queryClient: { invalidateQueries: () => {} }, bestaetigungRepository: { antwort }, bstKey: sKey, bstSchnappschuss: () => ({}), bstAlleSchichten: () => [], name: NAME,
        tt: (x) => x, toast: (...t) => toasts.push(t), frage: async () => ({ ok: true, text: "krank" }),
        wartetInSchlange: () => wartet, WARTET_TEXT: WARTET, antwortFehlerMeldung,
        refusGlockeMsgsAn: () => false, abgelehntZeile: () => null, setMsgsSicht: () => {}, me: null };   // n°234 (v8f) : la ligne du refus au fil, clé AUS ici — les noms du bloc, inertes
      const fn = new Function(...Object.keys(deps), `"use strict"; return (${src});`)(...Object.values(deps));
      const r = await fn({ ziel: { weekTag: w.tag, block: E2.block, tag: E2.tag } }, "ablehnen", {});
      return { r, toasts }; };
    gehalten("bestaetigt", "abgelehnt"); const k = kollision();
    expect(await lauf({ antwort: async () => { throw k; } })).toEqual({ r: false, toasts: [[WARTET]] });
    FILE.liste = []; FILE.eintrag = null;
    expect(await lauf({ antwort: async () => { throw k; } })).toEqual({ r: false, toasts: [[PLAN_GEAENDERT, "err"]] });
    expect(await lauf({ antwort: async () => { throw new Error("Die Schicht ist vorbei"); } })).toEqual({ r: false, toasts: [["Die Schicht ist vorbei", "err"]] });
    expect(await lauf({ antwort: async () => ({}), wartet: true })).toEqual({ r: true, toasts: [[WARTET]] });
    expect(await lauf({ antwort: async () => ({}) })).toEqual({ r: true, toasts: [["✓ Abgelehnt — die Einsatzplanung wurde informiert"]] });
  });
  it("la cloche juge par la même fonction que la carte (n°72) : réponse gardée → phrase d'attente ; sinon [err.message, \"err\"]", async () => {
    const { antwortFehlerMeldung } = await laden();
    gehalten("bestaetigt", "abgelehnt");
    expect(antwortFehlerMeldung(kollision(), { tag: WEEK.tag, monday: WEEK.monday }, E2, "abgelehnt")).toEqual([WARTET]);
    const k = kollision(); FILE.liste = []; FILE.eintrag = null;
    expect(antwortFehlerMeldung(k, { tag: WEEK.tag }, E2, "abgelehnt")).toEqual([PLAN_GEAENDERT, "err"]);
  });
});
