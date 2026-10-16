// ============================================================
//  03.09.2026 · R15 · BATTERIE V10 — A5 (les bords), A12 (le temps),
//  A15 (ses clauses du Wortlaut) et A8 (les six langues, part machine).
//
//  A5  : « montant zero ; ticket illisible (l OCR doute : n242) ; deux
//        demandes le meme jour ; adresse sans Strasse (refus, 76) ».
//  A12 : « le zeitraum du bon jour (n251) ; la demande pour une Schicht
//        future ; le ticket depose des semaines apres ».
//  A15 : « les charnieres : 29 et 76 (les adresses exactes), et les clauses
//        l. 10 du Wortlaut source (le menu dedie, le choix de la Schicht) ;
//        VERBATIM a la source ».
//  A8  : le Stepper est un ecran de fourgon — ses REFUS doivent parler les
//        six langues. Ce banc les mesure par `ttFor`, la fonction meme que
//        l ecran appelle (`{tt(fehler)}`, KraftstoffAnfrage.jsx l. 634).
//
//  Loi anti-simplification : les clauses du Wortlaut sont lues VERBATIM
//  dans docs/ANFORDERUNGEN-WORTLAUT.md, jamais recopiees de memoire.
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { ttFor } from "../../../i18n.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import {
  adresseGenau, schrittFehler, ersteOffeneStufe, ocrFelderAusText, ocrBetragAusText,
  ocrLuecken, ocrAbweichung, periodenKey, berichtAggregat, genehmigteDesMonats,
  anfragenImZeitraum, belegFehltSeitTagen, betragDerAnfrage,
} from "../logic.js";
import { gruppierbar } from "../plausibilitaet.js";

const lies = (...p) => readFileSync(join(process.cwd(), ...p), "utf8");
const WORTLAUT = lies("docs", "ANFORDERUNGEN-WORTLAUT.md");
const MA_ID = "P-R15-BORD";
const CHEF = "Kraftstoff-Manager";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Administrator" });
});

const BASIS = {
  maId: MA_ID, name: "Timon Ruf", besonderheit: true, besonderheitGrund: "Materialfahrt",
  startAdresse: "Bahnhofstr. 5, 67346 Speyer",
  zielAdresse: "Hauptstr. 12, 68159 Mannheim",
};

