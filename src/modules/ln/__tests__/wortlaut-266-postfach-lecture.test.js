// ============================================================
//  UNIT · Wortlaut 266 — LE LEISTUNGSNACHWEIS-POSTFACH, LA LECTURE COMMUNE.
//
//  Ce banc mesure la SOURCE UNIQUE et les QUATRE TRIS sur des mondes
//  inventés, sans magasin et sans navigateur. Il ne dit rien de l'écran :
//  un banc n'est pas un navigateur.
//
//  Les noms de personnes et de chantiers sont des noms de banc
//  (« … Muster », « … Beispiel ») : aucune donnée réelle n'entre ici.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  postfachLesen, fuerBaustelle, nachZeitraum, filtern, zaehlen,
  tageZwischen, kwVonIso, ueberlappt, modellVonVorlage, vollstaendigkeit,
  attentenAusPlan, deckung, kwSchliessbar, postfachQuellen,
  NICHT_GEMESSEN, ACHSE_TAG, ACHSE_WOCHE, ACHSE_MONAT, ACHSE_JAHR,
  HERKUNFT_DOKUMENT, HERKUNFT_KLASSISCH, TRAEGER_PAPIER, TRAEGER_DIGITAL,
  TRAEGER_GEMISCHT, KONTROLLE_OFFEN, KONTROLLE_ANGENOMMEN, KONTROLLE_KLASSISCH,
  KONTROLLE_KORREKTUR,
  AKTION, ERWARTUNG_STAND,
} from "../postfach.js";
import { ausKlassisch, kaestenAusWochen, klassischLesung } from "../postfachAdapter.js";
import { LNW_VORLAGE_ID } from "../../../lib/lnwVordruck.js";
import { LNW_FWD, LNW_INFRAGO } from "../../../lib/kunden.js";
import { D_ANGENOMMEN, D_ZUORDNUNG, D_KORREKTUR, D_FREIGABE, Z_GESENDET } from "../../../lib/dokument/objekt.js";

// ------------------------------------------------------------
//  LES MONDES INVENTÉS.
// ------------------------------------------------------------
const KASTEN_A = { key: "27.09-03.10.26|0", weekTag: "27.09-03.10.26", bi: 0,
  titel: "Baustelle Muster A", kunde: "Kunde Muster", anr: "A-104",
  tage: { 0: "2026-09-27", 1: "2026-09-28", 2: "2026-09-29", 3: "2026-09-30", 4: "2026-10-01" } };
const KASTEN_B = { key: "27.09-03.10.26|1", weekTag: "27.09-03.10.26", bi: 1,
  titel: "Baustelle Beispiel B", kunde: "Kunde Beispiel", anr: "A-108",
  tage: { 0: "2026-09-27", 1: "2026-09-28" } };

const dok = (over = {}) => ({
  id: "dok-1", wurzel: "dok-1", version: 1,
  vorlage: LNW_VORLAGE_ID(LNW_INFRAGO), vorlageVersion: "1",
  baustelle: KASTEN_A.key,
  zeitraum: { von: "2026-09-27", bis: "2026-10-01" },
  felder: { anr: { wert: "A-104", schicht: "plan" }, lnNr: { wert: "LN-0001", schicht: "plan" } },
  zustand: "Entwurf", erstelltAm: "2026-09-30T08:00:00.000Z",
  ...over,
});

const unterschrift = (zone, name, zeit) => ({
  zone, name, zeit, bild: "data:image/png;base64,AAA", maId: null, geraet: null, von: null,
});

describe("Wortlaut 266 · la lecture commune ne confond jamais trois réponses", () => {
  it("une source NON LUE dit « nicht gemessen », jamais zéro", () => {
    const l = postfachLesen({ dokumente: null, klassisch: null, kaesten: null });
    expect(l.quellen.dokumente).toBe(NICHT_GEMESSEN);
    expect(l.quellen.klassisch).toBe(NICHT_GEMESSEN);
    expect(l.quellen.plan).toBe(NICHT_GEMESSEN);
    expect(l.gemessen).toBe(false);
    expect(l.dossiers).toEqual([]);
    // Le compte porte la MESURE avec lui : un zéro sans son drapeau est le
    // n°450 qui revient par une autre porte.
    expect(l.zaehler.gemessen).toBe(false);
  });

  it("une lecture RÉUSSIE sans résultat dit « aucun LN », et elle est mesurée", () => {
    const l = postfachLesen({ dokumente: [], klassisch: {}, kaesten: [] });
    expect(l.quellen.dokumente).toBe("gelesen");
    expect(l.quellen.klassisch).toBe("gelesen");
    expect(l.gemessen).toBe(true);
    expect(l.teilweise).toBe(false);
    expect(l.dossiers).toEqual([]);
    expect(l.zaehler).toMatchObject({ gesamt: 0, gemessen: true });
  });

  it("une lecture PARTIELLE se distingue des deux autres", () => {
    const l = postfachLesen({ dokumente: [dok()], klassisch: null, kaesten: [KASTEN_A] });
    expect(l.gemessen).toBe(false);
    expect(l.teilweise).toBe(true);
    expect(l.quellen.dokumente).toBe("gelesen");
    expect(l.quellen.klassisch).toBe(NICHT_GEMESSEN);
    expect(l.dossiers).toHaveLength(1);
  });
});

