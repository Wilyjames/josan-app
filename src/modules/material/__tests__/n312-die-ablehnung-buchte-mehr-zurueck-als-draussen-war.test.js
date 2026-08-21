// ============================================================
//  n°312 — LE REMBOURSEMENT D'UNE REMISE NE REGARDAIT JAMAIS CE QUI
//  ÉTAIT ENCORE DEHORS.
//
//  D'OÙ ÇA VIENT : la file `RETEST-QUEUE` l.170 (`P2`), ouverte pendant
//  le n°311 — « `uebergabeBestaetigen` rembourse lui aussi SANS plafond
//  `draussen` » (`repository.js` l. 345 : `zurueck = gesamt − erhalten`,
//  la quantité de l'écriture d'origine, jamais bornée par le stock).
//
//  CE QUE LA LECTURE DE CE TICK A TROUVÉ EN PLUS, ET QUI CHANGE LA
//  TAILLE DU DÉFAUT : le n°311 avait posé sur `fehlschlagVerbuchen` un
//  INTERRUPTEUR (`uebergabeNochUnterwegs`, un booléen) là où la règle
//  qu'il venait d'écrire est un PLAFOND. `unterwegsAnteile` calcule la
//  part exacte encore dehors — et AUCUNE des deux portes ne la lit :
//  toutes deux bookent `alt.menge`. Le cas « rien dehors » est fermé
//  depuis le n°311 ; le cas « PARTIELLEMENT dehors » est resté ouvert
//  sur LES DEUX portes.
//
//  LE CAS, EN CHIFFRES : une remise de 4 pièces sur une Baustelle, sans
//  réponse, dont 2 sont déjà rentrées au comptoir (« Rückgabe erfassen »
//  au Lager, geste ordinaire). Il reste 2 pièces dehors. Le salarié
//  refuse — ou la veille des 14 jours le fait pour lui, signée
//  « System (automatisch) ». Les deux portes remboursent **4**.
//  Deux pièces sont créées de rien. Invariant MATERIAL.
//
//  FAMILLE (ii) — une valeur que personne ne lit. Ce n'est pas la règle
//  qui manque : `unterwegsAnteile` la calcule déjà, à la pièce près, et
//  les deux gestes qui bookent l'ignorent.
//
//  LE SOLL N'EST PAS RECOPIÉ DU CODE CORRIGÉ. Il vient :
//   · de l'invariant MATERIAL de la campagne — un retour ne peut pas
//     rendre au Lager plus que ce qui en est sorti et s'y trouve encore
//     dehors ; stock0 + entrées − sorties + retours = stock1 ;
//   · de la règle que le module s'était DÉJÀ donnée (AUDIT G07,
//     `logic.js` : « UNE PIÈCE NE PEUT PAS ÊTRE EN ROUTE **ET**
//     ARRIVÉE ») ;
//   · de la convention `unterwegsAnteile` du n°311 : la part dehors est
//     plafonnée par `artikelStand().jeBaustelle`, servie du plus récent
//     au plus ancien.
//
//  CE QUI N'EST PAS DÉCIDÉ ICI, ET NE L'EST PAS PAR UN WORKER : ce que
//  le REGISTRE dit reste la parole du salarié — `annahme` et
//  `mengeErhalten` ne sont pas rabotés. Deux questions, deux réponses,
//  la doctrine du n°311 : le registre dit ce qui a été répondu, le stock
//  ne bouge que de ce qui pouvait bouger. L'écart, lui, est NOMMÉ
//  (audit + notiz du mouvement) — jamais plafonné en silence.
//
//  DEUX ÉTAGES :
//   UNIT  — la règle par la surface exportée de `material/logic.js` :
//           la part exacte (un nombre, pas un booléen), le plafond, la
//           frontière avec la question du registre.
//   KETTE — les VRAIS modules voisins, dans les DEUX sens :
//           · AMONT  `repository.js#bewegungBuchen` (le vrai geste
//             « Rückgabe erfassen » du comptoir) fabrique le décor, puis
//             `logic.js` relit ;
//           · AVAL   les DEUX portes du repository (`uebergabeBestaetigen`
//             et `fehlschlagVerbuchen`), la veille automatique
//             (`fehlgeschlageneKandidaten`), et le tableau
//             `echtzeitUebersicht` qui doit toujours totaliser le stock.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, expect, it, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import {
  uebergabeUnbeantwortet, unterwegsAnteile, uebergabeNochUnterwegs,
  uebergabeUnterwegsMenge, fehlgeschlageneKandidaten, echtzeitUebersicht, artikelStand,
} from "../logic.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";

