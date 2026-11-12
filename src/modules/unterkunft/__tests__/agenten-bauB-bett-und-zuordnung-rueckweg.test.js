// ============================================================
//  04.09.2026, ronde ABC — BANC DE CONSTRUCTION · UNTERKUNFT
//
//  ① DÉCISION C1 DE LE PROPRIÉTAIRE — L'OCCUPATION SE COMPTE PAR LIT ET PAR NUIT.
//     Le module comptait des PLACES (`plaetze`, un nombre) : « six places »
//     ne dit pas QUI dort où. Les lits se nomment désormais (B1…Bn par
//     défaut, ou les noms de la maison), et une Belegung dit sur lequel elle
//     dort. LA RÈGLE 15 TIENT : un lit déjà pris n'est PAS un refus — c'est
//     un AVERTISSEMENT, écrit au Verlauf sur sa propre ligne et sonné au
//     profil Unterkunft. « B3 belegt 2026-09-14–2026-09-18 · Max ».
//
//  ② LISTE A n°7 — `beenden` POSAIT `beendet:true` ET PERSONNE NE LE LEVAIT.
//     Une Zuordnung close ne porte plus sa part du loyer : le chantier cesse
//     de payer, la maison passe en Leerstand, et un ⏹ sur la mauvaise carte
//     déplaçait des euros sans aucun retour. `wiederOeffnen` aux cinq
//     conditions du 04.09.
//
//  ③ LISTE B — les gestes ANCIENS de l'écran Verträge (erfassen, klären,
//     Zahlungsplan, beenden, Anlegen, Regeln) lisent la même matrice que les
//     trois gestes neufs de la ronde 7.
//
//  Rien n'est lu dans le TEXTE des sources : on joue les portes sur le
//  magasin en mémoire, puis on demande au magasin ce qu'il porte.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { unterkunftRepository, unterkunftZuordnungRepository,
  UNTERKUNFT_ZUORDNUNG_KEY } from "../repository.js";
import { ABSCHLUSS_KEY } from "../../abschluss/repository.js";
import { bettenListe, bettKonflikte, bettWarnungText } from "../logic.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { notificationsRepository } from "../../notifications/repository.js";
import UnterkunftVertraege from "../components/UnterkunftVertraege.jsx";
import UnterkunftZuordnungen from "../components/UnterkunftZuordnungen.jsx";

const OHNE_RECHT = ["lohn", "material", "statistiker", "kraftstoff", "lnb", "fuhrpark"];

const haus = () => unterkunftRepository.anlegen({
  name: "Haus Nord", adresse: "Bahnhofstr. 1, 30159 Hannover", plaetze: 4,
  kostenMonat: 1200, baustelle: "BS-Nord" }, "Unterkunft");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setActiveLang("de");
});

// ------------------------------------------------------------
//  ① LES LITS NOMMÉS — B1…Bn, ET L'AVERTISSEMENT QUI NE BLOQUE PAS
// ------------------------------------------------------------
describe("C1 — les lits se nomment", () => {
  it("sans saisie, une maison de 4 places porte B1…B4 — rien à migrer", async () => {
    const u = await haus();
    expect(bettenListe(u)).toEqual(["B1", "B2", "B3", "B4"]);
  });

  it("une maison peut nommer ses lits elle-même (« Zimmer 2 links »)", async () => {
    const u = await unterkunftRepository.anlegen({
      name: "Container Süd", plaetze: 2, betten: ["Zimmer 2 links", " Container A "] }, "Unterkunft");
    expect(u.betten).toEqual(["Zimmer 2 links", "Container A"]);
    expect(bettenListe(u)).toEqual(["Zimmer 2 links", "Container A"]);
  });

  it("une place vide ne fabrique pas de lit fantôme", () => {
    expect(bettenListe({ plaetze: 0 })).toEqual([]);
    expect(bettenListe(null)).toEqual([]);
  });

  it("la phrase de l'avertissement NOMME le lit, les nuits et la personne déjà là", () => {
    const u = { belegungen: [{ id: "b1", name: "Max Bauer", bett: "B3",
      von: "2026-09-10", bis: "2026-09-18" }] };
    const k = bettKonflikte(u, { bett: "B3", von: "2026-09-14", bis: "2026-09-25" });
    expect(k.length).toBe(1);
    expect(bettWarnungText("B3", k)).toBe("B3 belegt 2026-09-14–2026-09-18 · Max Bauer");
  });

  it("une Belegung SANS lit nommé ne heurte personne — on ne devine pas où dort quelqu'un", () => {
    const u = { belegungen: [{ id: "b1", name: "Max", bett: "B3", von: "2026-09-10", bis: "" }] };
    expect(bettKonflikte(u, { bett: "", von: "2026-09-14", bis: "" })).toEqual([]);
  });
});

