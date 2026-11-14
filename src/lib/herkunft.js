// ============================================================
//  Herkunft d'une Zuordnung — « qui a attribué, et quand » (Wortlaut 24.07 :
//  « dans tout les zuordnung il doit avoir le nom et la date.. » / « tout les
//  autres zuordnung »).
//
//  Chaque domaine a historiquement nommé ces deux informations à sa façon
//  (akteur / von / wer / pruefer / zugeordnetVon ; ts / zugeordnetAm /
//  umgehaengtAm / createdAt). Plutôt que de renommer des clés déjà écrites
//  dans le KV — ce qui perdrait l'historique existant — on lit TOUS les alias
//  ici, en un seul endroit, et l'app affiche partout la même chose.
//
//  PIÈGE : `von` porte DEUX sens selon le domaine — l'auteur (Tankbeleg,
//  Rechnung) ou le DÉBUT de période (box LN : von→bis). On ne le prend donc
//  comme nom que s'il ne ressemble pas à une date.
// ============================================================
import { dateLabel } from "./dates.js";

const NAMENS_FELDER = ["zugeordnetVon", "akteur", "wer", "pruefer", "von"];
const ZEIT_FELDER = ["zugeordnetAm", "ts", "umgehaengtAm", "createdAt", "am"];

const leer = (v) => v == null || String(v).trim() === "";
/** Une date ISO / `TT.MM.JJJJ` n'est pas un nom de personne. */
const siehtNachDatumAus = (v) =>
  /^\d{4}-\d{2}-\d{2}/.test(String(v)) || /^\d{1,2}\.\d{1,2}\.\d{2,4}$/.test(String(v).trim());

/** { name, ts } d'une Zuordnung — champs vides si l'enregistrement est muet
 *  (recs écrits avant cette règle : on n'invente rien). */
export function herkunft(rec) {
  if (!rec || typeof rec !== "object") return { name: "", ts: "" };
  let name = "";
  for (const f of NAMENS_FELDER) {
    const v = rec[f];
    if (leer(v)) continue;
    if (f === "von" && (siehtNachDatumAus(v) || siehtNachUhrzeitAus(v))) continue; // début de période, ou heure d'une Schicht (n°55, fin de fichier)
    name = String(v).trim();
    break;
  }
  let ts = "";
  for (const f of ZEIT_FELDER) {
    if (!leer(rec[f])) { ts = String(rec[f]); break; }
  }
  return { name, ts };
}

/** Date lisible d'une Zuordnung — « 24.07.2026 » (jamais « Invalid Date »). */
export function herkunftDatum(ts) {
  if (leer(ts)) return "";
  const d = new Date(ts);
  return isNaN(d) ? "" : dateLabel(d);
}

/** Ligne prête à afficher : « Anna Muster · 24.07.2026 ».
 *  Chaîne vide si on ne connaît NI le nom NI la date — l'UI n'affiche alors
 *  rien plutôt qu'un « — · — » qui ferait croire à une donnée manquante. */
export function herkunftText(rec) {
  const { name, ts } = herkunft(rec);
  const datum = herkunftDatum(ts);
  const anfang = !name && !datum ? "" : !datum ? name : !name ? datum : `${name} · ${datum}`;
  // n°417 : une période FERMÉE dit aussi qui l'a fermée, et quand — sinon le
  // retrait est invisible dans l'Historie (même libellé qu'avant le geste).
  const bv = rec && rec.beendetVon ? String(rec.beendetVon).trim() : "";
  const bd = rec && rec.beendetAm ? herkunftDatum(rec.beendetAm) : "";
  if (!bv && !bd) return anfang;
  const ende = `beendet: ${[bv, bd].filter(Boolean).join(" · ")}`;
  return anfang ? `${anfang} · ${ende}` : ende;
}

/** Idem, préfixé du verbe métier — « Zugeordnet von Anna Muster · 24.07.2026 ». */
// `herkunftLabel` a été RETIRÉ le 08.08 (inventaire des fonctions jamais
// appelées). Elle préfixait `herkunftText` d'un verbe métier — « Zugeordnet
// von Anna · 24.07.26 ». Aucun écran ne l'a jamais demandé : les dix endroits
// qui affichent une provenance utilisent `herkunftText` et écrivent leur
// propre verbe autour. Une seule mise en forme, celle qui sert.