const REPO = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
const MA_BEREICH = readFileSync(new URL("../components/MaterialMaBereich.jsx", import.meta.url), "utf8");

const ART = { id: "mat-n312-kegel", name: "P-N312-Kegel", bestand: 10,
  kategorie: "sonstiges", standort: "Lager", einheit: "Stück" };

// Le décor : trois remises `depot` sans réponse, et trois états du stock.
const B = {
  // ① PARTIELLEMENT dehors — 4 remises, 2 déjà rentrées au comptoir.
  part_aus: { id: "b-part-aus", artikelId: ART.id, typ: "ausgabe", menge: 4,
    baustelle: "T-PART", empfaenger: "Alex Nguefack", empfaengerId: "ma-alex",
    uebergabeArt: "depot", wer: "dispo@josan", ts: "2026-08-20T08:00:00.000Z" },
  part_ret: { id: "b-part-ret", artikelId: ART.id, typ: "rueckgabe", menge: 2,
    baustelle: "T-PART", wer: "dispo@josan", zustand: "einsatzbereit",
    ts: "2026-08-20T15:00:00.000Z" },
  // ② TOTALEMENT dehors — le contre-témoin de non-régression.
  voll_aus: { id: "b-voll-aus", artikelId: ART.id, typ: "ausgabe", menge: 2,
    baustelle: "T-VOLL", empfaenger: "Chris Tekoh", empfaengerId: "ma-chris",
    uebergabeArt: "depot", wer: "dispo@josan", ts: "2026-08-20T09:00:00.000Z" },
  // ③ RIEN dehors — le fantôme, déjà fermé par le n°311.
  geist_aus: { id: "b-geist-aus", artikelId: ART.id, typ: "ausgabe", menge: 2,
    baustelle: "T-GEIST", empfaenger: "Alex Nguefack", empfaengerId: "ma-alex",
    uebergabeArt: "depot", wer: "dispo@josan", ts: "2026-08-20T10:00:00.000Z" },
  geist_ret: { id: "b-geist-ret", artikelId: ART.id, typ: "rueckgabe", menge: 2,
    baustelle: "T-GEIST", wer: "dispo@josan", zustand: "einsatzbereit",
    ts: "2026-08-20T12:00:00.000Z" },
};
const ALLE = Object.values(B);

// L'invariant MATERIAL de la campagne, vérifié après CHAQUE geste. Le
// second point est le vrai juge : `artikelStand` plafonne chaque Baustelle
// à `max(0, net)`, si bien qu'un retour excédentaire ne se voit PAS tout de
// suite — il laisse un RESTE NÉGATIF qui mange silencieusement les sorties
// suivantes de cette Baustelle (mesuré en ⑭). On lit donc le net BRUT.
const netto = (bewegungen, baustelle) => (bewegungen || [])
  .filter((b) => b && b.artikelId === ART.id && (b.baustelle || "—") === baustelle)
  .reduce((s, b) => s + (b.typ === "rueckgabe" ? -1 : 1) * Number(b.menge || 0), 0);

const invariant = (bewegungen) => {
  const st = artikelStand(ART, bewegungen);
  expect(Math.round((st.imLager + st.draussen) * 100) / 100).toBe(ART.bestand);
  for (const bs of ["T-PART", "T-VOLL", "T-GEIST"])
    // « On ne rend pas au Lager ce qui n'en est jamais sorti. »
    expect([bs, netto(bewegungen, bs) >= 0]).toEqual([bs, true]);
  return st;
};

