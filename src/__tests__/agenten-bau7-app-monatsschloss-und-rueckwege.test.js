// ============================================================
//  04.09.2026 — RONDE 7, CONSTRUCTEUR « app-jsx ». LE BANC DE CE QUI EST BÂTI.
//
//  Sept manques nommés par la ronde 6 et par les deux audits, tous situés dans
//  la propriété de ce territoire (`src/legacy/App.jsx`,
//  `src/components/OfflineLeiste.jsx`) :
//
//   ① S13/S20/S99 — `PlanEdit` ne consultait JAMAIS
//      `abschlussRepository.istGeschlossen`. On écrivait le statut, l'heure, le
//      nom d'un homme et on SUPPRIMAIT une Schicht d'un mois déjà payé. C'est
//      le plus gros manque d'argent du territoire.
//
//   ② S20 — `saveIst` (MaPlan) écrivait `state:ist` sur un mois clos EN
//      SILENCE : la correction n'atteignait jamais la paie, et le toast disait
//      « gespeichert ». Elle ouvre désormais une Klärung.
//
//   ③ ENTSCHEIDUNGEN-OHNE-RÜCKWEG §10 — le <select> de LN_STATI faisait sortir
//      un LN de `geprueft` sans motif, sans trace, sans rôle et sans verrou de
//      mois. La vraie porte existait à côté, avec ses quatre gardes.
//
//   ④ G8 ① — `sonstigeAntraegeRepository.schichtStorniert` : aucun appelant
//      d'écran. Les Tausch d'une Schicht annulée n'attendaient qu'une
//      convergence paresseuse.
//
//   ⑤ CHAT — `dupB` renumérote les Kasten (donc DÉPLACE des fils de chat et
//      des Bestätigungen) sans poser la moindre question, alors que son voisin
//      `delB` la pose depuis le 04.08.
//
//   ⑥ S86 — le bandeau `OfflineLeiste` ne comptait pas ce qui est garé au
//      compte d'un AUTRE, alors que `ausstehendeFremdeKonten` existe pour ça.
//
//   ⑦ S97 — aucune sortie pour une entrée RETENUE de la file. La porte
//      `ausstandVerwerfen` (corbeille + motif + trace) est arrivée de `lib` :
//      voici son bouton, et celui du retour.
//
//   ⑧ S83 — un droit d'écriture changeait sans que personne ne l'apprenne.
//
//  MÉTHODE, celle du banc de la ronde 6 : les PORTES sont JOUÉES sur le
//  magasin en mémoire (MEM/DEMO) — refus de rôle, refus de mois clos, ligne de
//  Verlauf relue, cloche relue ; le CÂBLAGE d'écran, qu'un fichier de 11 900
//  lignes ne laisse pas monter dans un test, est lu à la source ; et le
//  composant qui tient debout seul (`OfflineLeiste`) est RENDU.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { koerperAb, bisMarke } from "./_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { quelle } from "./_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();
const LEISTE = readFileSync(new URL("../components/OfflineLeiste.jsx", import.meta.url), "utf8");

// Les cloches sont interceptées : on veut les LIRE, pas les livrer.
const GESENDET = [];
vi.mock("../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; } } };
});

const S = await import("../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur, verlaufListe } = await import("../lib/verlauf.js");
const { abschlussRepository, ABSCHLUSS_KEY } = await import("../modules/abschluss/repository.js");
const { lnManagementRepository } = await import("../modules/ln/managementRepository.js");
const { LN_KEY } = await import("../modules/ln/repository.js");
const { lohnKlaerungRepository } = await import("../modules/lohn/klaerung.js");
const { sonstigeAntraegeRepository } = await import("../modules/antraege/repository.js");
const { antragOffen } = await import("../modules/antraege/logic.js");
const { AKTION_LABEL } = await import("../modules/verlauf/aktionen.js");
const { SCHREIB_BEREICHE, darfSchreiben } = await import("../lib/roles.js");
const OfflineLeiste = (await import("../components/OfflineLeiste.jsx")).default;

const MONAT_ZU = "2026-08";
const LN_SCHLUESSEL = "2026-W35_0_3";

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  GESENDET.length = 0;
  setVerlaufAkteur({ name: "Proprietaire", rolle: "Administrator" });
});

