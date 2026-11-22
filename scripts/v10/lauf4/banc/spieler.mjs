// ============================================================
//  LAUF 4 · LE JOUEUR DU BANC (Wortlaut 540, concept §4.1).
//
//  Il joue un jour de la vie de l'entreprise par le CODE de l'app, sur le monde
//  en mémoire (MEM, mode démo, aucun réseau), l'horloge pilotée :
//    1. le monde de la veille : l'instantané SCHNAPPSCHUSS-BANC-<veille>.json
//       s'il existe ; sinon, pour le premier jour, le monde du J0 (25.11)
//       bâti par ce qui existe (welt.js `weltBauen`, kalender.js
//       `kalenderSpielen` jusqu'au J0), rien de recopié ;
//    2. les gestes du jour (geste-schema.mjs `liesDrehbuch`, un ou plusieurs
//       dossiers), dans l'ordre de `uhr` puis de `nach` ;
//    3. pour chaque geste : l'horloge posée à `uhr` (vi.setSystemTime), les
//       essais du Gate Sweep sur l'état d'avant (pruefer.mjs), la porte `tor`
//       appelée sous la session de l'acteur (akteure.mjs), son issue lue
//       (ergebnis.mjs) et confrontée à `erwartet`, les essais sur l'état
//       d'après, puis chaque lecteur de `lesen` et chaque valeur de
//       `erwartet.werte` relus (leser.mjs), avec le balisage de l'écran
//       quand le banc sait le rendre (schirme.mjs) ;
//    4. une ligne par geste dans BEWEIS-BANC-<jour>.jsonl, et l'instantané
//       SCHNAPPSCHUSS-BANC-<jour>.json des clefs du monde à la fin du jour.
//
//  LE CHEMIN. En MEM, l'app suit le chemin de l'objet KV : `planungBackend()`
//  rend « kv » dès que DEMO est vrai (src/data/repositories/planung.js:91,
//  annoncé ligne 21 : « En mode DÉMO : toujours 'kv' »), et la cloche suit le
//  backend « demo ». Chaque ligne de preuve porte les deux noms MESURÉS au
//  moment du geste (`pfad`) : le banc ne prouve rien du chemin des tables.
//
//  Ce module tourne sous vitest (il importe `vi` et des écrans .jsx) : c'est
//  le banc src/__tests__/lauf4/banc-spielen.test.js qui l'appelle.
// ============================================================
import { DESTRUKTIV_ECRAN_FINAL_REIHE, DESTRUKTIV_ECRAN_FINAL_TAG } from "../kontrollen.mjs";
import { vi } from "vitest";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { MEM } from "../../../../src/lib/storage.js";
import { planungBackend } from "../../../../src/data/repositories/planung.js";
import { notificationsBackend } from "../../../../src/modules/notifications/repository.js";
import { weltBauen } from "../../../../src/__tests__/vt2609/welt/welt.js";
import { kalenderSpielen } from "../../../../src/__tests__/vt2609/welt/kalender.js";
import { liesDrehbuch, pruefeGeste, FENSTER, KONTROLLEN } from "../geste-schema.mjs";
import { akteurAus, alsSitzung } from "./akteure.mjs";
import { torAufloesen } from "./tore.mjs";
import { motifVergleich, gekuerzt } from "./ergebnis.mjs";
import { argumenteBauen, lesungArgumente } from "./aufrufer.mjs";
import { zustandNehmen, zustandSetzen } from "./sandkasten.mjs";
import { istGlobalDemo, setGlobalDemo } from "../../../../src/lib/storage.js";
import { PRUEFER, VOR, NACH, rufen, lesungPruefen, lesungNichtGemessen } from "./pruefer.mjs";
import { lesenPruefen, wertTrifft } from "./leser.mjs";
import { wertGleich } from "../vergleich.mjs";

