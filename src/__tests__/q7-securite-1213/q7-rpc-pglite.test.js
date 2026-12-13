// ============================================================
//  Q7 · LES RPC, EXÉCUTÉES. Chaque fonction de public que `authenticated` peut exécuter (plus de 800) est appelée,
//  arguments NULL, par le compte connecté SANS profil (leer) et par le Mitarbeiter ma2, dans une transaction annulée,
//  sur une base où chaque table porte une ligne factice de ma1 :
//   ① aucune ne rend la ligne de ma1 (aucune fuite d'un autre Mitarbeiter) ;
//   ② aucune n'écrit, sauf la liste fermée ci-dessous (écritures annulées par la fonction elle-même, ou sa propre ligne) ;
//   ③ un refus est propre : un code SQLSTATE, jamais un plantage de la base.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { q7Welt, ausBild } from "./_q7.js";
import { fuellen } from "./_q7-fuellen.js";
import { rpcListe, rpcSonde } from "./_q7-rpc.js";

/** app_state_probe : écrit puis annule elle-même (sous-transaction, R3.2 « Schreibprobe ») — rien ne reste.
 *  ma_chat_status_setzen : le Mitarbeiter pose SON statut de chat (sa ligne, auth.uid()). */
const SCHREIBT_ERLAUBT = {
  leer: ["app_state_probe(text,text)", "app_state_probe(text,text,text[])"],
  ma2: ["app_state_probe(text,text)", "app_state_probe(text,text,text[])", "ma_chat_status_setzen(text,text,timestamp with time zone)"],
};
const WER = ["leer", "ma2"];
const ergebnis = {};
let liste;

beforeAll(async () => {
  let db = await q7Welt();
  await fuellen(db);
  liste = await rpcListe(db);
  const bild = await db.dumpDataDir("none");
  await db.close();
  db = null;
  let i = 0;
  for (const f of liste) {
    if (i++ % 25 === 0) { if (db) await db.close(); db = ausBild(bild); }
    ergebnis[f.sig] = {};
    for (const w of WER) {
      try { ergebnis[f.sig][w] = await rpcSonde(db, f, w); }
      catch (e) { ergebnis[f.sig][w] = { ok: false, code: "ABSTURZ", message: String(e.message || e).slice(0, 160) }; db = ausBild(bild); }
    }
  }
  if (db) await db.close();
}, 900000);

describe("Q7 · RPC appelées par le compte sans profil et par un Mitarbeiter", () => {
  it("plus de 800 RPC sondées", () => {
    expect(liste.length).toBeGreaterThanOrEqual(800);
  });

  it("① aucune RPC ne rend la ligne factice de ma1", () => {
    for (const w of WER) {
      const fuite = Object.keys(ergebnis).filter((s) => ergebnis[s][w].ok && ergebnis[s][w].marke);
      expect(fuite, `${w} reçoit la ligne de ma1 de`).toEqual([]);
    }
  });

  it("② aucune RPC n'écrit pour eux, hors la liste fermée", () => {
    for (const w of WER) {
      const schreibt = Object.keys(ergebnis).filter((s) => ergebnis[s][w].ok && ergebnis[s][w].schrieb).sort();
      expect(schreibt, `${w} écrit par`).toEqual(SCHREIBT_ERLAUBT[w].slice().sort());
    }
  });

  it("③ chaque refus est un code SQLSTATE propre ; aucun plantage", () => {
    for (const w of WER) {
      const kaputt = Object.keys(ergebnis).filter((s) => !ergebnis[s][w].ok && !/^[0-9A-Z]{5}$/.test(ergebnis[s][w].code));
      expect(kaputt.map((s) => `${s} : ${ergebnis[s][w].code} ${ergebnis[s][w].message || ""}`), w).toEqual([]);
    }
  });
});
