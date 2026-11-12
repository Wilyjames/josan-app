// ============================================================
//  BANC DE CONSTRUCTION — STATISTIK / RECHNUNGEN, RONDE 7 (04.09.2026)
//
//  CE QU'IL MESURE, ET POURQUOI IL EXISTE. La ronde 6 a rendu révisables les
//  décisions UNITAIRES de ce territoire (corriger une position, la ressortir
//  de la corbeille, rectifier une Wirkung mesurée). Elle a laissé NOMMÉES,
//  dans `docs/AUTOPILOT/V10/RUNDEN/ronde-6-offen.md`, quatre situations où
//  l'argent bougeait encore sans retour ou sans nom :
//
//   ① LA REPRISE EN MASSE. « ⚡ Alle Vorschläge annehmen » décide de N
//      imputations d'un clic ; défaire demandait N clics, carte par carte.
//      Une asymétrie de cet ordre-là rend la décision définitive EN PRATIQUE
//      tout en se disant révisable (offen, rang 1).
//   ② LE `Zurücksetzen` QUI MENTAIT AU SERVEUR. `kosten_zuordnung_*` a trois
//      RPC et aucune pour défaire : sous `dualSchreiben`, le KV effaçait la
//      décision, le serveur la gardait. La ronde 6 le DISAIT (`serverOffen`) ;
//      la ronde 7 écrit la RPC jumelle et REPLIE explicitement dessus tant que
//      la migration n'est pas appliquée — c'est le propriétaire qui l'applique (offen).
//   ③ LE LEISTUNGSZEITRAUM MUET. Accepter/changer/défaire la période d'une
//      facture redistribue son Erlös sur d'autres Baustellen (`lib/geld.js:216`)
//      et ne posait AUCUN `logEreignis`, aucune garde de rôle, aucun verrou de
//      mois clos (offen, rang 3).
//   ④ LES SEUILS SANS RETOUR (offen, rang 2) et LA PROPOSITION MAL FRAPPÉE
//      (offen, rang 4) : les Wirtschafts-Regeln se réécrivaient sans jamais
//      revenir au standard de la maison, et un `massnahme` mal saisi se
//      traînait jusqu'au résultat mesuré.
//
//  AUCUN MOCK : le magasin en mémoire (MEM/DEMO de lib/storage.js), le vrai
//  journal (lib/verlauf.js) et son lecteur, le vrai dépôt de clôture
//  (modules/abschluss), les vraies cloches. Les composants sont RENDUS par
//  react-dom/server. Modèle : `agenten-bau-statistik-revidierbar.test.js`.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { statistikRepository } from "../repository.js";
import { entscheidungRepository, wirtschaftRegelnRepository } from "../entscheidungen.js";
import { WIRTSCHAFT_REGELN_STANDARD } from "../wirtschaft.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { ZuordnungTab, RechnungZeitraumVorschlag } from "../components/StatistikBereich.jsx";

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

/** Trois décisions posées, comme après un « ⚡ Alle Vorschläge annehmen ». */
async function dreiEntscheidungen() {
  await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "bestaetigt", akteur: "le propriétaire" });
  await statistikRepository.zuordnungSetzen({ kostenId: "kp-2", status: "manuell",
    baustelle: "Karlsruhe Gbf", akteur: "le propriétaire" });
  await statistikRepository.zuordnungSetzen({ kostenId: "kp-3", status: "abgelehnt", akteur: "le propriétaire" });
}