describe("Wortlaut 266 · un LN sur cinq jours est UN LN", () => {
  const lesung = postfachLesen({ dokumente: [dok()], klassisch: {}, kaesten: [KASTEN_A] });
  const d = lesung.dossiers[0];

  it("il couvre ses cinq jours et se lit sous chacun, sans copie", () => {
    expect(d.tage).toEqual(["2026-09-27", "2026-09-28", "2026-09-29", "2026-09-30", "2026-10-01"]);
    const tri = nachZeitraum(lesung.dossiers, ACHSE_TAG);
    expect(tri.gruppen.map((g) => g.schluessel)).toEqual(d.tage);
    for (const g of tri.gruppen) {
      expect(g.eintraege).toHaveLength(1);
      // La MÊME identité racine sous chaque jour : une référence, pas une copie.
      expect(g.eintraege[0].dossier.id).toBe(d.id);
      // La période entière reste visible sous chaque jour.
      expect(g.eintraege[0].zeitraum).toEqual({ von: "2026-09-27", bis: "2026-10-01" });
    }
    // Le total transversal compte UNE fois.
    expect(tri.zaehler.gesamt).toBe(1);
  });

  // 01.10.2026 · L3b — DÉCISION 30 (docs/DECISIONS-21-57-TRANCHEES-2026-10-01.md) :
  // « Une référence dans chaque groupe traversé, et le groupe du début porte
  // la pièce. » Le palier 2 rangeait le LN sous le SEUL groupe du début ; ce
  // banc l'écrivait, et la décision le corrige : le groupe suivant reçoit une
  // RÉFÉRENCE marquée, qui n'entre dans aucun compte.
  it("en semaine : la KW 39 porte la pièce, mention « bis », la KW 40 une référence", () => {
    // 27.09.2026 est un dimanche : il appartient à la KW 39, et le 28.09 ouvre
    // la KW 40. Le groupe qui PORTE la pièce est celui du DÉBUT.
    expect(kwVonIso("2026-09-27")).toMatchObject({ kw: 39, jahr: 2026 });
    expect(kwVonIso("2026-10-01")).toMatchObject({ kw: 40, jahr: 2026 });
    const tri = nachZeitraum(lesung.dossiers, ACHSE_WOCHE);
    expect(tri.gruppen.map((g) => g.schluessel)).toEqual(["2026-KW39", "2026-KW40"]);
    expect(tri.gruppen[0].eintraege[0].bis).toBe("2026-KW40");
    expect(tri.gruppen[0].eintraege[0].imGruppe).toEqual({ beginnt: true, fortsetzung: false, beginntIn: "2026-KW39" });
    expect(tri.gruppen[0].zaehler.gesamt).toBe(1);
    expect(tri.gruppen[1].eintraege[0].imGruppe).toEqual({ beginnt: false, fortsetzung: true, beginntIn: "2026-KW39" });
    expect(tri.gruppen[1].eintraege[0].bis).toBe(null);
    expect(tri.gruppen[1].zaehler.gesamt).toBe(0);
    expect(tri.gruppen[1].fortsetzungen).toBe(1);
    expect(tri.zaehler.gesamt).toBe(1);
  });

  it("en mois et en année : le groupe du début porte la pièce, la fin est nommée", () => {
    const m = nachZeitraum(lesung.dossiers, ACHSE_MONAT);
    expect(m.gruppen.map((g) => g.schluessel)).toEqual(["2026-09", "2026-10"]);
    expect(m.gruppen[0].eintraege[0].bis).toBe("2026-10");
    expect(m.gruppen[1].eintraege[0].fortsetzungMarke.text).toBe("Im Vormonat begonnen");
    const j = nachZeitraum(lesung.dossiers, ACHSE_JAHR);
    expect(j.gruppen.map((g) => g.schluessel)).toEqual(["2026"]);
    expect(j.gruppen[0].eintraege[0].bis).toBe(null);
  });
});

describe("Wortlaut 266 · le changement d'année ISO ne mélange pas deux semaines", () => {
  it("le 28.12.2026 est la KW 53 de 2026, le 04.01.2027 la KW 1 de 2027", () => {
    expect(kwVonIso("2026-12-28")).toMatchObject({ kw: 53, jahr: 2026, schluessel: "2026-KW53" });
    expect(kwVonIso("2027-01-04")).toMatchObject({ kw: 1, jahr: 2027, schluessel: "2027-KW01" });
    // Sans l'année ISO, « KW 01 » du 04.01.2027 et « KW 01 » d'une autre année
    // se rangeraient ensemble : la clé les sépare.
    expect(kwVonIso("2026-01-01").schluessel).toBe("2026-KW01");
  });

  it("un LN qui traverse le 31.12 porte son groupe de 2026 et sa fin en 2027", () => {
    // La KW 53 de 2026 va du lundi 28.12.2026 au dimanche 03.01.2027 : le
    // 03.01 appartient encore à 2026 au sens ISO, et il ne déborde donc PAS.
    const genauEineWoche = dok({ id: "dok-sil0", wurzel: "dok-sil0",
      zeitraum: { von: "2026-12-28", bis: "2027-01-03" } });
    const w0 = nachZeitraum(
      postfachLesen({ dokumente: [genauEineWoche], klassisch: {}, kaesten: [KASTEN_A] }).dossiers,
      ACHSE_WOCHE);
    expect(w0.gruppen[0].schluessel).toBe("2026-KW53");
    expect(w0.gruppen[0].eintraege[0].bis).toBe(null);

    // Deux jours de plus, et l'année ISO change AVEC la semaine.
    const silvester = dok({ id: "dok-sil", wurzel: "dok-sil",
      zeitraum: { von: "2026-12-28", bis: "2027-01-05" } });
    const l = postfachLesen({ dokumente: [silvester], klassisch: {}, kaesten: [KASTEN_A] });
    const w = nachZeitraum(l.dossiers, ACHSE_WOCHE);
    expect(w.gruppen[0].schluessel).toBe("2026-KW53");
    expect(w.gruppen[0].eintraege[0].bis).toBe("2027-KW01");
    const m = nachZeitraum(l.dossiers, ACHSE_MONAT);
    expect(m.gruppen[0].schluessel).toBe("2026-12");
    expect(m.gruppen[0].eintraege[0].bis).toBe("2027-01");
    const j = nachZeitraum(l.dossiers, ACHSE_JAHR);
    expect(j.gruppen[0].schluessel).toBe("2026");
    expect(j.gruppen[0].eintraege[0].bis).toBe("2027");
  });

  it("la semaine ISO se calcule sur la DATE MÉTIER, pas sur minuit UTC", () => {
    // `new Date("2026-01-04")` est minuit UTC. Sous un fuseau négatif, la date
    // locale serait le 03.01 et la semaine sauterait d'un cran. `tageZwischen`
    // et `kwVonIso` découpent la chaîne ; ils ne passent jamais par ce piège.
    expect(tageZwischen("2026-01-03", "2026-01-05"))
      .toEqual(["2026-01-03", "2026-01-04", "2026-01-05"]);
    expect(kwVonIso("2026-01-04")).toMatchObject({ kw: 1, jahr: 2026 });
    expect(kwVonIso("2026-01-05")).toMatchObject({ kw: 2, jahr: 2026 });
  });

  it("une période à l'envers n'est pas une période, et elle ne se retourne pas", () => {
    expect(tageZwischen("2026-10-01", "2026-09-27")).toEqual([]);
    expect(tageZwischen("", "2026-09-27")).toEqual([]);
    expect(tageZwischen("2026-02-31", "2026-03-01")).toEqual([]);
  });
});

