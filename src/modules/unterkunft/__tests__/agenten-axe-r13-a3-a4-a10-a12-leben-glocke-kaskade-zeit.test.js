// ============================================================
//  03.09.2026 — R13 UNTERKUNFT · BATTERIE V10, RUBRIQUES A3, A4, A10, A12.
//
//  A3  · LE CYCLE DE VIE — « Une maison : creee, configuree, occupee, videe,
//        supprimee (sa cloche part avec elle, n318) ; une occupation : posee,
//        deplacee avec le plan, terminee, retiree (et 168 dit laquelle de ces
//        deux dernieres tait la cloche). »
//  A4  · LES DECLENCHEURS — « La cloche 168 a sa regle de vie exacte ; l avis
//        de capacite meurt avec son probleme (n315) ; la banniere voit tous
//        ses cas (l.229). »
//  A10 · ORPHELINS ET CASCADES — « La maison supprimee : occupations,
//        contrats, paiements, cloches, tout est nomme (n318) ; l occupant
//        sans compte et sa cloche eternelle (168, c est VOULU). »
//  A12 · LE TEMPS — « Les periodes von bis ; le deplacement du plan qui
//        glisse les nuits ; la journee annulee qui ne compte pas un lit
//        (n185, frontiere R10). »
//
//  WORTLAUT 168, VERBATIM (docs/ANFORDERUNGEN-WORTLAUT.md l.3707) :
//    « LA REGLE : le probleme est regle quand L'OCCUPATION DISPARAIT
//      (maison supprimee, journee retiree) — pas quand le sejour se termine,
//      pas quand quelqu'un a ete prevenu autrement. Une occupation vivante
//      sans compte Mitarbeiter sonne pour toujours : c'est le but. Seuls les
//      gestes qui retirent l'occupation retirent la cloche. »
//
//  PORTES REELLES : magasin en memoire (lib/storage MEM/DEMO), les quatre
//  repositories du module, le depot de notifications NON mocke (les cloches
//  se lisent ou l'ecran les lit), le journal universel.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { unterkunftRepository, unterkunftVertragRepository,
  unterkunftZuordnungRepository, unterkunftZahlungRepository,
  UNTERKUNFT_BELEGUNG_EMPFAENGER, UNTERKUNFT_KAPAZITAET_EMPFAENGER, _ukGlockenRuhe } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { belegungAm, koepfeAm, kapazitaetsBilanz, naechteImMonat,
  zeitraumUeberlappt, tagVorher, deckt, bedarfJeBaustelle } from "../logic.js";
// FRONTIERE R10 — l'autorite de la journee qui n'a pas lieu, cote plan.
import { niemandVorOrt } from "../../../lib/woche.js";

const AKTEUR = "P-R13-UNTERKUNFT";
const leereDenSpeicher = () => { for (const k of Object.keys(MEM)) delete MEM[k]; };

async function cloches(typ, empfaenger) {
  const out = [];
  for (const drole of empfaenger) {
    const list = await notificationsRepository.list({ art: "dispo", drole });
    out.push(...list.filter((n) => n && n.typ === typ));
  }
  return out;
}
const ohneKonto = () => cloches("unterkunft_belegung_ohne_konto", UNTERKUNFT_BELEGUNG_EMPFAENGER);
const kapazitaet = () => cloches("unterkunft_kapazitaet_unzureichend", UNTERKUNFT_KAPAZITAET_EMPFAENGER);

beforeEach(async () => {
  leereDenSpeicher();
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Unterkunft" });
});

async function haus(name = "P-R13-A3-HAUS", plaetze = 3) {
  return unterkunftRepository.anlegen({ name, typ: "Pension", plaetze,
    adresse: "P-R13-Bahnhofstr. 7, 67059 Ludwigshafen",
    baustelle: "P-R13-BAU-A" }, AKTEUR);
}

