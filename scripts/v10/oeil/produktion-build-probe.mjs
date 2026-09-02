// ============================================================
//  V10 · OEIL — QUEL BUILD LA PRODUCTION SERT-ELLE VRAIMENT ?
//
//  D'OU VIENT CETTE SONDE. Le 28.08, le correctif du defaut n°406
//  (« lecture seule n'est pas cecite » : le Fahrzeugpostfach doit
//  s'OUVRIR pour le role kraftstoff, Wortlaut 23) a ete committe avec
//  ses bancs verts, et son propre message de commit disait : « La
//  verification a l'ecran, en production, suit le passage de la porte. »
//  Un tick suivant, voulant justement mesurer cet ecran, a d'abord
//  demande a la production ce qu'elle envoyait : elle servait encore le
//  build d'AVANT. Sans cette question, la mesure d'ecran aurait rendu
//  « toujours casse » sur un produit dont le code etait deja repare, et
//  le tick aurait cru a une regression.
//
//  CE QU'ELLE FAIT. Elle telecharge la page de josan-cockpit.de, suit
//  chaque module JavaScript servi, et cherche un TEMOIN : un fragment de
//  code dont on sait de quel cote de la correction il tombe. Elle ne
//  juge pas le depot (le depot ment sur ce qui est deploye) : elle lit
//  l'octet servi au navigateur.
//
//  ELLE NE REMPLACE AUCUN ECRAN. Savoir quel build est servi ne dit pas
//  que l'ecran se comporte bien — c'est un PREALABLE, jamais un verdict
//  (« un banc n'est pas un navigateur », et un bundle non plus).
//
//  ETAT AU 03.09.2026. Deux temoins : n406 (28.08, au site d'appel) et
//  Q27 (02.09, une chaine litterale cherchee dans le module entier). Un
//  temoin se PERIME : quand la ligne de source qu'il cite disparait, il
//  ne prouve plus rien et se remplace — chacun nomme donc sa source.
//  Chaque telechargement porte sa borne de temps et refuse une reponse
//  qui n'est pas 2xx : une page de panne n'est pas un build.
//
//  Usage : node scripts/v10/oeil/produktion-build-probe.mjs
// ============================================================
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const BASE = "https://josan-cockpit.de/";

/** Les temoins : autour de l'ancre, la marque cherchee.
 *  `ancre` est une chaine litterale qui survit a la minification (un
 *  libelle d'ecran), `marque` la forme compilee qui distingue les deux
 *  builds. `fenetre` : combien d'octets avant l'ancre relire. */
