// ============================================================
//  BANC — RONDE DES AUDITS DU 04.09.2026, TERRITOIRE app-jsx
//
//  Les quatre règles de Proprietaire (04.09.2026, 13 h 30 – 14 h 15) :
//    (1) avant un acte irréversible ou très important, la boîte demande
//        « Bist du sicher ? » ET DIT que c'est irréversible ;
//    (2) toute tuile qui résume un objet s'ouvre ;
//    (3) tout champ de saisie est proportionné et porte son étiquette ;
//    (4) tout texte tient dans son cadre — tronqué ⇒ `title`.
//
//  POURQUOI CE BANC LIT LE TEXTE DES SOURCES et ne rend pas l'écran :
//  `src/legacy/App.jsx` est un module de 12 000 lignes dont chaque écran vit
//  au fond d'un composant à hooks (useState, useEffect, contexte de données).
//  Le monter pour vérifier qu'un `frage()` précède un `sSet(…, null)` coûterait
//  un faux décor complet — et prouverait le décor, pas la règle. Les bancs
//  n145 et n158 du dépôt lisent déjà le texte des sources pour cette raison
//  exacte : ce qui est vérifié ici, c'est l'ORDRE ÉCRIT (la question avant
//  l'acte) et la PRÉSENCE des mots que la personne lit à l'écran.
//
//  GlobalSearch / MaSearch, eux, sont assez petits pour être lus de la même
//  façon : leurs deux lignes tronquées sont nommées une à une.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { quelle } from "./_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const ICI = dirname(fileURLToPath(import.meta.url));
const src = (p) => readFileSync(join(ICI, "..", p), "utf8");

const APP = quelle();
const AUTH = src("AuthGate.jsx");
const GS = src("components/GlobalSearch.jsx");
const MS = src("components/MaSearch.jsx");

/** Les trois phrases que la maison reconnaît comme « irréversible »
 *  (audit A, §0.2). Aucune autre ne compte — « nur über ein Backup »
 *  n'en fait PAS partie, c'était justement le constat de l'audit. */
const IRREVERSIBEL = /unwiderruflich|kann nicht rückgängig gemacht werden|endgültig/i;
const PAPIERKORB_ODER_IRREVERSIBEL = new RegExp(IRREVERSIBEL.source
  + "|Gelöschtes liegt 30 Tage im Papierkorb und kann von Administrator\\/Geschäftsführung wiederhergestellt werden\\.", "i");

/** La fenêtre de code qui suit une ancre — assez large pour couvrir un
 *  `frage()` multiligne, assez courte pour ne pas mordre sur le geste suivant. */
function fenster(text, anker, laenge = 900) {
  const i = text.indexOf(anker);
  expect(i, `l'ancre « ${anker} » doit exister dans la source`).toBeGreaterThan(-1);
  return text.slice(i, i + laenge);
}

