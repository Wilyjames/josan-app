// ============================================================
//  i18n — les mots qui NAISSENT dans la logique.
//
//  i18n.coverage.test.js ne lit que les fichiers .jsx. Or l'écran affiche
//  très souvent `tt(variable)` : le mot vient alors d'un logic.js et
//  échappe entièrement au contrôle. Résultat mesuré : un utilisateur
//  français lisait « Tankbeleg fehlt noch » et « Nicht bestätigte Stunden
//  werden bezahlt… » en allemand, au milieu d'un écran traduit.
//
//  Ce test ferme le trou : tout label / statut / motif écrit dans un
//  fichier de logique doit exister dans les cinq langues.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";
import auto from "../i18n.auto.js";

const LANGUES = ["fr", "en", "tr", "pl", "ro"];

/** Fichiers qui ÉCRIVENT un enregistrement (notification, message, données
 *  de démonstration). Leur texte est figé dans le KV au moment de l'écriture :
 *  le traduire ici ne retraduirait pas l'historique. Cela demande de stocker
 *  une clé + des paramètres, pas une phrase — chantier à part, hors de ce test. */
const ECRITURE = /(repository|demodata|ereignisse|management|rechnung|errorlog|brand|klaerung)\.js$/i;

/** Sigles internes, identiques dans toutes les langues. */
const SIGLES = new Set(["LNM", "LN", "AZK", "TÜV", "PIN", "KW"]);

const champs = /(?:label|titel|text|hinweis|grund|wort|kurz|desc)\s*:\s*"([^"]{3,})"/g;
const dictionnaire = /^\s*[a-z_]+:\s*"([^"]{3,})",?\s*$/gm;

// OUTILLAGE DE SEMIS — HORS PERIMETRE, ET DIT COMME TEL.
// `saat.js` / `SaatPanel.jsx` fabriquent des donnees de VERIFICATION : des
// noms propres (Alpha, Bravo…), une adresse de chantier fictive, et un
// panneau qui n'apparait qu'avec `?saat=1` dans l'URL. Aucun utilisateur ne
// les voit en exploitation normale.
//
// Les exclure n'affaiblit pas I6 : « Alpha » n'est pas un mot a traduire, et
// le banc le signalait uniquement parce que ses regex attrapent tout champ
// minuscule suivi d'une chaine. Le vrai risque serait une exclusion LARGE et
// muette — d'ou deux noms de fichiers en dur, qui sautent aux yeux le jour ou
// quelqu'un voudrait y ranger de l'ecran veritable.
const SAAT_DATEIEN = ["saat.js", "SaatPanel.jsx"];
const istSaatWerkzeug = (f) => SAAT_DATEIEN.some((n) => String(f).endsWith(n));

// LE WORTLAUT D'UN IMPRIMÉ QUI N'EST PAS DE LA MAISON — 29.09.2026, update 5.
//
// `lib/lnwVordruck.js` ne contient QUE le texte imprimé sur deux formulaires
// d'éditeurs tiers : le `Tagesnachweis/-Protokoll Personal` de DB
// Fahrwegdienste (`FB B1-02-01`) et le `Leistungsnachweis` InfraGO (feuille
// `SiLei`), relevés le 28.09 dans `docs/UPDATES-13/D6-D11-lnw-matrices.md`.
//
// Ce ne sont ni des libellés d'écran, ni des statuts, ni des motifs — les
// trois choses que ce banc protège. Ce sont les CASES D'UN PAPIER
// CONTRACTUEL. Écrire « Justificatif de prestation - n° : » à la place de
// `Leistungsnachweis - Nr.:` sur une feuille qui part chez le donneur d'ordre
// ne serait pas une traduction : ce serait un autre document, et le
// destinataire ne retrouverait pas ses cases.
//
// L'exclusion est ÉTROITE par construction, et c'est la seule raison pour
// laquelle elle est acceptable : un fichier entier dont l'en-tête dit, en
// toutes lettres, qu'il ne porte rien d'autre que cette reproduction. Tout
// texte que la MAISON adresse à quelqu'un — refus, manque, avertissement —
// vit dans `lib/lnw.js` ou `lib/kunden.js` et reste sous ce banc.
const VORDRUCK_DATEIEN = ["lnwVordruck.js"];
const istFremderVordruck = (f) => VORDRUCK_DATEIEN.some((n) => String(f).endsWith(n));