// ============================================================
//  n°273 (19.08) — UNE PROVENANCE NE VAUT QUE POUR SA FACTURE.
//
//  Le sidecar `state:rechnungzuordnung` est indexé par KASTEN (`wtag|bi`), pas
//  par numéro de facture. Un écran qui affiche « qui a attribué » à côté d'un
//  numéro lisait donc la trace du Kasten, quelle que soit la facture affichée.
//  Mesuré en production le 19.08, sur le même chantier et à trois minutes
//  d'intervalle : RK-2026-3 attribuée puis retirée depuis le module Statistique
//  (qui, avant ce défaut, n'écrivait NI ne nettoyait le sidecar), puis
//  RK-2026-2 posée — et le Baustellen-Postfach annonçait
//  « 🧾 RK-2026-2 … · Administrator · 19.08.26 » alors qu'Administrator n'avait
//  jamais touché RK-2026-2. Une trace périmée se recollait à la suivante.
//
//  Wortlaut 155 : « tout écart doit être VISIBLE, jamais résolu en silence ».
//  On ne masque donc pas la trace divergente — on RETOURNE le numéro dont elle
//  parle, à charge de l'écran de le nommer. Trois cas, et un seul silence :
//    · rec absent            → rien (il n'y a pas de trace) ;
//    · rec.nr vide (ancien)  → la trace s'affiche : on ne peut pas AFFIRMER
//                              qu'elle diverge, et l'inventer serait pire ;
//    · rec.nr ≠ nr affiché   → texte vide + `fremd` = le numéro de la trace.
// ============================================================
export function herkunftFuerRechnung(rec, nr) {
  if (!rec || typeof rec !== "object") return { text: "", fremd: "" };
  const recNr = leer(rec.nr) ? "" : String(rec.nr).trim();
  const zeigNr = leer(nr) ? "" : String(nr).trim();
  if (recNr && zeigNr && recNr !== zeigNr) return { text: "", fremd: recNr };
  return { text: herkunftText(rec), fremd: "" };
}

/** Champs à ÉCRIRE dans un nouveau rec de Zuordnung — un seul appel pour que
 *  tous les domaines stockent la même paire, quel que soit leur historique. */
export function herkunftFelder(akteur, jetzt) {
  return {
    zugeordnetVon: (akteur && String(akteur).trim()) || "",
    zugeordnetAm: jetzt || new Date().toISOString(),
  };
}

// ============================================================
//  F2 · 28.09.2026 — TROIS COUCHES DE VÉRITÉ, JAMAIS MÉLANGÉES.
//
//  « Tout fait porte sa couche : Plan, Befund, Beleg. Toute valeur porte sa
//  provenance : source, auteur, heure, version. Une couche n'écrase jamais une
//  couche inférieure en silence, une couche supérieure ne se déduit jamais
//  d'une inférieure. »
//
//  Ce que le diagnostic a mesuré, phrase trois : une croix au plan fabrique un
//  LN `akzeptiert` sans document (`ln/logic.js:127`) ; un bouton accepte une
//  photo jamais ouverte (`App.jsx:9580`) ; une sortie de stock vaut
//  consommation. Chaque fois, une couche SUPÉRIEURE est déduite d'une
//  INFÉRIEURE, et personne ne peut plus dire d'où le fait vient.
//
//  Ce que la phase A pose, et rien de plus : LA FORME, et la règle qui refuse
//  une pose sans source ni auteur. Les écrans ne changent pas ici.
//
//  Attention au mot : `schicht` est la COUCHE (Plan / Befund / Beleg), pas la
//  Schicht de travail. C'est le vocabulaire du concept, on ne le renomme pas.
// ============================================================

/** Les trois couches, de la plus basse à la plus haute. L'ordre EST la règle :
 *  c'est lui qui dit ce qui se déduit de quoi (rien, vers le haut). */
export const HERKUNFT_SCHICHTEN = ["plan", "befund", "beleg"];
export const herkunftSchichtRang = (s) => HERKUNFT_SCHICHTEN.indexOf(String(s || "").toLowerCase());
export const istHerkunftSchicht = (s) => herkunftSchichtRang(s) >= 0;

export const HERKUNFT_OHNE_SCHICHT = "Ohne Schicht (plan, befund, beleg) ist die Angabe keine Herkunft.";
export const HERKUNFT_OHNE_QUELLE = "Ohne Quelle darf ein Befund oder Beleg nicht gesetzt werden.";
export const HERKUNFT_OHNE_AUTOR = "Ohne Autor darf ein Befund oder Beleg nicht gesetzt werden.";

