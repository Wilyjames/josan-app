// ============================================================
//  F1 · 28.09.2026 (concept de professionnalisation, clause 219 du Wortlaut)
//  L'IDENTITÉ D'UNE SCHICHT NE DOIT PLUS ÊTRE SA POSITION.
//
//  Phrase deux du diagnostic : « L'identité d'une Schicht et d'un chantier est
//  positionnelle. La clé des LN, des photos, des affectations de facture et des
//  contrôles est `semaine|index du bloc|jour`. » Mesuré et écrit dans
//  `docs/UPDATES-13/ECART-updates-9-13.md` (« La clé d'identification et ce qui
//  arrive si un bloc bouge ») : la SUPPRESSION réindexe (baustelleCascade.js),
//  la DUPLICATION ne réindexe rien (App.jsx, `w.blocks.splice(bi+1,0,cp)`) —
//  après une duplication, les LN, les photos et les factures des Kästen
//  suivants glissent d'un cran.
//
//  `sid` est l'identifiant persistant d'UNE cellule de jour (`block.days[d]`).
//  Il ne se dérive NI du titre, NI de l'index, NI du Kunde : dériver l'identité
//  de ce qui change (on renomme un chantier, on déplace un Kasten) rendrait
//  l'identité aussi fragile que la position qu'on vient de quitter.
//
//  DEUX FAMILLES, et la différence se lit dans le préfixe.
//    `s1-…`  POSÉ à la création (leererTag, emptyBlock, copie de semaine,
//            duplication d'un Kasten). Aléatoire : il ne dit rien de la
//            cellule, et c'est voulu.
//    `s0-…`  DÉRIVÉ de la position, UNIQUEMENT pour les semaines déjà stockées
//            qui n'ont pas encore de sid. C'est un pont de migration, pas un
//            identifiant : recalculé à chaque lecture — donc STABLE d'une
//            lecture à l'autre tant que la semaine n'est pas réécrite — et
//            FIGÉ à la première écriture, où il devient persistant comme les
//            autres. Tant qu'il n'est pas figé, il suit encore la position ;
//            `istAbgeleiteteSid` permet à un lecteur de le savoir plutôt que
//            de le croire.
//
//  Ce fichier n'importe RIEN du domaine : il est lu par `lib/woche.js`, qui est
//  la racine de presque tout. Une dépendance de plus ici serait une boucle.
//  Seule exception (V2 §5.4) : tagMarken.js, qui n'importe que la carte des clés.
// ============================================================
import { schalterAn } from "./schalterKarte.js"; import { markenNormalisieren, tagGeplant } from "./tagMarken.js";   // C2-KONZEPT-RESTE 22.12 : deux feuilles sans aucun import du domaine (la règle ci-dessus tient : pas de boucle)
import { mitUrsprung as mitOriginal } from "./tagMarken.js";   // C2-LUECKEN-A P3 (concept:v2_identitaet_1222)

export const SID_NEU_PRAEFIX = "s1-";
export const SID_ABGELEITET_PRAEFIX = "s0-";

/** Une empreinte déterministe, sans dépendance : FNV-1a 32 bits, la même
 *  mécanique que `inhaltsEmpreinte` (dokumentation/archiv.js). Pas de
 *  `crypto` : ce code tourne aussi dans un banc Node sans WebCrypto. */
function empreinte(s) {
  let h = 0x811c9dc5;
  const t = String(s);
  for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0");
}

// Le compteur évite deux sid identiques dans la même milliseconde (une copie
// de semaine en pose 7 × N d'un coup) ; `Math.random` évite qu'un rechargement
// de page reparte sur la même série.
let lauf = 0;
/** Un identifiant NEUF, lié à rien : création, copie de semaine, duplication. */
export function neueSid() {
  lauf = (lauf + 1) % 0xffffff;
  return SID_NEU_PRAEFIX + Date.now().toString(36) + "-" +
    lauf.toString(36) + "-" + Math.random().toString(36).slice(2, 8);
}

/** Le pont de migration d'une cellule SANS sid : déterministe et stable tant
 *  que la semaine n'est pas réécrite. Deux lectures de la même cellule rendent
 *  le même texte, ce qui suffit pour que les clés `tag|bi|d` se traduisent
 *  pendant la bascule. */
export function abgeleiteteSid(weekTag, bi, d) {
  return SID_ABGELEITET_PRAEFIX + empreinte(`${weekTag}|${bi}|${d}`);
}

/** Ce sid n'est-il qu'un pont de migration ? Un lecteur qui doit savoir si
 *  l'identité est VRAIMENT posée le demande ici — il ne le devine pas. */
export const istAbgeleiteteSid = (sid) => String(sid || "").startsWith(SID_ABGELEITET_PRAEFIX);

/** Le sid d'une cellule relue : celui du magasin s'il existe, sinon le pont.
 *  C'est l'unique endroit qui tranche — deux fabricants d'une même identité
 *  finissent toujours par diverger (la leçon du n°319 / n°323). */
export function sidFuer(gespeichert, weekTag, bi, d) {
  const s = String(gespeichert == null ? "" : gespeichert).trim();
  return s || abgeleiteteSid(weekTag, bi, d);
}

