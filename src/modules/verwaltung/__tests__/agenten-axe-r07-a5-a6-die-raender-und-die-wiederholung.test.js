// ============================================================
//  03.09.2026 · R07 · BATTERIE V10 — A5 (LES BORDS) et A6 (LA REPETITION)
//
//  A5 (dossier III) : « Un type sans aucun document ; un document sans
//  date ; deux exemplaires du meme type (le valable gagne) ; la categorie
//  hors catalogue (n324 : la porte la refuse en le disant). »
//  A6 : « Double depot du meme document ; double bascule Pflicht ; F5 en
//  plein controle. »
//
//  Le « F5 en plein controle » se joue ici comme il se joue vraiment : on
//  RELIT le magasin (uebersicht) au milieu de la sequence — c'est ce que
//  fait le rechargement — et on verifie que rien ne s'est valide tout seul
//  et que le geste suivant part de l'etat ECRIT, pas de l'ecran capture.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../repository.js";
import { maPlanbar, laeuftAbListe, dokumentStatus, dokumenteVon, nichtPlanbar,
  DOKUMENT_KATEGORIEN, istVoraussetzung } from "../logic.js";

const NOW = new Date("2026-09-03T09:00:00");
const MA = [{ id: "P-A5-ma", name: "P-A5, Max" }];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("R07 · A5 — les bords", () => {
  it("① un type PFLICHT sans AUCUN document : silencieux au regime doux, nomme au regime strict", async () => {
    await verwaltungRepository.dokumentTypSpeichern({ name: "P-A5-Leer", kategorie: "schein", pflicht: true });
    const u = await verwaltungRepository.uebersicht();
    expect(laeuftAbListe(u.maDokumente, u.dokumentTypen, MA, NOW), "aucun document : rien a echoir").toHaveLength(0);
    expect(maPlanbar([], u.dokumentTypen, [], NOW).planbar).toBe(true);
    const streng = maPlanbar([], u.dokumentTypen, [], NOW, { dokumentRegel: "auch_fehlend" });
    expect(streng.planbar).toBe(false);
    expect(streng.gruende[0]).toMatchObject({ typName: "P-A5-Leer", fehlt: true, dokumentId: null });
  });

  it("② un document SANS DATE d'echeance est « unbefristet » : il satisfait, il n'alarme jamais", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A5-Ohne", kategorie: "schein", pflicht: true });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A5-ma", typId: t.id, ablaufAm: null,
      pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
    const u = await verwaltungRepository.uebersicht();
    expect(dokumentStatus(null)).toBe("unbefristet");
    expect(maPlanbar(u.maDokumente, u.dokumentTypen, [], NOW).planbar).toBe(true);
    expect(laeuftAbListe(u.maDokumente, u.dokumentTypen, MA, NOW)).toHaveLength(0);
    // Et le meme document, non controle, BLOQUE quand meme : sans date n'est pas sans controle.
    const t2 = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A5-Ohne2", kategorie: "schein", pflicht: true });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A5-ma", typId: t2.id, ablaufAm: null });
    const u2 = await verwaltungRepository.uebersicht();
    const p = maPlanbar(u2.maDokumente, u2.dokumentTypen, [], NOW);
    expect(p.planbar).toBe(false);
    expect(p.gruende.map((g) => g.typName)).toEqual(["P-A5-Ohne2"]);
  });

  it("③ une echeance ANTERIEURE a la date d'emission est refusee a la porte", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A5-Umgedreht", kategorie: "schein" });
    await expect(verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: "P-A5-ma", typId: t.id, ausgestelltAm: "2026-09-01", ablaufAm: "2026-08-01",
    })).rejects.toThrow(/Ablaufdatum liegt vor/);
    const u = await verwaltungRepository.uebersicht();
    expect(u.maDokumente, "un refus n'ecrit rien").toHaveLength(0);
  });

  it("④ deux exemplaires du meme type : LE VALABLE GAGNE — a la porte comme a l'echeancier (n180)", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A5-Zwei", kategorie: "pruefung", pflicht: true });
    await verwaltungRepository.dokumentSpeichern({ id: "P-A5-alt", mitarbeiterId: "P-A5-ma", typId: t.id,
      ausgestelltAm: "2024-01-01", ablaufAm: "2025-06-30", pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
    let u = await verwaltungRepository.uebersicht();
    expect(maPlanbar(u.maDokumente, u.dokumentTypen, [], NOW).planbar, "seul, le perime bloque").toBe(false);
    expect(laeuftAbListe(u.maDokumente, u.dokumentTypen, MA, NOW), "et il alarme").toHaveLength(1);

    await verwaltungRepository.dokumentSpeichern({ id: "P-A5-neu", mitarbeiterId: "P-A5-ma", typId: t.id,
      ausgestelltAm: "2026-08-01", ablaufAm: "2028-08-01", pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
    u = await verwaltungRepository.uebersicht();
    expect(maPlanbar(u.maDokumente, u.dokumentTypen, [], NOW).planbar, "le renouvellement libere").toBe(true);
    expect(laeuftAbListe(u.maDokumente, u.dokumentTypen, MA, NOW), "et fait taire l'alarme du remplace").toHaveLength(0);
    // Le dossier du Mitarbeiter, lui, montre TOUJOURS les deux : rien n'est cache.
    const dv = dokumenteVon(u.maDokumente, u.dokumentTypen, "P-A5-ma", NOW);
    expect(dv).toHaveLength(2);
    expect(dv[0].status, "le perime en tete du dossier").toBe("abgelaufen");
    expect(dv.every((d) => d.istVoraussetzung), "JOSAN-P1-035 : l'ecran lit la regle canonique").toBe(true);
  });

  it("⑤ n324 — une categorie hors catalogue ne condamne pas sa fiche : elle vaut « sonstiges », et le type reste modifiable", async () => {
    expect(DOKUMENT_KATEGORIEN).not.toContain("aufenthalt");
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A5-Fremd", kategorie: "aufenthalt" });
    expect(t.kategorie, "on repare au passage, on ne bloque plus").toBe("sonstiges");
    // Le bouton « Pflicht » reenregistre le type tel quel : il ne doit plus echouer.
    const t2 = await verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "P-Verwaltung");
    expect(t2.pflicht).toBe(true);
    expect(istVoraussetzung(t2)).toBe(true);
  });

  it("⑥ un nom de type en double est refuse, casse et espaces compris — le catalogue reste unique", async () => {
    await verwaltungRepository.dokumentTypSpeichern({ name: "P-A5-Unik", kategorie: "schein" });
    await expect(verwaltungRepository.dokumentTypSpeichern({ name: "  p-a5-unik ", kategorie: "schein" }))
      .rejects.toThrow(/bereits vorhanden/);
    await expect(verwaltungRepository.dokumentTypSpeichern({ name: "   ", kategorie: "schein" }))
      .rejects.toThrow(/Name ist Pflicht/);
    const u = await verwaltungRepository.uebersicht();
    expect(u.dokumentTypen).toHaveLength(1);
  });
});

