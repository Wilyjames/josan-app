// ============================================================
//  R19 · RECETTES ET STATISTIQUE — LA BATTERIE JOUÉE EN MACHINE (03.09.2026)
//  A2 (un chiffre suivi de bout en bout) · A3 (le cycle de vie) ·
//  A6 (la répétition) · A11 (l'argent) · A13 (la trace) ·
//  TRANSVERSAL : concurrence, intégrité et cascades, répétition.
//
//  CE QUE CE BANC JOUE. Une facture — une position de coût de la Verwaltung —
//  est suivie par les PORTES RÉELLES du territoire, du magasin en mémoire au
//  chiffre du Bericht :
//     repository.zuordnungSetzen  (la décision, KV sur MEM)
//        → logic.kostenZuordnungListe / effektiveZuordnung  (la file du Statistiker)
//           → logic.rentabilitaetJeBaustelle  (la rentabilité par chantier)
//              → logic.rentabilitaetCsv  (le Bericht qui part chez le client)
//     et, en parallèle, lib/verlauf.verlaufListe("statistik") — le journal.
//  Aucun mock, aucun réseau : `setDemo(true)` met le backend KV en mémoire.
//
//  LA LOI SOUVERAINE DU LIEU est l'entrée 155 du Wortlaut : UNE facture, UN
//  chantier, UNE seule autorité. Les étalons qu'elle garde ici :
//    · n°274 — « une même facture sur deux chantiers coupait l'argent en
//      silence » : re-zuordnen doit RETIRER au premier ce qu'il DONNE au
//      second, au centime, et le dire au journal ;
//    · n°273 — « la porte Statistik déplaçait l'argent sans tenir de journal » ;
//    · n°286 — « les trois surfaces disent le même nombre ».
//
//  CE QUE CE BANC NE PEUT PAS DIRE : rien de l'écran (aucune pastille, aucune
//  colonne rendue) — c'est A9, et la ronde le sonde.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { statistikRepository } from "../repository.js";
import {
  rentabilitaetJeBaustelle, rentabilitaetCsv, kostenZuordnungListe,
  effektiveZuordnung, offeneVorschlaege, kostenmodell,
} from "../logic.js";

const BAU_A = "P-Karlsruhe Gbf";
const BAU_B = "P-Güterbahnhof Karlsruhe";
const ANKER = "2026-07-15";

/** Deux chantiers, deux Einsätze comptants chacun — le décor minimal où un
 *  euro peut MIGRER de l'un à l'autre et se laisser compter. */
const EINSAETZE = [
  { id: "e1", date: "2026-07-06", baustelle: BAU_A, kunde: "DB", wi: "2026-W28", tag: "Mo", wirk: { zaehlt: true } },
  { id: "e2", date: "2026-07-07", baustelle: BAU_A, kunde: "DB", wi: "2026-W28", tag: "Di", wirk: { zaehlt: true } },
  { id: "e3", date: "2026-07-06", baustelle: BAU_B, kunde: "DB", wi: "2026-W28", tag: "Mo", wirk: { zaehlt: true } },
  { id: "e4", date: "2026-07-07", baustelle: BAU_B, kunde: "DB", wi: "2026-W28", tag: "Di", wirk: { zaehlt: true } },
];
const ERLOES = { e1: 3000, e2: 3000, e3: 2000, e4: 2000 };
/** LA facture suivie : 1 200,00 € de la Verwaltung, catégorie libre. */
const RECHNUNG = { id: "kp-1", kategorie: "frei", bezeichnung: "Rechnung R-2026-0155",
  betrag: 1200, datum: "2026-07-08", verteilungsregel: "direkt", baustelle: BAU_A };

function rechne(decisions) {
  return rentabilitaetJeBaustelle({
    einsaetze: EINSAETZE, erloes: ERLOES, kostenPositionen: [RECHNUNG],
    decisions, periode: "monat", ankerIso: ANKER, sortBy: "name",
  });
}
const zeile = (res, name) => res.zeilen.find((z) => z.baustelle === name);
/** L'argent que le moteur RECONNAÎT — réparti ou nommé écarté. Aucun euro ne
 *  doit sortir de cette somme : c'est l'invariant de conservation d'A11. */
const gesamtKosten = (res) => Math.round(
  (res.summe.kosten + res.pauschal.nichtUmgelegt + res.pauschal.nichtZugeordnet) * 100);

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Statistiker" });
});

