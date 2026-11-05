// ============================================================
//  LAUF 4 · LE BANC · ACCEPTÉ OU REFUSÉ, ET POURQUOI (Wortlaut 540).
//
//  Une porte de la maison dit non de plusieurs façons, relevées dans le code
//  le 11.10.2026 ; le banc les lit toutes et rend une seule forme :
//  { ergebnis: "ok" | "refus", motif, wert }.
//    · l'exception (la forme dominante) : la garde de droit
//      (src/lib/torwache.js:80, « Keine Berechtigung… », promesse rejetée
//      par `mitWache` :106, ou levée dans `sSeriell`, src/lib/storage.js:1558),
//      le mois clos (« Monat … ist geschlossen », material/repository.js:167),
//      le motif manquant (« Grund ist Pflicht »), la collision de version
//      (`.kollision = true`, storage.js:685) ;
//    · `{ refus: { code, text } }` (datencenter/registerRepository.js:271,
//      auditMappe.js:80) ;
//    · `{ ok: false, fehler | grund }` (verlauf/repository.js:152,
//      chat/repository.js:122) ;
//    · `{ ok: false, konflikt | datumFehler | doppelt }` (abwesenheit/repository.js:106) ;
//    · `{ verboten: grund }` (chat/repository.js:222), `{ verweigert: true }`
//      (ln/repository.js:104), `{ fehler: "…" }` sans `ok` (chat/repository.js:817).
//  Une non-opération idempotente (`false`, `{ schon: true }`) n'est PAS un
//  refus : la porte a dit « c'est déjà fait », et c'est ce qu'IDEMPOTENCE
//  attend d'elle.
// ============================================================

const text = (x) => (x == null ? "" : typeof x === "string" ? x : x.text || x.message || x.code || JSON.stringify(x));

// ------------------------------------------------------------
//  UN REFUS PORTE SON LIBELLÉ **ET** SA RAISON (12.10.2026)
// ------------------------------------------------------------
//  Deux modules de la maison enveloppent le refus de la garde de matrice dans
//  leur propre vocabulaire : `nichtkonformitaeten.js:896` et
//  `dokument/ablage.js:1986` écrivent `verweigert: (grund) => refus(
//  "keine_berechtigung", { grund })`. Le libellé devient générique
//  (« Keine Berechtigung für diesen Schritt. ») mais la RAISON précise de la
//  garde voyage avec, sous `grund` : « Keine Berechtigung: Rolle „Statistiker“
//  darf im Bereich „Nichtkonformität abschließen“ nicht schreiben ».
//
//  Mon lecteur ne prenait que `text` et jetait `grund`. Les gestes de
//  couverture de K10 citent, eux, la phrase de la garde (celle que
//  `torWache` fabrique, torwache.js:80) : 644 gestes des 28 jours
//  rougissaient « refus attendu pour X, obtenu Y » alors que l'app disait
//  bel et bien X, deux champs plus loin. La maison passe la raison ; le banc
//  la lit désormais, et le motif porte les deux formulations, séparées par
//  « · », pour qu'un geste qui cite l'une OU l'autre se reconnaisse.
// ------------------------------------------------------------
function refusText(x) {
  if (x == null || typeof x === "string") return text(x);
  const teile = [x.text || x.message || null, x.grund || x.begruendung || null, x.code || null]
    .map((t) => (t == null ? "" : String(t).trim()))
    .filter(Boolean);
  const eindeutig = [...new Set(teile)];
  return eindeutig.length ? eindeutig.join(" · ") : text(x);
}

// ------------------------------------------------------------
//  UNE PORTE QUI LIT LE NAVIGATEUR NE SE JOUE PAS AU BANC (12.10.2026)
// ------------------------------------------------------------
//  `backendFlag.setzeReadFrom` et `backendFlag.setzeRollenV2` ecrivent le
//  choix du lecteur dans `window.localStorage` : hors navigateur, elles levent
//  « window is not defined ». Ce n'est NI un refus de la maison (aucune garde
//  n'a parle) NI une faute de conversion : c'est la frontiere du banc. Le dire
//  est plus utile que de compter un FAIL : le registre de couverture y lit ce
//  que l'ecran reste seul a pouvoir jouer.
//  La reconnaissance tient a la FORME de l'exception — une ReferenceError sur
//  un global du navigateur — et non a un nom de porte recopie : toute porte
//  qui en lira un demain sera rangee de meme.
// ------------------------------------------------------------
const BROWSER_GLOBAL = /^(window|document|localStorage|sessionStorage|navigator|location|indexedDB) is not defined$/;
/** Le global du navigateur qu'une exception reclame, ou null. */
export function browserGlobal(e) {
  if (!e || e.name !== "ReferenceError") return null;
  const m = BROWSER_GLOBAL.exec(String(e.message || ""));
  return m ? m[1] : null;
}

