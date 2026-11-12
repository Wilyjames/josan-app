// ============================================================
//  BANC DE CONSTRUCTION — STATISTIK, RONDE 6 (04.09.2026)
//
//  CE QU'IL MESURE, ET POURQUOI IL EXISTE. Deux audits en lecture seule ont
//  nommé, dans ce territoire, six situations où l'argent bougeait sans garde,
//  sans nom, ou sans retour :
//
//   ① Le Monatsabschluss ne figeait AUCUN chiffre de la Statistik
//      (ENTSCHEIDUNGEN §6.6, encadré : « grep abschluss dans modules/statistik/
//      = 2 hits, tous deux dans un test » ; SZENARIEN S60 : « le mois se ferme
//      le 01.10 et refuse ensuite » — acte manquant).
//   ② Aucune garde de rôle : SZENARIEN S59 — « StatistikBereich.jsx n'appelle
//      jamais darfSchreiben, les boutons restent armés, et statistik/
//      repository.js n'a aucune garde de rôle ».
//   ③ « Eigene Kosten » ne se corrigeait pas : la porte SAIT modifier
//      (repository, champ `id`) et n'avait pas d'appelant — corriger
//      1 150,00 € frappé pour 1 150,50 € imposait de supprimer et re-saisir.
//   ④ `eigeneKostenLoeschen` était IRRÉVERSIBLE et sa trace ne gardait que
//      `kategorie` + `betrag` : pas de quoi re-saisir la ligne.
//   ⑤ `hooks.js:182` mangeait le 2ᵉ argument `akteur` → un geste d'argent
//      journalisé sans nom.
//   ⑥ La Wirkung mesurée ne se corrigeait pas : 15 000 € frappés pour 1 500 €
//      restaient (le bouton disparaissait au moment même de la mesure).
//
//  AUCUN MOCK : le magasin en mémoire (MEM/DEMO de lib/storage.js), le vrai
//  journal (lib/verlauf.js) et son lecteur, le vrai dépôt de clôture
//  (modules/abschluss). Les composants sont RENDUS par react-dom/server.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { statistikRepository, monatsWache, rollenWache } from "../repository.js";
import { entscheidungRepository } from "../entscheidungen.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import KostenInventar from "../components/KostenInventar.jsx";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Statistiker" });
});

/** La ligne d'un acte, telle que l'écran Verlauf la lit. */
async function zeile(aktion, ref) {
  const log = await verlaufListe("statistik");
  return log.find((e) => e.aktion === aktion && (ref == null || e.ref === ref));
}

/** Fermer un mois pour de vrai, par la porte de la maison. */
async function monatSchliessen(monat) {
  await abschlussRepository.schliessen({ monat, akteur: "Chefin", rolle: "master" });
  expect(await abschlussRepository.istGeschlossen(monat)).toBe(true);
}

// ============================================================
//  ① LE VERROU DU MOIS CLOS — les quatre portes datées le respectent
//
//  05.09.2026 · S59 — CE BLOC EST RESSERRÉ, PAS DÉSARMÉ.
//
//  Il épinglait, depuis le 04.09, « un mois de paie clos refuse TOUTE écriture
//  datée de la Statistik ». Le cahier S59 exige DEUX serrures distinctes, et
//  le propriétaire l'a tranché le 05.09 : « La serrure du Lohn refuse un coût Lohn sur
//  09/2026 » ET « La serrure du Lohn ne bloque pas un coût Kfz — acceptée,
//  09/2026 ». Le Monatsabschluss photographie la PAIE ; il n'a jamais eu
//  autorité sur un leasing, une assurance ou une réparation de véhicule, et sa
//  phrase de refus renvoie elle-même vers « Lohn · Monatsabschluss ».
//
//  Chaque cellule d'origine reste donc là, avec sa force intacte — sur un
//  poste de PAIE — et gagne sa jumelle : le même geste sur un poste hors paie
//  passe. Aucune n'a été retirée, aucune n'a été affaiblie ; ce qui a changé,
//  c'est le DOMAINE de la serrure, et il est nommé à chaque ligne.
// ============================================================
/** Le poste de PAIE, tel que la maison le nomme (geld.js#AUSGABE_TYPEN). */
const LOHN_POSTEN = { kategorie: "frei", kategorieFrei: "Lohn/Gehalt" };