describe("R19 · A2 — un chiffre suivi de bout en bout (étalon n°286)", () => {
  it("les 1 200 € de la facture arrivent au chantier, à la ligne, à la somme et au CSV — le MÊME nombre", async () => {
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "manuell",
      baustelle: BAU_A, akteur: "le propriétaire" });
    const { zuordnungen } = await statistikRepository.uebersicht();
    // 1) la file du Statistiker
    const liste = kostenZuordnungListe({ kostenPositionen: [RECHNUNG], decisions: zuordnungen });
    expect(liste[0].status).toBe("manuell");
    expect(liste[0].zielBaustelle).toBe(BAU_A);
    // 2) la rentabilité
    const res = rechne(zuordnungen);
    const a = zeile(res, BAU_A), b = zeile(res, BAU_B);
    expect(a.sonstige).toBe(1200);
    expect(b.sonstige).toBe(0);
    expect(a.kosten).toBe(1200);           // aucun autre coût dans ce décor
    expect(a.gewinn).toBe(6000 - 1200);
    // 3) la somme du tableau
    expect(res.summe.sonstige).toBe(1200);
    expect(res.summe.kosten).toBe(1200);
    // 4) le Bericht (CSV) — la TROISIÈME surface, celle qui part chez le client
    const csv = rentabilitaetCsv(res);
    const ligne = csv.split("\n").find((l) => l.includes(BAU_A));
    expect(ligne, "le chantier manque au Bericht").toBeTruthy();
    // le CSV écrit la virgule décimale allemande (n°88)
    expect(ligne).toContain("1200,00");
    expect(csv).toMatch(/1200,00/);
    // et RIEN ne s'est dilué : pas un centime en pauschal
    expect(res.pauschal.gesamt).toBe(0);
    expect(res.pauschal.nichtZugeordnet).toBe(0);
  });
});

describe("R19 · A3 — le cycle de vie d'une facture (155, 34, étalon n°274)", () => {
  it("entrée → Vorschlag ouvert : personne n'a encore décidé, et le moteur le DIT", () => {
    expect(offeneVorschlaege([RECHNUNG], {})).toBe(1);
    const eff = effektiveZuordnung(RECHNUNG, null, kostenmodell(null));
    expect(eff.status).toBe("vorschlag");
    // La proposition existe (« direkt » + une Baustelle nommée), mais elle
    // reste une PROPOSITION : entrée 34, aucune Zuordnung automatique n'est
    // définitive sans un homme. Le statut ne ment pas sur ce point.
    expect(eff.baustelle).toBe(BAU_A);
  });

  it("bestätigt puis re-zugeordnet : l'ancien chantier REND exactement ce que le nouveau REÇOIT", async () => {
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "bestaetigt", akteur: "le propriétaire" });
    const avant = rechne((await statistikRepository.uebersicht()).zuordnungen);
    expect(zeile(avant, BAU_A).sonstige).toBe(1200);
    expect(zeile(avant, BAU_B).sonstige).toBe(0);

    // Le geste de l'étalon n°274 : la même facture change de chantier.
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "manuell",
      baustelle: BAU_B, akteur: "le propriétaire" });
    const apres = rechne((await statistikRepository.uebersicht()).zuordnungen);
    expect(zeile(apres, BAU_A).sonstige, "l'ancien chantier garde un euro qui ne lui appartient plus").toBe(0);
    expect(zeile(apres, BAU_B).sonstige).toBe(1200);
    // Et l'argent n'a pas été COUPÉ EN DEUX en chemin : le total ne bouge pas.
    expect(gesamtKosten(apres)).toBe(gesamtKosten(avant));
    expect(apres.summe.kosten).toBe(1200);
  });

  it("archivée : la position supprimée emporte sa décision — aucun orphelin ne survit (A10)", async () => {
    const neu = await statistikRepository.eigeneKostenSpeichern({
      kategorie: "material", bezeichnung: "Kabel", betrag: 300, datum: "2026-07-09",
      verteilungsregel: "direkt", baustelle: BAU_A, akteur: "le propriétaire" });
    await statistikRepository.zuordnungSetzen({ kostenId: neu.id, status: "manuell",
      baustelle: BAU_B, akteur: "le propriétaire" });
    expect((await statistikRepository.uebersicht()).zuordnungen[neu.id]).toBeTruthy();
    await statistikRepository.eigeneKostenLoeschen(neu.id, "le propriétaire", { grund: "Doppelt erfasst" });
    const S = await statistikRepository.uebersicht();
    expect(S.eigeneKosten.find((x) => x.id === neu.id)).toBeFalsy();
    expect(S.zuordnungen[neu.id], "une décision sans son coût est un orphelin").toBeUndefined();
  });
});