// ------------------------------------------------------------
//  A5 · LES BORDS
// ------------------------------------------------------------
describe("R15 · A5 — les bords du lieu", () => {
  it("BORD « adresse sans Strasse » : l entree 76 tient au DEPART comme a l ARRIVEE", () => {
    // La clause, VERBATIM a la source.
    expect(WORTLAUT).toMatch(/il doit avoir la straße la rue et la ville obligatoirement\. sinon le anfrage de carburantne peut pas se faire\./);
    expect(WORTLAUT).toMatch(/les angaben des adresse doivent etre genau,,au depart comme a l arrivee\./);

    for (const faux of ["Mannheim, Deutschland", "Hallo, Welt", "a, b", "Speyer", "67346", "   ", ""]) {
      expect(adresseGenau(faux), `« ${faux} » n a pas de Strasse et passe`).toBe(false);
    }
    for (const bon of ["Bahnhofstr. 5, 67346 Speyer", "Bahnhofstr. 5 67346 Speyer"]) {
      expect(adresseGenau(bon), `« ${bon} » est une adresse exacte et se fait refuser`).toBe(true);
    }
    // DEPART
    expect(schrittFehler(2, { startAdresse: "Mannheim, Deutschland", zielAdresse: "Bahnhofstr. 5, 67346 Speyer" }))
      .toMatch(/Startadresse muss genau sein/);
    // ARRIVEE — « depart ET arrivee »
    expect(schrittFehler(2, { startAdresse: "Bahnhofstr. 5, 67346 Speyer", zielAdresse: "Mannheim, Deutschland" }))
      .toMatch(/Ziel-Adresse muss genau sein/);
    // les deux exactes : l etape ② s ouvre
    expect(schrittFehler(2, { startAdresse: "Bahnhofstr. 5, 67346 Speyer", zielAdresse: "Hauptstr. 12, 68159 Mannheim" }))
      .toBe(null);
    // un brouillon fautif rouvre a l etape ②, pas au recapitulatif
    expect(ersteOffeneStufe({ besonderheit: true, besonderheitGrund: "x",
      startAdresse: "Mannheim, Deutschland", zielAdresse: "Hauptstr. 12, 68159 Mannheim" })).toBe(2);
  });

  it("BORD « ticket illisible » : le doute va a celui qui DECIDE (n242), jamais un chiffre devine", () => {
    const rien = ocrFelderAusText("~~~ scan flou ~~~");
    expect(rien.betrag).toBe(null);
    expect(rien.unsicher, "les huit champs du bloc 16 doivent tomber dans unsicher")
      .toEqual(expect.arrayContaining(["betrag", "datum", "station", "kraftstoff", "menge", "ticketNr", "fahrzeug", "waehrung"]));
    // hors borne : RIEN, jamais un autre montant du meme ticket
    const gross = "ARAL Speyer\nSumme      612,45 EUR\nMwSt 19%    97,79 EUR\n";
    expect(ocrBetragAusText(gross)).toBe(null);
    const f = ocrFelderAusText(gross);
    expect(f.betrag).toBe(null);
    expect(f.unsicher).toContain("betrag");
    expect(f.betraege, "aucun candidat Multitank ne se glisse hors borne").toEqual([]);
    // le decideur le VOIT : la lacune est nommee sur le Beleg
    const luecken = ocrLuecken({ ocrBetrag: null, ocrTickets: [f], dateien: ["d1"] });
    expect(Array.isArray(luecken) ? luecken.length : Object.keys(luecken || {}).length)
      .toBeGreaterThan(0);
    // et l ecart MA/OCR ne se calcule pas contre un faux montant
    expect(ocrAbweichung({ belegBetrag: 612.45, ocrBetrag: null })).toBe(null);
  });

  it("BORD « deux demandes le meme jour » : deux dossiers distincts, un potentiel Fahrgemeinschaft nomme", async () => {
    const a1 = await kraftstoffRepository.einreichen({ ...BASIS, betragVorschlag: 20,
      datum: "2026-09-01", schichtInfo: { baustelle: "Speyer Hbf" } });
    const a2 = await kraftstoffRepository.einreichen({ ...BASIS, betragVorschlag: 18,
      datum: "2026-09-01", schichtInfo: { baustelle: "Speyer Hbf" } });
    expect(a2.id).not.toBe(a1.id);
    const u = await kraftstoffRepository.uebersicht(MA_ID);
    expect(u.anfragen, "deux demandes le meme jour ne fusionnent pas").toHaveLength(2);
    await kraftstoffRepository.annehmen({ anfrageId: a1.id, betragFreigegeben: 20, notiz: "ok", bearbeiter: CHEF });
    await kraftstoffRepository.annehmen({ anfrageId: a2.id, betragFreigegeben: 18, notiz: "ok", bearbeiter: CHEF });
    const st = MEM[FUELREQ_KEY];
    expect(st.transaktionen, "deux versements, un par dossier").toHaveLength(2);
    const gruppen = gruppierbar(st.anfragen, { nach: "baustelle" });
    expect(gruppen.length, "le meme jour + la meme Baustelle = un groupe reperable").toBeGreaterThan(0);
    // le potentiel n est qu un potentiel : il ne retire pas d argent
    expect(st.transaktionen.reduce((s, t) => s + t.betrag, 0)).toBe(38);
  });

  it("BORD « montant zero » : accorde a 0, la demande reste un dossier ouvert avec son Tankbeleg", async () => {
    const a = await kraftstoffRepository.einreichen({ ...BASIS, betragVorschlag: 61.63 });
    const r = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 0, notiz: "Fahrgemeinschaft", bearbeiter: CHEF });
    expect(r.auszahlung).toBe(0);
    expect(betragDerAnfrage(MEM[FUELREQ_KEY].anfragen.find((x) => x.id === a.id))).toBe(0);
    // ce que le zero laisse : un Tankbeleg « fehlt » sur une transaction a 0 €.
    // Le fait est CONSTATE ici — la question « une acceptation a 0 € doit-elle
    // rester possible ? » appartient a Wilfrid (R15/D2, regle_metier).
    const bel = MEM[FUELREQ_KEY].belege.find((b) => b.betragGesendet === 0);
    expect(bel).toBeTruthy();
    expect(bel.status).toBe("fehlt");
  });

  it("BORD « montant absent » : un montant qu on n a pas recu ne devient pas 0,00 €", async () => {
    // 03.09.2026 — defaut repare dans le tick : `rund2(null)` valait 0 et
    // franchissait la garde « fehlt oder ist negativ ».
    const a = await kraftstoffRepository.einreichen({ ...BASIS, betragVorschlag: 61.63 });
    for (const fehlend of [null, undefined, "", "   ", "abc", NaN]) {
      await expect(kraftstoffRepository.annehmen({
        anfrageId: a.id, betragFreigegeben: fehlend, notiz: "ok", bearbeiter: CHEF }),
      `« ${String(fehlend)} » a ete pris pour une Freigabe`).rejects.toThrow(/fehlt oder ist negativ/);
    }
    expect(MEM[FUELREQ_KEY].transaktionen, "aucun versement fantome").toHaveLength(0);
    expect(MEM[FUELREQ_KEY].belege, "aucun Tankbeleg a relancer pour un plein jamais paye").toHaveLength(0);
    // le zero VOULU reste permis (n108)
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 0, notiz: "ok", bearbeiter: CHEF });
    expect(MEM[FUELREQ_KEY].transaktionen).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  A12 · LE TEMPS
