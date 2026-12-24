// ============================================================
//  LE CATALOGUE, LU HORS LIGNE, DEPUIS LA SEULE SOURCE QU UN BANC AIT SOUS LA
//  MAIN : LE DOSSIER « supabase/migrations ».
//
//  POURQUOI CE FICHIER EXISTE. Les deux bancs qui gardent le catalogue
//  (complétude des classes, cohérence des deux étages) tournent sous vitest,
//  c est à dire sans base. Ils ne peuvent donc pas interroger
//  « public.tabellen_klassen ». Ils lisent à la place le texte des migrations,
//  qui est la SOURCE de cette table : rien n entre dans le catalogue autrement
//  que par une migration, puisque la table n a aucune policy d écriture et
//  aucun grant d écriture pour les clients. Ce qui est écrit ici est donc ce
//  que la base portera dès que les migrations seront appliquées.
//
//  CE QUE CETTE LECTURE NE GARDE PAS, et il faut le savoir avant de lui faire
//  confiance :
//   ① elle lit le DÉPÔT, pas le serveur. Une table créée à la main dans le
//      tableau de bord, ou une ligne de classe posée à la main, lui sont
//      invisibles. Le jour où les deux divergent, c est la base qui a tort,
//      mais ce n est pas ce banc qui le dira : c est « betriebsdaten_zaehlen »,
//      dont le champ « ohne_klasse » mesure le schéma réel.
//   ② elle ne joue pas le SQL. Une table créée par du texte assemblé à
//      l exécution (« execute format('create table %I ...') », ce que fait le
//      découpage mensuel du journal d événements) ne peut pas être vue par une
//      lecture de texte, et c est voulu : ces tables sont des partitions, elles
//      n ont pas de classe à elles, leur parent porte la sienne.
//   ③ elle suppose que les migrations s appliquent dans l ordre de leur nom,
//      ce qui est la règle de la maison et celle de l outil.
//
//  IDEMPOTENCE DE LECTURE : le résultat est calculé une seule fois par
//  processus. Le fichier de configuration de vite a mesuré le 19.08 que les
//  bancs qui parcourent l arbre des sources coûtent plus cher à l import qu à
//  l exécution ; relire cent migrations deux fois par banc se paierait en
//  rouges tirés au sort sous contention.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process"; import { auswahlWerte } from "./_katalogAuswahlWerte.mjs";

export const MIGRATIONEN = path.resolve(process.cwd(), "supabase", "migrations");

// ------------------------------------------------------------
//  DÉCOUPER DU SQL EN INSTRUCTIONS, SANS SE FAIRE PIÉGER PAR LE TEXTE.
//  Une expression régulière qui coupe sur « ; » se trompe dès la première
//  ligne du catalogue : la justification de « mitarbeiter » contient un point
//  virgule à l intérieur de sa chaîne (« ... de chaque Abteilung ; Mitarbeiter,
//  fonctions etc. »). Mesuré : une première version de ce lecteur ne voyait
//  que 13 des 53 classes explicites, et les deux bancs passaient au vert sur
//  un catalogue amputé des trois quarts. D où ce petit automate, qui sait ce
//  qu est une chaîne, un corps « $$ » et un commentaire de ligne.
// ------------------------------------------------------------
export function anweisungen(src) {
  const out = [];
  let cur = "";
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === "'") {                       // une chaîne : '' à l intérieur ne la ferme pas
      let j = i + 1;
      while (j < src.length) {
        if (src[j] === "'") { if (src[j + 1] === "'") { j += 2; continue; } break; }
        j++;
      }
      cur += src.slice(i, j + 1); i = j + 1; continue;
    }
    if (c === "$" && src.startsWith("$$", i)) {   // un corps de fonction ou un bloc « do »
      const j = src.indexOf("$$", i + 2);
      const k = j < 0 ? src.length : j + 2;
      cur += src.slice(i, k); i = k; continue;
    }
    if (c === "-" && src[i + 1] === "-") {        // un commentaire de ligne : il ne porte pas de code
      const j = src.indexOf("\n", i);
      cur += " "; i = j < 0 ? src.length : j; continue;
    }
    if (c === ";") { out.push(cur); cur = ""; i++; continue; }
    cur += c; i++;
  }
  if (cur.trim()) out.push(cur);
  return out;
}

/** Les valeurs d un tuple SQL, chaînes déséchappées, « null » rendu en null. */
function werte(tuple) {
  const out = [];
  let cur = "", q = false, i = 0;
  while (i < tuple.length) {
    const c = tuple[i];
    if (q) {
      if (c === "'") { if (tuple[i + 1] === "'") { cur += "'"; i += 2; continue; } q = false; i++; continue; }
      cur += c; i++; continue;
    }
    if (c === "'") { q = true; i++; continue; }
    if (c === ",") { out.push(cur.trim()); cur = ""; i++; continue; }
    cur += c; i++;
  }
  out.push(cur.trim());
  return out.map((v) => (v === "null" ? null : v));
}