/** Ferme un mois SANS passer par `schliessen` : ce banc n'éprouve pas la
 *  clôture (elle a le sien), il éprouve ce que la clôture INTERDIT. */
async function monatSchliessen(monat) {
  await S.sSet(ABSCHLUSS_KEY, { [monat]: { monat, status: "geschlossen",
    von: "Proprietaire", ts: new Date().toISOString() } });
  expect(await abschlussRepository.istGeschlossen(monat)).toBe(true);
}

// ------------------------------------------------------------
//  ① LE MOIS CLOS ENTRE DANS LE PLAN (S13 / S20 / S99)
// ------------------------------------------------------------
describe("① PlanEdit — le mois clôturé refuse la cellule, le statut et la suppression", () => {
  it("la porte du verrou existe et NOMME le mois, avec la phrase de la maison", () => {
    expect(APP, "le refus du plan n'est pas branché").toMatch(
      /const monatSperrt=\(d\)=>\{[\s\S]{0,400}monthLabel\(monatVonTag\(d\)\)[\s\S]{0,200}Monat abgeschlossen: keine Änderung mehr möglich\./);
    // Il LIT le dépôt, il ne recopie pas la règle.
    expect(APP).toMatch(/stand\[m\]=!!\(await abschlussRepository\.istGeschlossen\(m\)\)/);
  });

  it("les SIX portes d'écriture du jour posent la question — cellule, statut, suppression, ligne neuve", () => {
    // 16.10.2026 · BUGS-947 · L01 — CE BANC EXIGEAIT `return;` NU, DONC IL
    // INTERDISAIT A LA GARDE DE RENDRE SON VERDICT. S012-1 / S125-5 ont fait
    // rendre a `setP` un booleen franc (`return false;` sur chacun de ses
    // refus, `return true;` au bout) parce que son appelant annoncait
    // « 3/3 uebernommen » pour des actions que `setP` venait de refuser.
    // Le FAIT garde — les six portes consultent `monatSperrt(d)` et SORTENT —
    // n'a pas bouge ; c'est la forme de la sortie qui a gagne une valeur.
    // On DERIVE donc : la garde est suivie d'un `return`, avec ou sans
    // verdict. Une porte qui se contenterait de tester sans sortir echoue
    // toujours, et c'est tout ce que ce cas protege.
    const sortie = "if\\(monatSperrt\\(d\\)\\)return[^;]*;";
    const tueren = [
      [new RegExp("const setP=\\(bi,pi,d,f,v\\)=>\\{\\s*(?://[^\\n]*\\n\\s*)*" + sortie), "setP (le nom sur un jour)"],
      [new RegExp("const delP=\\(bi,pi,d\\)=>\\{\\s*(?://[^\\n]*\\n\\s*)*" + sortie), "delP (vider la cellule)"],
      [new RegExp("const setDay=async\\(bi,d,f,v\\)=>\\{[\\s\\S]{0,700}?" + sortie), "setDay (statut + heure)"],
      [new RegExp("const delSchicht=\\(bi,d\\)=>\\{[\\s\\S]{0,700}?" + sortie), "delSchicht"],
      [new RegExp("const delSchichtAusfuehren=\\(bi,d\\)=>\\{[\\s\\S]{0,500}?" + sortie), "delSchichtAusfuehren (rappelé par la boîte)"],
      [new RegExp("const addForDay=\\(d\\)=>\\{" + sortie), "addForDay"],
    ];
    for (const [re, nom] of tueren)
      expect(re.test(APP), `${nom} n'a pas la garde du mois clos`).toBe(true);
  });

  it("`einplanen` refuse AVANT de pousser une ligne vide — un refus ne laisse rien derrière lui", () => {
    const bloc = APP.slice(APP.indexOf("const einplanen=(bi,d,n)=>"), APP.indexOf("const einplanen=(bi,d,n)=>") + 700);
    expect(bloc.indexOf("monatSperrt(d)"), "la garde manque").toBeGreaterThan(-1);
    expect(bloc.indexOf("monatSperrt(d)"), "la garde arrive après le push")
      .toBeLessThan(bloc.indexOf("leereZeile()"));
  });

  it("la question n'est posée qu'UNE fois par semaine affichée, et par mois touché (une KW chevauche deux mois)", () => {
    expect(APP).toMatch(/const monate=\[\.\.\.new Set\(\[0,1,2,3,4,5,6\]\.map\(d=>\{const dd=dayDate\(week\.monday,d\)/);
    expect(APP, "l'effet doit se rejouer quand la semaine change").toMatch(/\},\[week&&week\.tag(?:,monatRundeN)?\]\);\s*const monatVonTag=/);
  });

  it("on ne refuse JAMAIS sur une ignorance : sans réponse, le jour n'est pas verrouillé", () => {
    // `tagGesperrt` lit un état initialisé à {} : tant que la lecture n'est pas
    // revenue (ou si elle échoue), la valeur est `false`.
    expect(APP).toMatch(/const tagGesperrt=\(d\)=>\{const m=monatVonTag\(d\);return !!\(m&&monatZu\[m\]\);\}/);
    expect(APP).toMatch(/catch\(e\)\{console\.warn\("\[plan\] Abschluss-Stand",e\);stand\[m\]=false;\}/);
  });
});

// ------------------------------------------------------------
//  ② L'IST-ZEIT D'UN MOIS CLOS AIGUILLE VERS LA KLÄRUNG (S20)
// ------------------------------------------------------------
describe("② saveIst — la correction d'un mois payé est signalée au Lohn, elle ne modifie plus septembre en silence", () => {
  it("l'écran consulte le dépôt et aiguille vers la cloche `dispo:lohn` (M3 08.12 n°5 : la Klärung refuse un cas neuf dans un mois clos)", () => {
    // 22.10.2026 (ligne Istzeiten) : la fenêtre passe de 2200 à 3300 signes —
    // saveIst a grandi par S04 (la porte pure `istMeldung` décide, l'écran
    // applique) et par X18 (le jour de la Schicht voyage vers la porte, nuit
    // du changement d'heure), et `setIst` était sorti du mètre (offset 2262).
    // Rien d'autre ne change : chaque FAIT mesuré ci-dessous reste le même.
    const bloc = APP.slice(APP.indexOf("const saveIst=async(e,dd,von,bis)=>"),
      APP.indexOf("const saveIst=async(e,dd,von,bis)=>") + 3300);
    // LOT C 11.11 (P002-7) : la lecture est toujours faite et attendue, mais 800 ms au plus (hors ligne elle durait 7 s).
    expect(bloc).toMatch(/await Promise\.race\(\[abschlussRepository\.istGeschlossen\(mon\),new Promise\(r=>setTimeout\(\(\)=>r\(false\),800\)\)\]\)/);
    expect(bloc, "le motif doit être obligatoire").toMatch(/eingabe:\{label:tt\("Grund \(Pflicht\)"\),pflicht:true/);
    // M3 08.12 (audit Lohn n°5) : la porte de la Klärung refuse tout cas neuf dans un mois CLOS (L08) — l'aiguillage
    // passe par la cloche `dispo:lohn` seule, que le Mitarbeiter peut écrire (banc src/modules/lohn/__tests__/m3-lohn-audit-fix-1208).
    expect(bloc).toMatch(/await notificationsRepository\.sende\(\{an:"dispo:lohn",typ:"lohn_klaerung"/);
    expect(bloc).toMatch(/ziel:\{view:"lohnauto",tab:"monat",monat:mon\}/);
    expect(bloc).toMatch(/tagDeutsch\(tagIso\)/);
    expect(bloc).toMatch(/logEreignis\(\{domaene:"lohn",aktion:"ist_korrektur_nach_abschluss"/);
    // …et l'écriture ordinaire n'a lieu QUE si le mois est ouvert (return avant).
    // 16.10.2026 · BUGS-947 · L01 — CETTE MESURE CITAIT DEUX FORMES, ET LES
    // DEUX ONT DERIVE : la sortie du chemin ferme etait cherchee comme
    // `"return;\n    }"` (une indentation exacte !), et l'ecriture ordinaire
    // comme `setIst({...ist,[e.id]`. Or S013-4 et sa famille ont rendu cette
    // ecriture FONCTIONNELLE — `setIst(p=>({...(p||{}),[e.id]:…}))` — parce
    // qu'elle suit une question posee a l'homme et ecrasait ce qui arrivait
    // pendant. Le FAIT garde est intact : le chemin du mois clos sort AVANT
    // l'ecriture ordinaire. On le derive des deux reperes qui le portent
    // vraiment — l'ouverture du cas de Klaerung, et l'ecriture de l'Ist —
    // sans rien dire de leur orthographe.
    const iKlaerung = bloc.indexOf('an:"dispo:lohn",typ:"lohn_klaerung"');   // M3 08.12 n°5 : le repère du chemin fermé
    const iSortie = bloc.indexOf("return;", iKlaerung);
    const iSchreiben = bloc.search(/setIst\(/);
    expect(iKlaerung, "le mois clos n'ouvre plus de cas de Klärung").toBeGreaterThan(-1);
    expect(iSortie, "le chemin fermé ne sort plus").toBeGreaterThan(iKlaerung);
    expect(iSchreiben, "saveIst n'écrit plus l'Ist").toBeGreaterThan(-1);
    expect(iSortie, "le chemin fermé doit sortir avant setIst").toBeLessThan(iSchreiben);
    expect(bloc).toMatch(/import|an:"dispo:lohn"/);
  });

  it("la porte de la Klärung EXIGE le motif, écrit sa ligne de Verlauf et nomme le salarié", async () => {
    await expect(lohnKlaerungRepository.anlegen(
      { name: "Hasan", monat: MONAT_ZU, schicht: "s1", grund: "" }, "Hasan"))
      .rejects.toThrow(/Grund/);

    const f = await lohnKlaerungRepository.anlegen(
      { name: "Hasan", monat: MONAT_ZU, schicht: "s1",
        grund: "Ist-Zeit-Korrektur nach Monatsabschluss · 06:00–15:30 — Pause falsch erfasst" }, "Hasan");
    expect(f.status).toBe("Klärung erforderlich");
    expect(f.monat).toBe(MONAT_ZU);
    expect(f.von, "le cas est ouvert AU NOM du salarié").toBe("Hasan");

    const log = await verlaufListe();
    const z = log.find((e) => e.aktion === "lohnklaerung_angelegt");
    expect(z, "aucune ligne au journal").toBeTruthy();
    expect(z.domaene).toBe("lohn");
    expect(z.akteur).toBe("Hasan");
    expect(String(z.details && z.details.grund)).toMatch(/Pause falsch erfasst/);
  });
});

// ------------------------------------------------------------
//  ③ LE LN : SORTIR DE « GEPRÜFT » PASSE PAR LA PORTE QUI PARLE
// ------------------------------------------------------------
describe("③ LNView — le chemin muet du <select> est fermé", () => {
  const geprueft = { st: "geprueft", wer: "Sakra Ali", pruefer: "LN", pruefTs: "2026-08-31T10:00:00.000Z" };

  it("le <select> renvoie toute sortie de « geprüft » vers `akzeptanzZuruecknehmen`", () => {
    expect(APP).toMatch(/if\(r\.rec&&r\.rec\.st==="geprueft"&&st!=="geprueft"\)\{\s*\n?\s*akzeptanzZurueck\(r\)/);
    expect(APP).toMatch(/await lnManagementRepository\.akzeptanzZuruecknehmen\(\{key,rec:r\.rec,grund:a\.text/);
    // Motif obligatoire, rôle et surcharge de la maison voyagent avec le geste.
    expect(APP).toMatch(/akzeptanzZurueck=async\(r\)=>\{[\s\S]{0,900}eingabe:\{label:tt\("Grund \(Pflicht\)"\),pflicht:true/);
    expect(APP).toMatch(/akteur:lnAkteur\(\),rolle:drole,\s*\n?\s*schreibRechte:\(data&&data\.stammdaten&&data\.stammdaten\.schreibrechte\)\|\|null/);
  });

  // 04.09.2026, ronde ABC — L'ANCRE A ÉTÉ DÉPLACÉE, PAS DÉSARMÉE. Ce cas
  // demande que le <select> soit GARDÉ PAR LE RÔLE ; il l'ancrait sur la liste
  // gravée `["master","chefin","lnb"]`, la seule qui existait alors. Le domaine
  // `ln` est depuis entré dans `SCHREIB_BEREICHE` avec EXACTEMENT cette liste
  // en standard : l'écran lit maintenant la matrice (`lnDarf`), donc aussi la
  // surcharge que la Geschäftsführung peut cocher. La question posée ici ne
  // change pas — le select est-il gardé ? — et elle est posée deux fois : sur
  // le texte de l'écran, et sur la liste standard du domaine, qui doit rester
  // celle-là.
  it("le <select> lui-même reste réservé — master, chefin, lnb — et les autres profils ne le voient pas", () => {
    const zeile = APP.split("\n").find((l) => l.includes('className="inp cell ln-st"'));
    expect(zeile, "le select a disparu").toBeTruthy();
    const vor = APP.slice(APP.indexOf(zeile) - 160, APP.indexOf(zeile));
    expect(vor, "le select n'est plus gardé par le rôle").toMatch(/lnDarf&&/);
    expect(APP, "la garde ne lit plus la matrice des droits")
      .toMatch(/const lnDarf=darfSchreiben\("ln",drole,lnRechte\)/);
    expect(SCHREIB_BEREICHE.ln.standard).toEqual(["master", "chefin", "lnb"]);
    for (const r of ["material", "verwaltung", "statistiker", "lohn", ""])
      expect(darfSchreiben("ln", r, null), `${r} ne décide pas d'un LN`).toBe(false);
    for (const r of ["master", "chefin", "lnb"])
      expect(darfSchreiben("ln", r, null), `${r} décide d'un LN`).toBe(true);
  });

  it("la porte REFUSE un rôle sans droit, et le refus le NOMME", async () => {
    await S.sSet(LN_KEY, { [LN_SCHLUESSEL]: geprueft });
    await expect(lnManagementRepository.akzeptanzZuruecknehmen({
      key: LN_SCHLUESSEL, rec: geprueft, grund: "Falsche Baustelle", akteur: "Mo",
      rolle: "material", baustelle: "BS-NORD", wer: "Sakra Ali",
    })).rejects.toThrow(/dürfen diese Entscheidung zurücknehmen/);
    // Rien n'a bougé.
    expect((await S.sGet(LN_KEY, {}))[LN_SCHLUESSEL].st).toBe("geprueft");
  });

  it("la porte EXIGE le motif", async () => {
    await S.sSet(LN_KEY, { [LN_SCHLUESSEL]: geprueft });
    await expect(lnManagementRepository.akzeptanzZuruecknehmen({
      key: LN_SCHLUESSEL, rec: geprueft, grund: "   ", akteur: "Proprietaire", rolle: "master",
    })).rejects.toThrow(/Grund ist Pflicht/);
  });

  // 28.10.2026 · R3.5.1 L-B1 — ZUSICHERUNG ANGEPASST, Inhaber-Entscheid
  // 28.10 14:5xZ : Rücknahmen erlaubt, ohne Lohnwirkung (Wortlaut PR #20,
  // 6472256730, point 3 : « auch die Rücknahmen … sind im geschlossenen Monat
  // erlaubt, ohne Lohnwirkung … sichtbarer Vermerk „nach Abschluss“ +
  // Verlauf »). La porte ne refuse plus : elle passe et NOMME le mois clos.
  // Avant : `.rejects.toThrow(new RegExp(MONAT_ZU))` et le LN restait « geprueft ».
  it("la porte PASSE le mois clôturé — et nomme le mois (« nach Abschluss »)", async () => {
    await monatSchliessen(MONAT_ZU);
    await S.sSet(LN_KEY, { [LN_SCHLUESSEL]: geprueft });
    const r = await lnManagementRepository.akzeptanzZuruecknehmen({
      key: LN_SCHLUESSEL, rec: geprueft, grund: "Falsche Baustelle", akteur: "Proprietaire",
      rolle: "master", monat: MONAT_ZU,
    });
    expect(r.lohnMonatZu).toBe(MONAT_ZU);
    expect(r.nachAbschluss).toBe(true);
    expect((await S.sGet(LN_KEY, {}))[LN_SCHLUESSEL].st).toBe("hochgeladen");
  });

  it("acceptée, la reprise repose le LN « à prüfen », écrit sa ligne AVANT/APRÈS et sonne chez le déposant", async () => {
    await S.sSet(LN_KEY, { [LN_SCHLUESSEL]: geprueft });
    const res = await lnManagementRepository.akzeptanzZuruecknehmen({
      key: LN_SCHLUESSEL, rec: geprueft, grund: "Falsche Baustelle zugeordnet",
      akteur: "Proprietaire", rolle: "master", monat: "2026-09",
      baustelle: "BS-NORD", wer: "Sakra Ali", maId: "ma-7", sprache: "de",
    });
    expect(res.rec.st, "le LN redevient à examiner").toBe("hochgeladen");
    expect(res.rec.akzeptanzZurueck.warPruefer, "qui avait accepté ne s'efface pas").toBe("LN");

    const log = await verlaufListe();
    const z = log.find((e) => e.aktion === "ln_akzeptanz_zurueckgenommen");
    expect(z, "aucune ligne au journal").toBeTruthy();
    expect(z.vorher).toBe("akzeptiert");
    expect(z.nachher).toBe("eingereicht");
    expect(z.grund).toBe("Falsche Baustelle zugeordnet");
    expect(z.akteur).toBe("Proprietaire");

    const cloche = GESENDET.find((n) => n.typ === "ln_akzeptanz_zurueck");
    expect(cloche, "le déposant n'est pas prévenu").toBeTruthy();
    expect(cloche.an).toBe("ma:ma-7");
    expect(cloche.text).toMatch(/Falsche Baustelle zugeordnet/);

    // …et l'écran sait le NOMMER dans les six langues.
    expect(AKTION_LABEL.ln_akzeptanz_zurueckgenommen, "libellé manquant").toBeTruthy();
  });
});

// ------------------------------------------------------------
//  ④ LA CASCADE DU STORNO A ENFIN SON DÉCLENCHEUR (G8 ①)
// ------------------------------------------------------------
describe("④ setDay — un jour passé « Storniert » éteint les demandes ouvertes sur cette case", () => {
  const ref = { weekTag: "2026-W36", block: 0, tag: 2, label: "Mi" };

  it("l'appel est posé dans le bloc `wirdStorniert`, best-effort et jamais bloquant", () => {
    const i = APP.indexOf("if(wirdStorniert){");
    expect(i, "le bloc du storno a disparu").toBeGreaterThan(-1);
    const bloc = koerperAb(APP, i);
    expect(bloc).toMatch(/sonstigeAntraegeRepository\.schichtStorniert\(\{tag:week\.tag,\s*\n?\s*schichtRef:\{weekTag:week\.tag,block:bi,tag:d\}/);
    expect(bloc, "un effet de bord ne doit jamais manger la saisie")
      .toMatch(/\.catch\(err=>console\.warn\("\[plan\] Antrag-Kaskade",err\)\)/);
    // Le motif du storno voyage avec la cascade.
    expect(bloc).toMatch(/akteur:\(verlaufAkteur\(\)&&verlaufAkteur\(\)\.name\)\|\|drole\|\|null,grund\}/);
    // L'appel est bien un appel D'ÉCRAN : le nom du dépôt est importé ici.
    expect(APP).toMatch(/import \{ seedeDemoSonstigeAntraege, sonstigeAntraegeRepository \} from "\.\.\/modules\/antraege\/repository\.js"/);   // K3-MA-SCHRITT : direkter Pfad
  });

  it("la porte ferme la demande ENCORE OUVERTE, et elle seule", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: "ma-anna", name: "Anna Muster", typ: "tausch",
      zielMitarbeiterId: "ma-bodo", grund: "Arzttermin", schichtRef: ref });
    expect(antragOffen(a.status)).toBe(true);
    // …et une demande ailleurs, qui ne doit pas bouger.
    const b = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: "ma-cem", name: "Cem Yilmaz", typ: "tausch",
      zielMitarbeiterId: "ma-bodo", grund: "Umzug",
      schichtRef: { weekTag: "2026-W36", block: 1, tag: 4, label: "Fr" } });

    await sonstigeAntraegeRepository.schichtStorniert({
      tag: ref.weekTag, schichtRef: ref, akteur: "Proprietaire", grund: "Kunde abgesagt" });

    const liste = (await sonstigeAntraegeRepository.uebersicht()).antraege;
    expect(antragOffen(liste.find((x) => x.id === a.id).status),
      "la demande de la case annulée reste ouverte").toBe(false);
    expect(antragOffen(liste.find((x) => x.id === b.id).status),
      "la demande d'une AUTRE case a été emportée").toBe(true);
  });

  it("elle est IDEMPOTENTE : rejouée, elle ne réécrit rien", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: "ma-anna", name: "Anna Muster", typ: "tausch",
      zielMitarbeiterId: "ma-bodo", grund: "Arzttermin", schichtRef: ref });
    await sonstigeAntraegeRepository.schichtStorniert({ tag: ref.weekTag, schichtRef: ref, akteur: "W" });
    const zwischen = (await verlaufListe()).length;
    await sonstigeAntraegeRepository.schichtStorniert({ tag: ref.weekTag, schichtRef: ref, akteur: "W" });
    expect((await verlaufListe()).length, "le second passage a réécrit").toBe(zwischen);
    expect(antragOffen((await sonstigeAntraegeRepository.uebersicht())
      .antraege.find((x) => x.id === a.id).status)).toBe(false);
  });
});

// ------------------------------------------------------------
//  ⑤ DUPLIQUER UN KASTEN SE CONFIRME (CHAT · bloeckeVerschieben)
// ------------------------------------------------------------
describe("⑤ dupB — le geste qui renumérote les fils demande d'abord", () => {
  it("la question arrive AVANT toute écriture, et avant les deux `bloeckeVerschieben`", () => {
    const i = APP.indexOf("const dupB=async(bi)=>{");
    expect(i, "dupB n'est plus asynchrone — la question ne peut pas être posée").toBeGreaterThan(-1);
    const bloc = APP.slice(i, APP.indexOf("const delB=async(bi,{nurZeile=false}={})=>{"));
    const iFrage = bloc.indexOf("await frage({titel:tt(\"Baustellenkasten duplizieren?\")");
    expect(iFrage, "aucune confirmation").toBeGreaterThan(-1);
    expect(iFrage, "la confirmation arrive après l'écriture").toBeLessThan(bloc.indexOf("await duplikatAnlegen("));   // K4-DUPLIKAT 29.10.2026 : la première écriture de dupB est maintenant duplikatAnlegen (avant : mut(w=>{const cp=…))
    // Les APPELS, pas leurs mentions en commentaire (le piège de la maison :
    // un banc qui lit la source lit aussi ce qu'on écrit à côté).
    expect(iFrage).toBeLessThan(bloc.indexOf("chatRepository.bloeckeVerschieben(week.tag"));
    expect(iFrage).toBeLessThan(bloc.indexOf("bestaetigungRepository.bloeckeVerschieben(week.tag"));
    expect(bloc, "la lecture seule doit sortir en premier").toMatch(/const dupB=async\(bi\)=>\{[\s\S]{0,1400}if\(nurLesen\)return;/);
    // Le bouton ne laisse pas filer un rejet.
    expect(APP).toMatch(/onClick=\{\(\)=>\{dupB\(bi\)\.catch\(e=>console\.warn\("\[plan\] duplizieren",e\)\);\}\}/);
  });
});

// ------------------------------------------------------------
//  ⑥ LE BANDEAU DIT CE QUI EST GARÉ AU COMPTE D'UN AUTRE (S86)
// ------------------------------------------------------------
describe("⑥ OfflineLeiste — la file d'un autre compte devient visible", () => {
  it("il LIT la porte prévue pour ça, et il ne l'envoie jamais", () => {
    expect(LEISTE).toMatch(/ausstehendeFremdeKonten,/);
    expect(LEISTE).toMatch(/try \{ setFremd\(ausstehendeFremdeKonten\(\)\); \} catch/);
    // AUCUN bouton sur cette ligne : il n'y a pas de geste juste ici.
    const i = LEISTE.indexOf("{fremd.map((f) => (");
    expect(i).toBeGreaterThan(-1);
    const bloc = LEISTE.slice(i, LEISTE.indexOf("{online && wartend > 0 &&"));
    expect(bloc.includes("<button"), "on n'envoie jamais la file d'un autre").toBe(false);
    expect(bloc).toMatch(/className="off-fremd"/);
  });

  it("« rien à dire » inclut désormais ce cas — sinon le bandeau se tairait justement là", () => {
    expect(LEISTE).toMatch(/if \(online && !offen && !fremd\.length\) return null;/);
  });

  it("RENDU : hors mode équipe il ne dit rien du tout — un bandeau permanent n'est plus lu", () => {
    // `modus()` vaut « lokal » tant qu'aucun pont d'équipe n'est monté : le
    // composant doit rendre le vide, pas une coquille.
    expect(renderToStaticMarkup(createElement(OfflineLeiste))).toBe("");
  });
});

// ------------------------------------------------------------
//  ⑦ L'ENTRÉE RETENUE S'ABANDONNE — VERS UNE CORBEILLE (S97)
// ------------------------------------------------------------
describe("⑦ WarteschlangeFuss — la file a enfin une sortie honnête", () => {
  it("le bouton « Verwerfen » existe, avec motif obligatoire, et il consomme la porte de `lib`", () => {
    expect(APP).toMatch(/await ausstandVerwerfen\(key,a\.text,wer\(\)\)/);
    expect(APP).toMatch(/const verwerfen=async\(key\)=>\{[\s\S]{0,700}eingabe:\{label:tt\("Grund \(Pflicht\)"\),pflicht:true/);
    expect(APP).toMatch(/className="fuss-verwerfen"[\s\S]{0,220}✕ \{tt\("Verwerfen"\)\}/);
  });

  it("la corbeille est RENDUE, avec son retour — jamais un effacement sec", () => {
    expect(APP).toMatch(/await ausstandWiederherstellen\(key,wer\(\)\)/);
    expect(APP).toMatch(/↩ \{tt\("Wiederherstellen"\)\}/);
    expect(APP).toMatch(/setKorb\(verworfeneSchreibungen\(\)\)/);
  });

  it("le refus de la porte arrive TEL QUEL à l'écran — il n'est pas reformulé ici", () => {
    expect(APP).toMatch(/if\(!r\|\|!r\.ok\)\{sagen\(tt\(\(r&&r\.fehler\)\|\|"Nichts wurde verworfen"\),"err"\)/);
  });
});

// ------------------------------------------------------------
//  ⑧ UN DROIT QUI CHANGE SE DIT (S83)
// ------------------------------------------------------------
describe("⑧ Stammdaten — « Schreibrecht geändert » sonne chez master et chefin", () => {
  it("la cloche part aux DEUX, jamais au seul auteur, et son id est déterministe", () => {
    const i = APP.indexOf('aktion:"schreibrechte_geaendert"');
    expect(i).toBeGreaterThan(-1);
    const fin = APP.indexOf("});", APP.indexOf(".forEach(ziel=>{", i));
    const bloc = APP.slice(i, fin + 3);
    expect(bloc).toMatch(/\["master","chefin"\]\.forEach\(ziel=>\{/);
    expect(bloc).toMatch(/an:"dispo:"\+ziel,typ:"recht_geaendert"/);
    expect(bloc).toMatch(/id:`recht-geaendert:\$\{bereich\}:\$\{ziel\}`/);   // 26.10 : un id PAR destinataire — l'id commun ne laissait la cloche qu'à la Chefin
    // La ligne du journal reste la même : aucun code d'action neuf.
    expect(bloc).toMatch(/text:`\$\{feld\} — \$\{vorher\|\|tt\("\(keine\)"\)\} → \$\{nachher\|\|tt\("\(keine\)"\)\}/);
  });

  it("le journal ne dit toujours pas le rien : `vorher===nachher` sort avant tout", () => {
    const i = APP.indexOf("const rechteSpur=(bereich,vorher,nachher)=>{");
    const bloc = koerperAb(APP, i);
    expect(bloc).toMatch(/if\(vorher===nachher\)return;/);
    expect(bloc.indexOf("if(vorher===nachher)return;"))
      .toBeLessThan(bloc.indexOf("logEreignis("));
  });
});

// ------------------------------------------------------------
//  ⑨ LA MARQUE DE RECTIFICATION ATTEINT ENFIN CELUI QU'ELLE CONCERNE
// ------------------------------------------------------------
describe("⑨ MaPlan — 15.11 : ordre du propriétaire, la marque « corrigé » est RETIRÉE du plan", () => {
  // 15.11.2026 (propriétaire : « Retire ») : la marque lisait le Verlauf à l'ouverture du plan (lenteur mesurée en prod).
  it("la carte de jour du Mitarbeiter ne monte plus la marque", () => {
    const i = APP.indexOf("<SchichtBestaetigung e={e} status={bst}");
    expect(i, "la carte du MA a changé de forme").toBeGreaterThan(-1);
    const bloc = bisMarke(APP, i, "</");
    expect(bloc).not.toMatch(/<RichtigstellungMarke /);
  });

  it("aucun des trois montages (Dispo carte, Dispo jour, MA) ne reste", () => {
    const treffer = APP.match(/<RichtigstellungMarke /g) || [];
    expect(treffer.length).toBe(0);
  });
});