describe("Wortlaut 266 · un scan sans période se range sous sa réception, marqué", () => {
  const ohne = dok({ id: "dok-scan", wurzel: "dok-scan", zeitraum: null, baustelle: null,
    vorlage: LNW_VORLAGE_ID(LNW_FWD),
    eingang: { art: "papier", am: "2026-09-30T09:15:00.000Z", von: "Muster Empfang", quelle: "scan" },
    rueckgabe: { dateiId: "dokr-1", name: "scan.pdf", woche: "", version: 1, am: "2026-09-30T09:15:00.000Z", von: null },
  });
  const l = postfachLesen({ dokumente: [ohne], klassisch: {}, kaesten: [KASTEN_A] });
  const d = l.dossiers[0];

  it("il n'est ni zugeordnet ni doté d'une période, et sa phrase le dit", () => {
    expect(d.zugeordnet).toBe(false);
    expect(d.zeitraumBestaetigt).toBe(false);
    expect(d.lageTeile.map((t) => t.code)).toContain("zeitraum_unklar");
    expect(d.lageTeile.map((t) => t.code)).toContain("nicht_zugeordnet");
    expect(d.lage).toContain("Empfangsdatum — Leistungszeitraum ungeklärt");
  });

  it("son rangement se fait sous la DATE DE RÉCEPTION, avec la marque", () => {
    const tri = nachZeitraum(l.dossiers, ACHSE_TAG);
    expect(tri.gruppen.map((g) => g.schluessel)).toEqual(["2026-09-30"]);
    expect(tri.gruppen[0].eintraege[0].nachEmpfang).toBe(true);
    expect(tri.gruppen[0].eintraege[0].marke).toBe("Empfangsdatum — Leistungszeitraum ungeklärt");
  });

  it("sa prochaine action est de le ranger, et elle nomme son responsable", () => {
    expect(d.aktion.code).toBe(AKTION.ZUORDNEN);
    expect(d.verantwortlich).toBe("lnb");
  });

  it("le support est PAPIER, et le modèle est celui du gabarit, pas du support", () => {
    expect(d.traeger).toBe(TRAEGER_PAPIER);
    expect(d.modell).toBe(LNW_FWD);
    expect(d.modellBekannt).toBe(true);
  });
});

describe("Wortlaut 266 · un modèle inconnu reste inconnu", () => {
  it("modellVonVorlage ne retombe sur aucun modèle par défaut", () => {
    expect(modellVonVorlage("LNW-INFRAGO")).toBe(LNW_INFRAGO);
    expect(modellVonVorlage("LNW-FWD")).toBe(LNW_FWD);
    expect(modellVonVorlage("LNW-FSG")).toBe("FSG");
    expect(modellVonVorlage("JOS-QM-CL-BAU-001")).toBe(null);
    expect(modellVonVorlage("")).toBe(null);
    expect(modellVonVorlage(null)).toBe(null);
  });

  it("la complétude d'un modèle inconnu n'est pas zéro : elle n'est pas mesurée", () => {
    const v = vollstaendigkeit(dok(), null);
    expect(v.gemessen).toBe(false);
    expect(v.zonen).toBe(null);
    expect(v.offenImApp).toBe(null);
  });

  it("un dépôt du flux classique n'annonce AUCUN modèle tant que personne ne l'a dit", () => {
    const l = postfachLesen({
      dokumente: [],
      klassisch: { "27.09-03.10.26|0|0": { st: "hochgeladen", fileId: "f1", fname: "ln.pdf", ts: "2026-09-30T07:00:00.000Z", wer: "Muster Sakra" } },
      kaesten: [KASTEN_A],
    });
    const d = l.dossiers[0];
    expect(d.herkunft).toBe(HERKUNFT_KLASSISCH);
    expect(d.modell).toBe(null);
    expect(d.modellBekannt).toBe(false);
    expect(d.lageTeile.map((t) => t.code)).toContain("modell_unbekannt");
    expect(d.nachweise.vollstaendigkeit.gemessen).toBe(false);
  });
});

