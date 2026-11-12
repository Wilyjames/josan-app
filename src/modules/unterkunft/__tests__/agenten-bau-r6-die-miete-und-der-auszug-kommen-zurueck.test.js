// ============================================================
//  04.09.2026 · CONSTRUCTEUR R6 — LA MIETE QUI DISPARAISSAIT SANS UN MOT,
//  ET L'AUSZUG QU'ON DÉFAISAIT EN VIDANT UN CHAMP.
//
//  CE QUI A FAIT NAÎTRE CE FICHIER — l'audit ENTSCHEIDUNGEN-OHNE-RUECKWEG
//  du 04.09.2026, §3 (MATERIAL · FUHRPARK · UNTERKUNFT), trois lignes et
//  une note en bas de section, verbatim :
//
//    « Suppression d'une Zahlung de loyer | unterkunft/repository.js:321 |
//      encaissement effacé | un simple × (UnterkunftHaeuser.jsx:376), SANS
//      MOTIF | ⚠ AUCUN rôle | IRRÉVERSIBLE + NON GARDÉ »
//
//    « Fin de séjour (freigeben / Auszug) | … | vider le champ `bis` rouvre
//      l'occupation (la garde :239 ne teste que `bis < von`) | ⚠ AUCUN rôle
//      | RÉVISABLE — PORTE DE FAIT, NON NOMMÉE, NON GARDÉE »
//
//    « ⚠ Trois gestes d'écriture Unterkunft échappent au garde de rôle que
//      le commentaire UnterkunftHaeuser.jsx:130-156 prétend avoir posé
//      partout : :343, :346, :349 et :376 »
//
//  CE QUE MESURE CE BANC — les portes réelles jouées sur le magasin en
//  mémoire, et l'écran RENDU par react-dom/server. Rien n'est supposé.
//
//  LES ATTENDUS viennent de la règle posée par le propriétaire le 04.09.2026 :
//  « toute décision tranchée reste RÉVISABLE par un rôle habilité, avec un
//  MOTIF obligatoire, une ligne de Verlauf avant/après, la cloche au
//  demandeur quand il y en a un, et le verrou du mois clos qui refuse » —
//  et de la doctrine que le module s'est donnée lui-même :
//  repository.js l.751-752, « la différence reste lisible, jamais gommée ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { unterkunftRepository } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import UnterkunftHaeuser from "../components/UnterkunftHaeuser.jsx";

const AKTEUR = "P-R6-UNTERKUNFT";
const MONAT = "2026-07";
const HEUTE = "2026-09-04";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Unterkunft" });
});

async function hausMitMieteUndBelegung() {
  const u = await unterkunftRepository.anlegen(
    { name: "R6-Haus", adresse: "Teststr. 1", plaetze: 4, kostenMonat: 1200 }, AKTEUR);
  const b = await unterkunftRepository.belegen(u.id,
    { name: "Marlène", von: "2026-06-01", bis: "" }, AKTEUR);
  const z = await unterkunftRepository.zahlungErfassen(u.id,
    { monat: MONAT, betrag: 1200, bezahltAm: "2026-07-03" }, AKTEUR);
  return { uId: u.id, belegungId: b.id || (b.belegung && b.belegung.id), zahlungId: z.id };
}

describe("R6 · ① une miete encaissée ne disparaît plus sans un mot", () => {
  it("sans MOTIF, la porte refuse — et l'euro reste au registre", async () => {
    const { uId, zahlungId } = await hausMitMieteUndBelegung();
    await expect(unterkunftRepository.zahlungLoeschen(uId, zahlungId, AKTEUR))
      .rejects.toThrow(/Grund/i);
    const nach = (await unterkunftRepository.liste()).find((x) => x.id === uId);
    expect(nach.zahlungen, "l'encaissement est toujours là").toHaveLength(1);
    expect(nach.zahlungen[0].betrag).toBe(1200);
  });

  it("avec MOTIF, elle passe — et le Verlauf porte l'avant, l'après et le motif", async () => {
    const { uId, zahlungId } = await hausMitMieteUndBelegung();
    const ok = await unterkunftRepository.zahlungLoeschen(uId, zahlungId, AKTEUR,
      "doppelt erfasst — die Bank zeigt eine einzige Buchung");
    expect(ok).toBe(true);
    const nach = (await unterkunftRepository.liste()).find((x) => x.id === uId);
    expect(nach.zahlungen).toHaveLength(0);
    const e = (await verlaufListe("unterkunft")).find((x) => x.aktion === "zahlung_geloescht");
    expect(e, "la ligne de Verlauf existe").toBeTruthy();
    expect(e.grund).toMatch(/doppelt erfasst/);
    expect(String(e.vorher), "l'avant nomme le montant retiré").toMatch(/1\.?200|1200/);
    expect(e.nachher).toBe("gelöscht");
  });

  it("LE MOIS CLOS REFUSE — le loyer d'un mois payé ne se retire plus", async () => {
    const { uId, zahlungId } = await hausMitMieteUndBelegung();
    await abschlussRepository.schliessen({ monat: MONAT, akteur: AKTEUR, rolle: "master" });
    expect(await abschlussRepository.istGeschlossen(MONAT), "le mois est bien clos").toBe(true);
    await expect(unterkunftRepository.zahlungLoeschen(uId, zahlungId, AKTEUR, "Irrtum"))
      .rejects.toThrow(/geschlossen/i);
    const nach = (await unterkunftRepository.liste()).find((x) => x.id === uId);
    expect(nach.zahlungen, "le mois clos a tenu").toHaveLength(1);
  });
});