/** Les tuples d une clause « values », parenthèses et chaînes respectées. */
function tupel(body) {
  const out = [];
  let cur = "", depth = 0, q = false;
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (q) { cur += c; if (c === "'") { if (body[i + 1] === "'") { cur += "'"; i++; } else q = false; } continue; }
    if (c === "'") { q = true; cur += c; continue; }
    if (c === "(") { depth++; if (depth === 1) { cur = ""; continue; } }
    else if (c === ")") { depth--; if (depth === 0) { out.push(cur); cur = ""; continue; } }
    if (depth > 0) cur += c;
  }
  return out;
}

/**
 * La chaîne posée derrière « <champ> = », y compris quand elle est écrite en
 * plusieurs morceaux collés, ce que le SQL accepte et ce que fait la migration
 * qui a changé la classe des deux tables du 12.09. Sans cette lecture, ces deux
 * lignes arrivaient au banc SANS MOTIF, et le contrôle « une classe porte sa
 * justification » accusait deux décisions parfaitement motivées.
 */
function stringNach(norm, feld) {
  const m = new RegExp(`${feld}\\s*=\\s*`, "i").exec(norm);
  if (!m) return null;
  let i = m.index + m[0].length;
  let out = "";
  for (;;) {
    while (i < norm.length && /\s/.test(norm[i])) i++;
    if (norm[i] !== "'") break;
    i++;
    while (i < norm.length) {
      if (norm[i] === "'") { if (norm[i + 1] === "'") { out += "'"; i += 2; continue; } i++; break; }
      out += norm[i]; i++;
    }
  }
  return out || null;
}

let bild = null;

/**
 * L image des migrations : les tables qu elles créent, les classes qu elles
 * posent, le corps des fonctions qu elles définissent.
 *
 * REFUS PLUTÔT QUE SILENCE : toute écriture vers « tabellen_klassen » que ce
 * lecteur ne sait pas interpréter le fait LEVER. Une forme nouvelle qu il
 * ignorerait poliment rendrait les deux bancs verts sur un catalogue qu ils
 * n auraient pas lu, et c est précisément le faux vert que ces bancs existent
 * pour empêcher.
 */