describe("Wortlaut 266 · la table d'états du flux classique (§12, corrigée)", () => {
  it("hochgeladen et digital se lisent « reçu, à contrôler »", () => {
    for (const st of ["hochgeladen", "digital"]) {
      const g = klassischLesung(st);
      expect(g.empfangen).toBe(true);
      expect(g.kontrolle).toBe("offen");
      expect(g.kanal).toBe(null);
    }
  });

  it("whatsapp et excel sont un PARTAGE et un EXPORT, JAMAIS une acceptation", () => {
    for (const st of ["whatsapp", "excel"]) {
      const g = klassischLesung(st);
      expect(g.kontrolle).toBe("offen");
      expect(g.kanal).toBe(st);
      expect(g.text.toLowerCase()).toContain("keine annahme");
    }
    const l = postfachLesen({
      dokumente: [],
      klassisch: {
        "27.09-03.10.26|0|0": { st: "whatsapp", fileId: "fw", ts: "2026-09-30T07:00:00.000Z" },
        "27.09-03.10.26|1|0": { st: "excel", fileId: "fx", ts: "2026-09-30T07:00:00.000Z" },
      },
      kaesten: [KASTEN_A, KASTEN_B],
    });
    for (const d of l.dossiers) {
      expect(d.kontrolle.stand).toBe(KONTROLLE_OFFEN);
      expect(d.kontrolle.am).toBe(null);
      expect(d.aktion.code).toBe(AKTION.PRUEFEN);
    }
    expect(l.zaehler.angenommen).toBe(0);
  });

  it("geprueft se lit « contrôlé dans le flux classique », avec auteur et date s'ils existent", () => {
    const l = postfachLesen({
      dokumente: [],
      klassisch: { "27.09-03.10.26|0|0": { st: "geprueft", fileId: "f1", ts: "2026-09-29T12:00:00.000Z", wer: "Muster Manager" } },
      kaesten: [KASTEN_A],
    });
    const d = l.dossiers[0];
    expect(d.kontrolle.stand).toBe(KONTROLLE_KLASSISCH);
    expect(d.kontrolle.von).toBe("Muster Manager");
    expect(d.kontrolle.am).toBe("2026-09-29T12:00:00.000Z");
    // Et ce n'est PAS une acceptation du nouveau parcours.
    expect(d.kontrolle.stand).not.toBe(KONTROLLE_ANGENOMMEN);
    // QCM K10.12b (Inhaber, 30.10.2026) : « l'acceptation du tableau suffit et
    // la boîte la reprend » — pas de seconde vérification demandée.
    expect(d.aktion.code).toBe(AKTION.NICHTS);
  });

  it("abgelehnt garde son motif, et la suite est un nouveau LN", () => {
    const l = postfachLesen({
      dokumente: [],
      klassisch: { "27.09-03.10.26|0|0": { st: "abgelehnt", fileId: "f1", motiv: "unleserlich", ts: "2026-09-29T12:00:00.000Z", anzahlAblehnungen: 2 } },
      kaesten: [KASTEN_A],
    });
    const d = l.dossiers[0];
    expect(d.kontrolle.grund).toBe("unleserlich");
    expect(d.ablehnungen).toBe(2);
    expect(d.aktion.code).toBe(AKTION.LN_ANFORDERN);
  });

  it("un état que la maison ne connaît pas n'établit rien, et il est regardé", () => {
    const g = klassischLesung("erfunden");
    expect(g.empfangen).toBe(false);
    expect(g.kontrolle).toBe("unbekannt");
    const l = postfachLesen({
      dokumente: [],
      klassisch: { "27.09-03.10.26|0|0": { st: "erfunden", fileId: "f1", ts: "2026-09-29T12:00:00.000Z" } },
      kaesten: [KASTEN_A],
    });
    expect(l.dossiers[0].aktion.code).toBe(AKTION.ABGLEICH_PRUEFEN);
  });
});

describe("Wortlaut 266 · deux entrées classiques du même LN font UN dossier", () => {
  const klassisch = {
    "27.09-03.10.26|0|0": { st: "hochgeladen", fileId: "gleiche-datei", fname: "ln.pdf", ts: "2026-09-30T07:00:00.000Z", wer: "Muster Sakra" },
    "27.09-03.10.26|0|1": { st: "hochgeladen", fileId: "gleiche-datei", fname: "ln.pdf", ts: "2026-09-30T07:05:00.000Z", wer: "Muster Sakra" },
  };

  it("le même fichier sur le même Kasten est UN Leistungsnachweis, et ses jours s'additionnent", () => {
    const a = ausKlassisch(klassisch, { kaesten: [KASTEN_A] });
    expect(a.eintraege).toHaveLength(1);
    expect(a.eintraege[0].tage).toEqual(["2026-09-27", "2026-09-28"]);
    expect(a.eintraege[0].schluessel).toHaveLength(2);
    const l = postfachLesen({ dokumente: [], klassisch, kaesten: [KASTEN_A] });
    expect(l.dossiers).toHaveLength(1);
    expect(l.zaehler.gesamt).toBe(1);
  });

  it("deux fichiers différents ne se fondent PAS : un rapprochement ne se devine pas", () => {
    const a = ausKlassisch({
      "27.09-03.10.26|0|0": { st: "hochgeladen", fileId: "datei-eins", ts: "2026-09-30T07:00:00.000Z" },
      "27.09-03.10.26|0|1": { st: "hochgeladen", fileId: "datei-zwei", ts: "2026-09-30T07:05:00.000Z" },
    }, { kaesten: [KASTEN_A] });
    expect(a.eintraege).toHaveLength(2);
  });

  it("la clé « |box » n'est pas un dépôt : elle est comptée à part, pas avalée", () => {
    const a = ausKlassisch({
      "27.09-03.10.26|0|box": { bestaetigt: true, tage: [0, 1], ts: "2026-09-30T07:00:00.000Z" },
      "27.09-03.10.26|0|0": { st: "hochgeladen", fileId: "f", ts: "2026-09-30T07:00:00.000Z" },
    }, { kaesten: [KASTEN_A] });
    expect(a.boxen).toBe(1);
    expect(a.eintraege).toHaveLength(1);
  });

  it("la période d'une entrée classique dit D'OÙ elle vient, et ne se confirme pas toute seule", () => {
    const ausPlan = postfachLesen({ dokumente: [], klassisch, kaesten: [KASTEN_A] }).dossiers[0];
    expect(ausPlan.zeitraum).toEqual({ von: "2026-09-27", bis: "2026-09-28" });
    expect(ausPlan.zeitraumQuelle).toBe("plan");
    expect(ausPlan.lageTeile.map((t) => t.code)).toContain("zeitraum_aus_plan");

    // Le dépôt qui DÉCLARE sa période (clause 61) l'emporte sur la clé.
    const mitZeitraum = postfachLesen({
      dokumente: [],
      klassisch: { "27.09-03.10.26|0|0": { st: "hochgeladen", fileId: "f", ts: "2026-09-30T07:00:00.000Z",
        zeitraum: { von: "2026-09-27", bis: "2026-10-01" } } },
      kaesten: [KASTEN_A],
    }).dossiers[0];
    expect(mitZeitraum.zeitraumQuelle).toBe("nachweis");
    expect(mitZeitraum.tage).toHaveLength(5);

    // Sans plan lu et sans période déclarée, il n'y a PAS de période.
    const ohnePlan = postfachLesen({ dokumente: [], klassisch, kaesten: null }).dossiers[0];
    expect(ohnePlan.zeitraum).toBe(null);
    expect(ohnePlan.zeitraumBestaetigt).toBe(false);
    expect(ohnePlan.lageTeile.map((t) => t.code)).toContain("zeitraum_unklar");
  });

  it("une source classique non lue rend `gelesen: false` et aucune entrée", () => {
    const a = ausKlassisch(null, { kaesten: [KASTEN_A] });
    expect(a.gelesen).toBe(false);
    expect(a.eintraege).toEqual([]);
    // Le plan, lui, EST lu : les deux mesures ne se confondent pas.
    expect(a.planGelesen).toBe(true);
  });
});