// ------------------------------------------------------------
//  LA TRADUCTION DES ANCIENNES CLÉS
//
//  LN, Postfach, Bestätigung, Durchführung, Kraftstoff et fichiers écrivent
//  tous `tag|bi|d` (ou `b<bi>:t<d>`). Ils migreront chacun à leur heure ; en
//  attendant, ces deux fonctions font l'aller et le retour, pour qu'aucun
//  d'eux n'ait à refabriquer la correspondance de son côté.
// ------------------------------------------------------------

/** La clé historique d'une Schicht — la seule forme, écrite une fois. */
export const schichtSchluessel = (weekTag, bi, d) => `${weekTag}|${bi}|${d}`;

/** `"tag|bi|d"` → { weekTag, bi, d }, ou null si ce n'est pas une clé de
 *  Schicht. Le tag contient lui-même des points et des tirets : on découpe
 *  par la DROITE, jamais par le premier séparateur. */
export function schluesselTeile(schluessel) {
  const m = String(schluessel || "").match(/^(.+)\|(\d+)\|(\d+)$/);
  return m ? { weekTag: m[1], bi: Number(m[2]), d: Number(m[3]) } : null;
}

/** Le sid désigné par une clé historique, ou "" si la cellule n'existe pas.
 *  `weeks` est la liste des semaines DÉPLIÉES (forme `unpackWeek`). */
export function schichtVonSchluessel(weeks, schluessel) {
  const t = schluesselTeile(schluessel);
  if (!t) return "";
  const w = (weeks || []).find((x) => x && x.tag === t.weekTag);
  const b = w && (w.blocks || [])[t.bi];
  const D = b && (b.days || [])[t.d];
  if (!D) return "";
  return sidFuer(D.sid, t.weekTag, t.bi, t.d);
}

/** L'inverse : où vit CE sid aujourd'hui ? Rend `"tag|bi|d"`, ou "" s'il n'est
 *  plus nulle part — un sid inconnu n'est pas une position à deviner. */
export function schluesselVonSchicht(weeks, sid) {
  const ziel = String(sid || "").trim();
  if (!ziel) return "";
  for (const w of weeks || []) {
    if (!w) continue;
    const blocks = w.blocks || [];
    for (let bi = 0; bi < blocks.length; bi++) {
      const days = (blocks[bi] && blocks[bi].days) || [];
      for (let d = 0; d < days.length; d++) {
        if (days[d] && sidFuer(days[d].sid, w.tag, bi, d) === ziel) return schichtSchluessel(w.tag, bi, d);
      }
    }
  }
  return "";
}

/** L'index complet sid → position, pour un consommateur qui a beaucoup de clés
 *  à traduire (une seule traversée au lieu d'une par clé). */
export function sidIndex(weeks) {
  const out = new Map();
  for (const w of weeks || []) {
    if (!w) continue;
    const blocks = w.blocks || [];
    for (let bi = 0; bi < blocks.length; bi++) {
      const days = (blocks[bi] && blocks[bi].days) || [];
      for (let d = 0; d < days.length; d++) {
        if (!days[d]) continue;
        const s = sidFuer(days[d].sid, w.tag, bi, d);
        if (!out.has(s)) out.set(s, { weekTag: w.tag, bi, d });
      }
    }
  }
  return out;
}

/** Les cellules d'un bloc reçoivent des sid NEUFS — copie de semaine et
 *  duplication d'un Kasten. La copie est une AUTRE Schicht : lui laisser les
 *  identifiants de l'original ferait pointer deux cellules sur un seul LN.
 *  Fonction pure : elle rend un bloc neuf, elle n'écrit pas dans l'ancien. */
export function blockMitNeuenSids(block) {
  if (!block || typeof block !== "object") return block;
  // deux clés, un seul sens : concept:v2_identitaet_1222 (LUECKEN-A P3, contient la copie d'un seul jour et l'affichage) ou fix:plan_kopie_ursprung_1222
  return { ...block, days: (block.days || []).map((D) => { if (!D) return D; const Q = mitOriginal(D, D.sid); return mitUrsprung({ ...Q, sid: neueSid() }, Q); }) };
}

/** Idem pour une semaine entière (copie de semaine). */
export function wocheMitNeuenSids(week) {
  if (!week || typeof week !== "object") return week;
  return { ...week, blocks: (week.blocks || []).map((b) => (b ? blockMitNeuenSids(b) : b)) };
}

/** fix:plan_kopie_ursprung_1222 (concept 5.4 : une copie a sa propre identité ET une référence à son origine) — AN : un jour
 *  PLANIFIÉ copié (Kasten, semaine) garde le sid de la Schicht d'origine dans sa marque `ursprungSid`. AUS, jour vide ou origine
 *  sans sid : la copie d'hier, à l'octet. Un sid « s0- » compte : il est figé à la première écriture (en-tête). */
export const KOPIE_URSPRUNG_SCHALTER = "fix:plan_kopie_ursprung_1222";
function mitUrsprung(kopie, original) {
  let an = false;
  try { an = schalterAn(KOPIE_URSPRUNG_SCHALTER) === true; } catch { an = false; }
  if (!an || !original.sid || !tagGeplant(original)) return kopie;
  const m = markenNormalisieren({ ...(original.marken || {}), ursprungSid: original.sid });
  return m ? { ...kopie, marken: m } : kopie;
}
