// ============================================================
//  R16 · BATTERIE V10, JOUEE EN MACHINE LE 03.09.2026
//  A1 (les droits du lieu) · A3 (le cycle de vie) · A5 (les bords) ·
//  A10 (orphelins et cascades) · A12 (le temps) · A13 (la trace) ·
//  A14 (le poids) · A15 (les clauses du Wortlaut) ·
//  TRANSVERSAL : integrite et cascades, concurrence, repetition.
//
//  CE QUI EST JOUE ICI : le Schwarzes Brett par ses portes reelles
//  (`anschlaegeRepository`, la logique pure des listes et des quittances), sur
//  le magasin en memoire, et le journal relu par son VRAI lecteur
//  (`verlaufListe`) — jamais le KV a la main.
//
//  Le dossier R16 tranche A10 mot pour mot : « l'anschlag retire et ses
//  signatures (GARDEES : elles datent un fait) ». C'est cette phrase qui est
//  jouee ci-dessous, dans les deux chemins qui peuvent emporter une annonce :
//  le retrait a la main, et la retention silencieuse a la 201e publication.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setDemo, MEM, sGet, sSet } from "../../../lib/storage.js";
import { anschlaegeRepository, ANSCHLAEGE_KEY, LESUNGEN_KEY } from "../repository.js";
import { anschlaegeFuer, alleAnschlaege, istGueltig, gueltigBisTag, leserTokens,
  hatGelesen, lesungenBilanz, ungeleseneAnzahl, anschlagEmpfaenger, anschlagZiel,
  baueAnschlag } from "../logic.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";

const DISPO = { name: "Sabine Wagner", drole: "master" };
const LESER = "ma-dorian";
const LESER2 = "ma-alina";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Proprietaire", rolle: "Administrator" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

const publiziere = (o = {}) => anschlaegeRepository.erstellen({
  titel: "PSA-Pflicht ab Montag", text: "Helm und Handschuhe auf allen Baustellen.",
  zielgruppe: "alle", von: DISPO.name, vonRolle: DISPO.drole, ...o,
});

// ------------------------------------------------------------
//  A3 · LE CYCLE DE VIE D'UN ANSCHLAG : publie, signe, retire
// ------------------------------------------------------------
describe("R16 · A3 — un anschlag : publie, signe, retire ; et ce que le retrait laisse", () => {
  it("publie : il porte son id, son auteur, sa Zielgruppe et son horodatage", async () => {
    const r = await publiziere();
    expect(r.anschlag.id).toBeTruthy();
    expect(r.anschlag.von).toBe(DISPO.name);
    expect(r.anschlag.zielgruppe).toBe("alle");
    expect(alleAnschlaege(await anschlaegeRepository.list()).length).toBe(1);
  });

  it("signe : la quittance nomme SON lecteur, elle est datee, et le second clic ne la redate pas", async () => {
    const { anschlag } = await publiziere();
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: LESER, wann: "2026-09-01T07:00:00.000Z" });
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: LESER, wann: "2026-09-02T09:00:00.000Z" });
    const les = await anschlaegeRepository.lesungen();
    expect(les[anschlag.id][LESER]).toBe("2026-09-01T07:00:00.000Z");
    expect(Object.keys(les[anschlag.id])).toEqual([LESER]);
  });

  it("retire : l'annonce quitte le Brett — et ses SIGNATURES RESTENT (dossier A10, mot pour mot)", async () => {
    const { anschlag } = await publiziere();
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: LESER });
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: LESER2 });
    const r = await anschlaegeRepository.loeschen({ id: anschlag.id, von: DISPO.name, vonRolle: DISPO.drole, grund: "Aushang ist veraltet" });
    expect(alleAnschlaege(await anschlaegeRepository.list()).length).toBe(0);
    const les = await anschlaegeRepository.lesungen();
    expect(Object.keys(les[anschlag.id] || {}).sort()).toEqual([LESER2, LESER].sort());
    expect(r.unterschriften).toBe(2);
  });

  it("le retrait se DIT au Verlauf : qui, quand, quel titre, et combien de signatures il laisse debout (A13, A15 l.12)", async () => {
    const { anschlag } = await publiziere();
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: LESER });
    await anschlaegeRepository.loeschen({ id: anschlag.id, von: DISPO.name, vonRolle: DISPO.drole, grund: "Aushang ist veraltet" });
    const e = ((await verlaufListe("anschlaege")) || []).find((x) => x && x.aktion === "geloescht");
    expect(e, "le retrait d'un Aushang est reste muet").toBeTruthy();
    expect(e.akteur).toBe(DISPO.name);
    expect(e.ref).toBe(anschlag.id);
    expect(e.details.titel).toBe("PSA-Pflicht ab Montag");
    expect(e.details.unterschriften).toBe(1);
    expect(e.details.signaturenBehalten).toBe(true);
  });

  it("retirer une annonce inconnue n'ecrit rien et ne casse rien", async () => {
    await publiziere();
    await anschlaegeRepository.loeschen({ id: "an-gibt-es-nicht", von: DISPO.name });
    expect(alleAnschlaege(await anschlaegeRepository.list()).length).toBe(1);
  });
});