// ============================================================
//  ① LA REPRISE EN MASSE — l'inverse du geste de masse existe
// ============================================================
describe("① Zuordnungen — N décisions se défont comme elles se sont prises", () => {
  it("les trois décisions retournent dans la file des Vorschläge", async () => {
    await dreiEntscheidungen();
    const r = await statistikRepository.zuordnungenZuruecksetzen({
      kostenIds: ["kp-1", "kp-2", "kp-3"], akteur: "le propriétaire", drole: "statistiker",
      grund: "Falscher Monat importiert" });
    expect(r.zurueck.map((z) => z.kostenId).sort()).toEqual(["kp-1", "kp-2", "kp-3"]);
    const ue = await statistikRepository.uebersicht();
    expect(Object.keys(ue.zuordnungen)).toHaveLength(0);
  });

  it("SANS MOTIF, rien ne bouge — défaire N imputations est une décision", async () => {
    await dreiEntscheidungen();
    await expect(statistikRepository.zuordnungenZuruecksetzen({
      kostenIds: ["kp-1"], akteur: "le propriétaire", drole: "statistiker", grund: "  " }))
      .rejects.toThrow(/Grund/i);
    const ue = await statistikRepository.uebersicht();
    expect(ue.zuordnungen["kp-1"].status).toBe("bestaetigt");
  });

  it("un profil SANS droit sur les Kosten est refusé", async () => {
    await dreiEntscheidungen();
    await expect(statistikRepository.zuordnungenZuruecksetzen({
      kostenIds: ["kp-1"], akteur: "Winter", drole: "kraftstoff", grund: "Versehen" }))
      .rejects.toThrow(/Schreibrechte/i);
    const ue = await statistikRepository.uebersicht();
    expect(ue.zuordnungen["kp-1"].status).toBe("bestaetigt");
  });

  it("LE MOIS CLOS retient sa position, la nomme, et laisse passer les autres", async () => {
    await dreiEntscheidungen();
    await monatSchliessen("2026-08");
    const r = await statistikRepository.zuordnungenZuruecksetzen({
      kostenIds: ["kp-1", "kp-2", "kp-3"], akteur: "le propriétaire", drole: "statistiker",
      grund: "Neu zuordnen",
      daten: { "kp-1": "2026-08-14", "kp-2": "2026-09-02", "kp-3": null } });
    expect(r.gesperrt.map((g) => g.kostenId)).toEqual(["kp-1"]);
    expect(r.zurueck.map((z) => z.kostenId).sort()).toEqual(["kp-2", "kp-3"]);
    // La position d'août garde sa décision : le montant payé reste imputé.
    const ue = await statistikRepository.uebersicht();
    expect(ue.zuordnungen["kp-1"].status).toBe("bestaetigt");
    expect(ue.zuordnungen["kp-2"]).toBeUndefined();
  });

  it("CHAQUE position garde sa ligne de Verlauf, plus celle du geste d'ensemble", async () => {
    await dreiEntscheidungen();
    await statistikRepository.zuordnungenZuruecksetzen({
      kostenIds: ["kp-1", "kp-2"], akteur: "le propriétaire", drole: "statistiker",
      grund: "Doppelte Erfassung" });
    const einzeln = await zeile("kosten_zuordnung", "kp-2");
    expect(einzeln).toBeTruthy();
    expect(einzeln.vorher).toContain("manuell");
    expect(einzeln.nachher).toBe("vorschlag");
    expect(einzeln.grund).toBe("Doppelte Erfassung");
    const gesamt = await zeile("kosten_zuordnungen_zurueckgesetzt");
    expect(gesamt).toBeTruthy();
    expect(gesamt.nachher).toContain("2");
    expect(gesamt.details.zurueck.sort()).toEqual(["kp-1", "kp-2"]);
  });

  it("LA CLOCHE part au bureau qui tient la rentabilité", async () => {
    await dreiEntscheidungen();
    await statistikRepository.zuordnungenZuruecksetzen({
      kostenIds: ["kp-1"], akteur: "le propriétaire", drole: "statistiker", grund: "Falsche Baustelle" });
    const ns = await notificationsRepository.list({ art: "dispo", drole: "statistiker" });
    // La boîte de démo vit hors de MEM : on lit la DERNIÈRE cloche de ce type.
    const n = ns.filter((x) => x.typ === "statistik_zuordnungen_zurueck").at(-1);
    expect(n).toBeTruthy();
    expect(n.text).toContain("Falsche Baustelle");
  });

  it("une position SANS décision n'invente pas de ligne de journal", async () => {
    const r = await statistikRepository.zuordnungenZuruecksetzen({
      kostenIds: ["kp-9"], akteur: "le propriétaire", drole: "statistiker", grund: "Kontrolle" });
    expect(r.zurueck).toHaveLength(0);
    expect(r.ohneEntscheidung).toEqual(["kp-9"]);
    expect(await zeile("kosten_zuordnung", "kp-9")).toBeUndefined();
  });
});

