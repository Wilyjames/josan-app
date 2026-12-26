// 03.09.2026 · K-1676 — LE BALAYAGE DU DÉPÔT, OUTIL DU BANC.
//
// L'écran Verlauf nomme les actions par une TABLE (`aktionen.js`). Une table
// écrite à la main vieillit : le jour où un module émet un code neuf, l'écran
// retombe sur le repli `code.replace(/_/g," ")` — de l'allemand brut, hors
// tt(), pour les cinq autres langues. C'est exactement le défaut constaté.
//
// Ce balayage lit le DÉPÔT et rend la liste des codes réellement émis. Le banc
// s'en sert pour exiger un libellé par code : la table ne peut donc plus
// prendre de retard sans faire rougir le banc.
//
// Il ne suffit pas de chercher `logEreignis(` : neuf repositories passent par
// une enveloppe `spure({aktion})`, et le legacy par `journal("code", …)` /
// `pauseJournal("code", …)` — trois portes, un seul journal.
//
// 03.09.2026 (16 h) — LA PORTE QUI MANQUAIT : `spur(…)` / `pauseSpur(…)`.
// Mesuré : les champs à frappe libre des écrans de paie (Grundlohn, fester
// Stundensatz, Funktions-Zusatz, Vertragsvolumen, Zuschlag-Regeln, Pausen)
// n'appellent PAS `journal(…)` directement — ils étalent un couple
// focus/blur, `{...spur(clé, "code", ref)}`, qui appelle `journal` seulement
// si la valeur a bougé. Le balayage ne lisait pas cette porte : ces codes-là
// étaient donc invisibles au banc, et six des sept n'avaient AUCUN libellé —
// exactement le défaut K-1676, et sur les portes de paie les plus fréquentes.
// Pire : le balayage les déclarait « codes morts » quand ils étaient vivants.
//
// Ces deux portes portent le code en DEUXIÈME argument (le premier est la clé
// du champ) : d'où une table nom → rang, et non plus une simple liste.
import fs from "node:fs";
import path from "node:path";

// 05.09.2026 — LA CINQUIÈME PORTE : `statusKorrigieren`. Même leçon que celle
// de `spur` en tête de ce fichier, sur une autre enveloppe. Les deux gestes du
// retour de la cloche (`markUngelesen`, `quittungZuruecknehmen`,
// notifications/repository.js l.541 / l.552) ne posent PAS l'entrée eux-mêmes :
// ils passent le code à l'enveloppe commune, qui appelle `spure({aktion})` avec
// une VARIABLE (l.527). Le balayage ne voyait donc à cet endroit que le repli
// littéral `notification_status_korrigiert`, et déclarait MORTS deux codes
// vivants — le banc exigeait alors de les ranger parmi les « historiques »,
// c'est-à-dire de mentir sur du code qui tourne. La porte est nommée, pas
// désarmée : le balayage lit le `aktion:` de l'appel, comme pour les deux
// autres émetteurs à objet.
const EMETTEUR_OBJEKT = ["logEreignis", "spure", "statusKorrigieren"];   // aktion: "…" dans l'objet
/** Nom de la porte → rang (0-based) de l'argument qui porte le code. */
const EMETTEUR_POSITION = {
  journal: 0,
  pauseJournal: 0,
  spur: 1,        // spur(clé, aktion, ref)
  pauseSpur: 1,   // pauseSpur(clé, aktion, ref)
  kaskadeVerweigern: 0, // 04.09 (ronde ABC) : baustelleCascade.js — kaskadeVerweigern(aktion, …)
  freigabeSpur: 0,      // 04.09 (ronde ABC) : lohn/repository.js — freigabeSpur(aktion, rec, extra)
  // 05.09.2026 (ÉCART ABBILDUNG) — LA SIXIÈME PORTE : `klaerungSpur`.
  // `lohn/klaerung.js` posait ses huit codes par une enveloppe qui s'appelait
  // `spur(aktion, f, extra)` — le MÊME nom que la porte de frappe libre du
  // legacy, mais le code au PREMIER rang et non au second. Le balayage lisait
  // donc le second argument (`f`, une variable) et n'y récoltait aucune
  // chaîne : les huit codes de la Klärung étaient INVISIBLES à ce banc, donc
  // jamais réclamés dans AKTION_LABEL, donc rendus à l'écran Verlauf par le
  // repli brut `code.replace(/_/g," ")` — de l'allemand hors tt(), pour les
  // six langues. Le nom propre les rend visibles d'un coup. Même remède que
  // `freigabeSpur` pour lohn/repository.js.
  klaerungSpur: 0,      // 05.09 : lohn/klaerung.js — klaerungSpur(aktion, f, extra)
  // 29.09.2026 · F4 — LA HUITIÈME PORTE : `dokumentSpur`.
  // `lib/dokument/ablage.js` journalise les sept gestes d'un document sortant
  // par une enveloppe qui porte le code au PREMIER rang —
  // `dokumentSpur(aktion, dok, extra)`. Elle est nommée ICI dès sa naissance,
  // et non après coup comme `klaerungSpur` : une enveloppe inconnue du
  // balayage rend ses codes invisibles au banc K-1676, donc absents de
  // `AKTION_LABEL`, donc rendus à l'écran en allemand bricolé hors tt().
  dokumentSpur: 0,
};

