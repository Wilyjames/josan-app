// ============================================================
//  l-revue-b (11.11.2026) — LA SAISIE DE LA BAUSTELLENKONTROLLE RÉÉCRIVAIT
//  UN BOGEN DÉJÀ PARTI.
//
//  LA PORTE ET SA PROMESSE. `kontrolleErfassenTuer` (R34, 27.10.2026) écrit la
//  saisie « In der App ausfüllen » d'un JOS-QM-FB-IBK-001. Son en-tête dit :
//  « Ein unterschriebener oder eingefrorener Bogen wird nicht berührt : es
//  braucht eine neue Version. » Elle refuse donc `unterschrieben`,
//  `archiviert`, et tout Bogen qui porte déjà une signature.
//
//  CE QU'ELLE NE REGARDAIT PAS : le Bogen PARTI. Ni la marque de distribution
//  (`verteilt`, posée par `versenden` et `teilen`), ni l'état `gesendet` — que
//  le bouton « Als gesendet markieren » pose pour « ein Dokument, das
//  außerhalb der App verschickt wurde (E-Mail, Papier) ». Un Bogen envoyé au
//  client mais pas encore signé voyait donc sa saisie réécrite EN PLACE, sous
//  le même numéro de version : la feuille que le client a en main et celle que
//  la maison garde divergent — §6.1 l'interdit mot pour mot, et c'est la même
//  faute que n°39 corrige dans `korrigieren`, par une AUTRE porte.
//
//  LE REFUS PLUTÔT QU'UNE VERSION. `korrigieren` sait tirer la version
//  suivante ; cette porte-ci n'a aucun chemin de version, et lui en inventer
//  un serait une porte neuve. Elle refuse donc NOMMÉE, avec la phrase que son
//  propre en-tête donne déjà aux deux autres cas : il faut une version neuve.
//
//  ROUGE AVANT : ① et ②. ③ est le témoin : un BROUILLON s'écrit toujours, et
//  les refus d'avant (signé, archivé) ne bougent pas.
//
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const { MEM, setDemo, sGet } = await import("../../storage.js");
const { setVerlaufAkteur } = await import("../../verlauf.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../ablage.js");
const { Z_GESENDET, Z_ARCHIVIERT } = await import("../objekt.js");
const { KONTROLLE_VORLAGE_ID, kontrolleGabarit } = await import("../../kontrolle.js");
await import("jspdf");
await import("jspdf-autotable");
const { ERFASSUNG, erfassungLesen, erfassungAnwenden } = await import("../../kontrolleErfassung.js");

const f = (wert) => ({ wert, schicht: "plan", herkunft: "Wochenplan" });
const FELDER = { baustelle: f("Musterstrecke Nord"), datum: f("27.10.2026"), sicherungsaufsicht: f("Anna Muster") };
const erfassung = (text) => ({
  modus: ERFASSUNG.APP,
  bemerkungen: { bemerkung_3: text },
  bewertungen: { bewertung_3: "in_ordnung" },
  kraefte: [], maengel: [],
});

const alle = async () => await sGet(DOKUMENTE_KEY, []);
const dok = async () => (await alle())[0];

async function bogen() {
  const r = await dokumentAblage.entwurfAnlegen({
    vorlage: KONTROLLE_VORLAGE_ID, vorlageVersion: "2.0", baustelle: "26.10-01.11.26|0",
    zeitraum: { von: "2026-10-27", bis: "2026-10-27" }, felder: FELDER,
    tabellen: { personal: [], massnahmen: [], kontakte: [] }, zuErgaenzen: [], von: "Eva Muster",
  });
  expect(r.refus, JSON.stringify(r.refus || {})).toBeFalsy();
  return r.dokument;
}

/** La saisie telle que l'écran la pose : le Bogen du magasin, sa saisie écrite
 *  dedans par la fonction de la maison (`erfassungAnwenden`) — la porte ne lit
 *  que `felder` et `tabellen`, jamais un objet `erfassung`. */
//  `schalter` : l'interrupteur `schon_unterwegs_streng` passé À LA MAIN
//  (A.chef-lib, 11.11.2026 — cf. schonUnterwegsStreng.js). Une porte qui lit
//  un global ne se mesure pas deux fois de suite dans le même processus.
const erfassen = async (d, text, schalter = true) =>
  dokumentAblage.kontrolleErfassen(
    erfassungAnwenden(d, erfassung(text), { am: "2026-10-27T09:00:00.000Z", von: "Eva Muster" }),
    { von: "Eva Muster", schalter });

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "Eva Muster", drole: "master" });
});

