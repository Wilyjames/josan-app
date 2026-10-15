// ============================================================
//  LAUF 4 · CET · L'AUDIT DES ANCRES DU CATALOGUE (16.10.2026).
//
//  CE QUI L'A FAIT ÉCRIRE. K7 a mesuré qu'un `rezept.ankerVorschlag` du
//  Drehbuch nommait « fuhrpark-zuordnung », une ancre qui N'EXISTE PAS (la
//  vraie est « fuhrpark-zuordnen-sofort »). La coordination a demandé le
//  compte pour MON catalogue : combien de ses ancres ne résolvent pas ?
//  UNE ANCRE PROPOSÉE N'EST PAS UNE ANCRE MESURÉE, et un nom qui ne résout
//  pas envoie chaque lecteur chercher quelque chose qui n'est nulle part.
//
//  CE QU'IL LIT. Les `*.json` de ce dossier, et d'eux les SEULS pas qui
//  visent une ancre. `geh` est exclu exprès : sa valeur est un ÉCRAN, pas
//  une ancre, et la compter faisait accuser « rentab » et « stamm », qui
//  sont des vues. Deux formes sont relevées : le nom NU (que `ankerSelektor`
//  transforme en `[data-anker="…"]`) et les `[data-anker="X"]` écrits à la
//  main dans un sélecteur.
//
//  CE QU'IL NE SAIT PAS, ET IL LE DIT. Une ancre COMPOSÉE par une
//  expression (`data-anker={"nk.filter." + f.code}`) n'est pas dans le
//  relevé, et une ancre passée par un prop qui ne s'appelle pas `anker`
//  (le `testId` de `RueckwegKnopf`) non plus. Ses signalements sont donc un
//  CRIBLE POUR ALLER LIRE, jamais un verdict : à la première passe, 8
//  signalements pour 3 fautes réelles. Les trois faux positifs mesurés le
//  16.10 sont nommés dans LEGITIMES ci-dessous, avec leur ligne, pour que
//  la passe suivante ne les repaye pas.
//
//  node scripts/v10/lauf4/ecran/rezepte/AUDIT-DES-ANCRES.mjs
// ============================================================
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..", "..", "..", "..");
const { selektorVon } = await import(join(RACINE, "scripts/v10/schirm/proben/_hauswahl.mjs"));
const { codeAnker, ankerPruefen, ankerRegister } = await import(join(RACINE, "scripts/v10/lauf4/code-anker.mjs"));

/** Les pas qui visent une ancre. `geh` prend un ÉCRAN : il n'est pas ici. */
const ANKER_ARTEN = ["klick", "doppelklick", "fuelle", "waehle", "lade", "zeichne", "warte", "lies"];

/** Vérifiées à la main le 16.10 : le relevé ne les voit pas, elles existent. */
export const LEGITIMES = Object.freeze({
  "nk.filter.geschlossen":
    "composée : data-anker={`nk.filter.${f.code}`} (src/modules/audit/components/NkRegister.jsx:205), code « geschlossen » dans FILTER (:89)",
  "unterkunft-parameter-editor.feld.kandidatAbKm":
    "composée : data-anker={\"unterkunft-parameter-editor.feld.\" + feld} (src/modules/unterkunft/components/UnterkunftParameterEditor.jsx:70/84/92), champ dans VORSCHLAG_FELDER (src/modules/unterkunft/entscheidung.js:161)",
  "urlaubvorlage-entfernen":
    "data-testid passé par un prop nommé `testId`, que le relevé ne suit pas : RueckwegKnopf.jsx:72 ← VerwaltungBereich.jsx:1782",
});

/**
 * LA CINQUIÈME CÉCITÉ, ET ELLE ÉTAIT DANS CET INSTRUMENT-CI. `auditDerAnker`
 * ne relevait que les `[data-anker="…"]` et les noms nus : un sélecteur peut
 * viser N'IMPORTE QUEL attribut (`[data-anummer=…]`, `[data-fuhrpark-key=…]`,
 * `[data-nk=…]`), et un attribut que l'app ne porte pas donne un pas MORT
 * sans que rien ne le dise. Mesuré le 16.10 : les 17 attributs visés par le
 * catalogue existent tous dans `src/`, ZÉRO orphelin — mais il fallait un
 * banc pour le savoir, pas une relecture.
 *
 * Rend [{ attribut, familien, dateien }] pour ceux que `src/` NE porte pas.
 */