describe("① Monatsabschluss — la Statistik ne réécrit plus un mois payé DE PAIE", () => {
  it("eigeneKostenSpeichern refuse une position de PAIE datée dans le mois clos", async () => {
    await monatSchliessen("2026-08");
    await expect(statistikRepository.eigeneKostenSpeichern({
      ...LOHN_POSTEN, bezeichnung: "Nachzahlung",
      betrag: 900, datum: "2026-08-14", baustelle: "Karlsruhe Gbf",
      verteilungsregel: "direkt", akteur: "le propriétaire",
    })).rejects.toThrow(/abgeschlossen/i);
    // Et rien n'est entré : le refus n'écrit pas à moitié.
    const ue = await statistikRepository.uebersicht();
    expect(ue.eigeneKosten).toHaveLength(0);
  });

  it("S59 — mais un coût de VÉHICULE du même mois clos passe : deux serrures", async () => {
    await monatSchliessen("2026-08");
    const kfz = await statistikRepository.eigeneKostenSpeichern({
      kategorie: "leasing", bezeichnung: "Reparatur Transporter",
      betrag: 664, datum: "2026-08-14", baustelle: "Karlsruhe Gbf",
      verteilungsregel: "direkt", akteur: "le propriétaire",
    });
    expect(kfz.betrag, "le verrou de la paie bloquait une réimputation de frais véhicule").toBe(664);
  });

  it("le mois OUVERT passe, le mois VOISIN aussi — le verrou ne déborde pas", async () => {
    await monatSchliessen("2026-08");
    const k = await statistikRepository.eigeneKostenSpeichern({
      kategorie: "frei", kategorieFrei: "Zaun", betrag: 900, datum: "2026-09-02",
      baustelle: "Karlsruhe Gbf", verteilungsregel: "direkt", akteur: "le propriétaire",
    });
    expect(k.betrag).toBe(900);
  });

  it("une position de PAIE posée avant la clôture ne se déplace plus hors du mois clos", async () => {
    const k = await statistikRepository.eigeneKostenSpeichern({
      ...LOHN_POSTEN, betrag: 900, datum: "2026-08-14",
      baustelle: "Karlsruhe Gbf", verteilungsregel: "direkt", akteur: "le propriétaire",
    });
    await monatSchliessen("2026-08");
    // On tente de la re-dater en septembre : la garde lit AUSSI la date d'avant.
    await expect(statistikRepository.eigeneKostenSpeichern({
      ...k, datum: "2026-09-01", akteur: "le propriétaire",
    })).rejects.toThrow(/abgeschlossen/i);
  });

  it("eigeneKostenLoeschen refuse une position de PAIE dans le mois clos — le montant payé reste", async () => {
    const k = await statistikRepository.eigeneKostenSpeichern({
      ...LOHN_POSTEN, betrag: 900, datum: "2026-08-14",
      baustelle: "Karlsruhe Gbf", verteilungsregel: "direkt", akteur: "le propriétaire",
    });
    await monatSchliessen("2026-08");
    await expect(statistikRepository.eigeneKostenLoeschen(k.id, "le propriétaire", { grund: "Tippfehler" }))
      .rejects.toThrow(/abgeschlossen/i);
    const ue = await statistikRepository.uebersicht();
    expect(ue.eigeneKosten).toHaveLength(1);
  });

  it("zuordnungSetzen refuse quand la date du coût tombe dans le mois clos", async () => {
    await monatSchliessen("2026-08");
    await expect(statistikRepository.zuordnungSetzen({
      kostenId: "kp-5", status: "bestaetigt", akteur: "le propriétaire", datum: "2026-08-20",
    })).rejects.toThrow(/abgeschlossen/i);
    // sans date, la question ne se pose pas — on ne bloque pas sur ce qu'on ignore
    const r = await statistikRepository.zuordnungSetzen({
      kostenId: "kp-5", status: "bestaetigt", akteur: "le propriétaire" });
    expect(r.status).toBe("bestaetigt");
  });

  it("kostenmodellSetzen refuse un poste de PAIE quand l'écran est posé sur un mois clos", async () => {
    await monatSchliessen("2026-08");
    await expect(statistikRepository.kostenmodellSetzen({
      kategorie: "Lohn/Gehalt", wirkung: "direkt", akteur: "le propriétaire", monat: "2026-08",
    })).rejects.toThrow(/abgeschlossen/i);
    // S59 : régler « material » ne déplace aucun euro de paie — le mois de
    // paie clos ne l'interdit plus (« Material 62,00 €, avant = après »).
    const mat = await statistikRepository.kostenmodellSetzen({
      kategorie: "material", wirkung: "direkt", akteur: "le propriétaire", monat: "2026-08" });
    expect(mat.kostenmodell.material).toBe("direkt");
    // le même geste sur un mois ouvert passe
    const e = await statistikRepository.kostenmodellSetzen({
      kategorie: "material", wirkung: "pauschal_tage", akteur: "le propriétaire", monat: "2026-09" });
    expect(e.kostenmodell.material).toBe("pauschal_tage");
  });

  it("monatsWache : la date illisible et le magasin vide ne deviennent JAMAIS un refus", async () => {
    await expect(monatsWache(null)).resolves.toBeUndefined();
    await expect(monatsWache("pas-une-date")).resolves.toBeUndefined();
    await expect(monatsWache("2026-09-01")).resolves.toBeUndefined();
  });
});