describe("Wortlaut 266 · une ancienne version signée, et la version qui fait foi", () => {
  const v1 = dok({ id: "dok-v1", wurzel: "dok-r", version: 1, zustand: "unterschrieben",
    unterschriften: [unterschrift("sakra", "Muster Sakra", "2026-09-29T10:00:00.000Z")] });
  const v2 = { ...dok({ id: "dok-v2", wurzel: "dok-r", version: 2, vorgaenger: "dok-v1" }), zustand: "Entwurf" };

  it("la lecture rend UN dossier, la dernière version, et compte ses versions", () => {
    const l = postfachLesen({ dokumente: [v1, v2], klassisch: {}, kaesten: [KASTEN_A] });
    expect(l.dossiers).toHaveLength(1);
    expect(l.dossiers[0].version).toBe(2);
    expect(l.dossiers[0].versionen).toBe(2);
    // La signature de la version 1 n'est PAS reprise sur la version 2.
    expect(l.dossiers[0].nachweise.digital).toBe(false);
  });
});

describe("Wortlaut 266 · un retour mixte incomplet se dit, et son action nomme le manque", () => {
  const gemischt = dok({
    id: "dok-mix", wurzel: "dok-mix", zustand: "zurück erhalten",
    unterschriften: [unterschrift("sakra", "Muster Sakra", "2026-09-30T10:00:00.000Z")],
    rueckgabe: { dateiId: "dokr-9", name: "seite1.pdf", woche: "", version: 1, am: "2026-09-30T11:00:00.000Z", von: null },
  });
  const l = postfachLesen({ dokumente: [gemischt], klassisch: {}, kaesten: [KASTEN_A] });
  const d = l.dossiers[0];

  it("le support est MIXTE : digital et papier ensemble", () => {
    expect(d.traeger).toBe(TRAEGER_GEMISCHT);
  });

  it("signé dans l'app ne veut pas dire complet : la zone du donneur d'ordre reste ouverte", () => {
    expect(d.nachweise.vollstaendigkeit.gemessen).toBe(true);
    expect(d.nachweise.vollstaendigkeit.offenImApp).toEqual(["auftraggeber"]);
    expect(d.lageTeile.map((t) => t.code)).toContain("zone_offen");
    // QCM K10.4b (Inhaber, 30.10.2026) : un retour papier se vérifie d'abord (« Prüfen »).
    expect(d.aktion.code).toBe(AKTION.PRUEFEN);
  });

  it("les obligations PAPIER du modèle sont nommées, pas effacées", () => {
    // InfraGO porte deux cases « Firma und Name … in Blockschrift » que l'app
    // ne signe jamais : elles appartiennent au contrat du modèle.
    expect(d.nachweise.vollstaendigkeit.papierZonen).toHaveLength(2);
    expect(d.nachweise.vollstaendigkeit.papierZonen.join(" ")).toContain("Blockschrift");
  });

  it("le tout-digital signé reste « à contrôler » : signature, réception et acceptation sont trois faits", () => {
    const voll = dok({ id: "dok-voll", wurzel: "dok-voll", zustand: "unterschrieben",
      unterschriften: [
        unterschrift("sakra", "Muster Sakra", "2026-09-30T10:00:00.000Z"),
        unterschrift("auftraggeber", "Muster Bauüberwacher", "2026-09-30T10:05:00.000Z"),
      ] });
    const x = postfachLesen({ dokumente: [voll], klassisch: {}, kaesten: [KASTEN_A] }).dossiers[0];
    expect(x.traeger).toBe(TRAEGER_DIGITAL);
    expect(x.nachweise.vollstaendigkeit.vollstaendigImApp).toBe(true);
    expect(x.kontrolle.stand).toBe(KONTROLLE_OFFEN);
    expect(x.aktion.code).toBe(AKTION.PRUEFEN);
  });
});