// ------------------------------------------------------------
describe("R15 · A12 — le temps", () => {
  it("les deux surfaces du module coupent le mois AU MEME ENDROIT, y compris au bord", () => {
    // La borne est CONSTRUITE depuis le decalage reel de la machine : la mesure
    // ne suppose pas le fuseau, elle le constate (banc keine-sonde-friert-ein).
    const bord = new Date(2026, 8, 1, 0, 30, 0);            // 01.09 00h30 LOCAL
    const iso = bord.toISOString();
    const m = periodenKey(iso, "monat");
    const a = { id: "x", status: "angenommen", createdAt: iso, betragFreigegeben: 61.63 };
    expect(genehmigteDesMonats([a], m).map((x) => x.id),
      "la prevision range la piece dans un autre mois que le Bericht").toEqual(["x"]);
    const agg = berichtAggregat([a], "monat");
    const keys = (Array.isArray(agg) ? agg : agg.zeilen || []).map((z) => z.key || z.periode);
    expect(keys, "le Bericht du mois range la meme piece ailleurs").toContain(m);
  });

  it("une date illisible ne fabrique aucune cle et ne fait crasher aucune des deux surfaces", () => {
    expect(periodenKey("pas-une-date", "monat")).toBe(null);
    expect(periodenKey("", "monat")).toBe(null);
    const sale = [{ id: "s", status: "angenommen", createdAt: "pas-une-date", betragFreigegeben: 5 }];
    expect(genehmigteDesMonats(sale, "2026-09")).toEqual([]);
    expect(() => berichtAggregat(sale, "monat")).not.toThrow();
  });

  it("le ZEITRAUM commence le BON jour : sa premiere journee EST dedans (etalon n251)", () => {
    // BUGS-947 · periodenKey (16.10.2026) — LES INSTANTS DE CETTE CLAUSE SONT
    // DESORMAIS DATES A BERLIN, ET C EST TOUT CE QUI CHANGE. Ils etaient
    // construits par `new Date(2026, 8, 7, 8, 0)`, c est-a-dire « 8 h sur LA
    // MACHINE » — ce qui ne vaut 8 h a Berlin que sur un poste a Berlin. La
    // semaine dont parle cette clause est celle de l ENTREPRISE (etalon n°252),
    // et `periodenKey` la nomme maintenant : sous TZ=America/Los_Angeles,
    // « le 6 septembre a 20 h » locales EST deja le lundi 7 a Berlin, et la
    // clause accusait le code d un rangement qui etait juste. Les trois
    // instants portent donc leur decalage, +02:00 (heure d ete allemande) :
    // la clause mesure enfin sa propre promesse sous N IMPORTE QUEL fuseau —
    // Berlin, UTC et Los Angeles donnent le meme verdict.
    const key = periodenKey("2026-09-07T09:00:00.000Z", "woche");     // lundi
    const lundi = { id: "mo", status: "angenommen", createdAt: "2026-09-07T08:00:00+02:00", betragFreigegeben: 1 };
    const dimanche = { id: "so", status: "angenommen", createdAt: "2026-09-13T20:00:00+02:00", betragFreigegeben: 1 };
    const veille = { id: "vor", status: "angenommen", createdAt: "2026-09-06T20:00:00+02:00", betragFreigegeben: 1 };
    const drin = anfragenImZeitraum([lundi, dimanche, veille], "woche", key).map((x) => x.id);
    expect(drin, "le premier jour du zeitraum est dedans, la veille ne l est pas")
      .toEqual(expect.arrayContaining(["mo", "so"]));
    expect(drin).not.toContain("vor");
  });

  it("une demande pour une Schicht FUTURE est recevable — le carburant se demande AVANT de rouler", async () => {
    const dans10Tage = new Date(Date.now() + 10 * 86400000);
    const a = await kraftstoffRepository.einreichen({ ...BASIS,
      betragVorschlag: 12, datum: dans10Tage.toISOString().slice(0, 10) });
    expect(a.status).toBe("eingereicht");
    const r = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 12, notiz: "Vorab", bearbeiter: CHEF });
    expect(r.auszahlung).toBe(12);
  });

  it("un ticket depose des SEMAINES apres reste recevable — la relance ne se referme pas sur lui", async () => {
    const a = await kraftstoffRepository.einreichen({ ...BASIS, betragVorschlag: 40 });
    const tx = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 40, notiz: "ok", bearbeiter: CHEF });
    const st = MEM[FUELREQ_KEY];
    const transaktion = st.transaktionen.find((t) => t.id === tx.transaktionId);
    const beleg = st.belege.find((b) => b.transaktionId === tx.transaktionId);
    const vue = { ...st.anfragen.find((x) => x.id === a.id), transaktion, beleg };
    // 40 jours plus tard : la relance est au dernier palier, la porte reste ouverte
    expect(belegFehltSeitTagen(vue, new Date(Date.parse(transaktion.gesendetAm) + 40 * 86400000))).toBe(40);
    await kraftstoffRepository.belegEinreichen({
      maId: MA_ID, transaktionId: tx.transaktionId, dateiId: "d", belegBetrag: 33.5 });
    expect((await kraftstoffRepository.uebersicht(MA_ID)).saldo).toBe(-6.5);
  });
});

