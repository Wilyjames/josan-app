// ============================================================
//  SIM5 · lot t9-unterkunft-el-prime — L'EINSATZLEITER COCHE, ET SON COCHER PRIME.
//
//  ORDRE DE WILFRID, 24.10.2026 (correction du concept du 22.10) :
//  « pour le module Unterkunft, tout doit d'abord passer par l'Einsatzleiter
//    et le Wochenplan. C'est l'Einsatzleiter qui indique EN COCHANT
//    "Unterkunft" qui a droit à l'Unterkunft ou pas — une simple case à
//    cocher, comme celle pour "auto". Son cocher PRIME sur la détection
//    automatique. Quand il coche, l'Unterkunft-Manager répertorie celui qui
//    doit avoir l'Unterkunft et le traite (console Unterkunft). La détection
//    automatique n'arrive sur le planning que si elle a été freigegeben par
//    l'Unterkunftmanager. »
//  Décisions approuvées : ① une case par (personne, chantier) ; ② décocher
//  quelqu'un de déjà logé = demande de confirmation + clôture du dossier +
//  manager notifié ; ③ le ROUGE n'apparaît que pour « coché mais pas logé » ;
//  vert/ambre toujours visibles.
//  Suite de l'ordre, même jour : UNE case, UN FAIT — la case se montre cochée
//  dès que le DROIT existe, que l'Einsatzleiter l'ait dit (la marque) ou que
//  l'Unterkunftmanager l'ait freigegeben (le dossier). Sans quoi l'écran
//  peignait le rouge avec la case DÉCOCHÉE, et l'œil lisait deux vérités pour
//  un seul homme. Le « ou » ne s'écrit donc qu'UNE fois : `elBerechtigt`.
//
//  CE QUE LA MESURE TROUVE SUR 09aa18e9f (l'arbre d'avant ce lot), et que ce
//  banc écrit en ROUGE avant la moindre correction :
//   ① PAS DE CASE : la cellule 🏠 du Kasten (App.jsx) n'offre aucune case à
//     cocher — rien ne permet à l'Einsatzleiter de DIRE qui a droit. Son seul
//     geste est le 🔍 du train 8, et ce geste n'existe QUE là où la machine a
//     déjà décidé (`bedarfKnopfZeigen` : `stufe === "fehlt"`).
//   ② LA DÉTECTION AUTOMATIQUE MONTE SEULE AU PLAN : `hausStufeVon` rend
//     `maHausStatus(...).stufe` tel quel, et la cellule le peint — aucune
//     Freigabe de l'Unterkunftmanager n'est demandée.
//   ③ LE ROUGE HORS « COCHÉ-PAS-LOGÉ » : `ukPlanAnzeige("fehlt", null)` rend
//     la puce `gefahr` sur une simple présomption d'adresse.
//   ④ DÉCOCHER N'EXISTE PAS : donc ni confirmation, ni clôture du dossier,
//     ni avis au manager pour un homme déjà logé qu'on retire.
//
//  CE BANC NE MONTE AUCUN ÉCRAN : le dépôt n'a ni jsdom ni testing-library.
//  Il lit App.jsx par regex (le motif de t7/t8) et passe par les VRAIES
//  portes sur le magasin mémoire (le motif de sim5-a15-…).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../lib/storage.js";
import { ukPlanAnzeige } from "../modules/unterkunft/planAnzeige.js";
import { sucheOffen, planFreigaben } from "../modules/unterkunft/planFreigabe.js";
import { unterkunftEntscheidungRepository } from "../modules/unterkunft/repository.js";
import { ttFor } from "../i18n.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

const SRC = path.resolve(process.cwd(), "src");
const lire = (rel) => fs.readFileSync(path.join(SRC, rel), "utf8");
const APP = lire("legacy/App.jsx");
const I18N_AUTO = lire("i18n.auto.js");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

