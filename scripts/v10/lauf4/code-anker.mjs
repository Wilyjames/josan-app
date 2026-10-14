// ============================================================
//  LAUF 4 · LES ANCRES QUE L'APP PORTE VRAIMENT (12.10.2026, K7).
//
//  POURQUOI CE MODULE EXISTE. Un geste nomme l'ancre de son action, et le
//  joueur de l'écran clique CETTE ancre. Il y a dans la maison DEUX
//  vocabulaires d'ancres qui ne se recouvrent pas :
//    · celui du CODE : les attributs littéraux `data-anker=` et
//      `data-testid=` des composants, les seuls que Chrome trouvera ;
//    · celui des FICHES : la colonne `anker` de src/diagnose/
//      seiten-abdeckung.json, un nom de registre (« kraftstoff-erinnern »)
//      qui n'est pas toujours celui du bouton (« kraftstoff.beleg-erinnern »).
//  Relevé du 12.10 (coordination) : 132 ancres distinctes, citées par 241
//  gestes du Drehbuch, viennent du vocabulaire des fiches et n'existent dans
//  aucun composant. Un geste qui les cite passe le juge et échoue devant
//  Chrome : c'est un vert qui ne veut rien dire.
//
//  CE MODULE REND DONC LE RELEVÉ DU CODE, et rien d'autre : l'ensemble des
//  ancres littérales de `src` (hors `__tests__`, où une ancre est une
//  question posée au DOM et non un élément rendu), chacune avec le
//  fichier:ligne de sa première occurrence, pour qu'un geste puisse CITER
//  d'où vient son ancre. La passerelle entre les deux vocabulaires est le
//  registre signé docs/AUTOPILOT/VT2609/ANKER-RESOLUTION-LAUF3.json (29
//  noms tranchés par le LAUF 3) : on ne la devine pas, on la lit.
//
//  Ce qui n'est ni dans le code ni au registre n'est pas une ancre : c'est une
//  PROPOSITION, et un geste l'écrit sous `rezept.ankerVorschlag`, jamais sous
//  `rezept.anker`.
// ============================================================
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "./geste-schema.mjs";

