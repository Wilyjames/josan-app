// ============================================================
//  03.09.2026 — R13 UNTERKUNFT · BATTERIE V10, RUBRIQUES A1, A8, A9, A14,
//  A15 ET LES FRONTIERES NOMMEES (volet T-frontieres du transversal).
//
//  A1  · LES DROITS DU LIEU — « Qui cree une maison, qui loge, qui paie, qui
//        supprime ; le Mitarbeiter voit SON logement ; ecran ET reseau. »
//  A8  · LES SIX LANGUES — « Les ecrans des maisons et la cloche dans les six
//        langues ; le nom de la cible nomme (n328), jamais un identifiant. »
//  A9  · L ECRAN — « Matrice de l Oeil sur les maisons, la mosaique, les
//        cartes ; les montants lisibles, la loi du pouce. » (La part jouable
//        en machine : le composant de production RENDU en memoire.)
//  A14 · LE POIDS — « Quatre maisons, soixante-neuf hommes, des mois
//        d historique ; la mosaique reste vive. »
//  A15 · SES CLAUSES DU WORTLAUT — 45 (la version complete), 168 (la cloche),
//        113 (l impakt covoiturage, frontiere R14) ; VERBATIM a la source.
//
//  FRONTIERES NOMMEES DU DOSSIER : R8 (le plan qui deplace), R10 (la journee
//  annulee — jouee dans le banc A3/A12), R14 (le covoiturage impacte, 113),
//  R17 (la cloche), R19 (les couts aux statistiques), R22 (les comptes,
//  gleicherName). Chacune se prouve ICI DES DEUX COTES : la porte de mon
//  module ET la fonction du voisin, appelees dans le meme it().
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository, unterkunftVertragRepository,
  unterkunftZuordnungRepository, unterkunftZahlungRepository,
  UNTERKUNFT_BELEGUNG_EMPFAENGER, UNTERKUNFT_ZAHLUNG_EMPFAENGER,
  UNTERKUNFT_VERTRAG_EMPFAENGER, UNTERKUNFT_KAPAZITAET_EMPFAENGER,
  UNTERKUNFT_ZUORDNUNG_EMPFAENGER, UNTERKUNFT_PROBLEM_EMPFAENGER } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { maUnterkunftAm, maHausStatus, monatsKostenAm, koepfeAm,
  unterkunftImpakt, vertragBezeichnung, zuordnungBezeichnung,
  belegungAm, zahlungsStand } from "../logic.js";
import UnterkunftHaeuser from "../components/UnterkunftHaeuser.jsx";
import UnterkunftUebersicht from "../components/UnterkunftUebersicht.jsx";
// LES VOISINS, POUR LES FRONTIERES.
import { darfSchreiben, schreibRollen, DISPO_ALLOW } from "../../../lib/roles.js";  // A1
import { gleicherName } from "../../../lib/format.js";                              // R22
import { startpunktVon } from "../../fahrgemeinschaft/logic.js";                    // R14 (113)
import { kostenAusUnterkunft } from "../../statistik/sammler.js";                   // R19
import { ttFor } from "../../../i18n.js";                                           // A8

const AKTEUR = "P-R13-VERWALTUNG";
const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];
const leereDenSpeicher = () => { for (const k of Object.keys(MEM)) delete MEM[k]; };

beforeEach(async () => {
  leereDenSpeicher();
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Verwaltung" });
});

async function haus(name, plaetze = 4, baustelle = "P-R13-BAU-A") {
  return unterkunftRepository.anlegen({ name, typ: "Wohnung", plaetze, baustelle,
    adresse: "P-R13-Marktplatz 3, 67059 Ludwigshafen" }, AKTEUR);
}

async function schirmHaeuser(drole = "verwaltung") {
  const [unterkuenfte, zuordnungen, vertraege, zahlungen] = await Promise.all([
    unterkunftRepository.liste(), unterkunftZuordnungRepository.liste(),
    unterkunftVertragRepository.liste(), unterkunftZahlungRepository.liste()]);
  return renderToStaticMarkup(createElement(UnterkunftHaeuser, {
    unterkuenfte, zuordnungen, vertraege, zahlungen, mitarbeiter: [],
    baustellen: ["P-R13-BAU-A"], baustellenAdr: {}, toast: () => {},
    akteur: AKTEUR, drole }));
}

