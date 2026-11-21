// ============================================================
//  M8.planung · nuit 21.11.2026 · lot n°72 — LA RÉPONSE GARDÉE N'EST PAS UN ÉCHEC (l'écran).
//
//  Mesure n°66 (C) : la 2e réponse hors ligne lève « Kollision (veraltet): state:conf2 », mais la saisie est
//  gardée dans la file (grund « kollision ») et part au retour du réseau. L'écran annonçait un échec et
//  remettait la Schicht « offen ».
//   A. SANS clé — MaPlan.jsx dit la phrase d'attente de la maison quand la réponse est gardée ; toute autre
//      erreur garde sa phrase (toast d'erreur, texte de l'erreur).
//   B. SOUS CLÉ `bestaetigung:kollision_gehalten_1121` (AUS) — le VRAI crochet (hooks.js) ne remet pas
//      l'affichage d'avant quand la réponse est gardée. AUS = l'affichage d'aujourd'hui.
//  Le monde réel (file, tunnel, serveur) est au banc kollision-gehalten-pglite.test.js. Données inventées.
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
  schichtBestaetigen: async () => {
    tuer.beimAufruf = structuredClone(queryClient.getQueryData(QK) ?? null);
    if (tuer.fehler) throw tuer.fehler;
    return { auswirkungen: null };
  } }));
// La file hors ligne, telle que lib/storage.js la rend (lecture seule) : `liste` = ausstehendeSchreibungen(), `eintrag` = ausstandEintrag(clé).
const FILE = { liste: [], eintrag: null };
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()),
  ausstehendeSchreibungen: () => FILE.liste, ausstandEintrag: (k) => (k === "state:conf2" ? FILE.eintrag : null) }));

import { queryClient } from "../../data/queryClient.js";
import { useBestaetigung } from "../../modules/bestaetigung/hooks.js";
import { wKey, sKey } from "../../modules/bestaetigung/logic.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { WARTET_TEXT } from "../../lib/ehrlicheRueckmeldung.js";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const SCHALTER = "bestaetigung:kollision_gehalten_1121";
const WEEK = { tag: "07.12-13.12.26", monday: "2026-12-07", blocks: [] };
const NAME = "Erika Muster";
const E1 = { id: "b0:t2:p1", block: 0, tag: 2, pi: 1, name: NAME, baustelle: "ERFUNDEN-NORD", von: "07:00", bis: "15:00" };
const E2 = { id: "b0:t3:p1", block: 0, tag: 3, pi: 1, name: NAME, baustelle: "ERFUNDEN-NORD", von: "07:00", bis: "15:00" };
const QK = ["bestaetigung", WEEK.tag];
const W = wKey(WEEK.tag, NAME);
const st = (d, e) => d && d.conf2 && d.conf2[W] && d.conf2[W].schichten[sKey(e)] && d.conf2[W].schichten[sKey(e)].st;
const VORHER = () => ({ conf: {}, conf2: { [W]: { schichten: { [sKey(E1)]: { st: "bestaetigt" }, [sKey(E2)]: { st: "offen" } } } } });
const kollision = () => { const k = new Error("Kollision (veraltet): state:conf2"); k.kollision = true; return k; };
/** La file garde la saisie « kollision » qui porte la réponse `status` à E2. */
const gehalten = (status = "bestaetigt", mehr = {}) => {
  FILE.liste = [{ key: "state:conf2", ts: 1, grund: "kollision", wartetAufBestaetigung: false, nurImSpeicher: false, ...mehr }];
  FILE.eintrag = { grund: "kollision", teilVersuche: 0, server: null, alle: [],
    json: JSON.stringify({ [W]: { schichten: { [sKey(E1)]: { st: "bestaetigt" }, [sKey(E2)]: { st: status } } } }) };
};
const karte = (wert) => schalterLeserSetzen(() => (wert === undefined ? {} : { [SCHALTER]: wert }));
/** Le geste par le vrai crochet ; rend l'affichage (statut de E2) vu par la porte, puis après le refus. */
async function geste(status = "bestaetigt") {
  const vorher = VORHER(); zustand.daten = vorher; queryClient.setQueryData(QK, vorher);
  let fehler = null;
  // eslint-disable-next-line react-hooks/rules-of-hooks -- banc : React est simulé (vi.mock plus haut), le crochet s'appelle comme une fonction
  try { await useBestaetigung(WEEK, NAME).antworten(E2, status, status === "abgelehnt" ? "krank" : null); } catch (e) { fehler = e; }
  return { fehler, beimAufruf: st(tuer.beimAufruf, E2), danach: st(queryClient.getQueryData(QK), E2), unveraendert: JSON.stringify(queryClient.getQueryData(QK)) === JSON.stringify(VORHER()) };
}

