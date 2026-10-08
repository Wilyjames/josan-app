// ============================================================
//  LAUF 3 · 08.10.2026 — UN RECOURS S'AIGUILLE SUR LE JOUR DU GESTE.
//
//  CE QUI N'ALLAIT PAS. Les treize recours par profil ont été écrits pour la
//  fenêtre de septembre, et ils portaient cette fenêtre dans leur CORPS. Trois
//  formes du même défaut, mesurées le 08.10 sur le Drehbuch v3 :
//
//    ① l'aiguillage par date écrite — `if (g.tag === "2026-09-24") …`, puis
//      `return BLOCKED, « jour 2026-11-26 non couvert par cette sonde »` ;
//    ② l'aiguillage par identifiant de geste écrit — `parId["2026-09-25|
//      kraftstoff|3"]`, une clef que la fenêtre de novembre ne produit plus
//      (et dont l'index avait déjà bougé : l'Einsatzleitung cherchait le
//      geste 21 d'un jour qui porte le sien au rang 23) ;
//    ③ les dates de septembre écrites DANS le corps qui agit — les cinq jours
//      de l'Abschnitt 1 dans `rz-frei-lnb`, « September 2026 » cherché à
//      l'écran du Lohn, « 05.10.2026 » écrit dans une Notiz du Fuhrpark.
//
//  Soixante-sept gestes du Drehbuch v3 partaient à ces recours et y rendaient
//  « jour X non couvert » : un refus qui ne dit rien de l'application.
//
//  CE QUE CE MODULE POSE. Trois choses, et une seule fois.
//
//  ① LE SOUS-FAIT SE NOMME PAR CE QUE LE GESTE DIT, jamais par le jour où il
//     tombe. `SOUS_FAITS` est une table de motifs par recette — la même
//     mécanique que `FAMILIEN` dans spielen.mjs, qui classe déjà 1 086 gestes
//     par le texte du Drehbuch. Aucun motif ne porte de date : la phrase d'un
//     geste est la même d'un lauf à l'autre, ses dates seules changent.
//     Le câblage (spielen.mjs, voie ④) appelle `sousFaitVon` et pose `was`
//     dans les paramètres du pas : le jeu à sec (`--trocken`) montre donc le
//     sous-fait de chacun des soixante-sept, sans ouvrir un navigateur.
//
//  ② DEUX MOTIFS QUI RÉPONDENT NE SE TRANCHENT PAS DANS L'OMBRE. `sousFaitVon`
//     rend `choix_ambigu` et nomme les deux, et `eindeutig` offre la même
//     règle à tout corps qui cherche un objet à l'écran ou dans le sol : un
//     sous-fait QUI AGIT refuse toujours de choisir quand deux objets
//     répondent ([[une-porte-rend-son-acte]], REZEPTE §8.4).
//
//  ③ LE JOUR PORTE SON CONTEXTE, DÉRIVÉ DU SOL. `kontextVon(tag)` rend le rang
//     du jour dans le lauf, sa phase, son Leistungsabschnitt avec SES jours,
//     sa semaine, et les deux mois du lauf — tout lu dans
//     `src/__tests__/vt2609/welt/datensatz.json` (`periode`, `phasen`,
//     `abschnitte`) et dans le Drehbuch, jamais écrit ici. Un corps qui avait
//     besoin des « cinq jours de l'Abschnitt 1 » les reçoit ; un corps qui
//     cherchait « September 2026 » reçoit le premier mois du lauf.
//
//  CE QUE CE MODULE NE FAIT PAS. Il ne pose aucun geste et ne touche aucune
//  page : il n'a pas d'import de navigateur, pour que spielen.mjs puisse
//  l'appeler à sec. Et il ne fabrique aucun sous-fait : une phrase du Drehbuch
//  v3 que personne n'a encore écrite rend un sous-fait NOMMÉ dont le corps
//  manque, pas un jour non couvert — c'est la différence entre « cette recette
//  ne sait pas où elle est » et « ce fait attend sa main ».
// ============================================================
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const REPO = join(ICI, "..", "..", "..", "..");
const lis = (...p) => JSON.parse(readFileSync(join(REPO, ...p), "utf8"));

