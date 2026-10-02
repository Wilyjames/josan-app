// ============================================================
//  S28 (scénarios terrain, 04/05.09.2026) — « LÄDT … » N'ÉTAIT PAS UN ÉCRAN,
//  ET LA POIGNÉE DE MAIN N'ÉTAIT PAS UN ÉCRAN MANQUANT.
//
//  CE QUE L'ŒIL A MESURÉ. S28 part du geste d'un homme : Grzegorz dépose son
//  Schichttausch un samedi soir, en polonais, depuis le train, et nomme
//  Dorian — la demande naît `kollege`, pas `beantragt`. Le mesureur a connecté
//  le compte de témoin `p-rolle-mitarbeiter@josan-test.invalid` : la session
//  Supabase est NÉE (le mot de passe passe, le formulaire disparaît) — et
//  l'écran suivant est resté sur « Lädt … », deux fois, sur deux couloirs de
//  profil, jusqu'à 60 s. Verdict rendu : ROUGE, « écran bloqué », avec
//  `ecran_manquant: true` sur « l'écran de travail du Mitarbeiter ».
//
//  LE PREMIER ROUGE ÉTAIT VRAI, ET IL N'A RIEN À VOIR AVEC LES ANTRÄGE. Le
//  routeur d'`App.jsx` ne posait une session que s'il RETROUVAIT la fiche ;
//  le `mitarbeiter_id` du compte de témoin ne désignait plus personne (le
//  reset du 04.09 au soir l'a emporté), donc pas de session — et le garde
//  d'en dessous, écrit pour l'INSTANT d'attribution, servait d'état FINAL.
//  Réparé, et la règle a DESCENDU D'UN ÉTAGE : `maStartZiel`
//  (lib/profil-laden.js) sépare « j'attends », « ta fiche n'est pas là » et
//  « ton rôle n'est pas un métier ». Le banc S26
//  (lib/__tests__/agenten-szenario-s26-die-tuer-oeffnete-ins-leere.test.js)
//  tient cette règle case par case — CE BANC-CI NE LA RECOPIE PAS. Il ne
//  garde d'elle que le point que S28 ajoute : le chemin est bien celui-là,
//  et le sablier ne reprend pas la main devant lui.
//
//  LE SECOND ROUGE N'EN ÉTAIT PAS UN. Le mesureur a écrit : « le scénario
//  exige DEUX identités Mitarbeiter connectables (demandeur + collègue qui
//  donne sa Zusage) ; un seul témoin est provisionné — la poignée de main
//  reste structurellement hors de portée » (`ecran_manquant: false`). C'est
//  une limite du PROVISIONNEMENT de la phase, pas un manque de l'app : le
//  formulaire du demandeur ET la réponse du collègue vivent tous deux dans
//  `MaSonstigeAntraege`, et la machine tient le cycle en entier. Ce banc le
//  MESURE, pour qu'on ne reconstruise pas un écran qui existe :
//    ② l'écran nommé par le scénario porte ses trois champs et son bouton ;
//    ③ le collègue répond depuis le MÊME écran ;
//    ④ les états de la ligne Wójcik, dans l'ordre, jusqu'à `umgesetzt` — avec
//       le SEUL écart au tableau d'impact, nommé et motivé sur place : après
//       la Zusage la maison dit `beantragt`, pas `pruefung`, et un banc vert
//       (R18/A2) l'a déjà tranché. L'app n'est pas touchée pour ce mot-là.
//
//  Le dépôt n'a ni jsdom ni testing-library : ② et ③ se prouvent sur la
//  SOURCE (comme n°297, n°301, n°303) ; ④ se joue sur le vrai magasin.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MEM, setDemo } from "../lib/storage.js";
import { maStartZiel } from "../lib/profil-laden.js";
import { sonstigeAntraegeRepository, SCHICHT_HAT_SCHON_ANTRAG }
  from "../modules/antraege/repository.js";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lies = (...p) => fs.readFileSync(path.resolve(SRC, ...p), "utf8");
const APP = lies("legacy", "App.jsx");
const MA_ANTRAEGE = lies("modules", "antraege", "components", "MaSonstigeAntraege.jsx");