const NEUE_WORTE = [
  "Unterkunft nötig — die Einsatzleitung entscheidet",
  "Unterkunft abwählen?",
  "Dieser Mitarbeiter ist bereits untergebracht — das Dossier wird geschlossen und der Unterkunft-Manager benachrichtigt.",
  "Abwählen und Dossier schließen",
  "Unterkunft-Berechtigung gesetzt ✓",
  "Unterkunft-Berechtigung entfernt",
];

/** La cellule 🏠 du Kasten, bornée comme en t7/t8. */
const ZELLE = (() => {
  const a = APP.indexOf("LA COLONNE UNTERKUNFT");
  const b = APP.indexOf("⚠ {uh2.unterkunft.baustelle}", a);
  return a > -1 && b > a ? APP.slice(a, b) : "";
})();

/** Les deux modules neufs, chargés À LA DEMANDE : tant qu'ils n'existent pas,
 *  la clause le DIT au lieu de faire tomber tout le fichier au chargement. */
const charger = async (rel) => { try { return await import(rel); } catch { return null; } };
const marke = () => charger("../modules/unterkunft/elMarke.js");
const prime = () => charger("../modules/unterkunft/elPrime.js");

const MONTAG = "2026-11-02";
const BAUSTELLE = "VT2609-B03";
const MANN = { maId: "m10", name: "Tobias Kern" };

/** Un Kasten : Tobias Kern sur VT2609-B03, lundi → vendredi. */
const kasten = () => ({
  titles: [0, 1, 2, 3, 4, 5, 6].map((d) => (d < 5 ? BAUSTELLE : "")),
  days: [0, 1, 2, 3, 4, 5, 6].map(() => ({ uhrzeit: "07:00-16:00" })),
  addr: "Hauptstraße 1, 67346 Speyer",
  pers: [{ perDay: [0, 1, 2, 3, 4, 5, 6].map((d) => (d < 5 ? { gemeldet: MANN.name, maId: MANN.maId } : {})) }],
});

/** Le dossier A15 que la case pose, construit par les fonctions du train 8 —
 *  ce lot ne refait AUCUN producteur, il réutilise `planBedarf.js`. */
const dossierVomPlan = async (tag = "2026-11-04") => {
  const pb = await charger("../modules/unterkunft/planBedarf.js");
  return pb.bedarfDossierVomPlan({ ...MANN, baustelle: BAUSTELLE, tag, akteur: "Einsatzleitung",
    ...pb.bedarfTageImKasten({ block: kasten(), monday: MONTAG, name: MANN.name, baustelle: BAUSTELLE }) });
};

/** Une marque telle que le dépôt l'écrit, et un dossier vivant tel que la
 *  porte le rend — pour juger `elBerechtigt` sans magasin. */
const MARKE = { baustelle: BAUSTELLE, mitarbeiterId: MANN.maId, mitarbeiterName: MANN.name };
const DOSSIER = { id: "e1", wahl: "unterkunft", schritt: "bedarf_bestaetigt", baustelle: BAUSTELLE,
  mitarbeiterId: MANN.maId, mitarbeiterName: MANN.name, von: "2026-11-02", bis: "2026-11-06" };