describe("n°312 · UNIT — la part dehors est un NOMBRE, pas un interrupteur", () => {
  it("① la part exacte : 2 sur 4, et non 4 (le défaut) ni 0 (le défaut inverse)", () => {
    expect(uebergabeUnterwegsMenge(B.part_aus, ALLE)).toBe(2);
    expect(uebergabeUnterwegsMenge(B.voll_aus, ALLE)).toBe(2);
    expect(uebergabeUnterwegsMenge(B.geist_aus, ALLE)).toBe(0);
  });

  it("② l'interrupteur du n°311 reste vrai — il est désormais LU sur la part", () => {
    expect(uebergabeNochUnterwegs(B.part_aus, ALLE)).toBe(true);
    expect(uebergabeNochUnterwegs(B.voll_aus, ALLE)).toBe(true);
    expect(uebergabeNochUnterwegs(B.geist_aus, ALLE)).toBe(false);
    // et la question du REGISTRE n'a pas bougé d'un mot (frontière n°258/n°311).
    expect(uebergabeUnbeantwortet(B.part_aus)).toBe(true);
    expect(uebergabeUnbeantwortet(B.geist_aus)).toBe(true);
  });

  it("③ rien qui ne soit pas une remise sans réponse ne porte de part", () => {
    expect(uebergabeUnterwegsMenge(null, ALLE)).toBe(0);
    expect(uebergabeUnterwegsMenge(B.part_ret, ALLE)).toBe(0);          // pas une ausgabe
    expect(uebergabeUnterwegsMenge({ ...B.part_aus, uebergabeArt: "direkt" }, ALLE)).toBe(0);
    expect(uebergabeUnterwegsMenge({ ...B.part_aus, annahme: "voll" }, ALLE)).toBe(0);
    expect(uebergabeUnterwegsMenge({ ...B.part_aus, storniert: true }, ALLE)).toBe(0);
  });

  it("④ la part reste cohérente avec `unterwegsAnteile` — une seule autorité", () => {
    const anteile = unterwegsAnteile(ALLE, { artikelId: ART.id, baustelle: "T-PART" });
    expect(anteile).toHaveLength(1);
    expect(anteile[0].bewegung.id).toBe("b-part-aus");
    expect(anteile[0].menge).toBe(uebergabeUnterwegsMenge(B.part_aus, ALLE));
  });
});