const ZEUGEN = [
  {
    nom: "n406-postfach-lesbar",
    ancre: "Postfach öffnen",
    fenetre: 360,
    // 28.08, deuxieme lecture : le premier temoin cherchait `role:"button"`
    // AUTOUR de l'ancre, et rendait donc « build d'avant » sur un build
    // qui portait bel et bien le correctif. La raison est mecanique :
    // `LeseKnopf` est un COMPOSANT, la minification le reduit a un
    // identifiant (`hk`) et emporte son `role:"button"` dans SA propre
    // definition, ailleurs dans le module — jamais a moins de 360 octets
    // de l'ancre. Un temoin qui ment est pire que pas de temoin : il
    // aurait fait rejouer un deploiement deja fait, ou pire, fait lire
    // « toujours casse » sur un ecran repare.
    //
    // Ce qui distingue VRAIMENT les deux builds se lit AU SITE D'APPEL,
    // et rien qu'a lui : avant, le type de l'element etait la chaine
    // litterale `button` ; apres, c'est un identifiant de composant.
    //   avant : jsxs)(`button`,{className:`btn-prim fp-einst-btn …
    //   apres : jsxs)(hk,{className:`btn-prim fp-einst-btn …
    marque: /jsxs?\)\(\s*[A-Za-z_$][\w$]*\s*,\s*\{className:\s*`btn-prim fp-einst-btn/,
    avant: "le bouton est un <button> litteral — build d'AVANT le correctif n°406",
    apres: "la porte de lecture est un composant (LeseKnopf, role=button) — build D'APRES le correctif n°406",
  },
  {
    // 03.09 — UN TEMOIN DE LA NUIT DU 02.09. Q27 (« le TÜV expire se
    // signale, jamais ne refuse ») ajoute UNE chose et une seule au produit :
    // le label de choix d'un vehicule porte son avertissement.
    //   src/modules/fuhrpark/logic.js, fahrzeugAuswahlLabel :
    //     `${basis} — ⚠ ${TUEV_ABGELAUFEN_MARKE}`
    // La minification renomme tout sauf les chaines : le fragment «  — ⚠  »
    // survit tel quel, ou qu'il atterrisse dans le module. On cherche donc
    // dans le MODULE ENTIER (ganze_datei), pas autour de l'ancre : le
    // template est coupe en morceaux que le compilateur peut eloigner.
    // L'ancre, elle, est le nom de la marque, present dans les deux builds.
    nom: "q27-tuev-im-auswahllabel",
    ancre: "TÜV abgelaufen",
    ganze_datei: true,
    marque: /— ⚠ /,
    avant: "aucun label de choix ne porte l'avertissement — build d'AVANT Q27 (02.09)",
    apres: "le label de choix d'un vehicule porte « — ⚠ TÜV abgelaufen » — build D'APRES Q27 (02.09)",
  },
];

const rapport = { am: new Date().toISOString(), base: BASE, dateien: [], zeugen: {} };

// 03.09 — UNE SONDE QUI PEND N'EST PAS UNE SONDE. `fetch` sans horloge
// attend indefiniment un hote muet : la serie perdait un mesureur entier
// sur une production injoignable, sans un mot. Chaque appel porte donc sa
// borne, et le motif se dit au lieu de se subir. Meme raison pour `ok` :
// une page d'erreur 502 est du texte, elle aurait ete lue comme un build
// sans modules et aurait accuse le deploiement.
const HOLEN_MS = 20000;
async function holen(url, quoi) {
  let r;
  try { r = await fetch(url, { signal: AbortSignal.timeout(HOLEN_MS) }); }
  catch (e) { throw new Error(`${quoi} injoignable (${url}) : ${e && (e.name === "TimeoutError" ? `pas de reponse en ${HOLEN_MS / 1000} s` : e.message)}`); }
  if (!r.ok) throw new Error(`${quoi} repond HTTP ${r.status} (${url}) — ce n'est pas un build, c'est une panne.`);
  return r.text();
}

const seite = await holen(BASE, "la page servie");
const quellen = [...seite.matchAll(/src="([^"]+\.js)"/g)].map((m) => m[1]);
if (!quellen.length) throw new Error("aucun module JavaScript trouve dans la page servie");

for (const q of quellen) {
  const url = q.startsWith("http") ? q : new URL(q, BASE).href;
  const code = await holen(url, "un module servi");
  rapport.dateien.push({ url, groesse: code.length });
  for (const z of ZEUGEN) {
    const i = code.indexOf(z.ancre);
    if (i < 0) continue;
    // Deux formes de temoin : la marque se cherche AUTOUR de l'ancre (le
    // site d'appel, quand c'est lui qui distingue les builds), ou dans le
    // MODULE ENTIER quand la marque est une chaine litterale que la
    // minification deplace mais ne detruit pas.
    const kontext = z.ganze_datei ? code : code.slice(Math.max(0, i - z.fenetre), i + 80);
    const getroffen = z.marque.test(kontext);
    // Une ancre peut vivre dans PLUSIEURS modules (le catalogue i18n porte
    // les memes chaines que le composant). Un temoin trouve ne se laisse
    // donc pas ecraser par un module suivant qui ne porte que l'ancre :
    // le premier module qui montre la marque a dit le vrai.
    if (!getroffen && rapport.zeugen[z.nom] && rapport.zeugen[z.nom].marke_da) continue;
    rapport.zeugen[z.nom] = {
      datei: url,
      gefunden: true,
      marke_da: getroffen,
      lesart: getroffen ? z.apres : z.avant,
      kontext: (z.ganze_datei ? code.slice(Math.max(0, i - 120), i + 140) : kontext).slice(-260),
    };
  }
}
for (const z of ZEUGEN) {
  if (!rapport.zeugen[z.nom]) {
    rapport.zeugen[z.nom] = { gefunden: false, lesart: "ancre absente du build servi — temoin a revoir" };
  }
}

const ziel = join(repo, "docs", "AUTOPILOT", "V10", "PRODUKTION-BUILD.json");
writeFileSync(ziel, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