describe("règle (1) — l'argent ne part pas sans question, et la boîte dit l'irréversible", () => {
  // A2-1 · l'acte le plus lourd du fichier : toute la planification.
  it("« Gesamte Einsatzplanung entfernen? » porte le mot dans la BOÎTE, plus seulement dans le commentaire", () => {
    const f = fenster(APP, 'titel:tt("Gesamte Einsatzplanung entfernen?")');
    expect(f, "le mot à saisir reste exigé").toContain('wort:tt("LÖSCHEN")');
    expect(f.match(/details:[\s\S]*?wort:/)?.[0] || f).toMatch(IRREVERSIBEL);
  });

  // A2-2 · la cascade d'une Baustelle sur toute l'application.
  // 28.10.2026 (EXT-21, 3.5.5, Koordinator #30 6477569800 F5) : la Baustelle et
  // le jour vont au Papierkorb (20261030340000). « unwiderruflich » serait
  // faux ; la boîte dit à la place, par écrit, où va ce qui est supprimé et
  // qui peut le rendre. La règle (1) — la boîte dit le sort de la donnée —
  // reste gardée : sans l'une OU l'autre phrase, rouge.
  it("la suppression d'une Baustelle dit l'irréversible en plus du backup", () => {
    const f = fenster(APP, 'titel:tt("Baustelle wirklich vollständig löschen?")');
    expect(f).toMatch(PAPIERKORB_ODER_IRREVERSIBEL);
  });

  // A2-6 · le commentaire du code disait lui-même « ce qui part est de l'ARGENT ».
  it("waiseEntfernen (un taux horaire orphelin) nomme l'irréversible", () => {
    const f = fenster(APP, "const waiseEntfernen=async(id)=>");
    expect(f).toContain('wort:tt("LÖSCHEN")');
    expect(f).toMatch(IRREVERSIBEL);
  });

  // A2-3 / A2-5 / A2-7 · argent : chiffre d'affaires, majorations, bulletins.
  it.each([
    ['titel:tt("Rechnungsausgang-Datenbank entfernen?")', "la base d'import du chiffre d'affaires"],
    ['titel:tt("Zuschlag-Regel löschen?")', "une règle de majoration de salaire"],
    ['titel:tt("Diese Lohnabrechnung löschen?")', "un bulletin de paie stocké"],
  ])("%s — %s", (anker) => {
    expect(fenster(APP, anker)).toMatch(IRREVERSIBEL);
  });

  // A2-8 · l'incohérence relevée par l'audit : le frère `freigebenWoche` disait
  // « endgültig », les gestes de masse voisins ne le disaient pas.
  it("les trois libérations de fichiers du Speicher parlent le même allemand", () => {
    for (const t of ["AU-Dateien", "Lohnabrechnungs-Dateien", "ALLE empfangenen Upload-Dateien"]) {
      expect(APP, `« ${t} » doit annoncer l'irréversible dans son titre`)
        .toContain(`${t} endgültig löschen?`);
    }
  });

  // A2-4 · n°168 : le banc du dépôt épingle le TITRE « Mitarbeiter entfernen? ».
  // Il n'est pas touché — la phrase entre dans `details`, à côté de lui.
  it("le retrait d'un Mitarbeiter garde son titre historique ET gagne la phrase", () => {
    expect(APP, "n168 lit ce titre — il ne bouge pas").toContain('titel:tt("Mitarbeiter entfernen?")');
    expect(fenster(APP, 'titel:tt("Mitarbeiter entfernen?")')).toMatch(IRREVERSIBEL);
  });

  // A2-29 · le jumeau incohérent de `deleteAcc`.
  it("les DEUX écrans de gestion des accès disent « endgültig » (l'un le disait déjà)", () => {
    expect(APP).toContain("Diesen Zugang endgültig löschen?");            // modèle canonique
    expect(APP).toContain("Login-Zugang dieser Person endgültig löschen?"); // le jumeau, aligné
  });
});