// LE REGISTRE DES ANCRES DE LA PHASE C — 29.09.2026, mesuré à la fusion de P2.
//
// `modules/phasec/anker.js` est la liste des PRISES que les recettes du
// registre F7 visent (clause 232) : un nom d'écran, une zone, une étape de
// recette — écrits EN FRANÇAIS, pour le banc et pour qui lit le registre.
// Aucun de ces textes ne passe par `tt()`, aucun n'est peint : l'écran peint
// l'ancre `data-anker`, jamais sa description. Le banc les prenait pour des
// libellés allemands (« LNW-Vorbereitung (onglet) », « L'hôte des panneaux de
// la phase C ») parce que sa règle attrape toute clé minuscule suivie d'une
// chaîne. Les traduire en cinq langues n'aurait rien protégé.
//
// Étroite comme les deux autres : UN fichier, nommé avec son dossier — un
// autre « anker.js » de la maison resterait sous ce banc.
const REGISTRE_DATEIEN = [path.join("phasec", "anker.js")];
const istAnkerRegister = (f) => REGISTRE_DATEIEN.some((n) => String(f).endsWith(n));

// LE WORTLAUT D'UNE LETTRE QUI NOUS EST ADRESSÉE — 01.10.2026, mission G1.
//
// `lib/audit/db-anforderungen.js` porte les dix-sept exigences de la lettre de
// la Deutsche Bahn du 29.09, reprises dans leur langue et dans leurs termes,
// plus les quatre mots d'état de la matrice preuve contre exigence. Ce ne sont
// ni des libellés d'écran, ni des statuts montrés à un Mitarbeiter, ni des
// motifs de refus : c'est le texte d'un donneur d'ordre, cité pour que la
// déclaration du 13.10 puisse se mesurer contre lui. « Einhaltung des
// Arbeitszeitgesetzes » traduit en polonais ne protégerait personne et
// répondrait à côté : l'auditeur relit SA phrase, pas la nôtre.
//
// MESURÉ, et c'est ce qui rend l'exclusion étroite : les dix-sept exigences ne
// sont DÉJÀ plus concernées, leur champ ayant été renommé « anforderung » le
// même jour parce que ce ne sont pas des titres. Ce que cette exclusion couvre
// encore, mesuré en la retirant une fois : les quatre mots d'état de la matrice
// (« Im System nachweisbar » et les trois autres) et deux descriptions de
// preuve. Sa condition de sortie est écrite : le jour où un écran rendra cette
// matrice, ces six textes deviendront des libellés d'écran et repasseront sous
// ce banc ; la mission qui posera cet écran posera leurs traductions.
const DB_BRIEF_DATEIEN = [path.join("audit", "db-anforderungen.js")];
const istDbBrief = (f) => DB_BRIEF_DATEIEN.some((n) => String(f).endsWith(n));

// LA PIÈCE QUE NOUS ADRESSONS À UN AUDITEUR — 07.10.2026, K3, concept DB R16.
//
// `lib/dokument/nachweisPaketDokument.js` compose le PDF du Nachweis-Paket.
// Ses neuf titres de section (« Stückliste », « Erklärte Lücken », « Gelesener
// Umfang », « Was dieses Paket belegt »…) encadrent des phrases qui viennent
// du MANIFESTE — `PAKET_LUECKEN` et `PAKET_AUSSAGE` de `nachweisPaket.js` — et
// celles-là sont allemandes et FIXES parce qu'elles sont le texte juridique du
// paquet : « Prüfsumme weicht vom Stand bei Ablage ab » ou « Die inhaltliche
// Richtigkeit eines Dokuments » ne se traduisent pas sans changer ce que la
// pièce affirme.
//
// POURQUOI TRADUIRE LES TITRES SERAIT PIRE QUE DE NE PAS LES TRADUIRE : on
// obtiendrait un document à DEUX langues — des en-têtes français au-dessus de
// phrases allemandes — dont aucune ne ferait foi. C'est le pendant exact de
// `db-anforderungen.js` ci-dessus, dans l'autre sens : là, l'auditeur relit SA
// phrase ; ici, il relit la NÔTRE, et elle doit être d'une seule venue.
//
// ÉTROITE, comme les trois autres : UN fichier, qui ne porte que la
// composition de cette pièce. Tout ce que la maison dit À L'ÉCRAN du paquet —
// le libellé du bouton, le compte des lacunes, le message d'échec — vit dans
// `AkteAnsicht.jsx`, passe par `tt()`, et reste sous les deux bancs.
//
// SA CONDITION DE SORTIE EST ÉCRITE : le jour où le Nachweis-Paket devra
// sortir dans la langue de son destinataire, ce n'est pas cette exclusion
// qu'il faudra lever d'abord, mais le MANIFESTE qu'il faudra rendre
// traduisible — une clé et des paramètres au lieu d'une phrase. Ce
// chantier-là emportera ce fichier avec lui.
const PAKET_DATEIEN = [path.join("dokument", "nachweisPaketDokument.js")];
const istNachweisPaket = (f) => PAKET_DATEIEN.some((n) => String(f).endsWith(n));

