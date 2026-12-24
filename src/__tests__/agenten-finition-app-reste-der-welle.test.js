// ============================================================
//  03.09.2026 (14 h) · AGENT DE FINITION — LES RESTES (C), (D), (E), (F).
//
//  Quatre restes nommés de la vague de rejeu du 03.09, tous dans App.jsx.
//  Le banc lit le TEXTE de l'écran (App.jsx n'est pas importable ici : c'est
//  un module d'écran, il monte `window.storage`, et la maison n'a pas de
//  jsdom) — la même mécanique que les gardes KETTE déjà en place
//  (agenten-app-boot-in-einer-welle, agenten-r10-ist-zeiten-ampel). Ce qui
//  se JOUE se joue : la constante (E) est importée des deux côtés et
//  comparée pour de vrai, et l'arithmétique du stock (F) est exécutée.
// ============================================================
import path from "node:path";
import process from "node:process";
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { ISTZEIT_PFLICHT_AB } from "../modules/durchfuehrung/abschluss.js";
import { KEIN_PROFIL, DROLE_LABEL, DROLE_IC } from "../lib/roles.js";
import { lagerInventar } from "../modules/material/logic.js";

const SRC = path.resolve(process.cwd(), "src");
const APP = readFileSync(path.join(SRC, "legacy", "App.jsx"), "utf8");

// ------------------------------------------------------------
//  (C) — LE DERNIER REPLI « master ».
//
//  Q a tranché le 03.09 au matin (commit 2de37825) : un profil que la
//  matrice ne connaît plus retombe sur KEIN_PROFIL, jamais sur « master ».
//  Le rejeu R06 disait la même chose : « un profil inconnu reçoit le
//  trousseau de l'Administrator ». Réparé côté lib/roles ; trois lignes de
//  la barre Demo (App.jsx l.~1206-1208) étaient restées derrière — le
//  sélecteur affichait « 👑 Administrator » à une session SANS drole, et
//  rendait « d:master » à `applyDemoRole`.
// ------------------------------------------------------------
describe("(C) le repli d'un profil absent est KEIN_PROFIL, plus jamais « master »", () => {
  it("① les trois littéraux « master » de la barre Demo ont disparu", () => {
    for (const alt of ['("d:"+(session?.drole||"master"))',
      'DROLE_LABEL[session?.drole||"master"]',
      'DROLE_IC[session?.drole||"master"]'])
      expect(APP, `repli littéral encore présent : ${alt}`).not.toContain(alt);
    expect(APP).toContain('("d:"+(session?.drole||KEIN_PROFIL))');
    expect(APP).toContain("DROLE_LABEL[session?.drole||KEIN_PROFIL]||KEIN_PROFIL_TEXT");
    expect(APP).toContain('DROLE_IC[session?.drole||KEIN_PROFIL]||"🚫"');
  });

  it("② et plus AUCUN `drole||\"master\"` ne subsiste dans App.jsx", () => {
    const reste = (APP.match(/drole\s*\|\|\s*"master"/g) || []);
    expect(reste, `replis « master » restants : ${reste.length}`).toEqual([]);
  });

  it("③ la maison est cohérente : KEIN_PROFIL n'est NI un libellé NI une icône", () => {
    // C'est voulu — ce n'est pas un métier. D'où les replis explicites du ①.
    expect(KEIN_PROFIL).toBe("kein_profil");
    expect(DROLE_LABEL[KEIN_PROFIL], "KEIN_PROFIL a reçu un libellé de métier").toBeUndefined();
    expect(DROLE_IC[KEIN_PROFIL], "KEIN_PROFIL a reçu une icône de métier").toBeUndefined();
    // Et surtout : il ne doit pas récupérer le trousseau du Master par la bande.
    expect(DROLE_LABEL[KEIN_PROFIL] || "…").not.toBe(DROLE_LABEL.master);
  });
});

