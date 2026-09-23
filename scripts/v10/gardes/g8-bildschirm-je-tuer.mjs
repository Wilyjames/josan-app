// ============================================================
//  V10 · G8 — « UN ÉCRAN PAR PORTE » (04.09.2026, ronde 6, garde-g8).
//
//  POURQUOI LA V10 N'AVAIT PAS VU CELA. Les gardes G1..G7 mesurent des
//  LISTES : des tests, des entrées de Wortlaut, des défauts, des fins
//  ouvertes. Toutes énumèrent une DETTE ÉCRITE et demandent qui la
//  reprend. Aucune ne regarde le code lui-même. Or l'audit du 04.09
//  (docs/AUTOPILOT/SZENARIEN-100-BILDSCHIRME.md) a mesuré exactement le
//  contraire : « le trou n'est pas dans les vues — il est dans les
//  portes ». Des fonctions écrites, testées, tracées, que personne ne
//  peut déclencher : 86 relevées, dont quatorze nommées une par une.
//  Une porte d'écriture sans bouton n'apparaît dans AUCUNE des sept
//  gardes : elle n'est ni un défaut (rien ne casse), ni une fin ouverte
//  (rien n'a été promis), ni une entrée de Wortlaut. Elle est un travail
//  MORT, et la maison le paie deux fois : une fois pour l'écrire, une
//  fois quand le métier découvre qu'il ne peut pas s'en servir
//  (`fuhrparkRepository.mitarbeiterEntfernt` : un homme parti garde sa
//  voiture ; `dokumentTypPflichtUmschalten` : la Verwaltung ne peut pas
//  rendre un document obligatoire).
//
//  CE QUE G8 MESURE. Chaque méthode d'ÉCRITURE exportée par un
//  repository de src/modules/*/repository.js, et chaque porte d'écriture
//  de src/lib (backup, roles, baustelleCascade, files), doit avoir au
//  moins UN APPELANT D'ÉCRAN : un composant .jsx, App.jsx, ou un hooks.js
//  qu'un composant importe. Sinon ROUGE, nommée.
//
//  CE QUE G8 NE MESURE PAS, ET LE DIT. Le rôle. « Un appelant d'écran
//  pour un rôle que SCHREIB_BEREICHE autorise » se lit à la main : le
//  scanner rend la colonne `rollenwache` (l'écran appelant cite-t-il
//  `darfSchreiben` / `darf(` / `SCHREIB_BEREICHE` ?) et classe JAUNE,
//  sans rougir, la porte dont AUCUN appelant ne consulte un droit. Le
//  jaune n'arrête pas la garde : il nomme la file d'attente des rondes
//  suivantes. Une garde qui rougit sur ce qu'elle ne sait pas prouver
//  ne serait pas crue.
//
//  LA TOLÉRANCE (docs/AUTOPILOT/V10/G8-BEKANNT.json). Une porte INTERNE
//  — cascade appelée par une autre porte, migration de boot, outil de la
//  V10, méthode privée — n'a pas à avoir de bouton. Elle se déclare, avec
//  son MOTIF ÉCRIT, et pour une cascade avec le fichier qui l'appelle :
//  le scanner VÉRIFIE que cet appelant existe et contient bien l'appel.
//  Une tolérance non vérifiable est REFUSÉE — la porte redevient rouge.
//  Et JAMAIS une décision terminale : un verbe qui ferme, retire, refuse
//  ou remet à zéro ne se tolère qu'en cascade vérifiée ou en méthode
//  privée, jamais au motif « outil » ou « migration ».
//
//  Usage : node scripts/v10/gardes/g8-bildschirm-je-tuer.mjs [--kurz]
//  Sortie : JSON sur stdout, exit 1 si ROUGE. Le scanner N'ÉCRIT RIEN :
//  il se lit, il ne se raconte pas (leçon K-1750 — un garde qui écrit
//  écrase).
// ============================================================
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
export const REPO_STANDARD = join(ICI, "..", "..", "..");

// ------------------------------------------------------------
//  Les portes de src/lib que la mission nomme. `roles.js` y figure et
//  n'écrit rien : c'est un résultat, pas un oubli — la garde le dit
//  (`libOhneSchreiber`) au lieu de le taire.
// ------------------------------------------------------------
export const LIB_TORE = ["backup.js", "roles.js", "baustelleCascade.js", "files.js"];