describe("C1 — belegen AVERTIT, il ne refuse JAMAIS (règle 15)", () => {
  async function deuxHommesAuMemeLit() {
    const u = await haus();
    await unterkunftRepository.belegen(u.id,
      { maId: "ma-1", name: "Max Bauer", von: "2026-09-10", bis: "2026-09-18", bett: "B3" }, "Unterkunft");
    const zweiter = await unterkunftRepository.belegen(u.id,
      { maId: "ma-2", name: "Piotr Nowak", von: "2026-09-14", bis: "2026-09-25", bett: "B3" }, "Unterkunft");
    return { u, zweiter };
  }

  it("le second séjour est ÉCRIT — l'homme est là ce soir, la porte ne le renvoie pas", async () => {
    const { u, zweiter } = await deuxHommesAuMemeLit();
    expect(zweiter.id).toBeTruthy();
    const nach = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(nach.belegungen.length, "les deux séjours existent").toBe(2);
    expect(nach.belegungen.every((b) => b.bett === "B3")).toBe(true);
  });

  it("l'avertissement a SA propre ligne de Verlauf, avec les nuits en cause", async () => {
    await deuxHommesAuMemeLit();
    const spuren = await verlaufListe("unterkunft");
    const w = spuren.find((e) => e.aktion === "bett_doppelt_belegt");
    expect(w, "n°158 : l'avertissement se relit, il ne vit pas que dans un toast").toBeTruthy();
    expect(w.nachher).toContain("B3 belegt 2026-09-14–2026-09-18");
    expect(w.nachher).toContain("Max Bauer");
    expect(w.grund).toMatch(/Regel 15/);
    expect(w.details.bett).toBe("B3");
    expect(w.details.wer).toBe("Piotr Nowak");
  });

  it("la cloche part au profil Unterkunft — le seul qui puisse déplacer quelqu'un", async () => {
    await deuxHommesAuMemeLit();
    const glocken = await notificationsRepository.list({ art: "dispo", drole: "unterkunft" });
    const g = glocken.find((x) => x.typ === "unterkunft_bett_doppelt");
    expect(g).toBeTruthy();
    expect(g.text).toContain("B3 belegt");
    expect(g.text, "elle DIT que le séjour est quand même écrit").toMatch(/Regel 15/);
  });

  it("deux lits différents, ou des nuits qui ne se touchent pas : aucun avertissement", async () => {
    const u = await haus();
    await unterkunftRepository.belegen(u.id,
      { maId: "ma-1", name: "Max", von: "2026-09-10", bis: "2026-09-18", bett: "B1" }, "Unterkunft");
    await unterkunftRepository.belegen(u.id,
      { maId: "ma-2", name: "Piotr", von: "2026-09-14", bis: "2026-09-25", bett: "B2" }, "Unterkunft");
    await unterkunftRepository.belegen(u.id,
      { maId: "ma-3", name: "Ivan", von: "2026-09-19", bis: "2026-09-25", bett: "B1" }, "Unterkunft");
    const spuren = await verlaufListe("unterkunft");
    expect(spuren.some((e) => e.aktion === "bett_doppelt_belegt"),
      "un avertissement qui sonne pour rien n'est plus entendu").toBe(false);
  });

  it("déplacer un séjour sur un lit déjà pris avertit AUSSI — le ✎ ne contourne pas la règle", async () => {
    const u = await haus();
    await unterkunftRepository.belegen(u.id,
      { maId: "ma-1", name: "Max", von: "2026-09-10", bis: "2026-09-18", bett: "B3" }, "Unterkunft");
    const b2 = await unterkunftRepository.belegen(u.id,
      { maId: "ma-2", name: "Piotr", von: "2026-09-14", bis: "2026-09-25", bett: "B4" }, "Unterkunft");
    expect((await verlaufListe("unterkunft")).some((e) => e.aktion === "bett_doppelt_belegt")).toBe(false);
    const nb = await unterkunftRepository.belegungAendern(u.id, b2.id, { bett: "B3" }, "Unterkunft");
    expect(nb.bett, "le déplacement est écrit — pas de refus ici non plus").toBe("B3");
    const w = (await verlaufListe("unterkunft")).find((e) => e.aktion === "bett_doppelt_belegt");
    expect(w).toBeTruthy();
    expect(w.nachher).toContain("B3 belegt");
  });
});

