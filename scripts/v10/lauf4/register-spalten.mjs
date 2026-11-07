// ============================================================
//  LAUF 4 · LES COLONNES BANC ET ÉCRAN DES DEUX REGISTRES (Wortlaut 541).
//
//  Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md, §5 (le
//  Gate Sweep joué), §6 (la Seitenabdeckung jouée dans l'histoire) et §11
//  (les critères de fin). Clause 541 : « le test doit retester le gate sweep
//  et le seitenabdeckung mm a l ecran ». Le code ne suffit plus : chaque
//  contrôle de chaque porte et chaque fonction porte deux colonnes de plus,
//  le BANC (le joueur du banc, lot K2) et l'ÉCRAN (le joueur Playwright, lot
//  K9), chacune avec la preuve qui la porte.
//
//  CE QUE CE MODULE FAIT. Il lit les preuves du LAUF 4, et SEULEMENT elles :
//    docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-BANC-<jour>.jsonl   (le banc)
//    docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-<jour>.jsonl        (l'écran)
//  au premier niveau du dossier, et pour un <jour> de la fenêtre du lauf
//  (26.11 au 16.12.2026). Un registre de septembre, du bloc BE, de H2 ou du
//  LAUF 3 (archivé sous PROBE/) ne colore jamais ces colonnes, même copié
//  dans le dossier par erreur : son nom ou son jour le trahit.
//  Puis il rend, pour chaque contrôle et chaque fonction, une cellule :
//    { stand: "nicht gespielt" }
//    { stand: "PASS", beweis: { geste, datei, zeile }, n }
//    { stand: "FAIL", beweis: { geste, datei, zeile, statut, grund }, n }
//  « datei » est le nom du fichier dans le dossier du LAUF 4, « zeile » la
//  ligne (à partir de 1), « geste » l'id du geste du Drehbuch.
//
//  CE QU'IL NE FAIT PAS. Il n'écrit rien. Les deux bancs qui possèdent les
//  registres (src/__tests__/gate-sweep.test.js et seiten-abdeckung.test.js)
//  l'importent et écrivent src/diagnose/*.json ; deux écrivains du même
//  fichier, c'est une vérité de trop. En ligne de commande, il MONTRE ce
//  qu'il lit : node scripts/v10/lauf4/register-spalten.mjs [dossier]
//
//  LES RÈGLES, ÉCRITES ICI POUR ÊTRE DISCUTABLES.
//  1. Un passage rejoué ne compte qu'une fois : sa DERNIÈRE ligne. Un passage,
//     c'est un geste joué par une recette et un joueur (`id`, `rezept`,
//     `spieler`, la clef du LAUF 2) : deux joueurs du même geste gardent
//     chacun leur verdict, et le FAIL de l'un ne se cache pas derrière le PASS
//     de l'autre. « Dernière » se lit, au banc, dans l'ordre d'écriture
//     (fichier puis ligne : l'horloge du banc est pilotée, elle ne dit pas
//     l'ordre réel) ; à l'écran, à l'horloge réelle `zeit` de la ligne, lue
//     comme une date, puis dans l'ordre d'écriture.
//  2. Une cellule est PASS quand au moins un geste l'a jouée et que la
//     dernière ligne de CHACUN de ces gestes dit PASS. Une seule dernière
//     ligne qui ne dit pas PASS (FAIL, BLOCKED, OHNE, un statut absent ou
//     inconnu) la fait FAIL : un inconnu n'est jamais un vert.
//  3. Un geste déclaré non joué (« nicht gespielt », « offen », « skip »,
//     « FREI » du LAUF 2 : sans recette, laissé à l'agent) ne colore rien.
//  4. Ce qu'un geste prouve se lit dans sa ligne de preuve, et sinon dans
//     le Drehbuch du LAUF 4 (même id) : `tor` et `kontrollen` pour les
//     contrôles d'une porte d'écriture ; `deckt` « kontrolle:<porte>|<CONTRÔLE> »
//     pour un essai nommé ; `tor` ou `deckt` « tor:<porte> » pour une porte de
//     LECTURE, dont les onze contrôles (tous « L ») sont prouvés par la
//     lecture ; `deckt` « funktion:…|<ancre> » et `be` pour les fonctions.
//     Un geste qui passe par une porte d'écriture sans nommer de contrôle
//     n'en prouve aucun : rien ne se déduit. Une LECTURE (tor null) qui nomme
//     des contrôles (la cloche qui prouve NOTIFICATION) les prouve pour la
//     porte d'écriture du geste dont elle dépend (`nach`) ; sans elle, ses
//     contrôles sont « nicht zuordenbar », nommés, et les bancs rougissent.
//  5. `kontrollen` peut être une liste (le verdict de la ligne vaut pour
//     chacun) ou un objet { CONTRÔLE: statut } (un verdict par essai).
//  6. Les suites d'une fonction (Rückweg, mois clos, avis, Verlauf) se
//     lisent dans les contrôles JOUÉS des portes D'ÉCRITURE que ses gestes
//     appellent (RÜCKWEG, CLOSED MONTH, NOTIFICATION, AUDIT) : FAIL si une
//     porte échoue, PASS si toutes passent, « nicht gespielt » sinon. Une
//     fonction qui ne fait que lire n'a pas de suite : « ohne Objekt ».
//  6 bis. CE QU'UNE PREUVE A LE DROIT D'ÉCRIRE, figé à l'intégration de la
//     nuit du 12.10 et vérifié ici même, pour que plus personne ne le devine.
//
//     TROIS FORMES DE `kontrollen` vivent dans les preuves, et les trois sont
//     lues :
//       a. la liste de NOMS, telle que le geste du Drehbuch l'écrit :
//          ["GOOD ACTOR", "AUDIT"] — le verdict de la ligne vaut pour chacun ;
//       b. l'objet NOM → VERDICT : { "AUDIT": "FAIL", "GOOD ACTOR": "PASS" } —
//          un verdict par essai, et c'est LUI qui l'emporte sur celui de la
//          ligne, y compris pour le statut que cite un rouge ;
//       c. la liste d'OBJETS RÉSULTATS que le joueur du banc (lot K2) écrit :
//          [{ kontrolle: "AUDIT", verdict: "PASS", … }], un par exécuteur joué.
//          Sans cette forme, le lecteur criait « contrôle inconnu [object
//          Object] » sur chaque ligne du joueur.
//
//     LE SÉPARATEUR D'UN `deckt` COMPOSÉ EST LA BARRE, JAMAIS LE DIÈSE :
//     « kontrolle:<porte>|<CONTRÔLE> ». La porte se lit jusqu'à la DERNIÈRE
//     barre, parce qu'un nom de contrôle peut porter une barre oblique
//     (« STALE VERSION/CAS ») mais jamais une barre droite. Écrit avec un
//     dièse, le nom entier devient la porte et rien ne s'y pose : la faute a
//     coûté 1 434 fausses portes inconnues avant d'être vue. Mesuré ici :
//     « kontrolle:lohnRepository.speichern#AUDIT » rend la porte
//     « lohnRepository.speichern#AUDIT » et un contrôle vide.
//
//  7. Une preuve qui nomme une porte, un contrôle ou une ancre inconnus
//     est « verwaist » : les bancs la nomment et rougissent, parce qu'une
//     couverture qui ne se pose sur aucune ligne est une couverture perdue
//     en silence. UNE SEULE EXCEPTION, et elle est signée : une porte absente
//     du registre mais inscrite dans `LAUF-4/TORE-AUSSER-REGISTER.json` n'est
//     pas perdue en silence, parce que la liste d'exclusions EST son acte,
//     avec sa classe et son motif. Une porte hors registre qui n'y est pas
//     signée rend les bancs rouges, et un CONTRÔLE inconnu reste rouge dans
//     tous les cas : aucune signature ne couvre un nom de contrôle inventé.
//     De même une ligne illisible, une ligne dont le `tag` n'est
//     pas le jour de son fichier, et une ligne dont l'`empreinte` ne
//     répond plus au geste du Drehbuch (le geste a changé depuis qu'il a
//     été joué : sa preuve ne se reporte pas sur le geste nouveau).
// ============================================================
import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FENSTER, liesDrehbuch, DREHBUCH_DIR } from "./geste-schema.mjs";
// 15.10.2026 · K12 — LES DEUX SOURCES DES DÉRIVATIONS DE DETTES, importées
// statiquement. Aucun cycle : ni `gate-sweep.mjs` ni `kontrollen.mjs`
// n'importe ce fichier (vérifié). Le COÛT reste paresseux là où il est :
// charger `kontrollen.mjs` ne fait qu'analyser un littéral, tandis que
// `balayen()` balaie l'arbre — il n'est donc APPELÉ que si le lecteur
// touche vraiment la dette, et jamais à l'import.
import { FAKTEN as FAKTEN_K } from "./kontrollen.mjs";
import { balayen as balayenK } from "../gardes/gate-sweep.mjs";

export const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
/** Le seul dossier dont les preuves colorent les colonnes (clause 541). */
export const LAUF4_DIR = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4");
export const BEWEIS_ORDNER = "docs/AUTOPILOT/VT2609/LAUF-4";

export const SEITEN = Object.freeze(["banc", "ecran"]);
export const PASS = "PASS";
export const FAIL = "FAIL";
export const OFFEN = "nicht gespielt";
// BLOCKED est déclaré plus bas, avec la mesure qui l'a fait poser.
export const STAENDE = Object.freeze([PASS, FAIL, "BLOCKED", "ohne Objekt", OFFEN]);
/** Une suite d'une fonction qui ne fait que lire : rien ne lui est demandé. */
export const OHNE = "ohne Objekt";
export const FOLGE_STAENDE = Object.freeze([PASS, FAIL, OFFEN, OHNE]);

/** Le nom de fichier de chaque côté. Le jour est capturé pour la fenêtre. */
export const DATEI_MUSTER = Object.freeze({
  banc: /^BEWEIS-BANC-(\d{4}-\d{2}-\d{2})\.jsonl$/,
  ecran: /^BEWEIS-(\d{4}-\d{2}-\d{2})\.jsonl$/,
});

/** Les onze contrôles, dans l'ordre du cahier (le même que gate-sweep.json). */
export const KONTROLLEN = Object.freeze([
  "GOOD ACTOR", "WRONG ACTOR", "LIVE RIGHT REMOVED", "CLOSED MONTH", "MISSING REASON",
  "STALE VERSION/CAS", "DOUBLE CLICK", "IDEMPOTENCE", "AUDIT", "NOTIFICATION", "RÜCKWEG",
]);

/** Les quatre suites d'une fonction, et le contrôle de porte qui les mesure. */
export const FOLGEN = Object.freeze({
  rueckweg: "RÜCKWEG",
  monatLock: "CLOSED MONTH",
  notification: "NOTIFICATION",
  verlauf: "AUDIT",
});

const NICHT_GESPIELT = /^(nicht[ _]gespielt|offen|skip(ped)?|übersprungen|uebersprungen|non joué|non joue|frei)$/i;
const kurz = (s, n = 150) => { const z = Array.from(String(s || "")); return z.length > n ? z.slice(0, n - 1).join("") + "…" : z.join(""); };

/** Le verdict d'une ligne : PASS, FAIL, ou null quand le geste n'a pas été joué. */
export function verdictVon(roh) {
  if (roh === undefined || roh === null || String(roh).trim() === "") return FAIL;
  const s = String(roh).trim();
  if (s.toUpperCase() === PASS) return PASS;
  if (NICHT_GESPIELT.test(s)) return null;
  return FAIL;
}

/**
 * 13.10.2026 (Wortlaut 541, audit M6 étendu aux portes) — UN REFUS DU MONDE
 * N'EST PAS UN ROUGE DE L'APP.
 *
 * `verdictVon` range tout ce qui n'est pas PASS dans FAIL. Mesuré ce jour sur
 * le rejeu de K2 : des 13 343 cibles de contrôle que les preuves posent,
 * 6 115 (45,8 %) portent un verdict qui n'est PAS une réponse de l'app —
 * 4 065 NICHT_SPIELBAR (le geste ne se joue pas au banc), 1 826 MONDE (la
 * prémisse n'était pas semée) et 224 FEHLER (c'est le banc qui a levé, pas
 * l'app qui a répondu). Les peindre en rouge accusait l'app de ce que le
 * monde n'avait pas semé, et noyait les vrais rouges dans quatre mille faux.
 *
 * C'est exactement la règle que l'audit M6 a fait poser le 12.10 pour la
 * Seitenabdeckung, et qui manquait à la colonne des portes : BLOCKED est un
 * QUATRIÈME état, avec le motif que la recette a écrit et qu'on ne réécrit
 * pas, hors du compte du jouable (clauses 497 et 500). Un BLOCKED SANS MOTIF
 * reste rouge : sans motif, rien ne distingue un blocage d'un silence.
 */
export const BLOCKED = "BLOCKED";
const BLOCK_MUSTER = /^(nicht[_ ]spielbar|unspielbar|monde|welt|fehler|blocked|blockiert|gesperrt)$/i;

/** PASS, FAIL, BLOCKED, ou null quand le geste n'a pas été joué du tout. */
export function standVon(roh, grund) {
  const v = verdictVon(roh);
  if (v !== FAIL) return v;
  if (!BLOCK_MUSTER.test(String(roh == null ? "" : roh).trim())) return FAIL;
  return grund ? BLOCKED : FAIL;
}

/**
 * L'empreinte d'un geste : ce qu'il prouve (porte, contrôles, éléments
 * couverts), en huit chiffres hexadécimaux. Un joueur qui l'écrit dans sa
 * ligne (`empreinte`) garde sa preuve attachée au geste TEL QU'IL A ÉTÉ
 * JOUÉ : si le Drehbuch change ensuite, la ligne est nommée, jamais reportée
 * en vert sur un geste qu'elle n'a pas joué.
 */
