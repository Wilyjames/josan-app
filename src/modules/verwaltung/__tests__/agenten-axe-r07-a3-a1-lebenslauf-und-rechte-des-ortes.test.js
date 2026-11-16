// ============================================================
//  03.09.2026 · R07 · BATTERIE V10 — A3 (LE CYCLE DE VIE) et A1 (LES DROITS)
//
//  A3 (dossier III) : « Un document : depose, controle, expire, remplace
//  (le n180 garde : le remplace ne punit plus), supprime ; un type : cree,
//  bascule, retire. »
//  A1 : « Qui cree un type, qui le bascule Pflicht, qui controle un
//  document, qui voit le medical (et qui ne DOIT pas le voir) ; ecran ET
//  reseau. »
//
//  La part RESEAU de A1 se joue ici par la porte du n403 : la Personalakte
//  (`state:personalakte`) est une CLE A PART, fermee par RLS. Ce que le
//  banc peut prouver en machine, c'est le comportement du module quand
//  cette cle est HORS DE PORTEE — exactement ce que rend la RLS : la ligne
//  n'est pas rendue, ce n'est ni un 401 ni une session morte. La preuve
//  SQL (migration 20260902140000_n403_personalakte.sql) reste a l'ecran.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository, VERWALTUNG_KEY, PERSONALAKTE_KEY } from "../repository.js";
import { maPlanbar, laeuftAbListe, dokumentStatus, dokumentPruefung, istVoraussetzung } from "../logic.js";