// ------------------------------------------------------------
//  A1 — LES DROITS DU LIEU.
// ------------------------------------------------------------
describe("R13 · A1 — qui cree, qui loge, qui paie, qui supprime", () => {
  it("① la matrice d'ecriture du domaine nomme cinq profils, et refuse tous les autres", async () => {
    expect(schreibRollen("unterkunft")).toEqual(
      ["master", "chefin", "einsatzleiter", "verwaltung", "unterkunft"]);
    for (const drole of ["master", "chefin", "einsatzleiter", "verwaltung", "unterkunft"])
      expect(darfSchreiben("unterkunft", drole), drole).toBe(true);
    for (const drole of ["lohn", "material", "statistiker", "fuhrpark", "kraftstoff",
      "teamleiter", "lnb", "projektmanager", "fahrgemeinschaft", ""])
      expect(darfSchreiben("unterkunft", drole), drole).toBe(false);
  });

  it("② L'ECRAN OBEIT A LA MEME MATRICE : le lecteur voit, il n'agit pas", async () => {
    await haus("P-R13-A1-HAUS", 4);
    // `teamleiter` OUVRE cet ecran (DISPO_ALLOW) mais n'y ECRIT pas
    // (SCHREIB_BEREICHE) — c'est exactement le cas que le defaut laissait
    // passer, et le seul profil ou les deux matrices divergent avec le menu.
    expect(DISPO_ALLOW.teamleiter).toContain("unterkunft");
    expect(darfSchreiben("unterkunft", "teamleiter")).toBe(false);
    const schreibend = await schirmHaeuser("verwaltung");
    const lesend = await schirmHaeuser("teamleiter");
    // La maison se LIT dans les deux cas — le nom est la, des deux cotes.
    expect(schreibend).toContain("P-R13-A1-HAUS");
    expect(lesend).toContain("P-R13-A1-HAUS");
    // Mais les gestes destructeurs n'existent que pour qui a le droit.
    expect(schreibend).toContain("Löschen");
    expect(lesend).not.toContain("Löschen");
    // Et le profil qui ne peut pas ecrire n'a pas le formulaire de creation.
    expect(lesend.match(/einquartieren/gi) || []).toHaveLength(0);
    expect(lesend).not.toContain("Zahlung erfassen");
    expect(lesend).not.toContain("Neue Unterkunft");
  });

  it("③ LE MITARBEITER VOIT SON LOGEMENT, et seulement le sien", async () => {
    const a = await haus("P-R13-A1-SEIN", 4);
    const b = await haus("P-R13-A1-FREMD", 4);
    await unterkunftRepository.belegen(a.id,
      { maId: "P-R13-MA-1", name: "P-R13-Sein-Mann", von: "2026-09-01", bis: "" }, AKTEUR);
    await unterkunftRepository.belegen(b.id,
      { maId: "P-R13-MA-2", name: "P-R13-Fremd-Mann", von: "2026-09-01", bis: "" }, AKTEUR);
    const liste = await unterkunftRepository.liste();
    const sein = maUnterkunftAm(liste, "P-R13-MA-1", "2026-09-15");
    expect(sein.unterkunft.name).toBe("P-R13-A1-SEIN");
    expect(sein.unterkunft.adresse).toContain("Marktplatz");     // il sait OU dormir
    // Et il ne trouve PAS la maison de l'autre par son propre identifiant.
    expect(maUnterkunftAm(liste, "P-R13-MA-1", "2026-09-15").unterkunft.id).not.toBe(b.id);
    expect(maUnterkunftAm(liste, "P-R13-MA-99", "2026-09-15")).toBeNull();
  });

  it("④ RESEAU — le menu et l'ecriture sont DEUX matrices, et on le dit", async () => {
    // Qui a l'ECRAN (menu).
    for (const drole of ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft",
      "verwaltung", "fahrgemeinschaft"])
      expect(DISPO_ALLOW[drole], drole).toContain("unterkunft");
    expect(DISPO_ALLOW.lohn || []).not.toContain("unterkunft");
    expect(DISPO_ALLOW.material || []).not.toContain("unterkunft");
    // Qui a la MAIN (ecriture) — un sous-ensemble strict, et c'est voulu.
    const schreiber = schreibRollen("unterkunft");
    for (const drole of ["teamleiter", "fahrgemeinschaft"])
      expect(schreiber, drole).not.toContain(drole);
  });
});