const RE = /data-(?:anker|testid)="([^"]+)"/g;
// 13.10.2026 — TROIS FAÇONS DE POSER UNE ANCRE, ET LE RELEVÉ N'EN VOYAIT QU'UNE.
//  Ce module ne lisait que l'attribut littéral. Mesure du 13.10 : la maison
//  en rend DEUX AUTRES, et les deux sont de vraies ancres du DOM.
//    ② un littéral DANS l'expression : `data-anker={extra ? "tutorial.kapitel-hier"
//       : "tutorial.kapitel"}` (TutorialStart.jsx) ;
//    ③ l'attribut `anker="…"` passé en prop à un composant qui le rend :
//       `<Geste anker="nk.geste.schliessen" …>` et, douze lignes plus haut,
//       `data-anker={anker}` (src/modules/audit/components/NkRegister.jsx:115).
//  Une ancre rendue par ③ n'est PAS absente de l'app : elle est absente de la
//  regex. Le relevé la déclarait « vocabulaire des fiches », et la doctrine du
//  haut de ce fichier l'aurait poussée sous `rezept.ankerVorschlag` : une VRAIE
//  ancre dégradée en proposition, et un geste jouable déclaré injouable.
//  Mesure du gain sur les 7 281 gestes : 18 noms et 160 citations regagnés,
//  dont les douze gestes du registre NK (`nk.geste.*`), cités par trois lots.
//  LA PREUVE EST EXIGÉE, et c'est ce qui rend ③ sûr : un `anker="…"` ne compte
//  que si LE MÊME FICHIER rend `data-anker={anker…}`. Mesuré : sur les 867 noms
//  du Drehbuch hors relevé littéral, 17 passent cette preuve et ZÉRO tombe dans
//  le cas sans preuve. On ne devine donc rien ; on lit le rendu.
// 14.10.2026 — CINQUIÈME FAÇON, ET C'EST LE JOUEUR QUI LA DICTE. Mesure de la
//  fenêtre « Ancres d'app », recomptée : le joueur et le juge cherchent sous
//  QUATRE écritures (`ecran/seite.mjs:5` et `:52` — les trois de `selektorVon`
//  plus `data-geste`, ajouté le 13.10 avec ce motif : « une ancre que l'APP POSE
//  elle-même et que l'exécuteur ignore fabrique des “sans ancre” FAUX »). Ce
//  relevé en lisait trois, ET PAS LES MÊMES : il voyait `data-anker={…}` mais
//  pas `data-testid={…}` (52 dans src/), et ignorait `data-geste` (9 + 1).
//  62 attributs sur 17 fichiers étaient jouables et invisibles. Un objet que le
//  joueur sait atteindre et que ce module déclare sans ancre fait poser une
//  SECONDE ancre à côté de celle qui marchait : c'est le sens dangereux, le même
//  que les trois sous-couvertures de leser-anker.mjs.
const RE_AUSDRUCK = /data-(?:anker|testid)=\{([^}]*)\}/g;
const RE_GESTE = /data-geste="([^"]+)"/g;
const RE_GESTE_AUSDRUCK = /data-geste=\{([^}]*)\}/g;
const RE_PROP = /\banker=\{?"([^"]+)"\}?/g;
const RE_RENDERT_PROP = /data-anker=\{\s*anker\b/;
// 14.10.2026 — SIXIÈME FAÇON : un prop que le composant RENDU transforme en
//  ancre. `<GeduldigesFeld ankerName="kasten-adresse" …>` et, dans le composant,
//  `"data-anker": ankerName || undefined` (GeduldigesFeld.jsx:114) : 34 usages,
//  tous jouables, tous invisibles ici — `\banker=` ne mord pas sur `ankerName=`,
//  où le caractère suivant est « N ».
//  LA RÈGLE EST CELLE DU PUSH 18, ÉTENDUE D'UN SEUL CRAN, et elle ne devine
//  rien : un prop ne compte que si LE COMPOSANT AUQUEL IL EST PASSÉ le rend. Au
//  push 18 la preuve était dans le même fichier ; ici elle est dans le fichier
//  du composant, retrouvé par le nom de la balise qui porte le prop. Ce que cela
//  n'admet toujours pas : les tables gelées (`REF_TABELLEN`, `D4_ANKER`…), qui
//  ne sont pas des props de composant — la frontière du push 18 tient.
const RE_RENDERT_IRGENDEIN_PROP = /(?:data-anker=\{\s*|"data-anker":\s*)([A-Za-z_$][\w$]*)/g;
const RE_PROP_ALLGEMEIN = /\b([A-Za-z_$][\w$]*)=\{?"([^"]+)"\}?/g;
const UEBERSPRINGEN = new Set(["node_modules", "__tests__", "__snapshots__"]);

let RELEVE = null;
let HERKUNFT = null;

/** Comment chaque ancre du relevé est posée : « attribut », « ausdruck » ou « prop ». */
export function ankerHerkunft() {
  if (!HERKUNFT) codeAnker();
  return HERKUNFT;
}

/** Map ancre -> « fichier:ligne » de sa première occurrence dans src. */
export function codeAnker(wurzel = join(RACINE, "src")) {
  if (RELEVE && wurzel === join(RACINE, "src")) return RELEVE;
  const treffer = new Map();
  const herkunft = new Map();
  // L'attribut littéral gagne sur l'expression, qui gagne sur le prop : le plus
  // sûr des trois nomme la provenance quand une ancre se pose de deux façons.
  // L'attribut littéral gagne, puis l'expression, puis le prop, puis `data-geste`
  // : un attribut se grep, un `data-geste` ne se trouve qu'en sachant que l'app
  // le pose. La façon la plus sûre nomme la provenance.
  const RANG = { attribut: 0, ausdruck: 1, prop: 2, geste: 3 };
  const setze = (name, ort, wie) => {
    if (treffer.has(name) && RANG[herkunft.get(name)] <= RANG[wie]) return;
    treffer.set(name, ort);
    herkunft.set(name, wie);
  };
  // ① QUI REND QUOI. Un premier passage relève, pour chaque nom de prop, les
  //    COMPOSANTS qui le transforment en `data-anker`. C'est la preuve que le
  //    second passage exigera avant d'accepter un prop.
  const rendertProp = new Map();            // nom de prop -> Set de noms de composant
  const sammle = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = join(d, e.name);
      if (e.isDirectory()) { if (!UEBERSPRINGEN.has(e.name)) sammle(p); continue; }
      if (!/\.(jsx?|tsx?)$/.test(e.name)) continue;
      const text = readFileSync(p, "utf8");
      RE_RENDERT_IRGENDEIN_PROP.lastIndex = 0;
      let m;
      const namen = new Set([e.name.replace(/\.(jsx?|tsx?)$/, "")]);
      for (const d2 of text.matchAll(/^(?:export\s+)?(?:default\s+)?function\s+([A-Z][A-Za-z0-9_]*)/gm)) namen.add(d2[1]);
      while ((m = RE_RENDERT_IRGENDEIN_PROP.exec(text))) {
        const prop = m[1];
        if (prop === "anker") continue;                 // déjà couvert par la preuve locale du push 18
        if (!/^anker/i.test(prop)) continue;            // on ne lit que des props qui se NOMMENT ancre
        if (!rendertProp.has(prop)) rendertProp.set(prop, new Set());
        for (const n of namen) rendertProp.get(prop).add(n);
      }
    }
  };
  if (existsSync(wurzel)) sammle(wurzel);

  const gehe = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = join(d, e.name);
      if (e.isDirectory()) { if (!UEBERSPRINGEN.has(e.name)) gehe(p); continue; }
      if (!/\.(jsx?|tsx?)$/.test(e.name)) continue;
      const text = readFileSync(p, "utf8");
      const zeilen = text.split("\n");
      // ③ n'est lu que si CE fichier prouve le passage par prop.
      const rendertPropLokal = RE_RENDERT_PROP.test(text);
      // toujours des slashes, jamais le séparateur de l'OS qui régénère (`join`
      // hérite celui de la machine ; un train régénéré sous Windows écrivait des
      // antislash que le même banc, relu sous Linux, refusait de retrouver).
      const kurz = (p.startsWith(RACINE) ? p.slice(RACINE.length + 1) : p).split("\\").join("/");
      for (let i = 0; i < zeilen.length; i++) {
        const ort = `${kurz}:${i + 1}`;
        RE.lastIndex = 0;
        let m;
        while ((m = RE.exec(zeilen[i]))) setze(m[1], ort, "attribut");
        RE_AUSDRUCK.lastIndex = 0;
        let a;
        while ((a = RE_AUSDRUCK.exec(zeilen[i])))
          for (const lit of a[1].matchAll(/"([^"]+)"/g)) setze(lit[1], ort, "ausdruck");
        RE_GESTE.lastIndex = 0;
        let g;
        while ((g = RE_GESTE.exec(zeilen[i]))) setze(g[1], ort, "geste");
        RE_GESTE_AUSDRUCK.lastIndex = 0;
        let ga;
        while ((ga = RE_GESTE_AUSDRUCK.exec(zeilen[i])))
          for (const lit of ga[1].matchAll(/"([^"]+)"/g)) setze(lit[1], ort, "geste");
        // ② un prop nommé « anker… » que le composant de CETTE balise rend.
        if (rendertProp.size) {
          RE_PROP_ALLGEMEIN.lastIndex = 0;
          let g2;
          while ((g2 = RE_PROP_ALLGEMEIN.exec(zeilen[i]))) {
            const komponenten = rendertProp.get(g2[1]);
            if (!komponenten) continue;
            // la balise qui porte le prop : le `<Majuscule` le plus proche en
            // amont, dans cette ligne ou les trois précédentes (une balise JSX
            // tient rarement sur plus).
            const vorher = zeilen.slice(Math.max(0, i - 3), i + 1).join("\n").slice(0, -(zeilen[i].length - g2.index));
            const tags = [...vorher.matchAll(/<([A-Z][A-Za-z0-9_]*)/g)];
            const tag = tags.length ? tags[tags.length - 1][1] : null;
            if (tag && komponenten.has(tag)) setze(g2[2], ort, "prop");
          }
        }
        if (!rendertPropLokal) continue;
        RE_PROP.lastIndex = 0;
        let q;
        while ((q = RE_PROP.exec(zeilen[i]))) setze(q[1], ort, "prop");
      }
    }
  };
  if (existsSync(wurzel)) gehe(wurzel);
  if (wurzel === join(RACINE, "src")) { RELEVE = treffer; HERKUNFT = herkunft; }
  return treffer;
}