/** Le sol du lauf : ce que le semis verse dans staging. Seul écrivain de la
 *  fenêtre, des phases et des Leistungsabschnitte. */
export const SOL = lis("src", "__tests__", "vt2609", "welt", "datensatz.json");
/** Le cahier des quatorze jours. Sa `periode` et le sol s'accordent ; quand
 *  l'un manque, l'autre répond (une seule fenêtre, deux écrivains). */
export const DREHBUCH = lis("docs", "AUTOPILOT", "VT2609", "DREHBUCH-14-TAGE.json");

const JOUR = 86400000;
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const ms = (tag) => Date.parse(String(tag) + "T00:00:00Z");

/** Les quatorze jours du lauf, dans l'ordre du cahier. */
export const TAGE = (DREHBUCH.tage || []).map((t) => t.datum);
/** La fenêtre, telle que le sol l'écrit. */
export const PERIODE = SOL.periode || DREHBUCH.periode || {};
/** Les deux mois du lauf (« 2026-11 », « 2026-12 »), dans l'ordre. */
export const MONATE = [...((PERIODE.monate || []))];

/** Le rang d'un jour dans le lauf (0 à 13), ou null hors fenêtre. C'est le
 *  seul « numéro de jour » de la maison : il ne s'écrit jamais, il se lit. */
export const rangVon = (tag) => { const i = TAGE.indexOf(String(tag)); return i < 0 ? null : i; };
/** Le jour d'un rang — le chemin inverse, pour un banc qui veut nommer un jour
 *  sans l'écrire. */
export const tagDesRangs = (n) => TAGE[n] || null;

/** Le Leistungsabschnitt d'un jour, AVEC ses jours. « Les cinq jours de
 *  l'Abschnitt 1 » se lisent ici, et nulle part en dur. */
export function abschnittVon(tag) {
  const a = (SOL.abschnitte || []).find((x) => String(tag) >= x.von && String(tag) <= x.bis);
  if (!a) return null;
  const tage = [];
  for (let t = ms(a.von); t <= ms(a.bis); t += JOUR) tage.push(iso(t));
  return { nr: a.nr, von: a.von, bis: a.bis, tage };
}

/** La phase (acte) d'un jour, telle que le sol la nomme. */
export function phaseVon(tag) {
  const p = (SOL.phasen || []).find((x) => String(tag) >= x.von && String(tag) <= x.bis);
  return p ? { id: p.id, name: p.name, von: p.von, bis: p.bis } : null;
}

/** La semaine ISO d'un jour : son lundi, ses sept jours, et son numéro de
 *  semaine. Le Wochenplan se choisit par le lundi, jamais par un libellé. */
export function wocheVon(tag) {
  const d = new Date(ms(tag));
  const dow = (d.getUTCDay() + 6) % 7; // lundi = 0
  const montag = iso(ms(tag) - dow * JOUR);
  const tage = [];
  for (let i = 0; i < 7; i++) tage.push(iso(ms(montag) + i * JOUR));
  // Le numéro de semaine ISO, dérivé (jamais recopié d'un libellé d'écran).
  const jeudi = new Date(ms(montag) + 3 * JOUR);
  const an = jeudi.getUTCFullYear();
  const premierJeudi = (() => {
    for (let j = 1; j <= 7; j++) { const x = new Date(Date.UTC(an, 0, j)); if (x.getUTCDay() === 4) return x.getTime(); }
    return Date.UTC(an, 0, 4);
  })();
  const kw = Math.round((jeudi.getTime() - premierJeudi) / (7 * JOUR)) + 1;
  return { montag, sonntag: tage[6], tage, kw };
}

const MONAT_DE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
/** « 2026-11 » → « November 2026 », le libellé que l'écran du Lohn porte. */
export const monatLabel = (ym) => {
  const [y, m] = String(ym || "").split("-");
  const i = Number(m) - 1;
  return MONAT_DE[i] ? `${MONAT_DE[i]} ${y}` : null;
};
/** Un motif tolérant pour chercher ce mois à l'écran. */
export const monatMuster = (ym) => { const l = monatLabel(ym); return l ? new RegExp(l.replace(/\s+/g, "\\s+"), "i") : null; };

