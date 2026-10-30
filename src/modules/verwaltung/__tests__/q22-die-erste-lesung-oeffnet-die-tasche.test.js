// ------------------------------------------------------------
//  Q22 · LA MOITIÉ ÉCRAN — LA PREMIÈRE LECTURE D'UNE FICHE OUVRE LA POCHE.
//
//  CE QUI A FAIT NAÎTRE CE BANC (03.09.2026, matin). Q13 (tranché le 02.09)
//  COUPE un congé à cheval sur le 31.12 : les jours de janvier ne pèsent plus
//  sur le droit de l'année qui s'achève, ils attendent dans
//  `konto.genommenJahre` « prêts à être repris quand le compte passera à cette
//  année-là ». Q22 (tranché le 03.09) a posé les DEUX portes qui reprennent :
//    · `urlaubSpeichern`        — la porte du FORMULAIRE (un humain saisit) ;
//    · `urlaubJahrUebernehmen`  — la porte de la PREMIÈRE LECTURE.
//  La seconde était écrite, idempotente et prouvée côté repository — et
//  PERSONNE NE L'APPELAIT : `hooks.js` et le JSX étaient hors de la propriété
//  de l'agent qui l'a posée (ENTSCHEIDUNGEN-31-2026-09-03.md, offen l.396-397).
//  Conséquence mesurable : une fiche restée sur 2026 qu'on ouvre en 2027
//  affichait `Rest 20` — Anspruch 24 moins les 4 jours de décembre — alors que
//  six jours de janvier ÉTAIENT PRIS. Six jours de congé invisibles au solde :
//  de l'argent, et toujours dans le même sens (en faveur du compte, contre
//  l'entreprise), jamais annoncé à personne.
//
//  CE QUI EST MESURÉ ICI, jamais supposé :
//   ① la CHAÎNE COMPLÈTE du cas de Wilfrid : Anspruch 24, congé
//     28.12.2026 → 08.01.2027, ouverture de la fiche en 2027 → le solde
//     affiché par les helpers d'affichage de l'écran vaut 18 (et non 20).
//   ② la reprise n'écrit et ne TRACE qu'une fois — un écran qu'on rafraîchit
//     ne fait pas grossir le Verlauf (n°158 : une ligne par fait, pas par clic).
//   ③ le passe-plat existe dans `hooks.js`, à côté de `urlaubSpeichern`.
//   ④ l'onglet Urlaub l'APPELLE, avec le nom de qui regarde, sous la garde
//     `konto.jahr < année courante`, et UNE seule fois par fiche et par année.
//   ⑤ le solde n'est pas affiché FAUX pendant la bascule : l'écran dit que le
//     passage d'année court, il ne montre pas le chiffre de l'année d'avant.
//
//  Le dépôt n'a NI jsdom NI testing-library : ④ et ⑤ se lisent sur la SOURCE
//  de l'écran, comme les autres bancs d'écran de ce dépôt (n°302, n°307).
//  Aucun `it.fails` ici : le défaut est réparé, la preuve est retournée.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../repository.js";
import { urlaubRest, urlaubRestAnzeige, urlaubGenommenEffektiv, urlaubAnspruchAnzeige } from "../logic.js";

const HOOKS = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
const JSX = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

/** Le journal est partagé par tous les workers : on filtre sur l'identifiant
 *  exact du dossier, jamais sur les N dernières lignes. */
const spurenFuer = async (maId) =>
  (await verlaufListe("verwaltung")).filter((e) => JSON.stringify(e).includes(maId));