// 14.10.2026 — QUATRIÈME FAÇON, ET C'EST LE REGISTRE SIGNÉ QUI LA NOMME.
//  `ankerPruefen` filtrait les cibles du registre du LAUF 3 sur le relevé du
//  code. Le relevé ne porte que des valeurs de `data-anker`/`data-testid` ; le
//  LAUF 3 a pourtant signé une cible d'une AUTRE forme — `"lohn-monat":
//  ["classe .lm-det"]` — que ce filtre jetait, pour rendre ensuite « ni tranché
//  par ANKER-RESOLUTION-LAUF3.json » d'un nom que le registre TRANCHE. Une
//  décision signée annulée en silence par l'instrument qui la cite.
//  La garde que le filtre portait reste entière : une cible disparue du code
//  doit tomber. On ne la retire donc pas, on la joue DANS LA NOTATION DE LA
//  CIBLE, qui dit elle-même où regarder : `classe .X` se lit sur les
//  `className` de `src`, `attribut [data-x]` sur les attributs. Ce qui ne se
//  vérifie pas retombe en proposition, comme avant. Rien n'est deviné : seul un
//  nom DÉJÀ TRANCHÉ PAR UNE SIGNATURE passe par ici, et il passe seulement si
//  l'endroit qu'il nomme existe encore.
const RE_KLASSE_ZIEL = /^(?:classe|klasse)\s+\.([A-Za-z][\w-]*)$/;
const RE_ATTRIBUT_ZIEL = /^attribut\s+\[(data-[a-z0-9-]+)\]$/;
const maskieren = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Le premier `fichier:ligne` de `src` dont la ligne satisfait `pruefer`. */
function imQuelltext(pruefer, wurzel = join(RACINE, "src")) {
  let treffer = null;
  const gehe = (d) => {
    if (treffer) return;
    for (const e of readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (treffer) return;
      const p = join(d, e.name);
      if (e.isDirectory()) { if (!UEBERSPRINGEN.has(e.name)) gehe(p); continue; }
      if (!/\.(jsx?|tsx?)$/.test(e.name)) continue;
      const zeilen = readFileSync(p, "utf8").split("\n");
      const kurz = (p.startsWith(RACINE) ? p.slice(RACINE.length + 1) : p).split("\\").join("/");
      for (let i = 0; i < zeilen.length; i++) if (pruefer(zeilen[i])) { treffer = `${kurz}:${i + 1}`; return; }
    }
  };
  if (existsSync(wurzel)) gehe(wurzel);
  return treffer;
}