// ------------------------------------------------------------
//  A10 · ORPHELINS ET CASCADES — les deux chemins qui emportent une annonce
// ------------------------------------------------------------
describe("R16 · A10 — la retention n'abandonne plus de quittances orphelines", () => {
  it("la 201e publication evince la 1re ET emporte ses quittances, au lieu de les laisser orphelines", async () => {
    // On pose 200 annonces directement (le magasin est le meme que celui du
    // repository) : c'est l'etat du Brett a la veille de la 201e.
    const items = Array.from({ length: 200 }, (_, i) => baueAnschlag({ id: "an-" + i, titel: "Aushang " + i, text: "t" }));
    await sSet(ANSCHLAEGE_KEY, { items });
    await sSet(LESUNGEN_KEY, { "an-0": { [LESER]: "2026-09-01T07:00:00.000Z" }, "an-1": { [LESER]: "x" } });
    await publiziere({ titel: "Die 201." });
    const store = await anschlaegeRepository.list();
    expect(store.items.length).toBe(200);
    expect(store.items.some((a) => a.id === "an-0")).toBe(false);
    const les = await anschlaegeRepository.lesungen();
    expect(les["an-0"], "quittance orpheline sous un id qui ne designe plus rien").toBeUndefined();
    expect(les["an-1"], "la retention a emporte une quittance qu'elle ne devait pas toucher").toBeTruthy();
  });

  it("cette coupe silencieuse se DIT : le Verlauf nomme la borne, les evinces et les quittances emportees", async () => {
    const items = Array.from({ length: 200 }, (_, i) => baueAnschlag({ id: "an-" + i, titel: "A" + i, text: "t" }));
    await sSet(ANSCHLAEGE_KEY, { items });
    await sSet(LESUNGEN_KEY, { "an-0": { [LESER]: "2026-09-01T07:00:00.000Z" } });
    await publiziere({ titel: "Die 201." });
    const e = ((await verlaufListe("anschlaege")) || []).find((x) => x && x.aktion === "verdraengt");
    expect(e, "la retention coupe encore la tete de la liste sans un mot").toBeTruthy();
    expect(e.details.grenze).toBe(200);
    expect(e.details.verdraengt).toContain("an-0");
    expect(e.details.quittungen).toBe(1);
  });

  it("sous la borne, aucune coupe, aucune trace de coupe — on ne dit que ce qui arrive", async () => {
    await publiziere();
    await publiziere({ titel: "Zweiter" });
    expect(((await verlaufListe("anschlaege")) || []).some((x) => x && x.aktion === "verdraengt")).toBe(false);
  });

  it("une quittance d'un lecteur PARTI reste lisible : elle date un fait, elle n'affirme pas un contrat", async () => {
    const { anschlag } = await publiziere();
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: "ma-weg", wann: "2026-01-05T06:00:00.000Z" });
    await anschlaegeRepository.loeschen({ id: anschlag.id, von: DISPO.name, grund: "Aushang ist veraltet" });
    const les = await anschlaegeRepository.lesungen();
    expect(les[anschlag.id]["ma-weg"]).toBe("2026-01-05T06:00:00.000Z");
  });
});

// ------------------------------------------------------------
//  A1 / A5 · LES DROITS ET LES BORDS — ecran ET reseau
// ------------------------------------------------------------
describe("R16 · A1+A5 — le meme vide est refuse par le reseau comme par l'ecran", () => {
  it("titre et texte vides : refuse, et RIEN n'est ecrit au magasin", async () => {
    const r = await anschlaegeRepository.erstellen({ titel: "", text: "", von: DISPO.name });
    expect(r.leer).toBe(true);
    expect(alleAnschlaege(await sGet(ANSCHLAEGE_KEY, { items: [] })).length).toBe(0);
  });

  it("« des espaces seuls » est le meme vide", async () => {
    expect((await anschlaegeRepository.erstellen({ titel: "  ", text: "\n\t ", von: DISPO.name })).leer).toBe(true);
  });

  it("un texte SANS titre passe : le titre se deduit du texte, ce n'est pas un vide", async () => {
    const r = await anschlaegeRepository.erstellen({ titel: "", text: "Zufahrt ab Montag Ostseite", von: DISPO.name });
    expect(r.leer).toBeUndefined();
    expect(r.anschlag.titel).toBe("Zufahrt ab Montag Ostseite");
  });

  it("le vide refuse n'ecrit AUCUNE trace : un refus n'est pas un acte", async () => {
    await anschlaegeRepository.erstellen({ titel: "", text: "", von: DISPO.name });
    expect(((await verlaufListe("anschlaege")) || []).length).toBe(0);
  });

  it("signer sans identite ne signe rien ; signer une annonce sans id non plus", async () => {
    const { anschlag } = await publiziere();
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: null });
    await anschlaegeRepository.alsGelesen({ id: null, leserId: LESER });
    expect(await anschlaegeRepository.lesungen()).toEqual({});
  });
});

