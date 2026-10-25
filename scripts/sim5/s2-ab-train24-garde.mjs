// ============================================================
//  SIM5 · S2 · A/B DE COMPORTEMENT DU TRAIN 24 — LA GARDE DE BLOC.
//
//  POURQUOI. Une passe de mesure qui chevauche une pose ne mesure RIEN :
//  ses verdicts portent sur un paquet, son écran en servait un autre. Le lot
//  QM l'a payé (ses verdicts sur `index-C6paDQ0l`, son écran sur
//  `index-BpVJWF4F`). On relève donc le morceau AU DÉBUT ET À LA FIN de
//  chaque bloc, des deux côtés — ce que le bord SERT et ce que la fenêtre
//  EXÉCUTE — et un bloc dont les relevés ne concordent pas est MIXTE : il se
//  jette, il ne se rend pas.
//
//  CE QUE CE MODULE AJOUTE À LA GARDE DU LOT QM : IL REMONTE LA CHAÎNE, ET
//  IL NE SUPPOSE AUCUN NOM. Un HTTP 200 sur un HTML de ~6 ko ne prouve rien :
//  l'enveloppe est servie par le bord même quand les morceaux derrière elle
//  sont d'hier. On lit donc le nom du morceau de tête DANS le HTML, puis les
//  morceaux qu'il nomme DANS son propre texte, de proche en proche — jamais
//  une adresse écrite d'avance. Chaque maillon rend son nom, son octetage et
//  son md5 ; le relevé porte la chaîne entière, et deux passes se comparent
//  maillon par maillon.
//
//  Les codes d'action cherchés dans les morceaux ne ferment AUCUNE étape
//  (CONSIGNES-SIM5 §5 : `STATIC` ne ferme jamais une étape d'écran). Ils
//  disent seulement DANS QUEL MORCEAU vit chaque écrivain, ce qui dit à son
//  tour quel morceau la fenêtre doit avoir chargé pour que le geste compte.
// ============================================================
import { createHash } from "node:crypto";

/** Un maillon : son nom, ce qu'il pèse, son empreinte — jamais son contenu. */
async function maillon(basis, pfad) {
  const t0 = Date.now();
  try {
    const r = await fetch(new URL(pfad, basis).href, { redirect: "follow" });
    const txt = await r.text();
    return {
      pfad, ok: r.ok, status: r.status, oktette: Buffer.byteLength(txt),
      md5: createHash("md5").update(txt).digest("hex"),
      ms: Date.now() - t0, gelesenAm: new Date().toISOString(), _text: txt,
    };
  } catch (e) {
    return { pfad, ok: false, status: null, oktette: null, md5: null,
      fehler: String((e && e.message) || e).slice(0, 160),
      ms: Date.now() - t0, gelesenAm: new Date().toISOString(), _text: "" };
  }
}