describe("R07 · A6 — la repetition", () => {
  it("① double depot du MEME document (deux clics sur Speichern) : deux exemplaires, et le compteur ne double pas", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A6-Doppelt", kategorie: "schein", pflicht: true });
    const dok = { mitarbeiterId: "P-A5-ma", typId: t.id, ausgestelltAm: "2026-08-01", ablaufAm: "2026-09-20" };
    await Promise.all([verwaltungRepository.dokumentSpeichern(dok), verwaltungRepository.dokumentSpeichern(dok)]);
    const u = await verwaltungRepository.uebersicht();
    expect(u.maDokumente, "le repository serialise : les DEUX ecritures survivent, aucune n'est perdue").toHaveLength(2);
    expect(laeuftAbListe(u.maDokumente, u.dokumentTypen, MA, NOW),
      "n256 : le fait est UN — une ligne par personne et par type, pas deux").toHaveLength(1);
    expect(nichtPlanbar(MA, u.maDokumente, u.dokumentTypen, u.maFunktionen, NOW), "et un seul homme bloque").toHaveLength(1);
  });

  it("② reenregistrer le MEME document par son id ne cree pas de doublon et n'ajoute pas de cout de trace muet", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A6-Id", kategorie: "schein" });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A5-ma", typId: t.id, ablaufAm: "2027-01-01" });
    await verwaltungRepository.dokumentSpeichern({ ...d, ablaufAm: "2027-01-01" });
    await verwaltungRepository.dokumentSpeichern({ ...d, ablaufAm: "2027-01-01" });
    const u = await verwaltungRepository.uebersicht();
    expect(u.maDokumente).toHaveLength(1);
    const spuren = (await verlaufListe("verwaltung")).filter((e) => e.aktion === "dokument_geaendert");
    expect(spuren, "chaque enregistrement se dit — la repetition est visible, pas silencieuse").toHaveLength(2);
  });

  it("③ n402 — deux bascules Pflicht coup sur coup font DEUX bascules (l'etat ecrit, jamais l'ecran capture)", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A6-Bascule", kategorie: "schein", pflicht: false });
    await verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "P-Verwaltung");
    await verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "P-Verwaltung");
    let u = await verwaltungRepository.uebersicht();
    expect(u.dokumentTypen[0].pflicht, "deux clics : retour au depart").toBe(false);
    await verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "P-Verwaltung");
    u = await verwaltungRepository.uebersicht();
    expect(u.dokumentTypen[0].pflicht, "trois clics : Pflicht").toBe(true);
    const spuren = (await verlaufListe("verwaltung")).filter((e) => e.aktion === "dokumenttyp_pflicht_geaendert");
    expect(spuren, "trois bascules, trois lignes").toHaveLength(3);
  });

  it("④ « F5 en plein controle » : la relecture ne valide rien toute seule, et le controle reste idempotent", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A6-F5", kategorie: "schein", pflicht: true });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A5-ma", typId: t.id, ablaufAm: "2027-01-01" });

    // F5 : on relit tout, comme au rechargement de la page.
    let u = await verwaltungRepository.uebersicht();
    expect(maPlanbar(u.maDokumente, u.dokumentTypen, [], NOW).planbar,
      "rien ne se valide tout seul au retour : le document reste non controle").toBe(false);

    await verwaltungRepository.dokumentPruefen({ id: d.id, status: "geprueft", akteur: "P-Verwaltung" });
    const am1 = (await verwaltungRepository.uebersicht()).maDokumente[0].pruefung.am;
    // Deuxieme F5, puis un second controle identique : l'etat ne change pas.
    expect((await verwaltungRepository.uebersicht()).maDokumente[0].pruefung.status).toBe("geprueft");
    await verwaltungRepository.dokumentPruefen({ id: d.id, status: "geprueft", akteur: "P-Verwaltung" });
    u = await verwaltungRepository.uebersicht();
    expect(u.maDokumente).toHaveLength(1);
    expect(u.maDokumente[0].pruefung.status).toBe("geprueft");
    expect(maPlanbar(u.maDokumente, u.dokumentTypen, [], NOW).planbar).toBe(true);
    // 17.10.2026 (BUGS-947 · train 4, D1) — RETOURNEE : cette clause disait
    // « le controle refait se re-horodate, deux lignes ». La maison a tranche
    // l'inverse depuis (durchfuehrung : « on ne journalise pas un no-op »,
    // K1690 ; checkinKorrigieren : « la meme heure re-signee n'est pas une
    // decision ») : LE MEME VERDICT avec LA MEME note rend la marque telle
    // quelle — l'heure du PREMIER controle fait foi, et une seule ligne au
    // Verlauf. Un statut ou une note DIFFERENTE reste un geste et retrace.
    expect(typeof u.maDokumente[0].pruefung.am).toBe("string");
    expect(u.maDokumente[0].pruefung.am, "l'heure du premier controle fait foi").toBe(am1);
    const spuren = (await verlaufListe("verwaltung")).filter((e) => e.aktion === "dokument_geprueft");
    expect(spuren, "le meme verdict repose n'ecrit pas une seconde ligne").toHaveLength(1);
  });

  it("⑤ `standardTypenSicherstellen` rejoue trois fois n'ajoute rien la deuxieme fois", async () => {
    const a = await verwaltungRepository.standardTypenSicherstellen();
    expect(a.angelegt).toBeGreaterThan(0);
    expect(await verwaltungRepository.standardTypenSicherstellen()).toEqual({ angelegt: 0 });
    expect(await verwaltungRepository.standardTypenSicherstellen()).toEqual({ angelegt: 0 });
    const u = await verwaltungRepository.uebersicht();
    const namen = u.dokumentTypen.map((t) => t.name);
    expect(new Set(namen).size, "aucun doublon au catalogue").toBe(namen.length);
  });

  it("⑥ `personalakteTrennen` est idempotent : le demenagement ne se refait pas", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A6-Akte", kategorie: "medizinisch" });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A5-ma", typId: t.id, ablaufAm: "2027-01-01",
      fname: "P-A6.pdf", notiz: "P-A6 note" });
    expect(await verwaltungRepository.personalakteTrennen(), "deja separe a l'ecriture").toEqual({ verschoben: 0 });
    expect(await verwaltungRepository.personalakteTrennen()).toEqual({ verschoben: 0 });
    const u = await verwaltungRepository.uebersicht();
    expect(u.maDokumente[0].fname, "et la lecture recolle les deux moities").toBe("P-A6.pdf");
  });
});