// ------------------------------------------------------------
//  A3 — LE CYCLE DE VIE, DU PREMIER GESTE AU DERNIER.
// ------------------------------------------------------------
describe("R13 · A3 — la vie d'une maison et la vie d'une occupation", () => {
  it("① creee → configuree → occupee → videe → supprimee : chaque etape se lit au magasin", async () => {
    const u = await haus("P-R13-A3-LEBEN", 2);
    expect((await unterkunftRepository.liste()).map((x) => x.name)).toContain("P-R13-A3-LEBEN");

    // CONFIGUREE — corriger est un droit (n176) : les places s'ajustent.
    await unterkunftRepository.aendern(u.id, { plaetze: 4, status: "Aktiv" }, AKTEUR); await _ukGlockenRuhe();
    expect((await unterkunftRepository.liste()).find((x) => x.id === u.id).plaetze).toBe(4);

    // OCCUPEE
    const b = await unterkunftRepository.belegen(u.id,
      { maId: "P-R13-MA-1", name: "P-R13-Mann", von: "2026-09-01", bis: "" }, AKTEUR); await _ukGlockenRuhe();
    let haus1 = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(belegungAm(haus1, "2026-09-10")).toHaveLength(1);

    // VIDEE — la periode reste, bornee : l'histoire ne s'efface pas.
    await unterkunftRepository.freigeben(u.id, b.id, "2026-09-05", AKTEUR); await _ukGlockenRuhe();
    haus1 = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(belegungAm(haus1, "2026-09-10")).toHaveLength(0);
    expect(belegungAm(haus1, "2026-09-03")).toHaveLength(1);   // le sejour a EU lieu
    expect(haus1.belegungen).toHaveLength(1);

    // SUPPRIMEE
    expect(await unterkunftRepository.loeschen(u.id, AKTEUR, "P-R13-Parc reduit")).toBe(true);
    expect((await unterkunftRepository.liste()).find((x) => x.id === u.id)).toBeUndefined();
  });

  it("② une occupation se DEPLACE : la journee posee ailleurs borne la precedente a la veille", async () => {
    const a = await haus("P-R13-A3-HAUS-A", 3);
    const c = await haus("P-R13-A3-HAUS-B", 3);
    await unterkunftRepository.belegen(a.id,
      { maId: "P-R13-MA-2", name: "P-R13-Umzug", von: "2026-09-01", bis: "2026-09-30" }, AKTEUR); await _ukGlockenRuhe();
    // Le plan le pose ailleurs le 10 : l'homme a demenage.
    const aktionen = await unterkunftRepository.tagSetzen({ maId: "P-R13-MA-2",
      name: "P-R13-Umzug", datum: "2026-09-10", unterkunftId: c.id }, AKTEUR); await _ukGlockenRuhe();
    expect(aktionen.some((x) => x.aktion === "umgezogen")).toBe(true);
    expect(aktionen.some((x) => x.aktion === "tag_gesetzt")).toBe(true);

    const liste = await unterkunftRepository.liste();
    const hausA = liste.find((x) => x.id === a.id), hausB = liste.find((x) => x.id === c.id);
    expect(hausA.belegungen[0].bis).toBe("2026-09-09");        // la veille, pas le jour
    expect(hausA.belegungen[0].bis).toBe(tagVorher("2026-09-10"));
    expect(belegungAm(hausB, "2026-09-10")).toHaveLength(1);
    // AUCUNE nuit comptee deux fois : le 10, un seul lit occupe.
    expect(belegungAm(hausA, "2026-09-10")).toHaveLength(0);
  });

  it("③ Wortlaut 168 — clore un sejour NE TAIT PAS la cloche ; retirer l'occupation, si", async () => {
    const u = await haus("P-R13-A3-GLOCKE", 3);
    const b = await unterkunftRepository.belegen(u.id,
      { name: "P-R13-Subunternehmer", von: "2026-09-01", bis: "" }, AKTEUR); await _ukGlockenRuhe(); // AUCUN maId
    expect(await ohneKonto()).toHaveLength(UNTERKUNFT_BELEGUNG_EMPFAENGER.length);

    // ① fin de sejour → elle sonne ENCORE (verbatim : « pas quand le sejour se termine »)
    await unterkunftRepository.freigeben(u.id, b.id, "2026-09-05", AKTEUR); await _ukGlockenRuhe();
    expect(await ohneKonto()).toHaveLength(UNTERKUNFT_BELEGUNG_EMPFAENGER.length);

    // ② periode einstellen (Wortlaut 45) → elle sonne ENCORE
    await unterkunftRepository.belegungAendern(u.id, b.id, { bis: "2026-09-08" }, AKTEUR); await _ukGlockenRuhe();
    expect(await ohneKonto()).toHaveLength(UNTERKUNFT_BELEGUNG_EMPFAENGER.length);

    // ③ la journee RETIREE (l'occupation disparait) → elle se tait
    const u2 = await haus("P-R13-A3-GLOCKE-2", 3);
    await unterkunftRepository.tagSetzen({ name: "P-R13-Tagesgast",
      datum: "2026-09-12", unterkunftId: u2.id }, AKTEUR); await _ukGlockenRuhe();
    const nach = await ohneKonto();
    expect(nach.length).toBeGreaterThan(UNTERKUNFT_BELEGUNG_EMPFAENGER.length);
    await unterkunftRepository.tagSetzen({ name: "P-R13-Tagesgast",
      datum: "2026-09-12", unterkunftId: null }, AKTEUR); await _ukGlockenRuhe();
    const danach = await ohneKonto();
    expect(danach.filter((n) => n.text.includes("P-R13-Tagesgast"))).toHaveLength(0);
    // …et celle du PREMIER homme, dont l'occupation vit toujours, sonne encore.
    expect(danach.filter((n) => n.text.includes("P-R13-Subunternehmer")))
      .toHaveLength(UNTERKUNFT_BELEGUNG_EMPFAENGER.length);
  });
});