// ------------------------------------------------------------
//  A15 · SES CLAUSES DU WORTLAUT, UNE PAR UNE
// ------------------------------------------------------------
describe("R15 · A15 — les clauses du Wortlaut, VERBATIM a la source", () => {
  it("(29) le Kraftstoff saisit les ADRESSES PRECISES des Baustellen", () => {
    expect(WORTLAUT).toMatch(/le kraftoss doit avoir aussi un endroit ou il entre les adresse rprecise de chaque baustelle et ca se übernehmen dans le tableau du plannung/);
    // ce que la clause exige du lieu : une adresse imprecise ne fait pas de demande
    expect(adresseGenau("Speyer")).toBe(false);
    expect(adresseGenau("Bahnhofstr. 5, 67346 Speyer")).toBe(true);
  });

  it("(76) STRASSE + ORT obligatoires, DEPART ET ARRIVEE — la clause est integralement dans le code", () => {
    expect(WORTLAUT).toMatch(/le prüfung de l adresse pour le carburant doit etre genau/);
    // les deux moities de la clause sont tenues par la MEME regle
    const nurStadt = "Mannheim, Deutschland";
    expect(schrittFehler(2, { startAdresse: nurStadt, zielAdresse: nurStadt })).toBeTruthy();
    expect(schrittFehler(2, { startAdresse: "Bahnhofstr. 5, 67346 Speyer", zielAdresse: nurStadt })).toBeTruthy();
    expect(schrittFehler(2, { startAdresse: nurStadt, zielAdresse: "Bahnhofstr. 5, 67346 Speyer" })).toBeTruthy();
    // et rien ne se glisse par null / undefined
    expect(() => schrittFehler(2, { startAdresse: null, zielAdresse: undefined })).not.toThrow();
    expect(schrittFehler(2, {})).toMatch(/Startadresse angeben/);
  });

  it("l. 10 — « un menu dedier au anfrage du carburant », « choisir le schicht particulier »", () => {
    expect(WORTLAUT).toMatch(/chez le mitarbeiter il doit avoir un menu dedier au anfrage du carburant\. pour cela il doit choisir le schicht particulier mettre son adresse de depard , ses umwegs avc Explications et tout ses endpunkt aller retour\./);
    // etape ① = le choix de la Schicht, et rien d autre ne l ouvre
    expect(schrittFehler(1, {})).toMatch(/Bitte Schicht wählen\./);
    expect(schrittFehler(1, { schichtId: "17.08-23.08.26_0_3_0" })).toBe(null);
    // la Besonderheit est la SEULE porte sans Schicht, et elle exige son motif
    expect(schrittFehler(1, { besonderheit: true })).toMatch(/Grund ist Pflicht/);
    expect(schrittFehler(1, { besonderheit: true, besonderheitGrund: "Material holen" })).toBe(null);
  });

  it("l. 10 — « chaque transaction de carburant … doit egalement avoir un Tankbeleg correspondant »", async () => {
    expect(WORTLAUT).toMatch(/Chaque transaction de carburant effectuer et accepter doit egalement avoir un Tankbeleg correspondant\./);
    const a = await kraftstoffRepository.einreichen({ ...BASIS, betragVorschlag: 9 });
    const tx = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 9, notiz: "ok", bearbeiter: CHEF });
    const st = MEM[FUELREQ_KEY];
    expect(st.transaktionen).toHaveLength(1);
    expect(st.belege.filter((b) => b.transaktionId === tx.transaktionId),
      "une transaction sans Tankbeleg correspondant").toHaveLength(1);
  });

  it("l. 10 — « si la somme du beleg … est inferieur au trajet .. cette somme est ajouter a son compte »", async () => {
    expect(WORTLAUT).toMatch(/si la somme du beleg qu il a envoyer est inferieur au trajet ..cette somme est ajouter a son compte et lui ai reclammer/);
    const a = await kraftstoffRepository.einreichen({ ...BASIS, betragVorschlag: 30 });
    const tx = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 30, notiz: "ok", bearbeiter: CHEF });
    await kraftstoffRepository.belegEinreichen({
      maId: MA_ID, transaktionId: tx.transaktionId, dateiId: "d", belegBetrag: 24.4 });
    expect((await kraftstoffRepository.uebersicht(MA_ID)).saldo).toBe(-5.6);
  });

  it("l. 10 — « Ce montant est überwacht par le geschäftfürung , le chef d equipe et le statistiquer »", async () => {
    expect(WORTLAUT).toMatch(/Ce montant est überwacht par le geschäftfürung , le chef d equipe et le statistiquer/);
    const { KRAFTSTOFF_FREIGABE_UEBERWACHUNG } = await import("../repository.js");
    expect(KRAFTSTOFF_FREIGABE_UEBERWACHUNG).toEqual(["chefin", "teamleiter", "statistiker"]);
  });
});