describe("règle (1) — les gestes qui n'avaient AUCUNE question en ont une", () => {
  // A1-15 · une semaine déjà facturée redevenait ouverte d'un doigt.
  it("la clôture comptable d'une semaine se pose ET se défait par la boîte, motif obligatoire", () => {
    const f = fenster(APP, 'titel:tt("Abrechnung dieser Woche zurücksetzen?")', 700);
    expect(f).toContain('eingabe:{label:tt("Grund (Pflicht)"),pflicht:true}');
    expect(APP).toContain('titel:tt("Woche als abgerechnet markieren?")');
    // avec `eingabe`, frage() rend {ok,text} — jamais un booléen nu.
    expect(fenster(APP, 'titel:tt("Abrechnung dieser Woche zurücksetzen?")', 1200))
      .toContain("if(!(ab?(a&&a.ok):a))return;");
  });

  // A1-16 · un relevé d'heures qui alimente le Lohn.
  it("les Ist-Zeiten ne se refusent plus sans raison, ni ne se confirment sans question", () => {
    const ab = fenster(APP, 'titel:tt("Ist-Zeiten ablehnen?")', 700);
    expect(ab).toContain('eingabe:{label:tt("Grund (Pflicht)"),pflicht:true}');
    expect(ab).toContain("if(!a||!a.ok)return;");
    expect(ab, "le refus part avec son motif au dossier").toContain('st:"abgelehnt",motiv:');
    const ok = fenster(APP, 'titel:tt("Ist-Zeiten bestätigen?")', 700);
    expect(ok).toContain("gefahr:true");
    // La fenêtre s'ouvre SUR le titre, donc à l'intérieur du `frage({` : ce que
    // l'on lit ici, c'est la fermeture `}))return;` — la sortie anticipée — PUIS
    // l'écriture. L'ordre « question d'abord » est exactement cette séquence.
    expect(ok, "la question précède l'écriture").toMatch(/\}\)\)return;[\s\S]*?setIst\(/);
  });

  // A1-17 + décision de session (§F) · un Antrag déjà tranché.
  it("un Antrag genehmigt puis storniert passe deux fois par la boîte", () => {
    // 11.09.2026 - la fenetre passe de 700 a 1400 signes : le commentaire qui
    //  explique pourquoi la phrase de la question depend desormais du TYPE de
    //  l Antrag (un Vorschuss ne recredite aucun jour de conge) s intercale
    //  entre le titre et le champ obligatoire. Ce que le banc garde n a pas
    //  change : la question, son motif obligatoire, puis l ecriture.
    const st = fenster(APP, 'titel:tt("Genehmigten Antrag stornieren?")', 1400);
    expect(st).toContain('eingabe:{label:tt("Grund (Pflicht)"),pflicht:true}');
    // 16.10.2026 · BUGS-947 · L01 — CETTE ANCRE EPINGLAIT UNE LISTE
    // D'ARGUMENTS FERMEE. L'ecriture a gagne un TROISIEME argument, le motif
    // que la question rend obligatoire juste au-dessus : `setStatus(a.id,
    // "storniert",(r.text||"").trim())`. Exiger `setStatus(a.id,"storniert")`
    // mot pour mot revenait donc a interdire que le motif saisi arrive a
    // destination — l'inverse de ce que ce banc veut.
    // Le FAIT garde : apres la question et son motif obligatoire, le statut
    // storniert est ecrit. On le derive des DEUX PREMIERS arguments, et on
    // laisse la porte en ajouter d'autres.
    expect(st, "le statut storniert n'est plus ecrit apres la question")
      .toMatch(/setStatus\(a\.id,"storniert"[,)]/);
    const ge = fenster(APP, 'titel:tt("Antrag genehmigen?")', 1400);
    expect(ge, "décision importante mais révisable : pas de mot d'irréversibilité")
      .not.toMatch(IRREVERSIBEL);
    expect(ge).toContain('setStatus(a.id,"genehmigt")');
  });

  // A1-14 · le justificatif qui sert à la paie.
  it("un Leistungsnachweis ne s'efface plus sur un « entfernen » nu", () => {
    const f = fenster(APP, 'titel:tt("Leistungsnachweis entfernen?")', 700);
    expect(f).toContain('wort:tt("LÖSCHEN")');
    expect(f).toMatch(IRREVERSIBEL);
    // 30.10.2026 · K1-FILEINDEX — ANCRE DÉPLACÉE, PAS DÉSARMÉE : le fichier part
    // par `dateiEntfernen` (lib/files.js), qui emporte aussi sa ligne d'index.
    expect(f, "la question vient AVANT la destruction du fichier")
      .toMatch(/\}\)\)return;[\s\S]*?dateiEntfernen\(rec\.fileId\)/);
  });

  // A1-39 · dignité : couper l'accès de quelqu'un à la seconde même.
  it("les DEUX écrans qui réinitialisent un mot de passe demandent d'abord", () => {
    const n = APP.split('titel:tt("Passwort zurücksetzen?")').length - 1;
    expect(n, "resetPw existe en deux exemplaires — les deux sont gardés").toBe(2);
    const f = fenster(APP, 'titel:tt("Passwort zurücksetzen?")', 700);
    expect(f).toContain("gefahr:true");
    expect(f, "la question précède l'appel serveur")
      .toMatch(/\}\)\)return;[\s\S]*?callAdmin\(\{action:"resetPassword"/);
  });

  // A1-37 · dignité : le visage de quelqu'un, sur trois portes.
  it("le retrait d'une photo de profil demande, sur ses deux implémentations", () => {
    const n = APP.split('titel:tt("Profilfoto entfernen?")').length - 1;
    expect(n, "Mein Konto + la Disposition (delFoto sert deux écrans)").toBe(2);
    expect(fenster(APP, 'titel:tt("Profilfoto entfernen?")', 600))
      .toMatch(/\}\)\)return;[\s\S]*?sSet\("foto:"/);
  });

  // A1-38 · une ligne de matériel planifié partait sur un « × » de 18 px.
  it("« Position löschen? » nomme l'article et sa quantité, sur les deux tables", () => {
    const n = APP.split('titel:tt("Position löschen?")').length - 1;
    expect(n, "EinsatzplanDetail (delMat) + Materialplanung").toBe(2);
    const f = fenster(APP, 'titel:tt("Position löschen?")', 600);
    expect(f, "la boîte nomme l'objet, elle ne dit pas « êtes-vous sûr ? » dans le vide")
      .toContain("clean(m.name)");
  });

  // A2-27 · le jour vidé d'une Baustelle.
  it("la boîte « Diese Schicht wirklich löschen? » dit que le jour ne revient pas", () => {
    expect(fenster(APP, "setLoeschFrage({bi,d,titel,", 900)).toMatch(PAPIERKORB_ODER_IRREVERSIBEL);   // 28.10.2026, voir plus haut
  });

  // A2-28 · « Nur über ein Backup » n'est pas l'un des trois mots.
  it("le retrait d'un article d'inventaire ajoute la phrase à côté du backup", () => {
    const f = fenster(APP, 'zeilen.push(tt("Nur über ein Backup wiederherstellbar."));', 400);
    expect(f).toMatch(IRREVERSIBEL);
  });
});

