// ============================================================
//  T10 · 24.10.2026 — LA TANKANFRAGE REDEMANDAIT UNE BESTÄTIGUNG DÉJÀ DONNÉE.
//
//  Mot de Proprietaire, 24.10 : « les Baustellen déjà bestätigt redemandent une
//  neue Bestätigung .. et [ça] fait pareil dans les Anfragen des carburants ».
//
//  Même cause racine que `bestaetigung/__tests__/t10-bestaetigung-selbstkipp`,
//  et AUCUN défaut propre au module Kraftstoff : le circuit carburant est un
//  LECTEUR de la carte des confirmations.
//    · `hooks.js:327,366` — `useMeineSchichten` lit `wochenStatus(week, conf,
//      conf2)` et en tire `bestaetigt: bst === "bestaetigt"` ; faux, l'écran
//      pose « ⛔ nicht bestätigt », grise la Schicht et propose
//      « Zur Bestätigung » (KraftstoffAnfrage.jsx:625-668).
//    · `repository.js:413-429` — `torPruefen` (porte n°245 ② du Bloc 17)
//      refuse l'envoi : « Erst bestätigen, dann Kraftstoff anfragen ».
//  Donc : l'effet A2 de `App.jsx:7653` rebascule en « pendeln » la Schicht que
//  le MA vient de confirmer (il repartait sur la simple référence du
//  `statusMap` reconstruit par sa propre réponse), la carte est ÉCRITE, et le
//  carburant — qui la relit — redemande la confirmation qui vient d'être
//  donnée. Un seul défaut, deux écrans qui le disent.
//
//  Ce banc le prouve par la porte RÉELLE du magasin carburant : rouge sur
//  71d168f34 (la demande est refusée après coup), vert avec la correction ①.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { weekEinsaetze, setBestaetigungsTor, emptyBlock } from "../../../lib/woche.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { bestaetigungRepository, rueckRepository, CONF_KEY, CONF2_KEY } from "../../bestaetigung/repository.js";
import { wochenStatus } from "../../bestaetigung/logic.js";
import { kraftstoffRepository } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { dayDate, isoDay } from "../../../lib/dates.js";

const TAG = "17.08-23.08.26";
const MONDAY = "2026-08-17";
const MA = "T10-TANK-MA";
const MA_ID = "P-T10-TANK";
const DO = 3;

function woche() {
  const b = emptyBlock();
  b.titles = Array(7).fill("");
  b.titles[DO] = "P-T10-BAU";
  b.addr = "Bahnhofstr. 5, 67346 Speyer";
  b.days[DO].uhrzeit = "09:00-17:00";
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "", abgerechnet: "" })) }];
  b.pers[0].perDay[DO].gemeldet = MA;
  return { tag: TAG, monday: MONDAY, blocks: [b] };
}

/** La porte de confirmation doit être armée avant de lire le plan
 *  (`setBestaetigungsTor` via `kv.list`) : sans elle, `wirk.zaehlt` est faux
 *  et la Schicht n'existe pour personne. C'est l'idiome de la maison. */
const einsaetzeMitTor = async () => {
  await bestaetigungRepository.list(TAG);
  return weekEinsaetze(await planungRepository.readWeek(TAG));
};
const amTag = async (d) => (await einsaetzeMitTor()).filter((e) => e.name === MA).find((e) => e.tag === d);
const bestaetige = (e) => bestaetigungRepository.antwort({
  tag: TAG, name: MA, schichtKey: `b${e.block}:t${e.tag}:p${e.pi}`,
  status: "bestaetigt", snap: null, quelle: "app" });

const alsAnfrage = (e, extra = {}) => ({
  maId: MA_ID, name: MA, schichtId: e.id,
  baustellen: [{ schichtId: e.id, baustelle: e.baustelle, primaer: true }],
  startAdresse: "Bahnhofstr. 5, 67346 Speyer",
  zielAdresse: "Hauptstr. 12, 68159 Mannheim",
  betragVorschlag: 8.62, ...extra,
});

// ------------------------------------------------------------
//  L'effet A2 de App.jsx, lu dans la source — même lecture que le banc
//  `bestaetigung/__tests__/t10-bestaetigung-selbstkipp.test.js`, pour que ce
//  banc-ci mesure la VRAIE liste de dépendances et non une copie.
// ------------------------------------------------------------
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const A2_RUF = "rueckRepository.abwesenheitAbgleichen({week,istAbwesend,maId})";

function a2Dependencies() {
  const i = APP.indexOf(A2_RUF);
  expect(i, "l'effet A2 doit rester reconnaissable dans App.jsx").toBeGreaterThan(0);
  const m = /\},\[([^\]]*)\]\);/.exec(APP.slice(i));
  expect(m, "la liste des dépendances de l'effet A2 doit se lire").toBeTruthy();
  return m[1].split(",").map((s) => s.trim()).filter(Boolean);
}

function wertVon(token, u) {
  switch (token) {
    case "week&&week.tag": return u.week && u.week.tag;
    case "best.statusMap": return u.best.statusMap;
    case "best.laedt": return u.best.laedt;
    case "abs": return u.abs;
    case "verf": return u.verf;
    case "nurLesen": return u.nurLesen;
    case "automatik": return true;   // 23.12 · C4-ABNAHME-3 : la carte des réglages est lue
    default: throw new Error(`T10 : dépendance inconnue dans l'effet A2 — ${token}`);
  }
}