// ============================================================
//  ② LA GARDE DE RÔLE — S59
// ============================================================
describe("② le profil sans droit est refusé par la PORTE, pas seulement par l'écran", () => {
  const OHNE_RECHT = ["kraftstoff", "material", "lohn", "fuhrpark", "unterkunft"];
  const MIT_RECHT = ["master", "chefin", "statistiker"];

  it("rollenWache : les trois profils du domaine « kosten » passent, les autres non", () => {
    for (const d of MIT_RECHT) expect(() => rollenWache(d)).not.toThrow();
    for (const d of OHNE_RECHT) expect(() => rollenWache(d)).toThrow(/Schreibrechte/);
    // Un appel sans profil (commande, seed, banc d'avant ce jour) ne change pas.
    expect(() => rollenWache(undefined)).not.toThrow();
  });

  it("eigeneKostenSpeichern refuse le Kraftstoff-Profil, accepte le Statistiker", async () => {
    await expect(statistikRepository.eigeneKostenSpeichern({
      kategorie: "frei", kategorieFrei: "X", betrag: 50, datum: "2026-09-02",
      baustelle: "Karlsruhe Gbf", verteilungsregel: "direkt",
      akteur: "Winter", drole: "kraftstoff",
    })).rejects.toThrow(/Schreibrechte/);
    const ok = await statistikRepository.eigeneKostenSpeichern({
      kategorie: "frei", kategorieFrei: "X", betrag: 50, datum: "2026-09-02",
      baustelle: "Karlsruhe Gbf", verteilungsregel: "direkt",
      akteur: "le propriétaire", drole: "statistiker" });
    expect(ok.betrag).toBe(50);
  });

  it("kostenmodellSetzen et eigeneKostenLoeschen refusent aussi", async () => {
    await expect(statistikRepository.kostenmodellSetzen({
      kategorie: "material", wirkung: "direkt", drole: "material" })).rejects.toThrow(/Schreibrechte/);
    await expect(statistikRepository.eigeneKostenLoeschen("x", "Winter", { drole: "kraftstoff" }))
      .rejects.toThrow(/Schreibrechte/);
  });

  it("l'écran KostenInventar : le sélecteur est OUVERT au Statistiker, FERMÉ au Kraftstoff", () => {
    const st = { alleKosten: [{ id: "a", kategorie: "material", betrag: 100, datum: "2026-09-02" }],
      einstellungen: { kostenmodell: { material: "direkt" } } };
    // Le JSX est desactive dans les `.test.js` (parser oxc) : `createElement`
    // rend EXACTEMENT le meme arbre, comme le banc voisin K-1677.
    const mit = renderToStaticMarkup(
      createElement(KostenInventar, { st, drole: "statistiker", akteur: "Statistiker" }));
    const ohne = renderToStaticMarkup(
      createElement(KostenInventar, { st, drole: "kraftstoff", akteur: "Kraftstoff" }));
    // Le <select> qui déplace les milliers d'euros : actif d'un côté, désactivé de l'autre.
    expect(mit).toContain("ki-wahl");
    expect(mit).not.toMatch(/class="jw inp ki-wahl"><button[^>]*disabled/);
    expect(ohne).toMatch(/class="jw inp ki-wahl"><button[^>]*disabled/);
    // Et le retour au standard n'est même pas rendu pour le profil sans droit.
    expect(ohne).not.toContain("linkbtn");
  });
});

