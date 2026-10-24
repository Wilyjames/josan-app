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
    for (const f of ["ukPlanStufe", "bedarfFreigegeben", "elMarkeSchalten"]) expect(typeof ep[f], f).toBe("function");

    // LA CASE EST DANS LA CELLULE 🏠 DU KASTEN, et elle se tait en lecture seule.
    expect(ZELLE, "cellule 🏠 introuvable").not.toBe("");
    expect(ZELLE, "la cellule 🏠 n'a AUCUNE case à cocher (défaut ① — « une simple case à cocher, comme celle pour auto »)")
      .toMatch(/type="checkbox"/);
    expect(ZELLE, "la case ne lit pas l'état de la marque").toMatch(/elMarkeGesetzt\(/);
    expect(ZELLE, "la case n'écrit rien").toMatch(/elMarkeSchalten\(/);
    expect(ZELLE, "la case reste active en lecture seule").toMatch(/disabled=\{nurLesen\}/);
    expect(APP, "l'import du magasin manque").toMatch(/from "\.\.\/modules\/unterkunft\/elMarke\.js"/);
    expect(APP, "l'import de la règle manque").toMatch(/from "\.\.\/modules\/unterkunft\/elPrime\.js"/);
    // UNE CASE PAR (PERSONNE, CHANTIER) — décision ① : la marque porte le
    // chantier du jour (`title`), jamais le jour.
    expect(ZELLE).toMatch(/elMarkeGesetzt\(elMarken,\{maId:[A-Za-z0-9_]+,name:nmw\},title\)/);
  });

  it("② le cocher PRIME : la détection automatique n'atteint le plan que freigegeben", async () => {
    const ep = await prime();
    expect(ep, "elPrime.js manque").not.toBe(null);
    const { ukPlanStufe } = ep;

    // LA DÉTECTION SEULE NE MONTE PLUS. « Wohnt weit, pas de lit » est une
    // présomption de la machine : sans case cochée et sans Freigabe du
    // manager, le planning n'en dit RIEN.
    expect(ukPlanStufe({ stufe: "fehlt", uh: null, markiert: false, freigegeben: false }),
      "défaut ② : la détection automatique arrive au planning sans Freigabe de l'Unterkunftmanager").toBe(null);
    // FREIGEGEBEN : le manager a ouvert un dossier — le fait monte au plan.
    expect(ukPlanStufe({ stufe: "fehlt", uh: null, markiert: false, freigegeben: true })).toBe("fehlt");
    // COCHÉ : l'Einsatzleiter a dit « il a droit ». Son mot PRIME, et il prime
    // même sur un « nicht_notwendig » rendu par la machine.
    expect(ukPlanStufe({ stufe: "fehlt", uh: null, markiert: true, freigegeben: false })).toBe("fehlt");
    expect(ukPlanStufe({ stufe: "nicht_notwendig", uh: null, markiert: true, freigegeben: false }),
      "le cocher PRIME sur la détection automatique").toBe("fehlt");
    expect(ukPlanStufe({ stufe: null, uh: null, markiert: true })).toBe("fehlt");
    // « pruefung » n'est PAS une détection de besoin, c'est une adresse
    // manquante : l'ambre reste visible, sinon « 0 Fall » se lirait « tout le
    // monde est logé » (le défaut G2 de la bannière).
    expect(ukPlanStufe({ stufe: "pruefung", uh: null, markiert: false, freigegeben: false })).toBe("pruefung");
    expect(ukPlanStufe({ stufe: "nicht_notwendig", uh: null })).toBe("nicht_notwendig");
    expect(ukPlanStufe(), "sans rien : rien").toBe(null);

    // L'ÉCRAN PASSE PAR CETTE RÈGLE, et il lit les deux sources par la clef
    // de la maison — un second calcul dans l'écran finirait par ne plus dire
    // pareil (la leçon du n°99, écrite au-dessus de `hausStufeVon`).
    expect(APP, "défaut ② : `hausStufeVon` rend la détection automatique telle quelle")
      .toMatch(/return ukPlanStufe\(\{stufe:maHausStatus\(\{maStart:startVon\(nmw\),baustellenAdr:bAdr,regeln:ukRegeln\}\)\.stufe,uh,markiert:elMarkeGesetzt\(elMarken,nmw,bName\),freigegeben:bedarfFreigegeben\(ukDossiers,nmw,bName\)\}\);/);
    expect(APP).toMatch(/queryKey:UK_EL_MARKE_QK,queryFn:\(\)=>unterkunftElMarkeRepository\.liste\(\)/);
    expect(APP).toMatch(/queryKey:\["unterkunft","entscheidungen"\],queryFn:\(\)=>unterkunftEntscheidungRepository\.liste\(\)/);
    // La règle unique reste celle du module : l'écran ne la recopie pas.
    expect(APP, "plus de retour sec de `maHausStatus` au plan")
      .not.toMatch(/return maHausStatus\(\{maStart:startVon\(nmw\),baustellenAdr:bAdr,regeln:ukRegeln\}\)\.stufe;/);
  });

  it("③ le ROUGE n'apparaît que pour « coché mais pas logé » ; vert et ambre restent visibles", async () => {
    const ep = await prime();
    expect(ep, "elPrime.js manque").not.toBe(null);
    const { ukPlanStufe } = ep;
    const vue = (arg, uh = null) => ukPlanAnzeige(ukPlanStufe(arg), uh);

    // LE SEUL ROUGE : coché (ou freigegeben) et pas de lit.
    const rot = vue({ stufe: "fehlt", uh: null, markiert: true });
    expect(rot.chip, "coché-pas-logé : la puce rouge doit être là").not.toBe(null);
    expect(rot.chip.ton).toBe("gefahr");
    expect(rot.jeton.ton).toBe("gefahr");
    expect(rot.klasse).toBe("k2-uk-fehlt");

    // PAS DE ROUGE SUR UNE PRÉSOMPTION — défaut ③.
    const presume = vue({ stufe: "fehlt", uh: null, markiert: false, freigegeben: false });
    expect(presume.chip, "défaut ③ : le rouge apparaît hors « coché mais pas logé »").toBe(null);
    expect(presume.jeton, "défaut ③ : le jeton ⚠ apparaît hors « coché mais pas logé »").toBe(null);
    expect(presume.klasse).toBe("");

    // VERT ET AMBRE TOUJOURS VISIBLES — décision ③. Ils viennent du LIT
    // (`uh`), pas d'une présomption : cochée ou non, la case n'y touche pas.
    const uhHier = { unterkunft: { id: "u1", name: "Haus Speyer", baustelle: BAUSTELLE } };
    const uhDort = { unterkunft: { id: "u2", name: "Haus Worms", baustelle: "VT2609-B04" } };
    for (const markiert of [true, false]) {
      const gruen = vue({ stufe: "vorhanden", uh: uhHier, markiert }, uhHier);
      expect(gruen.chip.ton, "vert visible (markiert=" + markiert + ")").toBe("ok");
      expect(gruen.jeton.ton).toBe("ok");
      const amber = vue({ stufe: "andere_baustelle", uh: uhDort, markiert }, uhDort);
      expect(amber.chip.ton, "ambre visible (markiert=" + markiert + ")").toBe("warn");
      expect(amber.jeton.ton).toBe("warn");
    }
    // L'ambre de l'adresse inconnue survit aussi à la Digue.
    expect(vue({ stufe: "pruefung", uh: null, markiert: false }).jeton.ton).toBe("warn");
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

    // COCHER : la marque est posée ET le dossier A15 part au manager — « quand
    // il coche, l'Unterkunft-Manager répertorie celui qui doit avoir
    // l'Unterkunft et le traite ».
    const ein = await ep.elMarkeSchalten({ ...commun, gesetzt: true, dossier });
    expect(ein.status).toBe("gesetzt");
    expect(em.elMarkeGesetzt(await markeRepo.liste(), MANN, BAUSTELLE), "la marque est posée").toBe(true);
    expect(em.elMarkeGesetzt(await markeRepo.liste(), MANN, "VT2609-B04"), "une case par (personne, chantier)").toBe(false);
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
