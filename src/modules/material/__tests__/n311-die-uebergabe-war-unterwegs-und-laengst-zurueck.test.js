// ============================================================
//  n°311 — UNE REMISE « UNTERWEGS » DONT LA MARCHANDISE ÉTAIT DÉJÀ
//  RENTRÉE AU LAGER.
//
//  LA MESURE D'AVANT, EN PRODUCTION le 21.08.2026, chunk
//  `index-DeWboDsX.js`, profil Administrator, article `P-TEST40-Kegel` :
//
//   · fiche article  — « 6 im Lager · 4 draußen »  → gesamt 10 ;
//   · `Material-QR ▸ Übersicht`, lignes QR du MÊME article :
//       6 · Lager                     · IM LAGER
//       1 · T12-A  · T4-MA-STORNO     · ZUGEWIESEN
//       1 · T8-BAU-KASKADE            · UNTERWEGS   ← fantôme
//       1 · T6-BAU-AUSFALL            · UNTERWEGS   ← fantôme
//       3 · T12-C  · Pezun Kufof    · ZUGEWIESEN
//       2 · T12-B  · Pezun Kufof    · UNTERWEGS   ← fantôme
//     soit **14 pièces affichées pour un article qui en compte 10** ;
//   · `🕓 Journal` — les trois retours sont écrits noir sur blanc :
//       T6-BAU-AUSFALL → Lager · 1 · 05:15   (sortie 05:11)
//       T8-BAU-KASKADE → Lager · 1 · 05:19   (sortie 05:15)
//       T12-B          → Lager · 2 · 20.08 12:44 (sortie 12:26) ;
//   · et les boutons « ⚠ Nicht angekommen » : **exactement 3**, portés
//     par ces trois remises-là — AUCUNE légitime.
//
//  LA CAUSE — famille (ii), une valeur que personne ne lit : les quatre
//  conditions écrites dans cinq lecteurs (`!empfangBestaetigt &&
//  !annahme && !storniert && !fehlgeschlagen`) répondent à « quelqu'un
//  a-t-il RÉPONDU ? ». Elles ne disent rien de l'endroit où est la
//  marchandise. Un Umbuchung rend sur le chantier source, une reprise
//  ordinaire rend au comptoir : la remise reste sans réponse et son
//  matériel est revenu.
//
//  CE QUE ÇA COÛTAIT, ET CE N'ÉTAIT PAS DE L'AFFICHAGE :
//  `fehlschlagVerbuchen` rembourse `menge` SANS plafond `draussen`, et
//  la veille des 14 jours (`MaterialVerfolgung` l. 87-95) l'appelle
//  SEULE, signée « System (automatisch) ». Les trois fantômes seraient
//  devenus +4 pièces créées de rien les 03.09 et 04.09.2026 — stock
//  10 → 14. Invariant MATERIAL.
//
//  LE SOLL N'EST PAS RECOPIÉ DU CODE CORRIGÉ. Il vient :
//   · de l'invariant MATERIAL de la campagne — stock0 + entrées −
//     sorties + retours = stock1, donc la somme des lignes d'un article
//     vaut son `bestand` ;
//   · de la règle que le module s'était DÉJÀ donnée pour ce tableau
//     (AUDIT G07, `logic.js` : « UNE PIÈCE NE PEUT PAS ÊTRE EN ROUTE
//     **ET** ARRIVÉE ») ;
//   · de la convention de service déjà écrite trois fois pour dire QUI
//     porte ce qui est dehors — le plus récemment servi d'abord
//     (`stornoReichweite`, `traegerAnteile` n°265, n°264).
//
//  DEUX ÉTAGES :
//   UNIT  — la règle par la surface exportée de `material/logic.js` :
//           les deux questions séparées, le PLAFOND (et non un
//           interrupteur), l'ordre de service, et la frontière — la
//           question du registre (n°258) n'est pas affaiblie.
//   KETTE — les VRAIS modules voisins, dans les DEUX sens :
//           · AMONT  `material/repository.js#transferBuchen` — le geste
//             qui a FABRIQUÉ les fantômes le 21.08 — écrit, puis
//             `logic.js#echtzeitUebersicht` relit ;
//           · AVAL   `echtzeitUebersicht` (l'invariant sur la somme),
//             `fehlgeschlageneKandidaten` (la veille automatique),
//             `materialPlanStatus` → `materialVerlauf`, et le retour
//             vers le repository : `fehlschlagVerbuchen` REFUSE le
//             remboursement d'un fantôme et le stock ne bouge pas.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, expect, it, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import {
  uebergabeUnbeantwortet, unterwegsAnteile, uebergabeNochUnterwegs,
  fehlgeschlageneKandidaten, echtzeitUebersicht, artikelStand, materialPlanStatus,
} from "../logic.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";

