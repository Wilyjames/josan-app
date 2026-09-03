// ============================================================
//  R06 · LA MATRICE EST RÉGLABLE, ET LA PORTE DU MOIS NE LIT PAS LE
//  RÉGLAGE.
//
//  CE QUI L'A FAIT NAÎTRE. Le Wortlaut §14.2 a fait entrer quatorze
//  domaines dans une seule table (`SCHREIB_BEREICHE`, roles.js l.526),
//  précisément pour qu'on puisse les LIRE à un seul endroit et les
//  RÉGLER pareil : « la règle d'accès et d'écriture […] peut être
//  changée par l'administrateur, le geschäftsführer ou le chef
//  d'équipe ». `darfSchreiben(bereich, drole, overrides)` porte ce
//  troisième argument exprès.
//
//  Deux consommateurs seulement le passent — le Wochenplan et le
//  Material (App.jsx l.2373 et l.2377, `darfSchreiben("plan",drole,
//  schreibRechte)`). Le Monatsabschluss, lui, pose la question sans lui,
//  aux DEUX étages :
//
//    src/modules/abschluss/repository.js l.23
//      const rolleFehler = (rolle) => (rolle && !darfSchreiben("abschluss", rolle)
//        ? "Nur Geschaeftsfuehrung, Lohnbuchhaltung und Administrator …" : null);
//    src/modules/abschluss/components/MonatsAbschluss.jsx l.42
//      const darfSchliessen = rechteDienst.darf("abschluss", drole || "");
//
//  Or fermer un mois, c'est figer la photo de la paie (A11 : « les
//  portes d'argent n'obéissent qu'aux profils autorisés »).
//
//  CE QUI EST MESURÉ — le TEXTE des deux fichiers, et la fonction
//  `darfSchreiben` exercée avec et sans surcharge. Aucun écran rendu.
//
//  LE SCÉNARIO, dans les deux sens.
//   ① La GF ajoute la Verwaltung au domaine `abschluss` (surcharge
//      ["master","chefin","lohn","verwaltung"]). L'écran, qui ne lit pas
//      la surcharge, garde le bouton CACHÉ pour la Verwaltung : le
//      réglage n'a aucun effet, et personne ne dit pourquoi.
//   ② Elle retire la Lohnbuchhaltung (surcharge ["master","chefin"]).
//      L'écran continuerait d'afficher le bouton, et surtout le DÉPÔT
//      accepte encore `rolle:"lohn"` : `darfSchreiben("abschluss","lohn")`
//      sans surcharge vaut `true`. Le mois se ferme quand même — la
//      décision d'un administrateur est annulée par un argument manquant.
//   ③ Et le refus, quand il tombe, MENT : il énonce trois profils fixes
//      (« Nur Geschaeftsfuehrung, Lohnbuchhaltung und Administrator »)
//      alors que la table est réglable et peut en nommer d'autres.
//
//  QUATRIÈME MESURE, le même fichier : `schliessen({ …, rolle = null })`
//  — la garde ne juge QUE l'appelant qui se nomme (l.23, « rolle &&
//  … »). Un appelant qui omet `rolle` ferme le mois sans être jugé.
//  L'audit G17 le dit lui-même en commentaire ; c'est une porte laissée
//  ouverte volontairement, elle revient donc à Wilfrid.
//
//  RÈGLE MÉTIER — oui pour ④ (une garde facultative est une décision).
//  Non pour ①-③ : la table dit qu'elle est réglable, et deux étages sur
//  trois ne lisent pas le réglage.
//
//  03.09.2026, nuit — CE QUI A ÉTÉ REMESURÉ ICI. ①-⑤ étaient déjà réparés
//  (les deux étages passent la surcharge). Restait ④/⑥, la garde
//  facultative. Comptage de TOUS les appels aux deux portes du mois dans
//  `src` : 114 appels, 15 nomment leur rôle, 99 ne le nomment pas — et les
//  99 sont TOUS dans des bancs (14 fichiers de test). En PRODUCTION il y a
//  exactement 2 appels, MonatsAbschluss.jsx l.74 (`schliessen`) et l.88
//  (`oeffnen`), et les deux passent `rolle: drole`. Deux conséquences :
//   · un garde-fou SAIN épingle ce fait — le jour où une source de l'app
//     ferme un mois sans se nommer, ce banc rougit ;
//   · ⑥ reste à Wilfrid, mais il ne mesure plus le TEXTE du dépôt
//     (`/rolle = null/`, qui pinçait l'écriture et non la porte : une garde
//     rendue obligatoire peut très bien garder ce défaut de paramètre). Il
//     mesure désormais LA PORTE, exercée : un appelant nu ferme le mois, et
//     un appelant nu ROUVRE un mois figé — c'est la seconde qui manquait.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, sep } from "node:path";
import { darfSchreiben, SCHREIB_BEREICHE } from "../../../lib/roles.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { abschlussRepository } from "../repository.js";

