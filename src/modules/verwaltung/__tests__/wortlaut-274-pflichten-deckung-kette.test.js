// ============================================================
//  CHAÎNE · Wortlaut 274 — LE REGISTRE DES OBLIGATIONS CONTRE LES VRAIES
//  PORTES DE LA VERWALTUNG, SUR LE VRAI `storage.js` EN MÉMOIRE.
//
//  CE QUI FAIT FOI : `docs/KONZEPT-JOSAN-ENTREPRISE-VIVANTE-2026-09-30.md`,
//  VERSION 1 (Wortlaut 274), §5 et §15 critère 8 : « Le contrôle d'une preuve
//  recalcule les obligations concernées ; accepter une proposition ne clôt pas
//  automatiquement le dossier. »
//
//  CE QUE CE BANC PROUVE, ET QUE L'UNITÉ NE PEUT PAS PROUVER : qu'une pièce
//  déposée par la VRAIE porte (`dokumentSpeichern`) change la couverture quand
//  on la relit par la VRAIE lecture (`uebersicht`) ; qu'un contrôle fait par la
//  VRAIE porte (`dokumentPruefen`) fait passer la même obligation de
//  « À vérifier » à « Couvert » ; qu'un « ungültig » la fait passer à « Refusé
//  ou en conflit » ; et que le registre et `maPlanbar` ne se contredisent pas,
//  parce qu'ils répondent à deux questions différentes.
//
//  CE QU'IL NE PROUVE PAS. Un banc n'est pas un navigateur : aucun clic, aucun
//  pixel. La preuve d'écran de la ligne « Deckung » reste due.
//
//  LES FIXTURES SONT INVENTÉES : « P-S1 », « G25-Untersuchung Beispiel » (restes 2 A, 10.11.2026 : un Pflicht NON exempté — l'homme du décor est sans fonction, donc lu Helfer),
//  « Anna Muster ». Aucune donnée réelle n'entre ici.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository } from "../repository.js";
import { maPlanbar } from "../logic.js";
import {
  pflichtenFuer, deckungVon, deckungenVon, deckungsScore, pflichtenQuellen,
  betroffenePflichten, DECKUNG, PFLICHT_ART,
} from "../../../lib/pflichten/index.js";
import { entscheidungen, regelVon } from "../../../lib/entscheidungen.js";

const MA_ID = "P-S1-ma";
const PERSON = { art: "person", id: MA_ID, name: "Anna Muster" };
const JETZT = new Date("2026-10-01T08:00:00");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

/** Le registre, nourri par la VRAIE lecture du magasin. Rien n'est recopié :
 *  `uebersicht()` est la même porte que l'écran de la Verwaltung appelle. */
async function lire(zeitraum = null) {
  const u = await verwaltungRepository.uebersicht();
  const mien = (u.maDokumente || []).filter((d) => d && d.mitarbeiterId === MA_ID);
  const r = pflichtenFuer({ objekt: PERSON, zeitraum, jetzt: JETZT,
    quellen: { dokumentTypen: u.dokumentTypen, maDokumente: mien, funktionen: [],
      einstellungen: u.einstellungen || null } });
  const D = deckungenVon(r.pflichten, (p) => {
    if (!p.nachweisVerlangt || !p.nachweisVerlangt.typId) return [];
    return mien
      .filter((d) => !d.deletedAt && d.typId === p.nachweisVerlangt.typId)
      .map((d) => ({ id: d.id, typId: d.typId, gueltigVon: d.ausgestelltAm || null,
        gueltigBis: d.ablaufAm || null,
        pruefung: (d.pruefung && d.pruefung.status) || "ungeprueft" }));
  });
  return { u, mien, r, D };
}

const unique = (D) => {
  expect(D.liste, "la couverture n'a pas été mesurée").toBeTruthy();
  expect(D.liste).toHaveLength(1);
  return D.liste[0].deckung;
};