// ------------------------------------------------------------
//  A4 — LES DECLENCHEURS.
// ------------------------------------------------------------
describe("R13 · A4 — chaque avis a sa regle de vie exacte", () => {
  it("① §39 — la cloche 168 dit QUOI completer et OU", async () => {
    const u = await haus("P-R13-A4-TEXT", 3);
    await unterkunftRepository.belegen(u.id,
      { name: "P-R13-Namenlos", von: "2026-09-01", bis: "2026-09-20" }, AKTEUR); await _ukGlockenRuhe();
    const [c] = await ohneKonto();
    expect(c.titel).toBe("Belegung ohne Mitarbeiter-Konto");
    expect(c.text).toContain("P-R13-Namenlos");                  // QUI
    expect(c.text).toContain("P-R13-A4-TEXT");                   // OU (la maison)
    expect(c.text).toContain("P-R13-Bahnhofstr. 7");             // et son ADRESSE
    expect(c.text).toContain("01.09.2026 → 20.09.2026");         // QUAND
    expect(c.text).toContain("NICHT benachrichtigt");            // QUOI completer
    expect(c.ziel).toMatchObject({ view: "unterkunft" });         // OU aller
  });

  it("② n315 — l'avis de capacite MEURT avec son probleme", async () => {
    const u = await haus("P-R13-A4-KAP", 1);
    const z = await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      baustelle: "P-R13-BAU-A", von: "2026-09-01", bis: "", geplant: 3 }, AKTEUR); await _ukGlockenRuhe();
    const gesetzt = await kapazitaet();
    expect(gesetzt).toHaveLength(UNTERKUNFT_KAPAZITAET_EMPFAENGER.length);
    expect(gesetzt[0].text).toContain("P-R13-A4-KAP");
    expect(gesetzt[0].text).toContain("3 geplant");

    // Le probleme se resout par SON vrai bouton : la Zuordnung se termine.
    await unterkunftZuordnungRepository.beenden(z.id, "2026-09-02", AKTEUR, "P-R13-Zu viel reserviert"); await _ukGlockenRuhe();
    expect(await kapazitaet()).toHaveLength(0);
  });

  it("③ n315 — RELEVER les places suffit aussi : l'avis n'a plus d'objet", async () => {
    const u = await haus("P-R13-A4-KAP-2", 1);
    await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      baustelle: "P-R13-BAU-A", von: "2026-09-01", bis: "", geplant: 3 }, AKTEUR); await _ukGlockenRuhe();
    expect(await kapazitaet()).toHaveLength(UNTERKUNFT_KAPAZITAET_EMPFAENGER.length);
    await unterkunftRepository.aendern(u.id, { plaetze: 5 }, AKTEUR); await _ukGlockenRuhe();
    expect(await kapazitaet()).toHaveLength(0);
  });

  it("④ n318 — la maison partie emporte SES DEUX cloches, pas celles du voisin", async () => {
    const u = await haus("P-R13-A4-WEG", 1);
    const nachbar = await haus("P-R13-A4-BLEIBT", 1);
    await unterkunftRepository.belegen(u.id, { name: "P-R13-Gast-Weg", von: "2026-09-01" }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftRepository.belegen(nachbar.id, { name: "P-R13-Gast-Bleibt", von: "2026-09-01" }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      baustelle: "P-R13-BAU-A", von: "2026-09-01", bis: "", geplant: 4 }, AKTEUR); await _ukGlockenRuhe();
    expect(await kapazitaet()).toHaveLength(UNTERKUNFT_KAPAZITAET_EMPFAENGER.length);

    await unterkunftRepository.loeschen(u.id, AKTEUR, "P-R13-Vertrag ausgelaufen"); await _ukGlockenRuhe();
    expect(await kapazitaet()).toHaveLength(0);                     // plus de porte, plus de cloche
    const rest = await ohneKonto();
    expect(rest.filter((n) => n.text.includes("P-R13-Gast-Weg"))).toHaveLength(0);
    expect(rest.filter((n) => n.text.includes("P-R13-Gast-Bleibt")))
      .toHaveLength(UNTERKUNFT_BELEGUNG_EMPFAENGER.length);         // le voisin sonne toujours
  });
});