/** Le motif d'une exception levée par une porte. */
export function motifAusFehler(e) {
  if (!e) return "";
  const m = e.message || String(e);
  return e.kollision ? `Kollision : ${m}` : m;
}

/** Lit la valeur rendue par une porte (ou l'exception levée). */
export function ergebnisLesen(wert, fehler) {
  if (fehler) {
    const g = browserGlobal(fehler);
    if (g) return { ergebnis: "refus", motif: `cette porte lit « ${g} » : elle ne vit que dans le navigateur`, wert: null, art: "kein-browser" };
    return { ergebnis: "refus", motif: motifAusFehler(fehler), wert: null, art: fehler.kollision ? "kollision" : "exception" };
  }
  if (wert && typeof wert === "object" && !Array.isArray(wert)) {
    if (wert.refus) return { ergebnis: "refus", motif: refusText(wert.refus), wert, art: "refus" };
    // 12.10.2026 — `{ leer: true }` EST UN REFUS. La règle du vide
    // (chat/repository.js:143, « A5 ») dit non à un message sans texte, et
    // n'écrit rien. Lu comme un « ok », il faisait passer pour joué un geste
    // dont RIEN n'était parti : c'est ainsi que trois envois de chat du 26.11
    // ont compté PASS alors que le fil était resté muet (l'appel recevait un
    // seul objet là où la porte prend `(konvId, msg)`).
    if (wert.leer === true) return { ergebnis: "refus", motif: "message vide : la règle du vide refuse l'envoi", wert, art: "leer" };
    if (wert.verboten) return { ergebnis: "refus", motif: refusText(wert.verboten), wert, art: "verboten" };
    if (wert.verweigert === true) return { ergebnis: "refus", motif: text(wert.grund || wert.fehler || "verweigert"), wert, art: "verweigert" };
    if (wert.ok === false) {
      const grund = wert.fehler || wert.grund || wert.error
        || (wert.konflikt && "Konflikt") || (wert.datumFehler && `Datum : ${text(wert.datumFehler)}`)
        || (wert.doppelt && "doppelt") || "ok: false";
      return { ergebnis: "refus", motif: text(grund), wert, art: "ok-false" };
    }
    // 05.11.2026 — UNE LISTE D'ÉCHECS VIDE N'EST PAS UN ÉCHEC : monatArchivieren
    // rend `{ archiviert, fehler: [] }` quand chaque Abteilung est rangée, et le
    // banc lisait « refus : [] » (06.12). Une liste NON vide reste un refus.
    if (wert.fehler && !(Array.isArray(wert.fehler) && !wert.fehler.length) && wert.ok === undefined && !wert.id) return { ergebnis: "refus", motif: text(wert.fehler), wert, art: "fehler" }; if (wert.still === true && wert.gesetzt === false) return { ergebnis: "still", motif: null, wert, art: "still" };   // r35 (28.10.2026, Inhaber) : la porte SILENCIEUSE (R3.3 P2) sautée sans le droit, rien écrit — ni un ok, ni un refus
  }
  return { ergebnis: "ok", motif: null, wert, art: "ok" };
}

/** Appelle une porte et lit son issue ; ne lève jamais. */
// ------------------------------------------------------------
//  CE QUE LA PORTE A RENDU (15.10.2026, correctif ② du lot K2)
// ------------------------------------------------------------
//  `ergebnisLesen` tire de la valeur rendue un « ok » ou un « refus » et
//  JETTE la valeur. Deux lots s'y sont cassé les dents le même soir : M4
//  cherchait à distinguer « la porte a REFUSÉ » de « la porte a SAUTÉ »
//  (`anzahl: 0`, la ligne dans `uebersprungen`), K12 cherchait la forme de
//  l'appel. Ni l'une ni l'autre ne pouvait le faire SUR PREUVE : il fallait
//  rejouer. Le faux vert de `zurueckziehenAlle` — « ok » avec
//  `{ entfernt: 0 }`, c'est-à-dire rien retiré — était invisible dans le
//  relevé qui l'avait pourtant produit.
//
//  On garde donc la valeur, BRUTE et BORNÉE. Brute et non résumée en un
//  drapeau « sauté » : un drapeau demande à l'instrument de JUGER au moment
//  où il mesure, et c'est exactement ce que cette nuit a payé trois fois.
//  Le brut ne juge rien et se relit dans six mois.
// ------------------------------------------------------------
export const BORNE = 2000;
/** Une valeur rendue lisible et bornée. Dit toujours qu'elle a été coupée :
 *  un relevé tronqué en silence est pire qu'un relevé absent, parce qu'on le
 *  lit comme complet. */