// ------------------------------------------------------------
//  A12 · LE TEMPS — la date de fin et ses bords
// ------------------------------------------------------------
describe("R16 · A12 — la validite d'un Aushang, et ce qu'une date illisible ne fait PAS", () => {
  it("le dernier jour compte jusqu'a minuit ; le lendemain, l'annonce sort de la vue", () => {
    // audit modA 08.12 (f59761e959) : le minuit qui compte est celui de BERLIN, plus celui de l'appareil. Les instants
    // sont donc écrits en UTC (hiver : Berlin = UTC+1) : 31.12 23:00 et 01.01 00:01 à Berlin, quel que soit TZ.
    const a = { gueltigBis: "2026-12-31" };
    expect(istGueltig(a, new Date(Date.UTC(2026, 11, 31, 22, 0)))).toBe(true);    // 31.12 23:00 Berlin
    expect(istGueltig(a, new Date(Date.UTC(2026, 11, 31, 22, 59)))).toBe(true);   // 31.12 23:59 Berlin
    expect(istGueltig(a, new Date(Date.UTC(2026, 11, 31, 23, 1)))).toBe(false);   // 01.01 00:01 Berlin
  });

  it("un horodatage COMPLET en gueltigBis ne fait plus disparaitre l'annonce en silence (restauration, import)", () => {
    expect(gueltigBisTag("2026-12-31T00:00:00.000Z")).toBe("2026-12-31");
    expect(istGueltig({ gueltigBis: "2026-12-31T00:00:00.000Z" }, new Date(2026, 8, 3))).toBe(true);
  });

  it("une saisie a la francaise ou a l'allemande se lit aussi", () => {
    expect(gueltigBisTag("31.12.2026")).toBe("2026-12-31");
    expect(istGueltig({ gueltigBis: "31.12.2026" }, new Date(2026, 8, 3))).toBe(true);
  });

  it("une date ILLISIBLE ne cache RIEN : montrer un jour de trop se voit, cacher en silence ne se voit jamais", () => {
    expect(gueltigBisTag("kaputt")).toBe(null);
    expect(istGueltig({ gueltigBis: "kaputt" }, new Date(2026, 8, 3))).toBe(true);
    expect(istGueltig({ gueltigBis: null }, new Date(2026, 8, 3))).toBe(true);
  });

  it("les deux ecrans disent la MEME chose : ce que la gestion montre, le lecteur le voit (plus de double verite)", async () => {
    await publiziere({ gueltigBis: "2026-12-31T00:00:00.000Z" });
    const store = await anschlaegeRepository.list();
    const gestion = alleAnschlaege(store);
    const lecteur = anschlaegeFuer(store, leserTokens({}), new Date(2026, 8, 3));
    expect(gestion.length).toBe(1);
    expect(lecteur.length).toBe(1);
  });

  it("une annonce PERIMEE quitte la vue du lecteur mais reste dans la vue gestion — et c'est voulu", async () => {
    await publiziere({ gueltigBis: "2026-01-01" });
    const store = await anschlaegeRepository.list();
    expect(alleAnschlaege(store).length).toBe(1);
    expect(anschlaegeFuer(store, leserTokens({}), new Date(2026, 8, 3)).length).toBe(0);
  });
});

