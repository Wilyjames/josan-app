// ============================================================
//  05.09.2026 · SZENARIO S16 — « EINE RECHNUNG, EINE BAUSTELLE ».
//
//  Mesure du 05.09 a l'ecran (rendu du mesureur, cellule « Notifications ») :
//  le tableau d'impact attend DEUX cloches — `chefin` et `projektmanager` —
//  portant « Rechnung RE-2026-0912 · 11 305,08 € · BS-KETTE-NORD » quand la
//  facture de septembre se pose sur le chantier. La porte d'attribution
//  (`rechnungRepository.bestaetigen`, celle par ou passent les TROIS surfaces :
//  LN-Management, Baustellen-Postfach, Finanzen/« Rechnungs-Nr. (Kasten) »)
//  ecrivait le sidecar d'audit et le Verlauf — et n'envoyait aucun avis.
//
//  Ce banc ne garde pas « deux appels a `sende` » : il garde la REGLE — poser
//  une facture sur un chantier se sait chez les deux profils qui en repondent,
//  avec le numero, le montant et le nom du chantier ; le meme geste rejoue ne
//  sonne pas deux fois ; un montant corrige remplace l'avis ; et une saisie
//  SANS numero (n°278 : le formulaire n'exige que le montant) n'annonce
//  aucune facture, puisqu'il n'y en a pas.
//
//  Les montants sont ceux du recit S16, jamais lus dans l'implementation.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { rechnungRepository, RECHNUNG_GLOCKE_EMPFAENGER } from "../rechnungRepository.js";
import { DROLE_LABEL } from "../../../lib/roles.js";

const TAG = "07.09-13.09.26";
const BOX = `${TAG}|0`;
const NR = "RE-2026-0912";
const BETRAG = 11305.08;           // 181,67 h × 62,00 € + Nachtrag 41,54 €
const BAUSTELLE = "BS-KETTE-NORD";
const LNB = "Tobias Lang";

const fuerDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });
const txt = (n) => (n.titel || "") + " " + (n.text || "");
const meine = async (drole) => (await fuerDispo(drole)).filter((n) => n.typ === "rechnung_zugeordnet");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

describe("S16 · la facture posee sur un chantier se sait", () => {
  it("① les destinataires sont des PROFILS reels de la maison", () => {
    expect(RECHNUNG_GLOCKE_EMPFAENGER).toEqual(["chefin", "projektmanager"]);
    for (const d of RECHNUNG_GLOCKE_EMPFAENGER) expect(DROLE_LABEL[d]).toBeTruthy();
  });

  it("② le defaut, reproduit : la facture posee sonne chez la GF ET chez le Projektmanager", async () => {
    await rechnungRepository.bestaetigen({
      key: BOX, nr: NR, betrag: BETRAG, akteur: LNB, baustelle: BAUSTELLE, manuell: true,
    });
    for (const drole of RECHNUNG_GLOCKE_EMPFAENGER) {
      const n = await meine(drole);
      expect(n, `${drole} muss die Rechnung erfahren`).toHaveLength(1);
      // Le numero, le montant au format de la maison, et le chantier.
      expect(txt(n[0])).toContain(NR);
      expect(txt(n[0])).toContain("11.305,08 €");
      expect(txt(n[0])).toContain(BAUSTELLE);
      // Une cible ouvrable, sinon la cloche ne mene nulle part.
      expect(n[0].ziel && n[0].ziel.view).toBeTruthy();
    }
  });

  it("③ personne d'AUTRE ne recoit l'avis — le routage reste strict", async () => {
    await rechnungRepository.bestaetigen({
      key: BOX, nr: NR, betrag: BETRAG, akteur: LNB, baustelle: BAUSTELLE,
    });
    for (const drole of ["lohn", "kraftstoff", "material", "unterkunft"]) {
      expect(await meine(drole), `${drole} hat mit dieser Rechnung nichts zu tun`).toHaveLength(0);
    }
  });

  it("④ le MEME geste rejoue ne sonne pas deux fois (double clic, F5, re-attribution)", async () => {
    const pose = () => rechnungRepository.bestaetigen({
      key: BOX, nr: NR, betrag: BETRAG, akteur: LNB, baustelle: BAUSTELLE,
    });
    await pose(); await pose(); await pose();
    for (const drole of RECHNUNG_GLOCKE_EMPFAENGER) {
      expect(await meine(drole), "ein Akt, eine Glocke").toHaveLength(1);
    }
  });

  it("⑤ un montant CORRIGE remplace l'avis, il ne l'empile pas", async () => {
    await rechnungRepository.bestaetigen({ key: BOX, nr: NR, betrag: 11263.54, akteur: LNB, baustelle: BAUSTELLE });
    await rechnungRepository.bestaetigen({ key: BOX, nr: NR, betrag: BETRAG, akteur: LNB, baustelle: BAUSTELLE });
    const n = await meine("chefin");
    expect(n).toHaveLength(1);
    expect(txt(n[0])).toContain("11.305,08 €");
    expect(txt(n[0])).not.toContain("11.263,54 €");
  });

  it("⑥ une saisie SANS numero n'annonce aucune facture (n°278)", async () => {
    await rechnungRepository.bestaetigen({ key: BOX, nr: "", betrag: 500, akteur: LNB, baustelle: BAUSTELLE });
    for (const drole of RECHNUNG_GLOCKE_EMPFAENGER) expect(await meine(drole)).toHaveLength(0);
    // …et l'attribution elle-meme n'a pas ete empechee par le silence.
    expect(await rechnungRepository.list()).toHaveProperty(BOX);
  });

  it("⑦ le Leistungszeitraum : UNE cloche pour le lot, qui NOMME les chantiers (n°274)", async () => {
    await rechnungRepository.zeitraumZuordnen({
      keys: [`${TAG}|0`, `${TAG}|1`], nr: "RE-2026-0913", betrag: 12000,
      von: "2026-09-07", bis: "2026-09-11", akteur: LNB,
      baustellen: [BAUSTELLE, "BS-KETTE-SUED"],
    });
    for (const drole of RECHNUNG_GLOCKE_EMPFAENGER) {
      const n = await meine(drole);
      expect(n, "ein Akt, eine Glocke — auch uber zwei Kasten").toHaveLength(1);
      expect(txt(n[0])).toContain(BAUSTELLE);
      expect(txt(n[0])).toContain("BS-KETTE-SUED");
    }
  });

  it("⑧ le refus d'un Vorschlag ne sonne PAS — rien n'a ete attribue", async () => {
    await rechnungRepository.ablehnen({ key: BOX, nr: NR, betrag: BETRAG, akteur: LNB, baustelle: BAUSTELLE, grund: "Banc: falscher Vorschlag" });
    for (const drole of RECHNUNG_GLOCKE_EMPFAENGER) expect(await meine(drole)).toHaveLength(0);
  });
});

// 04.11.2026 · AUD-D17-301 (Business-Audit, lot C) — `euro()` écrit désormais le format
// allemand avec point de milliers (« 1.234,56 € », lib/format.js) : les montants attendus de
// quatre chiffres et plus de ce banc sont réécrits sous cette forme ; la garde (virgule
// décimale, deux décimales, même arrondi) reste entière.