// ============================================================
//  ② LE BOUTON DE MASSE EST RENDU — pour le bon profil, et pour lui seul
// ============================================================
describe("② L'écran porte le retour de masse", () => {
  const st = {
    alleKosten: [
      { id: "kp-1", betrag: 900, datum: "2026-09-02", kategorie: "material", baustelle: "Karlsruhe Gbf" },
      { id: "kp-2", betrag: 120, datum: "2026-09-03", kategorie: "material", baustelle: "Karlsruhe Gbf" },
    ],
    zuordnungen: { "kp-1": { status: "bestaetigt", baustelle: null, ts: "2026-09-02T08:00:00Z" } },
    einstellungen: { kostenmodell: {} },
  };
  const rendere = (drole) =>
    renderToStaticMarkup(createElement(ZuordnungTab, { st, data: { weeks: [] }, toast: () => {}, drole }));

  it("le Statistiker VOIT « Alle Zuordnungen zurücksetzen »", () => {
    expect(rendere("statistiker")).toContain("Alle Zuordnungen zurücksetzen");
  });

  it("le profil Kraftstoff ne le voit PAS — le bouton suit le droit", () => {
    const html = rendere("kraftstoff");
    expect(html).not.toContain("Alle Zuordnungen zurücksetzen");
    expect(html).not.toContain("Alle Vorschläge annehmen");
  });
});

// ============================================================
//  ③ LE LEISTUNGSZEITRAUM PARLE — droit, mois clos, motif, journal
// ============================================================
describe("③ Rechnungen — re-dater une facture laisse enfin une trace", () => {
  it("übernehmen écrit la période au Verlauf, avec l'état d'avant", async () => {
    const neu = await statistikRepository.rechnungZeitraumSetzen({
      nr: "RE-2026-114", von: "2026-09-01", bis: "2026-09-30",
      akteur: "le propriétaire", drole: "statistiker" });
    expect(neu).toEqual({ von: "2026-09-01", bis: "2026-09-30", akzeptiert: true });
    const z = await zeile("rechnung_zeitraum_gesetzt", "RE-2026-114");
    expect(z).toBeTruthy();
    expect(z.vorher).toBe(null);
    expect(z.nachher).toBe("2026-09-01 – 2026-09-30");
  });

  it("CHANGER une période déjà acceptée exige un motif", async () => {
    await expect(statistikRepository.rechnungZeitraumSetzen({
      nr: "RE-2026-114", von: "2026-09-10", bis: "2026-09-20",
      akteur: "le propriétaire", drole: "statistiker",
      vorher: { von: "2026-09-01", bis: "2026-09-30", akzeptiert: true } }))
      .rejects.toThrow(/Grund/i);
    const mit = await statistikRepository.rechnungZeitraumSetzen({
      nr: "RE-2026-114", von: "2026-09-10", bis: "2026-09-20",
      akteur: "le propriétaire", drole: "statistiker", grund: "Kunde hat korrigiert",
      vorher: { von: "2026-09-01", bis: "2026-09-30", akzeptiert: true } });
    expect(mit.von).toBe("2026-09-10");
    const z = await zeile("rechnung_zeitraum_gesetzt", "RE-2026-114");
    expect(z.vorher).toBe("2026-09-01 – 2026-09-30");
    expect(z.grund).toBe("Kunde hat korrigiert");
  });

  it("LE MOIS CLOS refuse — l'Erlös d'un mois payé ne se redistribue plus", async () => {
    await monatSchliessen("2026-08");
    await expect(statistikRepository.rechnungZeitraumSetzen({
      nr: "RE-2026-114", von: "2026-08-01", bis: "2026-08-31",
      akteur: "le propriétaire", drole: "statistiker" })).rejects.toThrow(/abgeschlossen/i);
    // Et par l'autre bout : la borne de FIN compte aussi.
    await expect(statistikRepository.rechnungZeitraumSetzen({
      nr: "RE-2026-114", von: "2026-09-01", bis: "2026-08-31",
      akteur: "le propriétaire", drole: "statistiker" })).rejects.toThrow(/abgeschlossen/i);
  });

  it("un profil SANS droit sur les Kosten ne re-date rien", async () => {
    await expect(statistikRepository.rechnungZeitraumSetzen({
      nr: "RE-2026-114", von: "2026-09-01", bis: "2026-09-30",
      akteur: "Winter", drole: "kraftstoff" })).rejects.toThrow(/Schreibrechte/i);
    expect(await zeile("rechnung_zeitraum_gesetzt", "RE-2026-114")).toBeUndefined();
  });

  it("zurücksetzen exige un motif, trace le retour et sonne la cloche", async () => {
    await expect(statistikRepository.rechnungZeitraumZuruecksetzen({
      nr: "RE-2026-114", akteur: "le propriétaire", drole: "statistiker" })).rejects.toThrow(/Grund/i);
    await statistikRepository.rechnungZeitraumZuruecksetzen({
      nr: "RE-2026-114", akteur: "le propriétaire", drole: "statistiker", grund: "Falsche Rechnung",
      vorher: { von: "2026-09-01", bis: "2026-09-30", akzeptiert: true } });
    const z = await zeile("rechnung_zeitraum_zurueckgesetzt", "RE-2026-114");
    expect(z.vorher).toBe("2026-09-01 – 2026-09-30");
    expect(z.nachher).toBe("Vorschlag (auto)");
    const ns = await notificationsRepository.list({ art: "dispo", drole: "statistiker" });
    expect(ns.some((x) => x.typ === "statistik_zeitraum_zurueck")).toBe(true);
  });

  it("l'écran RENDU montre le retour au Statistiker, et le refuse au Kraftstoff", () => {
    const rechnreg = { rows: [{ nr: "RE-2026-114", kunde: "DB Netz", anr: "A-77",
      brutto: 12000, von: "01.09.2026", bis: "30.09.2026" }] };
    const fin = { regZeit: { "RE-2026-114": { von: "2026-09-01", bis: "2026-09-30", akzeptiert: true } } };
    const props = { fin, setFin: () => {}, rechnreg, toast: () => {}, offenVorgabe: true };
    const alsStat = renderToStaticMarkup(createElement(RechnungZeitraumVorschlag,
      { ...props, drole: "statistiker" }));
    expect(alsStat).toContain("zurücksetzen");
    expect(alsStat).toContain("Änderung übernehmen");
    const alsKraft = renderToStaticMarkup(createElement(RechnungZeitraumVorschlag,
      { ...props, drole: "kraftstoff" }));
    expect(alsKraft).not.toContain("Änderung übernehmen");
    // Les champs de date eux-mêmes sont fermés — pas seulement les boutons.
    expect(alsKraft).toContain("disabled");
  });
});