describe("R6 · ② l'Auszug se REPREND — porte nommée, motif, trace", () => {
  it("la porte existe, exige son motif, et rend l'occupation ouverte", async () => {
    const { uId, belegungId } = await hausMitMieteUndBelegung();
    await unterkunftRepository.freigeben(uId, belegungId, "2026-08-31", AKTEUR);
    await expect(unterkunftRepository.belegungWiederOeffnen(uId, belegungId, "", AKTEUR))
      .rejects.toThrow(/Grund/i);
    await unterkunftRepository.belegungWiederOeffnen(uId, belegungId,
      "Auszug war für den falschen Mann eingetragen", AKTEUR);
    const nach = (await unterkunftRepository.liste()).find((x) => x.id === uId);
    const b = nach.belegungen.find((x) => x.id === belegungId);
    expect(b.bis, "l'occupation est de nouveau ouverte").toBeFalsy();
    const e = (await verlaufListe("unterkunft"))
      .find((x) => x.aktion === "belegung_wieder_geoeffnet");
    expect(e, "le geste porte son nom au Verlauf").toBeTruthy();
    expect(e.vorher).toMatch(/2026-08-31/);
    expect(e.nachher).toMatch(/offen/);
    expect(e.grund).toMatch(/falschen Mann/);
  });

  it("rouvrir une occupation DÉJÀ ouverte ne fabrique pas de trace", async () => {
    const { uId, belegungId } = await hausMitMieteUndBelegung();
    const avant = (await verlaufListe("unterkunft")).length;
    await unterkunftRepository.belegungWiederOeffnen(uId, belegungId, "sans objet", AKTEUR);
    expect((await verlaufListe("unterkunft")).length, "un non-geste ne se journalise pas")
      .toBe(avant);
  });
});

describe("R6 · ③ l'écran RENDU : le droit décide, la lecture ne change pas", () => {
  const props = (drole) => ({
    unterkuenfte: [{ id: "u1", name: "R6-Haus", plaetze: 4, kostenMonat: 1200, status: "Aktiv",
      belegungen: [{ id: "b1", name: "Marlène", von: "2026-06-01", bis: "" }],
      zahlungen: [{ id: "z1", monat: MONAT, betrag: 1200, bezahltAm: "2026-07-03" }] }],
    zuordnungen: [], zahlungen: [], vertraege: [], mitarbeiter: [], baustellen: [],
    toast: () => {}, akteur: AKTEUR, drole, heute: HEUTE,
  });

  it("verwaltung voit les gestes ; teamleiter (menu ouvert, main liée) ne les voit plus", () => {
    const mitRecht = renderToStaticMarkup(createElement(UnterkunftHaeuser, props("verwaltung")));
    const ohneRecht = renderToStaticMarkup(createElement(UnterkunftHaeuser, props("teamleiter")));
    // les quatre écritures de l'audit
    expect(mitRecht, "le × du loyer est offert au rôle qui écrit").toMatch(/edp-del/);
    expect(ohneRecht, "…et retiré à celui qui ne peut pas écrire").not.toMatch(/edp-del/);
    expect(mitRecht).toMatch(/auszieht heute/);
    expect(ohneRecht).not.toMatch(/auszieht heute/);
    expect(mitRecht, "les dates sont des champs pour qui écrit").toMatch(/type="date"/);
    expect(ohneRecht, "…et du texte pour qui ne fait que lire").not.toMatch(/type="date"/);
    // LA LECTURE NE CHANGE PAS (commentaire de tête de l'écran, l.130-156)
    expect(ohneRecht, "le nom de l'occupant reste lisible").toMatch(/Marlène/);
    expect(ohneRecht, "la date de début reste lisible").toMatch(/01\.06\.2026/);
    expect(ohneRecht, "le loyer encaissé reste lisible").toMatch(/07\.2026/);
  });

  it("l'occupation CLOSE offre le retour nommé — plus un champ à vider", () => {
    const p = props("verwaltung");
    p.unterkuenfte[0].belegungen[0].bis = "2026-08-31";
    const html = renderToStaticMarkup(createElement(UnterkunftHaeuser, p));
    expect(html).toMatch(/Auszug zurücknehmen/);
  });
});