/** Les libellés de date qu'un écran peut écrire pour un jour (« 03.12.2026 »,
 *  « 03.12.26 », « 03.12. », « 03.12 »). La carte d'Anfrage écrit la forme
 *  courte, celle de Beleg la longue : on rend les deux, jamais une. */
export function tagLabels(tag) {
  const [y, m, d] = String(tag || "").split("-");
  if (!d) return [];
  const c = String(y).slice(2);
  return [`${d}.${m}.${y}`, `${d}.${m}.${c}`, `${d}.${m}.`, `${d}.${m}`, `${d}/${m}/${y}`, `${d}/${m}/${c}`];
}
/** La forme courte sans année, celle que les cartes du Durchführung portent. */
export const tagKurz = (tag) => { const [, m, d] = String(tag || "").split("-"); return d ? `${d}.${m}` : null; };

/** Les Schichten du sol pour un jour, et pour un homme quand on le nomme.
 *  Le kalender est le producteur : une recette ne décrit JAMAIS la Schicht
 *  qu'elle croit trouver ([[lire-la-forme-chez-son-producteur]]). */
export function schichtenDesTages(tag, maId = null) {
  const out = [];
  const par = (SOL.kalender || {}).mitarbeiter || {};
  for (const [id, m] of Object.entries(par)) {
    if (maId && id !== String(maId).toLowerCase()) continue;
    for (const s of (m && m.sonder) || []) if (s.datum === String(tag)) out.push({ maId: id, ...s });
  }
  return out;
}

/** ------------------------------------------------------------------
 *  L'HOMME D'UN CODE, LU DANS LE SOL.
 *
 *  Les phrases du cahier nomment les hommes par leur CODE (« Dokument M06 à
 *  J-7 », « Austritt M15 »), et les écrans de l'app les nomment par leur NOM
 *  — depuis la décision 456, le staging ne porte plus le code dans le nom. Le
 *  pont entre les deux est le sol, et lui seul : une recette qui écrirait
 *  « Andrei Popescu » à côté de « M06 » tiendrait le même fait à deux endroits
 *  ([[un-plafond-vit-a-deux-endroits]]).
 *
 *  `codesAusText` lit les codes DANS la phrase du geste : le cahier est le
 *  producteur de ce que le geste visé. Une phrase qui n'en nomme aucun rend une
 *  liste vide, et l'appelant refuse — il n'en devine pas un.
 *  ------------------------------------------------------------------ */
export const MITARBEITER = SOL.mitarbeiter || [];
/** L'homme d'un code (« M06 »), ou `{ ok:false }` quand le sol n'en nomme pas
 *  exactement un. La règle « deux objets ne se tranchent pas » s'applique ici
 *  comme ailleurs : deux fiches au même code sont une ambiguïté, pas un choix. */
export function maVonCode(code) {
  const c = String(code || "").toUpperCase();
  const l = MITARBEITER.filter((m) => String(m.code || m.testRolle || m.nr || "").toUpperCase() === c);
  return eindeutig(l, `Mitarbeiter « ${c} » du sol`, (m) => `${m.id} ${m.name}`);
}
/** Les codes de Mitarbeiter qu'une phrase du cahier nomme, dans son ordre. */
export const codesAusText = (text) => [...new Set((String(text || "").match(/\bM\d\d\b/g) || []))];

/** ------------------------------------------------------------------
 *  DEUX OBJETS QUI RÉPONDENT NE SE TRANCHENT PAS.
 *
 *  Un sous-fait qui AGIT (poser un refus, storner une Rechnung, fermer un
 *  mois) choisit sa cible parmi ce que l'écran ou le sol rend. Quand deux
 *  objets répondent à la même description, prendre le premier est un choix
 *  fait dans l'ombre : le geste agirait sur l'un et le verdict parlerait de
 *  l'autre. On refuse, et le motif nomme les candidats.
 *
 *  Rend { ok: true, wahl } quand UN SEUL répond ; { ok: false, code } sinon :
 *  « leer » (aucun) ou « choix_ambigu » (plusieurs).
 *  ------------------------------------------------------------------ */