describe("règle (2) — les tuiles du Cockpit s'ouvrent", () => {
  it("Kpi accepte une destination facultative et devient alors une vraie cible", () => {
    const f = fenster(APP, "function Kpi({l,v,c,ic,onOpen,zu,q,offen})", 600);
    expect(f).toContain('role:"button"');
    expect(f).toContain("tabIndex:0");
    expect(f, "Entrée ET Espace — un bouton au clavier répond aux deux")
      .toContain('ev.key==="Enter"||ev.key===" "');
    expect(f, "sans destination, la tuile reste exactement ce qu'elle était")
      .toContain(':{className:"kpi"}');
  });

  it("« Offene Anträge » mène à son écran ; « Neue Mitteilungen » retiré (ordre de Proprietaire 08.11 23:52Z : Team remplace Mitteilungen)", () => {
    expect(APP).toMatch(/Kpi l="Offene Anträge"[^/]*onOpen=\{\(\)=>goto\("antr"\)\}/);
    expect(APP).not.toMatch(/Kpi l="Neue Mitteilungen"/);
    expect(APP).not.toMatch(/goto\("msgs"\)/);   // aucune tuile ne mène plus à l'ancien écran : Team › Postfach le porte
  });

  it("chaque ligne de WARNUNGEN & KONFLIKTE est cliquable et porte son écran", () => {
    const f = fenster(APP, 'className="warnrow klickbar"', 500);
    expect(f).toContain('role="button"');
    expect(f).toContain("tabIndex={0}");
    expect(f, "le texte entier au survol — règle (4) au passage").toContain("title={w.t}");
    expect(f).toContain('ev.key==="Enter"||ev.key===" "');
    // Les avertissements qui nomment un objet portent un `ziel` ; celui qui n'en
    // a pas (l'anniversaire) s'ouvre au moins en lecture, jamais dans le vide.
    const o = fenster(APP, "const oeffneWarnung=async(w)=>", 400);
    expect(o).toContain("goto(w.ziel.view");
    expect(o).toContain('okLabel:tt("Schließen")');
    expect(APP.split('ziel:{view:"').length - 1, "dix familles d'avertissement nommées")
      .toBeGreaterThanOrEqual(10);
    // La SEULE ligne sans destination est l'anniversaire — un fait, pas un objet.
    expect(APP).toMatch(/🎂 Heute hat \$\{m\.name\|\|tt\("eine Person ohne Namen"\)\} Geburtstag/);
  });
});

describe("règle (3) — les champs sont à leur mesure et portent leur nom", () => {
  it("les largeurs inventées en px ont laissé la place aux largeurs nommées", () => {
    expect(APP, "l'adresse de départ ne rapetisse plus la police de la maison")
      .not.toContain('style={{minWidth:130,fontSize:"var(--fs-xs)",padding:"5px 7px"}}');
    expect(APP, "von/bis des Zuschläge : 74 px inventés → w-zeit")
      .not.toContain('style={{width:74}}');
    expect(APP, "les deux von/bis des Ist-Zeiten : 70 px → w-zeit")
      .not.toContain('style={{width:70}} defaultValue=');
  });

  it.each([
    ['aria-label={tt("Startadresse")}', "l'adresse de départ manuelle"],
    ['aria-label={tt("von")}', "l'heure de début"],
    ['aria-label={tt("bis")}', "l'heure de fin"],
    ['aria-label={tt("Betrag € netto")}', "le montant € des Finanzen"],
  ])("%s — %s", (anker) => {
    expect(APP).toContain(anker);
  });

  it("les trois champs de l'écran de connexion se nomment", () => {
    for (const l of ["E-Mail", "Passwort", "Neues Passwort"]) {
      expect(AUTH, `« ${l} » n'avait que son placeholder`).toContain(`aria-label={tt("${l}")}`);
    }
  });

  it("les deux barres de recherche se nomment", () => {
    expect(GS).toContain('aria-label={tt("Suche in der ganzen App")}');
    expect(MS).toContain('aria-label={tt("Suchen")}');
  });
});

describe("règle (4) — ce qui est tronqué se laisse lire", () => {
  it.each([["GlobalSearch", GS], ["MaSearch", MS]])(
    "%s : titre et sous-titre du résultat portent leur `title`",
    (_nom, quelle) => {
      const ellipsen = quelle.match(/textOverflow: "ellipsis"/g) || [];
      expect(ellipsen.length, "deux lignes tronquées par résultat").toBe(2);
      expect(quelle).toContain("<b title={r.titel}");
      expect(quelle).toContain('title={r.art + (r.sub ? " · " + r.sub : "")}');
    },
  );
});