const LOGIC = readFileSync(new URL("../logic.js", import.meta.url), "utf8");
const VERFOLGUNG = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");
const MA_BEREICH = readFileSync(new URL("../components/MaterialMaBereich.jsx", import.meta.url), "utf8");
const REPO = readFileSync(new URL("../repository.js", import.meta.url), "utf8");

const ART = { id: "mat-n311-kegel", name: "P-N311-Kegel", bestand: 10,
  kategorie: "sonstiges", standort: "Lager", einheit: "Stück" };

// Le décor reproduit EXACTEMENT la forme mesurée le 21.08 : une pièce qui
// voyage de chantier en chantier par Umbuchung et finit au Lager, une
// remise déposée puis reprise, une remise confirmée qui reste dehors, une
// sortie directe, et une remise réellement en route (le contre-témoin).
const B = {
  // ① la pièce qui voyage : sortie 05:11 sur T6, rendue à 05:15 par le
  //    transfert suivant, ressortie sur T8 à 05:15, rendue au Lager 05:19.
  t6_aus: { id: "b-t6-aus", artikelId: ART.id, typ: "ausgabe", menge: 1,
    baustelle: "T6-BAU-AUSFALL", empfaenger: "T4-MA-STORNO", uebergabeArt: "depot",
    wer: "dispo@josan", ts: "2026-08-21T05:11:00.000Z" },
  t6_ret: { id: "b-t6-ret", artikelId: ART.id, typ: "rueckgabe", menge: 1,
    baustelle: "T6-BAU-AUSFALL", wer: "dispo@josan", zustand: "einsatzbereit",
    ts: "2026-08-21T05:15:00.000Z" },
  t8_aus: { id: "b-t8-aus", artikelId: ART.id, typ: "ausgabe", menge: 1,
    baustelle: "T8-BAU-KASKADE", empfaenger: "T4-MA-STORNO", uebergabeArt: "depot",
    wer: "dispo@josan", ts: "2026-08-21T05:15:00.000Z" },
  t8_ret: { id: "b-t8-ret", artikelId: ART.id, typ: "rueckgabe", menge: 1,
    baustelle: "T8-BAU-KASKADE", wer: "dispo@josan", zustand: "einsatzbereit",
    ts: "2026-08-21T05:19:00.000Z" },
  // ② la remise déposée à Alex sur T12-B puis reprise le même jour.
  t12b_aus: { id: "b-t12b-aus", artikelId: ART.id, typ: "ausgabe", menge: 2,
    baustelle: "T12-B", empfaenger: "Pezun Kufof", empfaengerId: "ma-alex",
    uebergabeArt: "depot", wer: "dispo@josan", ts: "2026-08-20T12:26:00.000Z" },
  t12b_ret: { id: "b-t12b-ret", artikelId: ART.id, typ: "rueckgabe", menge: 2,
    baustelle: "T12-B", wer: "dispo@josan", zustand: "einsatzbereit",
    ts: "2026-08-20T12:44:00.000Z" },
  // ③ CONFIRMÉE et toujours dehors — le registre a répondu.
  t12c_aus: { id: "b-t12c-aus", artikelId: ART.id, typ: "ausgabe", menge: 3,
    baustelle: "T12-C", empfaenger: "Pezun Kufof", empfaengerId: "ma-alex",
    uebergabeArt: "depot", empfangBestaetigt: true, annahme: "voll",
    wer: "dispo@josan", ts: "2026-08-20T08:40:00.000Z" },
  // ④ sortie DIRECTE, jamais une remise à confirmer.
  t12a_aus: { id: "b-t12a-aus", artikelId: ART.id, typ: "ausgabe", menge: 1,
    baustelle: "T12-A", empfaenger: "T4-MA-STORNO", uebergabeArt: "direkt",
    wer: "dispo@josan", ts: "2026-08-21T05:23:00.000Z" },
  // ⑤ LE CONTRE-TÉMOIN : sans réponse ET réellement dehors.
  t5_aus: { id: "b-t5-aus", artikelId: ART.id, typ: "ausgabe", menge: 2,
    baustelle: "T5-BAU-OFFEN", empfaenger: "Fafones Sukava", empfaengerId: "ma-chris",
    uebergabeArt: "depot", wer: "dispo@josan", ts: "2026-08-20T09:00:00.000Z" },
};
const ALLE = Object.values(B);