export function eindeutig(kandidaten, quoi, nommer = (x) => (typeof x === "string" ? x : JSON.stringify(x))) {
  const l = [].concat(kandidaten || []).filter((x) => x !== null && x !== undefined);
  if (!l.length) return { ok: false, code: "leer", anzahl: 0, grund: `aucun ${quoi} ne répond` };
  if (l.length > 1) {
    return { ok: false, code: "choix_ambigu", anzahl: l.length, kandidaten: l.slice(0, 6).map(nommer),
      grund: `choix_ambigu : ${l.length} ${quoi} répondent (${l.slice(0, 4).map(nommer).map((x) => String(x).slice(0, 70)).join(" | ")}) — ce sous-fait n'en choisit pas un dans l'ombre` };
  }
  return { ok: true, wahl: l[0], anzahl: 1 };
}

/** ------------------------------------------------------------------
 *  LES RECHNUNGEN DU SOL — numéro, montant, Baustelle, Nachtrag.
 *
 *  `rz-frei-lnb` portait « RE-VT2609-9005 » et « 21000 » écrits dans son
 *  corps : le même plafond à deux endroits, et rien ne disait lequel faisait
 *  foi ([[un-plafond-vit-a-deux-endroits]]). Le sol est le producteur ; la
 *  recette ne nomme plus qu'une Baustelle et demande SA Rechnung.
 *
 *  Et elle demande sans choisir : quand deux Rechnungen répondent pour une
 *  Baustelle, `eindeutig` refuse et nomme les deux. Une Baustelle avec un
 *  Nachtrag en a bien deux — c'est pourquoi `nachtrag` fait partie de la
 *  question, jamais d'un tri silencieux.
 *  ------------------------------------------------------------------ */
export const RECHNUNGEN = SOL.rechnungen || [];
export const estNachtrag = (r) => !!(r && (r.nachtrag || /-N\d+$/.test(String(r.nr || ""))));
/** La Rechnung d'un numéro. Le numéro vient de la phrase du geste ou du sol. */
export function rechnungVonNummer(nr) {
  return eindeutig(RECHNUNGEN.filter((r) => String(r.nr) === String(nr)), `Rechnung « ${nr} »`, (r) => r.nr);
}
/** La Rechnung d'une Baustelle, Hauptrechnung ou Nachtrag — jamais les deux
 *  confondues, et jamais un choix fait dans l'ombre quand deux répondent. */
export function rechnungFuerBaustelle(baustelle, { nachtrag = false } = {}) {
  const l = RECHNUNGEN.filter((r) => String(r.baustelle) === String(baustelle) && estNachtrag(r) === !!nachtrag);
  return eindeutig(l, `Rechnung ${nachtrag ? "Nachtrag " : ""}de ${baustelle}`, (r) => `${r.nr} (${r.betrag} €)`);
}

/** ------------------------------------------------------------------
 *  LA TABLE DES SOUS-FAITS, PAR RECETTE.
 *
 *  `was` est le nom du sous-fait ; `re` le motif qui le reconnaît dans le
 *  texte du geste ; `stunde` l'heure de la journée à laquelle il se joue (une
 *  heure n'est pas une date : elle survit au changement de fenêtre) ; `corps`
 *  dit si la recette porte déjà le corps de ce sous-fait, pour que le refus
 *  d'un fait né avec le Drehbuch v3 le DISE au lieu de se taire.
 *
 *  AUCUN MOTIF NE PORTE DE DATE. C'est la règle de cette table, et le banc
 *  l3-recours-datiert.test.mjs la tient.
 *  ------------------------------------------------------------------ */

/** Le sous-fait commun aux seize profils : un geste de couverture se lit par
 *  ses ancres, chez son profil (voir _vt2609-l3-anker.mjs). Il passe AVANT les
 *  tables par recette, parce qu'il ne dépend pas du profil. */
export const SOUS_FAIT_ANKER = { was: "anker", re: /^Couverture\s*·/, stunde: "09:00", corps: true };

