// ============================================================
//  GATE SWEEP DES PORTES DE REPOSITORY — le bloc BF du cahier, au banc.
//
//  POURQUOI CE FICHIER EXISTE (ordre de Wilfrid, 11.09.2026). Le cahier
//  V10 (docs/AUTOPILOT/VT2609/CAHIER-V10-14-TAGE.md, §16 bloc BF) nomme un
//  « Gate Sweep des 604 Repository Gates » et ses onze contrôles. Jusqu'à
//  ce jour il n'existait NULLE PART : ni dans src/, ni dans un banc, ni à
//  l'écran. La sonde du profil master le disait en toutes lettres
//  (scripts/v10/schirm/proben/rz-frei-master.schirm.mjs, geste du 07.10 :
//  « aucun composant ne porte 604 portes … non tentés »). Un contrôle que
//  personne ne peut ni jouer ni lire n'est pas un contrôle : c'est une
//  phrase dans un document. Wilfrid a tranché : les deux registres du
//  cahier doivent EXISTER et se LIRE À L'ÉCRAN, dans l'app, par le Master.
//
//  CE QUE CE BANC FAIT. Il énumère les PORTES de la maison — les méthodes
//  des objets `xxxRepository` (et `abwesenheitTor`) exportés par src/ —, et
//  pour chacune il évalue les onze contrôles du bloc BF sur ce que la
//  SOURCE dit, jamais sur une intention. Chaque contrôle rend « gruen »,
//  « rot » ou « ohne » (sans objet) AVEC la ligne de source qui le prouve :
//  un vert sans ligne n'aurait pas plus de valeur que la phrase du cahier.
//
//  IL NE DEVINE RIEN, ET IL LE DIT. Un contrôle lit un IDIOME de la maison
//  (darfSchreiben, monatsTor, logEreignis, melde, sSet…). Il mesure donc ce
//  qui est ÉCRIT, pas ce qui est vrai à l'exécution — la différence est la
//  leçon « un banc n'est pas un navigateur ». Le rouge d'un contrôle est
//  une QUESTION posée à la porte, pas une condamnation ; le vert est une
//  preuve textuelle, pas une quittance de comportement.
//
//  LE FICHIER PRODUIT EST LA MÉMOIRE. `src/diagnose/gate-sweep.json` est
//  relu au début de chaque course : une porte qui PERD un contrôle déjà
//  vert fait rougir le banc, et le fichier n'est alors PAS réécrit — sinon
//  la régression s'effacerait elle-même à la course suivante. Le fichier
//  est aussi ce que l'écran Diagnose affiche (import statique) : rien n'est
//  calculé dans le navigateur.
//
//  LE DÉCOUPAGE DE LA SOURCE N'EST PAS RECOPIÉ ICI. Il vient de l'outil de
//  la garde G8 (scripts/v10/gardes/g8-bildschirm-je-tuer.mjs), éprouvé
//  depuis le 04.09 : deux vérités sur la même source, c'est une de trop.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync, existsSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  repositoriesVon, schreibt, nacktAlle, methodenVonObjekt,
} from "../../scripts/v10/gardes/g8-bildschirm-je-tuer.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..");
const SRC = join(RACINE, "src");
const ZIEL = join(SRC, "diagnose", "gate-sweep.json");

// Les onze contrôles du bloc BF, dans l'ordre du cahier.
export const KONTROLLEN = [
  "GOOD ACTOR", "WRONG ACTOR", "LIVE RIGHT REMOVED", "CLOSED MONTH",
  "MISSING REASON", "STALE VERSION/CAS", "DOUBLE CLICK", "IDEMPOTENCE",
  "AUDIT", "NOTIFICATION", "RÜCKWEG",
];