describe("CHAÎNE · Wortlaut 274 — la couverture suit les vraies portes", () => {
  it("① un type Pflicht sans aucune pièce : l'obligation EXISTE avant toute réception (§4)", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({
      name: "P-S1-G25-Untersuchung Beispiel", kategorie: "medizinisch", pflicht: true });
    const { r, D } = await lire();
    expect(r.gemessen).toBe(true);
    expect(r.pflichten).toHaveLength(1);
    expect(r.pflichten[0].art).toBe(PFLICHT_ART.DOKUMENT);
    expect(r.pflichten[0].nachweisVerlangt.typId).toBe(t.id);
    // « Peut exister avant toute réception de document » : c'est la phrase du
    // §4, et c'est ce que cette ligne mesure.
    expect(unique(D).ergebnis).toBe(DECKUNG.FEHLT);
  });

  it("② la pièce déposée par la vraie porte est « À vérifier », PAS « Couvert »", async () => {
    await verwaltungRepository.dokumentTypSpeichern({
      name: "P-S1-G25-Untersuchung Beispiel", kategorie: "medizinisch", pflicht: true });
    const typ = (await verwaltungRepository.uebersicht()).dokumentTypen[0];
    const d = await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: MA_ID, typId: typ.id, ablaufAm: "2027-06-30" });
    const { D } = await lire();
    // Bloc 9 : une pièce valable mais non contrôlée ne satisfait rien. Le
    // registre dit la même chose que `maPlanbar`, et avec le mot du §5.
    expect(unique(D).ergebnis).toBe(DECKUNG.ZU_PRUEFEN);
    expect(d.id).toBeTruthy();
  });

  it("③ le contrôle par la vraie porte fait passer la MÊME obligation à « Couvert » (§15 critère 8)", async () => {
    await verwaltungRepository.dokumentTypSpeichern({
      name: "P-S1-G25-Untersuchung Beispiel", kategorie: "medizinisch", pflicht: true });
    const typ = (await verwaltungRepository.uebersicht()).dokumentTypen[0];
    const d = await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: MA_ID, typId: typ.id, ablaufAm: "2027-06-30" });

    const avant = await lire();
    const idAvant = avant.r.pflichten[0].id;
    expect(unique(avant.D).ergebnis).toBe(DECKUNG.ZU_PRUEFEN);
    // LE CONTRÔLE NOMME LES OBLIGATIONS À RECALCULER, et c'est bien la nôtre.
    expect(betroffenePflichten(d.id, avant.D)).toEqual([idAvant]);

    await verwaltungRepository.dokumentPruefen({ id: d.id, status: "geprueft",
      akteur: "Muster Verwaltung" });

    const apres = await lire();
    // L'IDENTITÉ NE BOUGE PAS : c'est la même obligation, pas une nouvelle.
    expect(apres.r.pflichten[0].id).toBe(idAvant);
    expect(unique(apres.D).ergebnis).toBe(DECKUNG.GEDECKT);
    expect(unique(apres.D).wortlaut).toBe("Couvert");
    // Et la file unique n'a plus rien à ouvrir pour elle.
    expect(pflichtenQuellen(apres.D, { jetzt: JETZT }).pflichtVorEinsatz).toEqual([]);
  });

  it("④ « ungültig » par la vraie porte rend « Refusé ou en conflit », avec son motif exigé", async () => {
    await verwaltungRepository.dokumentTypSpeichern({
      name: "P-S1-G25-Untersuchung Beispiel", kategorie: "medizinisch", pflicht: true });
    const typ = (await verwaltungRepository.uebersicht()).dokumentTypen[0];
    const d = await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: MA_ID, typId: typ.id, ablaufAm: "2027-06-30",
      pruefung: { status: "geprueft", wer: "Muster Verwaltung" } });
    expect(unique((await lire()).D).ergebnis).toBe(DECKUNG.GEDECKT);

    // La porte EXIGE un motif pour un refus : un refus sans motif n'existe pas.
    await expect(verwaltungRepository.dokumentPruefen({ id: d.id, status: "ungueltig",
      akteur: "Muster Verwaltung", notiz: "" })).rejects.toThrow(/Motiv fehlt/);

    await verwaltungRepository.dokumentPruefen({ id: d.id, status: "ungueltig",
      akteur: "Muster Verwaltung", notiz: "Banc: Beispiel-Begründung" });
    const apres = await lire();
    expect(unique(apres.D).ergebnis).toBe(DECKUNG.ABGELEHNT);
    expect(unique(apres.D).wortlaut).toBe("Refusé ou en conflit");
  });

  it("⑤ une pièce retirée par la vraie porte ne couvre plus, et l'archive ne la ressuscite pas", async () => {
    await verwaltungRepository.dokumentTypSpeichern({
      name: "P-S1-G25-Untersuchung Beispiel", kategorie: "medizinisch", pflicht: true });
    const typ = (await verwaltungRepository.uebersicht()).dokumentTypen[0];
    const d = await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: MA_ID, typId: typ.id, ablaufAm: "2027-06-30",
      pruefung: { status: "geprueft", wer: "Muster Verwaltung" } });
    expect(unique((await lire()).D).ergebnis).toBe(DECKUNG.GEDECKT);

    await verwaltungRepository.dokumentLoeschen(d.id, { grund: "Banc: Beispiel-Rücknahme" });
    const apres = await lire();
    // La pièce est ARCHIVÉE, pas détruite — et une archive ne prouve rien.
    expect(apres.mien.find((x) => x.id === d.id).deletedAt).toBeTruthy();
    expect(unique(apres.D).ergebnis).toBe(DECKUNG.FEHLT);
  });

  it("⑥ le registre et `maPlanbar` ne se contredisent PAS : ils répondent à deux dates", async () => {
    await verwaltungRepository.dokumentTypSpeichern({
      name: "P-S1-G25-Untersuchung Beispiel", kategorie: "medizinisch", pflicht: true });
    const typ = (await verwaltungRepository.uebersicht()).dokumentTypen[0];
    await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: MA_ID, typId: typ.id, ablaufAm: "2026-10-11",
      pruefung: { status: "geprueft", wer: "Muster Verwaltung" } });

    const u = await verwaltungRepository.uebersicht();
    const mien = u.maDokumente.filter((d) => d.mitarbeiterId === MA_ID);
    // AUJOURD'HUI (01.10), la porte du planning dit « planifiable » : la pièce
    // est encore valable. Elle a raison, et le registre ne la contredit pas.
    expect(maPlanbar(mien, u.dokumentTypen, [], JETZT).planbar).toBe(true);
    expect(unique((await lire()).D).ergebnis).toBe(DECKUNG.GEDECKT);

    // POUR LA VACATION DU 12.10, le registre dit « Échu ». C'est la question du
    // §8, que `maPlanbar` ne pose pas — et c'est exactement le trou que la
    // vingt-deuxième règle de la file vient fermer.
    const futur = await lire({ von: "2026-10-12", bis: "2026-10-16" });
    expect(unique(futur.D).ergebnis).toBe(DECKUNG.ABGELAUFEN);
    expect(futur.r.pflichten[0].blockierend).toBe(true);
  });

  it("⑦ le manque entre dans la file EXISTANTE, et n'ouvre aucune seconde file", async () => {
    await verwaltungRepository.dokumentTypSpeichern({
      name: "P-S1-G25-Untersuchung Beispiel", kategorie: "medizinisch", pflicht: true });
    const futur = await lire({ von: "2026-10-12", bis: "2026-10-16" });
    const q = pflichtenQuellen(futur.D, { jetzt: JETZT });
    expect(q.pflichtVorEinsatz).toHaveLength(1);

    // LA FILE RÉELLE la lit, par la source que la règle déclare.
    const f = entscheidungen({ jetzt: JETZT, ...q });
    const e = f.find((x) => x.regel === "pflicht_vor_einsatz");
    expect(e, "la file ne connaît pas la règle du registre").toBeTruthy();
    expect(e.nichtGemessen).toBeFalsy();
    expect(e.anzahl).toBe(1);
    expect(e.besitzer).toBe(regelVon("pflicht_vor_einsatz").besitzer);
    expect(e.ziel).toBe("dokumente");
    // Et SANS la source, la file dit « nicht gemessen » — jamais zéro.
    const muette = entscheidungen({ jetzt: JETZT })
      .find((x) => x.regel === "pflicht_vor_einsatz");
    expect(muette.nichtGemessen).toBe(true);
    expect(muette.anzahl).toBeNull();
  });

  it("⑧ le régime strict des réglages change la SPERRWIRKUNG, et le registre le lit", async () => {
    await verwaltungRepository.dokumentTypSpeichern({
      name: "P-S1-G25-Untersuchung Beispiel", kategorie: "medizinisch", pflicht: true });
    const u = await verwaltungRepository.uebersicht();
    const commun = { objekt: PERSON, jetzt: JETZT };
    // Régime par défaut : une pièce JAMAIS déposée ne bloque pas.
    const souple = pflichtenFuer({ ...commun,
      quellen: { dokumentTypen: u.dokumentTypen, maDokumente: [], funktionen: [],
        einstellungen: { dokumentRegel: "nur_abgelaufen" } } });
    expect(souple.pflichten[0].blockierend).toBe(false);
    // Régime strict : elle bloque. La décision vient des RÉGLAGES, pas de nous.
    const strict = pflichtenFuer({ ...commun,
      quellen: { dokumentTypen: u.dokumentTypen, maDokumente: [], funktionen: [],
        einstellungen: { dokumentRegel: "auch_fehlend" } } });
    expect(strict.pflichten[0].blockierend).toBe(true);
    // Et le score porte le blocage SÉPARÉMENT du reste (§5).
    const s = deckungsScore(deckungenVon(strict.pflichten, () => []));
    expect(s.blockierend.anzahl).toBe(1);
    expect(s.anteil.gedeckt).toBe(0);
    expect(s.anteil.bewertet).toBe(1);
  });

  it("⑨ une lecture du magasin qui n'a PAS eu lieu ne produit aucun manque", async () => {
    await verwaltungRepository.dokumentTypSpeichern({
      name: "P-S1-G25-Untersuchung Beispiel", kategorie: "medizinisch", pflicht: true });
    const { r } = await lire();
    // L'appelant déclare qu'il n'a pas pu chercher : « Non évalué », jamais
    // « Manquant ». C'est la phrase du §5, mesurée sur un vrai monde.
    const d = deckungVon(r.pflichten[0], null);
    expect(d.ergebnis).toBe(DECKUNG.NICHT_BEWERTET);
    // TÉMOIN POSITIF : la même obligation, avec une recherche faite, se juge.
    expect(deckungVon(r.pflichten[0], []).ergebnis).toBe(DECKUNG.FEHLT);
  });
});