export const SOUS_FAITS = {
  "rz-frei-master": [
    { was: "d0", re: /^Diagnose D0 \(baseline\)/, stunde: "07:00", corps: true },
    { was: "diagnose", re: /^Diagnose\s*:/, stunde: "07:00", corps: true },
    { was: "cas", re: /^CAS\s*:\s*deux navigateurs/, stunde: "07:00", corps: true },
    { was: "monat-wieder-oeffnen", re: /est ROUVERT avec motif par le Master/, stunde: "07:00", corps: true },
    { was: "gate-sweep", re: /^Gate Sweep des/, stunde: "07:00", corps: true },
  ],
  "rz-frei-gf": [
    { was: "digest-ziele", re: /^Morgen-Digest/, stunde: "07:00", corps: true },
    { was: "schwarzes-brett", re: /^Schwarzes Brett publié/, stunde: "09:00", corps: true },
    { was: "recht-kraftstoff", re: /^Droit kraftstoff retiré en session vivante/, stunde: "09:00", corps: true },
    { was: "b04-nachtraege", re: /^La direction tranche B04/, stunde: "09:00", corps: true },
  ],
  "rz-frei-teamleiter": [
    { was: "ziele-aufgaben", re: /^Les Ziele deviennent des Aufgaben/, stunde: "08:00", corps: true },
    { was: "wochenbericht-eskalation", re: /^Wochenbericht KW \d+\s*;\s*Ziele ajust/, stunde: "17:00", corps: true },
    { was: "blocage-orga-pruefung", re: /Organisation zurücknehmen/, stunde: "17:00", corps: true },
    { was: "wochenbericht", re: /^Wochenbericht KW \d+\s*$/, stunde: "17:00", corps: true },
    { was: "frist-pruefung-berichte", re: /^Frist dépassée sur une Aufgabe/, stunde: "17:00", corps: true },
  ],
  "rz-frei-einsatzleiter": [
    { was: "plan-abschnitte", re: /^Le plan des trois Leistungsabschnitte/, stunde: "09:00", corps: true },
    { was: "sonntag-reminder", re: /^Dimanche \(SZ/, stunde: "09:00", corps: true },
    { was: "planungsassistent", re: /^Planungsassistent dans le monde perturbé/, stunde: "09:00", corps: true },
    { was: "tagesbilanz-ausfall", re: /douze hommes au travail, Durchführung/, stunde: "19:00", corps: true },
  ],
  "rz-frei-verwaltung": [
    { was: "dossiers", re: /^Dossiers des quinze relus/, stunde: "09:00", corps: true },
    // 08.10.2026 (soir) — LES TROIS CORPS SONT ÉCRITS. Ils étaient nommés sans
    // corps depuis le matin ; `corps: true` dit maintenant la vérité, et le
    // pupitre ne les compte plus comme des faits qui attendent leur main.
    { was: "dokument-anfordern", re: /^Dokument M\d\d à J-\d+/, stunde: "09:00", corps: true },
    { was: "dokument-abgelaufen", re: /^Dokument M\d\d EXPIRÉ/, stunde: "09:00", corps: true },
    { was: "au", re: /^AU J\+\d+ de M\d\d/, stunde: "09:00", corps: true },
    { was: "austritt", re: /^Austritt M\d\d/, stunde: "09:00", corps: true },
    { was: "psa", re: /^Bestellung PSA livrée/, stunde: "09:00", corps: true },
    { was: "radar", re: /^Palier J\+\d+ de M\d\d/, stunde: "09:00", corps: true },
  ],
  "rz-frei-lnb": [
    { was: "sept-slots", re: /^Les 7 slots LN de l'Abschnitt 1 ouverts/, stunde: "08:00", corps: true },
    { was: "bericht", re: /^Tagesbericht\s*\/\s*Wochenbericht LN/, stunde: "08:00", corps: true },
    { was: "fin-abschnitt-1", re: /^Fin de l'Abschnitt 1\s*:/, stunde: "08:00", corps: true },
    { was: "klaerung-sakra", re: /^LN-Klärung répondue\s*;\s*Sakra angefordert/, stunde: "08:00", corps: true },
    { was: "fin-abschnitt-2", re: /^Fin de l'Abschnitt 2\s*:/, stunde: "08:00", corps: true },
    { was: "rechnung-storno", re: /est POSÉE, puis STORNÉE avec son motif/, stunde: "08:00", corps: true },
    { was: "rechnung-nachtrag", re: /la bonne Rechnung est rattachée/, stunde: "08:00", corps: true },
    { was: "fin-abschnitt-3", re: /^Fin de l'Abschnitt 3\s*:/, stunde: "08:00", corps: true },
  ],
  "rz-frei-kraftstoff": [
    { was: "multi-files", re: /^Multi-files, clientRequestId/, stunde: "09:00", corps: true },
    { was: "beleg-inferieur", re: /^Beleg inférieur → dette au Kraftstoff-Konto/, stunde: "18:00", corps: true },
    { was: "belege-rappel", re: /^Tankbelege > 3 Tage\s*:\s*rappel/, stunde: "18:00", corps: true },
    { was: "ocr-papierkorb", re: /^OCR faux/, stunde: "18:00", corps: true },
    { was: "confirmed-shift", re: /^Confirmed shift obligatoire/, stunde: "18:00", corps: true },
    { was: "offline-ohne-km", re: /^Offline sans km/, stunde: "18:00", corps: true },
  ],
  "rz-frei-material": [
    { was: "rueckgaben", re: /^Rückgaben, Teilrückgabe/, stunde: "18:00", corps: true },
    { was: "nachbestellung", re: /^Nachbestellung\s*;\s*Vorschlag nachbestellen/, stunde: "18:00", corps: true },
    { was: "verlust-schaden", re: /^Verlust Werkzeugkoffer/, stunde: "18:00", corps: true },
  ],
  "rz-frei-lohn": [
    { was: "monatsende-buero", re: /^Fin de mois\s*:/, stunde: "18:00", corps: true },
    { was: "monatswechsel", re: /^Monatswechsel\s*:/, stunde: "18:00", corps: true },
    { was: "lohnsatz-stichtag", re: /^Date d'effet d'un Lohnsatz/, stunde: "18:00", corps: true },
    { was: "klaerungen-freigabe", re: /^Klärungen corrigées dans les modules source/, stunde: "18:00", corps: true },
    { was: "monatsabschluss", re: /^Correction du Monatsabschluss/, stunde: "18:00", corps: true },
    { was: "zweiter-monat", re: /^Lohn DÉCEMBRE \(partiel\)|^Lohn [A-ZÀ-Ü]+ \(partiel\)/, stunde: "18:00", corps: true },
  ],
  "rz-fp-frei": [
    { was: "panne", re: /^Panne .*B06|^Panne du/, stunde: "06:00", corps: true },
    { was: "tuev-sb", re: /^TÜV du Kombi Saarbrücken/, stunde: "06:00", corps: true },
    { was: "ereignis-tuev", re: /^Ereignis tuev/, stunde: "06:00", corps: true },
    { was: "nachuntersuchung", re: /^Nachuntersuchung/, stunde: "06:00", corps: true },
  ],
  "rz-frei-projektmanager": [
    { was: "soll", re: /^Soll des 7 Projekte relu/, stunde: "09:00", corps: true },
    { was: "nachtrag", re: /^Nachträge eingereicht/, stunde: "09:00", corps: true },
  ],
  // ============================================================
  //  08.10.2026 (LAUF 3) — LES TROIS RECETTES NOMMÉES DU STATISTIKER.
  //
  //  Elles ne sont PAS des recours : le câblage y conduit UN geste chacune, par
  //  un motif de FAMILIEN (spielen.mjs, 13.09). Elles avaient pourtant la MÊME
  //  maladie que les treize, sous sa deuxième forme — l'aiguillage par
  //  identifiant de geste écrit : `gesten.find((x) => x.id ===
  //  "2026-10-05|statistiker|1")` sur un cahier de novembre rend `undefined`,
  //  et la ligne suivante était `if (!g) return;`. La recette s'arrêtait AVANT
  //  d'ouvrir un écran et le geste ne recevait AUCUN verdict : pas un BLOCKED,
  //  pas un FAIL, rien. C'est la leçon du 13.09 refabriquée (« un geste qui a
  //  sa recette et ne la trouve pas se lit comme un geste sans recette »), et
  //  en pire : un silence ne se compte même pas comme un trou.
  //
  //  Leur sous-fait se nomme donc ici comme celui de tout le monde, par la
  //  phrase du geste et sans aucune date. `rz-frei-statistiker-umlage` y entre
  //  aussi : son corps lisait déjà `g.params.stunde` et bouclait sur tous les
  //  gestes reçus, mais rien ne lui nommait son sous-fait, et un aiguillage
  //  dont la clef est toujours absente est un aiguillage qui n'existe pas.
  //
  //  Les motifs visent le DÉBUT de la phrase, comme les leurs dans FAMILIEN :
  //  le Drehbuch réécrit sa prose plus souvent que ses actes. Le montant de
  //  l'Erlös ne s'écrit pas ici — il vit dans le cahier, et une phrase qui
  //  porte un nombre n'est pas une clef.
  // ============================================================
  "rz-frei-statistiker-defizit": [
    { was: "defizit-simulation", re: /^Defizit-Analyse B04/, stunde: "18:00", corps: true },
  ],
  "rz-frei-statistiker-erloes": [
    { was: "erloes-kette", re: /^Erlös .* reconstruit par la chaîne/, stunde: "18:00", corps: true },
  ],
  "rz-frei-statistiker-umlage": [
    { was: "umlage-aufteilen", re: /^Umlage du Statistiker saisie en « aufteilen »/, stunde: "18:00", corps: true },
  ],
  // Les deux recours que le Drehbuch v3 n'alimente plus gardent leur table,
  // vide : si une version suivante du cahier leur rend un geste, le refus
  // nommera la phrase au lieu de nommer un jour.
  "rz-frei-unterkunft": [],
  "rz-frei-fahrgemeinschaft": [],
  // Les quatre recours PAR ANCRE lisent leur geste par ses ancres
  // (_vt2609-l3-anker.mjs), quelle que soit la phrase : leur sous-fait est
  // toujours « anker », et il n'a jamais dépendu d'une date.
  "rz-frei-mitarbeiter": "anker",
  "rz-frei-statistiker": "anker",
  "rz-frei-qm": "anker",
  "rz-l3-anker": "anker",
};

/** ------------------------------------------------------------------
 *  LE SOUS-FAIT D'UN GESTE, DANS UNE RECETTE DONNÉE.
 *
 *  Rend { was, stunde, corps } quand un seul motif répond. Rend `was: null`
 *  avec son motif quand aucun ne répond (« sous_fait_inconnu ») ou quand deux
 *  répondent (« choix_ambigu ») : dans les deux cas le refus nomme la phrase
 *  et les sous-faits que la recette connaît, et JAMAIS un jour.
 *  ------------------------------------------------------------------ */
export function sousFaitVon(rezept, g) {
  const text = String((g && g.text) || "");
  const table = SOUS_FAITS[rezept];
  // UNE RECETTE PAR ANCRE N'A PAS DE SOUS-FAITS À DÉPARTAGER : son unique
  // sous-fait est la lecture des ancres du geste, et il vaut pour toute
  // phrase. Le dire ici évite de recopier un motif attrape-tout dans quatre
  // tables, et évite qu'il se dispute « Couverture · » avec l'autre.
  if (table === "anker") return { was: SOUS_FAIT_ANKER.was, stunde: SOUS_FAIT_ANKER.stunde, corps: true, code: "ok" };
  const tabelle = [SOUS_FAIT_ANKER, ...(table || [])];
  const treffer = tabelle.filter((s) => s.re.test(text));
  // Le sous-fait d'ancre et un sous-fait de la recette ne se disputent jamais
  // un geste : « Couverture · » n'ouvre aucune autre phrase du cahier. Si
  // cela arrivait, c'est une ambiguïté comme une autre et elle se dit.
  if (treffer.length > 1) {
    return { was: null, code: "choix_ambigu", kandidaten: treffer.map((s) => s.was),
      grund: `choix_ambigu : ${treffer.length} sous-faits de ${rezept} reconnaissent cette phrase (${treffer.map((s) => s.was).join(", ")}) — la table des motifs tranche, pas la recette` };
  }
  if (!treffer.length) {
    const connus = tabelle.map((s) => s.was);
    return { was: null, code: "sous_fait_inconnu", kandidaten: connus,
      grund: `aucun sous-fait de ${rezept} ne reconnaît cette phrase (« ${text.slice(0, 90)} ») — les sous-faits connus sont : ${connus.join(", ") || "aucun"}` };
  }
  const s = treffer[0];
  return { was: s.was, stunde: s.stunde, corps: s.corps !== false, code: "ok" };
}

/** ------------------------------------------------------------------
 *  LE CONTEXTE D'UN JOUR, DÉRIVÉ DU SOL.
 *
 *  Tout ce qu'un corps avait écrit en dur, et qu'il reçoit désormais : le
 *  rang du jour, sa phase, son Leistungsabschnitt avec ses jours, sa semaine,
 *  et les deux mois du lauf. `monat` est le PREMIER mois de la fenêtre (celui
 *  que la campagne clôt) et `monatZwei` le second (celui qui reste partiel) :
 *  le mois d'un geste ne se déduit PAS du mois de son jour, parce que la
 *  fenêtre ne tombe pas au même endroit des mois d'un lauf à l'autre (le
 *  septième jour était le 30.09, dernier jour de son mois ; il est le 02.12,
 *  déjà dans le second).
 *  ------------------------------------------------------------------ */
export function kontextVon(tag) {
  const a = abschnittVon(tag);
  const w = wocheVon(tag);
  return {
    tag,
    rang: rangVon(tag),
    laufVon: PERIODE.von || TAGE[0] || null,
    laufBis: PERIODE.bis || TAGE[TAGE.length - 1] || null,
    phase: phaseVon(tag),
    abschnitt: a,
    woche: w,
    monate: MONATE,
    monat: MONATE[0] || null,
    monatLabel: monatLabel(MONATE[0]),
    monatZwei: MONATE[1] || null,
    monatZweiLabel: monatLabel(MONATE[1]),
  };
}

/** ------------------------------------------------------------------
 *  LES PARAMÈTRES D'UN PAS DE RECOURS.
 *
 *  Trois choses, en une seule forme, pour que le câblage n'en compose pas
 *  deux :
 *   ① le SOUS-FAIT (`was`, `stunde`, `corps`) ou son refus nommé ;
 *   ② les CHAMPS DU GESTE que le Drehbuch v3 porte — `anker`, `ankerVorschlag`,
 *     `deckt`, `kette`, `maillon`. Sans eux, un geste de couverture conduit au
 *     recours de son profil arriverait à la lecture par ancre LES MAINS VIDES,
 *     et ce module aurait refabriqué le défaut qu'il corrige : la recette
 *     dirait « ce geste ne nomme aucune ancre » d'un geste qui en nomme.
 *   ③ le CONTEXTE DU JOUR, dérivé du sol.
 *
 *  `lauf` est la VERSION du cahier (3), celle que le concept nomme « LAUF 3 »,
 *  lue dans le Drehbuch — pas `datensatz.lauf`, qui porte le nom de la
 *  campagne (« VT2609 ») et dirait autre chose sous le même mot
 *  ([[un-nom-qui-ne-dit-pas-ce-que-la-valeur-est]]).
 *  ------------------------------------------------------------------ */
export function recoursParams(rezept, g) {
  const sf = sousFaitVon(rezept, g);
  return {
    lauf: DREHBUCH.version || null,
    runId: SOL.runId || DREHBUCH.runId || null,
    ...sf,
    anker: [].concat((g && g.anker) || []).filter(Boolean),
    ankerVorschlag: [].concat((g && g.ankerVorschlag) || []).filter(Boolean),
    deckt: (g && g.deckt) || [],
    kette: (g && g.kette) || null,
    maillon: (g && g.maillon) || null,
    ...kontextVon(g && g.tag),
  };
}