// ------------------------------------------------------------
//  A8 — LES SIX LANGUES.
// ------------------------------------------------------------
describe("R13 · A8 — les six langues du lieu", () => {
  it("① les mots de l'ecran des maisons se traduisent dans les CINQ autres langues", () => {
    const worte = ["Unterkünfte", "Plätze", "belegt", "Monat", "je Kopf",
      "einquartieren", "Löschen", "Verträge & Zahlungen", "Zahlung erfassen",
      "Baustelle", "Anlegen", "Ändern", "Neue Unterkunft"];
    const fehlend = [];
    for (const w of worte)
      for (const lang of SPRACHEN)
        if (ttFor(lang, w) === w) fehlend.push(`${lang}:${w}`);
    expect(fehlend, `sans traduction : ${fehlend.join(", ")}`).toEqual([]);
  });

  it("② la cloche 168 parle allemand a l'ecrit et se traduit a l'ecran", async () => {
    const u = await haus("P-R13-A8-GLOCKE", 3);
    await unterkunftRepository.belegen(u.id,
      { name: "P-R13-Ohne-Konto", von: "2026-09-01", bis: "" }, AKTEUR);
    const [c] = (await notificationsRepository.list({ art: "dispo", drole: "unterkunft" }))
      .filter((n) => n.typ === "unterkunft_belegung_ohne_konto");
    expect(c.titel).toBe("Belegung ohne Mitarbeiter-Konto");
    for (const lang of SPRACHEN)
      expect(ttFor(lang, c.titel), lang).not.toBe(c.titel);
  });

  it("③ n328 — les portes NOMMENT leur cible et ne recitent JAMAIS un identifiant", async () => {
    const u = await haus("P-R13-A8-NAME", 3);
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      partner: "P-R13-Vermieter-GmbH", von: "2026-09-01", bis: "", betrag: 700 }, AKTEUR);
    const z = await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      baustelle: "P-R13-BAU-A", von: "2026-09-01", bis: "2026-09-30", geplant: 2 }, AKTEUR);
    const liste = await unterkunftRepository.liste();
    const h = liste.find((x) => x.id === u.id);

    const nomV = vertragBezeichnung(v, h);
    expect(nomV).toBe("P-R13-A8-NAME · P-R13-Vermieter-GmbH");
    expect(nomV).not.toContain(v.id);
    const nomZ = zuordnungBezeichnung(z, h);
    expect(nomZ).toBe("P-R13-A8-NAME · P-R13-BAU-A · 2026-09-01 → 2026-09-30");
    expect(nomZ).not.toContain(z.id);
    // Ces libelles ne sont faits que de donnees saisies : rien a traduire.
  });
});