// ------------------------------------------------------------
//  A8 · LES SIX LANGUES — la part jouable en machine
// ------------------------------------------------------------
describe("R15 · A8 — le Stepper et ses refus dans les six langues", () => {
  const LANGUES = ["fr", "en", "tr", "pl", "ro"];
  const uebersetzt = (s) => LANGUES.filter((l) => ttFor(l, s) !== s);

  /** LES CINQ CLEFS DE LA REFONTE — et la DETTE, qui est vide.
   *  03.09 (18 h) : la dette a ete posee par la session, le banc mesure la
   *  regle d aujourd hui. Les dictionnaires (src/i18n.js, src/i18n.auto.js)
   *  restent HORS de la propriete de R15 : le banc mesure, il ne paie pas.
   *  03.09 (17 h 30) : chaine refondue en parties fixes traduisibles. Les trois
   *  refus de l entree 76 etaient des BLOCS d un seul morceau, « Straße + Ort »
   *  et l adresse d exemple compris. Ils sont maintenant assembles de parties
   *  FIXES courtes, chacune passee par `tt()`. La refonte a donc REMPLACE trois
   *  longues clefs par CINQ clefs courtes — les voici ; a 17 h 45 la session a
   *  pose leurs cinq traductions, et le banc les ASSERTE desormais.
   *  SCHULD reste comme GARDE, vide : une phrase NEUVE du Stepper, ou une
   *  langue qui retomberait, la remplit et fait rougir le banc le jour meme. */
  const NEUE_SCHLUESSEL = [
    "Startadresse muss genau sein", "Ziel-Adresse angeben",
    "Ziel-Adresse muss genau sein", "Straße + Ort", "z. B.",
  ];
  const SCHULD = [];

  /** TOUS les refus que `schrittFehler` peut rendre — releves de la source,
   *  pas d une liste recopiee : ce sont eux que l ecran passe a `tt()`.
   *  03.09 (17 h 30) : chaine refondue en parties fixes traduisibles. Les trois
   *  refus de l entree 76 portaient « Straße + Ort » et l adresse d EXEMPLE
   *  DANS la chaine — un bloc que le catalogue devait recopier cinq fois,
   *  exemple allemand compris. Les parties FIXES passent maintenant par `tt()`
   *  une par une et l exemple vit a cote (`ADRESS_BEISPIEL`) : ce sont donc les
   *  CLEFS de `tt()` qu on releve, plus des litteraux de `return`. */
  const LOGIK = lies("src", "modules", "kraftstoff", "logic.js");
  const SCHRITT_QUELLE = LOGIK.slice(LOGIK.indexOf("export function schrittFehler"),
    LOGIK.indexOf("export function ersteOffeneStufe"));
  const REFUS = [...new Set(
    [...SCHRITT_QUELLE.matchAll(/tt\("([^"]{4,})"\)/g)].map((m) => m[1])
  )].filter((s) => /[A-ZÄÖÜ]/.test(s) && !/^[a-z_]+$/.test(s));

  it("les refus du Stepper passent bien par la porte des langues (tt), aucun n est du texte mort", () => {
    const jsx = lies("src", "modules", "kraftstoff", "components", "KraftstoffAnfrage.jsx");
    expect(jsx, "le message d erreur du Stepper doit etre rendu par tt()").toMatch(/\{tt\(fehler\)\}/);
    expect(REFUS.length, "aucun refus releve dans logic.js").toBeGreaterThanOrEqual(4);
    // ① AUCUN refus du Stepper n est plus une chaine allemande NUE : chaque
    // `return` du magasin logique passe par `tt()` ou par une partie fixe.
    expect(SCHRITT_QUELLE, "un refus allemand nu est revenu dans schrittFehler")
      .not.toMatch(/return (\?|null :)?\s*"[^"]*[A-ZÄÖÜ]/);
    // ② l adresse d EXEMPLE est une DONNEE nommee, pas un morceau de phrase.
    expect(LOGIK).toMatch(/export const ADRESS_BEISPIEL = "Bahnhofstr\. 5, 67346 Speyer"/);
    expect(SCHRITT_QUELLE, "l exemple vit A COTE de la phrase traduite")
      .toContain("${ADRESS_BEISPIEL}");
    // ③ et l allemand sort AU CARACTERE comme avant la refonte : `tt()` rend
    // l allemand tel quel, donc aucun geste du Stepper ne change de mot.
    expect(schrittFehler(2, { startAdresse: "Mannheim, Deutschland" }))
      .toBe("Startadresse muss genau sein: Straße + Ort (z. B. Bahnhofstr. 5, 67346 Speyer)");
    expect(schrittFehler(2, { startAdresse: "Bahnhofstr. 5, 67346 Speyer" }))
      .toBe("Ziel-Adresse angeben (Straße + Ort)");
    expect(schrittFehler(2, { startAdresse: "Bahnhofstr. 5, 67346 Speyer",
      zielAdresse: "Mannheim, Deutschland" })).toBe("Ziel-Adresse muss genau sein: Straße + Ort");
  });

  it("les CINQ parties fixes de l entree 76 sont des clefs, et les plis de tt() les retrouvent", () => {
    // 03.09 (17 h 30) : chaine refondue en parties fixes traduisibles.
    // Les clefs neuves — courtes, reutilisables, sans donnee dedans. 03.09
    // (18 h) : leurs cinq traductions sont POSEES au catalogue (les
    // dictionnaires restent hors propriete R15 : le banc mesure, il ne paie
    // pas) ; le cas « AUCUNE dette restante » ci-dessous les asserte.
    for (const clef of ["Startadresse muss genau sein", "Ziel-Adresse angeben",
      "Ziel-Adresse muss genau sein", "Straße + Ort", "z. B."])
      expect(SCHRITT_QUELLE, `« ${clef} » doit etre une clef de tt()`)
        .toContain(`tt("${clef}")`);
    // Et le pli : la phrase ASSEMBLEE porte « : » et une parenthese finale —
    // les deux coupes que `tt()` sait faire. Une fois les clefs posees, la
    // phrase entiere se traduira SANS entree pour la phrase entiere.
    expect(schrittFehler(2, { startAdresse: "Mannheim, Deutschland" }))
      .toMatch(/^[^:]+: [^(]+ \(.+\)$/);
  });

  it("chaque refus du Stepper est traduit dans les CINQ langues — AUCUNE dette restante", () => {
    // 03.09 (18 h) : la dette a ete posee par la session, le banc mesure la
    // regle d aujourd hui. Les CINQ clefs neuves de la refonte sont ASSERTEES
    // traduites, une par une, langue par langue.
    for (const c of NEUE_SCHLUESSEL)
      for (const l of LANGUES) {
        const wort = ttFor(l, c);
        expect(String(wort || "").trim(), `« ${c} » / ${l} : entree vide`).not.toBe("");
        expect(wort, `« ${c} » / ${l} : l allemand recopie`).not.toBe(c);
      }
    const manquen = REFUS.filter((s) => uebersetzt(s).length < LANGUES.length);
    expect(manquen.sort(), "une phrase NEUVE du Stepper n a pas ses cinq traductions")
      .toEqual([...SCHULD].sort());
    // Le chiffre, en toutes lettres : ZERO clef en attente. `SCHULD` est la
    // garde vide — une phrase neuve la remplit et ce cas rougit le jour meme.
    expect(manquen, "la dette du Stepper n est plus vide").toHaveLength(0);
  });

  it("les refus traduits le sont dans les cinq langues, sans trou et sans allemand recopie", () => {
    for (const s of REFUS.filter((x) => !SCHULD.includes(x))) {
      expect(uebersetzt(s).sort(), `« ${s} » : traduction incomplete`).toEqual([...LANGUES].sort());
      // Une entree n est pas une traduction : elle doit porter du texte, et un
      // texte AUTRE que l allemand — sinon l ecran n a rien change.
      for (const l of LANGUES) {
        const wort = ttFor(l, s);
        expect(String(wort).trim(), `« ${s} » / ${l} : entree vide`).not.toBe("");
        expect(wort, `« ${s} » / ${l} : l allemand recopie`).not.toBe(s);
      }
    }
  });

  it("les motifs de refus du MAGASIN — ceux que le Mitarbeiter lit en toast — parlent ses langues", () => {
    // Les deux portes que le Mitarbeiter rencontre vraiment : la Schicht non
    // confirmee et la Schicht qui n a plus lieu.
    for (const s of ["Erst bestätigen, dann Kraftstoff anfragen"]) {
      expect(uebersetzt(s).sort(), `« ${s} » : le refus ne parle qu allemand`).toEqual([...LANGUES].sort());
    }
  });
});