// ============================================================
//  ③ « EIGENE KOSTEN » SE CORRIGE — la porte avait raison, l'écran manquait
// ============================================================
describe("③ la correction d'un montant garde l'id, la date de création et le motif", () => {
  it("1 150,00 € corrigé en 1 150,50 € : une seule ligne, un seul id", async () => {
    const k = await statistikRepository.eigeneKostenSpeichern({
      kategorie: "frei", kategorieFrei: "Fremdleistung", bezeichnung: "Sicherung",
      betrag: 1150, datum: "2026-09-02", baustelle: "Karlsruhe Gbf",
      verteilungsregel: "direkt", akteur: "le propriétaire" });
    const korr = await statistikRepository.eigeneKostenSpeichern({
      ...k, betrag: 1150.5, akteur: "le propriétaire", drole: "statistiker", grund: "Tippfehler im Beleg" });
    expect(korr.id).toBe(k.id);
    expect(korr.createdAt).toBe(k.createdAt);
    expect(korr.betrag).toBe(1150.5);
    const ue = await statistikRepository.uebersicht();
    expect(ue.eigeneKosten).toHaveLength(1);
    // La ligne de Verlauf porte l'avant, l'après ET le motif.
    const e = await zeile("eigene_kosten_geaendert", k.id);
    expect(e, "aucune ligne de correction dans le Verlauf").toBeTruthy();
    expect(e.vorher).toMatch(/1\.?150/);
    expect(e.nachher).toMatch(/1\.?150,50|1150.5/);
    expect(e.grund).toBe("Tippfehler im Beleg");
    expect(e.akteur).toBe("le propriétaire");
  });

  it("une correction faite depuis l'écran SANS motif est refusée", async () => {
    const k = await statistikRepository.eigeneKostenSpeichern({
      kategorie: "frei", kategorieFrei: "F", betrag: 100, datum: "2026-09-02",
      baustelle: "Karlsruhe Gbf", verteilungsregel: "direkt", akteur: "le propriétaire" });
    await expect(statistikRepository.eigeneKostenSpeichern({
      ...k, betrag: 200, akteur: "le propriétaire", drole: "statistiker" }))
      .rejects.toThrow(/Grund/);
    await expect(statistikRepository.eigeneKostenSpeichern({
      ...k, betrag: 200, akteur: "le propriétaire", drole: "statistiker", grund: "   " }))
      .rejects.toThrow(/Grund/);
  });
});