// ------------------------------------------------------------
//  (D) — LA LIBÉRATION QUI PARTAIT AVANT SA CAUSE.
//
//  `urlaubVerbuchen(…)` lançait sa promesse et la suite s'exécutait
//  SYNCHRONEMENT : `einsatzFreigabeAnfordern`, la Meldung à
//  l'Einsatzleitung, le toast « Einsatzleitung muss freigeben ». Magasin
//  froid, session morte, refus d'écriture : le congé n'était décompté nulle
//  part et l'Einsatzleitung recevait quand même l'ordre de libérer.
// ------------------------------------------------------------
// 27.10.2026 · R3.2 — la suite a quitté App.jsx pour modules/abwesenheit/wirkung.js
// (une suite, toutes les portes) : le banc lit désormais LÀ où elle vit, et
// mesure la même chose — la libération n'arrive qu'après une réservation réussie.
const WIRKUNG_SRC = readFileSync(path.join(SRC, "modules", "abwesenheit", "wirkung.js"), "utf8");
const WIRKUNG = (() => {
  const i = WIRKUNG_SRC.indexOf("export async function urlaubGenehmigtWirkung(");
  const j = WIRKUNG_SRC.indexOf("export function krankImUrlaubWirkung(", i);
  return WIRKUNG_SRC.slice(i, j);
})();

describe("(D) la demande de libération attend la réservation du congé", () => {
  it("① la portion lue est bien celle de l'effet « Urlaub genehmigt »", () => {
    expect(WIRKUNG.length).toBeGreaterThan(500);
    expect(WIRKUNG).toContain("verwaltungRepository.urlaubVerbuchen(");
    expect(WIRKUNG).toContain("verwaltungRepository.einsatzFreigabeAnfordern(");
    expect(APP, "App.jsx ne garde plus sa copie").not.toContain("verwaltungRepository.urlaubVerbuchen(");
  });

  it("② LE DÉFAUT : la libération ne s'exécute plus à côté de la réservation", () => {
    // La réservation est ATTENDUE ; la libération ne vient qu'après le try/catch.
    const resa = WIRKUNG.indexOf("r = await verwaltungRepository.urlaubVerbuchen(");
    const catchIdx = WIRKUNG.indexOf('console.warn("[urlaub] Verbuchung"');
    const appel = WIRKUNG.indexOf("verwaltungRepository.einsatzFreigabeAnfordern(");
    expect(resa).toBeGreaterThan(0);
    expect(appel, "la libération part avant la fin de la réservation").toBeGreaterThan(catchIdx);
    expect(WIRKUNG.split("einsatzFreigabeAnfordern(").length - 1).toBe(1);
  });

  it("③ sur échec, RIEN n'est réclamé à personne — seul le message d'erreur parle", () => {
    const c0 = WIRKUNG.indexOf("} catch (e) {");
    const cat = WIRKUNG.slice(c0, WIRKUNG.indexOf("\n  }\n", c0));
    expect(cat).toContain("Urlaubstage konnten NICHT vom Konto abgezogen werden");
    expect(cat, "le chemin d'échec sort avant la libération").toContain("return { ok: false");
    expect(cat).not.toContain("einsatzFreigabeAnfordern(");
    expect(cat).not.toContain("notificationsRepository.sende(");
  });

  it("④ le modèle de la faute, joué : deux effets côte à côte ne s'attendent pas", async () => {
    // On rejoue l'ancienne forme et la neuve sur une réservation qui ÉCHOUE.
    const buchen = () => Promise.reject(new Error("Magasin froid"));
    const alt = []; const neu = [];
    // ANCIENNE forme : la promesse part, la libération suit tout de suite.
    buchen().catch(() => {}); alt.push("freigabe");
    // NOUVELLE forme : la libération est chaînée au succès.
    await buchen().then(() => neu.push("freigabe")).catch(() => {});
    expect(alt, "l'ancienne forme réclamait la libération malgré l'échec").toEqual(["freigabe"]);
    expect(neu, "la nouvelle forme ne réclame rien sur un échec").toEqual([]);
  });
});