// ------------------------------------------------------------
//  ① LE CHEMIN DU PREMIER ROUGE — sans recopier la règle du banc S26.
// ------------------------------------------------------------
describe("S28 ① l'homme sans fiche ne rencontre plus le sablier", () => {
  it("l'écran de repli décide PAR la règle partagée, pas par un `find` recopié", () => {
    expect(APP).toContain("const maOhneAkte=");
    expect(APP).toMatch(/maOhneAkte=[\s\S]{0,240}maStartZiel\(/);
    expect(APP).toMatch(/maOhneAkte=[\s\S]{0,320}"keine_akte"/);
  });

  it("et il passe AVANT « Lädt … » — sinon la réparation serait inatteignable", () => {
    const iRepli = APP.indexOf("const maOhneAkte=");
    const iSablier = APP.indexOf('if(account&&!session&&screen!=="profilwahl")');
    expect(iRepli, "le repli n'est plus dans App.jsx").toBeGreaterThan(-1);
    expect(iSablier, "le sablier a disparu — le banc jugerait à côté").toBeGreaterThan(-1);
    expect(iRepli, "le sablier reprendrait la main devant le repli").toBeLessThan(iSablier);
  });

  it("le cas MESURÉ le 04.09 rend bien « keine_akte » (mesure de contrôle)", () => {
    // Le compte de témoin de la phase, tel qu'il s'est présenté à l'écran.
    expect(maStartZiel({ role: "mitarbeiter", mitarbeiterId: "w3a8s42",
      email: "p-rolle-mitarbeiter@josan-test.invalid",
      mitarbeiter: [{ id: "d0f1", name: "Dorian Frei" }] }).ziel).toBe("keine_akte");
  });

  it("le repli nomme le fait, montre le compte, rend la sortie — et n'invente rien", () => {
    const i = APP.indexOf("const maOhneAkte=");
    const bloc = APP.slice(i, APP.indexOf("// Auto-connexion en cours", i));
    expect(bloc).toContain('tt("Kein Mitarbeiter-Datensatz")');
    expect(bloc).toMatch(/tt\("Dieses Konto ist mit keinem Mitarbeiter verkn/);
    expect(bloc).toContain('tt("Abmelden")');
    expect(bloc).toContain("account.email");
    // Ouvrir le plan d'un voisin serait pire que le sablier.
    expect(bloc).not.toMatch(/setSession\s*\(/);
    expect(bloc).not.toMatch(/setScreen\s*\(/);
  });
});

// ------------------------------------------------------------
//  ②③ L'ÉCRAN QUE LE MESUREUR N'A PAS PU ATTEINDRE EXISTE.
// ------------------------------------------------------------
describe("S28 ② le formulaire du demandeur porte ce que le scénario lui demande", () => {
  it("Schicht · Tausch mit · Grund, et le bouton qui envoie", () => {
    expect(MA_ANTRAEGE).toContain('tt("Tausch mit")');
    expect(MA_ANTRAEGE).toContain('tt("Grund / Wunsch")');
    expect(MA_ANTRAEGE).toContain('tt("Antrag senden")');
    // La case visée voyage jusqu'au magasin : sans `schichtRef`, l'unicité
    // par Schicht (le bord n°1 de S28) n'aurait rien à comparer.
    expect(MA_ANTRAEGE).toMatch(/schichtRef:\s*gewaehlt/);
  });

  it("③ le collègue donne sa Zusage DEPUIS LE MÊME écran — rien ne manque à construire", () => {
    // La ligne que le collègue voit : un tausch en `kollege` qui le NOMME.
    expect(MA_ANTRAEGE).toMatch(/status === "kollege"[\s\S]{0,80}zielMitarbeiterId/);
    expect(MA_ANTRAEGE).toContain("tauschKollegeAntwort");
    // Et une absage exige son motif (Pflicht) — la maison ne refuse pas muet.
    expect(MA_ANTRAEGE).toMatch(/pflicht:\s*true/);
  });
});

// ------------------------------------------------------------
//  ④ LES CINQ ÉTATS DE LA LIGNE WÓJCIK, DANS L'ORDRE DU TABLEAU D'IMPACT.
// ------------------------------------------------------------
describe("S28 ④ un seul Antrag, cinq états dans l'ordre", () => {
  beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });
  // KW38 du scénario : la Schicht du mardi 15.09 sur B-A2-03.
  const REF = { weekTag: "14.09-20.09.26", block: 0, tag: 1, label: "B-A2-03 · Di 15.09" };
  const MA2 = "P-KETTE-S28-MA2", MA4 = "P-KETTE-S28-MA4";
  const deposer = () => sonstigeAntraegeRepository.antragStellen({
    typ: "tausch", mitarbeiterId: MA2, name: "P-KETTE-S28 Wojcik",
    schichtRef: REF, zielMitarbeiterId: MA4, grund: "P-KETTE-S28" });

  it("kollege → (Zusage) → genehmigt → umgesetzt, et jamais `beantragt` au DÉPART", async () => {
    const a = await deposer();
    // Le samedi 19 h 22 : la demande attend la Zusage, l'écran doit le dire.
    expect(a.status, "un Tausch qui NOMME un collègue ne part pas en décision")
      .toBe("kollege");

    // Dimanche 08 h 50 : Dorian accepte depuis son téléphone.
    //
    //  ⚠ LE TABLEAU D'IMPACT DE S28 (et de S29) ÉCRIT ICI « pruefung ». LA
    //  MAISON DIT `beantragt`, ET ELLE A DÉJÀ TRANCHÉ : le banc R18/A2
    //  (agenten-axe-r18-a2-le-chiffre-suivi-de-bout-en-bout.test.js, l. 102)
    //  est vert sur `expect(z.status, "sa Zusage rend la demande à
    //  l'Einsatzleitung").toBe("beantragt")`, et `statusInfo("pruefung")`
    //  (logic.js:178) se lit « in Prüfung » — un examen COMMENCÉ, pas une
    //  file d'attente. La Zusage rend la demande à l'Einsatzleitung ; elle ne
    //  décide pas à sa place qu'elle l'a déjà ouverte. Le compteur du badge,
    //  lui, ne change pas de valeur : `antragOffen` compte les deux états.
    //  Ce n'est donc pas un défaut de l'app — c'est le mot du document qui
    //  devance le geste. Consigné, l'app n'est pas touchée.
    const b = await sonstigeAntraegeRepository.tauschKollegeAntwort({
      id: a.id, mitarbeiterId: MA4, antwort: "ja" });
    expect(b.kollegeAntwort).toBe("ja");
    expect(b.status, "la demande revient à l'Einsatzleitung, non examinée")
      .toBe("beantragt");

    // Dimanche 09 h 18 : l'Einsatzleitung accorde.
    const c = await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "genehmigt", bearbeitetVon: "P-KETTE-S28-EL" });
    expect(c.status).toBe("genehmigt");

    // 09 h 19 : les deux cases changent ENSEMBLE — `anwenden` porte l'écriture
    // du plan, et le statut ne se dit `umgesetzt` qu'après elle.
    let planGeschrieben = 0;
    const d = await sonstigeAntraegeRepository.tauschUmsetzen({
      id: a.id, umgesetztVon: "P-KETTE-S28-EL", anwenden: async () => { planGeschrieben++; } });
    expect(planGeschrieben, "le plan est écrit une fois, par l'appelant").toBe(1);
    expect(d.status).toBe("umgesetzt");
  });

  it("le plan refuse → l'Antrag NE MENT PAS : il reste `genehmigt`, rien n'est marqué fait", async () => {
    // Le bord n°3 de S28 : jamais un demi-Tausch.
    const a = await deposer();
    await sonstigeAntraegeRepository.tauschKollegeAntwort({
      id: a.id, mitarbeiterId: MA4, antwort: "ja" });
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "genehmigt", bearbeitetVon: "P-KETTE-S28-EL" });
    await expect(sonstigeAntraegeRepository.tauschUmsetzen({ id: a.id,
      umgesetztVon: "P-KETTE-S28-EL",
      anwenden: async () => { throw new Error("Woche gesperrt"); } })).rejects.toThrow();
    const ligne = (await sonstigeAntraegeRepository.uebersicht())
      .antraege.find((x) => x.id === a.id);
    expect(ligne.status, "« umgesetzt » sur un plan jamais touché serait le mensonge")
      .toBe("genehmigt");
    expect(ligne.planGeschrieben, "la marque de rejeu se retire quand le plan refuse")
      .toBeFalsy();
  });

  it("le double clic du train (19 h 25) : une seule demande vit, avec son motif", async () => {
    await deposer();
    await expect(deposer()).rejects.toThrow(SCHICHT_HAT_SCHON_ANTRAG);
    expect(SCHICHT_HAT_SCHON_ANTRAG).toBe("Für diese Schicht läuft schon ein Antrag");
    expect((await sonstigeAntraegeRepository.uebersicht()).antraege).toHaveLength(1);
  });
});