// ------------------------------------------------------------
//  A10 — ORPHELINS ET CASCADES.
// ------------------------------------------------------------
describe("R13 · A10 — la suppression nomme tout ce qu'elle emporte", () => {
  it("① la cascade : les Zuordnungen partent, les Vertraege et Zahlungen RESTENT (traces financieres)", async () => {
    const u = await haus("P-R13-A10-KASKADE", 4);
    const nachbar = await haus("P-R13-A10-NACHBAR", 4);
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      partner: "P-R13-Vermieter", von: "2026-09-01", bis: "", betrag: 700, nebenkosten: 0 }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftZahlungRepository.planErzeugen(v.id, "2026-09", AKTEUR); await _ukGlockenRuhe();
    await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      baustelle: "P-R13-BAU-A", von: "2026-09-01", bis: "", geplant: 2 }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftZuordnungRepository.anlegen({ unterkunftId: nachbar.id,
      baustelle: "P-R13-BAU-B", von: "2026-09-01", bis: "", geplant: 2 }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftRepository.belegen(u.id,
      { maId: "P-R13-MA-4", name: "P-R13-Bewohner", von: "2026-09-01" }, AKTEUR); await _ukGlockenRuhe();

    await unterkunftRepository.loeschen(u.id, AKTEUR, "P-R13-Standort geschlossen"); await _ukGlockenRuhe();

    // Ce qui n'a plus d'objet part — et RIEN d'autre.
    const zuo = await unterkunftZuordnungRepository.liste();
    expect(zuo.filter((z) => z.unterkunftId === u.id)).toHaveLength(0);
    expect(zuo.filter((z) => z.unterkunftId === nachbar.id)).toHaveLength(1);
    // La comptabilite reste lisible (regle 13 : un contrat ne se supprime pas).
    expect((await unterkunftVertragRepository.liste()).filter((x) => x.unterkunftId === u.id))
      .toHaveLength(1);
    expect((await unterkunftZahlungRepository.liste()).filter((x) => x.vertragId === v.id))
      .toHaveLength(1);
    // AUCUNE occupation orpheline : elles partaient avec la maison.
    expect((await unterkunftRepository.liste()).some((x) => x.id === u.id)).toBe(false);
  });

  it("② le Verlauf NOMME la maison et CHIFFRE tout ce que la cascade a touche", async () => {
    const u = await haus("P-R13-A10-SPUR", 4);
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      partner: "P-R13-Vermieter", von: "2026-09-01", bis: "", betrag: 700, nebenkosten: 0 }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftZahlungRepository.planErzeugen(v.id, "2026-09", AKTEUR); await _ukGlockenRuhe();
    await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      baustelle: "P-R13-BAU-A", von: "2026-09-01", bis: "", geplant: 2 }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftRepository.belegen(u.id, { name: "P-R13-Bewohner", von: "2026-09-01" }, AKTEUR); await _ukGlockenRuhe();

    await unterkunftRepository.loeschen(u.id, AKTEUR, "P-R13-Standort geschlossen"); await _ukGlockenRuhe();
    const e = (await verlaufListe("unterkunft")).find((x) => x.aktion === "geloescht");
    expect(e.grund).toBe("P-R13-Standort geschlossen");
    expect(e.details.geloescht).toEqual(["P-R13-A10-SPUR"]);     // NOMMEE, pas une UUID
    expect(e.details.belegungen).toBe(1);
    expect(e.details.zuordnungen).toBe(1);
    expect(e.details.vertraege).toBe(1);
    expect(e.details.zahlungen).toBe(1);
  });

  it("③ 168 — l'occupant sans compte et sa cloche ETERNELLE : c'est VOULU, et ce n'est pas un orphelin", async () => {
    const u = await haus("P-R13-A10-EWIG", 3);
    const b = await unterkunftRepository.belegen(u.id,
      { name: "P-R13-Ewig", von: "2026-01-01", bis: "2026-01-31" }, AKTEUR); await _ukGlockenRuhe();
    // Le sejour est fini depuis longtemps ; l'occupation, elle, existe toujours.
    const haus1 = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(belegungAm(haus1, "2026-09-01")).toHaveLength(0);       // plus personne ce soir
    expect(haus1.belegungen.find((x) => x.id === b.id)).toBeTruthy(); // l'occupation demeure
    expect((await ohneKonto()).filter((n) => n.text.includes("P-R13-Ewig")))
      .toHaveLength(UNTERKUNFT_BELEGUNG_EMPFAENGER.length);        // et la cloche sonne
  });

  it("④ une Zuordnung ne peut pas naitre orpheline : la maison doit exister", async () => {
    await expect(unterkunftZuordnungRepository.anlegen({ unterkunftId: "P-R13-KEIN-HAUS",
      baustelle: "P-R13-BAU-A", von: "2026-09-01", bis: "", geplant: 1 }, AKTEUR))
      .rejects.toThrow(/nicht gefunden/i);
    await expect(unterkunftVertragRepository.anlegen({ unterkunftId: "P-R13-KEIN-HAUS",
      partner: "X", von: "2026-09-01", betrag: 100 }, AKTEUR))
      .rejects.toThrow(/nicht gefunden/i);
  });
});