export function gekuerzt(wert, borne = BORNE) {
  if (wert === undefined) return null;
  let txt;
  try { txt = JSON.stringify(wert); }
  catch { txt = String(wert); }
  if (txt === undefined) txt = String(wert);
  if (txt.length <= borne) { try { return JSON.parse(txt); } catch { return txt; } }
  return { gekuerzt: true, laenge: txt.length, anfang: `${txt.slice(0, borne)}… (coupé)` };
}

export async function aufrufen(fn, args) {
  const t0 = performance.now();
  try {
    const wert = await fn(...args);
    return { ...ergebnisLesen(wert, null), rueckgabe: gekuerzt(wert), dauer_ms: Math.round(performance.now() - t0) };
  } catch (e) {
    return { ...ergebnisLesen(null, e), rueckgabe: null, dauer_ms: Math.round(performance.now() - t0) };
  }
}

/**
 * Le motif obtenu dit-il le motif attendu ? Mot à mot, par expression
 * « /…/i », ou avec les TROUS que le geste laisse dans la phrase de l'app.
 *
 * 12.10.2026 — UN GABARIT DANS UNE CITATION EST UN TROU, PAS UNE LETTRE. Des
 * gestes citent la phrase de la maison en y laissant sa variable :
 * « Büro-Monat {monat} ist bereits geschlossen. » L'app dit « Büro-Monat
 * 2026-10 ist bereits geschlossen. » : la même phrase, le trou rempli. Exiger
 * les accolades mot pour mot faisait rougir un geste qui citait JUSTE. Un
 * `{…}` vaut donc « n'importe quoi ici », et le reste de la phrase doit
 * correspondre exactement : le trou ne dispense de rien d'autre.
 */