beforeEach(() => { queryClient.clear(); tuer.fehler = null; tuer.beimAufruf = null; zustand.daten = undefined; FILE.liste = []; FILE.eintrag = null; karte(undefined);
  vi.spyOn(queryClient, "invalidateQueries").mockImplementation(() => Promise.resolve()); });

describe("lot n°72 · B — l'affichage après une réponse GARDÉE (vrai crochet useBestaetigung.antworten)", () => {
  it("clé AUS (absente) : l'affichage d'avant est remis — comme aujourd'hui", async () => {
    gehalten(); tuer.fehler = kollision();
    const r = await geste();
    expect(r.fehler).toBe(tuer.fehler);
    expect(r.beimAufruf).toBe("bestaetigt");          // le clic se voit avant la réponse du magasin (R34 · B4)
    expect([r.danach, r.unveraendert]).toEqual(["offen", true]);
  });
  it("clé « an » : la réponse gardée RESTE affichée (la Schicht reste répondue), l'erreur remonte toujours", async () => {
    karte("an"); gehalten(); tuer.fehler = kollision();
    const r = await geste();
    expect(r.fehler).toBe(tuer.fehler);               // l'appelant garde son toast
    expect(r.danach).toBe("bestaetigt");
  });
  it("clé « an », refus gardé aussi (« abgelehnt » en file) : reste affiché « abgelehnt »", async () => {
    karte("an"); gehalten("abgelehnt"); tuer.fehler = kollision();
    expect((await geste("abgelehnt")).danach).toBe("abgelehnt");
  });
  it("témoin des cartes : absente, \"\", \"aus\", \"ein\", true, \"AN\" → AUS (affichage remis) ; « an » seul allume", async () => {
    for (const wert of [undefined, "", "aus", "ein", true, "AN"]) {
      karte(wert); gehalten(); tuer.fehler = kollision();
      const r = await geste();
      expect([wert, r.danach, r.unveraendert]).toEqual([wert, "offen", true]);
    }
    karte("an"); gehalten(); tuer.fehler = kollision();
    expect((await geste()).danach).toBe("bestaetigt");
    schalterLeserSetzen(() => { throw new Error("Karte unlesbar"); }); gehalten(); tuer.fehler = kollision();
    expect((await geste()).danach).toBe("offen");     // carte illisible = AUS
  });
  it("clé « an », témoins : toute AUTRE erreur remet l'affichage d'avant", async () => {
    const faelle = {
      "Kollision sans saisie en file": () => { tuer.fehler = kollision(); },
      "Kollision, la file porte une AUTRE réponse (« offen » pour cette Schicht)": () => { gehalten("offen"); tuer.fehler = kollision(); },
      "Kollision, la file porte un autre statut que le geste": () => { gehalten("abgelehnt"); tuer.fehler = kollision(); },
      "Kollision, saisie GARÉE (attend une décision)": () => { gehalten("bestaetigt", { wartetAufBestaetigung: true, geparkt: { ursache: "regel" } }); tuer.fehler = kollision(); },
      "Kollision, saisie en file « netz »": () => { gehalten("bestaetigt", { grund: "netz" }); tuer.fehler = kollision(); },
      "Kollision, saisie « verweigert »": () => { gehalten(); FILE.eintrag.grund = "verweigert"; FILE.liste[0].grund = "verweigert"; tuer.fehler = kollision(); },
      "refus 403 (pas une Kollision), même avec une saisie gardée": () => { gehalten(); tuer.fehler = Object.assign(new Error("Keine Berechtigung — fremder Eintrag wird nicht verändert"), { status: 403 }); },
      "erreur inconnue": () => { gehalten(); tuer.fehler = new Error("Failed to fetch"); },
      "file illisible (json cassé)": () => { gehalten(); FILE.eintrag.json = "{"; tuer.fehler = kollision(); },
    };
    for (const [fall, stellen] of Object.entries(faelle)) {
      FILE.liste = []; FILE.eintrag = null; karte("an"); stellen();
      const r = await geste();
      expect([fall, r.fehler === tuer.fehler, r.danach, r.unveraendert]).toEqual([fall, true, "offen", true]);
    }
  });
});

