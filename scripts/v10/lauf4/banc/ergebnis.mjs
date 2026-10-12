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
    if (wert.fehler && wert.ok === undefined && !wert.id) return { ergebnis: "refus", motif: text(wert.fehler), wert, art: "fehler" };
  }
  return { ergebnis: "ok", motif: null, wert, art: "ok" };
}

/** Appelle une porte et lit son issue ; ne lève jamais. */
export async function aufrufen(fn, args) {
  const t0 = performance.now();
  try {
    const wert = await fn(...args);
    return { ...ergebnisLesen(wert, null), dauer_ms: Math.round(performance.now() - t0) };
  } catch (e) {
    return { ...ergebnisLesen(null, e), dauer_ms: Math.round(performance.now() - t0) };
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
export function motifPasst(erwartet, erhalten) {
  if (!erwartet) return true;
  const e = String(erwartet);
  const m = e.match(/^\/(.+)\/([a-z]*)$/);
  if (m) return new RegExp(m[1], m[2]).test(String(erhalten || ""));
  const ist = String(erhalten || "").toLowerCase();
  const soll = e.toLowerCase();
  if (ist.includes(soll)) return true;
  if (!/\{[^}]*\}/.test(soll)) return false;
  // Le gabarit devient un joker, et le reste de la phrase est pris au mot.
  const muster = soll.split(/\{[^}]*\}/).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[\\s\\S]*?");
  return new RegExp(muster).test(ist);
}

/** Un refus dit-il une collision de version ? (STALE VERSION/CAS) */
export const istKollisionsMotif = (r) => !!r && r.ergebnis === "refus"
  && (r.art === "kollision" || /kollision|veraltet|konflikt|zwischenzeitlich|inzwischen|geändert|neu laden|stale/i.test(r.motif || ""));
