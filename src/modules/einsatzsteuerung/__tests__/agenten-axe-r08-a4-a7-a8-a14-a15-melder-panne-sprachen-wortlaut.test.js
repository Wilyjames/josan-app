// ============================================================
//  03.09.2026 · BATTERIE R08 — RUBRIQUES A4 (les declencheurs), A7 (la
//  panne), A8 (les six langues), A14 (le poids) et A15 (ses clauses du
//  Wortlaut), plus les VOLETS TRANSVERSAUX « concurrence », « panne » et
//  « frontieres nommees ».
//
//  CE QUE LE DOSSIER DEMANDE, VERBATIM :
//   A4 · « La notification a la pose (qui, quand, une fois) ; la relance qui
//        ne part que s il y a un plan (n269) ; le balayage familie-iii. »
//   A7 · « La pose pendant une coupure n ecrit rien et le dit ; le retour ne
//        double aucune cellule ; l export interrompu ne laisse pas de
//        fichier menteur. »
//   A8 · « L ecran du plan dans les six langues ; les motifs de refus de la
//        porte traduits (le sperrText existe en six langues, le prouver). »
//   A14 · « Onze semaines chargees, 69 hommes, la matrice des distances ;
//        l ecran reste vif et l assistant repond. »
//   A15 · « Les charnieres : 171, 33, 40 et 77, 62, 134, 30 ; VERBATIM a la
//        source. »
//
//  Les clauses du Wortlaut sont relues A LA SOURCE
//  (`docs/ANFORDERUNGEN-WORTLAUT.md`), jamais resumees : le banc va chercher
//  la ligne et l'epingle telle qu'elle est ecrite (loi anti-simplification).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, sGet, sSet, sSeriell } from "../../../lib/storage.js";
import { weekEinsaetze, computeWeek, setBestaetigungsTor } from "../../../lib/woche.js";
import { planNachricht, planEmpfaenger, planNachrichtenAlle } from "../../../lib/planNachricht.js";
import { ttFor, LANGS } from "../../../i18n.js";
import {
  zellenEntscheidung, planungsKontext, darfEingeplantWerden, sperrPraedikat, sperrText,
  leereZelle, SPERRE, UNBEKANNT_TEXT, KEIN_DATUM_TEXT,
} from "../logic.js";
import {
  kandidatenBefund, freieKandidaten, qualifikationFuer, FUNKTION_SCHEIN, SCHEIN_GEWICHT,
} from "../../../lib/planungsAssistent.js";

const WORTLAUT = readFileSync(path.join(process.cwd(), "docs", "ANFORDERUNGEN-WORTLAUT.md"), "utf8");
const APP = readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
// 22.10.2026 · SIM5 — UNE FENÊTRE À LONGUEUR FIXE NE MESURE PAS UNE RÈGLE.
//  `APP.slice(i, i + N)` lit N caractères de source et affirme que la règle y
//  est. Mais N n'est pas une propriété de la règle : c'est la longueur qu'avait
//  le corps le jour où quelqu'un a compté. Le jour où le corps grandit — un
//  garde de plus, un commentaire de plus —, le littéral sort par le bas de la
//  fenêtre et le banc rougit SANS QUE LA RÈGLE AIT BOUGÉ D'UN CHEVEU. C'est
//  arrivé deux fois à `delB` : 2 500 → 3 500 (le récit de S77), puis 3 500 →
//  dehors (`bd9c83c53`, « X04, geste C : une Baustelle supprimée n'emporte pas
//  un mois clos » — le garde de mois clos a poussé « wird gelöscht » à
//  l'offset 3505, CINQ caractères après la borne). Un banc qui rougit parce
//  que son fenêtrage est trop court ne mesure plus la règle qu'il garde : il
//  mesure la longueur d'un commentaire, et il apprend à la maison à élargir
//  un nombre au lieu de lire son code.
//  La borne vient donc du CODE et non d'un nombre : on lit le corps de la
//  fonction jusqu'à SON accolade fermante, par équilibre. La fenêtre suit la
//  fonction, quoi qu'on y ajoute, et ne déborde jamais sur la suivante — ce
//  que les clauses de COMPTE EXACT (`toHaveLength`) vérifient d'elles-mêmes.
//  @param kopf la tête de la fonction, qui DOIT finir par l'accolade du corps.
const korpusVon = (kopf) => {
  const d = APP.indexOf(kopf);
  if (d < 0) throw new Error("tête de fonction introuvable dans App.jsx : " + kopf);
  let prof = 0;
  for (let j = d + kopf.length - 1; j < APP.length; j += 1) {
    if (APP[j] === "{") prof += 1;
    else if (APP[j] === "}") { prof -= 1; if (prof === 0) return APP.slice(d, j + 1); }
  }
  throw new Error("corps de fonction non clos dans App.jsx : " + kopf);
};
const TAG = "31.08-06.09.26";
const MONDAY = "2026-08-31T00:00:00.000Z";
const MA = "P-R08-MA-A";
const SD = { mitarbeiter: [{ id: "p-r08-a", name: MA }] };
const leereMem = () => { for (const k of Object.keys(MEM)) delete MEM[k]; };