// ============================================================
//  ④ + ⑤ LA CORBEILLE — supprimer n'est plus perdre, et l'auteur a un nom
// ============================================================
describe("④ la suppression part à la corbeille et revient avec son motif", () => {
  const pose = () => statistikRepository.eigeneKostenSpeichern({
    kategorie: "frei", kategorieFrei: "Nachunternehmer", bezeichnung: "Fremdleistung",
    betrag: 480, datum: "2026-09-02", baustelle: "Güterbahnhof Karlsruhe",
    verteilungsregel: "direkt", akteur: "le propriétaire" });

  it("la position quitte la rentabilité MAIS reste lisible, entière", async () => {
    const k = await pose();
    await statistikRepository.eigeneKostenLoeschen(k.id, "le propriétaire",
      { drole: "statistiker", grund: "doppelt erfasst" });
    const ue = await statistikRepository.uebersicht();
    expect(ue.eigeneKosten).toHaveLength(0);      // plus dans aucun total
    expect(ue.papierkorb).toHaveLength(1);
    const p = ue.papierkorb[0];
    // Tout ce que la trace ne gardait PAS et qui manquait pour re-saisir :
    expect(p.bezeichnung).toBe("Fremdleistung");
    expect(p.datum).toBe("2026-09-02");
    expect(p.baustelle).toBe("Güterbahnhof Karlsruhe");
    expect(p.verteilungsregel).toBe("direkt");
    expect(p.geloeschtVon).toBe("le propriétaire");
    expect(p.geloeschtGrund).toBe("doppelt erfasst");
  });

  it("⑤ le journal de la suppression porte le NOM (le hook mangeait le 2ᵉ argument)", async () => {
    const k = await pose();
    await statistikRepository.eigeneKostenLoeschen(k.id, "Vera Klein",
      { drole: "chefin", grund: "storniert" });
    const e = await zeile("eigene_kosten_geloescht", k.id);
    expect(e.akteur, "geste d'argent journalisé sans nom").toBe("Vera Klein");
    expect(e.grund).toBe("storniert");
    expect(e.details.bezeichnung).toBe("Fremdleistung");
    expect(e.details.datum).toBe("2026-09-02");
    expect(e.details.baustelle).toBe("Güterbahnhof Karlsruhe");
    expect(e.details.wiederherstellbar).toBe(true);
  });

  it("le retour exige un motif, remet le montant et sonne la cloche", async () => {
    const k = await pose();
    await statistikRepository.eigeneKostenLoeschen(k.id, "le propriétaire",
      { drole: "statistiker", grund: "Irrtum" });
    // sans motif : refus
    await expect(statistikRepository.eigeneKostenWiederherstellen({
      id: k.id, akteur: "le propriétaire", drole: "statistiker" })).rejects.toThrow(/Grund/);
    // profil sans droit : refus
    await expect(statistikRepository.eigeneKostenWiederherstellen({
      id: k.id, akteur: "Winter", drole: "kraftstoff", grund: "x" })).rejects.toThrow(/Schreibrechte/);
    const zurueck = await statistikRepository.eigeneKostenWiederherstellen({
      id: k.id, akteur: "le propriétaire", drole: "statistiker", grund: "Beleg doch gültig" });
    expect(zurueck.betrag).toBe(480);
    expect(zurueck.geloeschtGrund).toBeUndefined(); // la ligne revient PROPRE
    const ue = await statistikRepository.uebersicht();
    expect(ue.eigeneKosten).toHaveLength(1);
    expect(ue.papierkorb).toHaveLength(0);
    // la ligne de Verlauf
    const e = await zeile("eigene_kosten_wiederhergestellt", k.id);
    expect(e.grund).toBe("Beleg doch gültig");
    expect(e.vorher).toBe(null);
    expect(e.nachher).toMatch(/480/);
    // la cloche, relue chez son destinataire
    const nachrichten = await notificationsRepository.list({ art: "dispo", drole: "statistiker" });
    expect(nachrichten.some((n) => n.typ === "statistik_kosten_zurueck"),
      "aucune cloche pour le bureau qui tient le grand livre").toBe(true);
  });

  // 05.09.2026 · S59 — RESSERRÉ. Ce banc jugeait le retour d'une
  // Fremdleistung ; la serrure de la PAIE n'a jamais eu autorité sur elle.
  // On garde donc les deux moitiés, chacune sur son domaine : le retour d'une
  // ligne de PAIE se refuse sur un mois clos, celui d'un poste hors paie
  // passe — et le « deux fois de suite » reste intact.
  it("le retour d'une ligne de PAIE se refuse sur un mois clos, et jamais deux fois de suite", async () => {
    const lohn = await statistikRepository.eigeneKostenSpeichern({
      ...LOHN_POSTEN, bezeichnung: "Nachzahlung", betrag: 120, datum: "2026-09-02",
      baustelle: "Güterbahnhof Karlsruhe", verteilungsregel: "direkt", akteur: "le propriétaire" });
    const k = await pose();
    for (const x of [lohn, k])
      await statistikRepository.eigeneKostenLoeschen(x.id, "le propriétaire",
        { drole: "statistiker", grund: "Irrtum" });
    await monatSchliessen("2026-09");
    await expect(statistikRepository.eigeneKostenWiederherstellen({
      id: lohn.id, akteur: "le propriétaire", drole: "statistiker", grund: "doch" }))
      .rejects.toThrow(/abgeschlossen/i);
    // S59 : la Fremdleistung, elle, revient — la paie ne la verrouille pas.
    const frei = await statistikRepository.eigeneKostenWiederherstellen({
      id: k.id, akteur: "le propriétaire", drole: "statistiker", grund: "doch" });
    expect(frei.betrag).toBe(480);
    await abschlussRepository.oeffnen({ monat: "2026-09", akteur: "Chefin",
      rolle: "master", grund: "Nachtrag" });
    await statistikRepository.eigeneKostenWiederherstellen({
      id: lohn.id, akteur: "le propriétaire", drole: "statistiker", grund: "doch" });
    await expect(statistikRepository.eigeneKostenWiederherstellen({
      id: k.id, akteur: "le propriétaire", drole: "statistiker", grund: "nochmal" }))
      .rejects.toThrow(/Papierkorb/);
  });
});