const REPO = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
const SCHIRM = readFileSync(new URL("../components/MonatsAbschluss.jsx", import.meta.url), "utf8");
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

const SRC = fileURLToPath(new URL("../../../", import.meta.url));
/** Les sources de PRODUCTION : un banc n'est pas l'app. */
const produktionsDateien = (wurzel = SRC, acc = []) => {
  for (const e of readdirSync(wurzel, { withFileTypes: true })) {
    if (e.name === "__tests__" || e.name === "node_modules") continue;
    const p = join(wurzel, e.name);
    if (e.isDirectory()) produktionsDateien(p, acc);
    else if (/\.jsx?$/.test(e.name) && !/\.test\.jsx?$/.test(e.name)) acc.push(p);
  }
  return acc;
};
/** L'objet passé à un appel — on lit jusqu'à l'accolade qui referme. */
const argument = (text, ab) => {
  let tiefe = 0;
  for (let j = ab; j < text.length; j++) {
    const c = text[j];
    if (c === "{") tiefe++;
    else if (c === "}" && --tiefe === 0) return text.slice(ab, j + 1);
  }
  return text.slice(ab);
};

/** La surcharge qu'un Administrator a le droit d'enregistrer (Wortlaut §14.2). */
const OHNE_LOHN = { abschluss: ["master", "chefin"] };
const MIT_VERWALTUNG = { abschluss: ["master", "chefin", "lohn", "verwaltung"] };
// Le mois COURANT : depuis Q15 le dépôt refuse un mois futur.
const MONAT = (() => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
})();

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("R06 · garde-fou du banc — les deux étages sont bien ceux-là", () => {
  // 02.09.2026 — décision de Wilfrid, les 245 : « la porte du mois lit le
  // réglage de la matrice (troisième argument de darfSchreiben /
  // rechteDienst.darf) aux deux étages ». Ces deux garde-fous PROTÉGEAIENT
  // l'ancienne règle : ils vérifiaient mot pour mot que la question était
  // posée SANS troisième argument. Ils ne sont pas supprimés — ils sont
  // retournés, et tiennent désormais le réglage en place aux deux étages.
  it("le dépôt pose la question AVEC la surcharge", () => {
    expect(REPO).toContain('darfSchreiben("abschluss", rolle, schreibRechte)');
  });
  it("l'écran aussi", () => {
    expect(SCHIRM).toContain('rechteDienst.darf("abschluss", drole || "", schreibRechte)');
  });
  it("SAIN — le domaine existe bien dans la table réglable, avec ses trois profils", () => {
    expect(SCHREIB_BEREICHE.abschluss.standard).toEqual(["master", "chefin", "lohn"]);
  });
  it("SAIN — la forme complète existe et vit : le Wochenplan lit la surcharge", () => {
    expect(APP).toContain('darfSchreiben("plan",drole,schreibRechte)');
  });
  it("SAIN — la surcharge fonctionne, elle : la fonction sait la lire", () => {
    expect(darfSchreiben("abschluss", "lohn")).toBe(true);
    expect(darfSchreiben("abschluss", "lohn", OHNE_LOHN)).toBe(false);
  });

  // 03.09.2026, nuit — LE FAIT QUI DÉSAMORCE ⑥ DANS L'APP D'AUJOURD'HUI.
  // La garde du dépôt est facultative (« rolle && … », repository.js l.38) :
  // qui n'annonce pas son rôle n'est pas jugé. Mesuré : 114 appels aux deux
  // portes dans `src`, 99 sans rôle — tous dans des bancs. En production il
  // n'y a QUE MonatsAbschluss.jsx, l.74 et l.88, et les deux se nomment. Le
  // trou existe donc dans le dépôt, mais aucune source de l'app ne le
  // traverse. Ce garde-fou tient ce fait : le jour où une porte de l'app
  // ferme ou rouvre un mois de paie sans se nommer, il rougit ici, avant
  // que Wilfrid ait tranché la question 17.
  it("SAIN — aucune source de l'app ne ferme ni ne rouvre un mois sans se nommer", () => {
    const nackt = [];
    for (const datei of produktionsDateien()) {
      const t = readFileSync(datei, "utf8");
      const re = /abschlussRepository\.(schliessen|oeffnen)\(\s*\{/g;
      let m;
      while ((m = re.exec(t))) {
        const arg = argument(t, re.lastIndex - 1);
        const zeile = t.slice(0, m.index).split("\n").length;
        if (!/\brolle\s*:/.test(arg)) {
          nackt.push(`${datei.slice(SRC.length).split(sep).join("/")}:${zeile} · ${m[1]}`);
        }
      }
    }
    expect(nackt, "une porte de l'app fige (ou lève) un mois de paie sans se nommer").toEqual([]);
  });
});

describe("R06 · le Monatsabschluss et la matrice réglable", () => {
  // RÉPARÉ le 02.09.2026 (décision de Wilfrid, les 245). Les deux étages
  // passent la surcharge : repository.js `rolleFehler(rolle, schreibRechte)`
  // et MonatsAbschluss.jsx `rechteDienst.darf("abschluss", drole || "",
  // schreibRechte)`. ①②③④⑤ sont redevenus des `it` ordinaires.
  it("① le dépôt juge la rôle CONTRE la surcharge enregistrée", () => {
    expect(REPO).toMatch(/darfSchreiben\(\s*"abschluss"\s*,\s*rolle\s*,/);
  });

  it("② l'écran cache le bouton selon la surcharge, pas selon la seule règle standard", () => {
    expect(SCHIRM).toMatch(/rechteDienst\.darf\(\s*"abschluss"[^)]*,[^)]*,/);
  });

  // ③ et ④ mesuraient `darfSchreiben` toute seule — deux appels de la même
  // fonction, l'un avec surcharge l'autre sans : ils ne pouvaient jamais être
  // égaux, et surtout ils ne touchaient jamais le dépôt. On mesure désormais
  // ce que la décision demande : LE DÉPÔT, exercé sur le magasin mémoire.
  it("③ un droit RETIRÉ par surcharge est refusé aussi au dépôt", async () => {
    // La GF retire la Lohnbuchhaltung du domaine. Sans troisième argument, le
    // dépôt calculait `darfSchreiben("abschluss","lohn")` → true et fermait le
    // mois quand même : la décision de l'administrateur était annulée.
    await expect(abschlussRepository.schliessen({
      monat: MONAT, akteur: "Lohn", rolle: "lohn", schreibRechte: OHNE_LOHN,
    })).rejects.toThrow(/schliessen einen Monat/);
    expect(await abschlussRepository.istGeschlossen(MONAT), "le mois est resté ouvert").toBe(false);
  });

  it("④ un droit AJOUTÉ par surcharge passe la porte du dépôt", async () => {
    // La Verwaltung n'est PAS dans la liste standard : sans surcharge, refus.
    await expect(abschlussRepository.schliessen({
      monat: MONAT, akteur: "Verwaltung", rolle: "verwaltung",
    })).rejects.toThrow(/schliessen einen Monat/);
    // Avec la surcharge que la GF a enregistrée, la porte s'ouvre.
    const a = await abschlussRepository.schliessen({
      monat: MONAT, akteur: "Verwaltung", rolle: "verwaltung", schreibRechte: MIT_VERWALTUNG,
    });
    expect(a.status).toBe("geschlossen");
  });

  it("⑤ le message de refus ne récite pas trois profils quand la table est réglable", async () => {
    expect(REPO).not.toContain("Nur Geschaeftsfuehrung, Lohnbuchhaltung und Administrator");
    // Il NOMME la liste effective — celle que l'administrateur a réglée.
    await expect(abschlussRepository.schliessen({
      monat: MONAT, akteur: "Lohn", rolle: "lohn", schreibRechte: OHNE_LOHN,
    })).rejects.toThrow(/Geschäftsführung/);
  });

  // ⑥ RESTE UN DÉFAUT CONSTATÉ, ET IL EST À WILFRID. Rendre la garde
  // obligatoire est une RÈGLE MÉTIER (question 17) que la consigne du 02.09
  // ne tranche pas : elle dit « la porte du mois lit le réglage de la
  // matrice », rien de plus. Le dépôt le dit lui-même (repository.js l.36) :
  // « la rolle reste FACULTATIVE […] elle n'est pas prise ici ».
  //
  // 03.09.2026, nuit — LA MESURE A CHANGÉ DE NATURE. L'ancienne règle,
  // `expect(REPO).not.toMatch(/rolle = null/)`, pinçait l'ÉCRITURE du dépôt
  // et non sa porte : une garde rendue obligatoire garderait très bien ce
  // défaut de paramètre (`rolle = null` puis refus quand il manque), et
  // cette mesure serait restée rouge sur une réparation juste. On exerce
  // maintenant les DEUX portes, avec des chiffres :
  //   entrée   schliessen({ monat: <mois courant>, akteur: "Skript" }) — pas
  //            de `rolle` ;
  //   sortie   aujourd'hui : { status: "geschlossen" } — le mois de paie est
  //            figé par un appelant que personne n'a jugé, et le même
  //            appelant nu ROUVRE ensuite un mois figé (`oeffnen`) ;
  //   attendu  si la garde devient obligatoire : le refus que reçoit déjà un
  //            profil non autorisé (« Nur … schliessen einen Monat »), et le
  //            mois reste dans l'état où il était.
  // Le jour où Wilfrid tranche « oui », ce `it.fails` devient un `it` et le
  // titre passe à « RÉPARÉ ». S'il tranche « non », il devient un test SAIN
  // qui épingle la porte volontairement ouverte.
  it.fails("⑥ la garde du dépôt n'est pas facultative — un appelant qui ne se nomme pas est jugé aussi", async () => {
    await expect(abschlussRepository.schliessen({ rolle: "master",
      monat: MONAT, akteur: "Skript",
    })).rejects.toThrow(/schliessen einen Monat/);
    expect(await abschlussRepository.istGeschlossen(MONAT), "le mois est resté ouvert").toBe(false);
    // L'autre porte lève le verrou d'un mois déjà figé : elle porte la même
    // garde facultative, et personne ne l'avait mesurée.
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "GF", rolle: "master" });
    await expect(abschlussRepository.oeffnen({ rolle: "master",
      monat: MONAT, akteur: "Skript", grund: "Korrektur",
    })).rejects.toThrow(/schliessen einen Monat/);
    expect(await abschlussRepository.istGeschlossen(MONAT), "le mois est resté fermé").toBe(true);
  });
});