// ============================================================
//  ① LE CAS DE WILFRID, DE BOUT EN BOUT
// ============================================================
describe("Q22 · la fiche ouverte en 2027 porte les jours de janvier", () => {
  it("Anspruch 24, congé 28.12.2026→08.01.2027, ouverture en 2027 : 38 en février (report complet, QCM U1) ; après le 01.04, 38 sans avertissement (U2), 24 avec (U3 : les 6 jours de janvier ont usé le report)", async () => {
    const MA = "P-Q22-ECRAN1";
    // La Verwaltung a ouvert le compte 2026 avec le droit du contrat.
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Verwaltung");
    // Le congé approuvé est décompté : Q13 coupe au 31.12 — 4 jours ouvrés en
    // décembre sur le droit 2026, 6 jours de janvier mis en poche pour 2027.
    await verwaltungRepository.urlaubVerbuchen({
      maId: MA, antragId: "A-Q22-ECRAN1", von: "2026-12-28", bis: "2027-01-08", akteur: "Verwaltung" });
    const vorher = (await verwaltungRepository.uebersicht()).urlaubKonto[MA];
    expect(vorher.jahr, "le compte est resté sur l'année d'avant").toBe(2026);
    expect(vorher.genommenJahre["2027"], "six jours attendent dans la poche 2027").toBe(6);
    // CE QUE VOYAIT L'ÉCRAN AVANT LA RÉPARATION DU MATIN : 24 − 4 = 20, six
    // jours pris absents du solde. On l'inscrit pour que la mesure ait un
    // point de départ.
    //
    // 03.09.2026, Q22 — MOITIÉ AFFICHAGE (midi) : `urlaubRestAnzeige` REPLIE
    // désormais la poche EN LECTURE, pour le tableau général qui n'ouvre
    // aucune fiche (banc `agenten-verwaltung-urlaub-anzeige.test.js`). Le
    // point de départ se mesure donc sur `urlaubRest` — le calcul BRUT, qui
    // n'a pas bougé — et la ligne suivante nomme ce que l'écran dit maintenant
    // AVANT que la porte de première lecture n'ait écrit quoi que ce soit.
    expect(urlaubRest(vorher, new Date("2027-02-02T09:00:00"), 24, {}),
      "sans reprise ni repli d'affichage, le calcul est trop généreux").toBe(20);
    // 30.10.2026 · K1 (18-H1) et QCM U1 du propriétaire (« report complet automatique ») :
    // le reste de 2026 (24 − 4 = 20) passe en report — 24 + 20 − 6 = 38 en février.
    // Le 18 du cas Q22 était le chiffre SANS report ; U1 a tranché (ROT 6525456155 ③).
    expect(urlaubRestAnzeige(vorher, new Date("2027-02-02T09:00:00"), 24, {}).wert,
      "l'AFFICHAGE, lui, ne ment plus en attendant l'ouverture de la fiche").toBe(38);
    expect(urlaubRestAnzeige(vorher, new Date("2027-04-02T09:00:00"), 24, {}).wert, "U2 : sans avertissement, le report ne tombe pas").toBe(38);

    // ---- L'OUVERTURE DE LA FICHE EN 2027 (ce que fait désormais l'onglet) ----
    await verwaltungRepository.urlaubJahrUebernehmen(MA, 2027, "Verwaltung");

    const k = (await verwaltungRepository.uebersicht()).urlaubKonto[MA];
    expect(k.jahr, "la fiche est passée à l'année courante").toBe(2027);
    // Les trois nombres que l'écran affiche, lus par SES helpers.
    const anspr = urlaubAnspruchAnzeige(k, 24);
    const gen = urlaubGenommenEffektiv(k, {});
    const rest = urlaubRestAnzeige(k, new Date("2027-04-02T09:00:00"), 24, {});
    expect(anspr.wert).toBe(24);
    expect(gen.effektiv, "les six jours de janvier sont enfin comptés").toBe(6);
    expect(rest.unbekannt).toBe(false);
    // 30.10.2026 · QCM U1–U3 : lu après le 31.03.2027. Sans avertissement (U2) le report
    // vit encore : 24 + 20 − 6 = 38. Averti avant le 01.04, il tombe — mais les six jours
    // de janvier l'ont usé D'ABORD (U3) : 24 + 6 − 6 = 24, le droit 2027 reste entier.
    expect(rest.wert, "U2 : sans avertissement, 24 + 20 − 6").toBe(38);
    expect(urlaubRestAnzeige(k, new Date("2027-02-02T09:00:00"), 24, {}).wert).toBe(38);
    const averti = { ...k, uebertragHinweise: { 2027: "2027-01-20" } };
    expect(urlaubRestAnzeige(averti, new Date("2027-04-02T09:00:00"), 24, {}).wert, "U1+U3 : averti, le report tombe après avoir payé janvier").toBe(24);
    // Rien n'a disparu : l'année quittée garde ses quatre jours par écrit.
    expect(k.genommenJahre["2026"]).toBe(4);
  });

  it("l'écran qu'on rafraîchit ne fait pas grossir le Verlauf : une seule ligne de passage d'année", async () => {
    const MA = "P-Q22-ECRAN2";
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Verwaltung");
    await verwaltungRepository.urlaubVerbuchen({
      maId: MA, antragId: "A-Q22-ECRAN2", von: "2026-12-28", bis: "2027-01-08", akteur: "Verwaltung" });
    // Trois ouvertures de la même fiche dans la même année.
    const a = await verwaltungRepository.urlaubJahrUebernehmen(MA, 2027, "Verwaltung");
    const b = await verwaltungRepository.urlaubJahrUebernehmen(MA, 2027, "Verwaltung");
    const c = await verwaltungRepository.urlaubJahrUebernehmen(MA, 2027, "Verwaltung");
    expect(a.uebernommen).toBe(6);
    expect(b.uebernommen, "la poche est vide : la deuxième ouverture n'écrit rien").toBe(0);
    expect(c.uebernommen).toBe(0);
    expect(c.konto.genommen, "pas 12, pas 18 : les six jours ne se replient qu'une fois").toBe(6);
    const w = (await spurenFuer(MA)).filter((e) => e.aktion === "urlaub_jahreswechsel");
    expect(w.length, "n°158 : une ligne par FAIT, pas une par ouverture d'écran").toBe(1);
    expect(w[0].details.uebernommen).toBe(6);
  });
});