export function migrationsBild() {
  if (bild) return bild;
  const dateien = fs.readdirSync(MIGRATIONEN).filter((f) => f.endsWith(".sql")).sort();

  const klassen = new Map();      // tabelle -> { klasse, begruendung, quelle_key, datei }
  const tabellen = new Map();     // tabelle -> { datei, partition }
  const funktionen = new Map();   // nom -> corps (minuscules)
  let photoDatei = null;          // la migration qui classe en masse, d après le schéma
  const quellen = [];

  for (const datei of dateien) {
    const src = fs.readFileSync(path.join(MIGRATIONEN, datei), "utf8");
    quellen.push(src);

    // ---- les tables créées. On lit le texte SANS ses commentaires : une
    // migration qui EXPLIQUE « create table ... » dans son en-tête ne crée
    // rien, et le compter ferait accuser le catalogue d un trou imaginaire.
    const code = src.split("\n").filter((l) => !/^\s*--/.test(l)).join("\n");
    const reTab = /create\s+table\s+(?:if\s+not\s+exists\s+)?(?:([a-z_]+)\s*\.\s*)?"?([a-z0-9_]+)"?([\s\S]{0,80}?)(?=\(|;|$)/gi;
    let m;
    while ((m = reTab.exec(code))) {
      if (/%I|%s/.test(m[0])) continue;                 // nom assemblé à l exécution : une partition
      if (m[1] && m[1] !== "public") continue;          // un autre schéma, par exemple « auth.users » de la base de départ
      const partition = /partition\s+of/i.test(m[3] || "");
      if (!tabellen.has(m[2])) tabellen.set(m[2], { datei, partition });
    }
    // Une table renommée EXISTE sous son nouveau nom, et elle doit une classe
    // comme les autres. Mesuré sur « whatsapp_rueckmeldungen_17_07 », mise de
    // côté le 12.09 parce que son dessin ne se réconciliait pas.
    const reRen = /alter\s+table\s+(?:if\s+exists\s+)?(?:public\s*\.\s*)?"?([a-z0-9_]+)"?\s+rename\s+to\s+"?([a-z0-9_]+)"?/gi;
    while ((m = reRen.exec(code))) {
      if (tabellen.has(m[1]) && !tabellen.has(m[2])) tabellen.set(m[2], { ...tabellen.get(m[1]), datei });
    }

    for (const a of anweisungen(src)) {
      const norm = a.replace(/\s+/g, " ").trim();

      const fn = /^create\s+(?:or\s+replace\s+)?function\s+(?:public\s*\.\s*)?([a-z0-9_]+)\s*\(/i.exec(norm);
      if (fn) funktionen.set(fn[1].toLowerCase(), a.toLowerCase());

      if (!/insert\s+into\s+public\.tabellen_klassen|update\s+public\.tabellen_klassen|delete\s+from\s+public\.tabellen_klassen/i.test(norm)) continue;

      // M3 train62 (01.12) : l'insert gardé par « to_regclass » (20261201001000, Netz-Motor) se lit comme l'insert nu ;
      //  seule cette forme exacte est déballée, tout autre bloc « do » vers le catalogue lève toujours (hier : levait).
      //  (anweisungen() ne connaît que « $$ » : un bloc « $kl$ » arrive coupé au premier « ; », l'insert en est la fin)
      //  C2-VITESSE-SERVEUR (23.12) : le même « if » plus loin dans le bloc (après un create table) arrive sans l'en-tête « do … begin »
      // Z5 (24.12, 20261224000500) : « delete … where k.tabelle in ('a', 'b') » gardé par le même « if » : ces tables quittent le catalogue
      const weg = /^(?:do \$[a-z_]+\$ begin )?if to_regclass\('public\.tabellen_klassen'\) is not null then delete from public\.tabellen_klassen k where k\.tabelle in \(((?:'[a-z0-9_]+'(?:, )?)+)\)$/i.exec(norm);
      if (weg) { for (const t of weg[1].match(/[a-z0-9_]+/gi)) klassen.delete(t); continue; }
      const gekapselt = /^(?:do \$[a-z_]+\$ begin )?if to_regclass\('public\.tabellen_klassen'\) is not null then (insert into public\.tabellen_klassen\b[\s\S]*)$/i.exec(norm);
      const ins = /^insert\s+into\s+public\.tabellen_klassen\s*\(([^)]*)\)\s*values\s*(.*)$/i.exec(gekapselt ? gekapselt[1] : norm) || auswahlWerte(norm);   // C24b : + la forme « select … from (values …) v(…) where to_regclass » de 20261217200600
      if (ins) {
        const cols = ins[1].split(",").map((s) => s.trim().toLowerCase());
        const corps = ins[2].replace(/on\s+conflict[\s\S]*$/i, "");
        for (const t of tupel(corps)) {
          const v = werte(t);
          const zeile = { datei, quelle_key: null };
          cols.forEach((c, k) => { zeile[c] = v[k] === undefined ? null : v[k]; });
          if (zeile.tabelle) klassen.set(zeile.tabelle, zeile);
        }
        continue;
      }
      // SRV2-SCHNELL (24.12) : une migration retire du catalogue des tables NOMMÉES (20261224000500, deux tables remplacées) ; seule cette forme est lue
      const weg = /^(?:do \$[a-z_]+\$ begin )?(?:if to_regclass\('public\.tabellen_klassen'\) is not null then )?delete from public\.tabellen_klassen(?: ([a-z]+))? where (?:\1\.)?tabelle in \(((?:'[a-z0-9_]+'(?:, )?)+)\)$/i.exec(norm);
      if (weg) { for (const t of weg[2].match(/[a-z0-9_]+/gi)) klassen.delete(t); continue; }
      // La photographie de masse : « tout le reste est de la saisie », prise
      // sur le schéma tel qu il était à cet instant. Elle ne nomme personne,
      // donc elle ne se lit pas ligne à ligne ; ce qu on retient d elle est sa
      // DATE, qui sépare les tables qu elle a couvertes de celles d après.
      if (/^insert\s+into\s+public\.tabellen_klassen\b/i.test(norm) && /\bselect\b/i.test(norm) && /pg_class/i.test(norm)) {
        photoDatei = datei;
        continue;
      }
      if (/update\s+public\.tabellen_klassen\b/i.test(norm)) {
        // La migration du catalogue recalcule aussi « ordnung », la profondeur
        // des clefs étrangères, et le fait dans une requête récursive qui
        // COMMENCE par « with ». Cette écriture ne touche pas à la classe :
        // elle n a rien à dire aux bancs, et l anchorer sur « update » aurait
        // fait lever le lecteur sur une ligne parfaitement légitime.
        if (!/\bset\b[\s\S]*?klasse\s*=/i.test(norm)) continue;
        const kl = /klasse\s*=\s*'([a-z]+)'/i.exec(norm);
        const wo = /where\s+tabelle\s*=\s*'([a-z0-9_]+)'/i.exec(norm);
        if (!kl || !wo) {
          throw new Error(`${datei} : une mise à jour de tabellen_klassen que le lecteur du banc ne sait pas interpréter. `
            + "Étends ce lecteur, ne le contourne pas : sans cela les deux bancs du catalogue verdissent sur un catalogue qu ils n ont pas lu.");
        }
        const alt = klassen.get(wo[1]) || { tabelle: wo[1], quelle_key: null };
        const neueBegruendung = stringNach(norm, "begruendung");
        klassen.set(wo[1], { ...alt, klasse: kl[1], datei, begruendung: neueBegruendung || alt.begruendung || null });
        continue;
      }
      throw new Error(`${datei} : une écriture vers tabellen_klassen de forme inconnue (« ${norm.slice(0, 90)} … »). `
        + "Étends le lecteur du banc, sinon cette ligne du catalogue ne sera gardée par personne.");
    }
  }

  bild = { dateien, klassen, tabellen, funktionen, photoDatei, texte: quellen.join("\n") };
  return bild;
}