/** Les commentaires portent des mots comme « journal (`grund`) » : on les
 *  retire, sinon le balayage récolte de la prose française.
 *
 *  03.09.2026 (16 h) — MESURÉ : `.*$` ne franchissait PAS le `\r` (en regex JS,
 *  `.` exclut les fins de ligne, `\r` compris). Sur un dépôt en CRLF — le
 *  nôtre — AUCUNE ligne `//` n'était donc réellement coupée : la prose
 *  française passait entière au balayage, et un commentaire qui cite un appel
 *  y injectait un faux code (un « code » de plus, récolté dans ce fichier-ci).
 *  `[\s\S]*$` avale le retour chariot avec le reste. */
function ohneKommentare(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .split("\n").map((l) => l.replace(/(^|[^:"'`\\])\/\/[\s\S]*$/, "$1")).join("\n");
}

/** La tranche entre la parenthèse ouvrante et sa fermante, chaînes comprises. */
function klammerTranche(src, i) {
  let tiefe = 0, q = null;
  for (let j = i; j < src.length; j++) {
    const c = src[j], p = src[j - 1];
    if (q) { if (c === q && p !== "\\") q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; continue; }
    if (c === "(") tiefe++;
    else if (c === ")") { tiefe--; if (tiefe === 0) return src.slice(i, j + 1); }
  }
  return src.slice(i);
}

/** Coupe une expression à la virgule (ou l'accolade) de son propre niveau. */
function bisKomma(rest) {
  let tiefe = 0, q = null;
  for (let k = 0; k < rest.length; k++) {
    const c = rest[k], p = rest[k - 1];
    if (q) { if (c === q && p !== "\\") q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; continue; }
    if ("({[".includes(c)) tiefe++;
    else if (")}]".includes(c)) { if (tiefe === 0) return rest.slice(0, k); tiefe--; }
    else if (c === "," && tiefe === 0) return rest.slice(0, k);
  }
  return rest;
}

/** 03.09.2026 (16 h) — le n-ième argument d'un appel, les parenthèses ôtées.
 *  `spur(\`std|${m.id}\`,"code",{…})` : le code est au rang 1, pas au rang 0. */
function argument(korpus, rang) {
  let rest = korpus;
  for (let n = 0; n < rang; n++) {
    const arg = bisKomma(rest);
    if (arg.length >= rest.length) return "";   // pas d'argument suivant
    rest = rest.slice(arg.length + 1);
  }
  return bisKomma(rest);
}

// 23.12.2026 — L'HOMONYME : `planspielFassung/direkt/autopilotWache.js` (page Planspiel) a sa PROPRE fonction `spur(w, e)`, une
// liste en mémoire qui n'écrit rien au journal. Un fichier, nommé EN DUR, et seulement tant qu'il définit lui-même `spur`, sans
// import ni logEreignis : sinon il redevient une porte et ses codes sont réclamés.
const HOMONYM = /(?:^|\/)modules\/planspielFassung\/direkt\/autopilotWache\.js$/;
export function fremdeSpur(datei, nom, src) {
  return nom === "spur" && HOMONYM.test(datei) && /^const spur = \(w, e\) => \(\{ \.\.\.w, spur: /m.test(src)
    && !/^\s*import\b|\brequire\(|\bimport\(|logEreignis/m.test(src);
}

export function dateienSammeln(wurzel) {
  const out = [];
  (function lauf(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name === "__tests__" || e.name === "node_modules") continue; lauf(p); }
      else if (/\.(js|jsx)$/.test(e.name) && !/\.test\.(js|jsx)$/.test(e.name)) out.push(p);
    }
  })(wurzel);
  return out;
}

/** { codes: [code exact…], praefixe: [préfixe dynamique…], quelle: Map(code -> [fichier…]) } */
export function aktionenBalayen(wurzel) {
  const codes = new Map(), praefixe = new Map();
  const rel = (f) => path.relative(wurzel, f).split(path.sep).join("/");
  const legen = (bag, wort, f) => {
    if (!bag.has(wort)) bag.set(wort, new Set());
    bag.get(wort).add(rel(f));
  };
  const ernten = (ausdruck, f) => {
    // `x === "voll" ? …` : l'opérande d'un TEST n'est pas un code d'action.
    const netto = ausdruck.replace(/[=!]==?\s*["'`][^"'`]*["'`]/g, " ");
    for (const l of netto.match(/["'`]([^"'`$]+)["'`]/g) || []) {
      const wort = l.slice(1, -1);
      legen(/_$/.test(wort) ? praefixe : codes, wort, f);
    }
    // `export ${art}` : famille dynamique, on garde le préfixe.
    const tm = /^`([^`$]*)\$\{/.exec(netto.trim());
    if (tm) legen(praefixe, tm[1], f);
  };
  for (const f of dateienSammeln(wurzel)) {
    // 23.12.2026 — un autre `spur` : la mémoire de l'Autopilot dans la page (une liste dans son propre stand), rien n'y va au Verlauf. Nommé en dur.
    if (rel(f) === "modules/planspielFassung/direkt/autopilotWache.js") continue;
    const src = ohneKommentare(fs.readFileSync(f, "utf8"));
    for (const nom of EMETTEUR_OBJEKT) {
      const re = new RegExp("(?<![A-Za-z0-9_$])" + nom + "\\(", "g");
      let m;
      while ((m = re.exec(src))) {
        const korpus = klammerTranche(src, m.index + m[0].length - 1);
        const am = /(?:^|[{,\s])aktion\s*:\s*([\s\S]{0,240})/.exec(korpus);
        if (am) ernten(bisKomma(am[1]), f);
      }
    }
    // 03.09.2026 (17 h) — LA QUATRIÈME PORTE : LE JOURNAL QUI S'ÉCRIT LUI-MÊME.
    // `src/lib/verlauf.js` pose l'entrée du seuil d'archive SANS passer par
    // `logEreignis` — et c'est voulu : `logEreignis` tourne déjà dans
    // `sSeriell`, un appel récursif se bloquerait sur son propre verrou.
    // L'entrée est donc écrite à la main, dans la même passe. Le balayage ne
    // la voyait pas : le code était vivant en production et déclaré mort par
    // le banc, sans libellé, rendu par le repli brut hors tt(). UN SEUL
    // fichier est concerné et il est nommé EN DUR — comme les deux fichiers de
    // semis du garde des six langues : une exception large et muette est ce
    // qu'il faut éviter, une exception nommée saute aux yeux.
    // 05.09.2026 (nuit) · S18 KONF2 — LE SECOND FICHIER QUI NOMME SANS ÉCRIRE.
    // `modules/verlauf/baustellenName.js` ne fait pas l'écriture : il rend
    // l'ENTRÉE (les trois actes du nom d'une Baustelle), et c'est App.jsx qui
    // la passe à `logEreignis(eintrag)` — une variable, donc aucun littéral
    // dans la parenthèse de la porte. Même situation que `lib/verlauf.js`
    // ci-dessus, et même remède : le fichier est nommé EN DUR. La règle est
    // sortie du composant précisément pour qu'un banc puisse la jouer ; il ne
    // faut pas que ce déménagement rende ses codes invisibles au balayage.
    // 29.09.2026 · UPDATE 1 — LE TROISIÈME FICHIER QUI NOMME SANS ÉCRIRE.
    // `lib/funktionen.js` rend les trois entrées du catalogue des combinaisons
    // (`kombinationAngelegtEreignis`, `…Entfernt…`, `…Kollision…`) et c'est
    // l'écran des Stammdaten qui les passe à `logEreignis` — donc une VARIABLE
    // dans la parenthèse de la porte, et aucun littéral à récolter. Même
    // situation que `baustellenName.js` ci-dessus, même remède : le fichier est
    // nommé EN DUR. La règle est sortie du composant précisément pour qu'un
    // banc puisse la jouer ; ce déménagement ne doit pas rendre ses codes
    // invisibles au balayage, sous peine de les déclarer morts alors que le
    // Verlauf les recevra.
    // 01.10.2026 · LE QUATRIÈME FICHIER QUI NOMME SANS ÉCRIRE : le registre des
    // non-conformités (mission S5, réforme R13 de la lettre DB). Ses quatorze
    // portes ne passent pas le code à sa porte d'écriture : elles RENDENT une
    // entrée (`spur: { aktion: "…" }`) à un écrivain central qui la pose dans la
    // même passe, exactement comme les trois fichiers ci-dessus. Le code est
    // donc un littéral dans un OBJET et non dans une parenthèse, et le
    // balayage le déclarait mort alors que le Verlauf le reçoit à chaque acte.
    //
    // MÊME REMÈDE, ET POUR LA MÊME RAISON : le fichier est nommé EN DUR. Une
    // règle générale sur « tout `spur: {` de la maison » absoudrait une famille
    // entière et rendrait muette la prochaine porte oubliée ; un nom qui saute
    // aux yeux oblige à se demander, chaque fois, pourquoi ce fichier-là.
    // 25.12.2026 · ZWILLING-SMART-4 : `zielPlan1224/uebernehmenTuer.js` remet son entrée à une porte injectée (`verlauf({ … })`, qui appelle
    // `logEreignis({ domaene, ...e })`) : le littéral est dans l'objet de l'appelant. Même remède, nommé en dur.
    if (/(?:^|\/)(?:lib\/verlauf|lib\/funktionen|modules\/zielPlan1224\/uebernehmenTuer|modules\/verlauf\/baustellenName|lib\/audit\/nichtkonformitaeten)\.js$/.test(rel(f))) {
      for (const m of src.match(/aktion\s*:\s*["'][^"']+["']/g) || []) ernten(m, f);
      // 01.10.2026 : la forme ci-dessus exige le littéral COLLÉ derrière
      // `aktion:`, donc elle manque un TERNAIRE (`aktion: w ? "…" : "…"`), et
      // les deux codes de la vérification d'efficacité du registre des
      // non-conformités passaient pour morts alors que le Verlauf les reçoit.
      // On ajoute donc la forme du ternaire, et elle seule : élargir le motif
      // général a été essayé et il récolte alors des chaînes qui ne sont pas des
      // codes (le banc du nom de Baustelle l'a dit aussitôt).
      for (const m of src.match(/aktion\s*:\s*[A-Za-z0-9_$.[\]]+\s*\?\s*["'][^"']+["']\s*:\s*["'][^"']+["']/g) || []) {
        for (const l of m.match(/["'][^"']+["']/g) || []) ernten(l, f);
      }
    }
    for (const [nom, rang] of Object.entries(EMETTEUR_POSITION)) {
      if (fremdeSpur(rel(f), nom, src)) continue;
      // `{...spur(…)}` : l'étalement colle TROIS points devant le nom. Le
      // garde-fou doit encore écarter le membre `x.journal(` — donc « pas
      // précédé d'un point qui ne soit pas lui-même précédé d'un point ».
      const re = new RegExp("(?<![A-Za-z0-9_$])(?<!(?<!\\.)\\.)" + nom + "\\(", "g");
      let m;
      while ((m = re.exec(src))) {
        const korpus = klammerTranche(src, m.index + m[0].length - 1).slice(1);
        ernten(argument(korpus, rang), f);
      }
    }
  }
  // RECHTE-1223 : le serveur écrit lui-même « planspiel_freigabe_geaendert » (planspiel_freigabe_setzen). Lu dans SA migration, nommée en dur.
  const freigabe = path.resolve(wurzel, "../supabase/migrations/20261223661100_planspiel_freigabe_1223.sql");
  if (fs.existsSync(freigabe)) for (const m of fs.readFileSync(freigabe, "utf8").matchAll(/p_aktion => '([^']+)'/g)) codes.set(m[1], new Set([...(codes.get(m[1]) || []), "supabase/migrations/20261223661100_planspiel_freigabe_1223.sql"]));
  // LIVE 25.12.2026 : la table porte → ligne de lib/liveSpur1225.js, et ses deux écritures directes ; lues là, nommées en dur.
  const live = path.join(wurzel, "lib/liveSpur1225.js");
  if (fs.existsSync(live)) for (const m of fs.readFileSync(live, "utf8").matchAll(/(?:\w+: \[(?:"\w+"|[KSPC]), |regler\(|zurueck\()"([a-z][a-z0-9_]+)"|"(passwort_geaendert|profilfoto_\w+)"/g)) codes.set(m[1] || m[2], new Set([...(codes.get(m[1] || m[2]) || []), "lib/liveSpur1225.js"]));
  for (const d of ["modules/projekte/lnVersand/lnVersandDaten.js", "modules/projekte/vertragsdaten.js", "modules/v2/anschluss/LernenKarte.jsx"]) { const f = path.join(wurzel, d); if (fs.existsSync(f)) for (const m of fs.readFileSync(f, "utf8").matchAll(/(?:spurDanach\(|liveZeile\(\{ domaene: "\w+", aktion: )"([a-z_]+)"/g)) codes.set(m[1], new Set([...(codes.get(m[1]) || []), d])); }
  // 04.11.2026 · AUD-D01-G1-009 — LA PORTE SERVEUR : `admin-accounts`.
  // Les gestes de compte (domaine `zugaenge`) ne sont plus tracés par le
  // client : l'Edge Function `supabase/functions/admin-accounts/index.ts` pose
  // l'entrée elle-même (`kontoSpurEintrag`), hors de `src/`. Sans cette porte,
  // le balayage déclarait MORTS huit codes vivants (dont `konto_umgehaengt`,
  // D9) et chaque banc « morts === AKTION_HISTORISCH » rougissait — ou exigeait
  // de mentir en les déclarant historiques. Lecture ÉTROITE, nommée en dur :
  // les valeurs de la table `KONTO_SPUR_AKTIONEN` et les réaffectations
  // `aktion = "…"` de `kontoSpurEintrag` — pas toute chaîne du fichier.
  const edge = path.resolve(wurzel, "../supabase/functions/admin-accounts/index.ts");
  if (fs.existsSync(edge)) {
    const e = ohneKommentare(fs.readFileSync(edge, "utf8"));
    const tafel = /export const KONTO_SPUR_AKTIONEN[^=]*=\s*\{([\s\S]*?)\};/.exec(e);
    const rein = (w) => {
      if (!codes.has(w)) codes.set(w, new Set());
      codes.get(w).add("supabase/functions/admin-accounts/index.ts");
    };
    for (const m of (tafel ? tafel[1] : "").matchAll(/:\s*["']([^"']+)["']/g)) rein(m[1]);
    const fn = /export function kontoSpurEintrag[\s\S]*?\n\}/.exec(e);
    for (const m of (fn ? fn[0] : "").matchAll(/\baktion\s*=\s*["']([^"']+)["']/g)) rein(m[1]);
  }
  return {
    codes: [...codes.keys()].sort(),
    praefixe: [...praefixe.keys()].sort(),
    quelle: new Map([...codes].map(([k, v]) => [k, [...v].sort()])),
  };
}