const D = (iso) => new Date(`${iso}T00:00:00`);
const plusTage = (iso, n) => { const d = D(iso); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
/** « src/modules/antraege/repository.js:1628 » → le chemin seul. Le Drehbuch
 *  écrit l'endroit de la porte avec son numéro de ligne ; un numéro appartient
 *  à un arbre et vieillit, le chemin non. */
export const ortDatei = (x) => {
  const s = String(x || "").trim();
  if (!s) return null;
  const m = s.match(/^(.+?\.(?:js|jsx|mjs))(?::\d+)?$/);
  return m ? m[1] : null;
};

export const veilleVon = (tag) => plusTage(tag, -1);

/** « refus introuvable dans la source » : la fiche n'a pas cité la phrase du
 *  refus, et ce qui se juge est que le refus PARLE de ce que l'essai éprouve.
 *  07.11.2026 (M4, D-MOTIF-FANTOME-MOIS-CLOS) — l'essai se lit dans l'id du
 *  geste : un |monat-zu| éprouve le MOIS CLOS (« Monat … ist geschlossen »),
 *  et le refus du mois clos est le bon refus ; tout autre essai garde la règle
 *  du 05.11 (le refus parle du motif). */
//  07.11.2026 (verdict C.rel-m4, instrument T1) — LE MOIS ET SA CLÔTURE, SANS
//  NÉGATION. « geschlossen » seul acceptait « Ohne Grund wird nichts
//  geschlossen » (le motif, refusé AVANT le verrou), « Monat ist nicht
//  geschlossen » (l'inverse) et « Vorgang bereits abgeschlossen » (l'objet, pas
//  le mois) : un verrou de mois absent passait pour juste. Il faut le MOT du
//  mois (Monat, Lohnmonat) lié à sa clôture dans la même proposition.
// 07.11.2026 (mineur P4, C.rel-m4) : la fenêtre s'arrête aussi à la fin de phrase (. ! ?).
// 22.11.2026 (M8) : repris de coord/l4-m4-t24 (7b82f8917f), absent de 1b24 ; la borne des 40 signes y était déjà.
const MOIS_CLOS = /\b(?:lohn)?monat\b[^—:;.!?]{0,40}?\b(?:ab)?geschlossen\b|\babgeschlossene[nrs]?\s+(?:lohn)?monat|\blohnmonate?\s+abgeschlossen\b/i;
const MOIS_PAS_CLOS = /\bnicht\s+(?:mehr\s+)?(?:ab)?geschlossen\b/i;
export const refusDuMoisClos = (motif) => { const m = String(motif || ""); return MOIS_CLOS.test(m) && !MOIS_PAS_CLOS.test(m); };
export function refusSansPhrasePasst(gesteId, motif) {
  const m = String(motif || "");
  if (/\|monat-zu\|/.test(String(gesteId || ""))) return refusDuMoisClos(m);
  return /grund|begründ|begruend|motif|reason|warum/i.test(m);
}
export const beweisDatei = (aus, tag) => join(aus, `BEWEIS-BANC-${tag}.jsonl`);
export const schnappschussDatei = (aus, tag) => join(aus, `SCHNAPPSCHUSS-BANC-${tag}.json`);

/** Berlin : `new Date("2026-11-26T12:30")` doit être 12 h 30 à Berlin, pas en UTC. */
export function zeitzonePruefen() {
  const d = new Date("2026-11-26T12:30");
  if (d.getTimezoneOffset() !== -60) throw new Error(`TZ=Europe/Berlin attendu (décalage mesuré ${d.getTimezoneOffset()} min) : export TZ=Europe/Berlin`);
}

// ------------------------------------------------------------
//  Les gestes
// ------------------------------------------------------------
/** Les gestes de plusieurs dossiers, vérifiés par le schéma ; les ids restent uniques entre dossiers. */
export function gestenLaden(dirs) {
  const gesten = []; const fehler = [];
  for (const dir of [].concat(dirs)) {
    const r = liesDrehbuch(dir);
    fehler.push(...r.fehler.map((f) => `${dir} : ${f}`));
    gesten.push(...r.gesten);
  }
  const ids = new Map();
  for (const g of gesten) ids.set(g.id, (ids.get(g.id) || 0) + 1);
  for (const [id, n] of ids) if (n > 1) fehler.push(`id en double entre dossiers (${n} fois) : ${id}`);
  return { gesten, fehler };
}

/** L'ordre du jour : `uhr`, puis `nach` (un geste après ceux dont il dépend), puis l'ordre des fichiers. */
export function ordnen(gesten) {
  const liste = gesten.map((g, i) => ({ g, i })).sort((a, b) => (a.g.uhr < b.g.uhr ? -1 : a.g.uhr > b.g.uhr ? 1 : a.i - b.i)).map((x) => x.g);
  const ids = new Set(liste.map((g) => g.id));
  const fertig = new Set(); const out = [];
  let rest = liste;
  while (rest.length) {
    const naechste = rest.findIndex((g) => (g.nach || []).every((n) => !ids.has(n) || fertig.has(n)));
    const g = rest[naechste < 0 ? 0 : naechste];
    out.push(g); fertig.add(g.id);
    rest = rest.filter((x) => x !== g);
  }
  return out;
}

// ------------------------------------------------------------
//  Le monde
// ------------------------------------------------------------
/** Le monde du J0 (25.11), bâti par welt.js et kalender.js, rien de recopié. */
export async function weltJ0() {
  vi.setSystemTime(new Date(`${FENSTER.j0}T06:00`));
  await weltBauen();
  await kalenderSpielen(FENSTER.j0);
  return zustandNehmen();
}

const hash = (x) => createHash("sha256").update(JSON.stringify(x)).digest("hex").slice(0, 16);

/** L'instantané d'un état : les clefs du monde, les avis, une empreinte par clef. */
export function schnappschussBauen(tag, z, extra = {}) {
  const mem = z.mem || {};
  return {
    tag, erzeugt: new Date().toISOString(), welt: "MEM", pfad: { planung: planungBackend(), meldungen: notificationsBackend() },
    schluessel: Object.keys(mem).sort(),
    fingerabdruck: Object.fromEntries(Object.keys(mem).sort().map((k) => [k, hash(mem[k])])),
    meldungenAnzahl: (z.meldungen || []).length,
    ...extra,
    zustand: { mem, meldungen: z.meldungen || [] },
  };
}
export function schnappschussLesen(datei) {
  const s = JSON.parse(readFileSync(datei, "utf8"));
  if (!s || !s.zustand || !s.zustand.mem) throw new Error(`${datei} : instantané sans zustand.mem`);
  return s;
}

// ------------------------------------------------------------
//  Un geste
// ------------------------------------------------------------
async function wertePruefen(geste, lesen, ctx) {
  const out = [];
  for (const w of (geste.erwartet && geste.erwartet.werte) || []) {
    // La valeur se lit par son propre lecteur (`w.schirm`), sinon par le
    // lecteur de `lesen` qui attend la même valeur.
    let l = null;
    if (w.schirm) l = await lesenPruefen({ profil: w.profil || geste.akteur.profil, schirm: w.schirm, anker: w.anker || "", wert: w.wert, ref: w.ref, feld: w.feld }, ctx);
    else l = lesen.find((x) => x.soll && x.soll.wert != null && w.wert != null && wertGleich(x.soll.wert, w.wert)) || null;
    if (!l) {
      // 12.10.2026 : MÊME RÈGLE QUE POUR UNE LECTURE QUE LE GESTE NE CHIFFRE
      // PAS. Une valeur attendue qui ne nomme aucun écran (`schirm`) et qu'aucun
      // lecteur du geste ne porte n'est pas une faute du banc : elle est à
      // relire à l'écran, et le comparateur la verra OFFEN. La compter FEHLER
      // faisait rougir le joueur pour une question que le geste n'avait pas
      // posée au banc. Elle reste NOMMÉE, jamais avalée.
      out.push({ was: w.was, soll: w.wert ?? null, orakel: w.orakel || null, wert: null, ok: true,
        quelle: null, fuerEcran: true, motif: "valeur à relire à l'écran : le geste ne nomme pas l'écran qui la montre" });
      continue;
    }
    if (!l.gelesen) {
      // 12.10.2026 — « LE BANC NE SAIT PAS RELIRE » NE SE DIT QUE QUAND C'EST
      // VRAI. Un lecteur qui a TOURNÉ et n'a pas trouvé la ligne n'est pas un
      // lecteur manquant : c'est le monde qui ne porte pas cette ligne, et le
      // comparateur a une classe pour cela. Seul un écran SANS lecteur
      // (`fehlt: "leser"`) est une faute de l'outil. Mélanger les deux faisait
      // compter 50 rouges d'outil pour des lectures que le banc avait bel et
      // bien faites.
      const outil = l.fehlt === "leser";
      out.push({ was: w.was, soll: w.wert ?? null, orakel: w.orakel || null, wert: null, ok: false,
        quelle: outil ? null : l.schirm, monde: !outil, motif: l.motif });
      continue;
    }
    const ok = w.wert == null || wertTrifft(l.gelesen.wert, w.wert);
    out.push({ was: w.was, soll: w.wert ?? null, orakel: w.orakel || null, wert: l.gelesen.wert, ok, quelle: `${l.schirm}`, motif: ok ? null : `lu ${JSON.stringify(l.gelesen.wert)}` });
  }
  return out;
}

// ------------------------------------------------------------
//  UNE PREUVE DOIT POUVOIR DIRE SI ELLE EST PÉRIMÉE (13.10.2026)
// ------------------------------------------------------------
//  Né d'une question que cinq fenêtres attendaient et que personne ne pouvait
//  trancher en lisant les preuves : « combien de mes lignes de banc sont
//  périmées par rapport au Drehbuch d'aujourd'hui ? »
//
//  J'ai pu mesurer ce que mes preuves PORTENT : sur 6 783 lignes comparées au
//  Drehbuch du train 28, aucun geste n'avait disparu, 29 avaient changé de
//  PORTE, aucun d'ACTEUR ni d'HEURE, et 498 gestes n'avaient pas de ligne de
//  banc, dont 497 que le Drehbuch déclare lui-même injouables au banc.
//
//  MAIS JE N'AI PAS PU MESURER L'`eingabe`, parce que la ligne de preuve ne la
//  portait pas : elle garde `aufruf.objekt`, un résumé que l'adaptateur choisit,
//  pas l'entrée du geste. Or `eingabe` est EXACTEMENT ce que le remède de K4
//  change, et donc exactement la dimension sur laquelle la question se pose.
//  Une preuve qui ne porte pas de quoi se dater sur sa propre entrée oblige à
//  la deviner, et c'est ainsi qu'on finit par relire une sortie périmée sans le
//  savoir, ce que le bloc `herkunft` du comparateur a fermé un cran plus haut.
//
//  La ligne porte donc l'empreinte de CE QUI A ÉTÉ JOUÉ : la porte, l'acteur,
//  l'heure et l'entrée, chacune hachée à part pour qu'un relecteur voie LAQUELLE
//  a bougé, et non seulement que quelque chose a bougé.
const abdruck = (x) => createHash("sha256")
  .update(x === undefined ? "undefined" : JSON.stringify(x, Object.keys(x && typeof x === "object" ? x : {}).sort()))
  .digest("hex").slice(0, 12);

/** L'empreinte de ce que le banc a joué, champ par champ. */
export function gesteAbdruck(geste) {
  const e = geste.eingabe;
  return {
    tor: geste.tor || null,
    eingabe: e === undefined ? null : abdruck(e),
    // L'empreinte dit si la preuve est PÉRIMÉE ; le brut dit CE QUI a été
    // joué. L'une ne remplace pas l'autre : sans le brut, aucun défaut de
    // FORME d'appel n'est rejugeable après coup (K12, 15.10.2026).
    eingabeRoh: e === undefined ? null : gekuerzt(e),
    akteur: abdruck({ profil: geste.akteur && geste.akteur.profil, konto: geste.akteur && geste.akteur.konto }),
    uhr: geste.uhr || null,
  };
}

/** Joue un geste sur le monde courant ; rend sa ligne de preuve. */
export async function gesteSpielen(geste, { tag } = {}) {
  const t0 = performance.now();
  const zeile = {
    id: geste.id, tag: geste.tag, uhr: geste.uhr, quelle: geste.quelle, tor: geste.tor,
    akteur: { profil: geste.akteur.profil, konto: geste.akteur.konto }, kette: geste.kette || null, glied: geste.glied || null,
    welt: "MEM", pfad: { planung: planungBackend(), meldungen: notificationsBackend() },
    // Ce que le banc a joué, haché champ par champ : c'est ce qui permet de
    // dire si cette preuve est périmée, sans avoir à le deviner.
    gespielt: gesteAbdruck(geste),
  };
  const fertig = (verdict, motif, rest = {}) => ({ ...zeile, verdict, motif, ...rest, dauer_ms: Math.round(performance.now() - t0) });
  if (geste.banc && geste.banc.spielbar === false) return fertig("NICHT_SPIELBAR", geste.banc.motif);

  vi.setSystemTime(new Date(geste.uhr));
  let akteur;
  try { akteur = akteurAus(geste.akteur); }
  catch (e) {
    // 12.10.2026 — UN ACTEUR QUE LE MONDE NE PORTE PAS EST UN M, PAS UN ROUGE
    // D'OUTIL. La semaine 3 fait travailler M16, un homme que SES PROPRES
    // gestes embauchent ; quand ces gestes ne sont pas jouables, le monde n'a
    // pas de M16 et ses quatorze gestes du 14.12 au 16.12 n'ont personne à
    // jouer. Le banc n'y est pour rien : c'est le monde qui manque.
    if (/ne désigne aucun Mitarbeiter du monde|aucun compte/.test(e.message))
      return fertig("MONDE", e.message);
    return fertig("FEHLER", e.message);
  }
  zeile.akteur.drole = akteur.drole;
  const ctx = { tag: tag || geste.tag, akteur, geste };
  if (geste.lesung) return lesungSpielen(geste, akteur, ctx, fertig);
  const soll = geste.erwartet.ergebnis;
  const kontrollen = [];
  let ergebnis = null; let aufruf = null;

  if (geste.tor) {
    let tor;
    // 13.10.2026 — LE DREHBUCH DIT OÙ EST LA PORTE, ET JE NE L'ÉCOUTAIS PAS.
    //  Je lisais `geste.torDatei`, qu'AUCUN geste ne porte : les 2 355 gestes
    //  qui nomment l'endroit de leur porte l'écrivent sous `torOrt`, avec son
    //  numéro de ligne (« src/modules/antraege/repository.js:1628 »). Le
    //  joueur retombait donc toujours sur la recherche par convention, et
    //  quand elle échouait il rendait « porte introuvable », un rouge d'outil
    //  là où le geste avait pourtant donné l'adresse. Mesuré : 256 gestes
    //  nomment `anwesenheit.fahrtStatusMelden`, qui n'existe nulle part sous
    //  ce nom, et dont le `torOrt` pointe src/legacy/App.jsx, c'est-à-dire un
    //  composant : ces gestes se jouent à l'écran, et le motif le dit
    //  maintenant au lieu de prétendre que rien n'a été trouvé.
    try { tor = await torAufloesen(geste.tor, { torDatei: geste.torDatei || ortDatei(geste.torOrt) }); }
    catch (e) {
      // UN GESTE D'ÉCRAN N'EST PAS UNE FAUTE DE CONVERSION. Quand le nom est
      // celui d'une fonction de composant, le geste se joue à l'écran et le
      // banc le dit : NICHT_SPIELBAR avec son motif, comme pour un geste que
      // le Drehbuch déclare lui-même injouable ici. Le registre de couverture
      // y lira ce qui reste dû à l'écran, au lieu d'un rouge d'outil.
      if (e.imSchirm) return fertig("NICHT_SPIELBAR", e.message);
      // UN NOM QUI NE PEUT NOMMER AUCUNE PORTE N'EST PAS NON PLUS UNE FAUTE DE
      // MON OUTIL. « logEreignis (src/lib/verlauf.js) » (citation mal formée du
      // générateur des contrôles, deux gestes des 29 et 30.11) donne la méthode
      // « js) » : rien ne l'exportera jamais. Mon outil n'a pas échoué, il a
      // reconnu que le GESTE ne nomme pas de porte, et FEHLER dirait le
      // contraire. Le geste est injouable, avec son nom en motif, et c'est à
      // son auteur de le corriger.
      if (e.schlechterName) return fertig("NICHT_SPIELBAR", e.message);
      return fertig("FEHLER", e.message);
    }
    // La porte, dans le ctx : l'adaptateur par défaut y lit sa signature.
    ctx.tor = tor;
    const vor = await zustandNehmen();
    let built;
    try { built = await rufenBauen(geste, akteur, ctx); }
    catch (e) { return fertig("FEHLER", `l'eingabe ne se construit pas : ${e.message}`); }
    aufruf = { modus: built.modus, objekt: built.objekt || null, nachlauf: built.nachlauf ? built.nachlauf.tor : null };
    if (built.monde) return fertig("MONDE", built.monde, { aufruf });
    // L'eingabe ne dit pas ce que la porte exige : le geste retourne au lot
    // qui l'a écrit, avec son motif (aufrufer.mjs, `{ unspielbar }`).
    if (built.unspielbar) return fertig("NICHT_SPIELBAR", built.unspielbar, { aufruf });
    const k = {
      geste, akteur, tag: ctx.tag, torName: geste.tor, tor, built, vor, ctx, erwartet: soll,
      param: (name) => (geste.kontrollParameter && geste.kontrollParameter[name]) || {},
    };
    const gewollt = (geste.kontrollen || []).filter((x) => KONTROLLEN.includes(x));
    // LE GESTE D'ABORD, sur le monde tel que l'histoire l'a laissé ; puis chaque
    // essai, chacun sur une copie de l'état d'avant ou d'après, et l'état
    // d'après rendu entre deux essais : aucun essai n'en voit un autre.
    const haupt = await rufen(tor, akteur, built);
    // La frontiere du banc, pas une faute : une porte qui lit le navigateur
    // (`window`, `localStorage`) ne vit que dans l'ecran (ergebnis.mjs).
    if (haupt.art === "kein-browser")
      return fertig("NICHT_SPIELBAR", `${haupt.motif} (${tor.datei}) : ce geste se joue a l'ecran`, { aufruf });
    k.haupt = haupt;
    k.nach = await zustandNehmen();
    ergebnis = {
      erwartet: soll, erhalten: haupt.ergebnis, motif: haupt.motif || null, art: haupt.art,
      motifErwartet: geste.erwartet.motif || null, nachlauf: haupt.nachlauf || null,
      // Ce que la porte a RENDU : « ok » et « ok mais je n'ai rien fait »
      // cessent d'être le même mot.
      rueckgabe: haupt.rueckgabe === undefined ? null : haupt.rueckgabe,
    };
    for (const name of [...NACH, ...VOR].filter((x) => gewollt.includes(x))) {
      kontrollen.push(await sicher(PRUEFER[name], k, name));
      await zustandSetzen(k.nach);
      vi.setSystemTime(new Date(geste.uhr));
    }
  }

  const lesen = [];
  for (const l of geste.lesen || []) lesen.push(await lesenPruefen(l, ctx));
  const werte = await wertePruefen(geste, lesen, ctx);

  // Le jugement du geste, dans l'ordre où il se lit.
  const rest = { aufruf, ergebnis, kontrollen, lesen, werte };
  if (ergebnis && ergebnis.erhalten !== soll)
    return fertig("FAIL", `l'oracle attend « ${soll} », le banc obtient « ${ergebnis.erhalten} »${ergebnis.motif ? ` : ${ergebnis.motif}` : ""}`, rest);
  if (ergebnis && soll === "refus") {
    // 13.10.2026 — CE QUI A AGI SUR LE VERDICT SE LIT DANS LE VERDICT. Une
    // ligne qui passe du rouge au vert parce que la typographie a été
    // normalisée, et non parce qu'un lot a corrigé quelque chose, doit SE
    // VOIR : sinon on croira qu'un lot l'a fermée. Même idée que le bloc
    // `herkunft` du comparateur.
    // 05.11.2026 — « refus introuvable dans la source » N'EST PAS UN MOTIF.
    //  K4 a écrit ce libellé quand la fiche ne citait pas la phrase du refus.
    //  Le comparer mot à mot rougissait tout refus réel (51 gestes). Pour un
    //  essai sans motif, ce qui se juge est que le refus PARLE du motif.
    if (/^refus introuvable dans la source/.test(String(geste.erwartet.motif || ""))) {
      if (!refusSansPhrasePasst(geste.id, ergebnis.motif))
        return fertig("FAIL", /\|monat-zu\|/.test(String(geste.id || ""))
          ? `refus attendu sur le mois clos, obtenu un refus qui n'en parle pas : « ${ergebnis.motif} »`
          : `refus attendu sur le motif manquant, obtenu un refus qui n'en parle pas : « ${ergebnis.motif} »`, rest);
    } else {
    const v = motifVergleich(geste.erwartet.motif, ergebnis.motif);
    if (v.normalisiert.length) rest.motifNormalisiert = v.normalisiert;
    if (!v.passt)
      return fertig("FAIL", `refus attendu pour « ${geste.erwartet.motif} », obtenu « ${ergebnis.motif} »`, rest);
    }
  }
  const kFehler = kontrollen.filter((x) => x.verdict === "FAIL");
  if (kFehler.length) return fertig("FAIL", `contrôle(s) en échec : ${kFehler.map((x) => `${x.kontrolle} (${x.motif})`).join(" ; ")}`, rest);
  const ohneLeser = [...lesen.filter((x) => x.fehlt === "leser"), ...werte.filter((w) => !w.quelle && !w.ok && !w.fuerEcran)];
  if (ohneLeser.length) return fertig("FEHLER", `le banc ne sait pas relire : ${ohneLeser.map((x) => x.motif).join(" ; ")}`, rest);
  const welt = [...lesen.filter((x) => x.monde), ...werte.filter((w) => w.monde)];
  if (welt.length && !geste.tor) return fertig("MONDE", welt.map((x) => x.motif).join(" ; "), rest);
  const lFehler = [...lesen.filter((x) => !x.ok), ...werte.filter((w) => !w.ok)];
  if (lFehler.length) return fertig("FAIL", `relecture en échec : ${lFehler.map((x) => `${x.schirm || x.was} (${x.motif})`).join(" ; ")}`, rest);
  const offen = kontrollen.filter((x) => x.verdict === "NICHT_SPIELBAR").map((x) => x.kontrolle);
  return fertig("PASS", offen.length ? `vert ; contrôles non jouables au banc : ${offen.join(", ")}` : "vert", rest);
}

// ------------------------------------------------------------
//  UNE PORTE DE LECTURE, JOUÉE POUR ÊTRE MESURÉE (05.11.2026, LAUF 4 S1)
// ------------------------------------------------------------
//  Un geste `lesung` (scripts/v10/lauf4/lesungen.mjs) appelle une porte que le
//  registre range « L ». Les arguments se résolvent D'ABORD (une résolution
//  `$aus` lit le monde par une autre porte, et ce n'est pas elle qu'on mesure),
//  puis l'état est pris, la porte appelée sous la session de l'acteur, l'état
//  repris, et le juge (`lesungPruefen`) tranche. Le monde d'avant est RENDU
//  ensuite, quoi qu'il arrive : une lecture qui écrit est nommée rouge, elle ne
//  déforme pas la suite du jour.
async function lesungSpielen(geste, akteur, ctx, fertigRoh) {
  // Toute sortie SANS mesure nomme ses onze contrôles avec son motif : sinon le
  // registre lirait la ligne comme une lecture touchée, « ohne Objekt ».
  const fertig = (verdict, motif, rest = {}) => fertigRoh(verdict, motif,
    verdict === "PASS" || rest.kontrollen ? rest : { ...rest, kontrollen: lesungNichtGemessen(verdict, motif) });
  let tor;
  try { tor = await torAufloesen(geste.tor, { torDatei: geste.torDatei || ortDatei(geste.torOrt) }); }
  catch (e) {
    if (e.imSchirm || e.schlechterName) return fertig("NICHT_SPIELBAR", e.message);
    return fertig("FEHLER", e.message);
  }
  ctx.tor = tor;
  const start = await zustandNehmen();
  let built;
  try { built = await alsSitzung(akteur, () => lesungArgumente(geste.eingabe, ctx, { torAufloesen })); }
  catch (e) { await zustandSetzen(start); return fertig("FEHLER", `les arguments de la lecture ne se résolvent pas : ${e.message}`); }
  const aufruf = { modus: built.modus || "lesung", aufgeloest: built.aufgeloest || [] };
  if (built.monde || built.unspielbar) {
    await zustandSetzen(start);
    return fertig(built.monde ? "MONDE" : "NICHT_SPIELBAR", built.monde || built.unspielbar, { aufruf });
  }
  await zustandSetzen(start);
  vi.setSystemTime(new Date(geste.uhr));
  // Ce qui vit HORS du magasin (l'abonnement push de la démo, une Map du
  //  module) ne se voit pas dans l'état pris : la recette nomme alors ses
  //  TÉMOINS, des lectures relues avant et après l'appel (`zeugen`), et le
  //  geste d'amont qui pose l'objet (`vorlauf`) ou le retire ensuite
  //  (`nachher`). L'amont se joue AVANT la prise de l'état : on mesure la
  //  porte, pas sa préparation.
  const e = geste.eingabe || {};
  const nebenher = async (liste) => {
    for (const v of liste || []) {
      const t = await torAufloesen(v.tor);
      const b = await alsSitzung(akteur, () => lesungArgumente({ lesung: v.lesung || [] }, ctx, { torAufloesen }));
      if (b.args) await alsSitzung(akteur, () => t.fn(...b.args));
    }
  };
  const zeugenLesen = async () => {
    if (!(e.zeugen || []).length) return [];
    const b = await alsSitzung(akteur, () => lesungArgumente({ lesung: e.zeugen.map((z) => ({ ...z, ganz: true })) }, ctx, { torAufloesen }));
    return (b.args || []).map((x) => JSON.stringify(x === undefined ? null : x));
  };
  try { await nebenher(e.vorlauf); }
  catch (err) { await zustandSetzen(start); return fertig("FEHLER", `le geste d'amont de la lecture lève : ${err.message}`, { aufruf }); }
  const zeugenVor = await zeugenLesen();
  const vor = await zustandNehmen();
  const haupt = await rufen(tor, akteur, { args: built.args });
  const nach = await zustandNehmen();
  const zeugenNach = await zeugenLesen();
  try { await nebenher(e.nachher); } catch { /* le ménage ne change pas la mesure */ }
  await zustandSetzen(start);
  vi.setSystemTime(new Date(geste.uhr));
  const zeugen = (e.zeugen || []).map((z, i) => ({ tor: z.$aus, vor: zeugenVor[i], nach: zeugenNach[i] }));
  if (haupt.art === "kein-browser")
    return fertig("NICHT_SPIELBAR", `${haupt.motif} (${tor.datei}) : cette lecture se joue a l'ecran`, { aufruf });
  const u = lesungPruefen({ vor, nach, haupt, wirkung: e.wirkung || null, zeugen });
  return fertig(u.verdict, u.motif, {
    aufruf,
    ergebnis: { erwartet: "ok", erhalten: haupt.ergebnis, motif: haupt.motif || null, art: haupt.art,
      rueckgabe: haupt.wert === undefined ? null : gekuerzt(haupt.wert, 400) },
    kontrollen: u.kontrollen, lesung: u.messung, lesen: [], werte: [],
    weltZurueck: "porte de lecture : le monde d'avant l'appel est rendu, mesure faite",
  });
}

const rufenBauen = (geste, akteur, ctx) => alsSitzung(akteur, () => argumenteBauen(geste.tor, geste.eingabe, ctx));

/** Un essai qui lève devient un FAIL nommé, jamais un banc qui s'arrête. */
async function sicher(fn, k, name) {
  try { return await fn(k); }
  catch (e) {
    try { await zustandSetzen(k.nach || k.vor); } catch { /* l'état se rend au geste suivant */ }
    return { kontrolle: name, verdict: "FAIL", stand: null, motif: `l'essai a levé : ${e.message}`, mesure: null };
  }
}

// ------------------------------------------------------------
//  Un jour
// ------------------------------------------------------------
/**
 * Joue un jour. `dirs` : dossier(s) de gestes (ou `gesten`, une liste déjà
 * lue, vérifiée par le schéma) ; `aus` : dossier des preuves
 * (BEWEIS-BANC-*, SCHNAPPSCHUSS-BANC-*). Le monde de départ : `start` (un
 * état), sinon l'instantané de la veille dans `aus`, sinon le J0 si le jour
 * est le premier de la fenêtre. Rend { tag, zeilen, summe, dauer_ms, ... }.
 */
export async function tagSpielen({ tag, dirs = [], gesten: liste = null, aus, start = null, schreiben = true }) {
  zeitzonePruefen();
  const t0 = performance.now();
  const { gesten, fehler } = liste ? { gesten: liste, fehler: liste.flatMap((g, i) => pruefeGeste(g, `gesten#${i}`)) } : gestenLaden(dirs);
  if (fehler.length) throw new Error(`gestes non conformes (${fehler.length}) : ${fehler.slice(0, 5).join(" ; ")}`);
  const veille = veilleVon(tag);
  let herkunft;
  if (start) { await zustandSetzen(start); herkunft = "état fourni"; }
  else if (existsSync(schnappschussDatei(aus, veille))) {
    await zustandSetzen(schnappschussLesen(schnappschussDatei(aus, veille)).zustand);
    herkunft = `SCHNAPPSCHUSS-BANC-${veille}.json`;
  } else if (veille === FENSTER.j0) {
    const z = await weltJ0();
    if (schreiben) { mkdirSync(aus, { recursive: true }); writeFileSync(schnappschussDatei(aus, veille), JSON.stringify(schnappschussBauen(veille, z, { herkunft: "weltBauen + kalenderSpielen(J0)" })) + "\n"); }
    herkunft = "J0 : weltBauen + kalenderSpielen(2026-11-25)";
  } else throw new Error(`l'instantané de la veille manque : ${schnappschussDatei(aus, veille)}`);
  const tStart = performance.now();

  const zeilen = [];
  for (const g of ordnen(gesten.filter((x) => x.tag === tag))) {
    // 05.11.2026 — LE MONDE JETABLE, POUR DE VRAI. Les portes destructrices
    //  (DESTRUKTIV_ECRAN_FINAL_REIHE : remise à zéro des tableaux de bord,
    //  purge des journaux, départs…) sont jouées au banc à leur jour pour leurs
    //  contrôles, « monde jetable » disait la fiche. Mais le monde du banc se
    //  CHAÎNE : le 27.11, dashboardsZuruecksetzen vidait state:koordination, et
    //  tous les gestes suivants de la coordination tombaient sur « nicht
    //  gefunden ». Le geste destructeur est donc joué, jugé, relu — puis le
    //  monde d'avant lui est rendu à la suite du jour.
    const destruktiv = DESTRUKTIV_ECRAN_FINAL_REIHE.includes(g.tor) && g.tag !== DESTRUKTIV_ECRAN_FINAL_TAG;
    const vorher = destruktiv ? await zustandNehmen() : null;
    zeilen.push(await gesteSpielen(g, { tag }));
    if (vorher) { await zustandSetzen(vorher); zeilen[zeilen.length - 1].weltZurueck = "porte destructrice : le monde d'avant le geste est rendu à la suite du jour"; }
    // 05.11.2026 — LE MODE DÉMO GLOBAL NE FUIT PLUS D'UN GESTE À L'AUTRE. Le
    //  Master qui active la démo (modules/demo/global.js) bascule le magasin
    //  sur les clés « demo:* » ; le banc ne le rendait qu'au prochain
    //  `zustandSetzen`. D'ici là, chaque geste écrivait sous « demo: », et ses
    //  objets étaient invisibles au monde réel (vt2609-av-m01-vorschuss, et le
    //  reste de la journée). Le geste de démo est joué et jugé ; le monde réel
    //  reprend la main pour le suivant.
    if (istGlobalDemo()) { setGlobalDemo(false); zeilen[zeilen.length - 1].demoAus = "le mode démo global allumé par ce geste est éteint avant le geste suivant"; }
  }
  vi.setSystemTime(new Date(`${tag}T23:59`));
  const ende = await zustandNehmen();
  const summe = {};
  for (const z of zeilen) summe[z.verdict] = (summe[z.verdict] || 0) + 1;
  const dauer = { aufbau_ms: Math.round(tStart - t0), gesten_ms: Math.round(performance.now() - tStart), gesamt_ms: Math.round(performance.now() - t0) };
  if (schreiben) {
    mkdirSync(aus, { recursive: true });
    writeFileSync(beweisDatei(aus, tag), zeilen.map((z) => JSON.stringify(z)).join("\n") + (zeilen.length ? "\n" : ""));
    writeFileSync(schnappschussDatei(aus, tag), JSON.stringify(schnappschussBauen(tag, ende, { herkunft, gesten: zeilen.length, summe, dauer })) + "\n");
  }
  return { tag, herkunft, zeilen, summe, dauer, ende, memSchluessel: Object.keys(MEM).length };
}