const istAbwesendVon = (abs, verf) => (name, id, isoTag) => {
  if (!isoTag) return null;
  const a = abs.get(`${name}|${isoTag}`);
  if (a) return a;
  const v = id && verf && verf[id] && verf[id][isoTag];
  return v === "nein" ? "nicht verfügbar" : null;
};

/** UN rendu du planning : la query est relue (statusMap NEUF), puis l'effet
 *  A2 repart si et seulement si les dépendances de App.jsx ont changé. */
const rendern = async (u) => {
  const { conf, conf2 } = await bestaetigungRepository.list(u.week.tag);
  u.best = { ...u.best, statusMap: wochenStatus(u.week, conf, conf2) };
  const sig = a2Dependencies().map((t) => wertVon(t, u));
  const geaendert = !u.sig || u.sig.length !== sig.length
    || sig.some((v, i) => !Object.is(v, u.sig[i]));
  u.sig = sig;
  if (!geaendert) return { gelaufen: false };
  if (u.nurLesen || !u.week || !u.week.tag || u.best.laedt) return { gelaufen: true, r: null };
  return { gelaufen: true, r: await rueckRepository.abwesenheitAbgleichen({
    week: u.week, maId: (n) => (n === MA ? MA_ID : null),
    istAbwesend: istAbwesendVon(u.abs, u.verf) }) };
};

const statusVon = async (w, id) => {
  const { conf, conf2 } = await bestaetigungRepository.list(w.tag);
  return (wochenStatus(w, conf, conf2).get(id) || { st: "offen" }).st;
};

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  setVerlaufAkteur({ name: "Proprietaire", rolle: "Administrator" });
  setBestaetigungsTor(null);
  await planungRepository.writeWeek(TAG, woche());
  MEM[CONF_KEY] = {};
  MEM[CONF2_KEY] = {};
});

describe("T10 · le carburant ne redemande pas une Bestätigung déjà donnée", () => {
  it("la porte du Bloc 17 reste OUVERTE après le rendu que la confirmation déclenche", async () => {
    const e0 = await amTag(DO);
    expect(e0.unbestaetigt, "au départ, la Schicht n'est pas confirmée").toBe(true);
    const week = await planungRepository.readWeek(TAG);
    const isoTag = isoDay(dayDate(week.monday, DO));
    // L'incohérence de production : une indisponibilité est DÉJÀ enregistrée
    // pour ce jour-là, et la Zuweisung a été planifiée quand même.
    const u = { week, abs: new Map(), verf: { [MA_ID]: { [isoTag]: "nein" } },
      nurLesen: false, best: { statusMap: null, laedt: false }, sig: null };
    await rendern(u); // chargement du planning

    // Le MA confirme sa Schicht, puis demande son carburant : la porte passe.
    await bestaetige(e0);
    const e = await amTag(DO);
    expect(e.unbestaetigt, "la confirmation est prise").toBeFalsy();
    const a = await kraftstoffRepository.einreichen(alsAnfrage(e));
    expect(a.schichtId).toBe(e.id);

    // Le rendu que sa propre réponse déclenche (statusMap reconstruit).
    const nach = await rendern(u);

    // CE QUE LE MA VIVAIT, dans ses mots : la Baustelle déjà bestätigt
    // redemandait une neue Bestätigung — et le carburant avec elle.
    expect(await statusVon(week, e.id),
      "une confirmation donnée ne se redemande pas").toBe("bestaetigt");
    const e2 = await amTag(DO);
    expect(e2.unbestaetigt, "l'écran ne repose pas la question").toBeFalsy();
    await expect(kraftstoffRepository.einreichen(alsAnfrage(e2, { betragVorschlag: 9.1 })),
      "et la porte du carburant ne réclame pas une Bestätigung déjà donnée")
      .resolves.toBeTruthy();
    // Et la raison, une fois le symptôme nommé.
    expect(nach.gelaufen, "le refetch de sa confirmation ne relance pas l'abgleich").toBe(false);
  });

  it("la porte se REFERME quand elle doit : une indisponibilité posée APRÈS la confirmation", async () => {
    const e0 = await amTag(DO);
    const week = await planungRepository.readWeek(TAG);
    const isoTag = isoDay(dayDate(week.monday, DO));
    const u = { week, abs: new Map(), verf: {}, nurLesen: false,
      best: { statusMap: null, laedt: false }, sig: null };
    await rendern(u);
    await bestaetige(e0);
    await rendern(u);
    expect(await statusVon(week, e0.id)).toBe("bestaetigt");

    // La Disposition saisit l'indisponibilité : vrai changement de `verf`.
    u.verf = { [MA_ID]: { [isoTag]: "nein" } };
    const nach = await rendern(u);
    expect(nach.gelaufen).toBe(true);
    expect(nach.r.faelle, "le conflit est documenté").toHaveLength(1);
    expect(await statusVon(week, e0.id), "le vert devenu faux repasse pendeln").toBe("pendeln");
    // Et le Bloc 17 refuse de nouveau, avec son motif — la porte n'a pas été
    // désarmée, seul l'instant où elle juge a changé.
    const e = await amTag(DO);
    await expect(kraftstoffRepository.einreichen(alsAnfrage(e, { betragVorschlag: 7.4 })))
      .rejects.toThrow(/Erst bestätigen, dann Kraftstoff anfragen/);
  });
});