const zeilen = (rows, bs, status) => rows.filter((r) => r.baustelle === bs
  && (!status || r.status === status));

describe("n°311 · UNIT — deux questions, et l'une ne répondait pas pour l'autre", () => {
  it("① la question du REGISTRE reste intacte (frontière n°258, non affaiblie)", () => {
    // « quelqu'un a-t-il répondu ? » — vraie sur les quatre remises depot
    // sans réponse, y compris les fantômes : leur registre est bien muet.
    expect(uebergabeUnbeantwortet(B.t6_aus)).toBe(true);
    expect(uebergabeUnbeantwortet(B.t8_aus)).toBe(true);
    expect(uebergabeUnbeantwortet(B.t12b_aus)).toBe(true);
    expect(uebergabeUnbeantwortet(B.t5_aus)).toBe(true);
    // et fausse partout où le n°258 la voulait fausse.
    expect(uebergabeUnbeantwortet(B.t12c_aus)).toBe(false);           // répondue
    expect(uebergabeUnbeantwortet(B.t12a_aus)).toBe(false);           // pas depot
    expect(uebergabeUnbeantwortet(B.t6_ret)).toBe(false);             // pas ausgabe
    expect(uebergabeUnbeantwortet({ ...B.t5_aus, storniert: true })).toBe(false);
    expect(uebergabeUnbeantwortet({ ...B.t5_aus, fehlgeschlagen: true })).toBe(false);
    expect(uebergabeUnbeantwortet({ ...B.t5_aus, annahme: "abgelehnt" })).toBe(false);
    expect(uebergabeUnbeantwortet(null)).toBe(false);
  });

  it("② la question du STOCK : les trois remises rentrées ne sont plus en route", () => {
    for (const bs of ["T6-BAU-AUSFALL", "T8-BAU-KASKADE", "T12-B"]) {
      expect(unterwegsAnteile(ALLE, { artikelId: ART.id, baustelle: bs })).toEqual([]);
    }
    expect(uebergabeNochUnterwegs(B.t6_aus, ALLE)).toBe(false);
    expect(uebergabeNochUnterwegs(B.t8_aus, ALLE)).toBe(false);
    expect(uebergabeNochUnterwegs(B.t12b_aus, ALLE)).toBe(false);
  });

  it("③ le contre-témoin : la règle n'éteint pas ce qui EST dehors", () => {
    const t5 = unterwegsAnteile(ALLE, { artikelId: ART.id, baustelle: "T5-BAU-OFFEN" });
    expect(t5).toHaveLength(1);
    expect(t5[0].bewegung.id).toBe("b-t5-aus");
    expect(t5[0].menge).toBe(2);
    expect(uebergabeNochUnterwegs(B.t5_aus, ALLE)).toBe(true);
    // une sortie directe et une remise répondue ne sont jamais « en route ».
    expect(uebergabeNochUnterwegs(B.t12a_aus, ALLE)).toBe(false);
    expect(uebergabeNochUnterwegs(B.t12c_aus, ALLE)).toBe(false);
  });

  it("④ c'est un PLAFOND, pas un interrupteur : un retour PARTIEL laisse le reste en route", () => {
    // Le retour de T12-B ne rend qu'UNE des deux pièces : la remise reste
    // en route pour 1 — ni 0 (le défaut inverse) ni 2 (le défaut mesuré).
    const partiell = ALLE.map((b) => (b.id === "b-t12b-ret" ? { ...b, menge: 1 } : b));
    const anteile = unterwegsAnteile(partiell, { artikelId: ART.id, baustelle: "T12-B" });
    expect(anteile).toHaveLength(1);
    expect(anteile[0].menge).toBe(1);
    expect(anteile[0].bewegung.id).toBe("b-t12b-aus");
  });

  it("⑤ l'ordre de service : le plus RÉCEMMENT servi porte ce qui est dehors", () => {
    // Deux remises sans réponse sur la même Baustelle, une seule pièce
    // encore dehors — la convention du module (stornoReichweite,
    // traegerAnteile n°265) nomme la plus récente, jamais la plus ancienne.
    const alt = { ...B.t5_aus, id: "b-t5-alt", menge: 1, ts: "2026-08-20T07:00:00.000Z" };
    const neu = { ...B.t5_aus, id: "b-t5-neu", menge: 1, ts: "2026-08-20T11:00:00.000Z" };
    const ret = { id: "b-t5-ret", artikelId: ART.id, typ: "rueckgabe", menge: 1,
      baustelle: "T5-BAU-OFFEN", wer: "dispo@josan", ts: "2026-08-20T12:00:00.000Z" };
    const anteile = unterwegsAnteile([alt, neu, ret], { artikelId: ART.id, baustelle: "T5-BAU-OFFEN" });
    expect(anteile.map((t) => t.bewegung.id)).toEqual(["b-t5-neu"]);
    expect(anteile[0].menge).toBe(1);
  });

  it("⑥ SOURCE — la question à quatre conditions ne se recopie plus chez les lecteurs", () => {
    // Sans cette exigence, un sixième lecteur naîtra demain à côté de la
    // règle. Les DEUX écrans et le tableau lisent l'autorité ; le seul
    // `!empfangBestaetigt && !annahme` qui survit dans logic.js est le
    // STATUT DE LA LIGNE DE JOURNAL (« Ausgabe in Prüfung »), qui parle du
    // registre et non du stock — et la définition de la règle elle-même.
    expect(VERFOLGUNG).toContain("uebergabeNochUnterwegs(b, bewegungen)");
    expect(MA_BEREICH).toContain("uebergabeNochUnterwegs(b, bewegungen)");
    expect(VERFOLGUNG).not.toContain("!b.empfangBestaetigt");
    expect(MA_BEREICH).not.toContain("!b.empfangBestaetigt");
    expect((LOGIC.match(/!b\.empfangBestaetigt|!x\.empfangBestaetigt/g) || []).length).toBe(2);
    // et la porte du repository porte la MÊME règle que l'écran.
    // n°312 : les portes lisent désormais la PART (un nombre) au lieu de sa
    // réponse par oui ou par non — parce que la règle est un plafond, et que
    // toutes deux devaient aussi PLAFONNER ce qu'elles remboursent. La règle
    // reste la même : on l'épingle par son équivalence, à la ligne près.
    expect(REPO).toContain("uebergabeUnterwegsMenge(alt, S.bewegungen)");
    expect(LOGIC).toMatch(/export function uebergabeNochUnterwegs\([^)]*\) \{\s*\n\s*return uebergabeUnterwegsMenge\(bewegung, bewegungen\) > 0;/);
  });
});