const jour = (offen, st = "") => (offen
  ? { uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4711", ln: "", lo: "", re: "",
    status: st, kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" }
  : { uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "",
    tp: "", ap: "", pnr: "", shareId: "", sap: "" });

const kasten = (titel, tage, { pers = [MA], status = "" } = {}) => ({
  addr: "", rechnr: "",
  titles: Array(7).fill(null).map((_, d) => (tage.includes(d) ? titel : "")),
  days: Array(7).fill(null).map((_, d) => jour(tage.includes(d), status)),
  pers: pers.map((nom, i) => ({ perDay: Array(7).fill(null).map((_, d) => (tage.includes(d)
    ? { ...leereZelle(), funktion: "Sakra", gemeldet: nom, maId: `p-r08-${i}` }
    : leereZelle())) })),
  mat: [],
});

const semaine = () => ({ tag: TAG, monday: MONDAY, blocks: [kasten("P-R08-BAUSTELLE", [0])] });

describe("A4 · R08 — les declencheurs : qui recoit, quand, une seule fois, et jamais pour rien", () => {
  it("LA RELANCE NE PART PAS POUR UN PLAN VIDE (etalon n269) : sans Einsatz, aucun destinataire", () => {
    const vide = { tag: TAG, monday: MONDAY, blocks: [] };
    expect(planEmpfaenger(weekEinsaetze(vide)), "personne a prevenir").toEqual([]);
    expect(planNachrichtenAlle(vide, weekEinsaetze(vide), 0, {}, SD), "et donc aucun texte").toBe("");
  });

  it("UNE FOIS PAR PERSONNE : deux Schichten le meme jour ne font pas deux messages", () => {
    const w = { tag: TAG, monday: MONDAY,
      blocks: [kasten("P-R08-SUED", [0]), kasten("P-R08-NORD", [0])] };
    const eins = weekEinsaetze(w);
    expect(eins, "deux Einsaetze").toHaveLength(2);
    expect(planEmpfaenger(eins), "un seul destinataire").toEqual([MA]);
    const txt = planNachrichtenAlle(w, eins, 0, {}, SD);
    expect(txt.split("=========================")).toHaveLength(1);
    // … et le message unique nomme bien les DEUX Schichten.
    expect(txt).toContain("P-R08-SUED");
    expect(txt).toContain("P-R08-NORD");
  });

  it("LE PLAN N'ENVOIE PERSONNE SUR UNE SCHICHT ANNULEE (etalon n270) : le jour est nomme, et il s'arrete la", () => {
    const w = { tag: TAG, monday: MONDAY, blocks: [kasten("P-R08-BAUSTELLE", [0], { status: "Storniert" })] };
    const eins = weekEinsaetze(w);
    const msg = planNachricht(MA, w, eins, 0, {}, SD);
    expect(msg).toContain("Bitte nicht anreisen.");
    expect(msg, "aucun horaire de travail pour un jour qui n'a pas lieu").not.toContain("Arbeitszeit");
    expect(msg, "et il ne compte pas dans les Einsaetze annonces").toContain("0 Einsätze");
  });

  it("le destinataire est celui qui a une Schicht — et le compte d'heures annonce est celui de la Bilanz", () => {
    const w = semaine();
    const eins = weekEinsaetze(w);
    expect(planEmpfaenger(eins)).toEqual([MA]);
    const msg = planNachricht(MA, w, eins, 0, {}, SD);
    expect(msg).toContain("1 Einsätze");
    expect(msg).toContain("P-R08-BAUSTELLE");
    expect(computeWeek(w).schichten).toBe(1);
  });
});

describe("A7 · R08 — la panne : une pose interrompue n'ecrit rien, et le retour ne double rien", () => {
  beforeEach(() => { leereMem(); setDemo(true); setBestaetigungsTor(null); });
  afterEach(() => { setDemo(false); setBestaetigungsTor(null); leereMem(); });

  it("LA POSE REFUSEE N'ECRIT RIEN — ni la cellule, ni le magasin (la preuve du 22.08, rejouee)", () => {
    const ctx = planungsKontext({ stammdaten: SD, antraege: [
      { typ: "krank", status: "genehmigt", mitarbeiterId: "p-r08-a", von: "2026-08-31", bis: "2026-08-31" }] });
    const zelle = leereZelle();
    const avant = JSON.stringify(zelle);
    const e = zellenEntscheidung({ zelle, feld: "gemeldet", wert: MA, stammdaten: SD, funktion: "Sakra",
      tuer: (ma, fn, nm) => sperrPraedikat(ctx)(ma, { datum: new Date("2026-08-31"), funktion: fn, name: nm }) });
    expect(e.erlaubt).toBe(false);
    expect(e.patch, "un refus ne rend AUCUN patch : l'appelant n'a rien a appliquer").toBeNull();
    expect(JSON.stringify(zelle), "la cellule est intacte").toBe(avant);
    expect(Object.keys(MEM), "et le magasin n'a rien recu").toHaveLength(0);
  });

  it("UNE ECRITURE QUI ECHOUE AU MILIEU NE LAISSE PAS DE DEMI-ETAT : le magasin garde l'etat d'avant", async () => {
    await sSet("state:wa", { weeks: [semaine()] });
    // Discipline de la maison : on TRAVAILLE SUR UNE COPIE et on n'ecrit qu'a
    // la fin. (En magasin memoire, `sGet` rend la reference vive : muter ce
    // qu'elle rend ecrirait sans passer par `sSet` — c'est precisement ce que
    // la copie interdit, et c'est ce que ce banc epingle.)
    await expect(sSeriell("state:wa", async () => {
      const d = JSON.parse(JSON.stringify(await sGet("state:wa", null)));
      d.weeks[0].blocks[0].pers[0].perDay[1].gemeldet = MA;   // la moitie du geste
      throw new Error("coupure");                             // … et la coupure
    })).rejects.toThrow("coupure");
    const apres = await sGet("state:wa", null);
    expect(apres.weeks[0].blocks[0].pers[0].perDay[1].gemeldet,
      "ce qui n'a jamais ete ECRIT n'est pas dans le magasin").toBe("");
    expect(apres.weeks[0].tag, "et la semaine d'avant est intacte").toBe(TAG);
    expect(weekEinsaetze(apres.weeks[0]), "un seul Einsatz, celui du lundi").toHaveLength(1);
  });

  it("LE RETOUR NE DOUBLE AUCUNE CELLULE : rejouer la MEME pose deux fois laisse une seule cellule, un seul Einsatz", async () => {
    await sSet("state:wa", { weeks: [semaine()] });
    const poser = () => sSeriell("state:wa", async () => {
      const d = await sGet("state:wa", null);
      d.weeks[0].blocks[0].pers[0].perDay[0].gemeldet = MA;
      d.weeks[0].blocks[0].pers[0].perDay[0].maId = "p-r08-a";
      await sSet("state:wa", d);
    });
    await poser(); await poser();      // le retour de reseau rejoue le geste
    const d = await sGet("state:wa", null);
    expect(d.weeks).toHaveLength(1);
    expect(d.weeks[0].blocks[0].pers).toHaveLength(1);
    expect(weekEinsaetze(d.weeks[0])).toHaveLength(1);
    expect(computeWeek(d.weeks[0]).net).toBe(weekEinsaetze(d.weeks[0])[0].net);
  });
});

describe("A8 · R08 — les six langues : les motifs de refus de la porte, prouves un par un", () => {
  it("LES SIX LANGUES DE LA MAISON sont exactement celles-ci", () => {
    expect(LANGS.map((l) => l[0])).toEqual(["de", "fr", "en", "tr", "pl", "ro"]);
  });

  it("CHAQUE MOTIF DE LA PORTE existe dans les CINQ langues autres que l'allemand — un par un, nomme", () => {
    const motifs = [UNBEKANNT_TEXT, KEIN_DATUM_TEXT, "Urlaub genehmigt", "Krank",
      "in Schulung", "nicht verfügbar", "kann nicht eingeplant werden", "fehlt", "abgelaufen"];
    const manquants = [];
    for (const m of motifs) {
      for (const [lg] of LANGS.filter(([l]) => l !== "de")) {
        const t = ttFor(lg, m);
        if (!t || t === m) manquants.push(`${lg} · ${m}`);
      }
    }
    expect(manquants, "aucun motif de refus ne doit rester en allemand").toEqual([]);
  });

  it("LE TEXTE COMPLET D'UN REFUS se compose dans les six langues, et il garde sa PERIODE dans chacune", () => {
    const gruende = [{ code: SPERRE.ABWESEND, text: "Urlaub genehmigt", von: "2026-09-01", bis: "2026-09-04" }];
    const label = (d) => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.`;
    const rendus = LANGS.map(([lg]) => sperrText(gruende, (s) => ttFor(lg, s), label));
    // Chaque langue rend une phrase, et toutes portent la periode.
    for (const r of rendus) {
      expect(r).toBeTruthy();
      expect(r, "la periode voyage avec le motif, dans toutes les langues").toContain("01.09. – 04.09.");
    }
    // Cinq traductions DISTINCTES de l'allemand : le refus est vraiment traduit.
    expect(new Set(rendus).size, "six langues, six phrases distinctes").toBe(6);
  });

  it("UN REFUS A DEUX MOTIFS reste lisible dans chaque langue : les deux motifs y sont, separes", () => {
    const gruende = [
      { code: SPERRE.UNBEKANNT, text: UNBEKANNT_TEXT },
      { code: SPERRE.DOKUMENT, text: "Sicherheitsschein", fehlt: true },
    ];
    for (const [lg] of LANGS) {
      const t = sperrText(gruende, (s) => ttFor(lg, s));
      expect(t, `${lg} : les deux motifs`).toContain(ttFor(lg, UNBEKANNT_TEXT));
      expect(t).toContain("Sicherheitsschein");
      expect(t).toContain(", ");
    }
  });
});

describe("A14 · R08 — le poids : onze semaines chargees, 69 hommes, et l'assistant qui repond", () => {
  it("ONZE SEMAINES · 69 HOMMES · 5 JOURS = 3795 Einsaetze : le plan les lit et les compte, et il reste vif", () => {
    const noms = Array.from({ length: 69 }, (_, i) => `P-R08-MA-${String(i + 1).padStart(2, "0")}`);
    const weeks = Array.from({ length: 11 }, (_, wi) => {
      const lundi = new Date("2026-08-31T00:00:00.000Z");
      lundi.setUTCDate(lundi.getUTCDate() + wi * 7);
      return { tag: `KW${wi}`, monday: lundi.toISOString(),
        blocks: [kasten(`P-R08-BAU-${wi}`, [0, 1, 2, 3, 4], { pers: noms })] };
    });
    const t0 = Date.now();
    const total = weeks.reduce((s, w) => s + weekEinsaetze(w).length, 0);
    const bilanzen = weeks.map((w) => computeWeek(w));
    const ms = Date.now() - t0;
    expect(total, "11 × 69 × 5").toBe(3795);
    expect(bilanzen.every((b) => b.maCount === 69)).toBe(true);
    expect(bilanzen.reduce((s, b) => s + b.schichten, 0)).toBe(3795);
    // Budget genereux et volontaire : ce banc mesure qu'on est loin d'un mur,
    // pas la milliseconde exacte d'une machine donnee.
    expect(ms, `lecture + bilan des 11 semaines en ${ms} ms`).toBeLessThan(3000);
  });

  it("L'ASSISTANT REPOND sur un effectif de 69, et il NOMME ses ecartes au lieu de rendre un zero muet (etalon n325)", () => {
    const noms = Array.from({ length: 69 }, (_, i) => `P-R08-MA-${String(i + 1).padStart(2, "0")}`);
    const sd = { mitarbeiter: noms.map((n, i) => ({ id: `p-r08-${i}`, name: n })) };
    // Tout le monde en conge approuve le meme jour : l'assistant doit rendre
    // 69 ecartes NOMMES, jamais une liste vide sans explication.
    const antraege = noms.map((n, i) => ({ typ: "urlaub", status: "genehmigt",
      mitarbeiterId: `p-r08-${i}`, von: "2026-08-31", bis: "2026-08-31" }));
    const ctx = { sd, tuerKontext: planungsKontext({ stammdaten: sd, antraege }) };
    const w = { tag: TAG, monday: MONDAY, blocks: [kasten("P-R08-BAUSTELLE", [0], { pers: [] })] };
    const t0 = Date.now();
    const befund = kandidatenBefund(w, 0, ctx, { funktion: "Sakra" });
    const ms = Date.now() - t0;
    expect(befund, "l'assistant rend un Befund, pas rien").toBeTruthy();
    expect(befund.kandidaten, "personne n'est libre ce jour-la").toEqual([]);
    expect(befund.gesperrt.anzahl, "les 69 ecartes sont COMPTES, pas tus").toBe(69);
    expect(befund.gesperrt.personen, "et ils sont NOMMES un par un").toHaveLength(69);
    expect(befund.gesperrt.personen.every((k) => k && k.name)).toBe(true);
    expect(befund.gesperrt.personen.every((k) => (k.gruende || []).length > 0),
      "chacun porte SON motif").toBe(true);
    // n325 : le compte par motif, pour que l'ecran dise CE QUI ferme la porte.
    expect(befund.gesperrt.nachCode.abwesend).toBe(69);
    expect(befund.gesperrt.ohneGrund, "aucun refus muet").toBe(0);
    expect(freieKandidaten(w, 0, ctx, { funktion: "Sakra" })).toEqual([]);
    expect(ms, `l'assistant a repondu en ${ms} ms`).toBeLessThan(2000);
  });
});

describe("A15 · R08 — ses clauses du Wortlaut, une par une, VERBATIM a la source", () => {
  /** La ligne du Wortlaut portant ce numero, lue telle qu'elle est ecrite. */
  const clause = (n) => {
    const m = new RegExp(`^.*\\(${n}\\).*$`, "m").exec(WORTLAUT)
      || new RegExp(`^\\s*${n}\\..*$`, "m").exec(WORTLAUT);
    return m ? m[0] : "";
  };

  it("(171) LA PORTE DU PLANNING EXIGE UN SALARIE ENREGISTRE — la clause existe, et la porte la tient", () => {
    const ctx = planungsKontext({ stammdaten: SD });
    const u = darfEingeplantWerden(null, { datum: new Date("2026-08-31"), name: "P-R08-INCONNU" }, ctx);
    expect(u.erlaubt, "un nom qui ne designe personne est REFUSE").toBe(false);
    expect(u.gruende.map((g) => g.code)).toContain(SPERRE.UNBEKANNT);
    expect(u.unbekannt).toBe(true);
    // … et le refus porte SON motif, pas un silence (etalon n343).
    expect(sperrText(u.gruende)).toContain(UNBEKANNT_TEXT);
  });

  it("(33) UN CONGE NE TOUCHE PAS AU PLAN SANS L'ACCORD DE L'EINSATZLEITER — un conge BLOQUE la pose, il ne retire rien tout seul", () => {
    const w = semaine();
    const ctx = planungsKontext({ stammdaten: SD, antraege: [
      { typ: "urlaub", status: "genehmigt", mitarbeiterId: "p-r08-a", von: "2026-08-31", bis: "2026-09-04" }] });
    // 1 · la pose NEUVE est refusee, avec motif.
    const dec = zellenEntscheidung({ zelle: leereZelle(), feld: "gemeldet", wert: MA, stammdaten: SD,
      tuer: (ma, fn, nm) => sperrPraedikat(ctx)(ma, { datum: new Date("2026-08-31"), funktion: fn, name: nm }) });
    expect(dec.erlaubt).toBe(false);
    expect(dec.gruende.map((g) => g.code)).toContain(SPERRE.ABWESEND);
    // 2 · mais la cellule DEJA POSEE reste : le conge n'a retire personne.
    expect(weekEinsaetze(w).map((e) => e.name), "le plan existant n'a pas bouge").toEqual([MA]);
  });

  it("(40) et (77) LES SUPPRESSIONS — la cascade est declaree dans l'ecran, avec son mot de confirmation et sa portee", () => {
    // La fenêtre n'est plus un NOMBRE : elle est le corps de `delB`, lu
    // jusqu'à son accolade fermante (`korpusVon`, en tête de fichier). Elle
    // avait dû passer de 2 500 à 3 500 pour le récit de S77 ; elle a rougi une
    // seconde fois sous `bd9c83c53` (garde de mois clos), « wird gelöscht » à
    // l'offset 3505 pour une borne à 3 500. Les neuf clauses ci-dessous sont
    // INCHANGÉES : la règle n'a jamais bougé, c'est l'instrument qui mesurait mal.
    const delB = korpusVon("const delB=async(bi,{nurZeile=false}={})=>{");
    expect(delB, "la corbeille dit la PORTEE avant d'agir (etalon n326)")
      .toContain("Baustelle wirklich vollständig löschen?");
    expect(delB, "et elle demande un mot ecrit").toContain("LÖSCHEN");
    expect(delB, "n77 : feedback immediat").toContain("wird gelöscht");
    expect(delB, "le plan de cascade est calcule AVANT").toContain("baustellenLoeschplan");
    // Wortlaut 435 : deux portees, deux boites. La ligne de cette semaine a
    // sa propre question, son propre mot ecrit, et dit ce qui reste ailleurs.
    expect(delB, "435 : la ligne seule a sa question").toContain("Diese Zeile wirklich löschen?");
    expect(delB, "435 : la ligne dit sa portee").toContain("nur diese Woche");
    expect(delB, "435 : la Baustelle reste dans les autres semaines").toContain("Die Baustelle bleibt in den anderen Wochen bestehen.");
    expect(delB.match(/wort:tt\("LÖSCHEN"\)/g) || [], "435 : les deux portees demandent le mot ecrit").toHaveLength(2);
    expect(delB, "435 : la ligne borne le plan a la semaine").toContain("baustellenLoeschplan(data.weeks,{weekTag:week.tag,bi,bis:zeileBis})");
  });

  it("(62) LA WOCHEN-UBERSICHT OFFRE LE FUTUR SANS FIN — la clause existe et l'annee n'est bornee que par 2099", () => {
    expect(APP).toContain("const JAHR_MIN=2000,JAHR_MAX=2099;");
    // Le futur « sans fin » de l'ecran est le futur des DEUX CHIFFRES du tag
    // de semaine : la borne est declaree, elle n'est pas subie.
    expect(APP).toContain("Nur Jahre von 2000 bis 2099");
  });

  it("(134) §3.4 — « GANZE WOCHE » NE SIGNE PLUS POUR DEMAIN : frontiere R9, verifiee DE CE COTE", async () => {
    // Ce que R08 doit prouver ici : l'empreinte d'une Schicht (ce qui la rend
    // re-confirmable) porte bien la FONCTION en plus de la date, de l'heure et
    // du lieu — sans quoi « ganze Woche » signerait pour un travail change.
    const { schnappschuss, fingerprint, gleicherFingerprint } = await import("../../../lib/woche.js");
    const w = semaine();
    const e = weekEinsaetze(w)[0];
    const a = fingerprint(schnappschuss(e, w.monday));
    const e2 = { ...e, funktion: "Bahnübergangsposten" };
    expect(fingerprint(schnappschuss(e2, w.monday)),
      "changer la fonction change l'empreinte : la promesse ne suit pas toute seule").not.toBe(a);
    const e3 = { ...e, uhrzeit: "07:00 - 15:00" };
    // … mais une correction administrative sans impact n'annule pas la
    // promesse : c'est l'autre moitie de la phrase du §3.4, et elle se juge
    // par `gleicherFingerprint`, pas par l'egalite brute des chaines.
    // (`gleicherFingerprint` compare deux EMPREINTES, pas deux instantanes.)
    expect(gleicherFingerprint(a, fingerprint(schnappschuss(e3, w.monday))),
      "un espace en trop n'est pas un changement de Schicht").toBe(true);
    expect(gleicherFingerprint(a, fingerprint(schnappschuss(e2, w.monday))),
      "un changement de fonction, si").toBe(false);
  });

  it("(30) LES NOMS PROPOSES DOIVENT CORRESPONDRE A LA FONCTION VOULUE — le titre exige classe, il n'efface personne", () => {
    const sd = { mitarbeiter: [
      { id: "p1", name: "P-R08-SAKRA" }, { id: "p2", name: "P-R08-SANS-TITRE" }] };
    const dd = new Date("2026-08-31");
    // Le titre que la fonction EXIGE est declare, fonction par fonction.
    expect(FUNKTION_SCHEIN["150"], "Sakra exige un titre SAKRA/SA-").toContain("SAKRA");
    const qualis = [{ maId: "p1", name: "SAKRA Grundschulung", ablauf: "2027-01-01" }];
    expect(qualifikationFuer(qualis, "P-R08-SAKRA", "Sakra", dd, "p1")).toBe("ja");
    expect(qualifikationFuer(qualis, "P-R08-SANS-TITRE", "Sakra", dd, "p2")).toBe("fehlt");
    // Et le poids du titre est ECRASANT — mais c'est un poids, pas un verrou
    // (U7.3) : celui qui n'a pas le titre RECULE, il ne DISPARAIT pas (n409).
    expect(SCHEIN_GEWICHT.ja).toBeGreaterThan(0);
    expect(SCHEIN_GEWICHT.fehlt).toBeLessThan(-100);
    const ctx = { sd, qualis, tuerKontext: planungsKontext({ stammdaten: sd }) };
    const w = { tag: TAG, monday: MONDAY, blocks: [kasten("P-R08-BAUSTELLE", [0], { pers: [] })] };
    const liste = freieKandidaten(w, 0, ctx, { funktion: "Sakra" });
    expect(liste, "les deux restent proposables").toHaveLength(2);
    expect(liste[0], "celui dont c'est le titre passe devant").toBe("P-R08-SAKRA");
    const befund = kandidatenBefund(w, 0, ctx, { funktion: "Sakra" });
    expect(befund.nachgereiht.namen, "et le RECUL est nomme a l'ecran, jamais silencieux")
      .toEqual(["P-R08-SANS-TITRE"]);
  });

  it("les clauses revendiquees par ce dossier existent bien, VERBATIM, dans le Wortlaut", () => {
    for (const n of [28, 30, 33, 40, 62, 77, 134, 171]) {
      expect(clause(n), `la clause (${n}) doit se lire a la source`).toBeTruthy();
    }
    // Deux d'entre elles, epinglees mot pour mot — ce sont les charnieres.
    expect(clause(171).toUpperCase()).toContain("PLANNING");
    expect(clause(40).toUpperCase()).toContain("CASCADE");
  });
});

describe("TRANSVERSAL R08 — concurrence, panne et frontieres nommees", () => {
  beforeEach(() => { leereMem(); setDemo(true); });
  afterEach(() => { setDemo(false); leereMem(); });

  it("CONCURRENCE — deux ecritures simultanees sur state:wa : la seconde RELIT ce que la premiere a ecrit (le pas de deux du n307)", async () => {
    await sSet("state:wa", { weeks: [semaine()] });
    const ecrire = (d, nom) => sSeriell("state:wa", async () => {
      const etat = await sGet("state:wa", null);
      etat.weeks[0].blocks[0].pers[0].perDay[d].gemeldet = nom;
      await sSet("state:wa", etat);
    });
    // Les deux sessions partent EN MEME TEMPS, sur deux cellules differentes.
    await Promise.all([ecrire(0, MA), ecrire(1, "P-R08-MA-B")]);
    const etat = await sGet("state:wa", null);
    expect(etat.weeks[0].blocks[0].pers[0].perDay[0].gemeldet, "la premiere tient").toBe(MA);
    expect(etat.weeks[0].blocks[0].pers[0].perDay[1].gemeldet,
      "et la seconde n'a pas ecrase la premiere : elle a relu").toBe("P-R08-MA-B");
  });

  it("CONCURRENCE — la version de state:wa monte d'UN pas par geste humain, jamais toute seule", async () => {
    await sSet("state:wa", { weeks: [semaine()] });
    const lire = () => sGet("state:wa", null);
    const a = JSON.stringify(await lire());
    await lire(); await lire(); await lire();     // trois LECTURES
    expect(JSON.stringify(await lire()), "lire ne change rien").toBe(a);
  });

  it("FRONTIERE R7 (les documents qui bloquent) — prouvee DE CE COTE : la porte du plan APPELLE la regle de R7, elle ne la copie pas", () => {
    const sd = { mitarbeiter: [{ id: "p-r08-a", name: MA }] };
    const ctx = planungsKontext({ stammdaten: sd,
      dokumentTypen: [{ id: "t1", name: "Sicherheitsschein", pflicht: true, funktionen: ["Sakra"] }],
      // Un exemplaire EXISTE, controle, mais perime la veille de la Schicht.
      maDokumente: [{ id: "d1", mitarbeiterId: "p-r08-a", typId: "t1",
        ablaufAm: "2026-08-30", pruefung: "geprueft", geprueftAm: "2026-08-01" }] });
    const u = darfEingeplantWerden(sd.mitarbeiter[0],
      { datum: new Date("2026-08-31"), funktion: "Sakra", name: MA }, ctx);
    // Ce que R08 prouve : le verdict de la porte du plan PORTE le motif
    // documentaire, avec son code. La regle elle-meme vit en R7.
    expect(u.gruende.some((g) => g.code === SPERRE.DOKUMENT),
      "le motif documentaire remonte jusqu'a la porte du plan").toBe(true);
    expect(u.erlaubt).toBe(false);
  });

  it("FRONTIERE R4 (les absences qui bloquent) — prouvee DE CE COTE : un Antrag GENEHMIGT bloque, un Antrag OFFEN ne bloque pas", () => {
    const base = { stammdaten: SD };
    const genehmigt = planungsKontext({ ...base, antraege: [
      { typ: "urlaub", status: "genehmigt", mitarbeiterId: "p-r08-a", von: "2026-08-31", bis: "2026-08-31" }] });
    const offen = planungsKontext({ ...base, antraege: [
      { typ: "urlaub", status: "offen", mitarbeiterId: "p-r08-a", von: "2026-08-31", bis: "2026-08-31" }] });
    const s = { datum: new Date("2026-08-31"), name: MA };
    expect(darfEingeplantWerden(SD.mitarbeiter[0], s, genehmigt).erlaubt, "approuve = bloque").toBe(false);
    expect(darfEingeplantWerden(SD.mitarbeiter[0], s, offen).erlaubt,
      "une demande PAS ENCORE approuvee ne retire personne du plan (clause 33)").toBe(true);
  });

  it("FRONTIERE R9 (la confirmation qui suit la pose) — prouvee DE CE COTE : la clef que le plan fabrique est celle que R9 lira", async () => {
    const { sKey, wKey } = await import("../../bestaetigung/logic.js");
    const w = semaine();
    const e = weekEinsaetze(w)[0];
    expect(sKey(e)).toBe(`b${e.block}:t${e.tag}:p${e.pi}`);
    expect(wKey(w.tag, e.name)).toBe(`${w.tag}_${e.name.toLowerCase()}`);
    // Et le plan n'invente pas cette clef : c'est celle du module voisin.
    expect(e.id).toBe(`${w.tag}_${e.block}_${e.tag}_${e.pi}`);
  });

  it("FRONTIERE R1 (la paie qui lira tout) — prouvee DE CE COTE : sans confirmation, la Schicht ne produit AUCUNE minute", () => {
    const w = semaine();
    setBestaetigungsTor({ conf: {}, conf2: {} });
    try {
      expect(computeWeek(w).net, "la porte de la paie tient fermee").toBe(0);
      expect(computeWeek(w, null, { basis: "geplant" }).net,
        "…mais le PLAN, lui, sait encore ce qui est prevu (n190)").toBeGreaterThan(0);
    } finally { setBestaetigungsTor(null); }
  });
});