describe("lot n°72 · A — le toast (sans clé) : antwortFehlerMeldung, et son branchement dans MaPlan.jsx", () => {
  const laden = () => import("../../modules/bestaetigung/kollisionGehalten.js");
  it("réponse gardée → la phrase d'attente de la maison, toast neutre — clé AUS comme « an »", async () => {
    const { antwortFehlerMeldung } = await laden();
    for (const wert of [undefined, "an"]) {
      karte(wert); gehalten();
      expect(antwortFehlerMeldung(kollision(), WEEK, E2, "bestaetigt")).toEqual(["Noch nicht gesendet — wird übertragen, sobald wieder Netz da ist."]);
    }
    expect(WARTET_TEXT).toBe("Noch nicht gesendet — wird übertragen, sobald wieder Netz da ist.");
  });
  it("toute autre erreur reste un toast d'erreur ; depuis le n°98 la Kollision non gardée et le refus 403 sont dits au travailleur, le refus du métier garde son texte", async () => {
    const PLAN_GEAENDERT = "Ihre Antwort wurde nicht übernommen, weil der Plan inzwischen geändert wurde — bitte neu ansehen.";
    const { antwortFehlerMeldung } = await laden();
    const k = kollision();
    expect(antwortFehlerMeldung(k, WEEK, E2, "bestaetigt")).toEqual([PLAN_GEAENDERT, "err"]);                    // Kollision sans saisie gardée
    gehalten("offen");
    expect(antwortFehlerMeldung(k, WEEK, E2, "bestaetigt")).toEqual([PLAN_GEAENDERT, "err"]);                    // la file ne porte pas la réponse
    gehalten("bestaetigt", { wartetAufBestaetigung: true });
    expect(antwortFehlerMeldung(k, WEEK, E2, "bestaetigt")).toEqual([PLAN_GEAENDERT, "err"]);                    // garée : elle attend une décision, pas le réseau
    gehalten();
    const refus = new Error("Keine Berechtigung — fremder Eintrag wird nicht verändert");
    expect(antwortFehlerMeldung(refus, WEEK, E2, "bestaetigt")).toEqual(["Keine Berechtigung — diese Schicht gehört nicht zu Ihnen. Bitte die Einsatzplanung fragen.", "err"]);            // refus 403
    expect(antwortFehlerMeldung(new Error("Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung."), WEEK, E2, "bestaetigt"))
      .toEqual(["Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung.", "err"]);         // refus du métier
    expect(antwortFehlerMeldung(k, WEEK, E1, "abgelehnt")).toEqual([PLAN_GEAENDERT, "err"]);                     // une autre Schicht, un autre statut
  });
  it("MaPlan.jsx : le geste de la Schicht passe par antwortFehlerMeldung ; le texte d'attente n'a pas de 2e copie", () => {
    const maplan = fs.readFileSync(path.join(SRC, "modules/ma/MaPlan.jsx"), "utf8");
    expect(/catch\(err\)\{(if\(status==="abgelehnt"&&gehaltenChatzeileAn\(\)&&antwortGehalten\(err,week,e2,status\)\)\{[^\n]*?\}\]\);\})?toast\(\.\.\.antwortFehlerMeldung\(err,week,e2,status\)\);return false;\}/.test(maplan)).toBe(true);   // n°198 : la ligne de chat du refus gardé (sous clé) peut précéder le toast
    expect(maplan.includes('catch(err){toast(err.message,"err");return false;}')).toBe(false);
    const modul = fs.readFileSync(path.join(SRC, "modules/bestaetigung/kollisionGehalten.js"), "utf8");
    expect(modul).toContain('import { WARTET_TEXT } from "../../lib/ehrlicheRueckmeldung.js"');
    expect(modul).not.toContain("Noch nicht gesendet");
  });
});