// ============================================================
//  ⑥ LA MESURE FAUSSE SE RECTIFIE — la porte l'a toujours su
// ============================================================
describe("⑥ Wirkung — 15 000 € frappés pour 1 500 € ne restent pas", () => {
  // BUGS-947 · S191-2 : la carte est menée jusqu'à « Umgesetzt » par les
  // vraies portes avant qu'on mesure son effet. Ce cas mesure la
  // RECTIFICATION d'une mesure (le §K du 04.09), et elle est inchangée ; ce
  // que le raccourci d'avant gardait en plus, c'est de chiffrer le résultat
  // d'une mesure que personne n'avait décidée — le défaut S191-2.
  const vorschlagen = async () => {
    const e = await entscheidungRepository.vorschlagen({
      baustelle: "Karlsruhe Gbf", problem: "Kraftstoff zu hoch",
      massnahme: "Ein Fahrzeug weniger", verantwortlich: "Winter",
      bereich: "kraftstoff", potenzialKosten: 2000, potenzialErloes: 0,
    }, "le propriétaire");
    await entscheidungRepository.statusSetzen(e.id, "Entschieden", "GF");
    await entscheidungRepository.statusSetzen(e.id, "In Umsetzung", "EL");
    await entscheidungRepository.statusSetzen(e.id, "Umgesetzt", "EL");
    return e;
  };

  it("la mesure rectifiée porte l'ancien chiffre, le nouveau et le motif", async () => {
    const e = await vorschlagen();
    await entscheidungRepository.wirkungErfassen(e.id, 15000, "le propriétaire", null,
      { erreichtKosten: 15000, erreichtErloes: 0 });
    let liste = await entscheidungRepository.liste();
    expect(liste[0].erreicht).toBe(15000);
    const terminal = liste[0].status;
    expect(["Wirkung bestätigt", "Ohne Wirkung"]).toContain(terminal);

    // La rectification — depuis le statut TERMINAL, avec motif.
    await entscheidungRepository.wirkungErfassen(e.id, 1500, "le propriétaire",
      "Komma verrutscht", { erreichtKosten: 1500, erreichtErloes: 0 });
    liste = await entscheidungRepository.liste();
    expect(liste[0].erreicht).toBe(1500);

    const log = (await verlaufListe("statistik"))
      .filter((x) => x.aktion === "entscheidung_wirkung" && x.ref === e.id);
    expect(log).toHaveLength(2);
    const korr = log.find((x) => x.details && x.details.korrektur === true);
    expect(korr, "la rectification ne se distingue pas de la première mesure").toBeTruthy();
    expect(korr.grund).toBe("Komma verrutscht");
    expect(korr.vorher).toMatch(/15\.?000/);
    expect(korr.nachher).toMatch(/1\.?500/);
  });

  it("la sortie d'« Abgelehnt » : la porte l'accepte, avec le motif au journal", async () => {
    const e = await vorschlagen();
    await entscheidungRepository.statusSetzen(e.id, "Abgelehnt", "le propriétaire", "zu teuer");
    expect((await entscheidungRepository.liste())[0].status).toBe("Abgelehnt");
    await entscheidungRepository.statusSetzen(e.id, "In Prüfung", "Vera Klein", "Budget freigegeben");
    const nach = (await entscheidungRepository.liste())[0];
    expect(nach.status).toBe("In Prüfung");
    const auf = (await verlaufListe("statistik")).find(
      (x) => x.aktion === "entscheidung_status" && x.vorher === "Abgelehnt");
    expect(auf, "la levée d'une Ablehnung ne laisse pas de trace").toBeTruthy();
    expect(auf.nachher).toBe("In Prüfung");
    expect(auf.grund).toBe("Budget freigegeben");
    expect(auf.akteur).toBe("Vera Klein");
  });
});