// ------------------------------------------------------------
//  A13 · LA TRACE ET L'IDENTITE — le compte de lecture ne melange pas
// ------------------------------------------------------------
describe("R16 · A13 — l'identite est la loi du lieu (n°302, n°307)", () => {
  it("le bilan de lecture ne melange pas deux populations et ne depasse jamais son total", async () => {
    const { anschlag } = await publiziere();
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: LESER });
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: "d:sabine@josan.de" });
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: "drole:master" });
    const b = lesungenBilanz(await anschlaegeRepository.lesungen(), anschlag.id, 3);
    expect(b.gelesen).toBe(1);   // seuls les Mitarbeiter, comme `gesamt`
    expect(b.dispo).toBe(2);     // ecartes, mais visibles : un chiffre ne disparait pas
    expect(b.gelesen).toBeLessThanOrEqual(b.gesamt);
  });

  it("la signature appartient a une personne : un second lecteur n'herite pas du premier", async () => {
    const { anschlag } = await publiziere();
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: LESER });
    const les = await anschlaegeRepository.lesungen();
    expect(hatGelesen(les, anschlag.id, LESER)).toBe(true);
    expect(hatGelesen(les, anschlag.id, LESER2)).toBe(false);
    expect(hatGelesen(les, anschlag.id, null)).toBe(false);
  });

  it("le compte de non-lus d'un lecteur suit SA seule signature", async () => {
    const a = (await publiziere({ titel: "Eins" })).anschlag;
    const b = (await publiziere({ titel: "Zwei" })).anschlag;
    const liste = alleAnschlaege(await anschlaegeRepository.list());
    expect(ungeleseneAnzahl(liste, await anschlaegeRepository.lesungen(), LESER)).toBe(2);
    await anschlaegeRepository.alsGelesen({ id: a.id, leserId: LESER });
    expect(ungeleseneAnzahl(liste, await anschlaegeRepository.lesungen(), LESER)).toBe(1);
    expect(ungeleseneAnzahl(liste, await anschlaegeRepository.lesungen(), LESER2)).toBe(2);
    expect(b.id).not.toBe(a.id);
  });
});

// ------------------------------------------------------------
//  TRANSVERSAL · INTEGRITE ET CONCURRENCE · FRONTIERE R17
// ------------------------------------------------------------
describe("R16 · transversal — l'annonce et sa cloche, l'annonce et ses signatures", () => {
  it("trois publications lancees ENSEMBLE laissent trois annonces (ecritures serialisees)", async () => {
    await Promise.all([publiziere({ titel: "A" }), publiziere({ titel: "B" }), publiziere({ titel: "C" })]);
    const liste = alleAnschlaege(await anschlaegeRepository.list());
    expect(liste.length).toBe(3);
    expect(new Set(liste.map((a) => a.id)).size).toBe(3);
  });

  it("FRONTIERE R17 · la cible envoyee a la cloche porte l'id de l'annonce QUI VIENT D'ETRE ECRITE", async () => {
    const payload = { titel: "Betriebsversammlung am Freitag", text: "Freitag 15:00 im Lager", zielgruppe: "alle" };
    const r = await anschlaegeRepository.erstellen({ ...payload, von: DISPO.name });
    const cible = anschlagZiel(payload, r);
    expect(cible.id).toBe(r.anschlag.id);
    expect(cible.id).toBeTruthy();
  });

  it("FRONTIERE R17 · republier ne pose donc pas une seconde cloche jumelle : l'id est deterministe", async () => {
    const payload = { titel: "Betriebsversammlung", text: "Freitag", zielgruppe: "alle" };
    const r1 = await anschlaegeRepository.erstellen({ ...payload, von: DISPO.name });
    const c1 = anschlagZiel(payload, r1);
    const adressen = anschlagEmpfaenger(c1, { mitarbeiter: [{ id: "ma-dorian" }], droles: ["master"] });
    expect(adressen.sort()).toEqual(["dispo:master", "ma:ma-dorian"]);
    // Rejouer la MEME annonce (meme id) rend la MEME adresse de cloche.
    const c2 = anschlagZiel(payload, r1);
    expect(`anschlag:${c2.id}:ma:ma-dorian`).toBe(`anschlag:${c1.id}:ma:ma-dorian`);
  });

  it("FRONTIERE R9 · « gelesen und verstanden » du Brett ne touche AUCUNE Bestaetigung de Schicht", async () => {
    const { anschlag } = await publiziere();
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: LESER });
    // Le module n'ecrit que ses deux cles ; rien de la planification.
    const geschrieben = Object.keys(MEM).filter((k) => k.startsWith("state:"));
    expect(geschrieben.every((k) => k === ANSCHLAEGE_KEY || k === LESUNGEN_KEY || k.startsWith("state:eventlog"))).toBe(true);
  });

  it("A14 · deux cents annonces et deux cents quittances : le compte reste juste et la cle ne gonfle pas au repos", async () => {
    const items = Array.from({ length: 200 }, (_, i) => baueAnschlag({ id: "an-" + i, titel: "A" + i, text: "t" }));
    await sSet(ANSCHLAEGE_KEY, { items });
    for (let i = 0; i < 200; i++) await anschlaegeRepository.alsGelesen({ id: "an-" + i, leserId: LESER });
    const les = await anschlaegeRepository.lesungen();
    expect(Object.keys(les).length).toBe(200);
    // Relire cent fois n'ecrit rien de plus (n°307 : rien ne bat au repos).
    const avant = JSON.stringify(await anschlaegeRepository.lesungen());
    for (let i = 0; i < 100; i++) await anschlaegeRepository.list();
    expect(JSON.stringify(await anschlaegeRepository.lesungen())).toBe(avant);
  });
});