/**
 * Une cible signée qui n'est pas une valeur de `data-anker`, vérifiée dans la
 * notation qu'elle porte. Rend `{ ort, wie }` ou `null` si l'endroit a disparu.
 */
export function sonderZiel(ziel, wurzel = join(RACINE, "src")) {
  const z = String(ziel == null ? "" : ziel).trim();
  const k = RE_KLASSE_ZIEL.exec(z);
  if (k) {
    const re = new RegExp(`className=(?:"|'|\\{\\s*"|\\{\`)[^"'\`]*\\b${maskieren(k[1])}\\b`);
    const ort = imQuelltext((l) => re.test(l), wurzel);
    return ort ? { ort, wie: "klasse" } : null;
  }
  const a = RE_ATTRIBUT_ZIEL.exec(z);
  if (a) {
    const re = new RegExp(`\\b${maskieren(a[1])}=`);
    const ort = imQuelltext((l) => re.test(l), wurzel);
    return ort ? { ort, wie: "eigenes-attribut" } : null;
  }
  return null;
}

let REGISTER = null;
/** Le registre signé du LAUF 3 : nom de fiche -> ancres du code. */
export function ankerRegister(datei = join(RACINE, "docs", "AUTOPILOT", "VT2609", "ANKER-RESOLUTION-LAUF3.json")) {
  if (REGISTER) return REGISTER;
  try { REGISTER = existsSync(datei) ? (JSON.parse(readFileSync(datei, "utf8")).resolues || {}) : {}; }
  catch { REGISTER = {}; }
  return REGISTER;
}