describe("R19 · A11 — l'argent : ce territoire LIT, il ne CRÉE rien", () => {
  it("un coût refusé n'est pas perdu : il redevient pauschal, et la somme se conserve au centime", async () => {
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "manuell",
      baustelle: BAU_A, akteur: "le propriétaire" });
    const direkt = rechne((await statistikRepository.uebersicht()).zuordnungen);
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "abgelehnt", akteur: "le propriétaire" });
    const abgelehnt = rechne((await statistikRepository.uebersicht()).zuordnungen);
    // même total, autre chemin : 1 200 € répartis au lieu d'être imputés
    expect(gesamtKosten(abgelehnt)).toBe(gesamtKosten(direkt));
    expect(abgelehnt.pauschal.gesamt).toBe(1200);
    expect(abgelehnt.pauschal.verteilt).toBe(1200);
    // Répartis pro Kopf & Tag sur deux chantiers à parts égales de charge :
    expect(zeile(abgelehnt, BAU_A).pauschalUmlage + zeile(abgelehnt, BAU_B).pauschalUmlage).toBe(1200);
    expect(zeile(abgelehnt, BAU_A).sonstige).toBe(0);
  });

  it("une facture dont l'A-Nummer ne trouve aucun chantier ATTEND, visible — elle ne se perd pas (A5)", () => {
    // Entrées 18/19 : l'attribution par A-NUMMER. Une A-Nr. saisie mais
    // introuvable n'est PAS une pauschalisation — c'est une question posée à
    // l'homme (`kostenVorschlag` : « on ne devine pas »). Le montant se lit
    // alors dans `nichtZugeordnet` (Regel 8 : ce qui n'est pas réparti reste
    // un chiffre VISIBLE du résultat).
    const ohneZiel = { ...RECHNUNG, id: "kp-2", baustelle: "", zielAnr: "A-9999" };
    const res = rentabilitaetJeBaustelle({ einsaetze: EINSAETZE, erloes: ERLOES,
      kostenPositionen: [ohneZiel], decisions: {}, periode: "monat", ankerIso: ANKER });
    expect(res.pauschal.nichtZugeordnet).toBe(1200);
    expect(res.summe.sonstige).toBe(0);
    expect(res.pauschal.verteilt).toBe(0);
    expect(gesamtKosten(res), "l'euro en attente doit rester dans la somme visible").toBe(120000);
  });
});

describe("R19 · A13 — la trace : chaque déplacement d'argent porte son homme (étalon n°273)", () => {
  it("les deux Zuordnungen successives laissent DEUX lignes, avec l'état d'avant et celui d'après", async () => {
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "manuell",
      baustelle: BAU_A, akteur: "le propriétaire" });
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "manuell",
      baustelle: BAU_B, akteur: "le propriétaire" });
    const log = (await verlaufListe("statistik")).filter((e) => e.aktion === "kosten_zuordnung");
    expect(log, "deux mouvements, deux lignes").toHaveLength(2);
    const deux = log.find((e) => String(e.nachher).includes(BAU_B));
    expect(deux.vorher, "le journal doit dire D'OÙ l'argent vient").toContain(BAU_A);
    expect(deux.nachher).toContain(BAU_B);
    expect(deux.akteur).toBe("le propriétaire");
    expect(deux.rolle).toBe("Statistiker");
    expect(deux.ref).toBe("kp-1");
    expect(deux.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("régler le modèle de coûts — un geste qui déplace une CATÉGORIE entière — se journalise aussi", async () => {
    await statistikRepository.kostenmodellSetzen({ kategorie: "frei", wirkung: "pauschal_umsatz", akteur: "le propriétaire" });
    const e = (await verlaufListe("statistik")).find((x) => x.aktion === "kostenmodell_gesetzt");
    expect(e).toBeTruthy();
    expect(e.vorher).toBeNull();
    expect(e.nachher).toBe("pauschal_umsatz");
    // et le réglage AGIT vraiment sur l'atterrissage des euros (pas un décor).
    // La position ne dit RIEN d'elle-même (ni Baustelle, ni A-Nr., ni règle) :
    // c'est exactement le cas où le modèle de la catégorie tranche — le plus
    // précis gagne partout ailleurs.
    const ohneEigeneRegel = { id: "kp-9", kategorie: "frei", bezeichnung: "Rechnung ohne Ziel",
      betrag: 1200, datum: "2026-07-08" };
    const S = await statistikRepository.uebersicht();
    const res = rentabilitaetJeBaustelle({ einsaetze: EINSAETZE, erloes: ERLOES,
      kostenPositionen: [ohneEigeneRegel], decisions: {}, einstellungen: S.einstellungen,
      periode: "monat", ankerIso: ANKER, sortBy: "name" });
    expect(res.pauschal.umsatzanteil).toBe(1200);
    // 6 000 / 10 000 des recettes → 720 € pour BAU_A, 480 € pour BAU_B.
    expect(zeile(res, BAU_A).pauschalUmlage).toBe(720);
    expect(zeile(res, BAU_B).pauschalUmlage).toBe(480);
  });
});