/** Les morceaux qu'un texte NOMME — relevés dans le texte, pas devinés. */
function nenntMorceaux(txt) {
  const vu = new Set();
  for (const m of String(txt || "").matchAll(/["'`](?:\.\/|\/assets\/)([A-Za-z0-9_.-]+\.js)["'`]/g)) vu.add(m[1]);
  return [...vu];
}

/** Le premier morceau nommé dont le nom commence par `praefix` (sans tiret
 *  ni empreinte supposés) — ou null, et le relevé le DIT. */
const ersterMit = (namen, praefix) =>
  namen.find((n) => n.toLowerCase().startsWith(String(praefix).toLowerCase() + "-")) || null;

/**
 * La chaîne, remontée depuis le HTML : HTML → morceau de tête → les morceaux
 * qu'il nomme → … Chaque étape cherche le maillon suivant par un PRÉFIXE
 * demandé, jamais par une adresse écrite d'avance.
 *
 * `praefixe` : la suite de préfixes à suivre après le morceau de tête
 * (p. ex. ["App", "DiagnoseView"]). Un préfixe introuvable arrête la chaîne
 * et s'inscrit comme tel — ce n'est pas une exception, c'est un relevé.
 *
 * `codes` : les codes d'action à compter dans CHAQUE maillon lu.
 */
export async function chaineLesen(basis, { praefixe = ["App", "DiagnoseView"], codes = [], nebenMorceaux = [] } = {}) {
  const html = await maillon(basis, "/");
  const kette = [{ rolle: "html", name: null, ...ohneText(html) }];
  const htmlNamen = nenntMorceaux(html._text);
  const kopf = ersterMit(htmlNamen, "index");
  if (!kopf) {
    return { gelesenAm: new Date().toISOString(), basis, kette, kopf: null, vollstaendig: false,
      grund: "le HTML ne nomme aucun morceau index-* : la chaîne ne démarre pas" };
  }
  let aktuell = await maillon(basis, `/assets/${kopf}`);
  kette.push({ rolle: "kopf", name: kopf, ...ohneText(aktuell), codes: zaehlen(aktuell._text, codes) });
  let namen = nenntMorceaux(aktuell._text);
  let vollstaendig = aktuell.ok;

  for (const p of praefixe) {
    const n = ersterMit(namen, p);
    if (!n) {
      kette.push({ rolle: p, name: null, ok: false, grund: `aucun morceau « ${p}-* » nommé par le maillon précédent` });
      vollstaendig = false;
      break;
    }
    aktuell = await maillon(basis, `/assets/${n}`);
    kette.push({ rolle: p, name: n, ...ohneText(aktuell), codes: zaehlen(aktuell._text, codes) });
    if (!aktuell.ok) { vollstaendig = false; break; }
    namen = [...new Set([...namen, ...nenntMorceaux(aktuell._text)])];
  }

  // Les morceaux VOISINS demandés (ceux qui portent un écrivain sans être sur
  // le chemin direct de la chaîne) : même lecture, même relevé.
  for (const p of nebenMorceaux) {
    const n = ersterMit(namen, p);
    if (!n) { kette.push({ rolle: `neben:${p}`, name: null, ok: false, grund: `aucun morceau « ${p}-* » nommé` }); continue; }
    const m = await maillon(basis, `/assets/${n}`);
    kette.push({ rolle: `neben:${p}`, name: n, ...ohneText(m), codes: zaehlen(m._text, codes) });
  }

  return { gelesenAm: new Date().toISOString(), basis, kopf, kette, vollstaendig,
    namen_im_kopf: namen.length };
}

const ohneText = (m) => { const { _text, ...rest } = m; return rest; };

/** Combien de fois chaque code paraît, et s'il est suivi d'une colonne
 *  `grund:` dans le MÊME objet d'appel (lecture de forme, pas de preuve). */
function zaehlen(txt, codes) {
  const s = String(txt || "");
  const aus = {};
  for (const c of codes) {
    const n = (s.match(new RegExp(c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length;
    // L'objet passé à logEreignis est d'un seul tenant dans le texte minifié :
    // on regarde la fenêtre qui SUIT le code, jusqu'à `details:` ou la
    // fermeture de l'appel. Les DEUX bornes comptent : l'écrivain témoin
    // (`azk_korrektur`, NachweisTab) n'a PAS de `details` — une fenêtre qui
    // n'aurait su s'arrêter que sur `details:` l'aurait rendu invisible, et
    // c'est précisément le témoin qu'on ne doit pas perdre de vue.
    const fenster = new RegExp(`aktion:[\`"']${c}[\`"'][^]{0,400}?(?:details:|\\}\\))`, "g");
    const treffer = s.match(fenster) || [];
    aus[c] = { mal: n, aufrufe_gelesen: treffer.length,
      mit_grund_spalte: treffer.filter((t) => /[,{]\s*grund:/.test(t)).length };
  }
  return aus;
}

/** Le verdict des deux chaînes (début, fin). Trois issues, jamais deux. */
export function garde(anfang, ende) {
  const noms = (c) => (c && Array.isArray(c.kette) ? c.kette.filter((m) => m.name).map((m) => `${m.rolle}:${m.name}@${m.md5 || "?"}`) : []);
  const a = noms(anfang), b = noms(ende);
  const gemischt = a.length !== b.length || a.some((x, i) => x !== b[i]);
  const unvollstaendig = !(anfang && anfang.vollstaendig) || !(ende && ende.vollstaendig);
  return {
    anfang, ende, gemischt, unvollstaendig,
    morceau_kopf: (anfang && anfang.kopf) || null,
    verdict: gemischt
      ? "BLOC MIXTE — la chaîne servie a changé pendant le bloc. Ce relevé NE SE REND PAS : il se rejoue."
      : unvollstaendig
        ? `bloc INCOMPLET — la chaîne n'a pas pu être remontée en entier (tête ${(anfang && anfang.kopf) || "illisible"})`
        : `bloc homogène sur ${(anfang && anfang.kopf) || "?"} (${a.length} maillons identiques au début et à la fin)`,
  };
}

/** Le morceau que CETTE fenêtre exécute. S'évalue dans la page. */
export function morceauImFenster() {
  const m = Array.from(document.querySelectorAll("script[src]"))
    .map((x) => /\/(index-[A-Za-z0-9_-]+)\.js/.exec(x.src)).find(Boolean);
  return m ? m[1] : null;
}