// LA PARTIE PURE D'UN OUTIL DE LIGNE DE COMMANDE, 08.10.2026, chaîne 13.
//
// `lib/dispo/kw41Loeschplan.js` (clause 515) calcule le plan de suppression
// de la KW 41 ; ses seuls lecteurs sont l'outil `scripts/dispo/kw41-loeschen.mjs`,
// qui imprime ses motifs `grund` dans la console de qui le lance, et le banc
// 515. Aucun écran ne l'importe, aucun de ses textes ne passe par `tt()`. Ses
// motifs sont écrits en français à l'intention de l'opérateur, avec les mots
// de la maison (« Fahrt », « Baustelle ») : le banc les prenait pour des
// libellés allemands parce que sa règle attrape tout champ `grund` qui
// commence par une majuscule. C'est la règle que ce banc applique déjà aux
// scripts, qu'il ne lit pas : le fichier est rangé dans `src/lib` seulement
// pour que le banc 515 le lise sans base.
//
// ÉTROITE comme les autres : UN fichier, nommé avec son dossier. SA CONDITION
// DE SORTIE : le jour où un écran importera ce plan pour le montrer, ses
// motifs deviendront des textes d'écran et repasseront sous ce banc.
const OUTIL_DATEIEN = [path.join("dispo", "kw41Loeschplan.js")];
const istKommandozeilenWerkzeug = (f) => OUTIL_DATEIEN.some((n) => String(f).endsWith(n));

function fichiersLogique(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "__tests__" ? [] : fichiersLogique(f);
    return e.name.endsWith(".js") && !ECRITURE.test(f) && !istSaatWerkzeug(f) && !istFremderVordruck(f)
      && !istAnkerRegister(f) && !istDbBrief(f) && !istNachweisPaket(f) && !istKommandozeilenWerkzeug(f) ? [f] : [];
  });
}

function vocabulaireDeLaLogique() {
  const src = path.resolve(process.cwd(), "src");
  const trouves = new Map(); // texte → fichier
  for (const f of [...fichiersLogique(path.join(src, "modules")), ...fichiersLogique(path.join(src, "lib"))]) {
    const code = fs.readFileSync(f, "utf8");
    for (const re of [champs, dictionnaire]) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(code))) {
        const t = m[1];
        if (!/^[A-ZÄÖÜ]/.test(t)) continue;      // pas une phrase affichée
        if (/^\d/.test(t) || SIGLES.has(t)) continue;
        if (t.includes("${") || t.includes("://")) continue;
        if (t.endsWith(": ") || t.endsWith("— ")) continue; // préfixe d'enregistrement
        if (!trouves.has(t)) trouves.set(t, path.relative(src, f));
      }
    }
  }
  return trouves;
}

describe("i18n — le vocabulaire né dans la logique", () => {
  const vocabulaire = vocabulaireDeLaLogique();

  it("le balayage trouve bien du vocabulaire à contrôler", () => {
    expect(vocabulaire.size).toBeGreaterThan(100);
  });

  for (const langue of LANGUES) {
    it(`${langue} : aucun mot de logique ne reste en allemand`, () => {
      const manquants = [...vocabulaire.entries()]
        .filter(([t]) => !auto[langue][t])
        .map(([t, f]) => `${f}: ${t}`);
      expect(manquants).toEqual([]);
    });
  }

  it("les deux textes qui sortaient en allemand à l'écran sont traduits", () => {
    // MonatsAbschluss.jsx affiche tt(p.hinweis), NotificationCenter.jsx tt(n.titel)
    expect(auto.fr["Nicht bestätigte Stunden werden bezahlt, ohne dass jemand sie bestätigt hat."])
      .toBe("Des heures non confirmées seront payées sans que personne ne les ait confirmées.");
    expect(auto.tr["Tankbeleg fehlt noch"]).toBe("Yakıt fişi hâlâ eksik");
  });
});