describe("kontrolleErfassen · INTERRUPTEUR ALLUMÉ : un Bogen déjà parti ne se réécrit pas", () => {
  it("① après « Als gesendet markieren », la saisie est refusée NOMMÉE", async () => {
    const d = await bogen();
    const un = await erfassen(d, "erste Fassung");
    expect(un.refus, JSON.stringify(un.refus || {})).toBeFalsy();
    const gespeichert = await dok();

    const z = await dokumentAblage.zustand(gespeichert.id, Z_GESENDET, { von: "Eva Muster" });
    expect(z.refus, JSON.stringify(z.refus || {})).toBeFalsy();
    const parti = await dok();
    expect(parti.zustand).toBe(Z_GESENDET);
    const avant = erfassungLesen(parti);

    const zwei = await erfassen(parti, "nachträglich geändert");
    expect(zwei.refus, "← rouge avant : la saisie passait en silence").toBeTruthy();
    expect(zwei.refus.code).toBe("schon_unterwegs");
    // ET RIEN N'A ÉTÉ RANGÉ : la feuille du client est intacte.
    const nach = await dok();
    expect(erfassungLesen(nach)).toEqual(avant);
    expect((await alle()).length, "aucune version fantôme").toBe(1);
  });

  it("② un Bogen DISTRIBUÉ (teilen) est refusé de la même façon", async () => {
    const d = await bogen();
    await erfassen(d, "erste Fassung");
    // La marque de distribution ne se pose pas sans un artefact à nommer : on
    // tire donc le PDF d'abord, avec le VRAI gabarit de la maison, comme
    // l'écran le fait.
    const ex = await dokumentAblage.exportieren((await dok()).id, kontrolleGabarit(), { von: "Eva Muster" });
    expect(ex.refus, JSON.stringify(ex.refus || {})).toBeFalsy();
    const g = await dokumentAblage.geteilt((await dok()).id, { von: "Eva Muster" });
    expect(g.refus, JSON.stringify(g.refus || {})).toBeFalsy();
    expect(g.dokument.verteilt, "la marque de distribution est posée").toBeTruthy();
    const avant = erfassungLesen(await dok());
    const zwei = await erfassen(await dok(), "nachträglich geändert");
    expect(zwei.refus, "← rouge avant : la saisie passait en silence").toBeTruthy();
    expect(zwei.refus.code).toBe("schon_unterwegs");
    expect(erfassungLesen(await dok())).toEqual(avant);
  }, 60000);

  it("③ TÉMOIN — un brouillon s'écrit, et les refus d'avant ne bougent pas", async () => {
    const d = await bogen();
    const un = await erfassen(d, "erste Fassung");
    expect(un.refus).toBeFalsy();
    expect(erfassungLesen(await dok()).bemerkungen.bemerkung_3).toBe("erste Fassung");
    const deux = await erfassen(await dok(), "zweite Fassung");
    expect(deux.refus, "un brouillon se corrige autant qu'on veut").toBeFalsy();
    expect(erfassungLesen(await dok()).bemerkungen.bemerkung_3).toBe("zweite Fassung");

    // Archivé : le refus d'avant, inchangé.
    const z = await dokumentAblage.zustand((await dok()).id, Z_ARCHIVIERT, { von: "Eva Muster" });
    expect(z.refus, JSON.stringify(z.refus || {})).toBeFalsy();
    const drei = await erfassen(await dok(), "noch eine");
    expect(drei.refus.code).toBe("eingefroren");
  });
});

// ============================================================
//  L'INTERRUPTEUR ÉTEINT — c'est le Standard et l'état de Prod. La maison se
//  comporte EXACTEMENT comme avant n°41 : la saisie d'un Bogen parti passe.
//  Le banc l'épingle pour que l'allumage se mesure, et pour qu'un éteint ne
//  soit jamais pris pour un correctif absent (A.chef-lib, 11.11.2026).
// ============================================================
describe("kontrolleErfassen · INTERRUPTEUR ÉTEINT : le geste d'aujourd'hui reste", () => {
  it("après « Als gesendet markieren », la saisie passe encore — et c'est voulu", async () => {
    const d = await bogen();
    await erfassen(d, "erste Fassung", false);
    const z = await dokumentAblage.zustand((await dok()).id, Z_GESENDET, { von: "Eva Muster" });
    expect(z.refus, JSON.stringify(z.refus || {})).toBeFalsy();
    const zwei = await erfassen(await dok(), "nachträglich geändert", false);
    expect(zwei.refus, "éteint : la porte ne regarde pas la distribution").toBeFalsy();
    expect(erfassungLesen(await dok()).bemerkungen.bemerkung_3).toBe("nachträglich geändert");
  });

  it("éteint aussi quand personne ne passe l'interrupteur : la carte est absente en banc", async () => {
    const d = await bogen();
    await dokumentAblage.kontrolleErfassen(
      erfassungAnwenden(d, erfassung("erste Fassung"), { am: "2026-10-27T09:00:00.000Z", von: "Eva Muster" }),
      { von: "Eva Muster" });
    const z = await dokumentAblage.zustand((await dok()).id, Z_GESENDET, { von: "Eva Muster" });
    expect(z.refus).toBeFalsy();
    const zwei = await dokumentAblage.kontrolleErfassen(
      erfassungAnwenden(await dok(), erfassung("nachträglich geändert"), { am: "2026-10-27T09:00:00.000Z", von: "Eva Muster" }),
      { von: "Eva Muster" });
    expect(zwei.refus, "au moindre doute : ÉTEINT").toBeFalsy();
  });

  it("et les refus qui ne dépendent PAS de l'interrupteur tiennent, éteint", async () => {
    const d = await bogen();
    await erfassen(d, "erste Fassung", false);
    const z = await dokumentAblage.zustand((await dok()).id, Z_ARCHIVIERT, { von: "Eva Muster" });
    expect(z.refus).toBeFalsy();
    const drei = await erfassen(await dok(), "noch eine", false);
    expect(drei.refus.code, "un Bogen CLOS reste refusé, interrupteur ou non").toBe("eingefroren");
  });
});