describe("R19 · A6 et TRANSVERSAL-répétition — le même geste deux fois", () => {
  it("zuordner DEUX FOIS le même chantier : un seul état, un seul euro — jamais deux", async () => {
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "manuell",
      baustelle: BAU_A, akteur: "le propriétaire" });
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "manuell",
      baustelle: BAU_A, akteur: "le propriétaire" });
    const S = await statistikRepository.uebersicht();
    expect(Object.keys(S.zuordnungen), "155 : UNE facture, UNE autorité").toEqual(["kp-1"]);
    const res = rechne(S.zuordnungen);
    expect(zeile(res, BAU_A).sonstige, "le rejeu a-t-il compté l'euro deux fois ?").toBe(1200);
    expect(res.summe.kosten).toBe(1200);
    // Le rejeu se VOIT quand même au journal : deux gestes, deux lignes — un
    // geste sans effet reste un geste, et le lendemain il explique une lecture.
    const log = (await verlaufListe("statistik")).filter((e) => e.aktion === "kosten_zuordnung");
    expect(log).toHaveLength(2);
    expect(log.find((e) => e.vorher === e.nachher), "le rejeu doit se lire comme un non-mouvement").toBeTruthy();
  });

  it("la même facture saisie deux fois reste DEUX positions distinctes — la fusion serait une perte", async () => {
    const a = await statistikRepository.eigeneKostenSpeichern({ kategorie: "frei",
      kategorieFrei: "Rechnungen", bezeichnung: "Rechnung R-0155", betrag: 500, datum: "2026-07-08",
      verteilungsregel: "direkt", baustelle: BAU_A, akteur: "le propriétaire" });
    const b = await statistikRepository.eigeneKostenSpeichern({ kategorie: "frei",
      kategorieFrei: "Rechnungen", bezeichnung: "Rechnung R-0155", betrag: 500, datum: "2026-07-08",
      verteilungsregel: "direkt", baustelle: BAU_A, akteur: "le propriétaire" });
    expect(a.id).not.toBe(b.id);
    const S = await statistikRepository.uebersicht();
    expect(S.eigeneKosten).toHaveLength(2);
    // Le doublon est un SOUPÇON à lever par un homme (§E, doppelVerdacht), pas
    // une absorption silencieuse : les deux montants existent et se comptent.
    const res = rentabilitaetJeBaustelle({ einsaetze: EINSAETZE, erloes: ERLOES,
      kostenPositionen: S.eigeneKosten, decisions: S.zuordnungen,
      periode: "monat", ankerIso: ANKER, sortBy: "name" });
    expect(zeile(res, BAU_A).sonstige).toBe(1000);
  });
});

describe("R19 · TRANSVERSAL — concurrence et intégrité (155 sous la course)", () => {
  it("deux sessions zuordnent la MÊME facture en même temps : une seule autorité en sort", async () => {
    // Le repository du lieu est sériel (`seriellesRepository`) : les deux
    // gestes se rangent, ils ne s'entrelacent pas. Ce qui est mesuré ici, c'est
    // le RÉSULTAT — un seul état final, jamais deux Baustellen pour une facture.
    await Promise.all([
      statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "manuell", baustelle: BAU_A, akteur: "Anna" }),
      statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "manuell", baustelle: BAU_B, akteur: "Bruno" }),
    ]);
    const S = await statistikRepository.uebersicht();
    const z = S.zuordnungen["kp-1"];
    expect(z, "la décision a disparu dans la course").toBeTruthy();
    expect([BAU_A, BAU_B]).toContain(z.baustelle);
    const res = rechne(S.zuordnungen);
    // L'argent est chez UN seul, en entier — jamais 600/600, jamais 1200/1200.
    const somme = zeile(res, BAU_A).sonstige + zeile(res, BAU_B).sonstige;
    expect(somme, "l'argent a été coupé ou dupliqué par la course (n°274)").toBe(1200);
    expect(Math.min(zeile(res, BAU_A).sonstige, zeile(res, BAU_B).sonstige)).toBe(0);
    // Et les DEUX gestes sont au journal : le perdant de la course aussi.
    const log = (await verlaufListe("statistik")).filter((e) => e.aktion === "kosten_zuordnung");
    expect(log).toHaveLength(2);
    expect(log.map((e) => e.akteur).sort()).toEqual(["Anna", "Bruno"]);
  });

  it("intégrité : la décision écrite au magasin et le chiffre du tableau disent la MÊME Baustelle", async () => {
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "manuell",
      baustelle: BAU_B, akteur: "le propriétaire" });
    const S = await statistikRepository.uebersicht();
    const gespeichert = S.zuordnungen["kp-1"].baustelle;
    const gerechnet = kostenZuordnungListe({ kostenPositionen: [RECHNUNG], decisions: S.zuordnungen })[0].zielBaustelle;
    const imTabelle = rechne(S.zuordnungen).zeilen.filter((z) => z.sonstige > 0).map((z) => z.baustelle);
    expect(gerechnet).toBe(gespeichert);
    expect(imTabelle).toEqual([gespeichert]);
  });
});