// ------------------------------------------------------------
//  LA TYPOGRAPHIE N'EST PAS UN FAIT DE L'APP, LE CODE DE REFUS L'EST (13.10.2026)
// ------------------------------------------------------------
//  Décision de la coordination, mesurée par K3 : neuf des 424 lignes de son
//  classement sont rouges pour UN CARACTÈRE. Un geste attend « Grund ist
//  Pflicht - … » avec un trait d'union de clavier, l'app écrit « Grund ist
//  Pflicht — … » avec un cadratin. Après normalisation, quatre libellés sont
//  identiques (lohnRepository.freigabeZuruecknehmen,
//  sonstigeAntraegeRepository.checkinKorrigieren,
//  fahrgemeinschaftenRepository.mitfahrtAbsagen, lnRepository.entfernen) et
//  cinq sont contenus l'un dans l'autre. La garde est bonne, le message est
//  bon, seule la comparaison échouait.
//
//  LA FRONTIÈRE, ET ELLE EST DE K3 : un juge qui normalise un LIBELLÉ n'a pas
//  à normaliser `fensterAbgelaufen`. Un libellé est une phrase pour un homme,
//  et sa ponctuation est au typographe ; un CODE de refus est un fait de
//  l'app, et un caractère y change l'identité. La comparaison reste donc
//  sévère au caractère sur les codes, segment par segment : mon `refusText`
//  joint « libellé · raison · code » par « · », et chaque segment est jugé
//  selon ce qu'il EST.
//
//  CE QUI EST NORMALISÉ, et rien de plus : les tirets de toute longueur
//  (-, ‑, ‒, –, —, ―) ramenés au trait d'union, les espaces de toute sorte
//  (insécable, fine, tabulation) ramenés à une espace simple, les guillemets
//  de toute famille („ " « » ‚ ' ' ") ramenés au guillemet droit, et les
//  références de source collées dans le texte (« (src/modules/x.js:12) »,
//  « [planung.js:917] ») retirées, parce qu'un numéro de ligne appartient à un
//  arbre et pas au message.
const TIRETS = /[\u2010-\u2015\u2212\u2043-]/g;
const ESPACES = /[\s\u00a0\u2000-\u200b\u202f\u205f\u3000]+/g;
const ANFUEHRUNG = /[\u201a\u201b\u201c\u201d\u201e\u201f\u2039\u203a\u00ab\u00bb\u2018\u2019"'`]/g;
const QUELLENHINWEIS = /[([]\s*[\w./-]+\.(?:js|jsx|mjs|json)(?::\d+(?:-\d+)?)?\s*[)\]]/g;
/** Un CODE de refus : un seul mot, en serpent ou en chameau, sans espace.
 *  « unbekanntes_dokument », « fensterAbgelaufen », « ohne_ziel ». */
const IST_CODE = /^[a-z][a-z0-9]*(?:[_-][a-z0-9]+)*$|^[a-z][a-zA-Z0-9]*$/;

/** La typographie d'un libellé, ramenée à sa forme nue. */
export function typografieNorm(x) {
  return String(x == null ? "" : x)
    .normalize("NFC")
    .replace(QUELLENHINWEIS, " ")
    .replace(TIRETS, "-")
    .replace(ANFUEHRUNG, "\"")
    .replace(ESPACES, " ")
    .trim()
    .toLowerCase();
}

/** Les segments d'un motif, tels que `refusText` les a joints. */
const segmente = (x) => String(x == null ? "" : x).split("·").map((t) => t.trim()).filter(Boolean);

export function motifPasst(erwartet, erhalten) {
  return motifVergleich(erwartet, erhalten).passt;
}

/**
 * Le motif obtenu dit-il le motif attendu ? Mot à mot, par expression
 * « /…/i », ou avec les TROUS que le geste laisse dans la phrase de l'app.
 * Rend aussi CE QUI A AGI sur le verdict : `normalisiert` nomme les segments
 * que la typographie a rapprochés, pour qu'une ligne qui passe du rouge au
 * vert sans que personne n'ait rien corrigé se VOIE dans le verdict. C'est la
 * même idée que le bloc `herkunft` du comparateur : ce qui a agi sur le
 * jugement doit être lisible dans le jugement.
 *
 * 12.10.2026 — UN GABARIT DANS UNE CITATION EST UN TROU, PAS UNE LETTRE. Des
 * gestes citent la phrase de la maison en y laissant sa variable :
 * « Büro-Monat {monat} ist bereits geschlossen. » L'app dit « Büro-Monat
 * 2026-10 ist bereits geschlossen. » : la même phrase, le trou rempli. Exiger
 * les accolades mot pour mot faisait rougir un geste qui citait JUSTE. Un
 * `{…}` vaut donc « n'importe quoi ici », et le reste de la phrase doit
 * correspondre exactement : le trou ne dispense de rien d'autre.
 */
export function motifVergleich(erwartet, erhalten) {
  if (!erwartet) return { passt: true, normalisiert: [] };
  const e = String(erwartet);
  const m = e.match(/^\/(.+)\/([a-z]*)$/);
  if (m) return { passt: new RegExp(m[1], m[2]).test(String(erhalten || "")), normalisiert: [] };

  // ① UN CODE SE JUGE AVANT TOUT LE RESTE, et c'est mon propre témoin qui l'a
  // imposé. La règle par sous-chaîne qui existait ici était DÉJÀ trop lâche
  // sur les codes : « … · unbekanntes_dokument » est une sous-chaîne de
  // « … · unbekanntes_dokumente », donc un code voisin d'une lettre passait
  // pour le même code, bien avant qu'on parle de typographie. Le segment de
  // code doit donc se retrouver AU CARACTÈRE, et cette exigence passe la
  // première : une règle permissive placée avant une règle sévère annule la
  // sévère.
  const sollSeg = segmente(e);
  const istSeg = segmente(erhalten);
  const codes = sollSeg.filter((x) => IST_CODE.test(x));
  for (const c of codes) if (!istSeg.includes(c)) return { passt: false, normalisiert: [] };

  // ② LA RÈGLE D'AVANT, PRISE AU MOT : si elle passe, rien n'a été normalisé,
  // et le verdict ne doit pas se mettre à parler de typographie pour rien.
  const istBrut = String(erhalten || "").toLowerCase();
  const sollBrut = e.toLowerCase();
  const gabarit = (soll, ist) => {
    if (!/\{[^}]*\}/.test(soll)) return false;
    const muster = soll.split(/\{[^}]*\}/).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[\\s\\S]*?");
    return new RegExp(muster).test(ist);
  };
  if (istBrut.includes(sollBrut) || gabarit(sollBrut, istBrut)) return { passt: true, normalisiert: [] };

  // ③ LES LIBELLÉS, TYPOGRAPHIE NORMALISÉE. Chaque segment attendu qui n'est
  // pas un code doit se retrouver dans l'obtenu, une fois les deux ramenés à
  // leur forme nue.
  const libelles = sollSeg.filter((x) => !IST_CODE.test(x));
  if (!libelles.length) return { passt: codes.length > 0, normalisiert: codes.length ? ["code seul, au caractère"] : [] };
  const istNorm = typografieNorm(erhalten);
  const agi = [];
  for (const l of libelles) {
    const lNorm = typografieNorm(l);
    if (!lNorm) continue;
    if (istNorm.includes(lNorm) || gabarit(lNorm, istNorm)) { agi.push(l); continue; }
    return { passt: false, normalisiert: [] };
  }
  return { passt: true, normalisiert: agi };
}

/** Un refus dit-il une collision de version ? (STALE VERSION/CAS) */
export const istKollisionsMotif = (r) => !!r && r.ergebnis === "refus"
  && (r.art === "kollision" || /kollision|veraltet|konflikt|zwischenzeitlich|inzwischen|geändert|neu laden|stale/i.test(r.motif || ""));