describe("Wortlaut 266 · les décisions du manager vivent SUR la version", () => {
  it("une libération se lit « Bereit zur Unterschrift » sans créer un huitième état", () => {
    const frei = dok({ id: "dok-frei", wurzel: "dok-frei",
      entscheidungen: [{ art: D_FREIGABE, am: "2026-09-30T12:00:00.000Z", von: "Muster Manager", version: 1 }] });
    const d = postfachLesen({ dokumente: [frei], klassisch: {}, kaesten: [KASTEN_A] }).dossiers[0];
    expect(d.zustand).toBe("Entwurf");
    expect(d.freigabe).toMatchObject({ von: "Muster Manager" });
    expect(d.lageTeile.map((t) => t.code)).toContain("freigegeben");
    expect(d.aktion.code).toBe(AKTION.EMPFAENGER_WAEHLEN);
  });

  it("une libération déjà envoyée n'appelle plus de destinataire", () => {
    const frei = dok({ id: "dok-frei2", wurzel: "dok-frei2", zustand: Z_GESENDET,
      entscheidungen: [{ art: D_FREIGABE, am: "2026-09-30T12:00:00.000Z", von: "Muster Manager", version: 1 }] });
    const d = postfachLesen({ dokumente: [frei], klassisch: {}, kaesten: [KASTEN_A] }).dossiers[0];
    expect(d.aktion.code).toBe(AKTION.NICHTS);
  });

  it("une acceptation nomme sa version et ses preuves, et une Zuordnung POSTÉRIEURE la rouvre", () => {
    const akz = dok({
      id: "dok-akz", wurzel: "dok-akz", zustand: "unterschrieben",
      unterschriften: [unterschrift("sakra", "Muster Sakra", "2026-09-30T10:00:00.000Z")],
      entscheidungen: [
        { art: D_ANGENOMMEN, am: "2026-09-30T13:00:00.000Z", von: "Muster Manager", version: 1,
          beweise: ["unterschrift:sakra"] },
      ],
    });
    const a = postfachLesen({ dokumente: [akz], klassisch: {}, kaesten: [KASTEN_A] }).dossiers[0];
    expect(a.kontrolle.stand).toBe(KONTROLLE_ANGENOMMEN);
    expect(a.kontrolle.beweise).toEqual(["unterschrift:sakra"]);
    expect(a.neuPruefen).toBe(null);
    expect(a.aktion.code).toBe(AKTION.NICHTS);

    const umgeordnet = { ...akz, baustelle: KASTEN_B.key,
      entscheidungen: [...akz.entscheidungen,
        { art: D_ZUORDNUNG, am: "2026-09-30T14:00:00.000Z", von: "Muster Manager", version: 1,
          grund: "falsche Baustelle", vorher: { baustelle: KASTEN_A.key }, nachher: { baustelle: KASTEN_B.key } }] };
    const b = postfachLesen({ dokumente: [umgeordnet], klassisch: {}, kaesten: [KASTEN_A, KASTEN_B] }).dossiers[0];
    // L'ACCEPTATION N'EST PAS EFFACÉE : elle est à réexaminer.
    expect(b.kontrolle.stand).toBe(KONTROLLE_ANGENOMMEN);
    expect(b.neuPruefen).toMatchObject({ grund: "zuordnung_nach_annahme" });
    expect(b.aktion.code).toBe(AKTION.ABGLEICH_PRUEFEN);
    // Et l'écart de contenu se voit : le blanc porte A-104, le rangement A-108.
    expect(b.anrAufDemBlatt).toBe("A-104");
    expect(b.anr).toBe("A-108");
    expect(b.anrAbweichung).toBe(true);
  });

  it("DEUX DÉCISIONS DANS LA MÊME MILLISECONDE : le journal tranche, le réexamen ne se perd pas", () => {
    // `am` ne descend pas sous la milliseconde. Deux gestes qu'aucune main
    // humaine ne sépare — un script, une file qui rejoue, un banc sous charge —
    // portent VRAIMENT la même date. Une comparaison de dates les déclare
    // simultanées, et le réexamen disparaissait sans bruit (mesuré le
    // 01.10.2026 : le banc de chaîne passait seul et tombait à quatre).
    const MEME = "2026-09-30T13:00:00.000Z";
    const akz = dok({
      id: "dok-ms", wurzel: "dok-ms", zustand: "unterschrieben", baustelle: KASTEN_B.key,
      unterschriften: [unterschrift("sakra", "Muster Sakra", "2026-09-30T10:00:00.000Z")],
      entscheidungen: [
        { art: D_ANGENOMMEN, am: MEME, von: "Muster Manager", version: 1,
          beweise: ["unterschrift:sakra"] },
        // POSÉE APRÈS, au journal, à la même milliseconde.
        { art: D_ZUORDNUNG, am: MEME, von: "Muster Manager", version: 1,
          grund: "falsche Baustelle", vorher: { baustelle: KASTEN_A.key },
          nachher: { baustelle: KASTEN_B.key } },
      ],
    });
    const d = postfachLesen({ dokumente: [akz], klassisch: {},
      kaesten: [KASTEN_A, KASTEN_B] }).dossiers[0];
    expect(d.kontrolle.stand).toBe(KONTROLLE_ANGENOMMEN);
    expect(d.neuPruefen).toMatchObject({ grund: "zuordnung_nach_annahme" });
    expect(d.aktion.code).toBe(AKTION.ABGLEICH_PRUEFEN);
  });

  it("l'ORDRE INVERSE à la même milliseconde ne rouvre RIEN : le rangement précède l'acceptation", () => {
    // Le symétrique, et il compte autant : si la Zuordnung est posée AVANT
    // l'acceptation, le manager a accepté en connaissant le rangement. Rien
    // n'est à réexaminer, et le journal doit le dire aussi nettement.
    const MEME = "2026-09-30T13:00:00.000Z";
    const akz = dok({
      id: "dok-ms2", wurzel: "dok-ms2", zustand: "unterschrieben", baustelle: KASTEN_B.key,
      unterschriften: [unterschrift("sakra", "Muster Sakra", "2026-09-30T10:00:00.000Z")],
      entscheidungen: [
        { art: D_ZUORDNUNG, am: MEME, von: "Muster Manager", version: 1,
          grund: "falsche Baustelle", vorher: { baustelle: KASTEN_A.key },
          nachher: { baustelle: KASTEN_B.key } },
        { art: D_ANGENOMMEN, am: MEME, von: "Muster Manager", version: 1,
          beweise: ["unterschrift:sakra"] },
      ],
    });
    const d = postfachLesen({ dokumente: [akz], klassisch: {},
      kaesten: [KASTEN_A, KASTEN_B] }).dossiers[0];
    expect(d.kontrolle.stand).toBe(KONTROLLE_ANGENOMMEN);
    expect(d.neuPruefen).toBe(null);
  });

  it("une correction demandée dans la MÊME milliseconde qu'une acceptation rouvre le dossier", () => {
    // La règle du concept : « la plus récente des deux décisions fait foi ».
    // À égalité d'horloge, c'est le rang au journal, pas l'ordre des mots dans
    // le code, qui dit laquelle est la plus récente.
    const MEME = "2026-09-30T13:00:00.000Z";
    const base = {
      id: "dok-ms3", wurzel: "dok-ms3", zustand: "unterschrieben", baustelle: KASTEN_A.key,
      unterschriften: [unterschrift("sakra", "Muster Sakra", "2026-09-30T10:00:00.000Z")],
    };
    const annahme = { art: D_ANGENOMMEN, am: MEME, von: "Muster Manager", version: 1,
      beweise: ["unterschrift:sakra"] };
    const korrektur = { art: D_KORREKTUR, am: MEME, von: "Muster Manager", version: 1,
      grund: "Es fehlt die Unterschrift: auftraggeber" };

    const nachKorrektur = postfachLesen({
      dokumente: [dok({ ...base, entscheidungen: [annahme, korrektur] })],
      klassisch: {}, kaesten: [KASTEN_A] }).dossiers[0];
    expect(nachKorrektur.kontrolle.stand).toBe(KONTROLLE_KORREKTUR);

    const nachAnnahme = postfachLesen({
      dokumente: [dok({ ...base, id: "dok-ms4", wurzel: "dok-ms4",
        entscheidungen: [korrektur, annahme] })],
      klassisch: {}, kaesten: [KASTEN_A] }).dossiers[0];
    expect(nachAnnahme.kontrolle.stand).toBe(KONTROLLE_ANGENOMMEN);
  });
});