/** L'empreinte d'un texte, en huit chiffres hexadécimaux (même technique). */
export function textEmpreinte(text) {
  let h = 0x811c9dc5;
  for (const ch of Buffer.from(String(text || ""), "utf8")) { h ^= ch; h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0");
}

export function gesteEmpreinte(g) {
  const kn = g && g.kontrollen;
  const kontrollen = Array.isArray(kn) ? [...kn].map(String).sort() : (kn && typeof kn === "object" ? Object.keys(kn).sort() : []);
  const text = JSON.stringify([g && g.tor ? String(g.tor) : null, kontrollen, [...((g && g.deckt) || [])].map(String).sort()]);
  let h = 0x811c9dc5;
  for (const ch of Buffer.from(text, "utf8")) { h ^= ch; h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0");
}

/** Les fichiers de preuve d'un côté : premier niveau du dossier, jour dans la fenêtre. */
export function beweisDateien(dir, seite, fenster = FENSTER) {
  const muster = DATEI_MUSTER[seite];
  if (!muster) throw new Error(`côté inconnu : ${seite}`);
  if (!existsSync(dir)) return [];
  const raus = [];
  for (const name of readdirSync(dir).sort()) {
    const m = name.match(muster);
    if (!m) continue;
    if (m[1] < fenster.von || m[1] > fenster.bis) continue;
    if (!statSync(join(dir, name)).isFile()) continue;
    raus.push({ name, tag: m[1] });
  }
  return raus;
}

/**
 * Toutes les lignes de preuve d'un côté, chacune avec son fichier et sa ligne.
 * Rend { zeilen, dateien, unlesbar } ; une ligne illisible est NOMMÉE, jamais
 * avalée en silence.
 */
export function beweiseLesen(dir, seite, fenster = FENSTER) {
  const dateien = beweisDateien(dir, seite, fenster);
  const zeilen = [];
  const unlesbar = [];
  for (const d of dateien) {
    const text = readFileSync(join(dir, d.name), "utf8");
    text.split("\n").forEach((l, i) => {
      if (!l.trim()) return;
      let o;
      try { o = JSON.parse(l); } catch (e) { unlesbar.push({ datei: d.name, zeile: i + 1, fehler: e.message }); return; }
      if (!o || typeof o !== "object" || !o.id) { unlesbar.push({ datei: d.name, zeile: i + 1, fehler: "ligne sans id de geste" }); return; }
      // Le jour de la ligne est celui de son fichier : une ligne d'un autre
      // tour collée ici ne colore rien, elle est nommée.
      if (o.tag && String(o.tag) !== d.tag) {
        unlesbar.push({ datei: d.name, zeile: i + 1, fehler: `tag ${o.tag} dans le fichier du ${d.tag}` });
        return;
      }
      const roh = o.statut ?? o.urteil ?? o.verdict;
      zeilen.push({
        id: String(o.id),
        seite,
        rezept: o.rezept ? String(o.rezept) : "",
        spieler: o.spieler ? String(o.spieler) : "",
        empreinte: o.empreinte ? String(o.empreinte) : "",
        tag: o.tag || d.tag,
        zeit: String(o.zeit || ""),
        datei: d.name,
        dateiTag: d.tag,
        zeile: i + 1,
        roh: roh === undefined || roh === null ? "" : String(roh),
        verdikt: verdictVon(roh),
        stand: standVon(roh, kurz(o.grund || o.motif || "")),
        grund: kurz(o.grund || o.motif || ""),
        tor: o.tor === undefined ? undefined : o.tor,
        kontrollen: o.kontrollen === undefined ? undefined : o.kontrollen,
        deckt: Array.isArray(o.deckt) ? o.deckt.map(String) : undefined,
        be: Array.isArray(o.be) ? o.be.filter(Boolean).map(String) : [],
      });
    });
  }
  return { zeilen, dateien: dateien.map((d) => d.name), unlesbar };
}

/** Ce que la ligne ne dit pas, le Drehbuch le dit (même id). */
export function mitDrehbuch(zeilen, gesten) {
  const parId = new Map((gesten || []).filter((g) => g && g.id).map((g) => [g.id, g]));
  const nachToreVon = (g) => [...new Set(((g && g.nach) || []).map((v) => parId.get(v)).filter((v) => v && v.tor).map((v) => String(v.tor)))];
  return zeilen.map((z) => {
    const g = parId.get(z.id);
    if (!g) return { ...z, imDrehbuch: false, nachTore: [] };
    return {
      ...z,
      imDrehbuch: true,
      // Le geste a changé depuis qu'il a été joué : la preuve ne se reporte pas.
      veraltet: !!z.empreinte && z.empreinte !== gesteEmpreinte(g),
      tor: z.tor !== undefined ? z.tor : (g.tor === undefined ? null : g.tor),
      kontrollen: z.kontrollen !== undefined ? z.kontrollen : g.kontrollen,
      deckt: z.deckt !== undefined ? z.deckt : (Array.isArray(g.deckt) ? g.deckt.map(String) : []),
      nachTore: nachToreVon(g),
    };
  });
}

const spaeter = (a, b) => {
  // a est-il plus récent que b ? À l'écran, l'horloge réelle de la ligne,
  // lue comme une date ; au banc, jamais (son horloge est pilotée). Puis
  // l'ordre d'écriture : le jour du fichier, le fichier, la ligne.
  if (a.seite !== "banc" && b.seite !== "banc") {
    const ta = Date.parse(a.zeit || "");
    const tb = Date.parse(b.zeit || "");
    if (Number.isFinite(ta) && Number.isFinite(tb) && ta !== tb) return ta > tb;
    if (Number.isFinite(ta) && !Number.isFinite(tb)) return true;
    if (!Number.isFinite(ta) && Number.isFinite(tb)) return false;
  }
  if (a.dateiTag !== b.dateiTag) return a.dateiTag > b.dateiTag;
  if (a.datei !== b.datei) return a.datei > b.datei;
  return a.zeile > b.zeile;
};

/** La clef d'un passage : le geste, la recette, le joueur (la clef du LAUF 2). */
export const passageVon = (z) => `${z.id}\u0000${z.rezept || ""}\u0000${z.spieler || ""}`;

/** Un passage rejoué ne compte qu'une fois : sa dernière ligne. */
export function letzteJeGeste(zeilen) {
  const m = new Map();
  for (const z of zeilen) {
    const k = passageVon(z);
    const alt = m.get(k);
    if (!alt || spaeter(z, alt)) m.set(k, z);
  }
  return [...m.values()];
}

/** L'ancre d'une fonction nommée dans `deckt` : le dernier segment après « | ». */
export function ankerAusDeckt(d) {
  const s = String(d || "");
  if (!s.startsWith("funktion:")) return null;
  const rest = s.slice("funktion:".length);
  const teile = rest.split("|");
  return teile[teile.length - 1].trim() || null;
}

/** « kontrolle:<porte>|<CONTRÔLE> » → { porte, kontrolle }. */
export function kontrolleAusDeckt(d) {
  const s = String(d || "");
  if (!s.startsWith("kontrolle:")) return null;
  const rest = s.slice("kontrolle:".length);
  const i = rest.lastIndexOf("|");
  if (i <= 0) return { porte: rest.trim(), kontrolle: "" };
  return { porte: rest.slice(0, i).trim(), kontrolle: rest.slice(i + 1).trim() };
}

const torAusDeckt = (d) => (String(d || "").startsWith("tor:") ? String(d).slice(4).trim() : null);

// 13.10.2026 — « PORTE INCONNUE » ET « CE N'EST PAS UN NOM DE PORTE » NE SONT
// PAS LA MÊME FAUTE, et les confondre ouvre la porte à une fausse signature.
//
// Mesuré ce jour sur les preuves du banc : trois lignes portent dans `tor` une
// PHRASE au lieu d'un nom — « logEreignis (src/lib/verlauf.js) » deux fois,
// « antrag.auNachreichen » une fois. La première est la légende du motif S3 du
// balayage (« la porte qui écrit vraiment »), recopiée dans le champ ; la
// seconde nomme une fonction de logique, pas une porte de repository.
//
// Les dire « porte inconnue » les rendait signables dans la liste
// d'exclusions, et une liste qui porte « logEreignis (src/lib/verlauf.js) »
// comme une porte qu'on accepte de ne pas avoir n'est plus un acte, c'est une
// faute écrite deux fois. Une valeur qui n'a pas la FORME d'un nom de porte
// est donc nommée pour ce qu'elle est, et aucune signature ne la couvre.
// Le discriminant est ce qui a été OBSERVÉ, pas une idée du bon goût : une
// PHRASE porte une espace, une parenthèse ou une barre oblique. Un nom signé
// peut, lui, porter un trait d'union (« admin-accounts.invite », une route de
// serveur) ou n'avoir aucun point (« backupHerunterladen », un nom d'étage
// d'écran déjà signé) : les refuser casserait des signatures justes. Éprouvé
// sur la liste signée entière avant d'être gardé.
const NAME_FORM = /^[^\s()/\\<>"'`]+$/;
export const istTorName = (x) => NAME_FORM.test(String(x || "").trim());

/** Le verdict d'un contrôle nommé dans `kontrollen`, sinon celui de la ligne ; et son statut brut.
 *  Trois formes vivent dans les preuves : la liste de noms (le geste), l'objet
 *  nom → verdict, et — depuis le joueur du banc de K2 — la liste d'objets
 *  résultats { kontrolle, verdict, … }, un par exécuteur joué. */
function verdiktFuer(z, k) {
  if (Array.isArray(z.kontrollen)) {
    const e = z.kontrollen.find((x) => x && typeof x === "object" && String(x.kontrolle) === k);
    if (e && "verdict" in e) {
      const roh = e.verdict === undefined || e.verdict === null ? "" : String(e.verdict);
      // Le motif du CONTRÔLE d'abord : c'est lui qui dit pourquoi celui-là
      // s'est bloqué, quand la ligne entière en a un autre.
      const grund = kurz(e.motif || e.grund || z.grund || "");
      return { v: standVon(roh, grund), roh, grund };
    }
  }
  if (z.kontrollen && !Array.isArray(z.kontrollen) && typeof z.kontrollen === "object" && k in z.kontrollen) {
    const roh = z.kontrollen[k];
    const rs = roh === undefined || roh === null ? "" : String(roh);
    return { v: standVon(rs, z.grund), roh: rs, grund: z.grund };
  }
  return { v: z.stand, roh: z.roh, grund: z.grund };
}

/**
 * La ligne NOMME-t-elle ce contrôle, avec son propre verdict ? C'est la
 * frontière entre une MESURE et un verdict emprunté : nommé vaut mesuré.
 */
function nenntKontrolle(z, k) {
  const kn = z.kontrollen;
  if (Array.isArray(kn)) return kn.some((x) => x && typeof x === "object" && String(x.kontrolle) === k && "verdict" in x);
  return !!(kn && typeof kn === "object" && k in kn);
}

const kontrollNamen = (kn) => (Array.isArray(kn)
  ? kn.map((k) => (k && typeof k === "object" && k.kontrolle !== undefined ? String(k.kontrolle) : String(k)))
  : (kn && typeof kn === "object" ? Object.keys(kn) : []));

/**
 * Les cibles de contrôle d'une ligne : [{ porte, kontrolle, verdikt }], et ce
 * qui ne se pose nulle part ({ verwaist }, { ohneTor }).
 */
export function kontrollZiele(z, toreIndex) {
  const ziele = [];
  const verwaist = [];
  const ohneTor = [];
  // 13.10.2026 (Wortlaut 541) — la MEME faute, dite deux fois : en phrase
  // pour l'homme qui lit le banc, et en objet pour le registre, qui doit la
  // COMPTER et la MONTRER. Voir le bloc `ausserRegister` plus bas.
  const fremd = [];
  const gesehen = new Set();
  const setze = (porte, k, { v, roh, grund }) => {
    const key = porte + "\u0000" + k;
    if (gesehen.has(key)) return;
    gesehen.add(key);
    if (v === null) return; // geste déclaré non joué : rien ne se colore
    ziele.push({ porte, kontrolle: k, verdikt: v, roh, grund });
  };
  const namen = kontrollNamen(z.kontrollen);
  for (const k of namen) if (!KONTROLLEN.includes(k)) verwaist.push(`contrôle inconnu « ${k} »`);
  if (z.veraltet) {
    verwaist.push(`le geste a changé depuis qu'il a été joué (empreinte ${z.empreinte})`);
    return { ziele, verwaist, ohneTor, fremd };
  }
  const lesePorte = (porte, woher = "tor") => {
    const t = toreIndex.get(porte);
    if (!t) {
      const istName = istTorName(porte);
      verwaist.push(istName
        ? `porte inconnue « ${porte} »`
        : `ce n'est pas un nom de porte : « ${porte} » (un nom s'écrit « repository.methode »)`);
      fremd.push({ name: String(porte), istName, woher });
      return;
    }
    if (!t.schreibend) {
      // 13.10.2026 (Wortlaut 541) — UNE PORTE DE LECTURE N'A RIEN À PROUVER,
      // ET SON VERDICT NE S'EMPRUNTE PAS.
      //
      // Ce chemin posait le verdict GLOBAL du geste sur les ONZE cases de la
      // porte. Mesuré ce jour, et trouvé par la fenêtre de coordination sur
      // `chatRepository.dispoSenden` : 187 cellules de portes de lecture
      // portaient ainsi un verdict emprunté, dont 73 FAIL, soit 8,5 % des
      // rouges du banc. Onze rouges nés d'un seul geste échoué, sur onze
      // contrôles que personne n'a joués et dont ma propre colonne CODE dit
      // qu'ils sont « ohne » : rien ne leur est demandé.
      //
      // Une case que personne n'a mesurée le DIT, elle ne porte pas le verdict
      // du voisin. La preuve reste citée — le geste qui a touché la porte est
      // là, avec son statut et son motif — et l'échec du geste, lui, se compte
      // là où il appartient : au geste, dans la Seitenabdeckung.
      for (const k of KONTROLLEN) {
        const v = verdiktFuer(z, k);
        // NOMMÉ VAUT MESURÉ : quand la preuve porte le verdict de CE contrôle,
        // il reste tel quel, même sur une lecture (banc R3 de la relecture).
        // Ce n'est que le verdict EMPRUNTÉ à la ligne qui devient « ohne ».
        setze(porte, k, nenntKontrolle(z, k) ? v : { ...v, v: OHNE });
      }
    }
    return t;
  };
  if (z.tor) {
    const t = lesePorte(z.tor);
    if (t && t.schreibend) for (const k of namen) if (KONTROLLEN.includes(k)) setze(z.tor, k, verdiktFuer(z, k));
  } else if (namen.length) {
    // Une lecture qui nomme des contrôles les prouve pour la porte d'écriture
    // du geste dont elle dépend ; sans elle, ils ne se posent nulle part.
    const nachSchreibend = (z.nachTore || []).filter((p) => {
      if (!toreIndex.has(p)) {
        verwaist.push(`porte inconnue « ${p} » (nach)`);
        fremd.push({ name: String(p), istName: istTorName(p), woher: "nach" });
        return false;
      }
      return toreIndex.get(p).schreibend;
    });
    if (!nachSchreibend.length) ohneTor.push(`contrôles ${namen.join(", ")} nommés sans porte`);
    for (const p of nachSchreibend) for (const k of namen) if (KONTROLLEN.includes(k)) setze(p, k, verdiktFuer(z, k));
  }
  for (const d of z.deckt || []) {
    const kd = kontrolleAusDeckt(d);
    if (kd) {
      if (!toreIndex.has(kd.porte)) {
        const istName = istTorName(kd.porte);
        verwaist.push(istName
          ? `porte inconnue « ${kd.porte} » (${d})`
          : `ce n'est pas un nom de porte : « ${kd.porte} » (${d})`);
        fremd.push({ name: String(kd.porte), istName, woher: "deckt" });
        continue;
      }
      if (!KONTROLLEN.includes(kd.kontrolle)) { verwaist.push(`contrôle inconnu « ${kd.kontrolle} » (${d})`); continue; }
      setze(kd.porte, kd.kontrolle, verdiktFuer(z, kd.kontrolle));
      continue;
    }
    const tp = torAusDeckt(d);
    if (tp && tp !== z.tor) lesePorte(tp, "deckt");
  }
  return { ziele, verwaist, ohneTor, fremd };
}

/** Les ancres de fonction d'une ligne : `deckt` « funktion:… » et `be`. */
export function funktionsAnker(z) {
  const a = new Set();
  for (const d of z.deckt || []) { const x = ankerAusDeckt(d); if (x) a.add(x); }
  for (const x of z.be || []) a.add(x);
  return [...a];
}

/** Les portes qu'une ligne (ou un geste du Drehbuch) appelle. */
export function toreVon(z) {
  const t = new Set();
  if (z && z.tor) t.add(String(z.tor));
  for (const d of (z && z.deckt) || []) {
    const tp = torAusDeckt(d);
    if (tp) t.add(tp);
    const kd = kontrolleAusDeckt(d);
    if (kd && kd.porte) t.add(kd.porte);
  }
  return [...t];
}

const beweisVon = (z) => ({ geste: z.id, datei: z.datei, zeile: z.zeile });

/**
 * Une cellule à partir des preuves qui la touchent ({ verdikt, z }).
 *
 * QUATRE ÉTATS, dans cet ordre (audit M6, étendu aux portes le 13.10) :
 * un vrai FAIL ne se cache JAMAIS derrière un bloqué ; un PASS l'emporte sur
 * un bloqué ; un BLOCKED porte le motif que la recette a écrit ; et sans
 * preuve du tout, la cellule reste « nicht gespielt ».
 */
export function zelle(treffer) {
  if (!treffer.length) return { stand: OFFEN };
  const sortiert = [...treffer].sort((a, b) => (spaeter(a.z, b.z) ? -1 : spaeter(b.z, a.z) ? 1 : 0));
  const beleg = (t, stand) => ({
    stand,
    beweis: {
      ...beweisVon(t.z),
      statut: (t.roh !== undefined ? t.roh : t.z.roh) || "",
      ...((t.grund || t.z.grund) ? { grund: t.grund || t.z.grund } : {}),
    },
    n: treffer.length,
  });
  const rot = sortiert.find((t) => t.verdikt === FAIL);
  if (rot) return beleg(rot, FAIL);
  const gruen = sortiert.find((t) => t.verdikt === PASS);
  if (gruen) return { stand: PASS, beweis: beweisVon(gruen.z), n: treffer.length };
  const blockiert = sortiert.find((t) => t.verdikt === BLOCKED);
  if (blockiert) return beleg(blockiert, BLOCKED);
  // Une porte de lecture touchée : rien ne lui est demandé, et la preuve du
  // geste qui l'a touchée reste citée.
  const ohne = sortiert.find((t) => t.verdikt === OHNE);
  if (ohne) return beleg(ohne, OHNE);
  return { stand: OFFEN };
}

// ------------------------------------------------------------
//  LA LIGNE D'UNE PREUVE, LUE UNE FOIS PAR FICHIER (13.10.2026, K12).
//
//  MESURE QUI A FAIT POSER CE BLOC. Le banc du Gate Sweep vérifie, pour
//  chaque cellule PASS, que la ligne citée porte bien le geste cité. Il
//  relisait le fichier de preuve ENTIER à chaque cellule :
//  `readFileSync(...).split("\n")` dans le corps de la boucle. Mesuré sur
//  la tête du 13.10 : 2 099 cellules PASS pour 21 fichiers distincts, soit
//  2,18 Go lus et découpés pour quelques mégaoctets de données, et 11 386
//  ms sur les 14 100 du fichier — à 8,6 s du plafond de 20 000 ms, qui ne
//  monte pas. Le volume de la boucle n'y est pour rien : 14 806 itérations
//  ne coûtent rien. C'était la RELECTURE PAR ITÉRATION, et elle grandit
//  avec le nombre de verts, donc à chaque jour joué du LAUF 4.
//
//  ET LE COÛT NE SUIT PAS LE VOLUME — mesuré, parce que la coordination a
//  mesuré mieux que moi : sur le socle NU cet essai PASSE, et il ne tombe que
//  sur le train 76 (socle + K4 + K7), où le corpus est plus PETIT. Un essai
//  qui passe sur un corpus plus grand et tombe sur un plus petit ne tombe pas
//  par volume. La cause est que le coût de l'algorithme d'origine suit la
//  TAILLE DU FICHIER CITÉ, pas le nombre de cellules : 1,04 Mo relus PAR
//  ITÉRATION. Mesuré sur ce corpus, les deux cas côte à côte :
//    2 099 cellules, citations d'aujourd'hui ......... 11 264 ms
//    1 784 cellules (15 % de MOINS), citations
//      glissées vers le plus gros fichier ............ 15 800 ms
//  Moins de cellules, PLUS de temps : c'est exactement ce que le retrait des
//  243 citations de K4 fait au registre. Avec la contention du banc entier
//  (quatre workers, leçon n°271 : « un seuil global dont la victime est tirée
//  au sort »), ces 15,8 s franchissent les 20 000 ms. La même mesure sur la
//  primitive ci-dessous : 14 ms et UNE lecture physique, soit un coût
//  INDÉPENDANT de la façon dont les citations glissent — c'est la propriété
//  qui ferme le défaut, pas le facteur 53.
//
//  LE PRIX, DIT AUSSI : le cache RETIENT 24,8 Mo mesurés pour les 22 fichiers
//  de la fenêtre (12,5 Mo de texte, découpés en lignes). La fenêtre borne ce
//  nombre ; la maison borne son pool à 4 workers pour sa mémoire (n°285), donc
//  au pire 4 × 25 Mo contre 2,18 Go d'allocations jetées. Le marché est bon,
//  mais il n'est pas gratuit et il est écrit ici.
//
//  CE N'EST PAS UN ASSOUPLISSEMENT. La vérification reste la même, cellule
//  par cellule, sur le MÊME octet du MÊME fichier : seule la relecture
//  disparaît. L'empreinte (taille et date) est revérifiée à chaque
//  demande, donc un fichier qui change en cours de course est relu — un
//  cache ne servira jamais une mesure périmée.
//
//  LE MÊME DÉFAUT VIVAIT DANS LES DEUX REGISTRES (seiten-abdeckung.test.js
//  l. 831, mot pour mot). La primitive est donc ici, dans l'instrument que
//  les deux lisent, et non recopiée deux fois.
// ------------------------------------------------------------

const ZEILEN_CACHE = new Map();
let LESUNGEN = 0;
let ENTFALTUNGEN = 0;

/** Le nombre de lectures PHYSIQUES d'octets faites depuis le début. */
export function beweisZeilenLesungen() { return LESUNGEN; }

/** Le nombre de DÉCODAGES+DÉCOUPAGES faits — c'est ce que le cache évite. */
export function beweisZeilenEntfaltungen() { return ENTFALTUNGEN; }

/** Vide le cache (une garde qui mesure le coût repart de zéro). */
export function beweisZeilenCacheLeeren() { ZEILEN_CACHE.clear(); LESUNGEN = 0; ENTFALTUNGEN = 0; }

/**
 * LES LIGNES D'UN FICHIER DE PREUVE, DÉPLIÉES UNE FOIS PAR CONTENU DISTINCT.
 *
 * 15.10.2026 (K12, sur une mesure du boss reproduite par la coordination) —
 * LA CLEF ÉTAIT `taille \u0000 mtimeMs`, ET ELLE NE VOYAIT PAS CERTAINS
 * CHANGEMENTS. Deux écritures de MÊME TAILLE dans la MÊME MILLISECONDE
 * rendent une marque IDENTIQUE : le cache servait alors une mesure périmée,
 * et c'est ma propre garde (« un fichier qui change en cours de course est
 * relu ») qui disait le contraire. Mesuré ROUGE sur NTFS, VERT sous Linux —
 * donc aucun des deux établis ne se trompait : LA CLEF ÉTAIT FAUSSE PARTOUT,
 * et un seul des deux systèmes de fichiers le rendait visible.
 * Le taux, lui, n'est PAS établi : 19 collisions sur 20 chez le boss, 4 sur
 * 20 chez la coordination. Un facteur cinq — donc le rouge est INTERMITTENT
 * et un rejeu vert ne prouverait rien. L'épreuve posée avec ce correctif
 * FORCE la collision (`utimesSync` repose la même date après chaque
 * écriture) au lieu de l'espérer.
 *
 * LA CLEF EST DÉSORMAIS L'EMPREINTE DU CONTENU, et le marché est mesuré,
 * pas supposé (29 fichiers de preuve, 11,6 Mo) :
 *   statSync seul . . . . . . . . . . . . . .   0,6 ms   (ce qu'on abandonne)
 *   readFileSync en Buffer  . . . . . . . . .  12,1 ms   (ce qu'on paie)
 *   sha1 des Buffers  . . . . . . . . . . . .  17,5 ms   (ce qu'on paie)
 *   readFileSync en utf8 (le DÉCODAGE) . . .  216,8 ms   <- ce qu'on garde
 *   split des chaînes déjà décodées . . . . .   6,7 ms   <- ce qu'on garde
 * Le décodage utf8 est DIX-HUIT FOIS le coût de la lecture d'octets : c'est
 * lui que le cache évitait vraiment, et il l'évite encore. Ce qui change,
 * c'est que les octets sont relus à chaque demande (12,1 ms pour les 29
 * fichiers) afin que la clef porte sur LE CONTENU et non sur son journal.
 *
 * CE N'EST DONC PAS UN AFFAIBLISSEMENT MAIS L'INVERSE : la garde affirmait
 * une propriété que la clef ne pouvait pas tenir ; la clef la tient
 * maintenant. Et `LESUNGEN` ne veut plus dire la même chose — les octets
 * sont lus à chaque demande — donc le compte que la garde du coût mesure est
 * `ENTFALTUNGEN`, qui est la grandeur que le cache économise réellement.
 */
export function beweisZeilen(datei, { dir = LAUF4_DIR } = {}) {
  const pfad = join(dir, datei);
  const roh = readFileSync(pfad);
  LESUNGEN += 1;
  const marke = createHash("sha1").update(roh).digest("hex");
  const hab = ZEILEN_CACHE.get(pfad);
  if (hab && hab.marke === marke) return hab.zeilen;
  const zeilen = roh.toString("utf8").split("\n");
  ENTFALTUNGEN += 1;
  ZEILEN_CACHE.set(pfad, { marke, zeilen });
  return zeilen;
}

/** La ligne citée par une preuve, ou la chaîne vide si le fichier ne l'a pas. */
export function beweisZeile(datei, zeile, opts) {
  return beweisZeilen(datei, opts)[zeile - 1] || "";
}

/** L'id du geste que porte une ligne de preuve, ou null si elle n'en porte pas. */
export function idDerZeile(zeile) {
  try { return JSON.parse(zeile).id; } catch { return null; }
}

/** La ligne citée par une preuve porte-t-elle BIEN le geste qu'elle cite ? */
export function beweisTraegtSeinGeste(beweis, opts) {
  return idDerZeile(beweisZeile(beweis.datei, beweis.zeile, opts)) === beweis.geste;
}

/** Une cellule PASS porte-t-elle sa preuve entière ? (Un vert sans preuve est un rouge.) */
export function gruenMitBeweis(c) {
  return !!(c && c.stand === PASS && c.beweis && c.beweis.geste && c.beweis.datei && Number.isInteger(c.beweis.zeile) && c.beweis.zeile > 0);
}

/** Lit les deux côtés et les rattache au Drehbuch. */
export function beweiseLaden({ dir = LAUF4_DIR, drehbuchDir = DREHBUCH_DIR, gesten = null, fenster = FENSTER } = {}) {
  const drehbuch = gesten || (existsSync(drehbuchDir) ? liesDrehbuch(drehbuchDir).gesten : []);
  const raus = { drehbuch };
  for (const s of SEITEN) {
    const { zeilen, dateien, unlesbar } = beweiseLesen(dir, s, fenster);
    const verknuepft = mitDrehbuch(zeilen, drehbuch);
    raus[s] = { alle: verknuepft, letzte: letzteJeGeste(verknuepft), dateien, unlesbar };
  }
  return raus;
}

/** Le compte d'un côté, pour l'en-tête du registre. */
function quelleVon(seite, nichtZuordenbar) {
  return {
    ordner: BEWEIS_ORDNER,
    dateien: seite.dateien,
    zeilen: seite.alle.length,
    gesten: new Set(seite.letzte.map((z) => z.id)).size,
    passagen: seite.letzte.length,
    unlesbar: seite.unlesbar.length,
    nichtZuordenbar,
  };
}

/** La cellule de chaque contrôle de chaque porte, d'un côté. Map porte → { K → cellule }. */
export function torZellen(tore, seite) {
  const index = new Map(tore.map((t) => [t.porte, t]));
  const treffer = new Map();
  const verwaist = [];
  const ohneTor = [];
  const ausserRegister = [];
  for (const z of seite.letzte) {
    const r = kontrollZiele(z, index);
    for (const v of r.verwaist) verwaist.push(`${z.datei}:${z.zeile} [${z.id}] ${v}`);
    for (const v of r.ohneTor) ohneTor.push(`${z.datei}:${z.zeile} [${z.id}] ${v}`);
    for (const x of r.fremd) ausserRegister.push({
      datei: z.datei, zeile: z.zeile, id: z.id,
      name: x.name, istName: x.istName, woher: x.woher,
      stand: z.stand === null ? OFFEN : z.stand,
      roh: z.roh, grund: z.grund,
    });
    for (const ziel of r.ziele) {
      const key = ziel.porte + "\u0000" + ziel.kontrolle;
      if (!treffer.has(key)) treffer.set(key, []);
      treffer.get(key).push({ verdikt: ziel.verdikt, roh: ziel.roh, grund: ziel.grund, z });
    }
  }
  const zellen = new Map();
  for (const t of tore) {
    const o = {};
    for (const k of KONTROLLEN) o[k] = zelle(treffer.get(t.porte + "\u0000" + k) || []);
    zellen.set(t.porte, o);
  }
  return { zellen, verwaist, ohneTor, ausserRegister };
}

/**
 * 13.10.2026 (Wortlaut 541) — CE QUI EST HORS REGISTRE SE COMPTE ET SE NOMME.
 *
 * Mesuré ce jour sur le rejeu de K2 : 418 lignes de preuve sur 6 773 nomment
 * une porte que le registre n'a pas. 404 d'entre elles sont NICHT_SPIELBAR et
 * ne perdent rien, mais QUATORZE portent un vrai verdict (4 PASS, 6 FAIL,
 * 4 FEHLER). Les dix noms étant signés dans TORE-AUSSER-REGISTER.json, le banc
 * les excusait toutes : quatre verts et six rouges réellement joués ne se
 * voyaient donc NULLE PART, ni au registre ni à l'écran. La signature rendait
 * le nom légitime et laissait tomber la mesure.
 *
 * Ce résumé est la place de cette mesure : le registre la porte, l'écran la
 * montre, et le banc exige qu'elle soit complète. Un trou se montre comme un
 * trou, jamais comme un zéro.
 */
export function ausserRegisterSumme(liste) {
  const namen = new Map();
  for (const x of liste) {
    if (!namen.has(x.name)) namen.set(x.name, { name: x.name, istName: x.istName, zeilen: 0, mitVerdikt: 0, blockiert: 0, staende: {} });
    const n = namen.get(x.name);
    n.zeilen++;
    if (x.stand === PASS || x.stand === FAIL) n.mitVerdikt++;
    if (x.stand === BLOCKED) n.blockiert++;
    const roh = x.roh || x.stand;
    n.staende[roh] = (n.staende[roh] || 0) + 1;
  }
  return {
    zeilen: liste.length,
    // « Avec verdict » veut dire une RÉPONSE DE L'APP : un bloqué n'en est
    // pas une, et un non joué encore moins. C'est cette mesure qui dit si
    // une porte hors registre a laissé tomber un vert ou un rouge.
    mitVerdikt: liste.filter((x) => x.stand === PASS || x.stand === FAIL).length,
    blockiert: liste.filter((x) => x.stand === BLOCKED).length,
    nichtGespielt: liste.filter((x) => x.stand === OFFEN).length,
    keinName: liste.filter((x) => !x.istName).length,
    namen: [...namen.values()].sort((a, b) => b.zeilen - a.zeilen || a.name.localeCompare(b.name)),
  };
}

const leererZaehler = () => ({ pass: 0, fail: 0, blockiert: 0, ohneObjekt: 0, nichtGespielt: 0 });
const zaehle = (s, c) => {
  if (c.stand === PASS) s.pass++;
  else if (c.stand === FAIL) s.fail++;
  else if (c.stand === BLOCKED) s.blockiert++;
  else if (c.stand === OHNE) s.ohneObjekt++;
  else s.nichtGespielt++;
};

/**
 * Le Gate Sweep à trois colonnes. La colonne CODE, ce sont les champs
 * d'aujourd'hui de chaque contrôle (stand, zeile, beleg, grund), laissés à
 * leur place et inchangés : les huit lecteurs du registre (l'écran, le
 * collecteur ⑥ de la Diagnose, les plans de couverture, les bancs) les lisent
 * déjà là. Les colonnes BANC et ÉCRAN s'ajoutent à côté : `banc`, `ecran`.
 */
/**
 * LES VERTS QUI PROUVENT MOINS QU'ILS N'AFFIRMENT (15.10.2026, consigne de la
 * coordination après les mesures de K2, D2 et M4).
 *
 * « Un vert faux dans un chiffre est pire qu'un trou dans le chiffre. » Ce
 * bloc est le trou, nommé, daté, avec son propriétaire — et il a une
 * conséquence mécanique : TANT QU'UNE DETTE EST OUVERTE ICI, le registre ne
 * présente aucun compte de verts comme bon pour une porte de phase
 * (`vertsEnDoute.offen`). On MARQUE, on ne réécrit pas en silence : un
 * lecteur qui revient doit savoir pourquoi un chiffre a bougé.
 *
 * LES CHIFFRES SONT RAPPORTÉS TELS QUE LEURS AUTEURS LES DONNENT, et ils ne
 * sont pas moyennés : quand deux instruments comptent la même chose
 * différemment, les deux comptes restent, avec leurs noms. Moyenner serait
 * fabriquer un troisième chiffre que personne n'a mesuré.
 */
/**
 * LES ROUGES QUI CITENT UN COMPORTEMENT DÉCIDÉ — et pourquoi ils restent rouges.
 *
 * LA LOI DU 13.10 NE BOUGE PAS : un FAIL nommé par une ligne de preuve reste
 * tel quel, et ce registre ne repeint aucune cellule. Mais un rouge qui accuse
 * un comportement que la maison a DÉCIDÉ, par son numéro, enverra un lot le
 * « réparer » — et ce lot découvrira, après sa nuit, qu'il devait corriger le
 * DÉTECTEUR et non le dépôt. Nommer le cas coûte trois lignes ; ne pas le
 * nommer coûte une fenêtre.
 *
 * Chaque entrée porte ses CITATIONS, et la garde du banc vérifie qu'elles
 * existent et disent ce qu'on leur fait dire : une citation non vérifiée est
 * exactement ce que ce registre existe pour empêcher.
 */
export const ENTSCHIEDENES_VERHALTEN = Object.freeze([
  Object.freeze({
    anker: "chefin-lohn-export",
    funktion: "Lohn-Monat › Export (CSV / DATEV / PDF / Excel)",
    kontrolle: "IDEMPOTENCE",
    datum: "2026-10-15",
    gemeldetVon: "D2, relayé par COORD ; citations revérifiées par K12",
    entscheidung: "décision 28 — l'export REMPLACE ET LE DIT : la pièce devient `aktuell`, la précédente passe `archiviert` en portant `ersetztAm` et `ersetztDurch`. Rien n'est détruit et la chaîne tient dans les deux sens",
    grund: "le contrôle IDEMPOTENCE lit ce remplacement comme « le geste rejoué change le monde ». Le monde CHANGE en effet, et c'est ce que la décision prescrit",
    // CE QUI REND CE CAS DÉCIDABLE, ET MESURÉ PAR K12 ET NON REPRIS :
    //  · le code n'a pas bougé : `lohnexport.js` est au commit 1f0173cbe du
    //    23.09.2026, donc d'AVANT la campagne. Un défaut qui apparaît sans que
    //    le code change n'est pas un défaut du code.
    //  · et la maison a RENCONTRÉ ce cas à l'écran — vingt-huit versions
    //    archivées comptées « 3 Dubletten » au Datencenter — et elle a corrigé
    //    LE DÉTECTEUR, pas le dépôt.
    // CHAQUE CITATION PORTE CE QU'ELLE DOIT DIRE, et la garde ㉒ le vérifie.
    //
    //  POURQUOI, ET C'EST UNE LEÇON DE CETTE NUIT. J'ai cité
    //  `aufrufer.mjs:2495` ; M4 a cité `:2322` ; sur cette tête le `return` est
    //  au `:2499`. Nous avions chacune raison sur NOTRE arbre et chacune tort
    //  ailleurs : un numéro de ligne sans sa tête n'est pas une citation, c'est
    //  une mesure sans provenance. Un numéro se corrige une fois et dérive
    //  encore ; un FRAGMENT ATTENDU rougit dès qu'il dérive.
    belege: Object.freeze([
      Object.freeze({ datei: "src/modules/dateien/lohnexport.js", erwartet: null,
        note: "inchangé depuis 1f0173cbe (23.09.2026) : un défaut qui apparaît sans que le code change n'est pas un défaut du code" }),
      Object.freeze({ datei: "src/modules/dateien/__tests__/agenten-phase2-lohn-entscheidung-28-depot-der-lohndateien.test.js", erwartet: null,
        note: "le banc porte la décision 28 par son numéro, jusque dans son nom" }),
      Object.freeze({ datei: "src/modules/datencenter/__tests__/agenten-fix-datencenter-archivierte-exporte-keine-dubletten.test.js",
        erwartet: "une version remplacée n'est pas un doublon",
        note: "la maison a rencontré ce cas à l'écran et a corrigé LE DÉTECTEUR, pas le dépôt" }),
      Object.freeze({ datei: "src/modules/datencenter/__tests__/agenten-fix-datencenter-archivierte-exporte-keine-dubletten.test.js",
        erwartet: "deux `archiviert` du même fichier",
        note: "la fixture qu'une garde « un aktuell, deux archiviert, même jour » détruirait" }),
      Object.freeze({ datei: "scripts/v10/lauf4/banc/aufrufer.mjs",
        erwartet: "modus: \"objet\"",
        note: "l'appel à UN SEUL argument : c'est lui qui rend la forme à plat correcte et la forme à clef nommée fautive. Cité sans numéro de ligne À DESSEIN — le numéro diffère sur chaque tête (2499 ici, 2322 sur l4c-m4-b)" }),
    ]),
    // ET LA GARDE QUE J'AI REFUSÉ DE SUGGÉRER DEUX FOIS : interdire « un
    // aktuell, deux archiviert du même fichier le même jour » priverait le
    // banc voisin de sa FIXTURE — c'est exactement la forme qu'il construit
    // pour prouver la décision. D2 l'a joué avant de refuser.
    keineGarde: "une garde interdisant « un aktuell, deux archiviert du même fichier, même jour » détruirait la fixture du banc qui prouve la décision 28",
    mouvement: "ÉVEIL — ce PASS ne mesurait RIEN (le geste n'était pas joué) ; le rejeu le joue, le dépôt écrit vraiment, et IDEMPOTENCE voit le monde changer",
  }),
]);

// ============================================================
//  LES DEUX DÉRIVATIONS DES DETTES — PARCE QU'UNE LISTE ÉCRITE À LA MAIN
//  NE DÉCIDE DE RIEN, Y COMPRIS QUAND C'EST MA MAIN
//
//  15.10.2026 · K12, sur le verdict A2 `8c066f5df` relayé par la
//  coordination, ET K2 M'AVAIT PRÉVENUE NOMMÉMENT AVANT DE LIVRER.
//
//  Mes deux gardes ⑳ et ⑳ bis REDÉRIVAIENT déjà ces valeurs — et
//  comparaient la dérivation à un littéral écrit à côté. C'est un cran de
//  trop : le littéral restait la source que les LECTEURS du registre
//  lisent, et la garde ne faisait que crier quand il avait décalé. Le nom
//  de ma propre garde le disait (« une liste écrite à la main ne décide de
//  rien ») et je gardais la liste.
//
//  CE QUE ÇA COÛTAIT À QUELQU'UN D'AUTRE : tant que `jambeBErfuellt` est un
//  `false` écrit à la main, le rejeu de K2 fait passer sa seconde jambe de
//  0 à 120 SANS que mon registre bouge — et K2 reste hors du train en
//  attendant MA main. Une valeur dérivée bascule toute seule.
//
//  Les deux dérivations sont MÉMOÏSÉES : le registre est lu par plusieurs
//  outils dans le même processus, et un balayage par lecture coûterait sans
//  rien mesurer de plus.
// ============================================================

/** Les fichiers de preuve du banc, bruts : `beweiseLaden` laisse tomber
 *  `aufruf`, et c'est précisément lui qu'on cherche ici. */
function bancDateien(dir = LAUF4_DIR) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).sort().filter((n) => DATEI_MUSTER.banc.test(n));
}

let _einzel = null;
/** LA FAMILLE DE L'ENVELOPPE, DÉRIVÉE DE `FAKTEN` ET DU RELEVÉ.
 *
 *  Le critère a DEUX jambes, et les deux sont nécessaires :
 *   ① une clef de charge unique qui porte le NOM du paramètre unique de la
 *     porte — c'est elle que l'enveloppe double (`{n: valeur}` arrive dans
 *     `n`) ; `basis` est écarté PAR MESURE et non par commodité (il est sur
 *     405 des 516 entrées de FAKTEN et porte un descripteur de magasin) ;
 *   ② au moins un appel réel en `modus: "objet"` au relevé — car le défaut
 *     n'existe qu'à cet appel-là : le banc y passe UN SEUL argument,
 *     l'eingabe entière. En `adaptateur` ou `signature`, rien ne double.
 *
 *  Le critère n'est PAS la signature : les onze candidates prennent toutes
 *  un seul paramètre. C'est le GESTE qui tranche, et il ne vit que dans
 *  FAKTEN — en mode objet le relevé écrit `aufruf.objekt: null`.
 *
 *  `tore` est passé par l'appelant quand il l'a déjà (le banc) ; sinon on
 *  balaie, parce qu'un registre posé plus vieux que le code dirait le passé.
 */
export function einzelparameterTore(tore = null, { dir = null, zusatz = null } = {}) {
  // 05.11.2026 — `dir` et `zusatz` : un AUTRE relevé (le corpus d'une course
  // passée) et des lignes SYNTHÉTIQUES ajoutées au relevé. C'est par eux que
  // la garde ⑳ prouve qu'une famille vide est une MESURE et non une panne :
  // une porte injectée en mode objet doit la faire réapparaître. Ni l'un ni
  // l'autre ne touche le mémo, qui ne garde que la lecture du relevé posé.
  const eigen = !tore && !dir && !zusatz;
  if (_einzel && eigen) return _einzel;
  const FAKTEN = FAKTEN_K;
  // LE BALAYAGE N'EST FAIT QUE SI PERSONNE NE NOUS A DONNÉ LE RELEVÉ. Et on
  // ne lit JAMAIS le registre posé à sa place : un registre plus vieux que
  // le code dirait le passé, et c'est exactement ce que cette dérivation
  // existe pour empêcher.
  const portes = tore || balayenK();
  if (!FAKTEN || !portes) return null;
  const parPorte = new Map(portes.map((t) => [t.porte, t]));
  const paramVon = (porte) => {
    const t = parPorte.get(porte);
    if (!t || !t.datei || !t.zeile) return null;
    let texte;
    try { texte = readFileSync(join(RACINE, t.datei), "utf8").split("\n"); } catch { return null; }
    const m = /\(\s*([A-Za-z_$][\w$]*)\s*\)/.exec(texte[t.zeile - 1] || "");
    return m ? m[1] : null;
  };
  const objetModus = new Set();
  const sieh = (o) => { if (o && o.aufruf && o.aufruf.modus === "objet" && o.tor) objetModus.add(o.tor); };
  // 05.11.2026 (relecture adverse) — UNE LECTURE CASSÉE NE SOLDE RIEN. Avant
  // ce correctif, un relevé vide, absent, ou dont aucune ligne ne porte plus
  // `aufruf` rendait [] — exactement la valeur d'une dette soldée — et `offen`
  // basculait à false en silence. On compte donc les fichiers lus et les
  // lignes qui portent `aufruf` ; si l'un des deux est nul, la famille est
  // INDÉTERMINABLE : null, et RIEN n'est mémorisé. Les lignes de `zusatz` ne
  // comptent pas : elles sont synthétiques, elles ne disent pas que le relevé
  // se lit.
  let dateienGelesen = 0;
  let zeilenMitAufruf = 0;
  for (const datei of bancDateien(dir || LAUF4_DIR)) {
    dateienGelesen += 1;
    for (const l of beweisZeilen(datei, dir ? { dir } : undefined)) {
      if (!l.trim()) continue;
      let o; try { o = JSON.parse(l); } catch { continue; }
      if (o && o.aufruf) zeilenMitAufruf += 1;
      sieh(o);
    }
  }
  if (!dateienGelesen || !zeilenMitAufruf) return null;
  for (const o of zusatz || []) sieh(o);
  const raus = [];
  for (const [porte, f] of Object.entries(FAKTEN)) {
    const e = f && f.eingabe;
    if (!e || typeof e !== "object" || Array.isArray(e)) continue;
    const pa = paramVon(porte);
    if (!pa) continue;
    const last = Object.keys(e).filter((k) => k !== "basis");
    if (last.length === 1 && last[0] === pa && objetModus.has(porte)) raus.push(porte);
  }
  raus.sort();
  if (eigen) _einzel = Object.freeze(raus);
  return Object.freeze(raus);
}

// 15.10.2026 (K12) — LE MÉMO DE LA BASCULE EST RETIRÉ, MÊME FAMILLE QUE LA
// CLEF DE STAT CORRIGÉE PLUS HAUT : il gardait son résultat tant que la
// MARQUE était la même, alors que la jambe (b) se lit DANS LES PREUVES. Une
// preuve qui change en cours de course n'était pas vue. C'est le défaut que
// K2 a attrapé le même jour dans la mémoïsation de `fussabdruck` — UN CACHE
// DONT LA CLEF N'EST PAS LE CONTENU REND UN FAUX VERT SUR LA GARDE MÊME QUI
// SERT À LES ATTRAPER. Mesuré avant de décider : une clef saine exige de LIRE
// le corpus (32,7 ms), soit tout ce que le mémo économisait (22 à 33 ms par
// appel) — rien à sauver, donc il part et je paie les ~25 ms. Le mémo de
// `einzelparameterTore` RESTE, exposition nommée : sa valeur dérive du
// balayage entier, une clef saine y coûterait ~11 s PAR ACCÈS.
/** LES DEUX JAMBES DE LA BASCULE, MESURÉES.
 *
 *  « Corrigé » et « mesuré » sont deux dates, et entre elles le registre lit
 *  encore des preuves d'AVANT le correctif.
 *   (a) le correctif est dans l'arbre — `passageOhneSchrift` dans
 *       `banc/pruefer.mjs` ;
 *   (b) un rejeu l'a PRODUIT — une ligne de preuve porte le motif que la
 *       fonction écrit.
 *  La jambe (b) se lit DANS LA DONNÉE, jamais sur une date de fichier : une
 *  date dit quand on a écrit, pas ce qu'on a écrit.
 */
export function basculeGemessen(marke = "RIEN n'a été écrit") {
  let a = false;
  try {
    a = readFileSync(join(RACINE, "scripts", "v10", "lauf4", "banc", "pruefer.mjs"), "utf8")
      .includes("passageOhneSchrift");
  } catch { a = false; }
  let b = false;
  for (const datei of bancDateien()) {
    if (beweisZeilen(datei).some((l) => l.includes(marke))) { b = true; break; }
  }
  return Object.freeze({ marke, jambeAErfuellt: a, jambeBErfuellt: b, gemessenAm: null });
}

/** LA DETTE EST-ELLE OUVERTE, VUE SA FAMILLE ? Seule une famille MESURÉE
 *  et VIDE la solde : `null` (indéterminable — relevé vide, absent ou muet
 *  sur `aufruf`, FAKTEN ou balayage manquant) la garde ouverte. Ne pas
 *  savoir n'est pas avoir soldé. */
export function einzelOffen(f) { return !Array.isArray(f) || f.length > 0; }

/** Le cache des deux dérivations, vidé quand les preuves changent sous nous. */
export function dettenCacheLeeren() { _einzel = null; }

export const VERTS_EN_DOUTE = Object.freeze([
  Object.freeze({
    id: "EINZELPARAMETER-HUELLE",
    datum: "2026-10-15",
    besitzer: "K2 (le repli du banc)",
    grund: "le repli du banc passe à la porte L'ENVELOPPE au lieu de la VALEUR quand la porte prend un seul paramètre nommé et que le geste ne porte que cette clef ; la porte ne lève pas, elle rend un résultat vide, et le banc lit « ok »",
    beweis: "notificationsRepository.zurueckziehenAlle reçoit {ids:[…]} au lieu du tableau : Array.isArray est faux, la porte rend { entfernt: 0 } sans lever, et c'était vert sur demo, kv et tables",
    // ⚠ MA PROPRE PHRASE « LES HUIT PORTES SONT CONFIRMÉES DEUX FOIS (8 = 8) »
    //   ÉTAIT FAUSSE, ET JE LA CORRIGE ICI LE 15.10. L'accord portait sur le
    //   NOMBRE, pas sur la LISTE. Comparées membre par membre, ma liste de huit
    //   et celle de M4 ne partagent que CINQ portes : trois de chaque côté
    //   diffèrent. C'est exactement « un total ne prouve jamais sa POPULATION »,
    //   appliqué à moi par mon propre registre.
    //
    // LA FAMILLE SE MESURE, ET ELLE REND SEPT PORTES — ni mes huit, ni les huit de M4, ni les onze de ma première dérivation. Le critère
    // n'est pas la signature — les onze candidates prennent TOUTES un seul
    // paramètre — mais le GESTE : l'enveloppe que le Drehbuch passe, qui ne vit
    // que dans `kontrollen.mjs` (`FAKTEN`), jamais dans les preuves (en
    // `modus: "objet"` le relevé écrit `aufruf.objekt: null`). Mesuré :
    //
    //   FORME A — une seule clef de charge, portant le NOM du paramètre (9 au départ, 7 après le filtre du mode d'appel) :
    //     sende(n) · sendeAlle(liste) · zurueckziehen(id) ·
    //     zurueckziehenAlle(ids) · regelnZuruecksetzen(grund) ·
    //     markAlleGelesen(who) · praesenzVerlassen(tag) · writeIndex(tags) ·
    //     psaBestellungLiefern(id)
    //   ET LA FORME « À PLAT » N'EST PAS UN DÉFAUT, mesuré au lieu d'être
    //   supposé : en `modus: "objet"` le banc appelle avec UN SEUL argument,
    //   l'eingabe entière (`aufrufer.mjs:2495`). Donc `{id, kennzeichen, …}`
    //   arrive CORRECTEMENT dans `fahrzeug`, tandis que `{n: valeur}` arrive
    //   dans `n` et le DOUBLE. `fuhrparkRepository.speichern` et
    //   `materialRepository.inventarSpeichern` sortent donc de la famille — et
    //   `speichern` y était dans MA liste : quatre de mes marques reposaient
    //   sur elle.
    //
    //   ET DEUX PORTES DE LA FORME A N'Y SONT PAS NON PLUS, par la même
    //   mesure : `planungRepository.praesenzVerlassen` (adaptateur 5, sondage
    //   1) et `planungRepository.writeIndex` (sondage 4, adaptateur 7) ne sont
    //   JAMAIS appelées en `modus: "objet"` dans les 28 fichiers de preuve.
    //   Le défaut n'existe qu'à l'appel en mode objet ; sans un tel appel, la
    //   porte n'est pas exposée. Huit de mes marques reposaient sur elles.
    //
    //   LA FAMILLE MESURÉE EST DONC DE SEPT PORTES, et le critère complet est :
    //   forme A (une clef de charge égale au nom du paramètre unique) ET au
    //   moins un appel réel en `modus: "objet"` au relevé.
    //
    // POURQUOI CINQ DE LA FORME A AVAIENT L'AIR « À PLAT » : leur eingabe porte
    // le nom du paramètre ET `basis`. Mesuré avant de l'écarter : `basis` est
    // sur 405 des 516 entrées de FAKTEN (78,5 %) et contient un descripteur de
    // magasin — `{art, tabelle, methode, filter}` — donc de la MÉTADONNÉE, pas
    // une charge. L'écarter est une mesure, pas une commodité.
    //
    // CONSÉQUENCE : nos deux listes de huit avaient CHACUNE des membres de
    // trop et des membres de moins. Il me manquait regelnZuruecksetzen et
    // markAlleGelesen ; j'avais en trop praesenzVerlassen, writeIndex et
    // fuhrparkRepository.speichern. Il manquait à M4 zurueckziehen et
    // markAlleGelesen n'était pas chez moi ; elle avait en trop ses deux
    // portes à plat. La garde ⑳ de `gate-sweep.test.js` redérive cette liste de
    // FAKTEN et rougit si elle dérive : c'est elle, et non ce commentaire, qui
    // empêche la liste de se décaler en silence.
    //
    // CE QUI RESTE INDÉCIDABLE : le compte de GESTES de M4 (36 / 22 / 9 / 5)
    // qu'elle a elle-même RETIRÉ DE LA CIRCULATION le 15.10 comme non
    // reproductible — seul son 22 FAIL se refait. Les neuf verts à retirer ne
    // sont donc pas identifiables d'ici, et poser le mauvais marquage serait
    // pire que n'en poser aucun : un faux motif sur un vrai vert, et un faux
    // vert resté debout.
    // 15.10.2026 — LA LISTE ÉCRITE À LA MAIN EST PARTIE. Elle portait les
    // SEPT mesurées, et c'était juste ; mais le nom de ma propre garde disait
    // « une liste écrite à la main ne décide de rien » pendant que la liste
    // décidait. Le registre REND MAINTENANT LA DÉRIVATION : la garde ⑳ ne
    // compare plus un littéral à une mesure, elle vérifie que la dérivation
    // tient. Mesuré à la pose : les SEPT, identiques à la liste retirée.
    get tore() { return einzelparameterTore(); },
    // La commande qui refait la liste, parce qu'un compte publié sans sa
    // commande a bloqué une fenêtre une nuit entière (leçon de M4, 15.10).
    herleitung: "la garde ⑳ de src/__tests__/gate-sweep.test.js redérive la famille (sept au 15.10, une avant la course 9, vide depuis le 05.11 — voir `soldiert`) : une clef de charge égale au nom du paramètre unique dans FAKTEN (`basis` écarté comme métadonnée, 405/516), ET au moins un appel en `modus: \"objet\"` au relevé — car le défaut n'existe qu'à cet appel-là",
    gemeldet: Object.freeze({ von: "M4 et K2", gestes: 36, fail: 22, pass: 9, ohneBefund: 5, bilanzeilen: 112, bilanzen: "15 sur 30" }),
    // LA CORRECTION DE K2 DU 15.10, GARDÉE À CÔTÉ DU PREMIER COMPTE ET NON À
    // SA PLACE : ce n'est pas la même grandeur. Le premier comptait des verts
    // à retirer (36) ; celui-ci compte des GESTES DONT L'APPEL ÉTAIT MAL FORMÉ
    // (31), rangés en quatre classes sur 16 jours. 27 des 31 sortent des
    // comptes. Qui a dit quoi, et quand, reste lisible : moyenner les deux
    // rendrait un nombre que personne n'a mesuré.
    korrigiert: Object.freeze({
      von: "K2", am: "2026-10-15", gestes: 31, ausDenZahlen: 27,
      klassen: Object.freeze([
        Object.freeze({ klasse: "ZU-ERPROBEN", n: 12, was: "ok avant, ok après : l'appel était mal formé sans que le verdict change — à éprouver",
          // Mesuré par K2 à l'intérieur des 12, et ce sont ces deux dernières
          // qui pressent : une valeur corrompue qui atteint le journal
          // PERMANENT ne se répare pas en rejouant.
          darin: Object.freeze({ schreibtNichts: 4, schreibtDaneben: 3, schreibtKorrupt: 5 }),
          daneben: "classe neuve : `markAlleGelesen` marque les avis diffusés `ma:*` et jamais ceux de l'homme visé",
          korrupt: "`\"[object Object]\"` ×29 au 14.12, archivé dans `eventlog_archiv_tag` puis sauvegardé dans `admin_reset:latest`" }),
        // LE PIÈGE. À marquer en priorité : ces neuf ressemblent à un défaut
        // de l'app et sont l'inverse exact.
        Object.freeze({ klasse: "REFUS-SUPPRIME", n: 9, was: "refus avant, ok après : LA GARDE A FONCTIONNÉ et l'enveloppe du banc l'a désarmée — `clean(grund)` est vrai sur un objet, donc « Grund ist Pflicht » ne part jamais ; le banc lit « ok » contre « refus attendu » et marque FAIL",
          folge: "ces FAIL sont des FAUX ROUGES CONTRE UN CODE CORRECT : une entrée de file ouverte contre eux accuserait une garde saine" }),
        Object.freeze({ klasse: "FALSCH-ROT", n: 6, was: "ok avant, refus après : l'appel mal formé a produit le rouge" }),
        Object.freeze({ klasse: "BEIDSEITIG-REFUS", n: 4, was: "refus des deux côtés : l'appel mal formé ne change rien, inoffensifs" }),
      ]),
      nichtNamentlich: "les identifiants des neuf REFUS-SUPPRIME n'ont pas été publiés : K12 ne peut pas les marquer nommément, et ne les devine pas",
    }),
    gemessenVonK12: Object.freeze({ tore: 8, gestesStreng: 14, fail: 7, pass: 6, bilanzen: "15 sur 30", bilanzeilenAufTore: 121 }),
    aufloesung: "les 36 identifiants de gestes de M4, ou la règle exacte de sa dérivation : alors les 9 verts sortent des comptes, nommément, et les 22 rouges restent rouges",
    // 05.11.2026 (gate-sweep) — LA DETTE EST SOLDÉE PAR LA MESURE, PAS PERDUE,
    // ET `offen` SE DÉRIVE DE LA FAMILLE AU LIEU D'ÊTRE POSÉ.
    //
    //  Mesuré sur les deux corpus, même balayage (716 portes), même FAKTEN :
    //   · preuves d'AVANT la course 9 (`b1dd009d9~1`, 28 fichiers) : la
    //     famille rend UNE porte, `verwaltungRepository.psaBestellungLiefern`
    //     (einzig ×5, objet ×3) — les six autres des sept du 15.10 n'étaient
    //     déjà plus jouées en `modus: "objet"` ;
    //   · preuves de la course 9 (`b1dd009d9`, mêmes 28 jours) : la famille
    //     est VIDE — `psaBestellungLiefern` est jouée adaptateur ×8, plus
    //     aucun appel en objet. Les autres portes de forme A : einzig ou
    //     adaptateur/sondage, jamais objet.
    //  Le relevé n'est pas cassé : 5 313 des 7 002 lignes portent `aufruf`
    //  (5 305 sur 6 998 avant), les mêmes proportions.
    //
    //  Donc plus aucun vert de cette famille n'a été produit par l'appel qui
    //  double l'enveloppe : la dette ne retire plus rien et ne doit plus
    //  compter comme ouverte. MAIS ELLE NE SE FERME PAS À LA MAIN : `offen`
    //  suit la dérivation, et une porte de forme A rejouée en objet la
    //  ROUVRE toute seule (la garde ⑳ l'injecte et le vérifie). Une famille
    //  INDÉTERMINABLE (`null` : FAKTEN ou balayage absent, relevé vide ou
    //  sans aucune ligne `aufruf`) la garde ouverte —
    //  ne pas savoir n'est pas avoir soldé.
    get offen() { return einzelOffen(einzelparameterTore()); },
    get soldiert() {
      return this.offen ? null : Object.freeze({
        am: "2026-11-05",
        durch: "mesure : famille dérivée vide sur les preuves de la course 9 (psaBestellungLiefern rejouée en adaptateur)",
        rouvreSi: "une porte de forme A rejouée en `modus: \"objet\"` — la dérivation la rend, et la dette se rouvre sans main",
      });
    },
  }),
  Object.freeze({
    id: "GRUEN-OHNE-GELESENE-SCHRIFT",
    datum: "2026-10-15",
    besitzer: "K2 (rouge d'instrument, inscrit par A2)",
    grund: "les contrôles qui affirment un REFUS vérifient toujours que rien n'a bougé ; ceux qui affirment que L'ÉCRITURE PASSE ne consultent JAMAIS `geschrieben`, alors que `mesure.geschrieben` est écrit sur les quatre lignes de preuve. Le verdict juste est NICHT_SPIELBAR, pas un rouge",
    gemeldet: Object.freeze({
      // Deux instruments, deux comptes, aucun moyenné (consigne de la coordination).
      K2: "62 verts sur 61 portes d'état où rien n'a bougé",
      M4: "179 verts reposant sur « l'écriture passe », 82 à `geschrieben` vide, et 9 seulement qui concluent — seul pruefer.mjs:353 prend la base `geschlossen`",
    }),
    aufloesung: "les contrôles d'écriture consultent `geschrieben` ; d'ici là leur vert n'est pas une preuve d'écriture",
    // LE CORRECTIF EXISTE EN AMONT, ET LA DETTE RESTE OUVERTE ICI. Ce n'est pas
    // une hésitation : le correctif ③ de K2 n'est pas dans le socle que je lis
    // (`passageOhneSchrift` est introuvable dans `scripts/` au 15.10, socle
    // 2ba867bd9), et les preuves que mon registre lit ont été produites AVANT
    // lui. Basculer `offen: false` sur une annonce ferait déclarer citables des
    // verts qu'aucune mesure d'ici ne soutient — exactement la faute que cette
    // dette existe pour empêcher.
    korrektivGemeldet: Object.freeze({
      von: "K2, relayé par COORD", am: "2026-10-15", korrektiv: "③",
      was: "le vert du passage doit avoir VU une écriture ; la règle a une seule maison, `passageOhneSchrift(keys)`, et rend LE MOTIF de l'abstention, pas un booléen — une abstention qui tait sa limite se lit comme un constat",
      cinqNichtVier: "cinq branches y passent et non quatre : le témoin de K2 a attrapé une branche G0 que son correctif n'avait pas touchée, et le banc était VERT avec quatre sur cinq corrigées",
      // LA BASCULE A DEUX JAMBES, ET AU 15.10 UNE SEULE EST REMPLIE.
      //
      //  C'est le point que mon troisième état existait pour tenir, et il
      //  arrive : le train 84 a mis le correctif DANS LE SOCLE, et le rejeu
      //  qui le produira n'a pas eu lieu. « Corrigé » et « mesuré » sont deux
      //  dates, et entre elles le registre lit encore des preuves d'avant.
      //
      //  LES DEUX JAMBES SE MESURENT, et la garde ⑳ bis le fait à chaque
      //  course au lieu de croire ce bloc :
      //   (a) le correctif est dans l'arbre — `passageOhneSchrift` existe dans
      //       `banc/pruefer.mjs`. MESURÉ LE 15.10 : OUI, 8 occurrences.
      //   (b) un rejeu l'a PRODUIT — une ligne de preuve porte le motif que
      //       la fonction écrit. MESURÉ LE 15.10 : NON, zéro ligne sur les 28
      //       fichiers. Le train 84 n'a touché aucun fichier de preuve (socle
      //       05 h 35, preuves 02 h 18).
      //
      //  La jambe (b) est mesurée DANS LA DONNÉE et non sur une date de
      //  fichier : une date de fichier dit quand on a écrit, pas ce qu'on a
      //  écrit.
      // 15.10.2026 — LES DEUX BOOLÉENS ÉCRITS À LA MAIN SONT PARTIS, et
      // celui-ci coûtait à quelqu'un d'autre : tant que `jambeBErfuellt` est
      // un `false` de ma main, le rejeu de K2 fait passer sa seconde jambe de
      // 0 à 120 SANS que mon registre bouge, et K2 reste hors du train en
      // attendant MA main. Dérivée, la valeur bascule toute seule — et
      // `offen` avec elle, juste en dessous.
      bascule: Object.freeze({
        jambeA: "`passageOhneSchrift` présent dans scripts/v10/lauf4/banc/pruefer.mjs",
        get jambeAErfuellt() { return basculeGemessen(this.marke).jambeAErfuellt; },
        jambeB: "au moins une ligne de preuve portant le motif que `passageOhneSchrift` écrit",
        get jambeBErfuellt() { return basculeGemessen(this.marke).jambeBErfuellt; },
        marke: "RIEN n'a été écrit",
        gemessenAm: "mesuré à chaque lecture, jamais daté à la main",
      }),
      // ET CE N'EST PAS QU'UNE PROMESSE, C'EST UN AVERTISSEMENT. Un correctif
      // seulement ANNONCÉ peut déjà faire bouger les chiffres, sans être
      // fondu : il suffit qu'un instrument figé joue enfin ce qu'il ne jouait
      // pas. Le mouvement précède alors la fonte, et qui ne le sait pas lira
      // une régression. (Constaté le 15.10 sur `chefin-lohn-export`.)
      bewegungVorDerFusion: true,
    }),
    // LA TRANSITION, INSCRITE AVANT LE REJEU ET NON APRÈS. Sans cette phrase,
    // les deux rejeux se comparent et quelqu'un conclut à une régression : la
    // maison a payé quatre fois cette nuit un chiffre lu sans sa cause.
    uebergang: Object.freeze({
      satz: "AU PROCHAIN REJEU, 84 VERTS DEVIENNENT DES ABSTENTIONS MOTIVÉES, DONT 63 SUR DES PORTES D'ÉTAT. LES INJOUABLES MONTENT ET LES VERTS BAISSENT. C'EST UN PROGRÈS, PAS UNE RECHUTE.",
      davon: "21 des 84 sont des portes d'avis, aveugles par construction : le motif le nomme lui-même (`mitMeldungen: false`)",
      // Les trois comptes que je portais côte à côte, sans les moyenner, ont
      // désormais une ISSUE — et c'est elle qu'il faut lire, pas le delta.
      loestAb: Object.freeze({
        K2: "62 verts sur 61 portes d'état où rien n'a bougé",
        M4: "179 verts sur « l'écriture passe », 82 à `geschrieben` vide, 9 qui concluent",
        konvergiert: "73 non étayés contre 91 étayés, après recomptage des deux",
      }),
      // TROIS MOUVEMENTS DE NATURE DIFFÉRENTE, ET CHACUN PORTE SA CAUSE À
      // PART. Les additionner laisserait conclure n'importe quoi : un delta
      // n'a de sens qu'à population constante, et ici la population bouge.
      dreiBewegungen: Object.freeze([
        Object.freeze({ art: "FONTE", was: "une branche entre dans le socle et les chiffres bougent avec elle" }),
        Object.freeze({ art: "REJEU", was: "le correctif ③ produit ses abstentions : 84 verts deviennent des abstentions motivées, 63 sur des portes d'état, les injouables montent — ET C'EST UN PROGRÈS" }),
        // Le troisième, apporté par D2 le 15.10 et mesuré CHRONOLOGIQUEMENT.
        Object.freeze({ art: "ÉVEIL", was: "un geste qui n'était PAS JOUÉ le devient, donc un PASS creux devient un FAIL vrai", regel: "un PASS né de « rien n'a été mesuré » qui devient FAIL quand la chose est enfin mesurée n'est pas une régression : c'est l'instrument qui s'éveille" }),
      ]),
      ordre: "A2 juge, le train fond, PUIS K2 rejoue — on ne mesure pas un correctif sur des preuves produites avant lui, et le rejeu doit rester unique (ordre tranché par COORD le 15.10)",

    }),
    // 15.10.2026 — ET `offen` SE DÉRIVE DES DEUX JAMBES AU LIEU D'ÊTRE POSÉ.
    // C'est la pièce qui débloque K2 : une dette ouverte à la main reste
    // ouverte jusqu'à ce que je revienne la fermer, alors que la dette est
    // ouverte TANT QUE les deux jambes ne sont pas remplies — ni une de
    // moins, ni « c'est annoncé ». Quand le rejeu de K2 produira le motif,
    // la jambe (b) devient vraie et cette dette se ferme SANS MA MAIN.
    get offen() {
      const b = basculeGemessen(this.korrektivGemeldet.bascule.marke);
      return !(b.jambeAErfuellt && b.jambeBErfuellt);
    },
  }),
  Object.freeze({
    id: "RELEVE-SANS-LE-RENDU",
    datum: "2026-10-15",
    besitzer: "K2 (dette d'instrument)",
    grund: "le relevé ne garde pas ce que la porte a RENDU (l'entrée elle-même n'est qu'une empreinte : `gespielt.eingabe`). Tout contrôle devant distinguer « refusé » de « sauté » est donc IRRÉJUGEABLE SUR PREUVE, et ces lignes ne se recomptent pas après coup : il faut rejouer",
    // UNE SEULE DETTE, DEUX FACES — inscrites ensemble le 15.10 après que K2
    // ait vérifié et pris la seconde. Les séparer laisserait croire qu'en
    // réparant l'une on peut rejuger : c'est faux, il faut les deux.
    gesichter: Object.freeze([
      Object.freeze({
        face: "le RENDU manque",
        gemeldetVon: "M4",
        was: "le relevé n'écrit pas `ergebnis` : ce que la porte a répondu est perdu",
        // MESURÉ PAR K12 LE 15.10 SUR LES 28 FICHIERS DU REJEU, au lieu d'être
        // répété : cette face n'est pas ouverte partout. `ergebnis` est écrit
        // sur 4 243 des 6 783 lignes. La dette porte sur les 2 540 autres.
        gemessen: Object.freeze({ zeilen: 6783, mitErgebnis: 4243, ohne: 2540, anteil: "37,4 % sans rendu" }),
      }),
      Object.freeze({
        face: "l'ENTRÉE n'est qu'une empreinte",
        gemeldetVon: "K12, vérifiée et reprise par K2",
        was: "`gespielt.eingabe` garde une empreinte de l'argument, pas l'argument : on ne peut pas rejouer l'appel depuis le relevé",
        // Celle-ci, elle, est ouverte presque partout : 6 779 des 6 783 lignes
        // portent une empreinte de douze hexadécimaux ; quatre seules portent
        // l'argument. C'est la face la plus chère des deux.
        gemessen: Object.freeze({ zeilen: 6783, empreinte: 6779, brut: 4, anteil: "99,94 % en empreinte" }),
      }),
    ]),
    // CE QUE LA MESURE A TROUVÉ EN PASSANT, ET QUI DÉPASSE LA FAMILLE DES 31 :
    // 3 245 des 6 783 appels partent en mode `objet` (47,8 %). L'enveloppe
    // n'est donc pas un accident sur trente gestes, c'est la moitié du relevé.
    // Ce n'est PAS un compte de faux verts — un appel en mode objet peut très
    // bien atteindre sa porte — mais c'est la surface sur laquelle la famille
    // du paramètre unique peut mordre, et personne ne l'avait dite.
    umfangDerHuelle: Object.freeze({ zeilen: 6783, modusObjekt: 3245, anteil: "47,8 %" }),
    // L'AVEU QUI CONFIRME LA DETTE, ET POURQUOI IL COMPTE. L'audit des 833 de
    // K2 n'a pu rejoindre les preuves au Drehbuch que par l'id du geste : une
    // béquille, pas une lecture du relevé. Un relevé dont on ne peut sortir
    // qu'en s'appuyant sur une autre source NE SE SUFFIT PAS, et c'est
    // exactement ce que cette dette dit.
    bestaetigt: "l'audit des 833 n'a été possible que par l'id du geste, pas par le relevé lui-même (K2, 15.10)",
    folge: "aucun bilan ne doit affirmer un chiffre sur cette classe",
    // MÊME FORME QUE SA VOISINE : le correctif ② de K2 existe en amont, la
    // dette reste ouverte ICI jusqu'à ce que le socle le porte et qu'un rejeu
    // l'ait produit. Le relevé gardera LE RETOUR DE LA PORTE ET L'ENTRÉE,
    // BRUTS — bornés à 2 000 caractères et DISANT TOUJOURS qu'ils ont été
    // coupés, « un relevé tronqué en silence est pire qu'un relevé absent » —
    // et l'empreinte reste À CÔTÉ, parce qu'elle seule dit si une preuve est
    // périmée. Coût mesuré par K2 sur un jour réel : +22,3 %, 12 Mo → ~14,7 Mo
    // pour les 28 jours.
    korrektivGemeldet: Object.freeze({
      von: "K2, relayé par COORD", am: "2026-10-15", korrektiv: "②",
      was: "l'entrée ET le rendu, bruts, bornés à 2 000 caractères et déclarant leur coupure ; l'empreinte conservée à côté",
      kosten: "+22,3 % sur un jour réel, 12 Mo → ~14,7 Mo pour les 28 jours",
      // QUATRE MANIFESTATIONS, UNE SEULE CORRECTION — et c'est ce rapport qui
      // compte : quatre fenêtres ont buté sur la même dette par quatre portes
      // différentes sans le savoir.
      vierGesichter: Object.freeze([
        "`ergebnis` absent — M4",
        "`gespielt.eingabe` réduite à une empreinte — K12",
        "le rejeu indiscernable — M4",
        "l'argument du verrou de mois — M4",
      ]),
    }),
    aufloesung: "le relevé garde l'ENTRÉE ET LE RENDU, BRUTS — ni empreintes ni drapeaux (correctif ② de K2) — et les jours concernés sont rejoués",
    offen: true,
  }),
]);

/** Les cellules PASS que ces dettes mettent en doute, comptées sur le registre. */
export function vertsEnDoubteVon(tore) {
  const raus = [];
  for (const d of VERTS_EN_DOUTE) {
    // CE QUE CHAQUE DETTE EMPORTE DANS L'EN-TÊTE, et pourquoi. Un correctif
    // posé en AMONT (hors du socle que je lis) et la TRANSITION qu'il
    // provoquera doivent se lire DANS le registre, pas seulement dans ma
    // source : c'est au moment de comparer deux rejeux qu'on en a besoin, et
    // ce lecteur-là n'ouvre pas `register-spalten.mjs`.
    const extra = {
      ...(d.korrektivGemeldet ? { korrektivGemeldet: d.korrektivGemeldet } : {}),
      ...(d.uebergang ? { uebergang: d.uebergang } : {}),
      ...(d.soldiert ? { soldiert: d.soldiert } : {}),
    };
    if (!d.tore) { raus.push({ id: d.id, offen: d.offen, zellen: null, ...extra, hinweis: "portée non bornée par une liste de portes : voir `grund`" }); continue; }
    let n = 0;
    for (const t of tore) {
      if (!d.tore.includes(t.porte)) continue;
      for (const k of KONTROLLEN) if (((t.kontrollen[k] || {}).banc || {}).stand === PASS) n += 1;
    }
    raus.push({ id: d.id, offen: d.offen, zellen: n, tore: d.tore.length, ...extra });
  }
  return raus;
}

/** Les états d'un contrôle sur un côté, comptés — pour que la tête ne dise
 *  jamais « hors banc » sans montrer la mesure qui le confirme. */
function zaehleStand(tore, seite, kontrolle) {
  const raus = {};
  for (const t of tore) {
    const c = (t.kontrollen[kontrolle] || {})[seite];
    const st = c ? c.stand : OFFEN;
    raus[st] = (raus[st] || 0) + 1;
  }
  return raus;
}

/**
 * CE QUE LE BANC NE PEUT PAS MESURER, PAR SA PROPRE CONSTRUCTION (15.10.2026,
 * classe TROU de M4, fondement vérifié à la source par K12 et par A2).
 *
 * Un BLOCKED dit « cette fois-là, le monde n'avait pas semé la prémisse » : il
 * se lit comme un essai à refaire. Ce bloc dit autre chose, et de plus fort :
 * ce contrôle-là ne peut JAMAIS être vert ni rouge AU BANC, parce que le banc
 * se prive lui-même de la garde qu'il faudrait éprouver. Sans cette phrase,
 * chaque fenêtre qui lit les 184 bloqués de `STALE VERSION/CAS` croit qu'un
 * rejeu les refermera, et le §11 attend un vert qui ne viendra jamais de ce
 * côté.
 *
 * LES DEUX LIGNES QUI LE PROUVENT, lues et non rapportées :
 *   · `src/lib/storage.js:689` — la garde de collision exige `!DEMO` :
 *     `if(!DEMO&&istTeamModus()&&nachKollision.has(key)&&!versionen.has(key))`
 *   · `scripts/v10/lauf4/banc/sandkasten.mjs:69` — le bac à sable du banc
 *     pose `setDemo(true)` dans `zustandSetzen`.
 * Donc au banc, DEMO est vrai, la garde ne se déclenche pas, et l'essai de la
 * version périmée ne rencontre rien à éprouver. Dix des motifs que la recette
 * a écrits le disaient déjà cellule par cellule (« en MEM la version du
 * magasin est inerte (storage.js:691), l'essai se juge à l'écran ») : ce bloc
 * ne fait que le dire UNE FOIS, à la bonne altitude, parce que ce n'est pas
 * une propriété d'une cellule mais du couple (contrôle × côté).
 *
 * CE N'EST PAS UN SIXIÈME ÉTAT, ET C'EST DÉLIBÉRÉ. Un sixième état toucherait
 * les huit lecteurs du registre et la légende à cinq états de l'écran, pour
 * exprimer quelque chose qui n'est pas dans la cellule. Les cellules restent
 * BLOCKED, avec le motif de la recette ; la tête dit pourquoi ce côté-là est
 * clos. L'ÉCRAN, lui, reste le juge de ce contrôle : hors banc ne veut pas
 * dire hors du test.
 */
// 05.11.2026 (gate-sweep) — LA DÉCLARATION EST RETIRÉE, PARCE QUE LA MESURE
// L'A DÉMENTIE. Le banc joue désormais STALE VERSION/CAS sur un SERVEUR À
// VERSIONS (`scripts/v10/lauf4/banc/teamspeicher.mjs`) : le magasin de la
// maison tourne en mode équipe (`setDemo(false)`), avec sa vraie garde de
// collision et sa vraie reprise. Course 8 : des centaines de cellules STALE
// rendent un verdict mesuré, PASS et FAIL (papierLnAnlegen, rueckgabe,
// dokumentation.archivieren). « Hors banc » n'est plus vrai d'aucun côté.
export const HORS_BANC = Object.freeze([]);

/** Ce contrôle est-il hors de portée de ce côté-là, par construction ? */
export function istHorsBanc(seite, kontrolle) {
  return HORS_BANC.some((h) => h.seite === seite && h.kontrolle === kontrolle);
}

/**
 * 07.11.2026 (K12) — les cibles qu'une ligne VISERAIT si elle portait un
 * verdict. `kontrollZiele` ne pose rien pour un geste déclaré non joué ou
 * périmé (à raison : rien ne se colore) ; pour MOTIVER le « nicht gespielt »,
 * il faut savoir quelles cellules il visait. Le verdict est forcé sur une
 * COPIE, jamais sur la ligne, et ne sert qu'à lire les adresses.
 */
function zieleAdressen(z, toreIndex) {
  const kn = Array.isArray(z.kontrollen)
    ? z.kontrollen.map((x) => (x && typeof x === "object" ? { ...x, verdict: PASS } : x))
    : (z.kontrollen && typeof z.kontrollen === "object"
      ? Object.fromEntries(Object.keys(z.kontrollen).map((k) => [k, PASS])) : z.kontrollen);
  const kopie = { ...z, veraltet: false, stand: PASS, roh: PASS, kontrollen: kn };
  return kontrollZiele(kopie, toreIndex).ziele.map((x) => x.porte + "\u0000" + x.kontrolle);
}

/** Le motif d'une cellule de contrôle « nicht gespielt » : même règle que warumOffen. */
function torWarumKontext(tore, beweise) {
  const index = new Map(tore.map((t) => [t.porte, t]));
  const gestenJe = new Map();
  const gesteZeilen = mitDrehbuch((beweise.drehbuch || []).map((g) => ({ id: g.id, tag: g.tag })), beweise.drehbuch || []);
  for (const g of gesteZeilen) {
    for (const key of zieleAdressen(g, index)) {
      if (!gestenJe.has(key)) gestenJe.set(key, []);
      gestenJe.get(key).push(g);
    }
  }
  const proSeite = {};
  for (const s of SEITEN) {
    const zeilenJe = new Map();
    for (const z of beweise[s].letzte) {
      for (const key of zieleAdressen(z, index)) {
        if (!zeilenJe.has(key)) zeilenJe.set(key, []);
        const k = key.split("\u0000")[1];
        // Le motif du CONTRÔLE d'abord, comme verdiktFuer.
        const v = verdiktFuer(z, k);
        zeilenJe.get(key).push({ ...z, grund: v.grund || z.grund, roh: v.roh !== undefined ? v.roh : z.roh });
      }
    }
    const tageGespielt = new Set((beweise[s].dateien || []).map(tagAusDatei).filter(Boolean));
    proSeite[s] = { zeilenJe, gestenJe, tageGespielt };
  }
  return proSeite;
}

export function spaltenFuerTore(tore, beweise) {
  const proSeite = {};
  for (const s of SEITEN) proSeite[s] = torZellen(tore, beweise[s]);
  const warumKontext = torWarumKontext(tore, beweise);
  const summe = { banc: leererZaehler(), ecran: leererZaehler() };
  const summeWarum = { banc: {}, ecran: {} };
  const neu = tore.map((t) => {
    const kontrollen = {};
    for (const k of KONTROLLEN) {
      const code = t.kontrollen[k] || {};
      const c = { ...code };
      for (const s of SEITEN) {
        c[s] = proSeite[s].zellen.get(t.porte)[k];
        if (c[s].stand === OFFEN) {
          c[s] = { ...c[s], warum: warumOffen(t.porte + "\u0000" + k, s, warumKontext[s]) };
          summeWarum[s][c[s].warum.art] = (summeWarum[s][c[s].warum.art] || 0) + 1;
        }
        zaehle(summe[s], c[s]);
      }
      kontrollen[k] = c;
    }
    return { ...t, kontrollen };
  });
  const quellen = {};
  for (const s of SEITEN) quellen[s] = quelleVon(beweise[s], proSeite[s].ohneTor.length);
  return {
    tore: neu,
    summe,
    summeWarum,
    quellen,
    verwaist: Object.fromEntries(SEITEN.map((s) => [s, proSeite[s].verwaist])),
    ohneTor: Object.fromEntries(SEITEN.map((s) => [s, proSeite[s].ohneTor])),
    ausserRegister: Object.fromEntries(SEITEN.map((s) => [s, proSeite[s].ausserRegister])),
    summeAusserRegister: Object.fromEntries(SEITEN.map((s) => [s, ausserRegisterSumme(proSeite[s].ausserRegister)])),
    zellen: Object.fromEntries(SEITEN.map((s) => [s, proSeite[s].zellen])),
    // Ce que ce côté ne peut pas mesurer, et pourquoi (voir HORS_BANC).
    // TANT QU'UNE DETTE EST OUVERTE, aucun compte de verts n'est bon pour une
    // porte de phase. Le registre le DIT, il ne le laisse pas deviner.
    vertsEnDoute: {
      offen: VERTS_EN_DOUTE.filter((d) => d.offen).map((d) => d.id),
      proDette: vertsEnDoubteVon(neu),
      gruenZitierbar: !VERTS_EN_DOUTE.some((d) => d.offen),
    },
    horsBanc: HORS_BANC.map((h) => ({
      ...h,
      zellen: tore.filter((t) => t.schreibend).length,
      gemessen: zaehleStand(neu, h.seite, h.kontrolle),
    })),
  };
}

/** Les portes de chaque fonction : celles que ses gestes appellent (Drehbuch et preuves). */
export function toreJeFunktion(anker, beweise) {
  const bekannt = new Set(anker);
  const m = new Map();
  const nimm = (z) => {
    const tore = toreVon(z);
    if (!tore.length) return;
    for (const a of funktionsAnker(z)) {
      if (!bekannt.has(a)) continue;
      if (!m.has(a)) m.set(a, new Set());
      for (const t of tore) m.get(a).add(t);
    }
  };
  for (const g of beweise.drehbuch || []) nimm({ tor: g.tor, deckt: g.deckt, be: [] });
  for (const s of SEITEN) for (const z of beweise[s].letzte) if (!z.veraltet) nimm(z);
  return m;
}

/** Une suite, d'un côté : les cellules du même contrôle sur chaque porte D'ÉCRITURE de la fonction. */
function folgeZelle(tore, k, zellen, nurLesend) {
  if (!tore.length) return nurLesend ? { stand: OHNE, grund: "L" } : { stand: OFFEN };
  const cs = tore.map((t) => ({ tor: t, c: (zellen.get(t) || {})[k] || { stand: OFFEN } }));
  const rot = cs.find((x) => x.c.stand === FAIL);
  if (rot) return { stand: FAIL, beweis: { tor: rot.tor, kontrolle: k, ...rot.c.beweis } };
  const offen = cs.find((x) => x.c.stand !== PASS);
  if (offen) return { stand: OFFEN, fehlt: offen.tor };
  return { stand: PASS, beweis: { tor: cs[0].tor, kontrolle: k, ...cs[0].c.beweis }, ...(cs.length > 1 ? { tore: cs.length } : {}) };
}

/**
 * 07.11.2026 (K12, train 24) — « NICHT GESPIELT » SE MOTIVE, IL NE SE TAIT PAS.
 *
 * Mesuré sur la tête 39f14f7cc : 199 cellules banc et 468 cellules écran de
 * la Seitenabdeckung valaient `{ stand: "nicht gespielt" }`, sans un mot. Le
 * §11 du concept veut un registre « sans trou non motivé » : un « pas joué »
 * muet ne dit ni s'il attend la phase F, ni si la recette l'a déclaré non
 * jouable, ni si aucun geste ne le porte. Le motif est DÉRIVÉ des preuves et
 * du Drehbuch, jamais écrit à la main, et il ne change PAS l'état : la
 * cellule reste « nicht gespielt », le motif dit seulement pourquoi.
 *
 *   kein Geste ........ aucun geste du Drehbuch ne porte la fonction (phase B)
 *   nicht spielbar .... la recette a écrit le geste NON JOUÉ, avec son motif
 *   veraltet .......... la seule preuve date d'un geste qui a changé depuis
 *   wartet ............ aucun jour de ses gestes n'a de fichier de preuve de
 *                       ce côté : à l'écran, « en attente phase F »
 *   ohne Zeile ........ ses jours ont un fichier, ses gestes n'y ont aucune
 *                       ligne (banc : le rejeu ne l'a pas joué ; écran : le
 *                       joueur ne l'a pas rapporté)
 */
export const WARUM_OFFEN = Object.freeze(["kein Geste", "nicht spielbar", "veraltet", "wartet", "ohne Zeile"]);

const tagAusDatei = (n) => { const m = String(n).match(/(\d{4}-\d{2}-\d{2})\.jsonl$/); return m ? m[1] : null; };

export function warumOffen(anker, seite, { zeilenJe, gestenJe, tageGespielt }) {
  const zeilen = zeilenJe.get(anker) || [];
  const frisch = zeilen.filter((z) => !z.veraltet);
  if (frisch.length) {
    const letzte = [...frisch].sort((a, b) => (spaeter(a, b) ? -1 : spaeter(b, a) ? 1 : 0))[0];
    return {
      art: "nicht spielbar",
      grund: letzte.grund || `la recette a écrit « ${letzte.roh || "?"} » sans motif`,
      beweis: { geste: letzte.id, datei: letzte.datei, zeile: letzte.zeile, statut: letzte.roh || "" },
    };
  }
  if (zeilen.length) {
    const z = zeilen[zeilen.length - 1];
    return { art: "veraltet", beweis: { geste: z.id, datei: z.datei, zeile: z.zeile } };
  }
  const gesten = gestenJe.get(anker) || [];
  if (!gesten.length) return { art: "kein Geste" };
  const tage = [...new Set(gesten.map((g) => g.tag).filter(Boolean))].sort();
  const gespielt = tage.filter((t) => tageGespielt.has(t));
  if (!gespielt.length) {
    return { art: "wartet", ...(seite === "ecran" ? { phase: "F" } : {}), tage };
  }
  const offen = gesten.filter((g) => tageGespielt.has(g.tag)).map((g) => g.id).sort();
  return { art: "ohne Zeile", gesten: offen.length, beispiele: offen.slice(0, 3), tage: gespielt };
}

/**
 * La Seitenabdeckung à deux colonnes de plus. `result` reste ce qu'il est
 * (la campagne de septembre et du bloc BE, jusqu'au 08.10) ; `banc` et
 * `ecran` viennent du LAUF 4 seulement ; `tore` nomme les portes de la
 * fonction ; `folgen` porte les quatre suites mesurées, des deux côtés.
 */
export function spaltenFuerFunktionen(zeilen, tore, beweise) {
  const anker = zeilen.map((z) => z.anker);
  const bekannt = new Set(anker);
  const torIndex = new Set(tore.map((t) => t.porte));
  const schreibt = new Map(tore.map((t) => [t.porte, !!t.schreibend]));
  const proSeite = {};
  for (const s of SEITEN) {
    const treffer = new Map();
    const verwaist = [];
    for (const z of beweise[s].letzte) {
      if (z.veraltet) { verwaist.push(`${z.datei}:${z.zeile} [${z.id}] le geste a changé depuis qu'il a été joué (empreinte ${z.empreinte})`); continue; }
      for (const a of funktionsAnker(z)) {
        if (!bekannt.has(a)) { verwaist.push(`${z.datei}:${z.zeile} [${z.id}] ancre inconnue « ${a} »`); continue; }
        if (z.verdikt === null) continue;
        if (!treffer.has(a)) treffer.set(a, []);
        treffer.get(a).push({ verdikt: z.verdikt, z });
      }
    }
    const tz = torZellen(tore, beweise[s]);
    proSeite[s] = { treffer, verwaist, zellen: tz.zellen, ohneTor: tz.ohneTor };
  }
  const toreJe = toreJeFunktion(anker, beweise);
  // Ce qu'il faut pour MOTIVER un « nicht gespielt » (warumOffen).
  const gestenJe = new Map();
  for (const g of beweise.drehbuch || []) {
    for (const a of funktionsAnker({ deckt: g.deckt || [], be: [] })) {
      if (!bekannt.has(a)) continue;
      if (!gestenJe.has(a)) gestenJe.set(a, []);
      gestenJe.get(a).push(g);
    }
  }
  const warumKontext = {};
  for (const s of SEITEN) {
    const zeilenJe = new Map();
    for (const z of beweise[s].letzte) {
      for (const a of funktionsAnker(z)) {
        if (!bekannt.has(a)) continue;
        if (!zeilenJe.has(a)) zeilenJe.set(a, []);
        zeilenJe.get(a).push(z);
      }
    }
    const tageGespielt = new Set((beweise[s].dateien || []).map(tagAusDatei).filter(Boolean));
    warumKontext[s] = { zeilenJe, gestenJe, tageGespielt };
  }
  const summe = { banc: leererZaehler(), ecran: leererZaehler(), beideGruen: 0 };
  const summeWarum = { banc: {}, ecran: {} };
  const unbekannteTore = new Set();
  const neu = zeilen.map((z) => {
    const ztore = [...(toreJe.get(z.anker) || [])].sort();
    for (const t of ztore) if (!torIndex.has(t)) unbekannteTore.add(t);
    const bekannteTore = ztore.filter((t) => torIndex.has(t));
    const schreibTore = bekannteTore.filter((t) => schreibt.get(t));
    const nurLesend = bekannteTore.length > 0 && schreibTore.length === 0;
    const row = { ...z };
    for (const s of SEITEN) {
      row[s] = zelle(proSeite[s].treffer.get(z.anker) || []);
      if (row[s].stand === OFFEN) {
        row[s] = { ...row[s], warum: warumOffen(z.anker, s, warumKontext[s]) };
        const art = row[s].warum.art;
        summeWarum[s][art] = (summeWarum[s][art] || 0) + 1;
      }
      zaehle(summe[s], row[s]);
    }
    if (row.banc.stand === PASS && row.ecran.stand === PASS) summe.beideGruen++;
    row.tore = ztore;
    const folgen = {};
    for (const [f, k] of Object.entries(FOLGEN)) {
      folgen[f] = {};
      for (const s of SEITEN) folgen[f][s] = folgeZelle(schreibTore, k, proSeite[s].zellen, nurLesend);
    }
    row.folgen = folgen;
    return row;
  });
  const quellen = {};
  for (const s of SEITEN) quellen[s] = quelleVon(beweise[s], proSeite[s].ohneTor.length);
  return {
    zeilen: neu,
    summe,
    summeWarum,
    quellen,
    verwaist: Object.fromEntries(SEITEN.map((s) => [s, proSeite[s].verwaist])),
    unbekannteTore: [...unbekannteTore].sort(),
  };
}

/** Ce que le registre dit de ses colonnes, en clair, pour l'écran et le lecteur du fichier. */
/**
 * 13.10.2026 — D'OÙ VIENT CE QU'ON LIT, ET SUR QUOI IL A ÉTÉ PRODUIT.
 *
 * La chaîne a deux liens et les deux se datent : relire sur la tête du moment
 * ne suffit pas, il faut savoir que ce qu'on relit a été PRODUIT par elle, et
 * que son producteur ne relisait pas plus vieux encore. Deux fenêtres ont payé
 * cette leçon cette nuit (un fichier de jour régénéré du mauvais côté, un
 * artefact rendu « au socle » d'alors). Les deux registres portent donc ce
 * bloc : le lecteur, SON EMPREINTE, la fenêtre lue, et ce qui a été lu.
 *
 * L'empreinte est celle de la SOURCE du lecteur : si le lecteur change de
 * règle (le quatrième état, par exemple), un registre produit par l'ancien se
 * reconnaît sans rien deviner.
 */
export function herkunftVon(beweise, { dir = LAUF4_DIR } = {}) {
  let quelle = "";
  try { quelle = readFileSync(fileURLToPath(import.meta.url), "utf8"); } catch { quelle = ""; }
  const gelesen = {};
  for (const s of SEITEN) {
    const seite = beweise[s] || { dateien: [], alle: [], letzte: [] };
    let bytes = 0;
    for (const d of seite.dateien || []) {
      try { bytes += statSync(join(dir, d)).size; } catch { /* un fichier disparu se lit comme zéro, et le compte des fichiers le dit */ }
    }
    gelesen[s] = { dateien: (seite.dateien || []).length, zeilen: (seite.alle || []).length, bytes };
  }
  return {
    leser: "scripts/v10/lauf4/register-spalten.mjs",
    leserEmpreinte: textEmpreinte(quelle),
    regeln: "quatre états (PASS, FAIL, BLOCKED, nicht gespielt) depuis le 13.10.2026",
    fenster: { von: FENSTER.von, bis: FENSTER.bis },
    gelesen,
  };
}

export const SPALTEN_GATE = Object.freeze({
  wortlaut: "541",
  code: "Lecture du code d'aujourd'hui (le balayage textuel) : les champs stand, zeile, beleg et grund de chaque contrôle, inchangés.",
  banc: "Le joueur du banc du LAUF 4 (code de l'app, MEM, horloge pilotée) : " + BEWEIS_ORDNER + "/BEWEIS-BANC-<jour>.jsonl.",
  ecran: "Le joueur de l'écran du LAUF 4 (Playwright, staging) : " + BEWEIS_ORDNER + "/BEWEIS-<jour>.jsonl, jamais les tours de septembre ni du bloc BE.",
  staende: STAENDE,
  fenster: { von: FENSTER.von, bis: FENSTER.bis },
  regel: "PASS : au moins un passage a joué le contrôle et la dernière ligne de chacun (geste, recette, joueur) dit PASS ; FAIL : une dernière ligne dit que l'app a mal répondu ; BLOCKED : la question n'a jamais été posée à l'app (geste non jouable au banc, monde non semé, ou banc qui a levé), avec le motif que la recette a écrit ; ohne Objekt : la porte est une LECTURE, rien ne lui est demandé, et le geste qui l'a touchée est cité ; nicht gespielt : aucun passage. Un vrai FAIL ne se cache pas derrière un bloqué, un PASS l'emporte sur un bloqué, et un BLOCKED sans motif reste rouge. Chaque PASS cite son geste, son fichier et sa ligne.",
  ausserRegister: "Les lignes de preuve qui nomment une porte absente du registre : comptées et NOMMÉES ici, par nom, avec ce qu'elles portaient. Celles qui portaient une réponse de l'app (PASS ou FAIL) sont une mesure qui ne se pose nulle part : la signature de TORE-AUSSER-REGISTER.json excuse le NOM, jamais la perte de la mesure.",
});

export const SPALTEN_SEITEN = Object.freeze({
  wortlaut: "541",
  result: "La campagne de septembre et du bloc BE (jusqu'au 08.10.2026) : l'histoire, pas le LAUF 4.",
  banc: SPALTEN_GATE.banc,
  ecran: SPALTEN_GATE.ecran,
  folgen: "Rückweg, Monatssperre, Meldung et Verlauf lus dans les contrôles JOUÉS (RÜCKWEG, CLOSED MONTH, NOTIFICATION, AUDIT) des portes d'écriture que les gestes de la fonction appellent ; « ohne Objekt » pour une fonction qui ne fait que lire.",
  // ============================================================
  //  16.10.2026 · BUGS-947 · R3-57 — CE QUE LES QUATRE COLONNES « erwartet /
  //  nicht erwartet » SONT VRAIMENT, ECRIT DANS LE REGISTRE.
  //
  //  Elles ne viennent PAS du code : elles viennent d'un motif de texte passé
  //  sur la PROSE de la fiche du document (`zeileVon`, src/__tests__/
  //  seiten-abdeckung.test.js) — « le mot cloche, Meldung ou Glocke apparait
  //  dans le corps de la fiche, donc une cloche est attendue ». C'est une
  //  ATTENTE lue dans un document, pas une mesure, et elle se lisait comme un
  //  verdict a cote des colonnes qui, elles, mesurent (`folgen`).
  //
  //  MESURE DU 16.10, et c'est elle qui justifie de l'ecrire : sur les 3 068
  //  paires fonction x suite, 328 portent « nicht erwartet » alors que le
  //  contrôle correspondant est PASSE au banc, et 19 portent « erwartet »
  //  alors que les portes de la fonction n'ont aucun objet de ce genre. Le
  //  document et le code se contredisent une fois sur dix.
  //
  //  LA COLONNE N'EST PAS SUPPRIMEE : une attente ecrite par la maison vaut
  //  d'etre comparee a ce que le code fait, et c'est ce que `folgen` permet.
  //  Elle est NOMMEE pour ce qu'elle est, et le desaccord est compte.
  // ============================================================
  erwartungen: "Rückweg, Monatssperre, Meldung et Verlauf en « erwartet / nicht erwartet » : une ATTENTE lue par motif de texte dans la prose de la fiche du document du 05.09, jamais une mesure du code. Ce que le code fait se lit dans `folgen`. Le désaccord entre les deux est compté dans `summe.erwartungWidersprochen` et `summe.erwartungOhneObjekt`.",
  staende: STAENDE,
  folgeStaende: FOLGE_STAENDE,
  fenster: { von: FENSTER.von, bis: FENSTER.bis },
});

// ------------------------------------------------------------
//  LA LIGNE DE COMMANDE — montrer, jamais écrire.
// ------------------------------------------------------------
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const dir = process.argv[2] || LAUF4_DIR;
  const gate = JSON.parse(readFileSync(join(RACINE, "src", "diagnose", "gate-sweep.json"), "utf8"));
  const abd = JSON.parse(readFileSync(join(RACINE, "src", "diagnose", "seiten-abdeckung.json"), "utf8"));
  const b = beweiseLaden({ dir });
  const g = spaltenFuerTore(gate.tore.map((t) => ({ ...t, kontrollen: Object.fromEntries(Object.entries(t.kontrollen).map(([k, c]) => {
    const { banc, ecran, ...code } = c; return [k, code];
  })) })), b);
  const f = spaltenFuerFunktionen(abd.zeilen.map(({ banc, ecran, tore, folgen, ...z }) => z), g.tore, b);
  console.log(`LAUF 4 · register-spalten · dossier ${dir}`);
  for (const s of SEITEN) {
    console.log(`  ${s} : ${b[s].dateien.length} fichier(s), ${b[s].alle.length} ligne(s), ${b[s].letzte.length} geste(s), ${b[s].unlesbar.length} illisible(s)`);
    console.log(`    contrôles : ${g.summe[s].pass} PASS, ${g.summe[s].fail} FAIL, ${g.summe[s].blockiert} BLOCKED, ${g.summe[s].nichtGespielt} nicht gespielt`);
    const ar = g.summeAusserRegister[s];
    console.log(`    hors registre : ${ar.zeilen} ligne(s) sur ${ar.namen.length} nom(s), dont ${ar.mitVerdikt} réponse(s) de l'app perdue(s), ${ar.blockiert} bloquée(s), ${ar.keinName} valeur(s) qui n'est pas un nom`);
    for (const n of ar.namen.filter((x) => x.mitVerdikt > 0)) console.log(`      perdu : ${n.name} (${n.mitVerdikt})`);
    console.log(`    fonctions : ${f.summe[s].pass} PASS, ${f.summe[s].fail} FAIL, ${f.summe[s].nichtGespielt} nicht gespielt`);
    for (const v of [...g.verwaist[s], ...f.verwaist[s]].slice(0, 20)) console.log(`    verwaist : ${v}`);
    for (const v of g.ohneTor[s].slice(0, 10)) console.log(`    sans porte : ${v}`);
  }
  for (const s of SEITEN) for (const u of b[s].unlesbar.slice(0, 10)) console.log(`    illisible : ${u.datei}:${u.zeile} ${u.fehler}`);
  const fautes = SEITEN.reduce((n, s) => n + g.verwaist[s].length + f.verwaist[s].length + g.ohneTor[s].length + b[s].unlesbar.length, 0);
  process.exit(fautes ? 1 : 0);
}