// ============================================================
//  ② LA CHAÎNE D'ÉCRAN — LE PASSE-PLAT ET L'APPEL
// ============================================================
describe("Q22 · la porte de première lecture est reliée à l'écran", () => {
  it("`hooks.js` expose `urlaubJahrUebernehmen`, à côté de `urlaubSpeichern`", () => {
    expect(HOOKS, "sans passe-plat, aucun écran ne peut appeler la porte")
      .toMatch(/urlaubJahrUebernehmen:\s*aktion\(\(maId, jahr, akteur, opts\) =>\s*verwaltungRepository\.urlaubJahrUebernehmen\(maId, jahr, akteur, opts\)\)/);   // 30.10.2026 · K1 (18-H1) : + `opts` (droit du contrat, faits)
    // `aktion(...)` invalide ["verwaltung"] : le solde affiché est celui d'APRÈS.
    const i = HOOKS.indexOf("urlaubJahrUebernehmen: aktion(");
    const j = HOOKS.indexOf("urlaubSpeichern: aktion(");
    expect(j, "les deux portes du compte d'Urlaub voisinent").toBeGreaterThan(-1);
    expect(Math.abs(i - j) < 900, "la porte de lecture est posée à côté de celle du formulaire").toBe(true);
  });

  it("l'onglet Urlaub l'appelle à l'ouverture d'une fiche restée sur l'année d'avant", () => {
    expect(JSX, "l'écran appelle la porte de première lecture").toContain("vw.urlaubJahrUebernehmen(");
    // La garde : seulement une fiche dont l'année est INFÉRIEURE à l'année courante.
    expect(JSX).toMatch(/\+k\.jahr >= jahr\) return;/);
    // L'année visée est l'année COURANTE, et le nom de qui regarde est passé
    // (n°227 : le compte ne bouge jamais sans un humain).
    expect(JSX).toMatch(/vw\.urlaubJahrUebernehmen\(maId, jahr, \(verlaufAkteur\(\) && verlaufAkteur\(\)\.name\) \|\| "System", kontoOpts\(maId\)\)/);   // 30.10.2026 · K1 (18-H1) : + le droit du contrat et les faits
    // 12.10.2026 · n°466 — l'appel est SORTI de l'effet dans `uebernehmen(maId)`,
    // pour qu'une panne se rejoue (l'effet ne dépend pas de `uebernahmeFehler`).
    // Ce qui est gardé ici ne change pas : l'année visée est l'année courante,
    // et le compte lu est celui de la fiche ouverte. Seul son nom a changé,
    // `dossierMa` devenant le paramètre `maId` que l'effet lui passe.
    expect(JSX).toMatch(/const jahr = now\.getFullYear\(\);[\s\S]{0,200}vw\.urlaubKonto\[maId\]/);
    expect(JSX, "l'effet passe la fiche ouverte").toContain("uebernehmen(dossierMa);");
  });

  it("une seule fois par fiche ET par année : la marque porte les deux", () => {
    expect(JSX, "la marque anti-double existe").toContain("uebernahmeGemacht");
    expect(JSX, "elle est nominative ET annuelle").toMatch(/const marke = `\$\{maId\}:\$\{jahr\}`/);
    // n°466 : la marque se RETIRE quand on redemande le geste, sinon le second
    // essai ne partirait pas — et la panne tiendrait jusqu'au rechargement.
    expect(JSX).toMatch(/if \(nochmal\) uebernahmeGemacht\.current\.delete\(marke\);/);
    expect(JSX).toMatch(/if \(uebernahmeGemacht\.current\.has\(marke\)\) return;/);
    expect(JSX).toMatch(/uebernahmeGemacht\.current\.add\(marke\);/);
  });

  it("pendant la bascule, l'écran ne montre PAS le solde de l'année d'avant", () => {
    // Le solde et le « Genommen » de la fiche attendent la reprise ; l'écran
    // NOMME l'attente au lieu d'afficher un chiffre qu'il sait faux.
    expect(JSX).toMatch(/\{tt\("Rest"\)\}: <b>\{wartet \? "…"/);
    expect(JSX).toMatch(/\{tt\("Genommen"\)\}: <b>\{wartet \? "…"/);
    expect(JSX, "l'attente est dite, pas muette")
      .toContain('tt("Jahreswechsel wird übernommen — der Saldo erscheint gleich.")');
    // « AVANT d'afficher le solde » : la condition se DÉRIVE du compte, elle
    // n'attend pas qu'un effet pose un drapeau — donc elle est vraie dès le
    // PREMIER rendu, celui-là même qui affichait le chiffre de l'année d'avant.
    expect(JSX).toMatch(/const wartet = \+k\.jahr > 0 && \+k\.jahr < now\.getFullYear\(\)/);
    // Et elle ne dure pas éternellement si la reprise échoue.
    expect(JSX).toMatch(/!uebernahmeFehler\[m\.id\]/);
    expect(JSX).toMatch(/\.catch\(\(\) => setUebernahmeFehler\(/);
  });
});