// ------------------------------------------------------------
//  ② LA ZUORDNUNG QUI SE ROUVRE
// ------------------------------------------------------------
describe("zuordnungWiederOeffnen — l'argent du chantier revient", () => {
  async function beendeteZuordnung(bis = "2026-06-20") {
    const u = await haus();
    const z = await unterkunftZuordnungRepository.anlegen({
      unterkunftId: u.id, baustelle: "BS-Nord", von: "2026-06-01", bis: "2026-12-31",
      geplant: 3, tatsaechlich: 3 }, "Unterkunft");
    await unterkunftZuordnungRepository.beenden(z.id, bis, "Unterkunft", "Baustelle verkürzt");
    return { u, z };
  }

  it("la clôture garde le terme d'AVANT — le retour n'a rien à deviner", async () => {
    const { z } = await beendeteZuordnung();
    const nach = (await unterkunftZuordnungRepository.liste()).find((x) => x.id === z.id);
    expect(nach.beendet).toBe(true);
    expect(nach.bis).toBe("2026-06-20");
    expect(nach.beendetVorherBis, "le terme effacé est gardé sur la pièce").toBe("2026-12-31");
  });

  it("② un motif est OBLIGATOIRE — et un refus n'écrit rien", async () => {
    const { z } = await beendeteZuordnung();
    const avant = JSON.stringify(MEM[UNTERKUNFT_ZUORDNUNG_KEY]);
    await expect(unterkunftZuordnungRepository.wiederOeffnen(z.id, "   ", "Anna"))
      .rejects.toThrow(/Grund/);
    expect(JSON.stringify(MEM[UNTERKUNFT_ZUORDNUNG_KEY])).toBe(avant);
  });

  it("le retour rend le terme d'avant, et la trace garde avant → après", async () => {
    const { z } = await beendeteZuordnung();
    const nz = await unterkunftZuordnungRepository.wiederOeffnen(z.id, "Fehlklick auf der falschen Karte", "Anna");
    expect(nz.beendet).toBe(false);
    expect(nz.bis, "le terme d'avant la clôture").toBe("2026-12-31");
    expect(nz.beendetVorherBis, "la marque de clôture ne traîne pas").toBeUndefined();
    expect(nz.wiederGeoeffnetVon).toBe("Anna");
    const l = (await verlaufListe("unterkunft"))
      .find((e) => e.aktion === "zuordnung_wieder_geoeffnet");
    expect(l).toBeTruthy();
    expect(l.grund).toBe("Fehlklick auf der falschen Karte");
    expect(l.vorher).toBe("beendet · 2026-06-20");
    expect(l.nachher).toBe("aktiv · 2026-12-31");
  });

  it("④ la cloche va aux profils que la clôture concerne", async () => {
    const { z } = await beendeteZuordnung();
    await unterkunftZuordnungRepository.wiederOeffnen(z.id, "Irrtum", "Anna");
    for (const drole of ["unterkunft", "einsatzleiter"]) {
      const glocken = await notificationsRepository.list({ art: "dispo", drole });
      expect(glocken.some((g) => g.typ === "unterkunft_zuordnung_wieder_geoeffnet"),
        `la cloche manque pour « ${drole} »`).toBe(true);
    }
  });

  it("⑤ un mois CLOS refuse — le loyer de ce mois-là est déjà réparti", async () => {
    const { z } = await beendeteZuordnung("2026-06-20");
    MEM[ABSCHLUSS_KEY] = { "2026-06": { monat: "2026-06", status: "geschlossen" } };
    const avant = JSON.stringify(MEM[UNTERKUNFT_ZUORDNUNG_KEY]);
    await expect(unterkunftZuordnungRepository.wiederOeffnen(z.id, "Irrtum", "Anna"))
      .rejects.toThrow(/geschlossen/);
    expect(JSON.stringify(MEM[UNTERKUNFT_ZUORDNUNG_KEY])).toBe(avant);
  });

  it("une Zuordnung qui n'est PAS close est un non-geste : aucune trace, aucune cloche", async () => {
    const u = await haus();
    const z = await unterkunftZuordnungRepository.anlegen({
      unterkunftId: u.id, baustelle: "BS-Nord", von: "2026-06-01", bis: "", geplant: 2 }, "Unterkunft");
    const r = await unterkunftZuordnungRepository.wiederOeffnen(z.id, "warum auch immer", "Anna");
    expect(r.beendet).toBeFalsy();
    expect((await verlaufListe("unterkunft")).some((e) => e.aktion === "zuordnung_wieder_geoeffnet")).toBe(false);
  });

  it("un magasin d'Abschluss illisible ne se transforme pas en refus", async () => {
    const { z } = await beendeteZuordnung();
    MEM[ABSCHLUSS_KEY] = "kaputt";
    const nz = await unterkunftZuordnungRepository.wiederOeffnen(z.id, "Irrtum", "Anna");
    expect(nz.beendet, "l'absence de donnée n'est pas une preuve de faute").toBe(false);
  });
});