const MA = [{ id: "P-A3-ma", name: "P-A3, Max" }];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("R07 · A3 — le cycle de vie, du depot au retrait", () => {
  it("① UN document traverse ses cinq etats, et chaque etat change ce que la maison en dit", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A3-G25-Untersuchung", kategorie: "medizinisch", pflicht: true }); /* restes 2 A (10.11.2026) : un homme sans fonction se lit Helfer — le décor porte donc un Pflicht NON exempté (le Bahnarzt ne le fermerait plus) */

    // (a) DEPOSE — valable sur le papier, mais pas encore contrôlé : il BLOQUE.
    const d = await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: "P-A3-ma", typId: t.id, ausgestelltAm: "2026-01-01", ablaufAm: "2026-09-20",
    });
    let u = await verwaltungRepository.uebersicht();
    expect(dokumentPruefung(u.maDokumente[0])).toBe("ungeprueft");
    expect(maPlanbar(u.maDokumente, u.dokumentTypen, [], new Date("2026-09-03")).planbar).toBe(false);

    // (b) CONTROLE — il satisfait.
    await verwaltungRepository.dokumentPruefen({ id: d.id, status: "geprueft", akteur: "P-Verwaltung" });
    u = await verwaltungRepository.uebersicht();
    expect(maPlanbar(u.maDokumente, u.dokumentTypen, [], new Date("2026-09-03")).planbar).toBe(true);
    // (b') il est deja dans la fenetre d'alerte : l'echeancier le nomme, sans bloquer.
    expect(dokumentStatus("2026-09-20", [30, 7], new Date("2026-09-03"))).toBe("laeuft_ab");
    expect(laeuftAbListe(u.maDokumente, u.dokumentTypen, MA, new Date("2026-09-03"))).toHaveLength(1);

    // (c) EXPIRE — le seul changement est l'HORLOGE : la meme donnee bloque.
    expect(maPlanbar(u.maDokumente, u.dokumentTypen, [], new Date("2026-10-01")).planbar).toBe(false);
    const [zeile] = laeuftAbListe(u.maDokumente, u.dokumentTypen, MA, new Date("2026-10-01"));
    expect(zeile.status).toBe("abgelaufen");
    expect(zeile.tage).toBeLessThan(0);

    // (d) REMPLACE — le n180 garde : le remplace ne punit plus.
    await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: "P-A3-ma", typId: t.id, ausgestelltAm: "2026-09-25", ablaufAm: "2028-09-25",
      pruefung: { status: "geprueft", wer: "P-Verwaltung" },
    });
    u = await verwaltungRepository.uebersicht();
    expect(maPlanbar(u.maDokumente, u.dokumentTypen, [], new Date("2026-10-01")).planbar).toBe(true);
    expect(laeuftAbListe(u.maDokumente, u.dokumentTypen, MA, new Date("2026-10-01"))).toHaveLength(0);

    // (e) SUPPRIME — le vieux part, la couverture reste ; puis le NEUF part aussi.
    await verwaltungRepository.dokumentLoeschen(d.id, { grund: "Banc: geprüfte Löschung" });
    u = await verwaltungRepository.uebersicht();
    expect(maPlanbar(u.maDokumente, u.dokumentTypen, [], new Date("2026-10-01")).planbar).toBe(true);
    const neu = u.maDokumente.find((x) => x.id !== d.id);
    await verwaltungRepository.dokumentLoeschen(neu.id, { grund: "Banc: geprüfte Löschung" });
    u = await verwaltungRepository.uebersicht();
    expect(maPlanbar(u.maDokumente, u.dokumentTypen, [], new Date("2026-10-01")).planbar,
      "plus rien au dossier : au regime doux, l'homme travaille").toBe(true);
    expect(u.maDokumente.every((x) => x.deletedAt), "rien n'est detruit — tout est archive").toBe(true);
  });

  it("② UN type traverse le sien : cree optionnel → bascule Pflicht → retire", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A3-Typ", kategorie: "schein", pflicht: false });
    expect(istVoraussetzung(t)).toBe(false);
    const t2 = await verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "P-Verwaltung");
    expect(istVoraussetzung(t2)).toBe(true);
    expect(await verwaltungRepository.dokumentTypLoeschen(t.id, "P-Verwaltung", "Banc: geprüfte Löschung")).toBe(true);
    await expect(verwaltungRepository.dokumentTypLoeschen(t.id, "P-Verwaltung", "Banc: geprüfte Löschung")).rejects.toThrow(/nicht gefunden/);
    const u = await verwaltungRepository.uebersicht();
    expect(u.dokumentTypen).toHaveLength(0);
  });

  // ============================================================
  //  11.09.2026 — LE SOLL DE CE BANC CHANGE DE CÔTÉ.
  //
  //  Il vérifiait le n°75 : un ancien type qui portait des fonctions valait
  //  Pflicht, et fermait donc « une fonction qu'il ne nommait meme pas ».
  //  L'ordre du CEO du 11.09 dit l'inverse pour ce régime-là : « le blocage du
  //  Mitarbeiter doit concerner la fonction concernée ». La liste de fonctions
  //  redevient ce que son nom dit — la liste des fonctions concernées.
  //
  //  La question ne change pas (« que fait la maison d'un type ancien, écrit
  //  sans le champ `pflicht` ? »), la réponse oui, et elle est mesurée des
  //  deux côtés : fermé pour SA fonction, ouvert pour l'autre.
  // ============================================================
  it("③ un ANCIEN type qui portait des fonctions ne ferme QUE ces fonctions (ordre du 11.09.2026)", async () => {
    // Un type ecrit avant le n75 : pas de `pflicht`, une liste de fonctions.
    await sSet(VERWALTUNG_KEY, { dokumentTypen: [{ id: "P-A3-alt", name: "P-A3-Alt", kategorie: "schein",
      voraussetzungFuerFunktionen: ["100 SI"] }], maDokumente: [], schulungen: [], kostenPositionen: [],
      urlaubKonto: {}, maFunktionen: {}, medizinischZugriffe: [], psaArtikel: [], psaBestellungen: [] });
    const u = await verwaltungRepository.uebersicht();
    expect(istVoraussetzung(u.dokumentTypen[0]),
      "sans second argument : oui, ce type peut bloquer quelqu'un — c'est ce que l'ecran affiche").toBe(true);
    const streng = { dokumentRegel: "auch_fehlend" };
    expect(maPlanbar([], u.dokumentTypen, ["200 BÜP"], new Date(), streng).planbar,
      "pour une fonction qu'il ne nomme pas : rien a produire, rien a bloquer").toBe(true);
    const gesperrt = maPlanbar([], u.dokumentTypen, ["100 SI"], new Date(), streng);
    expect(gesperrt.planbar, "pour la fonction qu'il nomme : bloque").toBe(false);
    expect(gesperrt.gruende[0].funktionen, "et le motif la nomme").toEqual(["100"]);
  });
});