describe("SIM5 · t9 — l'Einsatzleiter coche l'Unterkunft, et son cocher prime (Wilfrid, 24.10)", () => {
  it("① la case de l'Einsatzleiter existe : un magasin, une règle, et la case DANS le Kasten", async () => {
    const em = await marke();
    expect(em, "src/modules/unterkunft/elMarke.js manque : aucun magasin pour la case de l'Einsatzleiter — il n'a AUCUN geste pour dire qui a droit à l'Unterkunft")
      .not.toBe(null);
    const ep = await prime();
    expect(ep, "src/modules/unterkunft/elPrime.js manque : la règle « le cocher PRIME sur la détection automatique » n'existe nulle part")
      .not.toBe(null);
    for (const f of ["elMarkeGesetzt", "elMarkeFinden"]) expect(typeof em[f], f).toBe("function");
    expect(typeof em.unterkunftElMarkeRepository, "le dépôt de la case").toBe("object");
    expect(typeof em.unterkunftElMarkeRepository.setzen).toBe("function");
    expect(typeof em.UK_EL_MARKE_QK === "object" && Array.isArray(em.UK_EL_MARKE_QK), "la clef de lecture").toBe(true);
    for (const f of ["ukPlanStufe", "bedarfFreigegeben", "elBerechtigt", "elMarkeSchalten"])
      expect(typeof ep[f], f).toBe("function");

    // LA CASE EST DANS LA CELLULE 🏠 DU KASTEN, et elle se tait en lecture seule.
    expect(ZELLE, "cellule 🏠 introuvable").not.toBe("");
    expect(ZELLE, "la cellule 🏠 n'a AUCUNE case à cocher (défaut ① — « une simple case à cocher, comme celle pour auto »)")
      .toMatch(/type="checkbox"/);
    expect(ZELLE, "la case ne lit pas le droit").toMatch(/elBerechtigt\(/);
    expect(ZELLE, "la case n'écrit rien").toMatch(/elMarkeSchalten\(/);
    expect(ZELLE, "la case reste active en lecture seule").toMatch(/disabled=\{nurLesen\}/);
    expect(APP, "l'import du magasin manque").toMatch(/from "\.\.\/modules\/unterkunft\/elMarke\.js"/);
    expect(APP, "l'import de la règle manque").toMatch(/from "\.\.\/modules\/unterkunft\/elPrime\.js"/);
    // UNE CASE PAR (PERSONNE, CHANTIER) — décision ① : le droit porte le
    // chantier du jour (`title`), jamais le jour. Et UNE case, UN FAIT : la
    // case lit LA MÊME réponse que le rouge, sur les DEUX sources.
    expect(ZELLE).toMatch(/checked=\{elBerechtigt\(\{marken:elMarken,dossiers:ukDossiers,maRef:\{maId:[A-Za-z0-9_]+,name:nmw\},baustelle:title\}\)\}/);
    // L'ANCRE D'ACTION, ET ELLE DOIT RESTER. La fiche de faits de la chaîne
    // (scripts/v10/lauf4/kontrollen.mjs, porte unterkunftElMarkeRepository
    // .setzen) la cite comme une ancre RELEVÉE DANS LE CODE — pas un
    // `ankerVorschlag`. Si elle disparaît, le geste de campagne redevient
    // injouable et `ankerNichtImCode` le compte sans que rien ne rougisse ici.
    expect(ZELLE, "la case n'a pas d'ancre d'action").toMatch(/data-anker="wochenplan\.unterkunft-berechtigt"/);
    // ET LA RANGÉE SE NOMME : la case se répète par (homme, jour) dans le
    // Kasten, donc le littéral seul n'est pas unique — la leçon d'ANC1 sur
    // todoPruefungAufheben, où un bouton visé par son texte frappait la
    // mauvaise ligne dès que deux lignes se ressemblaient.
    for (const k of ["data-tag", "data-kasten", "data-zeile", "data-ma", "data-baustelle"])
      expect(ZELLE, "clef de rangée « " + k + " » absente de la case").toContain(k + "={");
  });

  it("② le cocher PRIME : la détection automatique n'atteint le plan que freigegeben", async () => {
    const ep = await prime();
    expect(ep, "elPrime.js manque").not.toBe(null);
    const { ukPlanStufe, elBerechtigt } = ep;

    // LA DÉTECTION SEULE NE MONTE PLUS. « Wohnt weit, pas de lit » est une
    // présomption de la machine : sans droit accordé, le planning n'en dit RIEN.
    expect(ukPlanStufe({ stufe: "fehlt", uh: null, berechtigt: false }),
      "défaut ② : la détection automatique arrive au planning sans Freigabe de l'Unterkunftmanager").toBe(null);
    // LE DROIT ACCORDÉ : le fait monte au plan. Et il PRIME, même sur un
    // « nicht_notwendig » rendu par la machine.
    expect(ukPlanStufe({ stufe: "fehlt", uh: null, berechtigt: true })).toBe("fehlt");
    expect(ukPlanStufe({ stufe: "nicht_notwendig", uh: null, berechtigt: true }),
      "le cocher PRIME sur la détection automatique").toBe("fehlt");
    expect(ukPlanStufe({ stufe: null, uh: null, berechtigt: true })).toBe("fehlt");
    // « pruefung » n'est PAS une détection de besoin, c'est une adresse
    // manquante : l'ambre reste visible, sinon « 0 Fall » se lirait « tout le
    // monde est logé » (le défaut G2 de la bannière).
    expect(ukPlanStufe({ stufe: "pruefung", uh: null, berechtigt: false })).toBe("pruefung");
    expect(ukPlanStufe({ stufe: "nicht_notwendig", uh: null })).toBe("nicht_notwendig");
    expect(ukPlanStufe(), "sans rien : rien").toBe(null);

    // LE DROIT A UNE SEULE RÉPONSE, et elle lit les DEUX voix — la marque de
    // l'Einsatzleiter OU la Freigabe du manager (le dossier).
    const sans = { marken: [], dossiers: [], maRef: MANN.name, baustelle: BAUSTELLE };
    expect(elBerechtigt(sans), "personne n'a rien dit").toBe(false);
    expect(elBerechtigt({ ...sans, marken: [MARKE] }), "l'Einsatzleiter a coché").toBe(true);
    expect(elBerechtigt({ ...sans, dossiers: [DOSSIER] }), "le manager a freigegeben").toBe(true);
    expect(elBerechtigt({ marken: [MARKE], dossiers: [DOSSIER], maRef: MANN, baustelle: BAUSTELLE })).toBe(true);
    // Par (personne, chantier), et par rien d'autre.
    expect(elBerechtigt({ marken: [MARKE], dossiers: [DOSSIER], maRef: MANN.name, baustelle: "VT2609-B04" })).toBe(false);
    expect(elBerechtigt({ marken: [MARKE], dossiers: [DOSSIER], maRef: "Jan Ober", baustelle: BAUSTELLE })).toBe(false);
    // Un dossier repris ne vaut plus Freigabe.
    expect(elBerechtigt({ ...sans, dossiers: [{ ...DOSSIER, zurueckgenommen: true }] })).toBe(false);
    expect(elBerechtigt(), "sans rien : aucun droit").toBe(false);

    // L'ÉCRAN PASSE PAR CETTE RÈGLE, et il lit les deux sources par la clef
    // de la maison — un second calcul dans l'écran finirait par ne plus dire
    // pareil (la leçon du n°99, écrite au-dessus de `hausStufeVon`).
    expect(APP, "défaut ② : `hausStufeVon` rend la détection automatique telle quelle")
      .toMatch(/return ukPlanStufe\(\{stufe:maHausStatus\(\{maStart:startVon\(nmw\),baustellenAdr:bAdr,regeln:ukRegeln\}\)\.stufe,uh,berechtigt:elBerechtigt\(\{marken:elMarken,dossiers:ukDossiers,maRef:nmw,baustelle:bName\}\)\}\);/);
    expect(APP).toMatch(/queryKey:UK_EL_MARKE_QK,queryFn:\(\)=>unterkunftElMarkeRepository\.liste\(\)/);
    expect(APP).toMatch(/queryKey:\["unterkunft","entscheidungen"\],queryFn:\(\)=>unterkunftEntscheidungRepository\.liste\(\)/);
    // La règle unique reste celle du module : l'écran ne la recopie pas.
    expect(APP, "plus de retour sec de `maHausStatus` au plan")
      .not.toMatch(/return maHausStatus\(\{maStart:startVon\(nmw\),baustellenAdr:bAdr,regeln:ukRegeln\}\)\.stufe;/);
    // ET LE « OU » NE S'ÉCRIT QU'UNE FOIS : l'écran ne recolle plus deux
    // booléens, sinon la case et le rouge pourraient se contredire.
    expect(APP, "le droit se recalcule dans l'écran").not.toMatch(/markiert:elMarkeGesetzt\(/);
    const quelle = lire("modules/unterkunft/elPrime.js");
    expect((quelle.match(/elMarkeGesetzt\(/g) || []).length, "une seule lecture de la marque dans la règle").toBe(1);
    expect((quelle.match(/bedarfFreigegeben\(/g) || []).length, "une seule lecture de la Freigabe dans la règle").toBe(2);
  });

  it("③ le plan ne peint QU'UN FAIT POSÉ ; « coché mais pas logé » vit ailleurs (hotfix f57c34cf9)", async () => {
    const ep = await prime();
    expect(ep, "elPrime.js manque").not.toBe(null);
    const { ukPlanStufe } = ep;

    // ============================================================
    //  LOI DU 24.10 À 13 H 22 — Wilfrid, captures de PRODUCTION à l'appui,
    //  après la pose de la KW 44 (hotfix f57c34cf9, DÉJÀ EN PRODUCTION) :
    //  « le signal là ne doit être là que si le unterkunft a été attribué
    //  manuellement à un mitarbeiter par le einsatzleiter ».
    //
    //  Cette clause jugeait l'inverse ce matin (« le ROUGE n'apparaît que
    //  pour coché mais pas logé », décision ③ du concept). Son mot de 13 h 22
    //  est POSTÉRIEUR : un mandat ne survit pas à la réponse de celui qui l'a
    //  donné. La clause juge donc la loi NEUVE, et non celle qu'elle
    //  préférait.
    //
    //  ELLE NE RE-JUGE PAS `ukPlanAnzeige` : ce module appartient au hotfix,
    //  et son banc est t7-unterkunft-sichtbar-am-plan (5/5). Une seconde
    //  copie de sa loi ici divergerait au premier correctif. Cette clause
    //  juge CE QUI EST À MOI — ce que `ukPlanStufe` rend — et le CHEMIN
    //  complet qui reste à « coché mais pas logé ».
    // ============================================================

    // ① UN LIT POSÉ PASSE INTACT : c'est le seul fait dont le plan parle.
    const uhHier = { unterkunft: { id: "u1", name: "Haus Speyer", baustelle: BAUSTELLE } };
    const uhDort = { unterkunft: { id: "u2", name: "Haus Worms", baustelle: "VT2609-B04" } };
    for (const berechtigt of [true, false]) {
      expect(ukPlanStufe({ stufe: "vorhanden", uh: uhHier, berechtigt }),
        "le vert d'un lit posé (berechtigt=" + berechtigt + ")").toBe("vorhanden");
      expect(ukPlanStufe({ stufe: "andere_baustelle", uh: uhDort, berechtigt }),
        "l'ambre d'un lit d'un autre chantier").toBe("andere_baustelle");
    }
    // Et c'est bien ce que le plan peint, par l'autorité du hotfix — vérifié
    // sur le SEUL cas où l'ancienne et la nouvelle loi s'accordent (un lit
    // posé), pour que cette clause tienne sur les deux arbres.
    const gruen = ukPlanAnzeige(ukPlanStufe({ stufe: "vorhanden", uh: uhHier, berechtigt: true }), uhHier);
    expect(gruen.chip.ton).toBe("ok");
    expect(gruen.jeton.ton).toBe("ok");
    const amber = ukPlanAnzeige(ukPlanStufe({ stufe: "andere_baustelle", uh: uhDort, berechtigt: true }), uhDort);
    expect(amber.chip.ton).toBe("warn");
    expect(amber.jeton.ton).toBe("warn");

    // ② AUCUN ÉTAT DÉRIVÉ NE PEINT, et la Digue du matin tient toujours : une
    //    présomption de machine ne monte même pas jusqu'à la peinture.
    expect(ukPlanStufe({ stufe: "fehlt", uh: null, berechtigt: false }),
      "la détection automatique seule ne dit rien au plan").toBe(null);
    const rien = ukPlanAnzeige(ukPlanStufe({ stufe: "fehlt", uh: null, berechtigt: false }), null);
    expect(rien.chip, "rien à peindre").toBe(null);
    expect(rien.jeton).toBe(null);
    expect(rien.klasse).toBe("");

    // ③ LE CADRE DE LA CELLULE SUIT LA MÊME LOI. Le hotfix a tari la puce, le
    //    jeton et la classe ; le style EN LIGNE d'App.jsx est le seul endroit
    //    que son commit n'atteignait pas, et il peignait encore le cadre
    //    rouge. Il exige maintenant un lit POSÉ, comme la puce.
    expect(ZELLE, "le cadre se peint encore sans lit posé")
      .toMatch(/style=\{\{\.\.\.\(uh&&stufe&&stufe!=="nicht_notwendig"/);
    expect(ZELLE, "l'ombre rouge de « fehlt » survit au hotfix")
      .not.toMatch(/boxShadow:stufe==="fehlt"/);

    // ④ ET LE CHEMIN DE « COCHÉ MAIS PAS LOGÉ » RESTE ENTIER — c'est la
    //    contrepartie exacte du rouge retiré, et ce que le hotfix dit lui-même
    //    de laisser vivre ailleurs (Unterkunft → Entscheidung, repère ⛽).
    //    a) le fait posé par l'Einsatzleiter se voit par SA CASE ;
    expect(ZELLE).toMatch(/checked=\{elBerechtigt\(/);
    //    b) le « fehlt » sert encore à COMPTER et à DÉCLENCHER, pas à peindre :
    //       la bannière et les deux compteurs du plan (hausStufeSeau → « fall »)
    //       et le geste 🔍 du Kasten.
    expect(ukPlanStufe({ stufe: "nicht_notwendig", uh: null, berechtigt: true }),
      "coché : l'homme compte comme un cas, même si le plan ne le peint pas").toBe("fehlt");
    expect(APP, "les compteurs du plan ne lisent plus la stufe").toMatch(/hausStufeSeau\(st\)==="fall"/);
    const pb = await charger("../modules/unterkunft/planBedarf.js");
    expect(pb.bedarfKnopfZeigen({ stufe: "fehlt", uh: null, nurLesen: false, name: MANN.name, tag: new Date("2026-11-04T12:00:00") }),
      "le geste 🔍 vit encore sur ce « fehlt »").toBe(true);
    //    c) et le dossier A15 — la vraie suite du geste — est jugé en ④.
  });

  it("④ cocher pose le dossier A15 ; décocher un homme logé demande confirmation, clôt le dossier et prévient le manager", async () => {
    const em = await marke();
    const ep = await prime();
    expect(em, "elMarke.js manque").not.toBe(null);
    expect(ep, "elPrime.js manque").not.toBe(null);
    const markeRepo = em.unterkunftElMarkeRepository;
    const entscheidungRepo = unterkunftEntscheidungRepository;
    const dossier = await dossierVomPlan();
    const avis = [];
    const melde = async (n) => { avis.push(n); };
    const commun = { markeRepo, entscheidungRepo, ...MANN, baustelle: BAUSTELLE, akteur: "Einsatzleitung", melde };
    const berechtigt = async () => ep.elBerechtigt({ marken: await markeRepo.liste(),
      dossiers: await entscheidungRepo.liste(), maRef: MANN.name, baustelle: BAUSTELLE });

    expect(await berechtigt(), "au départ, personne n'a rien dit").toBe(false);

    // COCHER : la marque est posée ET le dossier A15 part au manager — « quand
    // il coche, l'Unterkunft-Manager répertorie celui qui doit avoir
    // l'Unterkunft et le traite ».
    const ein = await ep.elMarkeSchalten({ ...commun, gesetzt: true, dossier });
    expect(ein.status).toBe("gesetzt");
    expect(em.elMarkeGesetzt(await markeRepo.liste(), MANN, BAUSTELLE), "la marque est posée").toBe(true);
    expect(em.elMarkeGesetzt(await markeRepo.liste(), MANN, "VT2609-B04"), "une case par (personne, chantier)").toBe(false);
    expect(await berechtigt(), "la case se montre cochée").toBe(true);
    const nachEin = await entscheidungRepo.liste();
    expect(nachEin.length, "un dossier, un seul").toBe(1);
    expect(nachEin[0].schritt).toBe("bedarf_bestaetigt");
    expect(sucheOffen(nachEin[0])).toBe(true);
    expect(planFreigaben({ entscheidungen: nachEin }).aufgaben.length, "la console du manager reçoit la tâche").toBe(1);
    expect(ep.bedarfFreigegeben(nachEin, MANN.name, BAUSTELLE), "le dossier VAUT Freigabe au plan").toBe(true);
    expect(ep.bedarfFreigegeben(nachEin, MANN.name, "VT2609-B04")).toBe(false);
    // Recocher ne double rien (la garde `bedarfDejaOffen` du train 8).
    const zwei = await ep.elMarkeSchalten({ ...commun, gesetzt: true, dossier });
    expect(zwei.status).toBe("gesetzt");
    expect(zwei.bedarf, "déjà en recherche").toBe("laeuft");
    expect((await entscheidungRepo.liste()).length).toBe(1);

    // DÉCOCHER UN HOMME DÉJÀ LOGÉ, QUESTION REFUSÉE : rien ne bouge.
    let gefragt = 0;
    const nein = await ep.elMarkeSchalten({ ...commun, gesetzt: false, logiert: true,
      fragen: async () => { gefragt += 1; return false; } });
    expect(nein.status, "défaut ④ : décocher un homme logé ne demande AUCUNE confirmation").toBe("abgebrochen");
    expect(gefragt, "la question a bien été posée").toBe(1);
    expect(em.elMarkeGesetzt(await markeRepo.liste(), MANN, BAUSTELLE), "la marque reste").toBe(true);
    expect(sucheOffen((await entscheidungRepo.liste())[0]), "le dossier reste ouvert").toBe(true);
    expect(avis.length, "aucun avis sur un refus").toBe(0);

    // DÉCOCHER, QUESTION ACCEPTÉE : marque retirée, DOSSIER CLOS, manager prévenu.
    const ja = await ep.elMarkeSchalten({ ...commun, gesetzt: false, logiert: true,
      fragen: async () => { gefragt += 1; return true; } });
    expect(gefragt).toBe(2);
    expect(ja.status).toBe("abgewaehlt");
    expect(em.elMarkeGesetzt(await markeRepo.liste(), MANN, BAUSTELLE), "la marque est retirée").toBe(false);
    const nachAus = await entscheidungRepo.liste();
    expect(nachAus[0].zurueckgenommen, "défaut ④ : le dossier n'est pas clos").toBe(true);
    expect(nachAus[0].ruecknahmeGrund, "une reprise sans motif n'est pas une reprise").toBeTruthy();
    expect(sucheOffen(nachAus[0]), "la tâche du manager s'éteint").toBe(false);
    expect(planFreigaben({ entscheidungen: nachAus }).aufgaben.length).toBe(0);
    expect(ja.geschlossen, "le dossier clos est nommé").toEqual([nachEin[0].id]);
    expect(await berechtigt(), "la case se montre décochée : plus de marque, plus de dossier").toBe(false);
    expect(avis.length, "défaut ④ : le manager n'est pas prévenu").toBe(1);
    expect(avis[0].an, "l'avis va à QUI PLACE").toBe("dispo:unterkunft");
    expect(avis[0].id, "un id déterministe, comme toutes les cloches de la maison").toContain(nachEin[0].id);
    expect(String(avis[0].text)).toContain(MANN.name);
    expect(String(avis[0].text)).toContain(BAUSTELLE);
    expect(avis[0].ziel).toEqual({ view: "unterkunft" });

    // DÉCOCHER UN HOMME QUI N'EST PAS LOGÉ : aucune question — il n'y a rien
    // à perdre. La marque part, et le dossier en recherche se clôt quand même
    // (sinon le manager cherche un lit pour quelqu'un qui n'y a plus droit).
    const drei = await ep.elMarkeSchalten({ ...commun, gesetzt: true, dossier });
    expect(drei.status).toBe("gesetzt");
    const offenId = (await entscheidungRepo.liste()).filter((e) => sucheOffen(e))[0].id;
    let gefragt2 = 0;
    const weg = await ep.elMarkeSchalten({ ...commun, gesetzt: false, logiert: false,
      fragen: async () => { gefragt2 += 1; return true; } });
    expect(gefragt2, "pas de question pour un homme qui n'est pas logé").toBe(0);
    expect(weg.status).toBe("abgewaehlt");
    expect(weg.geschlossen).toEqual([offenId]);
    expect(em.elMarkeGesetzt(await markeRepo.liste(), MANN, BAUSTELLE)).toBe(false);
    expect((await entscheidungRepo.liste()).filter((e) => sucheOffen(e)).length).toBe(0);

    // Décocher ce qui n'a jamais été coché ne fabrique ni avis ni reprise.
    const leer = await ep.elMarkeSchalten({ ...commun, gesetzt: false, logiert: false });
    expect(leer.status).toBe("nichts");
    expect(leer.geschlossen).toEqual([]);

    // LA CASE SE MONTRE COCHÉE SANS AUCUNE MARQUE quand l'Unterkunftmanager a
    // freigegeben SEUL — une case, un fait (Wilfrid, 24.10). Et la décocher
    // clôt SON dossier et le prévient, exactement comme la sienne.
    const pb = await charger("../modules/unterkunft/planBedarf.js");
    const vomManager = await pb.bedarfMelden({ repo: entscheidungRepo, dossier: await dossierVomPlan(), akteur: "Unterkunft" });
    expect(vomManager.status).toBe("angelegt");
    expect(em.elMarkeGesetzt(await markeRepo.liste(), MANN, BAUSTELLE), "aucune marque de l'Einsatzleiter").toBe(false);
    expect(await berechtigt(), "le droit existe : la case se montre cochée").toBe(true);
    const vorher = avis.length;
    const ausManager = await ep.elMarkeSchalten({ ...commun, gesetzt: false, logiert: true, fragen: async () => true });
    expect(ausManager.status).toBe("abgewaehlt");
    expect(ausManager.geschlossen).toEqual([vomManager.eintrag.id]);
    expect(avis.length - vorher, "le manager est prévenu de ce qu'il perd").toBe(1);
    expect(await berechtigt()).toBe(false);
  });

  it("⑤ les mots neufs se disent dans les cinq langues, DANS chaque bloc", () => {
    const starts = LANGUES.map((l) => I18N_AUTO.indexOf(`\n  "${l}": {`));
    for (const s of starts) expect(s).toBeGreaterThan(-1);
    for (const wort of NEUE_WORTE) {
      expect(ZELLE, `tt(« ${wort} ») absent de la cellule 🏠`).toContain(`tt(${JSON.stringify(wort)})`);
      LANGUES.forEach((l, i) => {
        const ende = i + 1 < starts.length ? starts[i + 1] : I18N_AUTO.length;
        const bloc = I18N_AUTO.slice(starts[i], ende);
        expect(bloc, `« ${wort} » absent du bloc ${l}`).toContain(`    ${JSON.stringify(wort)}: `);
        expect(ttFor(l, wort), `« ${wort} » non traduit en ${l}`).not.toBe(wort);
      });
    }
  });

  it("⑥ la Digue du Wortlaut 444 tient : aucun littéral de couleur, aucun font-weight:900 neuf", () => {
    for (const rel of ["modules/unterkunft/elMarke.js", "modules/unterkunft/elPrime.js"]) {
      const quelle = (() => { try { return lire(rel); } catch { return ""; } })();
      expect(quelle, rel + " manque").not.toBe("");
      expect(quelle, "couleur en dur dans " + rel).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(quelle, "font-weight en dur dans " + rel).not.toMatch(/font-weight/i);
    }
  });
});