// ------------------------------------------------------------
//  ③ LES ÉCRANS — le bouton pour le rôle, RIEN pour les autres
// ------------------------------------------------------------
describe("l'écran ne ment pas sur ce qu'il offre", () => {
  const HAUS = { id: "u1", name: "Haus Nord", plaetze: 4 };
  const VERTRAG = { id: "v1", unterkunftId: "u1", partner: "Meier GbR", von: "2026-01-01",
    bis: "", betrag: 900, nebenkosten: 100, status: "Aktiv", zyklus: "monatlich" };
  const ZAHLUNG = { id: "z1", unterkunftId: "u1", vertragId: "v1", monat: "2026-06",
    faelligAm: "2026-06-03", betragSoll: 1000, betragIst: 0 };
  const ZUORDNUNG_BEENDET = { id: "zo1", unterkunftId: "u1", baustelle: "BS-Nord",
    von: "2026-06-01", bis: "2026-06-20", geplant: 3, tatsaechlich: 3, beendet: true };

  const vertraege = (drole) => renderToStaticMarkup(createElement(UnterkunftVertraege, {
    unterkuenfte: [HAUS], vertraege: [VERTRAG], zahlungen: [ZAHLUNG], regeln: {},
    akteur: "Anna", drole }));
  const zuordnungen = (drole) => renderToStaticMarkup(createElement(UnterkunftZuordnungen, {
    unterkuenfte: [HAUS], zuordnungen: [ZUORDNUNG_BEENDET], baustellen: [], planEintraege: {},
    regeln: {}, akteur: "Anna", drole }));

  it("le profil Unterkunft voit les gestes anciens de l'écran Verträge", () => {
    const html = vertraege("unterkunft");
    for (const wort of ["erfassen", "klären", "Zahlungsplan bis heute", "Vertrag beenden",
      "Neuer Vertrag", "Regeln ändern"])
      expect(html, `« ${wort} » manque pour le profil habilité`).toContain(wort);
  });

  for (const drole of OHNE_RECHT) {
    it(`« ${drole} » ne voit AUCUN geste d'argent sur l'écran Verträge — il lit`, () => {
      const html = vertraege(drole);
      for (const wort of ["erfassen", "klären", "Zahlungsplan bis heute", "Vertrag beenden",
        "Neuer Vertrag", "Regeln ändern"])
        expect(html, `« ${wort} » ne devrait pas être offert à « ${drole} »`).not.toContain(wort);
      expect(html, "et l'écran DIT pourquoi il n'offre rien").toContain("Nur lesen");
      expect(html, "la lecture, elle, ne change pas").toContain("Meier GbR");
    });
  }

  it("la vue « beendete » liste la Zuordnung close pour tout le monde", () => {
    for (const drole of ["unterkunft", ...OHNE_RECHT])
      expect(zuordnungen(drole), `la vue manque pour « ${drole} »`).toContain("zuordnungen-beendete");
  });

  it("le retour de la Zuordnung n'est là que pour qui a le droit d'écrire", () => {
    expect(zuordnungen("unterkunft")).toContain("zuordnung-wieder-zo1");
    for (const drole of OHNE_RECHT)
      expect(zuordnungen(drole), `« ${drole} » ne rouvre pas une Zuordnung`).not.toContain("zuordnung-wieder-zo1");
  });
});