describe("R07 · A1 — les droits du lieu", () => {
  it("① le geste porte le nom de SON auteur : creation, bascule, controle, retrait", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A1-Typ", kategorie: "schein", akteur: "P-Verwaltung" });
    await verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "P-Chef");
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A3-ma", typId: t.id, ablaufAm: "2027-01-01" });
    await verwaltungRepository.dokumentPruefen({ id: d.id, status: "geprueft", akteur: "P-Kontrolleur" });
    const log = await verlaufListe("verwaltung");
    const par = (a) => (log.find((e) => e.aktion === a) || {}).akteur || "";
    expect(par("dokumenttyp_angelegt")).toContain("P-Verwaltung");
    expect(par("dokumenttyp_pflicht_geaendert"), "qui bascule Pflicht est nomme").toContain("P-Chef");
    expect(par("dokument_geprueft"), "qui controle est nomme").toContain("P-Kontrolleur");
    // Le controle inscrit AUSSI le nom dans le document lui-meme (Bloc 9).
    const u = await verwaltungRepository.uebersicht();
    expect(u.maDokumente[0].pruefung.wer).toBe("P-Kontrolleur");
    expect(u.maDokumente[0].pruefung.am).toBeTruthy();
  });

  it("② n403 — QUI NE DOIT PAS VOIR le medical ne voit RIEN : Personalakte hors de portee = document public sans son contenu", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A1-Attest", kategorie: "medizinisch", pflicht: true });
    await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: "P-A3-ma", typId: t.id, ablaufAm: "2027-03-03",
      dateiId: "P-A1-datei", fname: "P-A1-attest.pdf", notiz: "P-A1 diagnostic",
      pruefung: { status: "geprueft", wer: "P-Verwaltung", notiz: "P-A1 motif prive" },
    });
    // La RLS ne rend pas la ligne : la cle disparait purement et simplement.
    delete MEM[PERSONALAKTE_KEY];
    const u = await verwaltungRepository.uebersicht();
    const d = u.maDokumente[0];
    expect(d.fname, "le nom de fichier ne se lit pas").toBeUndefined();
    expect(d.notiz, "la note ne se lit pas").toBeUndefined();
    expect(d.dateiId).toBeUndefined();
    expect(d.pruefung.notiz, "ni le motif du controle").toBeUndefined();
    // Ce qui SERT A PLANIFIER survit intact : fermer la Personalakte ne casse pas le planning.
    expect(d.typId).toBe(t.id);
    expect(d.ablaufAm).toBe("2027-03-03");
    expect(d.pruefung.status).toBe("geprueft");
    expect(maPlanbar(u.maDokumente, u.dokumentTypen, [], new Date("2026-09-03")).planbar,
      "n403 : les documents publics survivent a une Personalakte illisible").toBe(true);
  });

  it("③ le medical n'a qu'UNE porte, et elle est loggee : `medizinischOeffnen` refuse ce qui n'est pas medical", async () => {
    const med = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A1-Med", kategorie: "medizinisch" });
    const schein = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A1-Schein", kategorie: "schein" });
    const dm = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A3-ma", typId: med.id, fname: "P-A1-m.pdf" });
    const ds = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A3-ma", typId: schein.id, fname: "P-A1-s.pdf" });
    await expect(verwaltungRepository.medizinischOeffnen({ dokumentId: ds.id, akteur: "P-Verwaltung" }))
      .rejects.toThrow(/nicht medizinisch/);
    await expect(verwaltungRepository.medizinischOeffnen({ dokumentId: "P-A1-inexistant", akteur: "P-Verwaltung" }))
      .rejects.toThrow(/nicht gefunden/);
    const r = await verwaltungRepository.medizinischOeffnen({ dokumentId: dm.id, akteur: "P-Verwaltung" });
    expect(r.fname, "la seule porte qui ouvre rend le fichier").toBe("P-A1-m.pdf");
    const u = await verwaltungRepository.uebersicht();
    expect(u.medizinischZugriffe, "et une seule ouverture est journalisee — les refus n'ouvrent rien").toHaveLength(1);
  });

  it("④ un document SUPPRIME ne s'ouvre plus, meme par la porte medicale", async () => {
    const med = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A1-Med2", kategorie: "medizinisch" });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A3-ma", typId: med.id, fname: "P-A1-x.pdf" });
    await verwaltungRepository.dokumentLoeschen(d.id, { grund: "Banc: geprüfte Löschung" });
    await expect(verwaltungRepository.medizinischOeffnen({ dokumentId: d.id, akteur: "P-Verwaltung" }))
      .rejects.toThrow(/nicht gefunden/);
    await expect(verwaltungRepository.dokumentPruefen({ id: d.id, status: "geprueft", akteur: "P-Verwaltung" }))
      .rejects.toThrow(/nicht gefunden/);
  });
});

afterEach(async () => {
  // Le banc ne laisse rien derriere lui — meme discipline que les ticks en production.
  for (const k of Object.keys(MEM)) delete MEM[k];
  void sGet; void PERSONALAKTE_KEY;
});