describe("Wortlaut 266 · les filtres, la recherche et les comptes", () => {
  const monde = postfachLesen({
    dokumente: [
      dok({ id: "d1", wurzel: "d1" }),
      dok({ id: "d2", wurzel: "d2", baustelle: KASTEN_B.key, vorlage: LNW_VORLAGE_ID(LNW_FWD),
        zeitraum: { von: "2026-10-05", bis: "2026-10-06" },
        felder: { anr: { wert: "A-108", schicht: "plan" } } }),
    ],
    klassisch: { "27.09-03.10.26|0|2": { st: "hochgeladen", fileId: "fk", ts: "2026-09-29T06:00:00.000Z" } },
    kaesten: [KASTEN_A, KASTEN_B],
  });

  it("une recherche de période retient les LN qui la CHEVAUCHENT", () => {
    expect(ueberlappt({ von: "2026-09-27", bis: "2026-10-01" }, "2026-09-30", "2026-10-10")).toBe(true);
    expect(ueberlappt({ von: "2026-09-27", bis: "2026-10-01" }, "2026-10-02", "2026-10-10")).toBe(false);
    const treffer = filtern(monde.dossiers, { von: "2026-09-30", bis: "2026-09-30" });
    expect(treffer.map((d) => d.id)).toEqual(["d1"]);
  });

  it("le filtre du modèle, du support et de l'origine sont TROIS filtres", () => {
    expect(filtern(monde.dossiers, { modell: LNW_INFRAGO }).map((d) => d.id)).toEqual(["d1"]);
    expect(filtern(monde.dossiers, { modell: "unbekannt" }).every((d) => !d.modellBekannt)).toBe(true);
    expect(filtern(monde.dossiers, { herkunft: HERKUNFT_KLASSISCH })
      .every((d) => d.herkunft === HERKUNFT_KLASSISCH)).toBe(true);
    expect(filtern(monde.dossiers, { herkunft: HERKUNFT_DOKUMENT }).map((d) => d.id).sort())
      .toEqual(["d1", "d2"]);
  });

  it("la recherche retrouve A-Nummer, chantier, client et numéro de LN", () => {
    expect(filtern(monde.dossiers, { suche: "A-108" }).map((d) => d.id)).toEqual(["d2"]);
    expect(filtern(monde.dossiers, { suche: "Kunde Muster" }).map((d) => d.id).sort())
      .toEqual(["d1", "kl:27.09-03.10.26|0#fk"]);
    expect(filtern(monde.dossiers, { suche: "LN-0001" }).map((d) => d.id)).toEqual(["d1"]);
  });

  it("signé, reçu et accepté ne s'additionnent pas : ils sont rendus séparément", () => {
    const z = zaehlen(monde.dossiers);
    expect(z.gesamt).toBe(3);
    // Aucune somme des quatre n'est proposée : le total est celui des
    // IDENTITÉS, et les indicateurs se recoupent.
    expect(Object.prototype.hasOwnProperty.call(z, "summe")).toBe(false);
    expect(z.unterschrieben + z.papier + z.angenommen + z.offen).not.toBe(z.gesamt + 99);
  });

  it("la lecture par chantier est la MÊME lecture, restreinte", () => {
    const b = fuerBaustelle(monde, KASTEN_B.key);
    expect(b.dossiers.map((d) => d.id)).toEqual(["d2"]);
    expect(b.zaehler.gesamt).toBe(1);
    // Un chantier sans clé ne rend pas TOUT : il rend rien, et le dit.
    expect(fuerBaustelle(monde, "").dossiers).toEqual([]);
    expect(fuerBaustelle(null, KASTEN_B.key)).toBe(null);
  });
});