// ------------------------------------------------------------
//  LES IDIOMES DE LA MAISON — ce que chaque contrôle CHERCHE dans la
//  source. Chacun est un mot que le dépôt écrit vraiment ; aucun n'est
//  inventé pour ce banc.
// ------------------------------------------------------------
const IDIOM = {
  // QUI AGIT — jamais le sujet du geste. `maId` dit sur QUI on écrit ;
  // `akteur`, `rolle`, `bearbeiter`, `schreibRechte` disent QUI écrit. La
  // nuance est tout le contrôle : une porte qui ne reçoit que le sujet ne
  // sait pas de qui elle tient son ordre.
  akteur: /\b(akteur|akteurName|akteurRolle|rolle|drole|rollen|bearbeiter|bearbeiterName|benutzer|wer|werName|absender|autor|ersteller|schreibRechte|schreibRecht|angemeldet)\b/,
  // Le refus de droit, écrit avant le magasin. La maison a une famille
  // entière de gardes nommées : …RechtFehler, …RolleFehler, …RolleWache,
  // rollenWache(Geregelt), rollenSperre, idUndRecht — toutes lisent la
  // matrice de lib/roles.js, aucune ne recopie une liste de profils.
  recht: /\b(?:[a-zA-Z]*(?:RechtFehler|RolleFehler|RolleWache|RollenWache|RollenSperre)|rolleFehler|rollenWache|rollenWacheGeregelt|rollenSperre|idUndRecht|darfSchreiben|schreibRollen|zugriffVerweigert|istAdmin|darfDokumentRegel|darfRechteAendern|maAnsichtSchreibrecht|nurMaster)\s*\(|\b(?:SCHREIB_BEREICHE|MA_ANSICHT_SPERRWORT|[A-Z][A-Z_]*_SCHREIBT)\b/,
  // Le verrou du mois de paie clos : monatsTor, monatsWache,
  // monatSperrePruefen, istGeschlossen, et les verrous de libération.
  monat: /\b(?:monats?(?:Tor|Wache|Sperre)[a-zA-Z]*|monatSperrePruefen|istGeschlossen|monatGeschlossen|geschlossenFehler|freigabeSperre|dokumentSperre|klaerungSperre)\s*\(|\babschlussRepository\s*\.\s*(?:fuerMonat|list)\s*\(/,
  // La matière qu'un mois clos gèle : une date, un mois, un montant.
  monatsStoff: /\b(monat|datum|zeitraum|betrag|stunden|lohn|kosten|vorschuss|abzug|zuschlag)\b/i,
  // Le motif obligatoire. Forme dominante de la maison : `if (!clean(grund))
  // throw new Error("Grund ist Pflicht")` — 91 fois — plus les gardes
  // nommées (…GrundWache, …grundFehler).
  grundFeld: /\b[a-zA-Z]*[Gg]rund\b/,
  grundPflicht: /!\s*(?:clean\s*\(|String\s*\(|\s)*[a-zA-Z]*[Gg]rund\b|\b[a-zA-Z]*(?:GrundWache|GrundFehler|grundFehler)\s*\(/,
  // …et le MESSAGE que la maison écrit, lu sur la ligne brute (la mesure
  // neutralise les chaînes : sans cette seconde passe, 66 refus nommés
  // « Grund ist Pflicht » resteraient invisibles).
  grundText: /Grund (?:ist Pflicht|fehlt|erforderlich)/,
  // L'écriture qui porte la version (storage.js : `versionen`, KOLLISION).
  sSet: /\bsSet\s*\(/,
  // Une écriture qui ne passe PAS par le magasin versionné.
  fremdeSchreibung: /(\.setItem\s*\(|supabase\s*\.\s*from\([^)]*\)\s*\.\s*(insert|update|upsert|delete))/,
  // LA MARQUE D'UNE ÉCRITURE, MESURÉE. La garde G8 PRÉSUME qu'une méthode
  // écrit dès que son nom ne dit pas « lecture » — bonne règle pour elle
  // (devant le doute, une garde accuse), mauvaise ici : les onze contrôles
  // portent tous sur l'ÉCRITURE, et accuser une lecture de ne pas tracer
  // serait un rouge d'outil. On exige donc la marque : un magasin touché,
  // une trace, une cloche ou un appel serveur, quelque part dans le corps.
  schreibMarke: /\bsSet\s*\(|\.setItem\s*\(|\bdualSchreiben\s*\(|\.rpc\s*\(|\.from\s*\([^)]*\)\s*\.\s*(?:insert|update|upsert|delete)|\blogEreignis\s*\(|\bmelde\s*\(|\bsende\s*\(|\bschreibungVormerken\s*\(/,
  // La relecture de l'état, puis le refus, avant d'écrire.
  liestZustand: /\b(await\s+sGet\s*\(|await\s+kv\s*\.|await\s+this\s*\.|await\s+[a-zA-Z]+Repository\s*\.)/,
  refus: /(throw\s+new\s+Error\s*\(|return\s+\{\s*ok\s*:\s*false)/,
  // Un identifiant stable : un rejeu remplace au lieu d'empiler.
  kennung: /(\buid\s*\(\)|crypto\s*\.\s*randomUUID|clientRequestId|\bid\s*:|findIndex\s*\(|\.id\s*===|\bupsert\b)/,
  // La trace au journal universel.
  spur: /\b(logEreignis\s*\(|spure\s*\(|[A-Za-z]+Spur\s*\()/,
  // La cloche.
  meldung: /\b(?:melde|sende|sendeAlle|benachrichtige|zuweisungStatusNotif)\s*\(|\bnotificationsRepository\s*\.\s*sende|\bglocke/i,
  // Les portes qui DÉCIDENT : ce sont elles qu'un silence prive d'un lecteur.
  entscheidet: /(entscheid|genehmig|ablehn|freigeb|freigab|bestaetig|schliess|oeffn|zuweis|anforder|melden|storn|pruef|eskalier|zurueckweis|umsetz)/i,
  // Les portes qui DÉFONT : elles exigent un motif, et elles SONT un retour.
  // `oeffnen` en fait partie : dans cette maison, rouvrir un mois ou un cas
  // clos, c'est défaire une clôture (abschluss/repository.js#oeffnen, le
  // modèle que les autres modules recopient).
  rueckweg: /(loesch|entfern|storn|zuruecknehm|zurueckzieh|aufheb|verwerf|widerruf|wiederherstell|oeffn|rueckgaengig|zuruecksetz|abbrech|absag|leeren|trennen)/i,
};

// Les verbes de création/décision et leur queue, pour retrouver le frère
// qui défait ce que la porte a fait.
const TAT_SUFFIX = /(Speichern|Anlegen|Erstellen|Erfassen|Hinzufuegen|Buchen|Setzen|Einreichen|Melden|Planen|Liefern|Zuordnen|Bestaetigen|Freigeben|Schliessen|Umschalten|Wechseln|Senden|Stellen|Uebernehmen|Entscheiden|Korrigieren|Anfordern|Vorschlagen|Belegen|Aendern)$/;
const TAT_WORT = /^(speichern|anlegen|erstellen|erfassen|hinzufuegen|buchen|setzen|einreichen|melden|planen|liefern|zuordnen|bestaetigen|freigeben|schliessen|senden|stellen|uebernehmen|entscheiden|belegen|aendern|zuweisen|einsteigen)$/;

// ------------------------------------------------------------
//  LECTURE DU DÉPÔT
// ------------------------------------------------------------
function jsDateien(wurzel, aus = []) {
  if (!existsSync(wurzel)) return aus;
  for (const e of readdirSync(wurzel)) {
    if (e === "__tests__" || e === "node_modules" || e.startsWith(".")) continue;
    const p = join(wurzel, e);
    if (statSync(p).isDirectory()) jsDateien(p, aus);
    else if (e.endsWith(".js")) aus.push(p);
  }
  return aus;
}

const relSrc = (p) => "src/" + p.slice(SRC.length + 1).split("\\").join("/");

/** Le module d'une porte : `src/modules/<mod>/…` → `<mod>` ; ailleurs, le
 *  dossier qui la porte (`data` pour src/data/repositories/…). */
function modulVon(rel) {
  const m = /^src\/modules\/([^/]+)\//.exec(rel);
  if (m) return m[1];
  const d = /^src\/([^/]+)\//.exec(rel);
  return d ? d[1] : "src";
}

/** Les objets littéraux de premier niveau du fichier (`const kv = {`,
 *  `const tables = {` …) : c'est là que vit l'IMPLÉMENTATION derrière une
 *  façade d'une ligne. Sans eux, `return kv.annehmen(x)` donnerait une
 *  porte sans trace, sans cloche et sans verrou — trois rouges faux. */
function hilfsObjekte(zeilen, nz) {
  const raus = new Map();
  for (let i = 0; i < nz.length; i++) {
    const m = /^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*\{\s*$/.exec(nz[i]);
    if (!m) continue;
    const methoden = new Map();
    for (const me of methodenVonObjekt(zeilen, nz, i)) methoden.set(me.name, me);
    if (methoden.size) raus.set(m[1], methoden);
  }
  return raus;
}

/** LES FONCTIONS LOCALES DU FICHIER. Une façade délègue aussi à une simple
 *  fonction du module (`chatRepository.senden` → `fassadeSenden`,
 *  `notation.*` → `spure`, `verwaltung.*` → ses helpers). Sans elles, ces
 *  portes paraîtraient muettes, sans cloche et sans verrou : trois rouges
 *  qui n'accuseraient que l'outil. Un seul niveau, comme pour les objets. */
function hilfsFunktionen(zeilen, nz) {
  const raus = new Map();
  for (let i = 0; i < nz.length; i++) {
    const m = /^(?:export\s+)?(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/.exec(nz[i])
      || /^(?:export\s+)?const\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?\(/.exec(nz[i]);
    if (!m) continue;
    let tiefe = 0, begonnen = false, bis = i;
    for (let j = i; j < zeilen.length && j < i + 220; j++) {
      const auf = (nz[j].match(/\{/g) || []).length;
      const zu = (nz[j].match(/\}/g) || []).length;
      tiefe += auf - zu;
      if (auf) begonnen = true;
      bis = j;
      if (begonnen && tiefe <= 0) break;
      if (!begonnen && /;\s*$/.test(nz[j]) && j > i) break;   // une constante d'une ligne
    }
    if (bis > i) raus.set(m[1], { zeile: i + 1, bis: bis + 1 });
  }
  return raus;
}

/** Les lignes d'une méthode, avec leur NUMÉRO réel dans le fichier, leur
 *  texte brut (pour la preuve) et leur texte nu (pour la mesure). */
function zeilenVon(methode, zeilen, nz) {
  const von = methode.zeile - 1;
  const anzahl = methode.koerper.split("\n").length;
  const raus = [];
  for (let i = von; i < Math.min(von + anzahl, zeilen.length); i++)
    raus.push({ nr: i + 1, txt: zeilen[i], code: nz[i] });
  return raus;
}

/** Le corps COMPLET d'une porte : sa façade, plus l'implémentation des
 *  objets locaux qu'elle appelle (un seul niveau — au delà, on mesurerait
 *  la maison entière à travers une porte). */
function korpusVon(methode, zeilen, nz, objekte, funktionen) {
  const eigen = zeilenVon(methode, zeilen, nz);
  const raus = [...eigen];
  const fassade = eigen.map((z) => z.code).join("\n");
  const schonGesehen = new Set([methode.name]);
  for (const [objName, methoden] of objekte) {
    for (const [mName, me] of methoden) {
      if (schonGesehen.has(objName + "." + mName)) continue;
      const ruft = new RegExp("\\b" + objName + "\\s*\\.\\s*" + mName + "\\s*\\(");
      if (!ruft.test(fassade)) continue;
      if (me.zeile === methode.zeile) continue;         // la porte elle-même
      schonGesehen.add(objName + "." + mName);
      raus.push(...zeilenVon(me, zeilen, nz));
    }
  }
  let geholt = 0;
  for (const [fnName, fn] of funktionen || []) {
    if (geholt >= 6) break;                             // on ne remonte pas la maison entière
    if (fnName === methode.name || schonGesehen.has(fnName)) continue;
    if (!new RegExp("\\b" + fnName + "\\s*\\(").test(fassade)) continue;
    if (fn.zeile >= methode.zeile && fn.zeile <= methode.zeile + eigen.length) continue;
    schonGesehen.add(fnName);
    geholt++;
    for (let i = fn.zeile - 1; i < fn.bis && i < zeilen.length; i++)
      raus.push({ nr: i + 1, txt: zeilen[i], code: nz[i] });
  }
  return raus;
}

/** La signature : de la ligne du nom jusqu'à l'accolade ouvrante. */
function signaturVon(korpus) {
  let s = "";
  for (const z of korpus.slice(0, 6)) {
    s += " " + z.code;
    if (/\)\s*\{/.test(z.code)) break;
  }
  return s;
}

/** Première ligne dont le CODE (commentaires et chaînes neutralisés)
 *  répond au motif. Rend { nr, beleg } ou null. */
function suche(korpus, motif, bis = korpus.length) {
  for (let i = 0; i < Math.min(bis, korpus.length); i++)
    if (motif.test(korpus[i].code))
      return { nr: korpus[i].nr, beleg: korpus[i].txt.trim().slice(0, 90) };
  return null;
}

/** Même chose sur la ligne BRUTE, pour ce qui vit dans une CHAÎNE (« Grund
 *  ist Pflicht ») : la mesure neutralise les chaînes, donc un message de
 *  refus y est invisible. On n'accepte que les lignes qui portent VRAIMENT
 *  du code — sinon un commentaire qui cite le message ferait une preuve. */
function sucheText(korpus, motif, bis = korpus.length) {
  for (let i = 0; i < Math.min(bis, korpus.length); i++)
    if (korpus[i].code.trim() && motif.test(korpus[i].txt))
      return { nr: korpus[i].nr, beleg: korpus[i].txt.trim().slice(0, 90) };
  return null;
}

const indexVon = (korpus, motif) => korpus.findIndex((z) => motif.test(z.code));

// ------------------------------------------------------------
//  LES MOTIFS, ÉCRITS UNE FOIS. Un rouge et un « sans objet » disent
//  toujours la même phrase ; la recopier cinq mille fois pèserait un demi
//  méga-octet DANS LE BUILD, pour rien. Le registre porte un code, et la
//  légende voyage une seule fois — l'écran la relit.
// ------------------------------------------------------------
//  Les motifs sont RENDUS À L'ÉCRAN : ils parlent donc allemand, comme tout
//  libellé de la maison (REZEPTE §4.7). Les commentaires, eux, restent en
//  français.
export const GRUENDE = {
  L: "Nur Lesen: dieses Tor schreibt nichts in den Speicher",
  A1: "Kein Akteur und keine Rolle in der Signatur: das Tor weiß nicht, wer handelt",
  W1: "Keine Rechteprüfung vor dem Schreiben (weder darfSchreiben noch rolleFehler noch zugriffVerweigert)",
  V1: "Keine Rechteprüfung vorhanden: es gibt nichts, was lebendig bleiben müsste (siehe WRONG ACTOR)",
  V2: "Das Recht wird ohne ein Argument dieses Aufrufs gelesen: ein im laufenden Betrieb entzogenes Recht bliebe unbemerkt",
  M0: "Dieses Modul IST die Monatssperre: es setzt sie, es fragt sie nicht ab",
  M1: "Das Tor schreibt ein Datum, einen Monat oder einen Betrag, ohne die Monatssperre abzufragen",
  M2: "Das Tor schreibt weder Datum noch Monat noch Betrag: ein geschlossener Monat friert hier nichts ein",
  G0: "Das Tor macht nichts rückgängig: ein Grund ist nicht geschuldet",
  G1: "Ein Grund wird entgegengenommen, aber nie verlangt: eine Löschung ohne Grund geht durch",
  G2: "Das Tor macht rückgängig oder löscht, ohne einen Grund zu verlangen",
  S1: "Schreiben außerhalb des versionierten Speichers: keine Kollisionserkennung",
  S2: "Kein Schreiben über sSet gefunden: die Version des Schlüssels wird nicht mitgeführt",
  D1: "Zwischen dem erneuten Lesen des Zustands und dem Schreiben wird nichts abgelehnt: ein zweiter Klick spielt die Geste erneut",
  I1: "Der Eintrag trägt keine Kennung: eine Wiederholung legt ein Duplikat an",
  P1: "Stummes Schreiben: keine Zeile im Verlauf (Regel Nr. 158)",
  N1: "Das Tor entscheidet und benachrichtigt niemanden",
  N0: "Das Tor entscheidet nichts: kein Empfänger ist geschuldet",
  R0: "Dieses Tor IST ein Rückweg",
  R1: "Kein symmetrisches Tor in diesem Repository: was das Tor setzt, lässt sich nicht zurücknehmen",
};
/** Le vert du RÜCKWEG ne cite pas une ligne mais une PORTE : c'est la seule
 *  preuve qui ne vive pas dans un fichier. Le mot est allemand, il est rendu. */
const RUECKWEG_WORT = "Symmetrisches Tor: ";

const gruen = (beleg, wo) => (wo
  ? { stand: "gruen", zeile: wo.nr, beleg: wo.beleg }
  : { stand: "gruen", beleg });
const rot = (code) => ({ stand: "rot", grund: code });
const ohne = (code) => ({ stand: "ohne", grund: code });

// ------------------------------------------------------------
//  LES ONZE CONTRÔLES — un critère LISIBLE dans la source pour chacun.
// ------------------------------------------------------------
function kontrollenVon(tor) {
  const { korpus, signatur, schreibend, geschwister, name } = tor;
  const k = {};
  const nichtSchreibend = "L";

  // ① GOOD ACTOR — la porte reçoit un acteur ou un rôle.
  k["GOOD ACTOR"] = !schreibend ? ohne(nichtSchreibend)
    : (IDIOM.akteur.test(signatur)
      ? gruen("", { nr: korpus[0].nr, beleg: korpus[0].txt.trim().slice(0, 90) })
      : rot("A1"));

  // ② WRONG ACTOR — un refus de droit est écrit AVANT le magasin.
  const iSchreib = indexVon(korpus, IDIOM.sSet);
  const rechtWo = suche(korpus, IDIOM.recht, iSchreib >= 0 ? iSchreib : korpus.length);
  k["WRONG ACTOR"] = !schreibend ? ohne(nichtSchreibend) : (rechtWo ? gruen("", rechtWo) : rot("W1"));

  // ③ LIVE RIGHT REMOVED — le droit est RELU à chaque appel : le contrôle
  //    s'appuie sur un argument de CET appel, jamais sur une valeur gardée
  //    au chargement du module.
  if (!schreibend) k["LIVE RIGHT REMOVED"] = ohne(nichtSchreibend);
  else if (!rechtWo) k["LIVE RIGHT REMOVED"] = ohne("V1");
  else {
    const argumente = (signatur.match(/[A-Za-z_$][\w$]*/g) || []);
    const zeileDesRechts = korpus.find((z) => z.nr === rechtWo.nr);
    const lebt = argumente.some((a) => a.length > 2 && new RegExp("\\b" + a + "\\b").test(zeileDesRechts.code))
      || /\bawait\b/.test(zeileDesRechts.code);
    k["LIVE RIGHT REMOVED"] = lebt ? gruen("", rechtWo) : rot("V2");
  }

  // ④ CLOSED MONTH — le verrou du mois de paie clos, là où un mois clos
  //    gèle vraiment quelque chose (une date, un mois, un montant).
  const monatWo = suche(korpus, IDIOM.monat);
  const stoff = korpus.some((z) => IDIOM.monatsStoff.test(z.code));
  // Le module `abschluss` EST le verrou : lui demander de se consulter
  // lui-même n'a pas de sens (c'est lui qui ferme et qui rouvre).
  k["CLOSED MONTH"] = !schreibend ? ohne(nichtSchreibend)
    : (tor.modul === "abschluss" ? ohne("M0")
      : (monatWo ? gruen("", monatWo) : (stoff ? rot("M1") : ohne("M2"))));

  // ⑤ MISSING REASON — un motif est exigé quand la porte défait ou supprime.
  const defait = IDIOM.rueckweg.test(name);
  const grundWo = suche(korpus, IDIOM.grundPflicht) || sucheText(korpus, IDIOM.grundText);
  k["MISSING REASON"] = !schreibend ? ohne(nichtSchreibend)
    : (!defait ? ohne("G0")
      : (grundWo ? gruen("", grundWo) : rot(IDIOM.grundFeld.test(signatur) ? "G1" : "G2")));

  // ⑥ STALE VERSION/CAS — l'écriture passe par sSet, qui porte la version
  //    (lib/storage.js : `versionen`, KOLLISION_MELDUNG, dix reprises).
  const sSetWo = suche(korpus, IDIOM.sSet);
  const fremdWo = suche(korpus, IDIOM.fremdeSchreibung);
  k["STALE VERSION/CAS"] = !schreibend ? ohne(nichtSchreibend)
    : (sSetWo ? gruen("", sSetWo) : rot(fremdWo ? "S1" : "S2"));

  // ⑦ DOUBLE CLICK — le deuxième clic trouve l'état déjà posé. Le refus
  //    compté est celui qui vient APRÈS la relecture de l'état et AVANT
  //    l'écriture : un refus de DROIT, posé avant la lecture, ne dit rien
  //    d'un second clic du même homme.
  const iLies = indexVon(korpus, IDIOM.liestZustand);
  let iRefus = -1;
  if (iLies >= 0) {
    for (let i = iLies + 1; i < korpus.length; i++) {
      if (iSchreib >= 0 && i >= iSchreib) break;
      if (IDIOM.refus.test(korpus[i].code)) { iRefus = i; break; }
    }
  }
  k["DOUBLE CLICK"] = !schreibend ? ohne(nichtSchreibend)
    : (iRefus >= 0
      ? gruen("", { nr: korpus[iRefus].nr, beleg: korpus[iRefus].txt.trim().slice(0, 90) })
      : rot("D1"));

  // ⑧ IDEMPOTENCE — l'écrit est adressé par un identifiant stable, donc un
  //    rejeu remplace au lieu d'empiler.
  const kennWo = suche(korpus, IDIOM.kennung);
  k["IDEMPOTENCE"] = !schreibend ? ohne(nichtSchreibend) : (kennWo ? gruen("", kennWo) : rot("I1"));

  // ⑨ AUDIT — une entrée de Verlauf.
  const spurWo = suche(korpus, IDIOM.spur);
  k["AUDIT"] = !schreibend ? ohne(nichtSchreibend) : (spurWo ? gruen("", spurWo) : rot("P1"));

  // ⑩ NOTIFICATION — la cloche, là où une DÉCISION attend un lecteur.
  const meldWo = suche(korpus, IDIOM.meldung);
  k["NOTIFICATION"] = !schreibend ? ohne(nichtSchreibend)
    : (meldWo ? gruen("", meldWo) : (IDIOM.entscheidet.test(name) ? rot("N1") : ohne("N0")));

  // ⑪ RÜCKWEG — une porte symétrique existe dans le même repository.
  if (!schreibend) k["RÜCKWEG"] = ohne(nichtSchreibend);
  else if (defait) k["RÜCKWEG"] = ohne("R0");
  else {
    const stamm = name.replace(TAT_SUFFIX, "");
    const einWort = TAT_WORT.test(name);
    const bruder = [...geschwister].find((g) => {
      if (g === name) return false;
      if (!IDIOM.rueckweg.test(g)) return false;
      if (einWort) return true;                               // même domaine, même repository
      return stamm.length >= 3 && g.startsWith(stamm);
    });
    k["RÜCKWEG"] = bruder ? gruen(RUECKWEG_WORT + bruder) : rot("R1");
  }
  return k;
}

// ------------------------------------------------------------
//  LE BALAYAGE
// ------------------------------------------------------------
export function balayen(wurzel = SRC) {
  const tore = [];
  for (const p of jsDateien(wurzel)) {
    const text = readFileSync(p, "utf8");
    if (!/export\s+const\s+[A-Za-z_$][\w$]*\s*=\s*(seriellesRepository\s*\(|\{)/.test(text)) continue;
    const zeilen = text.split("\n");
    const nz = nacktAlle(zeilen);
    const objekte = hilfsObjekte(zeilen, nz);
    const funktionen = hilfsFunktionen(zeilen, nz);
    const rel = relSrc(p);
    for (const repo of repositoriesVon(text, p)) {
      if (!/(Repository|Tor)$/.test(repo.exportName)) continue;
      const namen = new Set(repo.methoden.map((m) => m.name));
      for (const m of repo.methoden) {
        const korpus = korpusVon(m, zeilen, nz, objekte, funktionen);
        if (!korpus.length) continue;
        const code = korpus.map((z) => z.code).join("\n");
        const tor = {
          porte: repo.exportName + "." + m.name,
          name: m.name,
          repository: repo.exportName,
          modul: modulVon(rel),
          datei: rel,
          zeile: m.zeile,
          schreibend: schreibt({ name: m.name, koerper: korpus.map((z) => z.txt).join("\n") }, repo.nurLesen)
            && IDIOM.schreibMarke.test(code),
          korpus,
          signatur: signaturVon(korpus),
          geschwister: namen,
        };
        tor.kontrollen = kontrollenVon(tor);
        delete tor.korpus; delete tor.signatur; delete tor.geschwister; delete tor.name;
        tore.push(tor);
      }
    }
  }
  tore.sort((a, b) => (a.modul + a.porte).localeCompare(b.modul + b.porte));
  return tore;
}

/** UNE LIGNE PAR PORTE. Le registre pèse dans le BUILD (l'écran l'importe
 *  statiquement) et se relit dans un diff : indenté à la vitest, il faisait
 *  vingt mille lignes et six cents kilo-octets ; sur une seule ligne, il
 *  serait illisible au diff. Une ligne par porte tient les deux. */
function alsJson(o, tabellen) {
  const kopf = { ...o };
  for (const t of tabellen) delete kopf[t];
  const stuecke = Object.entries(kopf).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
  for (const t of tabellen)
    stuecke.push(` ${JSON.stringify(t)}: [\n` + (o[t] || []).map((x) => "  " + JSON.stringify(x)).join(",\n") + "\n ]");
  return "{\n" + stuecke.join(",\n") + "\n}\n";
}

const zaehle = (tore) => {
  const s = { portes: tore.length, gruen: 0, rot: 0, ohne: 0 };
  for (const t of tore) for (const k of KONTROLLEN) {
    const st = (t.kontrollen[k] || {}).stand;
    if (st === "gruen") s.gruen++; else if (st === "rot") s.rot++; else s.ohne++;
  }
  return s;
};

const TORE = balayen();
const SUMME = zaehle(TORE);

/** L'EMPREINTE DES CRITÈRES. La mémoire ne vaut que pour un jeu de critères
 *  donné : si un idiome change (la maison se dote d'une nouvelle garde
 *  nommée, un mot de refus change), comparer l'ancien registre au nouveau
 *  accuserait le CODE d'une régression qui n'est que dans la RÈGLE. Le
 *  registre porte donc l'empreinte de la règle qui l'a écrit, et la garde
 *  ne parle que quand elle compare deux mesures comparables. */
const KRITERIEN = JSON.stringify({
  kontrollen: KONTROLLEN,
  idiome: Object.fromEntries(Object.entries(IDIOM).map(([k, v]) => [k, v.source])),
  tatSuffix: TAT_SUFFIX.source, tatWort: TAT_WORT.source,
});

// La mémoire committée, si elle existe.
const ALT = existsSync(ZIEL) ? JSON.parse(readFileSync(ZIEL, "utf8")) : null;
const GLEICHE_REGEL = !!ALT && ALT.kriterien === KRITERIEN;

/** Les contrôles qui étaient VERTS et ne le sont plus. */
function rueckschritte(alt, neu) {
  if (!alt || !Array.isArray(alt.tore)) return [];
  const jetzt = new Map(neu.map((t) => [t.porte, t]));
  const raus = [];
  for (const a of alt.tore) {
    const n = jetzt.get(a.porte);
    if (!n) continue;                     // porte disparue : ce n'est pas une régression de contrôle
    for (const k of KONTROLLEN) {
      const avant = ((a.kontrollen || {})[k] || {}).stand;
      const apres = ((n.kontrollen || {})[k] || {}).stand;
      if (avant === "gruen" && apres !== "gruen") raus.push(`${a.porte} · ${k} : ${avant} → ${apres || "absent"}`);
    }
  }
  return raus;
}

const RUECK = GLEICHE_REGEL ? rueckschritte(ALT, TORE) : [];

// ------------------------------------------------------------
//  ① LE DÉTECTEUR D'ABORD — un banc qui ne mesure rien ne prouve rien.
// ------------------------------------------------------------
describe("GATE SWEEP · le balayage lui-même", () => {
  it("SAIN — la maison rend bien un peuple de portes, réparties sur ses modules", () => {
    expect(TORE.length, "aucune porte trouvée : le balayage est cassé").toBeGreaterThan(400);
    const module = new Set(TORE.map((t) => t.modul));
    expect(module.size, "les portes se concentrent sur trop peu de modules").toBeGreaterThan(15);
    for (const mod of ["kraftstoff", "verwaltung", "material", "lohn", "fuhrpark", "unterkunft"])
      expect(module.has(mod), `le module ${mod} n'a plus une seule porte`).toBe(true);
  });

  it("SAIN — chaque porte porte ses onze contrôles, chacun avec un état connu", () => {
    const mauvais = [];
    for (const t of TORE) {
      for (const k of KONTROLLEN) {
        const c = t.kontrollen[k];
        if (!c || !["gruen", "rot", "ohne"].includes(c.stand)) mauvais.push(`${t.porte} · ${k}`);
      }
    }
    expect(mauvais, `contrôles manquants ou illisibles : ${mauvais.slice(0, 10).join(", ")}`).toEqual([]);
    expect(SUMME.gruen + SUMME.rot + SUMME.ohne).toBe(TORE.length * KONTROLLEN.length);
  });

  it("SAIN — un vert cite TOUJOURS une ligne de source, sauf le RÜCKWEG qui cite sa porte jumelle", () => {
    const ohneBeleg = [];
    for (const t of TORE) for (const k of KONTROLLEN) {
      const c = t.kontrollen[k];
      if (c.stand !== "gruen") continue;
      if (k === "RÜCKWEG") { if (!String(c.beleg || "").startsWith(RUECKWEG_WORT)) ohneBeleg.push(`${t.porte} · ${k}`); continue; }
      if (!c.zeile || !c.beleg) ohneBeleg.push(`${t.porte} · ${k}`);
    }
    expect(ohneBeleg, `verts sans preuve : ${ohneBeleg.slice(0, 10).join(", ")}`).toEqual([]);
  });

  it("SAIN — un rouge et un « sans objet » citent TOUJOURS un motif de la légende", () => {
    const unbekannt = new Set();
    for (const t of TORE) for (const k of KONTROLLEN) {
      const c = t.kontrollen[k];
      if (c.stand === "gruen") continue;
      if (!c.grund || !GRUENDE[c.grund]) unbekannt.add(`${k} → ${c.grund || "(vide)"}`);
    }
    expect([...unbekannt], "des motifs sans légende : l'écran n'aurait rien à montrer").toEqual([]);
  });

  it("SAIN — le détecteur distingue une porte nue d'une porte complète, sur un témoin écrit ici", () => {
    // Deux portes, la même forme, tout ce qui les sépare est ÉCRIT.
    const TEMOIN = [
      'import { sSet, sGet, seriellesRepository } from "../../lib/storage.js";',
      "const kv = {",
      "  async nackt({ id, monat, betrag }) { await sSet(KEY, { id, monat, betrag }); },",
      "  async voll({ id, monat, grund, rolle, schreibRechte }) {",
      "    if (!darfSchreiben(rolle, \"demo\", schreibRechte)) throw new Error(\"kein Recht\");",
      "    await monatsTor(monat, \"\");",
      "    const S = await sGet(KEY, {});",
      "    if (S[id]) throw new Error(\"bereits erledigt\");",
      "    const neu = { id: id || uid(), monat, grund };",
      "    await sSet(KEY, { ...S, [neu.id]: neu });",
      "    await logEreignis({ domaene: \"demo\", aktion: \"demo_voll\" });",
      "    await melde({ an: \"dispo:lohn\", typ: \"demo\" });",
      "  },",
      "  async vollLoeschen(id, grund) {",
      "    const S = await sGet(KEY, {});",
      "    if (!grund) throw new Error(\"Grund ist Pflicht\");",
      "    await sSet(KEY, S);",
      "    await logEreignis({ domaene: \"demo\" });",
      "  },",
      "};",
      "export const demoRepository = seriellesRepository(KEY, kv);",
      "",
    ].join("\n");
    const zeilen = TEMOIN.split("\n");
    const nz = nacktAlle(zeilen);
    const objekte = hilfsObjekte(zeilen, nz);
    const repo = repositoriesVon(TEMOIN, "src/modules/demo/repository.js")[0];
    expect(repo, "le témoin n'expose aucun repository").toBeTruthy();
    const lis = (nom) => {
      const m = repo.methoden.find((x) => x.name === nom);
      const korpus = korpusVon(m, zeilen, nz, objekte, hilfsFunktionen(zeilen, nz));
      return kontrollenVon({
        korpus, signatur: signaturVon(korpus), schreibend: true, name: nom,
        geschwister: new Set(repo.methoden.map((x) => x.name)),
      });
    };
    const nackt = lis("nackt");
    const voll = lis("voll");
    const zurueck = lis("vollLoeschen");
    // La porte nue : rouge partout où la maison attend quelque chose.
    for (const k of ["GOOD ACTOR", "WRONG ACTOR", "CLOSED MONTH", "DOUBLE CLICK", "AUDIT"])
      expect(nackt[k].stand, `le détecteur ne voit pas le manque : ${k}`).toBe("rot");
    // La porte complète : verte, et chaque vert cite sa ligne.
    for (const k of ["GOOD ACTOR", "WRONG ACTOR", "LIVE RIGHT REMOVED", "CLOSED MONTH",
      "STALE VERSION/CAS", "DOUBLE CLICK", "IDEMPOTENCE", "AUDIT", "NOTIFICATION"])
      expect(voll[k].stand, `le détecteur ne voit pas ce qui est écrit : ${k}`).toBe("gruen");
    // Elle ne défait rien : aucun motif ne lui est dû.
    expect(voll["MISSING REASON"].stand, "un motif exigé d'une porte qui ne défait rien").toBe("ohne");
    expect(voll["RÜCKWEG"].stand, "le frère `vollLoeschen` existe pourtant").toBe("gruen");
    expect(voll["RÜCKWEG"].beleg).toBe(RUECKWEG_WORT + "vollLoeschen");
    // Le retour, lui, DOIT son motif — et il n'attend pas de retour.
    expect(zurueck["MISSING REASON"].stand, "le motif « Grund ist Pflicht » n'est pas lu").toBe("gruen");
    expect(zurueck["RÜCKWEG"].stand).toBe("ohne");
  });

  it("SAIN — une façade d'une ligne hérite de l'implémentation qu'elle appelle", () => {
    // `kraftstoffRepository.annehmen` est une façade (`return kv.annehmen(...)`)
    // dont TOUT le travail vit dans l'objet `kv`. Sans la résolution, elle
    // serait muette, sans cloche et sans verrou — trois rouges faux.
    const t = TORE.find((x) => x.porte === "kraftstoffRepository.annehmen");
    expect(t, "la porte kraftstoffRepository.annehmen a disparu").toBeTruthy();
    expect(t.kontrollen["AUDIT"].stand, "la façade n'a pas retrouvé son implémentation").toBe("gruen");
    expect(t.kontrollen["AUDIT"].zeile).toBeGreaterThan(t.zeile === null ? 0 : 0);
  });
});

// ------------------------------------------------------------
//  ② LA MÉMOIRE — une porte qui perd un contrôle fait rougir la maison.
// ------------------------------------------------------------
describe("GATE SWEEP · la mémoire du fichier committé", () => {
  it("GARDE — aucune porte ne PERD un contrôle déjà vert", () => {
    // Quand la RÈGLE a changé, la garde se tait au lieu d'accuser : elle ne
    // compare que deux mesures faites avec le même mètre (voir KRITERIEN).
    if (!GLEICHE_REGEL) {
      expect(ALT === null || typeof ALT.kriterien === "string" || ALT.kriterien === undefined).toBe(true);
      return;
    }
    expect(RUECK, `régressions : ${RUECK.slice(0, 12).join(" | ")}`).toEqual([]);
  });

  it("le registre est écrit dans src/diagnose/gate-sweep.json, pour l'écran du Master", () => {
    // Une régression ne se réécrit JAMAIS : le fichier est la mémoire, et
    // une mémoire qui s'aligne sur la faute ne garde plus rien.
    expect(RUECK).toEqual([]);
    const neu = {
      erzeugtAm: new Date().toISOString(),
      quelle: "src/__tests__/gate-sweep.test.js",
      cahier: "docs/AUTOPILOT/VT2609/CAHIER-V10-14-TAGE.md §16, bloc BF",
      kriterien: KRITERIEN,
      gruende: GRUENDE,
      kontrollen: KONTROLLEN,
      summe: SUMME,
      tore: TORE,
    };
    // L'horodatage ne change que si le CONTENU change : sinon chaque course
    // salirait le dépôt d'un fichier « modifié » qui dit la même chose.
    const sansDatum = (o) => JSON.stringify({ ...o, erzeugtAm: null });
    if (ALT && sansDatum(ALT) === sansDatum(neu)) return expect(ALT.tore.length).toBe(TORE.length);
    mkdirSync(dirname(ZIEL), { recursive: true });
    writeFileSync(ZIEL, alsJson(neu, ["tore"]), "utf8");
    expect(JSON.parse(readFileSync(ZIEL, "utf8")).tore.length).toBe(TORE.length);
  });
});

// ------------------------------------------------------------
//  ③ CE QUE LE BALAYAGE DIT DE LA MAISON, AUJOURD'HUI.
// ------------------------------------------------------------
describe("GATE SWEEP · ce que la maison montre", () => {
  it("le compte des portes est rendu tel qu'il est, jamais arrondi sur le cahier", () => {
    // Le cahier écrit « 604 » (bloc BF). Ce banc ne s'y aligne pas : il rend
    // le nombre MESURÉ sur la surface exportée. L'écart est expliqué dans le
    // rapport de mission, pas maquillé ici.
    expect(SUMME.portes).toBe(TORE.length);
    expect(SUMME.portes).toBeGreaterThan(400);
    expect(SUMME.portes).toBeLessThan(800);
  });

  it("les portes de lecture pure ne portent aucun rouge : rien ne leur est demandé", () => {
    const faux = TORE.filter((t) => !t.schreibend)
      .filter((t) => KONTROLLEN.some((k) => t.kontrollen[k].stand === "rot"));
    expect(faux.map((t) => t.porte), "une lecture accusée d'un manque d'écriture").toEqual([]);
  });

  it("les portes qui écrivent sont la grande majorité, et chacune a son module et sa ligne", () => {
    const schreibend = TORE.filter((t) => t.schreibend);
    expect(schreibend.length).toBeGreaterThan(TORE.length / 2);
    for (const t of TORE.slice(0, 50)) {
      expect(t.datei, `${t.porte} sans fichier`).toMatch(/^src\//);
      expect(t.zeile, `${t.porte} sans ligne`).toBeGreaterThan(0);
      expect(t.modul, `${t.porte} sans module`).toBeTruthy();
    }
  });
});