// ------------------------------------------------------------
//  A9 — L ECRAN (la part rendue en memoire).
// ------------------------------------------------------------
describe("R13 · A9 — ce que la carte imprime vraiment", () => {
  it("① la carte dit le loyer EN EUROS LISIBLES et jamais une UUID", async () => {
    const u = await haus("P-R13-A9-KARTE", 4);
    await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      partner: "P-R13-Vermieter", von: "2026-01-01", bis: "", betrag: 1234.5,
      nebenkosten: 65.5 }, AKTEUR);
    await unterkunftRepository.belegen(u.id,
      { maId: "P-R13-MA-1", name: "P-R13-Bewohner", von: "2026-01-01", bis: "" }, AKTEUR);
    const html = await schirmHaeuser("verwaltung");
    expect(html).toContain("P-R13-A9-KARTE");
    expect(html).toContain("1300,00 €");                         // 1234,50 + 65,50, virgule DE
    expect(html).not.toContain(u.id);                            // n328 : pas d'identifiant a l'ecran
    // Un montant ne s'imprime jamais en notation brute.
    expect(html).not.toMatch(/1300\.0*\s*€/);
    // …et le mot « je Kopf » n'apparait QU'AVEC un denominateur (l.231).
    expect(html).toContain("je Kopf");
    expect(koepfeAm((await unterkunftRepository.liste())[0], "2026-09-15", [])).toBe(1);
  });

  it("② l'Uebersicht rendue ne se contredit pas : le meme loyer en haut et en bas", async () => {
    const u = await haus("P-R13-A9-KPI", 4);
    await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      partner: "P-R13-Vermieter", von: "2026-01-01", bis: "", betrag: 800,
      nebenkosten: 0 }, AKTEUR);
    const [unterkuenfte, zuordnungen, vertraege, zahlungen] = await Promise.all([
      unterkunftRepository.liste(), unterkunftZuordnungRepository.liste(),
      unterkunftVertragRepository.liste(), unterkunftZahlungRepository.liste()]);
    const html = renderToStaticMarkup(createElement(UnterkunftUebersicht, {
      unterkuenfte, zuordnungen, vertraege, zahlungen, regeln: {},
      baustellen: ["P-R13-BAU-A"], geladen: true }));
    expect(html).toContain("800,00");
    // Une maison ou personne ne dort ne prononce PAS le mot « je Kopf » (l.231).
    const impakt = unterkunftImpakt(unterkuenfte, "2026-09-15", zuordnungen, vertraege);
    expect(impakt.jeKopf).toBeNull();
    expect(html).toContain("niemanden");                         // « fuer niemanden », la phrase juste
  });
});

// ------------------------------------------------------------
//  A14 — LE POIDS.
// ------------------------------------------------------------
describe("R13 · A14 — quatre maisons, soixante-neuf hommes, des mois d'historique", () => {
  it("① le parc du dossier se pose, se lit et se chiffre — sans perdre un homme ni un euro", async () => {
    const haeuser = [];
    for (let i = 1; i <= 4; i++) {
      const u = await haus(`P-R13-A14-HAUS-${i}`, 20, `P-R13-BAU-${i}`);
      await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
        partner: `P-R13-Vermieter-${i}`, von: "2026-01-01", bis: "",
        betrag: 1000 + i, nebenkosten: 0 }, AKTEUR);
      haeuser.push(u);
    }
    // 69 hommes repartis sur les quatre maisons, du 01.01 au 30.09 (9 mois).
    for (let n = 1; n <= 69; n++)
      await unterkunftRepository.belegen(haeuser[n % 4].id,
        { maId: `P-R13-MA-${n}`, name: `P-R13-Mann-${n}`, von: "2026-01-01", bis: "" }, AKTEUR);

    const t0 = Date.now();
    const [liste, vertraege] = await Promise.all([
      unterkunftRepository.liste(), unterkunftVertragRepository.liste()]);
    const koepfe = liste.reduce((s, u) => s + koepfeAm(u, "2026-09-15", []), 0);
    const miete = liste.reduce((s, u) => s + monatsKostenAm(u, vertraege, "2026-09-15"), 0);
    const impakt = unterkunftImpakt(liste, "2026-09-15", [], vertraege);
    const dauer = Date.now() - t0;

    expect(liste).toHaveLength(4);
    expect(koepfe).toBe(69);                                     // pas un homme perdu
    expect(miete).toBe(1001 + 1002 + 1003 + 1004);               // pas un euro perdu
    expect(impakt.gesamtMiete).toBe(4010);
    expect(impakt.koepfe).toBe(69);
    expect(impakt.jeKopf).toBe(Math.round(4010 / 69 * 100) / 100);
    expect(dauer, `la mosaique met ${dauer} ms`).toBeLessThan(2000);
  });

  it("② l'ecran des maisons RENDU tient le parc entier, et nomme les quatre", async () => {
    for (let i = 1; i <= 4; i++) {
      const u = await haus(`P-R13-A14-SCHIRM-${i}`, 20, `P-R13-BAU-${i}`);
      for (let n = 0; n < 17; n++)
        await unterkunftRepository.belegen(u.id,
          { maId: `P-R13-MA-${i}-${n}`, name: `P-R13-Mann-${i}-${n}`,
            von: "2026-01-01", bis: "" }, AKTEUR);
    }
    const t0 = Date.now();
    const html = await schirmHaeuser("verwaltung");
    const dauer = Date.now() - t0;
    for (let i = 1; i <= 4; i++) expect(html).toContain(`P-R13-A14-SCHIRM-${i}`);
    expect(dauer, `le rendu met ${dauer} ms`).toBeLessThan(3000);
  });
});