// ============================================================
//  ④ LES SEUILS REVIENNENT AU STANDARD DE LA MAISON
// ============================================================
describe("④ Wirtschafts-Regeln — le retour au standard existe", () => {
  it("après un réglage, zurücksetzen rend EXACTEMENT le standard", async () => {
    await wirtschaftRegelnRepository.setzen({ margeGruen: 35, margeOrange: 20 }, "le propriétaire");
    expect((await wirtschaftRegelnRepository.lesen()).margeGruen).toBe(35);
    const neu = await wirtschaftRegelnRepository.zuruecksetzen({ akteur: "le propriétaire",
      grund: "Schwelle war ein Versuch" });
    expect(neu.margeGruen).toBe(WIRTSCHAFT_REGELN_STANDARD.margeGruen);
    expect((await wirtschaftRegelnRepository.lesen()).margeOrange)
      .toBe(WIRTSCHAFT_REGELN_STANDARD.margeOrange);
  });

  it("SANS MOTIF, non — et sur des règles déjà standard, la porte le dit", async () => {
    await wirtschaftRegelnRepository.setzen({ margeGruen: 35 }, "le propriétaire");
    await expect(wirtschaftRegelnRepository.zuruecksetzen({ akteur: "le propriétaire", grund: "" }))
      .rejects.toThrow(/Grund/i);
    await wirtschaftRegelnRepository.zuruecksetzen({ akteur: "le propriétaire", grund: "Zurück" });
    await expect(wirtschaftRegelnRepository.zuruecksetzen({ akteur: "le propriétaire", grund: "Nochmal" }))
      .rejects.toThrow(/Standard/i);
  });

  it("le Verlauf porte l'état d'avant ET d'après, et la cloche part aux deux lecteurs", async () => {
    await wirtschaftRegelnRepository.setzen({ margeGruen: 35, margeOrange: 20 }, "le propriétaire");
    await wirtschaftRegelnRepository.zuruecksetzen({ akteur: "le propriétaire", grund: "Test beendet" });
    const z = await zeile("wirtschaftregeln_zurueckgesetzt");
    expect(z).toBeTruthy();
    expect(z.vorher).toContain("35");
    expect(z.nachher).toContain(String(WIRTSCHAFT_REGELN_STANDARD.margeGruen));
    expect(z.grund).toBe("Test beendet");
    for (const an of ["statistiker", "chefin"]) {
      const ns = await notificationsRepository.list({ art: "dispo", drole: an });
      expect(ns.some((x) => x.typ === "statistik_regeln")).toBe(true);
    }
  });
});