describe("n°312 · KETTE — les deux portes du repository, et le comptoir en amont", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    resetNotifications();
    MEM[MATERIAL_KEY] = { inventar: [{ ...ART }], bewegungen: ALLE.map((b) => ({ ...b })),
      rueckgaben: [], vorschlagEntscheidungen: {}, audit: [] };
  });

  it("⑤ le sol : 4 dehors, 6 au Lager, et l'invariant tient avant tout geste", () => {
    const st = invariant(MEM[MATERIAL_KEY].bewegungen);
    expect(st.draussen).toBe(4);   // 2 sur T-PART + 2 sur T-VOLL
    expect(st.imLager).toBe(6);
  });

  it("⑥ PORTE 1 — un REFUS ne rembourse que les 2 pièces encore dehors, jamais 4", async () => {
    const neu = await materialRepository.uebergabeBestaetigen("b-part-aus", "Alex Nguefack",
      { annahme: "abgelehnt", notiz: "Falscher Artikel geliefert" });
    // Le REGISTRE garde la parole du salarié — elle n'est pas rabotée.
    expect(neu.annahme).toBe("abgelehnt");
    expect(neu.mengeErhalten).toBe(0);
    const bew = MEM[MATERIAL_KEY].bewegungen;
    const rueck = bew.find((b) => b.annahmeVon === "b-part-aus");
    // Le STOCK ne bouge que de ce qui pouvait bouger.
    expect(rueck.menge).toBe(2);
    // … et l'écart est NOMMÉ, pas plafonné en silence.
    expect(rueck.notiz).toMatch(/2 von 4/);
    const st = invariant(bew);
    expect(st.imLager).toBe(8);
    expect(st.draussen).toBe(2);   // il ne reste que T-VOLL
  });

  it("⑦ PORTE 1 — une réception PARTIELLE ne rend que le reste RÉELLEMENT dehors", async () => {
    // 4 remises, 2 rentrées, le salarié en garde 1 : 1 seule revient.
    const neu = await materialRepository.uebergabeBestaetigen("b-part-aus", "Alex Nguefack",
      { annahme: "teilweise", mengeErhalten: 1, notiz: "Nur eine Kiste vorgefunden" });
    expect(neu.mengeErhalten).toBe(1);
    const bew = MEM[MATERIAL_KEY].bewegungen;
    const rueck = bew.find((b) => b.annahmeVon === "b-part-aus");
    expect(rueck.menge).toBe(1);
    const st = invariant(bew);
    expect(st.imLager).toBe(7);
    expect(st.draussen).toBe(3);   // 1 encore chez Alex + 2 sur T-VOLL
  });

  it("⑧ NON-RÉGRESSION — quand tout est dehors, rien ne change (les trois issues)", async () => {
    // a) refus complet d'une remise entièrement dehors : les 2 reviennent.
    await materialRepository.uebergabeBestaetigen("b-voll-aus", "Chris Tekoh",
      { annahme: "abgelehnt", notiz: "Beschädigt geliefert" });
    let bew = MEM[MATERIAL_KEY].bewegungen;
    const rueck = bew.find((b) => b.annahmeVon === "b-voll-aus");
    expect(rueck.menge).toBe(2);
    // le motif d'origine est INTACT — aucun écart à nommer ici.
    expect(rueck.notiz).toBe("Annahme abgelehnt — Beschädigt geliefert");
    let st = invariant(bew);
    expect(st.imLager).toBe(8);
    expect(st.draussen).toBe(2);   // T-PART garde ses 2

    // b) acceptation TOTALE : le registre répond, le stock ne bouge pas.
    const avant = artikelStand(ART, bew);
    const voll = await materialRepository.uebergabeBestaetigen("b-part-aus", "Alex Nguefack",
      { zustand: "einsatzbereit" });
    expect(voll.annahme).toBe("voll");
    expect(voll.empfangBestaetigt).toBe(true);
    bew = MEM[MATERIAL_KEY].bewegungen;
    expect(bew.filter((b) => b.annahmeVon === "b-part-aus")).toEqual([]);
    st = invariant(bew);
    expect(st).toEqual(avant);
  });

  it("⑨ LA CEINTURE — la porte refuse le fantôme avec SON MOTIF, comme l'écran", async () => {
    // L'écran ne propose plus la carte (n°311) ; la porte porte la MÊME règle.
    const avant = artikelStand(ART, MEM[MATERIAL_KEY].bewegungen);
    await expect(materialRepository.uebergabeBestaetigen("b-geist-aus", "Alex Nguefack",
      { annahme: "abgelehnt", notiz: "zu spät" })).rejects.toThrow(/bereits zurück im Lager/);
    // même une acceptation totale n'a plus d'objet : la marchandise est rentrée.
    await expect(materialRepository.uebergabeBestaetigen("b-geist-aus", "Alex Nguefack",
      { zustand: "einsatzbereit" })).rejects.toThrow(/bereits zurück im Lager/);
    expect(artikelStand(ART, MEM[MATERIAL_KEY].bewegungen)).toEqual(avant);
    expect(MEM[MATERIAL_KEY].bewegungen).toHaveLength(ALLE.length);
  });

  it("⑩ PORTE 2 — la veille automatique plafonne elle aussi (famille, même geste)", async () => {
    // 15 jours après, `fehlschlagVerbuchen` est appelée SEULE, signée
    // « System (automatisch) » : elle ne doit rendre que les 2 pièces dehors.
    const spaeter = new Date("2026-09-05T06:00:00.000Z");
    const ids = fehlgeschlageneKandidaten(MEM[MATERIAL_KEY].bewegungen, spaeter, 14).map((b) => b.id);
    // le fantôme n'est plus candidat depuis le n°311 ; les deux autres le sont.
    expect(ids).toEqual(["b-part-aus", "b-voll-aus"]);
    await materialRepository.fehlschlagVerbuchen("b-part-aus", "System (automatisch)", "Nie angekommen");
    const bew = MEM[MATERIAL_KEY].bewegungen;
    const rueck = bew.find((b) => b.fehlschlagVon === "b-part-aus");
    expect(rueck.menge).toBe(2);
    expect(rueck.notiz).toMatch(/2 von 4/);
    const st = invariant(bew);
    expect(st.imLager).toBe(8);
    expect(st.draussen).toBe(2);
  });

  it("⑪ AMONT — le VRAI geste du comptoir fabrique le décor, et les portes suivent", async () => {
    // « Rückgabe erfassen » au Lager : 1 pièce de T-VOLL rentre. La remise
    // reste muette, mais elle n'a plus qu'UNE pièce dehors.
    await materialRepository.bewegungBuchen({ artikelId: ART.id, typ: "rueckgabe",
      baustelle: "T-VOLL", menge: 1, wer: "dispo@josan", zustand: "einsatzbereit" });
    let bew = MEM[MATERIAL_KEY].bewegungen;
    expect(uebergabeUnbeantwortet(bew.find((b) => b.id === "b-voll-aus"))).toBe(true);
    expect(uebergabeUnterwegsMenge(bew.find((b) => b.id === "b-voll-aus"), bew)).toBe(1);
    // et le refus qui suit ne rend QUE cette pièce-là.
    await materialRepository.uebergabeBestaetigen("b-voll-aus", "Chris Tekoh",
      { annahme: "abgelehnt", notiz: "Rest nie angekommen" });
    bew = MEM[MATERIAL_KEY].bewegungen;
    expect(bew.find((b) => b.annahmeVon === "b-voll-aus").menge).toBe(1);
    const st = invariant(bew);
    expect(st.draussen).toBe(2);   // les 2 de T-PART
    expect(st.imLager).toBe(8);
  });

  it("⑫ AVAL `echtzeitUebersicht` — la somme des lignes vaut toujours le stock", async () => {
    await materialRepository.uebergabeBestaetigen("b-part-aus", "Alex Nguefack",
      { annahme: "abgelehnt", notiz: "Falscher Artikel" });
    const bew = MEM[MATERIAL_KEY].bewegungen;
    const rows = echtzeitUebersicht({ inventar: [ART], bewegungen: bew, weeks: [], rueckgaben: [] })
      .filter((r) => r.material === ART.name && r.letzteBewegung !== "Plan (Mosaik)");
    expect(Math.round(rows.reduce((s, r) => s + r.menge, 0) * 100) / 100).toBe(ART.bestand);
    // T-PART a rendu ce qu'elle pouvait : plus aucune ligne dehors là-bas.
    expect(rows.filter((r) => r.baustelle === "T-PART")).toEqual([]);
    expect(rows.filter((r) => r.baustelle === "T-VOLL").map((r) => r.menge)).toEqual([2]);
  });

  it("⑭ LE COÛT RÉEL — le reste négatif mange les sorties suivantes de la Baustelle", async () => {
    // C'est ici que le défaut sort de l'affichage. `artikelStand` plafonne
    // chaque Baustelle à `max(0, net)` : le refus qui rend 4 au lieu de 2
    // laisse un net de −2 sur T-PART. Le plafond le cache ce jour-là — puis
    // la sortie SUIVANTE sur cette même Baustelle est amputée d'autant.
    await materialRepository.uebergabeBestaetigen("b-part-aus", "Alex Nguefack",
      { annahme: "abgelehnt", notiz: "Falscher Artikel" });
    await materialRepository.bewegungBuchen({ artikelId: ART.id, typ: "ausgabe",
      baustelle: "T-PART", menge: 3, wer: "dispo@josan", empfaenger: "Chris Tekoh" });
    const bew = MEM[MATERIAL_KEY].bewegungen;
    const st = invariant(bew);
    // 3 pièces viennent de partir sur T-PART : l'app doit en voir 3 dehors.
    expect(st.jeBaustelle["T-PART"]).toBe(3);
    // et le Lager n'en garde que 5 (10 − 3 − 2 de T-VOLL), pas 7.
    expect(st.imLager).toBe(5);
    expect(st.draussen).toBe(5);
  });

  it("⑬ SOURCE — une seule autorité, et l'écran lit le même nombre que les portes", () => {
    // Sans cette exigence, un troisième calcul de « ce qui est dehors »
    // naîtra à côté des deux portes. Les DEUX portes et la carte du
    // salarié lisent `uebergabeUnterwegsMenge`.
    expect((REPO.match(/uebergabeUnterwegsMenge\(/g) || []).length).toBeGreaterThanOrEqual(2);
    expect(MA_BEREICH).toContain("uebergabeUnterwegsMenge");
    // et la carte n'annonce plus la quantité de l'écriture d'origine.
    expect(MA_BEREICH).not.toContain('className="ma-mat-qty">{b.menge}');
  });
});