// ------------------------------------------------------------
//  A12 — LE TEMPS.
// ------------------------------------------------------------
describe("R13 · A12 — les periodes, les nuits, la journee annulee", () => {
  it("① von/bis : bornes INCLUSES des deux cotes, et « bis » vide reste ouvert", async () => {
    const u = await haus("P-R13-A12-ZEIT", 3);
    await unterkunftRepository.belegen(u.id,
      { maId: "P-R13-MA-5", name: "P-R13-Zeit", von: "2026-09-10", bis: "2026-09-12" }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftRepository.belegen(u.id,
      { maId: "P-R13-MA-6", name: "P-R13-Offen", von: "2026-09-10", bis: "" }, AKTEUR); await _ukGlockenRuhe();
    const h = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(belegungAm(h, "2026-09-09")).toHaveLength(0);
    expect(belegungAm(h, "2026-09-10")).toHaveLength(2);          // le premier jour compte
    expect(belegungAm(h, "2026-09-12")).toHaveLength(2);          // le dernier aussi
    expect(belegungAm(h, "2026-09-13")).toHaveLength(1);          // seul l'ouvert demeure
    expect(deckt({ von: "2026-09-10", bis: "" }, "2030-01-01")).toBe(true);
  });

  it("② une periode a l'envers ne s'ecrit pas, et ne compte AUCUNE nuit", async () => {
    const u = await haus("P-R13-A12-VERKEHRT", 3);
    const b = await unterkunftRepository.belegen(u.id,
      { name: "P-R13-Verkehrt", von: "2026-09-10", bis: "2026-09-20" }, AKTEUR); await _ukGlockenRuhe();
    await expect(unterkunftRepository.belegungAendern(u.id, b.id, { bis: "2026-09-01" }, AKTEUR))
      .rejects.toThrow(/Ende liegt vor dem Beginn/);
    // Aucune des trois portes d'ecriture ne laisse entrer une periode a l'envers.
    await expect(unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      baustelle: "P-R13-BAU-A", von: "2026-09-20", bis: "2026-09-10", geplant: 1 }, AKTEUR))
      .rejects.toThrow();
    await expect(unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      partner: "P-R13-Vermieter", von: "2026-09-20", bis: "2026-09-10", betrag: 100 }, AKTEUR))
      .rejects.toThrow();
    // Et l'arithmetique des nuits ne compte rien d'une periode impossible.
    expect(naechteImMonat("2026-09-20", "2026-09-10", "2026-09")).toBe(0);
    expect(zeitraumUeberlappt("2026-09-20", "", "2026-09-01", "2026-09-15")).toBe(false);
  });

  it("③ le deplacement du plan GLISSE les nuits : le total du mois ne change pas", async () => {
    const a = await haus("P-R13-A12-A", 3);
    const c = await haus("P-R13-A12-B", 3);
    await unterkunftRepository.belegen(a.id,
      { maId: "P-R13-MA-8", name: "P-R13-Glissant", von: "2026-09-01", bis: "2026-09-30" }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftRepository.tagSetzen({ maId: "P-R13-MA-8", name: "P-R13-Glissant",
      datum: "2026-09-15", unterkunftId: c.id }, AKTEUR); await _ukGlockenRuhe();
    const liste = await unterkunftRepository.liste();
    const hA = liste.find((x) => x.id === a.id), hB = liste.find((x) => x.id === c.id);
    const nA = hA.belegungen.reduce((s, b) => s + naechteImMonat(b.von, b.bis, "2026-09"), 0);
    const nB = hB.belegungen.reduce((s, b) => s + naechteImMonat(b.von, b.bis, "2026-09"), 0);
    // 1→14 chez A (14 nuits), le 15 chez B (1 nuit) : rien ne se cree, rien ne se perd.
    expect(nA).toBe(14);
    expect(nB).toBe(1);
    // Le 15, un seul toit compte une tete.
    expect(koepfeAm(hA, "2026-09-15", [])).toBe(0);
    expect(koepfeAm(hB, "2026-09-15", [])).toBe(1);
  });

  it("④ un mois sur-reserve se dit comme tel, et le bilan ne rend jamais des places negatives", async () => {
    const u = await haus("P-R13-A12-VOLL", 2);
    await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      baustelle: "P-R13-BAU-A", von: "2026-09-01", bis: "2026-09-30", geplant: 5 }, AKTEUR); await _ukGlockenRuhe();
    const [liste, zuo] = await Promise.all([
      unterkunftRepository.liste(), unterkunftZuordnungRepository.liste()]);
    const b = kapazitaetsBilanz(liste.find((x) => x.id === u.id), zuo, "2026-09-15");
    expect(b.ueberplant).toBe(true);
    expect(b.frei).toBeGreaterThanOrEqual(0);                     // n°106 : jamais negatif
  });

  it("⑤ FRONTIERE R10 — la journee annulee ne reserve PAS un lit (n185), des deux cotes", async () => {
    await haus("P-R13-A12-BEDARF", 4);
    const [liste, zuo] = await Promise.all([
      unterkunftRepository.liste(), unterkunftZuordnungRepository.liste()]);
    const gemeinsam = { baustelle: "P-R13-BAU-A", von: "2026-09-15", bis: "2026-09-15",
      baustellenAdr: "Hauptstr. 1, 20095 Hamburg", zuordnungen: zuo, unterkuenfte: liste };
    const weit = { name: "P-R13-Fern", start: "Bahnhofstr. 9, 79098 Freiburg" };

    // COTE R13 — la fonction compte EXACTEMENT ceux qu'on lui remet.
    const mit = bedarfJeBaustelle({ ...gemeinsam, eintraege: [weit] });
    const ohne = bedarfJeBaustelle({ ...gemeinsam, eintraege: [] });
    expect(mit.mitBedarf).toHaveLength(1);
    expect(mit.fehlt).toBe(1);
    expect(ohne.mitBedarf).toHaveLength(0);
    expect(ohne.fehlt).toBe(0);
    // Donc laisser passer un homme d'une journee annulee RESERVE un lit : le
    // filtre doit vivre chez celui qui lit le plan.

    // COTE R10 — l'autorite de la journee qui n'a pas lieu, importee telle
    // quelle par mon module (UnterkunftBereich.jsx l.66) : elle repond OUI
    // pour tous les statuts qui annulent.
    expect(niemandVorOrt("Storniert")).toBe(true);
    expect(niemandVorOrt("Ausfallschicht")).toBe(true);
    expect(niemandVorOrt("Ausfallschicht bezahlt"), "payee, mais personne n'a dormi la-bas").toBe(true);
    expect(niemandVorOrt("")).toBe(false);
    expect(niemandVorOrt("Geleistet")).toBe(false);
  });
});