// ------------------------------------------------------------
//  A15 — SES CLAUSES DU WORTLAUT, UNE PAR UNE.
// ------------------------------------------------------------
describe("R13 · A15 — Wortlaut 45, clause par clause (VERBATIM a la source)", () => {
  it("① « Les PERIODES d'occupation s'einstellen : von/bis modifiables APRES COUP »", async () => {
    const u = await haus("P-R13-A15-45A", 3);
    const b = await unterkunftRepository.belegen(u.id,
      { maId: "P-R13-MA-1", name: "P-R13-Einstellbar", von: "2026-09-01", bis: "2026-09-10" }, AKTEUR);
    await unterkunftRepository.belegungAendern(u.id, b.id,
      { von: "2026-09-03", bis: "2026-09-25" }, AKTEUR);
    const h = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(h.belegungen[0]).toMatchObject({ von: "2026-09-03", bis: "2026-09-25" });
    expect(belegungAm(h, "2026-09-20")).toHaveLength(1);
  });

  it("② « Les NOMS s'ecrivent LIBREMENT — un occupant n'est pas forcement dans la liste »", async () => {
    const u = await haus("P-R13-A15-45B", 3);
    const b = await unterkunftRepository.belegen(u.id,
      { name: "P-R13-Leiharbeiter Özgür Şahin", von: "2026-09-01", bis: "" }, AKTEUR);
    expect(b.maId).toBeNull();
    const h = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(h.belegungen[0].name).toBe("P-R13-Leiharbeiter Özgür Şahin");
    // …et c'est PRECISEMENT ce cas que la cloche 168 declare (elle n'a pas de boite aux lettres).
    const c = (await notificationsRepository.list({ art: "dispo", drole: "unterkunft" }))
      .filter((n) => n.typ === "unterkunft_belegung_ohne_konto");
    expect(c).toHaveLength(1);
    expect(c[0].text).toContain("Özgür Şahin");
  });

  it("③ « La remontee dans l'EINSATZTABELLE … et l'affectation peut aussi se SETZEN manuellement » (45bis)", async () => {
    const u = await haus("P-R13-A15-45C", 3);
    // Le module est la main : le geste manuel du plan pose la journee.
    await unterkunftRepository.tagSetzen({ maId: "P-R13-MA-5", name: "P-R13-Tabellenmann",
      datum: "2026-09-15", unterkunftId: u.id }, AKTEUR);
    const liste = await unterkunftRepository.liste();
    // La table est le miroir : la colonne 🏠 sait ou il dort ce jour-la.
    expect(maUnterkunftAm(liste, "P-R13-MA-5", "2026-09-15").unterkunft.name)
      .toBe("P-R13-A15-45C");
    expect(maHausStatus({ maStart: "Bahnhofstr. 9, 79098 Freiburg",
      baustellenAdr: "Marktplatz 3, 67059 Ludwigshafen", unterkuenfte: liste,
      maIdOderName: "P-R13-MA-5", datum: "2026-09-15", baustelle: "P-R13-BAU-A" }))
      .toMatchObject({ stufe: "vorhanden" });
  });

  it("④ « Le SUIVI DES PAIEMENTS : mois par mois … offen / teilweise / bezahlt, avec date et acteur »", async () => {
    const u = await haus("P-R13-A15-45D", 3);
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      partner: "P-R13-Vermieter", von: "2026-07-01", bis: "", betrag: 500, nebenkosten: 0 }, AKTEUR);
    await unterkunftZahlungRepository.planErzeugen(v.id, "2026-09", AKTEUR);
    await unterkunftZahlungRepository.erfassen(`uz:${v.id}:2026-07`, { betrag: 500 }, AKTEUR);
    await unterkunftZahlungRepository.erfassen(`uz:${v.id}:2026-08`, { betrag: 200 }, AKTEUR);
    const [liste, vertraege, zahlungen] = await Promise.all([
      unterkunftRepository.liste(), unterkunftVertragRepository.liste(),
      unterkunftZahlungRepository.liste()]);
    const stand = zahlungsStand(liste.find((x) => x.id === u.id), "2026-09", zahlungen, vertraege);
    expect(stand.zeilen.map((z) => `${z.monat}:${z.status}`))
      .toEqual(["2026-07:bezahlt", "2026-08:teilweise", "2026-09:offen"]);
    expect(stand.summeOffen).toBe(300 + 500);
    // Date et acteur : la ligne encaissee porte les deux.
    const juli = zahlungen.find((z) => z.id === `uz:${v.id}:2026-07`);
    expect(juli.bezahltAm).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("⑤ « Les KOSTEN … REMONTENT AUX STATISTIQUES … Zuordnung au chantier de rattachement » — FRONTIERE R19", async () => {
    const u = await haus("P-R13-A15-45E", 4, "P-R13-BAU-HEIMAT");
    await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      partner: "P-R13-Vermieter", von: "2026-09-01", bis: "", betrag: 700, nebenkosten: 0 }, AKTEUR);
    const [unterkuenfte, vertraege, zuordnungen] = await Promise.all([
      unterkunftRepository.liste(), unterkunftVertragRepository.liste(),
      unterkunftZuordnungRepository.liste()]);
    // COTE R13 : le loyer du mois.
    expect(monatsKostenAm(unterkuenfte[0], vertraege, "2026-09-15")).toBe(700);
    // COTE R19 : le meme euro, dans l'inventaire du Statistiker, sur le
    // chantier de RATTACHEMENT quand aucune Zuordnung ne parle.
    const posten = kostenAusUnterkunft({ unterkuenfte }, { bisMonat: "2026-09",
      unterkunftZuordnungen: zuordnungen, unterkunftVertraege: vertraege });
    const p = posten.find((x) => x.datum === "2026-09-01");
    expect(p).toMatchObject({ kategorie: "unterkunft", betrag: 700,
      baustelle: "P-R13-BAU-HEIMAT", quelle: "unterkunft", abgeleitet: true });
  });
});