// Un nom de LECTURE : la maison le dit déjà par `nurLesen`, mais les
// repositories en objet nu (notifications, projekte, todo) n'ont pas
// cette déclaration. Une méthode non déclarée est présumée ÉCRIRE :
// devant le doute, la garde accuse — c'est le sens d'une garde.
const LESE_NAMEN = [
  /^(list|liste|listen|uebersicht|quellen|einstellungen|status)$/,
  /^(get|ist|hat|lies|hole|lade|such|finde|zaehle|berechne|pruefe|kann|darf)[A-Z_]/,
  // 17.09.2026 — le plan (src/data/repositories/planung.js) parle anglais :
  // `readWeek`, `listWeeks`. Ce sont des LECTURES, et la présomption
  // d'écriture les accusait de tout ce qu'une écriture doit.
  /^(read|list|find|count)[A-Z]/,
  /(List|Liste|Listen|Uebersicht|Von|Fuer|Status)$/,
];
// La marque d'une vraie écriture : elle retourne le verdict d'un nom de
// lecture quand le corps, lui, pose quelque chose sur le disque.
const SCHREIB_MARKEN = /\bsSet\s*\(|\bsRemove\s*\(|\bsDel\s*\(|\bsSeriell\s*\(|\.setItem\s*\(|\blogEreignis\s*\(|\bsaveFile\s*\(/;
// Les verbes qui FERMENT. Une porte qui les porte ne se tolère jamais au
// motif « outil » ou « migration » (règle de Wilfrid, 04.09 : rien de
// terminal ne se range dans un tiroir).
const ENDGUELTIG = /(loesch|entfern|reset|abschliess|schliess|sperr|freigab|freigeb|ablehn|storn|verwerf|bereinig|zuruecksetz|austritt)/i;

const ARTEN = new Set(["kaskade", "passe_plat", "migration", "werkzeug", "privat"]);
const BRAUCHT_RUFER = new Set(["kaskade", "passe_plat"]);

// ------------------------------------------------------------
//  Lecture du dépôt
// ------------------------------------------------------------
const lire = (p) => readFileSync(p, "utf8");

function sammleDateien(wurzel, endung, aus = []) {
  if (!existsSync(wurzel)) return aus;
  for (const e of readdirSync(wurzel)) {
    if (e === "node_modules" || e === "__tests__" || e.startsWith(".")) continue;
    const p = join(wurzel, e);
    if (statSync(p).isDirectory()) sammleDateien(p, endung, aus);
    else if (e.endsWith(endung)) aus.push(p);
  }
  return aus;
}

/** Les accolades comptées sans se laisser prendre par les chaînes ni les
 *  commentaires : une regex nue compte les `{` d'un template et décale
 *  tout l'objet. On neutralise avant de compter.
 *
 *  ET LE COMMENTAIRE DE BLOC SE TIENT SUR PLUSIEURS LIGNES. Premier
 *  essai du 04.09 : `nackt` ligne à ligne ne voyait pas les `/** … *\/`
 *  et la garde accusait deux portes qui n'existent pas — « permis »
 *  (abschluss/repository.js:90, un mot dans une phrase : « c'est permis,
 *  la vie ne s'arrête pas ») et « seulement » (kraftstoff:1538). Une
 *  garde qui invente des noms ne se relit pas deux fois. L'état du bloc
 *  se porte donc d'une ligne à l'autre. */
//  11.09.2026 — ORDRE DE WILFRID : le Gate Sweep des portes (cahier §16,
//  bloc BF) doit exister et se lire à l'écran. Son banc
//  (src/__tests__/gate-sweep.test.js) a besoin des DEUX outils de lecture
//  ci-dessous, déjà éprouvés ici depuis le 04.09 : `nacktAlle` (le code sans
//  ses chaînes ni ses commentaires, blocs multilignes compris) et
//  `methodenVonObjekt` (les méthodes de premier niveau d'un objet littéral,
//  avec leur corps). Ils passent de privés à exportés, et rien d'autre ne
//  change : recopier ce découpage dans un second fichier, c'est se préparer
//  deux vérités sur la même source.
export function nacktAlle(zeilen) {
  let imBlock = false;
  return zeilen.map((z) => {
    let l = z;
    if (imBlock) {
      const ende = l.indexOf("*/");
      if (ende < 0) return "";
      l = l.slice(ende + 2);
      imBlock = false;
    }
    l = l
      .replace(/\\./g, "")
      .replace(/"(?:[^"\\]|\\.)*"/g, '""')
      .replace(/'(?:[^'\\]|\\.)*'/g, "''")
      .replace(/`(?:[^`\\]|\\.)*`/g, "``")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\/\/.*$/, "");
    const auf = l.indexOf("/*");
    if (auf >= 0) { imBlock = true; l = l.slice(0, auf); }
    return l;
  });
}

/** Les méthodes de PREMIER niveau d'un objet littéral qui commence à la
 *  ligne `startIdx` (celle qui porte le `{` ouvrant), avec leur corps. */
export function methodenVonObjekt(zeilen, nz, startIdx) {
  const raus = [];
  let tiefe = 0;
  let begonnen = false;
  let laufend = null;
  for (let i = startIdx; i < zeilen.length; i++) {
    const n = nz[i];
    const auf = (n.match(/\{/g) || []).length;
    const zu = (n.match(/\}/g) || []).length;
    const vorher = tiefe;
    if (vorher === 1 && !laufend) {
      const m = n.match(/^\s*(?:async\s+)?\*?\s*([A-Za-z_$][\w$]*)\s*\(/)
        || n.match(/^\s*([A-Za-z_$][\w$]*)\s*:\s*(?:async\s*)?(?:function\s*)?\(/);
      if (m && !/^(if|for|while|switch|catch|return|await|const|let|var)$/.test(m[1])) {
        laufend = { name: m[1], zeile: i + 1, koerper: [] };
      }
    }
    if (laufend) laufend.koerper.push(zeilen[i]);
    tiefe += auf - zu;
    if (auf > 0) begonnen = true;
    if (laufend && tiefe <= 1) { raus.push(laufend); laufend = null; }
    if (begonnen && tiefe <= 0) break;
  }
  return raus.map((m) => ({ ...m, koerper: m.koerper.join("\n") }));
}

/** Les repositories d'un fichier : nom exporté, méthodes, `nurLesen`. */
export function repositoriesVon(text, datei) {
  const zeilen = text.split("\n");
  const nz = nacktAlle(zeilen);
  const raus = [];
  // (a) export const xRepository = seriellesRepository(KEY, _roh, { nurLesen: [...] })
  const reSer = /export\s+const\s+([A-Za-z_$][\w$]*)\s*=\s*seriellesRepository\(\s*[^,]+,\s*([A-Za-z_$][\w$]*)\s*(?:,\s*\{\s*nurLesen\s*:\s*\[([^\]]*)\])?/g;
  let m;
  while ((m = reSer.exec(text))) {
    const [, expName, rohName, nurLesenRoh] = m;
    const nurLesen = new Set(
      (nurLesenRoh || "").split(",").map((s) => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean),
    );
    const idx = nz.findIndex((l) => new RegExp(`^(?:const|let|var)\\s+${rohName}\\s*=\\s*\\{`).test(l));
    if (idx < 0) continue;
    raus.push({ datei, exportName: expName, nurLesen, methoden: methodenVonObjekt(zeilen, nz, idx) });
  }
  // (a bis) export const xRepository = mitWache(_roh, torWache("x"), { nurLesen: [...] })
  //     17.09.2026 — la MÊME forme que (a), pour un magasin qui n'a pas besoin
  //     d'être sérialisé mais qui doit, lui aussi, juger le droit devant la
  //     porte (lib/torwache.js). Sans cette lecture, cinq repositories
  //     disparaissaient du balayage le jour où ils recevaient leur garde.
  const reWache = /export\s+const\s+([A-Za-z_$][\w$]*)\s*=\s*mitWache\(\s*([A-Za-z_$][\w$]*)\s*,([\s\S]{0,400}?);/g;
  while ((m = reWache.exec(text))) {
    const [, expName, rohName, schwanz] = m;
    if (raus.some((r) => r.exportName === expName)) continue;
    const nl = /nurLesen\s*:\s*\[([^\]]*)\]/.exec(schwanz);
    const nurLesen = new Set((nl ? nl[1] : "").split(",")
      .map((s) => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean));
    const idx = nz.findIndex((l) => new RegExp(`^(?:const|let|var)\\s+${rohName}\\s*=\\s*\\{`).test(l));
    if (idx < 0) continue;
    raus.push({ datei, exportName: expName, nurLesen, methoden: methodenVonObjekt(zeilen, nz, idx) });
  }
  // (b) export const xRepository = { … } — objet nu, aucune déclaration
  //     `nurLesen` : c'est là que la présomption d'écriture travaille.
  const reNackt = /export\s+const\s+([A-Za-z_$][\w$]*Repository)\s*=\s*\{/g;
  while ((m = reNackt.exec(text))) {
    const expName = m[1];
    if (raus.some((r) => r.exportName === expName)) continue;
    const idx = text.slice(0, m.index).split("\n").length - 1;
    raus.push({ datei, exportName: expName, nurLesen: new Set(), methoden: methodenVonObjekt(zeilen, nz, idx) });
  }
  return raus;
}

/** Les fonctions exportées d'une porte de src/lib, avec leur corps. */
export function libFunktionenVon(text) {
  const zeilen = text.split("\n");
  const nz = nacktAlle(zeilen);
  const raus = [];
  for (let i = 0; i < zeilen.length; i++) {
    const m = nz[i].match(/^export\s+(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/);
    if (!m) continue;
    let tiefe = 0;
    let begonnen = false;
    const koerper = [];
    for (let j = i; j < zeilen.length; j++) {
      const n = nz[j];
      koerper.push(zeilen[j]);
      tiefe += (n.match(/\{/g) || []).length - (n.match(/\}/g) || []).length;
      if ((n.match(/\{/g) || []).length) begonnen = true;
      if (begonnen && tiefe <= 0) break;
    }
    raus.push({ name: m[1], zeile: i + 1, koerper: koerper.join("\n") });
  }
  return raus;
}

/** LECTURE ou ÉCRITURE. Deux règles, dans cet ordre :
 *  ① la maison l'a déclarée `nurLesen` → lecture, sans discussion ;
 *  ② un nom de lecture est une lecture, SAUF si le corps pose quelque
 *     chose sur le disque (`statusSetzen` délègue, `einstellungenSpeichern`
 *     écrit) ; tout le reste ÉCRIT. */
export function schreibt({ name, koerper }, nurLesen, streng = false) {
  if (nurLesen && nurLesen.has(name)) return false;
  // ③ LES PORTES DE src/lib SE JUGENT STRICTEMENT. Un repository DECLARE
  // ses lectures (`nurLesen`) : ce qu'il ne declare pas, il l'ecrit, et la
  // presomption d'ecriture est juste. src/lib n'a aucune declaration de ce
  // genre et melange des helpers purs (`backupDateiname`, `backupGewicht`,
  // `erwarteteForm`) avec de vraies portes : la meme presomption y a
  // accuse six fonctions qui ne touchent rien (premier essai du 04.09).
  // Dehors, la preuve se demande : la marque d'ecriture, ou rien.
  if (streng) return SCHREIB_MARKEN.test(koerper || "");
  const liest = LESE_NAMEN.some((re) => re.test(name));
  if (liest && !SCHREIB_MARKEN.test(koerper || "")) return false;
  return true;
}

// ------------------------------------------------------------
//  Les écrans
// ------------------------------------------------------------
export function schirmDateien(repo) {
  const src = join(repo, "src");
  const texte = new Map();
  for (const f of sammleDateien(src, ".jsx")) texte.set(f, lire(f));
  // ------------------------------------------------------------
  //  UN ÉCRAN, ET CE QU'UN ÉCRAN IMPORTE. La mission dit « un composant
  //  .jsx, App.jsx, un hooks.js appelé par un composant ». Le dépôt a
  //  trois autres formes du MÊME chemin, et les traiter autrement
  //  accuserait le bon code :
  //   · `src/modules/<mod>/befehle.js` — `rueckRepository.erfassen` vit
  //     là (bestaetigung/befehle.js:197), sous le bouton du Board ;
  //   · `src/lib/befehle.metier.js` — la commande `nachtragEinreichen`,
  //     que l'audit déclare lui-même « PAS ORPHELINE » ;
  //   · `src/modules/<mod>/saat.js` — `distanzRepository.entfernenWo`,
  //     sous le bouton de SaatPanel.
  //  Règle retenue, mécanique : est appelant d'écran tout .js que le .jsx
  //  IMPORTE (deux niveaux, pour traverser l'index d'un module), SAUF un
  //  `repository.js` — sinon chaque porte s'appellerait elle-même et la
  //  garde ne mesurerait plus rien.
  // ------------------------------------------------------------
  const aufloesen = (vonDatei, spez) => {
    if (!spez.startsWith(".")) return null;
    const roh = join(dirname(vonDatei), spez);
    for (const k of [roh, `${roh}.js`, join(roh, "index.js")]) {
      if (existsSync(k) && statSync(k).isFile() && k.endsWith(".js")) return k;
    }
    return null;
  };
  let welle = [...texte.keys()];
  for (let runde = 0; runde < 2; runde++) {
    const naechste = [];
    for (const f of welle) {
      const t = texte.get(f) || "";
      for (const m of t.matchAll(/from\s+"([^"]+)"/g)) {
        const ziel = aufloesen(f, m[1]);
        if (!ziel || texte.has(ziel) || ziel.endsWith(`${sep}repository.js`)) continue;
        texte.set(ziel, lire(ziel));
        naechste.push(ziel);
      }
    }
    welle = naechste;
  }
  return texte;
}

/** Le fichier est-il RELIÉ au module de la porte ? Sans cette question,
 *  un `.entfernen(` quelconque d'un autre écran verdirait une porte
 *  morte : c'est exactement le piège que l'audit a relevé. */
function verbunden(datei, text, modul) {
  if (!modul) return true;
  if (datei.includes(join("modules", modul) + sep)) return true;
  return new RegExp(`(?:modules/|\\.\\./)${modul}(?:/|")`).test(text)
    || new RegExp(`\\b${modul}Repository\\b`).test(text);
}

/** LE PIÈGE DE L'HOMONYME, mesuré par l'audit du 04.09 et par le premier
 *  essai de cette garde. Deux portes MORTES passaient au vert par un
 *  simple `nom(` dans un fichier voisin :
 *   · `dateienRepository.wiederherstellen` — `DatencenterView.jsx:217`
 *     appelle un homonyme LOCAL (`:67`) qui écrit dans un AUTRE magasin ;
 *   · `fuhrparkRepository.mitarbeiterEntfernt` — `App.jsx:9866` n'appelle
 *     que `verwaltungRepository.mitarbeiterEntfernt`, jamais celle du
 *     Fuhrpark : un homme parti garde sa voiture.
 *  Un appel NU ne compte donc que s'il ne s'explique pas autrement : ni
 *  par une définition locale du même nom, ni par un autre repository qui
 *  le porte déjà avec son point. Sinon la preuve appartient à l'autre. */
function freierRuf(text, name, exportName) {
  if (new RegExp(`(?:const|let|var|function)\\s+${name}\\b`).test(text)) return false;
  const alle = (text.match(new RegExp(`\\b${name}\\s*\\(`, "g")) || []).length;
  const fremd = (text.match(new RegExp(`\\b(\\w+)Repository\\.${name}\\s*\\(`, "g")) || [])
    .filter((s) => !exportName || !s.startsWith(`${exportName}.`)).length;
  return alle - fremd > 0;
}

const ROLLEN_MARKE = /darfSchreiben\s*\(|SCHREIB_BEREICHE|rechteDienst\.darf\s*\(|schreibRollen\s*\(|darfFuhrparkSchreiben\s*\(/;

/** Cherche l'appelant d'écran d'UNE porte. Trois profondeurs, de la plus
 *  sûre à la plus large :
 *   ① `xRepository.methode(` — l'appel nommé, aucune ambiguïté ;
 *   ② l'alias d'import (`import { xRepository as vw }` → `vw.methode(`) ;
 *   ③ `methode(` dans un fichier RELIÉ au module (le cas du hook
 *      déstructuré : `const { anlegen } = useProjekte()`). */
export function appelantVon(schirme, { exportName, name, modul }) {
  const treffer = [];
  for (const [datei, text] of schirme) {
    let art = null;
    if (exportName && new RegExp(`\\b${exportName}\\.${name}\\s*\\(`).test(text)) art = "direkt";
    if (!art && exportName) {
      const alias = text.match(new RegExp(`\\b${exportName}\\s+as\\s+([A-Za-z_$][\\w$]*)`));
      if (alias && new RegExp(`\\b${alias[1]}\\.${name}\\s*\\(`).test(text)) art = "alias";
    }
    if (!art && verbunden(datei, text, modul) && freierRuf(text, name, exportName)) art = "verbunden";
    if (!art) continue;
    const zeile = text.split("\n").findIndex((l) => new RegExp(`\\b${name}\\s*\\(`).test(l)) + 1;
    treffer.push({ datei, zeile, art, rollenwache: ROLLEN_MARKE.test(text) });
  }
  return treffer;
}

// ------------------------------------------------------------
//  La tolérance
// ------------------------------------------------------------
/** Le texte contient-il un APPEL de `name` (et non sa définition) ? */
export function ruftAuf(text, name) {
  return new RegExp(`\\.${name}\\s*\\(`).test(text)
    || new RegExp(`(?:await|return|=|\\(|,|&&|\\|\\|)\\s+${name}\\s*\\(`).test(text);
}

export function bekanntLaden(repo) {
  const p = join(repo, "docs", "AUTOPILOT", "V10", "G8-BEKANNT.json");
  if (!existsSync(p)) return { eintraege: [], pfad: p };
  const j = JSON.parse(lire(p));
  return { eintraege: Array.isArray(j) ? j : (j.eintraege || []), pfad: p };
}

/** Une tolérance ne vaut que si elle se VÉRIFIE. Elle est refusée quand :
 *  son motif manque, son art est inconnu, la cascade ne nomme pas son
 *  appelant, cet appelant n'existe pas ou ne contient pas l'appel, ou
 *  quand un verbe TERMINAL se range dans « outil » / « migration ». */
export function bekanntPruefen(repo, eintrag, portenSchluessel) {
  const f = [];
  const s = eintrag && eintrag.porte;
  if (!s) return { ok: false, fehler: ["une entrée sans `porte`"] };
  if (!eintrag.grund || !String(eintrag.grund).trim()) f.push(`${s} : aucun motif écrit`);
  if (!ARTEN.has(eintrag.art)) f.push(`${s} : art inconnu « ${eintrag.art} »`);
  if (!portenSchluessel.has(s)) f.push(`${s} : tolérance périmée — cette porte n'écrit plus (ou a changé de nom)`);
  const methode = s.split(".").pop();
  if (ENDGUELTIG.test(methode) && !["kaskade", "privat"].includes(eintrag.art))
    f.push(`${s} : décision TERMINALE — ne se tolère qu'en cascade vérifiée ou en méthode privée, jamais « ${eintrag.art} »`);
  if (eintrag.art === "privat" && !methode.startsWith("_"))
    f.push(`${s} : « privat » réservé au préfixe _`);
  if (BRAUCHT_RUFER.has(eintrag.art)) {
    const rufer = eintrag.gerufen_von;
    if (!rufer || !rufer.length) f.push(`${s} : une cascade doit nommer le fichier qui l'appelle`);
    else {
      for (const r of [].concat(rufer)) {
        const p = join(repo, r.split(":")[0]);
        if (!existsSync(p)) { f.push(`${s} : l'appelant déclaré « ${r} » n'existe pas`); continue; }
        // UN APPEL, PAS UNE DÉFINITION. `async mitarbeiterEntfernt(` dans
        // verwaltung/repository.js est SA porte à elle : la citer comme
        // preuve qu'elle appelle celle des Anträge serait un faux témoin.
        // On exige la forme d'un appel — pointée (`x.methode(`) ou en
        // position d'expression (`await methode(`, `= methode(`).
        if (!ruftAuf(lire(p), methode))
          f.push(`${s} : « ${r} » n'appelle pas ${methode}() (une définition n'est pas un appel)`);
      }
    }
  }
  return { ok: f.length === 0, fehler: f };
}

// ------------------------------------------------------------
//  LA GARDE
// ------------------------------------------------------------
export function pruefeG8(repo = REPO_STANDARD) {
  const moduleDir = join(repo, "src", "modules");
  const module = existsSync(moduleDir)
    ? readdirSync(moduleDir).filter((d) => statSync(join(moduleDir, d)).isDirectory()).sort()
    : [];
  const porten = [];

  for (const mod of module) {
    const p = join(moduleDir, mod, "repository.js");
    if (!existsSync(p)) continue;
    const text = lire(p);
    for (const r of repositoriesVon(text, p)) {
      for (const me of r.methoden) {
        if (!schreibt(me, r.nurLesen)) continue;
        porten.push({
          schluessel: `${mod}/${r.exportName}.${me.name}`,
          modul: mod,
          exportName: r.exportName,
          name: me.name,
          wo: `${relative(repo, p).split(sep).join("/")}:${me.zeile}`,
          privat: me.name.startsWith("_"),
          terminal: ENDGUELTIG.test(me.name),
        });
      }
    }
  }

  const libOhneSchreiber = [];
  for (const datei of LIB_TORE) {
    const p = join(repo, "src", "lib", datei);
    if (!existsSync(p)) continue;
    const text = lire(p);
    const fns = libFunktionenVon(text).filter((f) => schreibt(f, null, true));
    if (!fns.length) libOhneSchreiber.push(`lib/${datei}`);
    for (const f of fns) {
      porten.push({
        schluessel: `lib/${datei}.${f.name}`,
        modul: null,
        exportName: null,
        name: f.name,
        wo: `src/lib/${datei}:${f.zeile}`,
        privat: f.name.startsWith("_"),
        terminal: ENDGUELTIG.test(f.name),
        libDatei: datei,
      });
    }
  }

  const schirme = schirmDateien(repo);
  // Une porte de lib se cherche dans les écrans qui IMPORTENT cette lib.
  const libSchirme = new Map();
  for (const datei of LIB_TORE) {
    const basis = datei.replace(/\.js$/, "");
    const m = new Map();
    for (const [f, t] of schirme) if (new RegExp(`lib/${basis}(?:\\.js)?"`).test(t)) m.set(f, t);
    libSchirme.set(datei, m);
  }

  const schluessel = new Set(porten.map((p) => p.schluessel));
  const { eintraege, pfad } = bekanntLaden(repo);
  const bekanntFehler = [];
  const toleriert = new Map();
  for (const e of eintraege) {
    const v = bekanntPruefen(repo, e, schluessel);
    if (v.ok) toleriert.set(e.porte, e);
    else bekanntFehler.push(...v.fehler);
  }

  const rot = [];
  const gelb = [];
  const gruen = [];
  for (const p of porten) {
    const quelle = p.libDatei ? libSchirme.get(p.libDatei) : schirme;
    const treffer = appelantVon(quelle, p);
    const eintrag = toleriert.get(p.schluessel);
    if (treffer.length) {
      const wache = treffer.some((t) => t.rollenwache);
      const zeile = { ...p, appelants: treffer.slice(0, 3).map((t) => `${relative(repo, t.datei).split(sep).join("/")}:${t.zeile} (${t.art})`), rollenwache: wache };
      if (wache) gruen.push(zeile); else gelb.push(zeile);
    } else if (eintrag) {
      gruen.push({ ...p, appelants: [], bekannt: eintrag.art, grund: eintrag.grund, rollenwache: null });
    } else {
      rot.push({ ...p, appelants: [] });
    }
  }

  return {
    garde: "G8 · un écran par porte",
    jour: new Date().toISOString().slice(0, 10),
    bekanntPfad: relative(repo, pfad).split(sep).join("/"),
    zahlen: {
      porten: porten.length,
      gruen: gruen.length,
      gelb: gelb.length,
      rot: rot.length,
      toleriert: toleriert.size,
    },
    libOhneSchreiber,
    bekanntFehler,
    rot,
    gelb,
    gruen: gruen.map((g) => g.schluessel),
    verdikt: rot.length || bekanntFehler.length ? "ROUGE" : "VERT",
  };
}

// ------------------------------------------------------------
//  Exécution directe : JSON sur stdout, exit 1 si ROUGE. Rien n'est écrit.
// ------------------------------------------------------------
const direkt = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (direkt) {
  const b = pruefeG8();
  if (process.argv.includes("--kurz")) {
    console.log(`G8 ${b.verdikt} — ${b.zahlen.rot} porte(s) d'écriture sans écran sur ${b.zahlen.porten}`
      + ` (jaune sans garde de rôle : ${b.zahlen.gelb} ; tolérées : ${b.zahlen.toleriert})`);
    for (const r of b.rot) console.log(`  ROUGE ${r.schluessel} — ${r.wo}`);
    for (const f of b.bekanntFehler) console.log(`  TOLÉRANCE REFUSÉE ${f}`);
  } else {
    console.log(JSON.stringify(b, null, 2));
  }
  process.exitCode = b.verdikt === "ROUGE" ? 1 : 0;
}