describe("n°311 · KETTE — les vrais modules voisins, dans les deux sens", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    resetNotifications();
    MEM[MATERIAL_KEY] = { inventar: [{ ...ART }], bewegungen: ALLE.map((b) => ({ ...b })),
      rueckgaben: [], vorschlagEntscheidungen: {}, audit: [] };
  });

  it("⑦ AVAL `echtzeitUebersicht` — la somme des lignes vaut le stock (invariant MATERIAL)", () => {
    const rows = echtzeitUebersicht({ inventar: [ART], bewegungen: ALLE, weeks: [], rueckgaben: [] })
      .filter((r) => r.material === ART.name && r.letzteBewegung !== "Plan (Mosaik)");
    const summe = Math.round(rows.reduce((s, r) => s + r.menge, 0) * 100) / 100;
    // Avant le n°311 la même table rendait 14 pour un article qui en a 10.
    expect(summe).toBe(ART.bestand);
    // Les trois fantômes n'ont plus AUCUNE ligne.
    expect(zeilen(rows, "T6-BAU-AUSFALL")).toEqual([]);
    expect(zeilen(rows, "T8-BAU-KASKADE")).toEqual([]);
    expect(zeilen(rows, "T12-B")).toEqual([]);
    // Et rien de légitime n'a disparu, ni changé de mot.
    const st = artikelStand(ART, ALLE);
    expect(st.imLager).toBe(4);
    expect(st.draussen).toBe(6);
    expect(rows.find((r) => r.status === "im Lager").menge).toBe(4);
    expect(zeilen(rows, "T12-C", "zugewiesen").map((r) => [r.empfaenger, r.menge]))
      .toEqual([["Pezun Kufof", 3]]);
    expect(zeilen(rows, "T12-A", "zugewiesen").map((r) => [r.empfaenger, r.menge]))
      .toEqual([["T4-MA-STORNO", 1]]);
    expect(zeilen(rows, "T5-BAU-OFFEN", "unterwegs").map((r) => [r.empfaenger, r.menge]))
      .toEqual([["Fafones Sukava", 2]]);
  });

  it("⑧ AVAL la VEILLE AUTOMATIQUE ne rembourse plus que ce qui est dehors", () => {
    // 15 jours après : sans le n°311, les trois fantômes seraient bookés
    // seuls, signés « System (automatisch) », et créeraient 4 pièces.
    const spaeter = new Date("2026-09-05T06:00:00.000Z");
    const ids = fehlgeschlageneKandidaten(ALLE, spaeter, 14).map((b) => b.id);
    expect(ids).toEqual(["b-t5-aus"]);
    // et avant l'échéance, personne n'est candidat.
    expect(fehlgeschlageneKandidaten(ALLE, new Date("2026-08-25T06:00:00.000Z"), 14)).toEqual([]);
  });

  it("⑨ RETOUR VERS LE REPOSITORY — la porte refuse le fantôme, le stock ne bouge pas", async () => {
    const avant = artikelStand(ART, MEM[MATERIAL_KEY].bewegungen);
    await expect(materialRepository.fehlschlagVerbuchen("b-t12b-aus", "System (automatisch)", "Veille 14 Tage"))
      .rejects.toThrow(/bereits zurück im Lager/);
    const apres = artikelStand(ART, MEM[MATERIAL_KEY].bewegungen);
    expect(apres).toEqual(avant);
    expect(MEM[MATERIAL_KEY].bewegungen).toHaveLength(ALLE.length);
    // La remise réellement en route, elle, PASSE — la porte ne ferme pas tout.
    await materialRepository.fehlschlagVerbuchen("b-t5-aus", "System (automatisch)", "Nie angekommen");
    const nachher = artikelStand(ART, MEM[MATERIAL_KEY].bewegungen);
    expect(nachher.draussen).toBe(4);
    expect(nachher.imLager).toBe(6);
    // et une fois rentrée, la même remise n'est plus remboursable (idempotent).
    const nochmal = await materialRepository.fehlschlagVerbuchen("b-t5-aus", "System", "Zweiter Versuch");
    expect(nochmal.fehlgeschlagen).toBe(true);
    expect(artikelStand(ART, MEM[MATERIAL_KEY].bewegungen).draussen).toBe(4);
  });

  it("⑩ AMONT le VRAI geste d'Umbuchung écrit, et le tableau relit sans fantôme", async () => {
    // C'est le chemin exact du 21.08 : `transferBuchen` rend sur la source
    // et ressort sur la cible, en laissant la remise d'origine sans réponse.
    await materialRepository.transferBuchen({ artikelId: ART.id, vonBaustelle: "T5-BAU-OFFEN",
      nachBaustelle: "T9-BAU-NEU", menge: 2, wer: "dispo@josan", grund: "n311 Umbuchung",
      empfaenger: "Fafones Sukava", empfaengerId: "ma-chris", uebergabeArt: "depot" });
    const bew = MEM[MATERIAL_KEY].bewegungen;
    // La remise d'origine sur T5 n'a toujours reçu AUCUNE réponse …
    expect(uebergabeUnbeantwortet(bew.find((b) => b.id === "b-t5-aus"))).toBe(true);
    // … et pourtant sa marchandise est partie : elle n'est plus en route.
    expect(uebergabeNochUnterwegs(bew.find((b) => b.id === "b-t5-aus"), bew)).toBe(false);
    const rows = echtzeitUebersicht({ inventar: [ART], bewegungen: bew, weeks: [], rueckgaben: [] })
      .filter((r) => r.material === ART.name && r.letzteBewegung !== "Plan (Mosaik)");
    expect(Math.round(rows.reduce((s, r) => s + r.menge, 0) * 100) / 100).toBe(ART.bestand);
    expect(zeilen(rows, "T5-BAU-OFFEN")).toEqual([]);
    expect(zeilen(rows, "T9-BAU-NEU", "unterwegs").map((r) => r.menge)).toEqual([2]);
  });

  it("⑪ AVAL `materialPlanStatus` — la position ne reste plus collée à « in Prüfung »", () => {
    // T12-B : la remise est muette pour toujours, mais la marchandise est
    // rentrée. Avant, le court-circuit y gelait la position ; désormais le
    // repli du n°306 répond, et il dit la vérité du stock.
    const t12b = materialPlanStatus({ artikelId: ART.id, name: ART.name }, "T12-B", [ART], ALLE, []);
    expect(t12b.status).not.toBe("Ausgabe in Prüfung");
    expect(t12b.mengeDraussen).toBe(0);
    // Là où une remise EST en route, le court-circuit répond comme avant,
    // avec la quantité réellement dehors et le nom de son destinataire.
    const t5 = materialPlanStatus({ artikelId: ART.id, name: ART.name }, "T5-BAU-OFFEN", [ART], ALLE, []);
    expect(t5.status).toBe("Ausgabe in Prüfung");
    expect(t5.standort).toBe("Fafones Sukava");
    expect(t5.mengeDraussen).toBe(2);
  });
});