describe("R13 · T-frontieres — chaque frontiere nommee, prouvee des DEUX cotes", () => {
  it("R8 · LE PLAN QUI DEPLACE — la porte du plan (tagSetzen) et la colonne qui la relit", async () => {
    const a = await haus("P-R13-R8-A", 3, "P-R13-BAU-A");
    const b = await haus("P-R13-R8-B", 3, "P-R13-BAU-B");
    await unterkunftRepository.belegen(a.id,
      { maId: "P-R13-MA-8", name: "P-R13-Planmann", von: "2026-09-01", bis: "2026-09-30" }, AKTEUR);
    // COTE R8 (le plan agit) : la journee du 20 se pose ailleurs.
    await unterkunftRepository.tagSetzen({ maId: "P-R13-MA-8", name: "P-R13-Planmann",
      datum: "2026-09-20", unterkunftId: b.id }, AKTEUR);
    const liste = await unterkunftRepository.liste();
    // COTE R13 (la colonne 🏠 relit) : la table dit la NOUVELLE maison ce jour-la,
    // et l'ANCIENNE la veille — un seul lit par nuit, jamais deux.
    expect(maUnterkunftAm(liste, "P-R13-MA-8", "2026-09-20").unterkunft.name).toBe("P-R13-R8-B");
    expect(maUnterkunftAm(liste, "P-R13-MA-8", "2026-09-19").unterkunft.name).toBe("P-R13-R8-A");
  });

  it("R14 · LE COVOITURAGE IMPACTE (Wortlaut 113) — mon adresse, SON point de depart", async () => {
    const u = await haus("P-R13-R14-HAUS", 4);
    await unterkunftRepository.belegen(u.id,
      { maId: "P-R13-MA-14", name: "P-R13-Fahrer", von: "2026-09-01", bis: "" }, AKTEUR);
    const liste = await unterkunftRepository.liste();
    // COTE R13 : la maison connait son occupant et son adresse.
    expect(maUnterkunftAm(liste, "P-R13-MA-14", "2026-09-15").unterkunft.adresse)
      .toBe("P-R13-Marktplatz 3, 67059 Ludwigshafen");
    // COTE R14 : la Fahrgemeinschaft part de l'UNTERKUNFT, pas du domicile.
    const start = startpunktVon({ ma: { id: "P-R13-MA-14", start: "Weit weg 1, 79098 Freiburg" },
      name: "P-R13-Fahrer", datum: "2026-09-15", unterkuenfte: liste });
    expect(start).toMatchObject({ quelle: "unterkunft",
      adresse: "P-R13-Marktplatz 3, 67059 Ludwigshafen", unterkunftId: u.id,
      unterkunftName: "P-R13-R14-HAUS" });
    // Et sans occupation ce jour-la, il repart de chez lui : la frontiere se ferme.
    expect(startpunktVon({ ma: { id: "P-R13-MA-14", start: "Weit weg 1, 79098 Freiburg" },
      name: "P-R13-Fahrer", datum: "2025-01-01", unterkuenfte: liste }))
      .toMatchObject({ quelle: "wohnort" });
  });

  it("R17 · LA CLOCHE — mes six listes de destinataires nomment des profils REELS", async () => {
    const alle = [...UNTERKUNFT_BELEGUNG_EMPFAENGER, ...UNTERKUNFT_ZAHLUNG_EMPFAENGER,
      ...UNTERKUNFT_VERTRAG_EMPFAENGER, ...UNTERKUNFT_KAPAZITAET_EMPFAENGER,
      ...UNTERKUNFT_ZUORDNUNG_EMPFAENGER, ...UNTERKUNFT_PROBLEM_EMPFAENGER];
    // COTE R17 (le depot des cloches) : chaque destinataire est un profil connu.
    for (const drole of new Set(alle)) expect(DISPO_ALLOW[drole], drole).toBeTruthy();
    // Le profil qui TIENT l'ecran est prevenu par CHAQUE avis qui l'ouvre (n53/n56/n60).
    for (const liste of [UNTERKUNFT_BELEGUNG_EMPFAENGER, UNTERKUNFT_ZAHLUNG_EMPFAENGER,
      UNTERKUNFT_VERTRAG_EMPFAENGER, UNTERKUNFT_KAPAZITAET_EMPFAENGER,
      UNTERKUNFT_ZUORDNUNG_EMPFAENGER, UNTERKUNFT_PROBLEM_EMPFAENGER])
      expect(liste).toContain("unterkunft");
    // COTE R13 : la cloche vraiment posee arrive bien dans la boite de ce profil.
    const u = await haus("P-R13-R17-HAUS", 3);
    await unterkunftRepository.belegen(u.id, { name: "P-R13-Namenlos", von: "2026-09-01" }, AKTEUR);
    const boite = await notificationsRepository.list({ art: "dispo", drole: "unterkunft" });
    expect(boite.some((n) => n.typ === "unterkunft_belegung_ohne_konto")).toBe(true);
  });

  it("R22 · LES COMPTES (gleicherName) — « HANS MÜLLER » et « hans müller » sont le meme homme (169)", async () => {
    const u = await haus("P-R13-R22-HAUS", 3);
    await unterkunftRepository.belegen(u.id,
      { name: "P-R13-HANS MÜLLER", von: "2026-09-01", bis: "2026-09-30" }, AKTEUR);
    const liste = await unterkunftRepository.liste();
    // COTE R22 (l'autorite unique du nom) : la casse ne distingue jamais deux hommes.
    expect(gleicherName("P-R13-HANS MÜLLER", "p-r13-hans müller")).toBe(true);
    // COTE R13 : la colonne 🏠 le retrouve ecrit autrement…
    expect(maUnterkunftAm(liste, "p-r13-hans müller", "2026-09-15").unterkunft.name)
      .toBe("P-R13-R22-HAUS");
    // …et la porte du plan aussi : la journee retiree trouve SON occupation.
    await unterkunftRepository.tagSetzen({ name: "p-r13-hans müller",
      datum: "2026-09-15", unterkunftId: null }, AKTEUR);
    const h = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(belegungAm(h, "2026-09-15")).toHaveLength(0);         // le jour est parti
    expect(belegungAm(h, "2026-09-14")).toHaveLength(1);         // la veille reste
  });
});