// ============================================================
//  ⑤ LA PROPOSITION MAL FRAPPÉE — et la doctrine qui ne bouge pas
// ============================================================
describe("⑤ Entscheidung — un Vorschlag se corrige TANT QU'il est un Vorschlag", () => {
  const daten = { baustelle: "Karlsruhe Gbf", problem: "Untekunft zu teuer",
    massnahme: "Untekunft wechseln", verantwortlich: "Sabine", bereich: "unterkunft",
    potenzialKosten: 800 };

  it("la faute de frappe se corrige, avec motif, sans rien effacer", async () => {
    const e = await entscheidungRepository.vorschlagen(daten, "le propriétaire");
    const neu = await entscheidungRepository.korrigieren({ id: e.id,
      felder: { massnahme: "Unterkunft wechseln", problem: "Unterkunft zu teuer" },
      grund: "Tippfehler", akteur: "le propriétaire" });
    expect(neu.massnahme).toBe("Unterkunft wechseln");
    // La DOCTRINE tient : rien n'a disparu, le statut n'a pas bougé, et le
    // chemin de la décision a GAGNÉ un pas au lieu d'en perdre un.
    expect(neu.status).toBe("Vorgeschlagen");
    expect(neu.verlauf.length).toBe(e.verlauf.length + 1);
    expect(neu.verlauf.at(-1).notiz).toContain("Tippfehler");
    expect((await entscheidungRepository.liste())).toHaveLength(1);
  });

  it("SANS MOTIF, non", async () => {
    const e = await entscheidungRepository.vorschlagen(daten, "le propriétaire");
    await expect(entscheidungRepository.korrigieren({ id: e.id,
      felder: { massnahme: "X" }, grund: "", akteur: "le propriétaire" })).rejects.toThrow(/Grund/i);
  });

  it("DÈS QU'UN HUMAIN A REGARDÉ, le texte ne bouge plus", async () => {
    const e = await entscheidungRepository.vorschlagen(daten, "le propriétaire");
    await entscheidungRepository.statusSetzen(e.id, "In Prüfung", "Chefin");
    await expect(entscheidungRepository.korrigieren({ id: e.id,
      felder: { massnahme: "Unterkunft wechseln" }, grund: "Tippfehler", akteur: "le propriétaire" }))
      .rejects.toThrow(/korrigieren|In Prüfung/i);
  });

  it("la correction ne peut pas faire entrer ce que la saisie refuse", async () => {
    const e = await entscheidungRepository.vorschlagen(daten, "le propriétaire");
    await expect(entscheidungRepository.korrigieren({ id: e.id,
      felder: { verantwortlich: "  " }, grund: "Falsch", akteur: "le propriétaire" }))
      .rejects.toThrow();
  });

  it("le Verlauf porte l'avant et l'après, et le responsable est prévenu", async () => {
    const e = await entscheidungRepository.vorschlagen(daten, "le propriétaire");
    await entscheidungRepository.korrigieren({ id: e.id,
      felder: { massnahme: "Unterkunft wechseln" }, grund: "Tippfehler", akteur: "le propriétaire" });
    const z = await zeile("entscheidung_korrigiert", e.id);
    expect(z).toBeTruthy();
    expect(z.vorher).toContain("Untekunft wechseln");
    expect(z.nachher).toContain("Unterkunft wechseln");
    expect(z.grund).toBe("Tippfehler");
    const ns = await notificationsRepository.list({ art: "dispo", drole: "statistiker" });
    expect(ns.some((x) => String(x.titel || "").includes("korrigiert"))).toBe(true);
  });
});