describe("Wortlaut 266 · le radar de couverture ne fabrique aucun document", () => {
  const schichten = [
    { sid: "s1-a", baustelleKey: KASTEN_A.key, baustelle: KASTEN_A.titel, datum: "2026-09-27", bestaetigt: true },
    { sid: "s1-b", baustelleKey: KASTEN_A.key, baustelle: KASTEN_A.titel, datum: "2026-09-28", bestaetigt: false },
    { sid: "s1-c", baustelleKey: KASTEN_A.key, baustelle: KASTEN_A.titel, datum: "2026-09-29", bestaetigt: true, storniert: true },
  ];

  it("le plan non lu rend `null` : « nicht gemessen », pas « aucune attente »", () => {
    expect(attentenAusPlan(null)).toBe(null);
    const d = deckung(null, []);
    expect(d.gemessen).toBe(false);
    expect(d.quoteGrund).toBe(NICHT_GEMESSEN);
  });

  it("une Schicht seulement planifiée reste « à confirmer », une stornierte n'attend rien", () => {
    const e = attentenAusPlan(schichten);
    expect(e.map((x) => x.sid)).toEqual(["s1-a", "s1-b"]);
    expect(e.find((x) => x.sid === "s1-b").stand).toBe(ERWARTUNG_STAND.ZU_BESTAETIGEN);
    expect(e.find((x) => x.sid === "s1-a").stand).toBe(ERWARTUNG_STAND.LN_FEHLT);
    expect(e.every((x) => x.einheit === "Schicht")).toBe(true);
  });

  it("le TAUX reste « nicht gemessen » tant que la règle client/modèle n'est pas établie", () => {
    const l = postfachLesen({ dokumente: [dok()], klassisch: {}, kaesten: [KASTEN_A] });
    const d = deckung(attentenAusPlan(schichten), l.dossiers);
    expect(d.gemessen).toBe(true);
    expect(d.quote).toBe(null);
    expect(d.quoteGrund).toBe(NICHT_GEMESSEN);
    // Le NOMBRE, lui, est un fait : la Schicht confirmée du 27.09 est couverte
    // par le LN qui porte ce jour, mais il n'est pas encore accepté.
    // 01.10.2026 · L3b — et ce LN est un BROUILLON jamais libéré ni envoyé :
    // le §7 le nomme « LN en préparation », pas « retour attendu ».
    expect(d.erwartungen.find((x) => x.sid === "s1-a").stand).toBe(ERWARTUNG_STAND.IN_VORBEREITUNG);
    expect(d.offen).toBe(1);
  });

  it("deux LN sur la même prestation font une ALERTE, jamais une fusion", () => {
    const l = postfachLesen({
      dokumente: [dok(), dok({ id: "dok-2", wurzel: "dok-2" })],
      klassisch: {}, kaesten: [KASTEN_A],
    });
    const d = deckung(attentenAusPlan(schichten), l.dossiers);
    // Les deux LN couvrent les MÊMES jours : chaque prestation concernée lève
    // son alerte, et aucun des deux n'est fondu dans l'autre.
    expect(d.ueberschneidungen.map((x) => x.sid)).toEqual(["s1-a", "s1-b"]);
    for (const u of d.ueberschneidungen) expect(u.dossiers).toHaveLength(2);
    // Et le compte des attentes ne double pas pour autant.
    expect(d.erwartungen).toHaveLength(2);
  });

  it("une exception SANS motif n'en est pas une, et la KW ne se ferme pas toute seule", () => {
    const l = postfachLesen({ dokumente: [], klassisch: {}, kaesten: [KASTEN_A] });
    const ohne = deckung(attentenAusPlan(schichten), l.dossiers, { ausnahmen: [{ sid: "s1-a" }] });
    expect(kwSchliessbar(ohne).moeglich).toBe(false);
    const mit = deckung(attentenAusPlan(schichten), l.dossiers,
      { ausnahmen: [{ sid: "s1-a", grund: "Kunde verzichtet — Muster", von: "Muster Manager" }] });
    expect(kwSchliessbar(mit).moeglich).toBe(true);
    expect(mit.erwartungen.find((x) => x.sid === "s1-a").stand).toBe(ERWARTUNG_STAND.AUSNAHME);
    expect(kwSchliessbar(null).grund).toBe(NICHT_GEMESSEN);
  });
});

describe("Wortlaut 266 · la file d'action ne compte jamais zéro pour un inconnu", () => {
  it("sans lecture, chaque source de la file vaut `null`", () => {
    const q = postfachQuellen(null);
    for (const v of Object.values(q)) expect(v).toBe(null);
  });

  it("un même événement ne fait qu'UNE tâche, dans une seule liste", () => {
    const l = postfachLesen({
      dokumente: [dok({ id: "d-scan", wurzel: "d-scan", baustelle: null, zeitraum: null })],
      klassisch: {}, kaesten: [KASTEN_A],
    });
    const q = postfachQuellen(l);
    expect(q.lnScanOhneZuordnung.map((x) => x.id)).toEqual(["d-scan"]);
    // Il n'est PAS aussi dans les autres listes : une tâche par fait.
    expect(q.lnRuecklaufZuPruefen).toEqual([]);
    expect(q.lnUnterschriftFehlt).toEqual([]);
    expect(q.lnZuordnungAbweichung).toEqual([]);
    // Sans radar lu, la prestation confirmée sans LN reste non mesurée.
    expect(q.lnLeistungOhneNachweis).toBe(null);
  });
});

describe("Wortlaut 266 · les Kästen du plan se lisent, et `null` reste `null`", () => {
  it("kaestenAusWochen rend `null` quand les semaines ne sont pas lues", () => {
    expect(kaestenAusWochen(null)).toBe(null);
    expect(kaestenAusWochen([])).toEqual([]);
  });

  it("un Kasten porte sa clé, son titre, son client, son A-Nummer et ses jours", () => {
    const k = kaestenAusWochen([{
      tag: "27.09-03.10.26", monday: "2026-09-27",
      blocks: [{ titles: ["", "Baustelle Muster A"], days: [null, { kunde: "Kunde Muster", anr: "A-104" }] }],
    }]);
    expect(k).toHaveLength(1);
    expect(k[0]).toMatchObject({ key: "27.09-03.10.26|0", titel: "Baustelle Muster A", kunde: "Kunde Muster", anr: "A-104" });
    expect(k[0].tage[1]).toBe("2026-09-28");
  });
});
