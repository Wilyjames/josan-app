// ============================================================
//  LAUF 4 · D2 — LE CONTRÔLE DU SOIR, JOUÉ POUR DE VRAI SUR CE QUE LA PORTE
//  ÉCRIT.
//
//  Ce banc est le COMPLÉMENT de `d2-zeitraum-verloren-beim-lot.test.js`, qui
//  prouve l'écriture et le lecteur du dossier LN. Il n'en répète rien : il
//  prend la ligne que `zeitraumZuordnen` écrit VRAIMENT (la forme vient de la
//  porte, pas de moi), la pose dans le monde de l'exemple, et fait tourner le
//  MOTEUR DES INVARIANTS dessus.
//
//  POURQUOI CE DÉTOUR EST LA SEULE PREUVE QUI VAILLE pour ce lecteur : sans
//  `zr_von` ni `zr_bis`, l'invariant `GESCHLOSSENER-MONAT-KEINE-SCHRIFT`
//  (`scripts/v10/lauf4/invarianten/pruefungen.mjs`, branche (c)) ne dit pas
//  « faux » — il SAUTE la ligne et reste vert sans l'avoir regardée. Un banc
//  qui lirait seulement le sidecar ne distinguerait pas « jugé et innocent »
//  de « jamais jugé ». Ici le verdict doit être ROUGE, et nommer la borne.
//
//  DEUX FENÊTRES D2 ONT ÉCRIT CE CORRECTIF EN PARALLÈLE, à la même ligne et à
//  la même condition. Rien n'a été forcé : le banc le plus riche est resté,
//  celui-ci ne garde que ce qu'il apportait de plus.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

// Les cloches sont interceptées : on veut les LIRE, pas les livrer.
const GESENDET = [];
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; } } };
});

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { rechnungRepository, RECHNUNG_ZUORDNUNG_KEY } =
  await import("../../modules/ln/rechnungRepository.js");
const { invariantenPruefen } = await import("../../../scripts/v10/lauf4/invarianten/index.mjs");
const { beispielWelt, TAG, WOCHE_TAG } =
  await import("../../../scripts/v10/lauf4/invarianten/beispielwelt.mjs");

const NR = "RK-2026-88";
const BETRAG = 1337.5;
const VON = "2026-10-15";
const KASTEN = "26.10-01.11.26|0";
const AKTEUR = "LN-Management";
const INVARIANT = "GESCHLOSSENER-MONAT-KEINE-SCHRIFT";

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  GESENDET.length = 0;
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

/** Le monde de l'exemple, dont la ligne de rattachement est REMPLACÉE par
 *  celle que la porte écrit vraiment. `ts` tombe entre la fermeture du mois
 *  (10:00) et sa réouverture (11:00). */
async function weltMitLotDerPorte(ts = `${TAG}T10:30:00.000Z`) {
  await rechnungRepository.zeitraumZuordnen({ keys: [KASTEN], nr: NR,
    betrag: BETRAG, von: VON, bis: TAG, akteur: AKTEUR,
    baustellen: ["VT2609-B01 Frankfurt"] });
  const rec = { ...(await S.sGet(RECHNUNG_ZUORDNUNG_KEY, {}))[KASTEN], ts };
  const w = beispielWelt();
  w.kv["state:rechnungzuordnung"] = { [`${WOCHE_TAG}|0`]: rec };
  return { w, rec };
}

const urteil = (w) => invariantenPruefen(w, { nur: [INVARIANT] }).ergebnisse[0];

describe("le contrôle du soir juge enfin un rattachement par période", () => {
  it("la ligne que la porte écrit porte bien les deux bornes", async () => {
    const { rec } = await weltMitLotDerPorte();
    expect(rec.zeitraum, "la période est annoncée").toBe(true);
    expect(rec.zr_von).toBe(VON);
    expect(rec.zr_bis, "la fin de la période, celle qui manquait").toBe(TAG);
    expect(rec.von, "`von` reste l'acteur, le mot à deux sens").toBe(AKTEUR);
  });

  it("rouge, et le rouge nomme la borne, l'écriture et la facture", async () => {
    const { w } = await weltMitLotDerPorte();
    const r = urteil(w);
    expect(r.urteil, r.grund || "").toBe("rot");
    const texte = JSON.stringify(r);
    expect(texte).toContain(`${TAG}T10:30:00.000Z`);
    expect(texte).toContain("zr_bis");
    expect(texte).toContain(NR);
  });

  it("témoin contraire : le même lot écrit APRÈS la réouverture reste vert", async () => {
    const { w } = await weltMitLotDerPorte(`${TAG}T17:00:00.000Z`);
    expect(urteil(w).urteil, "un rattachement légitime ne doit pas rougir").toBe("gruen");
  });

  it("et le vert d'avant le correctif était un vert AVEUGLE, pas un verdict", async () => {
    // La même ligne, ses deux bornes retirées : c'est exactement ce que la
    // porte écrivait hier. L'invariant ne dit pas « faux », il ne dit RIEN —
    // et c'est la raison d'être de ce banc.
    const { w } = await weltMitLotDerPorte();
    const rec = w.kv["state:rechnungzuordnung"][`${WOCHE_TAG}|0`];
    delete rec.zr_von; delete rec.zr_bis;
    const r = urteil(w);
    expect(r.urteil, "sans bornes, la ligne n'est pas jugée").not.toBe("rot");
  });
});