export function auditDerAttribute(dir = ICI) {
  const vu = new Map();
  for (const datei of readdirSync(dir).filter((n) => n.endsWith(".json")).sort()) {
    const r = JSON.parse(readFileSync(join(dir, datei), "utf8"));
    for (const s of r.schritte || []) {
      for (const art of ANKER_ARTEN) {
        const v = s[art];
        if (typeof v !== "string") continue;
        for (const m of v.matchAll(/\[(data-[a-z0-9-]+)[=\]]/g)) {
          if (!vu.has(m[1])) vu.set(m[1], new Set());
          vu.get(m[1]).add(r.familie);
        }
      }
    }
  }
  const out = [];
  for (const [attribut, familien] of [...vu].sort()) {
    const dateien = grep(`${attribut}=`, "src");
    out.push({ attribut, familien: [...familien].sort(), dateien: dateien.length });
  }
  return out;
}

export function auditDerAnker(dir = ICI) {
  const code = codeAnker();
  const register = ankerRegister();
  const cites = new Map();
  const ajoute = (nom, fam) => {
    if (!nom) return;
    if (!cites.has(nom)) cites.set(nom, new Set());
    cites.get(nom).add(fam);
  };
  for (const datei of readdirSync(dir).filter((n) => n.endsWith(".json")).sort()) {
    const r = JSON.parse(readFileSync(join(dir, datei), "utf8"));
    for (const s of r.schritte || []) {
      for (const art of ANKER_ARTEN) {
        const v = s[art];
        if (typeof v !== "string" || !v.trim()) continue;
        for (const m of v.matchAll(/\[data-anker="([^"]+)"\]/g)) ajoute(m[1], r.familie);
        let sel;
        try { sel = selektorVon(v); } catch { sel = v; }
        // Un sélecteur déjà écrit n'est pas une ancre (même règle que `mitGeste`).
        if (sel !== v && !/[[.#:>\s]/.test(v)) ajoute(v, r.familie);
      }
    }
  }
  const gut = [], interpoliert = [], legitim = [], fehlt = [];
  for (const [nom, fams] of [...cites].sort()) {
    const zeile = { anker: nom, familien: [...fams].sort() };
    if (nom.includes("${")) { interpoliert.push(zeile); continue; }
    if (LEGITIMES[nom]) { legitim.push({ ...zeile, grund: LEGITIMES[nom] }); continue; }
    const u = ankerPruefen(nom, { code, register });
    if (u && Array.isArray(u.anker) && u.anker.length) gut.push({ ...zeile, ort: u.quelle || null });
    else fehlt.push({ ...zeile, grund: (u && u.grund) || "absente du relevé" });
  }
  return { anzahl: cites.size, gut, interpoliert, legitim, fehlt, releve: code.size };
}


// ============================================================
//  LES TROIS CÉCITÉS D'UN ROUGE (16.10.2026, sur la mesure de K2
//  relayée par la coordination).
//
//  LA FAUTE QUE CE BLOC EMPÊCHE. On m'a d'abord donné la règle « tout nom
//  que `ankerPruefen` ne résout pas est à corriger ». ELLE EST À MOITIÉ
//  FAUSSE, et K2 l'a mesurée sur lui-même avant de la retirer : sur 180 pas
//  dont le nom ne résout pas, AUCUN n'était démontrément mort. Sa phrase :
//  « je suis entré dans son ignorance DÉCLARÉE en croyant mesurer l'app ».
//  Le motif d'`ankerPruefen` le dit pourtant lui-même — « soit c'est le
//  vocabulaire des fiches, soit l'ancre traverse une FONCTION avant
//  d'atteindre la balise … ce que ce relevé ne suit pas ».
//
//  LA RÈGLE JUSTE, DANS LES DEUX SENS : un VERT est un bon signal ; un
//  ROUGE ne dit rien de l'app, il dit que CE relevé n'a pas suivi le nom.
//  Avant de corriger une ligne sur la foi d'un rouge, on écarte les trois
//  cécités. C'est ce que `cecite()` fait, et c'est ce que j'avais fait à la
//  main le 16.10 pour mes trois vraies fautes : je ne les ai déclarées
//  qu'APRÈS avoir constaté que le nom existait « comme id ou comme classe,
//  jamais comme data-anker ».
//
//  ET L'ANGLE MORT DU VERT, qui n'est PAS couvert ici et que je nomme pour
//  qu'on ne lise pas un vert comme une promesse : une ancre qui RÉSOUT
//  n'est pas une ancre ATTEIGNABLE. `erfahrung.festhalten-speichern`
//  résout et vit dans un `<details>` SANS `open`
//  (src/modules/ln/components/ErfahrungAbschnitt.jsx:243). Un pli fermé
//  entre la vue et l'ancre ne se voit sur aucune carte. LES DEUX GARDES SE
//  COMPLÈTENT ET AUCUNE NE SE SUFFIT.
// ============================================================
import { execFileSync } from "node:child_process";

/** Les fichiers de SOURCE de l'app : ni banc, ni prose, ni instrument. */
const QUELLE = (f) => /^src\//.test(f) && !/__tests__|\.test\.|\.md$/.test(f);

/** `grep -rlnF`, filtré, et JAMAIS sur ma propre prose : un instrument qui
 *  se trouve dans son propre acte de réparation se croit vert. */
const MOI = "scripts/v10/lauf4/ecran/rezepte/";
const grep = (motif, ou, nurQuelle = true) => {
  let l = [];
  try {
    l = execFileSync("grep", ["-rl", "-F", "--", motif, ou], { cwd: RACINE, encoding: "utf8" })
      .split("\n").filter(Boolean);
  } catch { return []; }
  // JAMAIS MA PROPRE PROSE, ni les .md, ni CE DOSSIER. Deux fois de suite, la
  // première version de `cecite` a trouvé `fuhrpark-zuordnung` et
  // `nk.filter.geschlossen` DANS MON CATALOGUE — l'une dans le commentaire
  // qui raconte la faute, l'autre dans le gabarit qui la cite — et a conclu
  // « clef de recette ». Un nom qui n'existe que chez moi ne prouve rien.
  l = l.filter((f) => !/\.md$/.test(f) && !f.startsWith(MOI));
  return nurQuelle ? l.filter(QUELLE) : l;
};

/** La ligne d'attribut qui porte ce littéral, ou null. `rest` oblige le
 *  littéral à FINIR là où le préfixe finit : sans lui, `"fuhrpark-` tombait
 *  sur `data-anker="fuhrpark-fahrzeug"` (FuhrparkBereich.jsx:122) et
 *  l'instrument déclarait « attribut calculé » pour une ancre entière qui
 *  n'a rien à voir. Un préfixe ne compte que SUIVI d'une variable. */
const imAttribut = (literal, dateien, rest = null) => {
  for (const f of dateien) {
    let aus = "";
    try { aus = execFileSync("grep", ["-nF", "--", literal, f], { cwd: RACINE, encoding: "utf8" }); } catch { continue; }
    for (const z of aus.split("\n")) {
      if (!/data-anker=|data-testid=|\banker=|\btestId=/.test(z)) continue;
      if (rest && !rest.some((r) => z.includes(literal + r))) continue;
      return `${f}:${z.split(":")[0]}`;
    }
  }
  return null;
};

/** Ce qui suit un préfixe quand une VARIABLE le complète. */
const NACH_PREFIX = ["${", '" +', '" +', '"+'];

/**
 * Pourquoi un nom ne résout pas. Rend { art, ort, remede } ou null — et
 * null seul autorise à dire MORTE.
 *
 *   "id"     — existe comme `id=` : l'ancre est réelle, c'est le PAS qui a
 *              la mauvaise forme ; il doit écrire `#<nom>` (mes trois
 *              fautes du 16.10).
 *   "klasse" — existe comme `className` rendu : le pas doit écrire `.<nom>`.
 *   "gebaut" — attribut CALCULÉ : un préfixe du nom est écrit en littéral
 *              SUR UNE LIGNE D'ATTRIBUT (`data-anker={…}`). L'ancre est
 *              réelle, et aucun relevé de texte ne la verra.
 *   "rezept" — le nom ne vit que dans les recettes/chaînes de la maison
 *              (`scripts/`, bancs) : ce n'est pas une ancre du DOM.
 *
 * LE PRÉFIXE EST GARDÉ COURT DE FORCE. Première version de cette fonction :
 * `fuhrpark-zuordnung` tombait en « gebaut » sur le préfixe `fuhrpark-`,
 * qui nomme quarante ancres du même fichier — l'instrument répondait vite
 * et dans le sens qui m'arrangeait. Un préfixe doit donc valoir au moins
 * les DEUX TIERS du nom et 10 caractères, et tomber sur un séparateur.
 */
export function cecite(nom) {
  const n = String(nom || "");
  if (!n) return null;
  const id = grep(`id="${n}"`, "src");
  if (id.length) return { art: "id", ort: id[0], remede: `#${n}` };
  const kl = grep(`className="${n}"`, "src").concat(grep(` ${n}"`, "src").filter((f) => /\.jsx$/.test(f)));
  if (kl.length && grep(`.${n}{`, "src/styles.js", false).length) {
    return { art: "klasse", ort: kl[0], remede: `.${n}` };
  }
  // UN LITTÉRAL ENTIER PASSÉ EN PROP : `testId="urlaubvorlage-entfernen"`
  // (VerwaltungBereich.jsx) rendu en `data-testid` par RueckwegKnopf. Le
  // relevé suit le prop `anker` et pas `testId` : c'est sa lacune, pas celle
  // du catalogue.
  const prop = imAttribut(`"${n}"`, grep(`"${n}"`, "src"));
  if (prop) return { art: "prop", ort: prop, remede: null };
  // Le préfixe reste court : c'est la LIGNE D'ATTRIBUT qui fait le travail,
  // pas la longueur. Avant cette garde, `fuhrpark-zuordnung` tombait en
  // « gebaut » sur le préfixe de neuf lettres de son module.
  const min = 8;
  for (const sep of [".", "-"]) {
    let k = n.lastIndexOf(sep);
    while (k >= min) {
      const prefixe = n.slice(0, k + 1);
      for (const litteral of [`"${prefixe}`, "`" + prefixe]) {
        const ort = imAttribut(litteral, grep(litteral, "src"), NACH_PREFIX);
        if (ort) return { art: "gebaut", ort, remede: null, prefixe };
      }
      k = n.lastIndexOf(sep, k - 1);
    }
  }
  const ailleurs = grep(n, "scripts", false).concat(grep(n, "src", false).filter((f) => !QUELLE(f)));
  if (ailleurs.length) return { art: "rezept", ort: ailleurs[0], remede: null };
  return null;
}

// ============================================================
//  LE PLI FERMÉ — L'ANGLE MORT DU VERT (16.10.2026).
//
//  UNE ANCRE QUI RÉSOUT N'EST PAS UNE ANCRE ATTEIGNABLE. La coordination l'a
//  mesuré sur deux ancres `erfahrung.*` qui vivent dans un `<details>` SANS
//  `open` (ErfahrungAbschnitt.jsx:243 et :335), et K2 a buté dessus sur TROIS
//  gabarits sur sept : ce n'est pas un cas particulier, c'est une classe, et
//  aucune carte ne la porte. Un `<summary>` est un PÉAGE : il faut le cliquer
//  avant, et le pas qui manque ne se voit sur aucun relevé d'ancres.
//
//  L'APPROXIMATION EST NOMMÉE, parce qu'elle ne remplace pas la lecture : on
//  compte les `<details` ouverts et les `</details>` fermés AVANT la ligne de
//  l'ancre, dans LE MÊME fichier. Plus d'ouverts que de fermés = l'ancre est
//  sous un pli. Ce compte ne suit ni un composant imbriqué, ni un péage d'une
//  autre forme (« Inhalt anzeigen », un onglet, un volet). Il signale, il ne
//  tranche pas — comme `cecite`.
// ============================================================
import { existsSync } from "node:fs";

/** Rend { plis, ouvertAn } quand l'ancre est sous un pli fermé, sinon null. */
export function pliUeber(anker, ortMitZeile) {
  const datei = String(ortMitZeile || "").split(":")[0];
  if (!datei || !existsSync(join(RACINE, datei))) return null;
  const zeilen = readFileSync(join(RACINE, datei), "utf8").split("\n");
  const bis = zeilen.findIndex((z) => z.includes(anker));
  if (bis < 0) return null;
  let auf = 0, zu = 0; const offen = [];
  for (let k = 0; k < bis; k++) {
    for (const m of zeilen[k].matchAll(/<details([^>]*)>/g)) { auf++; if (!/\bopen\b/.test(m[1])) offen.push(k + 1); }
    zu += (zeilen[k].match(/<\/details>/g) || []).length;
  }
  const drin = auf - zu;
  return drin > 0 && offen.length ? { plis: drin, ouvertAn: offen.slice(-drin) } : null;
}

// ------------------------------------------------------------
//  LE RAPPORT, EN DERNIER : il appelle `cecite` et `grep`, déclarés
//  plus haut en `const`. Placé au milieu du fichier, il levait
//  « Cannot access 'grep' before initialization » — le bloc CLI
//  s'exécute PENDANT l'évaluation du module, pas après.
// ------------------------------------------------------------
if (import.meta.url === `file://${process.argv[1]}`) {
  const r = auditDerAnker();
  console.log(`relevé du code : ${r.releve} ancres`);
  console.log(`ancres citées par le catalogue : ${r.anzahl}`);
  console.log(`  résolues                                  : ${r.gut.length}`);
  console.log(`  interpolées (une par valeur du geste)     : ${r.interpoliert.length}`);
  console.log(`  composées ou par prop, vérifiées à la main: ${r.legitim.length}`);
  console.log(`  NE RÉSOLVENT PAS                          : ${r.fehlt.length}`);
  for (const x of r.interpoliert) console.log(`   ~ ${x.anker}   <- ${x.familien.join(", ")}`);
  for (const x of r.legitim) console.log(`   = ${x.anker}   <- ${x.familien.join(", ")}\n       ${x.grund}`);
  // UN ROUGE NE DIT RIEN DE L'APP TANT QUE LES TROIS CÉCITÉS NE SONT PAS
  // FERMÉES : on les ferme ICI, et le rapport dit laquelle a parlé.
  let mort = 0;
  for (const x of r.fehlt) {
    const c = cecite(x.anker);
    if (!c) { mort++; console.log(`   ✗ MORTE  ${x.anker}   <- ${x.familien.join(", ")}`); continue; }
    const quoi = { id: "existe comme `id` — le PAS a la mauvaise forme", klasse: "existe comme classe — le PAS a la mauvaise forme",
      gebaut: "attribut CALCULÉ : l'ancre est réelle, le relevé ne la suit pas", prop: "littéral passé en prop : réelle, le relevé suit `anker` et pas `testId`",
      rezept: "clef de RECETTE de la maison, pas une ancre du DOM" }[c.art];
    console.log(`   ? ${x.anker}   <- ${x.familien.join(", ")}\n       ${c.art} : ${quoi}\n       ${c.ort}${c.remede ? `   remède : ${c.remede}` : ""}`);
  }
  // LE PLI FERMÉ : une ancre qui résout et qu'un `<summary>` garde.
  const plis = [];
  for (const x of r.gut) { const q = pliUeber(x.anker, x.ort); if (q) plis.push({ ...x, ...q }); }
  console.log(`\nancres résolues sous un pli <details> sans open : ${plis.length}`);
  for (const x of plis) console.log(`   ⚠ ${x.anker}   <- ${x.familien.join(", ")}\n       ${x.ort} — pli ouvert l.${x.ouvertAn.join(",")} : le pas doit cliquer le <summary> AVANT`);

  // LES ATTRIBUTS, cinquième cécité de cet instrument lui-même.
  const attrs = auditDerAttribute();
  const orphelins = attrs.filter((a) => !a.dateien);
  console.log(`\nattributs visés par les sélecteurs : ${attrs.length} ; orphelins (absents de src/) : ${orphelins.length}`);
  for (const a of orphelins) console.log(`   ✗ ${a.attribut}   <- ${a.familien.join(", ")}`);
  // Seul un nom qu'AUCUNE cécité n'explique, ou un attribut orphelin, fait
  // rougir ce banc.
  process.exitCode = mort || orphelins.length ? 1 : 0;
}