/**
 * Ce qu'un nom d'ancre VAUT. Rend
 *   { anker: ["…"], quelle: "fichier:ligne" }   l'app porte cette ancre
 *   { anker: ["…"], quelle, aus: "<nom de fiche>" }  le registre l'a tranché
 *   { vorschlag: ["…"], grund }                 personne ne la porte
 */
export function ankerPruefen(name, { code = null, register = null } = {}) {
  const n = typeof name === "string" ? name.trim() : "";
  if (!n) return { vorschlag: [], grund: "aucun nom d'ancre" };
  const C = code || codeAnker();
  if (C.has(n)) {
    // La façon de poser l'ancre se DIT, parce qu'elle décide ce qu'un lecteur
    // doit chercher : un attribut littéral se grep, une ancre passée en prop ne
    // se trouve qu'au rendu.
    const wie = (code ? null : ankerHerkunft().get(n)) || null;
    return { anker: [n], quelle: C.get(n), ...(wie && wie !== "attribut" ? { wie } : {}) };
  }
  const R = register || ankerRegister();
  const ziele = R[n] || [];
  const gelenkt = ziele.filter((x) => C.has(x));
  if (gelenkt.length) return { anker: gelenkt, quelle: C.get(gelenkt[0]), aus: n };
  // Une cible signée d'une autre forme (`classe .X`, `attribut [data-x]`), lue
  // à l'endroit que sa notation nomme. Elle ne passe que si cet endroit existe.
  for (const z of ziele) {
    const s = sonderZiel(z);
    if (s) return { anker: [z], quelle: s.ort, aus: n, wie: s.wie };
  }
  // CE QU'IL NE SAIT PAS, IL NE LE DÉCLARE PAS. L'ancien motif concluait « c'est
  // le vocabulaire des fiches » : une conclusion que le relevé ne porte pas.
  // Mesure du 13.10 : une QUATRIÈME façon de poser une ancre existe, une table
  // gelée dans un AUTRE fichier que le rendu (`BEFEHLE`, src/modules/todo/
  // aufgabe.js:391-396, rendue par `data-anker={b.anker}` dans src/modules/todo/
  // components/AufgabePanel.jsx:255) : `aufgabe-panel-pruefen` est une vraie
  // ancre que ce relevé ne voit pas. Elle n'est pas lue ici À DESSEIN : suivre
  // les imports admettrait du même coup `REF_TABELLEN` (le même fichier,
  // :102-120), dont les `anker` nomment les FICHES et non le DOM — onze faux
  // positifs pour une vraie ancre. La preuve locale est donc la frontière, et
  // le motif dit l'ignorance au lieu de la combler.
  return {
    vorschlag: [n],
    // LE MOTIF NE PORTE PLUS LA TAILLE DU RELEVÉ, et c'est une réparation à
    //  part. Ce texte est RECOPIÉ dans les fichiers posés du lot `kontrolle`
    //  (kontrollen.mjs:343 écrit `grund` tel quel) — 445 fois dans le seul
    //  fichier du 26.11. Tant qu'il portait `${C.size}`, le lot entier se
    //  périmait dès que l'app gagnait ou perdait UNE ancre, sans qu'aucun geste
    //  ni aucune règle n'ait bougé : la fraîcheur du lot était l'otage de chaque
    //  commit qui touche un attribut. La taille du relevé est une mesure de
    //  l'INSTRUMENT, pas un fait sur le nom refusé ; elle se lit en exécutant
    //  l'instrument, et elle n'a rien à faire dans l'artefact. Ce que le motif
    //  doit dire — les façons lues et l'ignorance assumée — y est entier.
    grund: `« ${n} » n'est dans aucun des relevés du code (attribut littéral data-anker/data-testid, littéral dans l'expression de ces deux attributs, prop anker rendu dans le même fichier, data-geste) ni tranché par docs/AUTOPILOT/VT2609/ANKER-RESOLUTION-LAUF3.json ; soit c'est le vocabulaire des fiches, soit l'ancre vient d'une table gelée dans un autre fichier que son rendu, ce que ce relevé ne lit pas`,
  };
}
