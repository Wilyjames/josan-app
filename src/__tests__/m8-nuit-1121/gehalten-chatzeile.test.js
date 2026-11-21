// ============================================================
//  M8.planung · nuit 21.11.2026 · lot n°198 — LE REFUS GARDÉ ÉCRIT SA LIGNE DE CHAT AU POSTFACH DE LA DISPOSITION.
//
//  MaPlan.jsx, geste `antworte` : la ligne « ✕ ABGELEHNT · <Baustelle> · <Tag> <Datum>: <Grund> » (state:msgs,
//  rd:false, rm:true : « à traiter » au Postfach de la Disposition) est ajoutée dans le `try`, APRÈS
//  `await best.antworten`. Un refus GARDÉ en file (Kollision veraltet, n°72) passe par le `catch` : la ligne
//  n'était jamais écrite. Sous la clé neuve `bestaetigung:gehalten_chatzeile_1121` (AUS = aujourd'hui), le
//  `catch` l'ajoute pour un refus gardé — la MÊME ligne qu'en ligne.
//  Le geste est EXÉCUTÉ tel qu'il est écrit dans MaPlan.jsx (idiome du banc du n°97 : pas de DOM au dépôt),
//  avec le vrai juge de la réponse gardée (kollisionGehalten.js) et la file tenue par le banc.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";

const FILE = { liste: [], eintrag: null };
vi.mock("../../lib/storage.js", async (orig) => { const S = await orig(); return { ...S,
  ausstehendeSchreibungen: () => FILE.liste, ausstandEintrag: (k) => (k === "state:conf2" ? FILE.eintrag : null) }; });

import * as K from "../../modules/bestaetigung/kollisionGehalten.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import { DAYS, dateLabel, dayDate } from "../../lib/dates.js";
import { WARTET_TEXT, wartetInSchlange } from "../../lib/ehrlicheRueckmeldung.js";

const SRC = path.resolve(__dirname, "../..");
const CLE = "bestaetigung:gehalten_chatzeile_1121";
const TAG = "07.12-13.12.26";
const WEEK = { tag: TAG, monday: "2026-12-07" };
const NAME = "Erika Muster";
const E2 = { tag: 3, block: 0, pi: 1, baustelle: "ERFUNDEN-NORD", name: NAME, maId: "M1" };
const W = wKey(TAG, NAME);
const kollision = () => Object.assign(new Error("Kollision (veraltet): state:conf2"), { kollision: true });
const gehalten = (status) => {
  FILE.liste = [{ key: "state:conf2", ts: 1, grund: "kollision", wartetAufBestaetigung: false, nurImSpeicher: false }];
  FILE.eintrag = { grund: "kollision", teilVersuche: 0, server: null, alle: [],
    json: JSON.stringify({ [W]: { schichten: { "b0:t3:p1": { st: status, ts: "2026-12-09T05:12:00.000Z" } } } }) };
};
const karte = (wert) => schalterLeserSetzen(() => (wert === undefined ? {} : { [CLE]: wert }));

/** `antworte` lu dans MaPlan.jsx, exécuté avec ses dépendances ; rend { rendu, msgs, toasts }. */
async function antworte(status, grund, tuer) {
  const maplan = fs.readFileSync(path.join(SRC, "modules/ma/MaPlan.jsx"), "utf8");
  const a = maplan.indexOf("const antworte=async(e2,status,grund)=>{"); const b = maplan.indexOf("  // n°118 : même rafale possible ici", a);
  const src = maplan.slice(a + "const antworte=".length, b).trim().replace(/;$/, "");
  const msgs = []; const toasts = [];
  const deps = { nurLesen: false, sperrHinweis: () => "gesperrt", wocheFreigegeben: true, BST_SPERRE: { plan: "x" }, tt: (x) => x,
    bstLaufend: { current: new Set() }, setBstBusy: () => {}, best: { antworten: async () => { if (tuer) throw tuer; } },
    week: WEEK, dayDate, DAYS, dateLabel, uid: () => "ID", me: { id: "M1" }, name: NAME,
    setMsgs: (fn) => { msgs.splice(0, msgs.length, ...fn(msgs.slice())); },
    toast: (...x) => toasts.push(x), wartetInSchlange, CONF2_KEY: "state:conf2", WARTET_TEXT,
    antwortFehlerMeldung: K.antwortFehlerMeldung, antwortGehalten: K.antwortGehalten, gehaltenChatzeileAn: K.gehaltenChatzeileAn || (() => false) };
  const fn = new Function(...Object.keys(deps), `"use strict"; return (${src});`)(...Object.values(deps));
  const rendu = await fn(E2, status, grund);
  return { rendu, msgs: msgs.map(({ ts, ...m }) => ({ ...m, ts: typeof ts })), toasts };
}

beforeEach(() => { FILE.liste = []; FILE.eintrag = null; karte(undefined); });

describe("lot n°198 — la ligne de chat « ✕ ABGELEHNT » du refus GARDÉ", () => {
  it("TÉMOIN — EN LIGNE : le refus écrit sa ligne (rd:false, rm:true), texte du jour et du motif", async () => {
    const r = await antworte("abgelehnt", "krank", null);
    expect(r.rendu).toBe(true);
    expect(r.msgs).toEqual([{ id: "ID", maId: "M1", name: NAME, from: "ma", topic: "allgemein",
      text: `✕ ABGELEHNT · ERFUNDEN-NORD · ${DAYS[3]} ${dateLabel(dayDate("2026-12-07", 3))}: krank`, ts: "string", rd: false, rm: true }]);
  });

  it("clé AUS (aujourd'hui) : refus GARDÉ → phrase d'attente, AUCUNE ligne de chat", async () => {
    gehalten("abgelehnt");
    const r = await antworte("abgelehnt", "krank", kollision());
    expect([r.rendu, r.msgs, r.toasts]).toEqual([false, [], [[WARTET_TEXT]]]);
  });

  it("clé « an » : refus GARDÉ → la MÊME ligne qu'en ligne, une fois ; la phrase d'attente reste", async () => {
    karte("an");
    const enLigne = (await antworte("abgelehnt", "krank", null)).msgs;
    gehalten("abgelehnt");
    const r = await antworte("abgelehnt", "krank", kollision());
    expect(r.rendu).toBe(false);                                                  // l'appelant garde le chemin du n°72
    expect(r.msgs).toEqual(enLigne);
    expect(r.toasts).toEqual([[WARTET_TEXT]]);
  });

  it("clé « an » : « bestätigt » gardé, Kollision NON gardée, refus du serveur → aucune ligne (comme aujourd'hui)", async () => {
    karte("an");
    gehalten("bestaetigt");
    expect((await antworte("bestaetigt", null, kollision())).msgs).toEqual([]);
    FILE.liste = []; FILE.eintrag = null;
    expect((await antworte("abgelehnt", "krank", kollision())).msgs).toEqual([]);
    gehalten("abgelehnt");
    expect((await antworte("abgelehnt", "krank", Object.assign(new Error("Keine Berechtigung"), { status: 403 }))).msgs).toEqual([]);
  });

  it("TÉMOIN des cartes : absente, \"\", \"aus\", \"ein\", true, \"AN\" → AUS ; \"an\" seul allume", () => {
    expect(K.GEHALTEN_CHATZEILE_SCHALTER).toBe(CLE);
    for (const wert of [undefined, "", "aus", "ein", true, "AN"]) { karte(wert); expect([wert, K.gehaltenChatzeileAn()]).toEqual([wert, false]); }
    karte("an"); expect(K.gehaltenChatzeileAn()).toBe(true);
  });
});