/** La forme UNIQUE d'une provenance. Les champs absents restent vides : on ne
 *  remplit ni l'auteur ni l'heure par déduction (n°450, « un inconnu montré
 *  comme un fait »). */
export function herkunftForm({ schicht = "", quelle = "", autor = "", zeit = "", version = "" } = {}) {
  return {
    schicht: String(schicht || "").toLowerCase(),
    quelle: String(quelle || "").trim(),
    autor: String(autor || "").trim(),
    zeit: String(zeit || "").trim(),
    version: String(version || "").trim(),
  };
}

/**
 *  LA PORTE. Rend `{ ok, grund }` — et un refus dit toujours son motif.
 *
 *  Ce qui est refusé : une valeur de couche SUPÉRIEURE (`befund`, `beleg`)
 *  posée sans `quelle` ni `autor`. Un `plan` n'exige pas de source : le plan
 *  est ce que la maison décide, il ne prouve rien et ne prétend rien prouver.
 *  Un `befund` dit ce qui a eu lieu, un `beleg` le prouve : sans « qui l'a dit
 *  et d'où », ce n'est pas un constat, c'est une supposition portant un nom de
 *  constat — exactement ce que F2 ferme.
 */
export function herkunftPruefen(h) {
  const f = herkunftForm(h || {});
  if (!istHerkunftSchicht(f.schicht)) return { ok: false, grund: HERKUNFT_OHNE_SCHICHT };
  if (f.schicht === "plan") return { ok: true, grund: "" };
  if (!f.quelle) return { ok: false, grund: HERKUNFT_OHNE_QUELLE };
  if (!f.autor) return { ok: false, grund: HERKUNFT_OHNE_AUTOR };
  return { ok: true, grund: "" };
}

/** Cette pose écrase-t-elle une couche INFÉRIEURE en silence ? Rend `true`
 *  quand la nouvelle couche est plus basse ou égale : l'appelant doit alors
 *  montrer l'écart plutôt que de remplacer (Wortlaut 155, « tout écart doit
 *  être VISIBLE, jamais résolu en silence »). Une couche inconnue ne décide
 *  rien : la question ne se pose pas, on répond `false`. */
export function herkunftUeberschreibtNachUnten(alt, neu) {
  const a = herkunftSchichtRang(alt && alt.schicht);
  const n = herkunftSchichtRang(neu && neu.schicht);
  if (a < 0 || n < 0) return false;
  return n <= a;
}

// herkunft — garde du n°55 (l-revue-b, repliée en fin de fichier, règle de forme s-lib37).
// ------------------------------------------------------------
//  l-revue-b (11.11.2026) · n°55 — `von` A UN TROISIÈME SENS, ET C'ÉTAIT UNE
//  HEURE.
//
//  L'en-tête de ce fichier nomme déjà le piège : « `von` porte DEUX sens selon
//  le domaine — l'auteur (Tankbeleg, Rechnung) ou le DÉBUT de période (box
//  LN) ». Il en a un troisième, et c'est le plus répandu de la maison : une
//  HEURE. Une ligne de Durchführung est bâtie par `{ ...e }` sur l'Einsatz du
//  plan, et ses `von` / `bis` viennent de `splitUhrzeit(D.uhrzeit)`
//  (`modules/durchfuehrung/abschluss.js` l.215-221) : « 06:00 ».
//
//  MESURÉ (sonde pure sur ce module) : `herkunftText({ von: "06:00", ts: … })`
//  rend **« 06:00 · 24.07.26 »**, et l'écran du board écrit
//  « Erfasst von 06:00 · 24.07.26 » (`DurchfuehrungBoard.jsx` l.547). Le cas
//  normal est couvert — le constat pose `akteur`, qui passe AVANT `von` dans
//  la liste des alias — mais un constat sans auteur (une fiche d'avant la
//  règle : « recs écrits avant cette règle : on n'invente rien », trois lignes
//  plus haut) montrait l'heure du plan comme la personne qui a saisi.
//
//  C'est « ein Unbekanntes als Tatsache zeigen » (n°449) : non pas un vide,
//  mais un FAUX nom, et qui a l'air d'un fait. Une heure n'est pas un nom ;
//  personne ne s'appelle « 06:00 ». La garde rejoint donc celle de la date :
//  mêmes trois formes que la maison écrit (« 6:00 », « 06:00 », « 06:00:00 »).
// ------------------------------------------------------------
function siehtNachUhrzeitAus(v) { return /^\d{1,2}:\d{2}(:\d{2})?$/.test(String(v).trim()); }