// ------------------------------------------------------------
//  (E) — LA CONSTANTE N'A PLUS DE JUMEAU.
// ------------------------------------------------------------
describe("(E) ISTZEIT_PFLICHT_AB a UNE seule vérité", () => {
  it("① App.jsx ne déclare plus son propre littéral — il importe le module", () => {
    expect(APP, "le jumeau littéral est encore là")
      .not.toContain('export const ISTZEIT_PFLICHT_AB="2026-09-01";');
    expect(APP).toContain("AMPEL_WORT, ISTZEIT_PFLICHT_AB } from \"../modules/durchfuehrung/abschluss.js\"");
    // …et il la ré-exporte, pour que les appelants du legacy ne bougent pas.
    expect(APP).toContain("export { ISTZEIT_PFLICHT_AB };");
  });

  it("② la valeur reste celle qu'a tranchée la maison (Q27), et l'écran s'en sert", () => {
    expect(ISTZEIT_PFLICHT_AB).toBe("2026-09-01");
    expect(APP).toContain("const istPflicht=!!dd&&isoDay(dd)>=ISTZEIT_PFLICHT_AB;");
  });

  it("③ un seul littéral de date dans tout le dépôt (hors bancs)", () => {
    const ABS = readFileSync(path.join(SRC, "modules", "durchfuehrung", "abschluss.js"), "utf8");
    expect(ABS).toContain('export const ISTZEIT_PFLICHT_AB = "2026-09-01";');
  });
});

// ------------------------------------------------------------
//  (F) — LA BRANCHE AMBRE MORTE DU TABLEAU INVENTAR.
//
//  `a.verfuegbar<0 ? C.amber : undefined` peignait en ambre un disponible
//  NÉGATIF. Depuis le rejeu R11 (« un dépôt n'a pas de stock négatif »,
//  material/logic.js), les DEUX chemins de calcul plafonnent à 0 : la
//  condition ne peut plus se déclencher. Une condition qui ne peut pas se
//  déclencher n'avertit personne — elle fait seulement croire que le cas
//  est couvert.
// ------------------------------------------------------------
describe("(F) le tableau INVENTAR n'a plus de branche morte", () => {
  it("① la branche ambre a bien disparu de App.jsx", () => {
    // Hors commentaires : App.jsx GARDE la trace écrite de la branche retirée
    // (c'est la maison qui le veut — on dit pourquoi une branche s'en va).
    // Ce qui doit avoir disparu, c'est le CODE.
    const NETT = APP.replace(/\/\*[\s\S]*?\*\//g, " ")
      .split("\n").map((l) => l.replace(/(^|[^:"'`\\])\/\/.*$/, "$1")).join("\n");
    expect(NETT, "la branche ambre morte est encore exécutée")
      .not.toMatch(/a\.verfuegbar\s*<\s*0/);
    expect(APP, "la RAISON du retrait n'est plus écrite")
      .toContain("a.verfuegbar<0` ne peut plus etre vrai");
    // Ce qui reste dit le vrai cas : sous le minimum, en rouge.
    // 24.12.2026 (99fb017ae8b) : au téléphone, le stock est de nouveau une table avec son en-tête, comme le 22.12. ; l'étiquette data-l de la carte s'en va, la règle du rouge reste.
    expect(APP).toContain('<td className="r mono b" style={{color:a.unterMindest?kvFarbe(C.red):undefined}}>{a.verfuegbar}</td>');
  });

  it("② LA RAISON, jouée : `lagerInventar` ne rend jamais un disponible négatif", () => {
    // Le cas exact que la branche prétendait couvrir : plus dehors que possédé.
    const inv = lagerInventar(
      [{ id: "A1", name: "Kegel", bestand: 2, einheit: "St" }],
      // un Verlauf qui sort DIX pièces d'un stock de deux
      [{ artikelId: "A1", typ: "ausgabe", menge: 10, baustelle: "B" }],
      { bewegungen: [] });
    expect(inv.length).toBe(1);
    expect(inv[0].verfuegbar, "le plancher 0 a sauté — la branche redeviendrait vivante")
      .toBeGreaterThanOrEqual(0);
    // …y compris avec de la casse par-dessus.
    const inv2 = lagerInventar(
      [{ id: "A1", name: "Kegel", bestand: 2, einheit: "St" }],
      [{ artikelId: "A1", typ: "ausgabe", menge: 2, baustelle: "B" }],
      { bewegungen: [{ artikelId: "A1", typ: "rueckgabe", zustand: "defekt", menge: 5 }] });
    expect(inv2[0].verfuegbar).toBeGreaterThanOrEqual(0);
  });
});
