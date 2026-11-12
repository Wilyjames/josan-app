// ============================================================
//  LOT I · 02.10.2026 — LES VEILLES ET LES RELANCES DU JOSAN-ASSISTENT.
//  (Concept v4, §5 points 4 et 5 ; §7 « trois états partout » ; §8.)
//
//  le propriétaire, dans le concept : « Il veille. "Sag mir, wenn der LN von Hanau da
//  ist." Il surveille et vient chercher la personne par la cloche. » Et :
//  « Il relance. Un travail préparé et pas confirmé depuis un jour revient
//  dans le briefing. »
//
//  ────────────────────────────────────────────────────────────────────
//  CE QUE CE FICHIER EST, ET CE QU'IL N'EST PAS.
//
//  Il est la RÈGLE, et rien d'autre. Il ne lit aucun magasin de la maison, il
//  n'émet aucune cloche, il n'ouvre aucune porte : le stockage de l'appareil
//  lui est INJECTÉ (`speicher`, comme `gedaechtnis.js`), ce que le monde
//  montre lui est INJECTÉ (`beobachtungen`), et la liste des travaux lui est
//  INJECTÉE (`auftraege`, écrite par la fenêtre 5). Il rend des objets ; c'est
//  l'hôte qui les fait passer par la porte des cloches.
//
//  C'est la leçon du veilleur de l'Unterkunft (clause 322) : le calcul qui
//  vivait dans un rendu ne s'exécutait que si quelqu'un ouvrait un écran.
//  Une règle qui n'appelle personne et que personne n'appelle est un
//  déclencheur manquant ; une règle PURE, elle, se branche où l'on veut et se
//  joue sans navigateur.
//
//  ────────────────────────────────────────────────────────────────────
//  TROIS ÉTATS, DEUX FOIS.
//
//  ① Ceux de la LECTURE, comme partout dans la maison : `null` = le stockage
//     n'a pas répondu, `[]` = lu et vide, liste = lu. Une veille illisible ne
//     se dit jamais « aucune veille ».
//  ② Ceux de la VEILLE elle-même : `offen`, `eingetreten`, `zurueckgezogen`.
//     Une veille ne s'efface pas. Elle change d'état, et elle garde ce
//     qu'elle a vu : effacer reviendrait à faire disparaître la raison pour
//     laquelle quelqu'un a été dérangé, ou ne l'a pas été.
//
//  ET ELLE NE SONNE QU'UNE FOIS. `gemeldet` passe à `true` quand l'hôte a
//  émis la cloche ; une veille déjà annoncée ne redemande pas l'attention de
//  quelqu'un à chaque passage. C'est le défaut que la maison connaît sous le
//  nom de « la cloche qui affirme un fait qui n'est plus vrai », pris par
//  l'autre bout.
//
//  UNE SOURCE NON LUE NE CONCLUT RIEN. Si l'observation d'une famille de
//  faits n'a pas abouti, la veille reste ouverte ET le tour le NOMME
//  (`nichtGelesen`). Sans cela, « rien n'est arrivé » et « je n'ai pas pu
//  regarder » se diraient du même silence.
// ============================================================

/** Les trois états d'une veille. Elle ne se détruit pas : elle se range. */
export const WACHE_STAND = Object.freeze({
  OFFEN: "offen",
  EINGETRETEN: "eingetreten",
  ZURUECKGEZOGEN: "zurueckgezogen",
});

export const WACHE_STAENDE = Object.freeze(Object.values(WACHE_STAND));

/** La clé de l'appareil. Elle rejoint `josan:assistent:verlauf` et
 *  `…:favoriten` : l'historique, les favoris ET les veilles sont à la
 *  personne (concept §7), sur CET appareil, jamais envoyés. */
export const WACHEN_KEY = "josan:assistent:veilles";

/** Un garde-fou de taille, comme l'historique. Une liste sans fin finirait
 *  par ne plus être relue par personne. */
export const WACHEN_MAX = 40;

/** Les niveaux d'engagement qu'une relance concerne, concept §5.5 : « un
 *  travail PRÉPARÉ et pas confirmé ». Un travail qu'on a seulement montré
 *  n'attend rien de personne ; un travail déjà exécuté non plus. Le choix est
 *  ici, nommé, pour qu'il se change en un mot. */
export const RELANCE_STUFEN = Object.freeze(["vorbereiten"]);

/** Le délai du concept : « depuis un jour ». */
export const RELANCE_FRIST_STUNDEN = 24;

const txt = (v) => (v == null ? "" : String(v)).replace(/\s+/g, " ").trim();
const iso = (v) => {
  const t = txt(v);
  if (!t) return "";
  const d = new Date(t);
  return isNaN(d.getTime()) ? "" : d.toISOString();
};

// ------------------------------------------------------------
//  ① LE MAGASIN DE L'APPAREIL — injecté, jamais importé.
// ------------------------------------------------------------
/** Les veilles de cet appareil. `null` quand le stockage ne répond pas ou
 *  rend autre chose qu'une liste ; `[]` quand il a répondu et qu'il n'y a
 *  rien. Les deux ne se disent pas de la même façon. */
export function wachenLesen(speicher) {
  if (!speicher || typeof speicher.getItem !== "function") return null;
  let roh;
  try { roh = speicher.getItem(WACHEN_KEY); } catch { return null; }
  if (roh == null || roh === "") return [];
  try {
    const v = JSON.parse(roh);
    return Array.isArray(v) ? v.filter(Boolean) : null;
  } catch { return null; }
}

function wachenSchreiben(speicher, liste) {
  if (!speicher || typeof speicher.setItem !== "function") return false;
  try { speicher.setItem(WACHEN_KEY, JSON.stringify(liste)); return true; } catch { return false; }
}

/** L'identité d'une veille : ce qu'elle surveille, pas le moment où on l'a
 *  posée. Demander deux fois la même chose ne crée pas deux veilles — et
 *  c'est la même doctrine que la clé d'un candidat de l'Unterkunft. */
export const wacheSchluessel = (w) => {
  const o = w || {};
  const ziel = o.ziel && typeof o.ziel === "object" ? o.ziel : (txt(o.ziel) ? { ziel: txt(o.ziel) } : {});
  const teile = Object.keys(ziel).sort().map((k) => `${k}=${txt(ziel[k])}`);
  return [txt(o.art), ...teile].join("|");
};

/** Une veille neuve, ou `null` si elle ne dit pas ce qu'elle surveille.
 *
 *  LE TEXTE DE LA PERSONNE EST GARDÉ MOT POUR MOT. Une veille doit pouvoir se
 *  relire dans les mots de celui qui l'a posée : « Sag mir, wenn der LN von
 *  Hanau da ist ». Le résumer serait déjà l'interpréter. */
export function wacheNeu({ text = "", art = "", ziel = null, sprache = "de", jetzt = null } = {}) {
  const a = txt(art);
  if (!a) return null;
  //  AUDIT-2 S5 (07.11) : un `ziel` CHAÎNE (« Hanau ») devenait `{}`, et la
  //  veille « LN Hanau » prenait l'id de « LN Köln » (`ln|`) : la seconde
  //  avalait la première. Une chaîne reste ce qu'elle dit.
  const z = ziel && typeof ziel === "object" ? { ...ziel }
    : (txt(ziel) ? { ziel: txt(ziel) } : {});
  const w = {
    id: "", text: txt(text), art: a, ziel: z,
    sprache: txt(sprache) || "de",
    stand: WACHE_STAND.OFFEN,
    seit: iso(jetzt) || new Date().toISOString(),
    geprueft: null,          // jamais regardée encore : ce n'est pas « rien vu »
    gesehen: null,           // ce qu'elle a vu, quand elle s'est réalisée
    am: null,                // quand elle s'est réalisée
    grund: "",               // pourquoi elle a été retirée
    gemeldet: false,         // la cloche n'est pas encore partie
  };
  w.id = wacheSchluessel(w);
  return w;
}

/** Pose une veille. Une veille OUVERTE sur le même objet n'est pas doublée :
 *  elle est rendue telle quelle, comme la porte d'un dépôt refuse un doublon.
 *  Une veille close sur le même objet, elle, se rouvre : la question peut se
 *  reposer, et son histoire ne s'écrase pas, elle se remplace par la neuve.
 *
 *  Rend la liste neuve, ou `null` quand on n'a pas pu lire : on n'écrase pas
 *  ce qu'on n'a pas lu. */
export function wacheMerken(speicher, wache) {
  const alt = wachenLesen(speicher);
  if (alt === null || !wache || !txt(wache.art)) return null;
  const s = wacheSchluessel(wache);
  const offenDa = alt.find((w) => wacheSchluessel(w) === s && w.stand === WACHE_STAND.OFFEN);
  if (offenDa) return alt;
  const neu = [{ ...wache, id: s }, ...alt.filter((w) => wacheSchluessel(w) !== s)]
    .slice(0, WACHEN_MAX);
  return wachenSchreiben(speicher, neu) ? neu : null;
}

/** Les motifs de refus, pour que celui qui lit un `null` sache lequel.
 *  Un refus exige son motif. */
export const WACHE_REFUS = Object.freeze({
  NICHT_GELESEN: "nicht_gelesen",
  UNBEKANNT: "unbekannt",
  UNBEKANNTER_STAND: "unbekannter_stand",
  GRUND_FEHLT: "grund_fehlt",
  SCHON_ERLEDIGT: "schon_erledigt",
});

/** Range une veille, et refuse ce qui n'a pas de sens :
 *   · un état qui n'existe pas ;
 *   · un retrait sans motif (on ne retire pas une veille « parce que ») ;
 *   · une veille déjà close — elle ne se re-clôt pas, et surtout elle ne se
 *     rouvre pas par cette porte-là.
 *
 *  Rend `{ liste, refus }` : la liste neuve et `refus: ""`, ou `liste: null`
 *  avec le motif. */
export function wacheSetzen(speicher, id, stand, { grund = "", gesehen = "", jetzt = null } = {}) {
  const alt = wachenLesen(speicher);
  if (alt === null) return { liste: null, refus: WACHE_REFUS.NICHT_GELESEN };
  if (!WACHE_STAENDE.includes(stand) || stand === WACHE_STAND.OFFEN)
    return { liste: null, refus: WACHE_REFUS.UNBEKANNTER_STAND };
  const i = alt.findIndex((w) => txt(w.id) === txt(id));
  if (i < 0) return { liste: null, refus: WACHE_REFUS.UNBEKANNT };
  if (alt[i].stand !== WACHE_STAND.OFFEN) return { liste: null, refus: WACHE_REFUS.SCHON_ERLEDIGT };
  if (stand === WACHE_STAND.ZURUECKGEZOGEN && !txt(grund))
    return { liste: null, refus: WACHE_REFUS.GRUND_FEHLT };
  const quand = iso(jetzt) || new Date().toISOString();
  const neu = alt.slice();
  neu[i] = { ...alt[i], stand, am: quand, geprueft: quand,
    grund: txt(grund), gesehen: txt(gesehen) || alt[i].gesehen || null };
  return wachenSchreiben(speicher, neu)
    ? { liste: neu, refus: "" }
    : { liste: null, refus: WACHE_REFUS.NICHT_GELESEN };
}

// ------------------------------------------------------------
//  ② LE TOUR DE GARDE — pur, et il ne conclut rien de ce qu'il n'a pas lu.
// ------------------------------------------------------------
/** Un tour de veille.
 *
 *  `beobachtungen` : ce que le monde montre, par famille de fait, tel que
 *  l'hôte l'a lu — `{ [art]: { gelesen, getroffen, text } }`. L'hôte lit par
 *  les fonctions qui servent déjà ses écrans ; cette règle ne lit rien.
 *
 *  Rend `{ eingetreten, offen, nichtGelesen, bericht }` :
 *   · `eingetreten` : les veilles dont le fait est arrivé, avec ce qu'elles
 *     ont vu, prêtes à être rangées par `wacheSetzen` ;
 *   · `offen` : celles qui attendent encore ;
 *   · `nichtGelesen` : celles dont la source n'a pas répondu — elles
 *     attendent aussi, mais pour une AUTRE raison, et le compte rendu le dit ;
 *   · `bericht` : le compte des trois, pour que « rien de neuf » ne se dise
 *     jamais tout seul. */
export function wachenPruefen({ wachen = null, beobachtungen = null, jetzt = null } = {}) {
  const quand = iso(jetzt) || new Date().toISOString();
  if (wachen === null) {
    return { gelesen: false, eingetreten: [], offen: [], nichtGelesen: [],
      bericht: { eingetreten: 0, offen: 0, nichtGelesen: 0 }, am: quand };
  }
  const beob = beobachtungen && typeof beobachtungen === "object" ? beobachtungen : {};
  const eingetreten = [];
  const offen = [];
  const nichtGelesen = [];
  for (const w of wachen) {
    if (!w || w.stand !== WACHE_STAND.OFFEN) continue;
    const b = beob[txt(w.art)];
    if (!b || b.gelesen !== true) { nichtGelesen.push(w); continue; }
    if (b.getroffen === true) {
      eingetreten.push({ ...w, gesehen: txt(b.text), am: quand });
      continue;
    }
    offen.push(w);
  }
  return { gelesen: true, eingetreten, offen, nichtGelesen,
    bericht: { eingetreten: eingetreten.length, offen: offen.length,
      nichtGelesen: nichtGelesen.length },
    am: quand };
}

/** OÙ LA CLOCHE DOIT MENER — et les DEUX mondes de la maison.
 *
 *  02.10 : j'avais écrit `{ tab: "assistent" }`, un onglet qui n'existe
 *  pas. Le banc `interaktion.notif-ziele-existent` l'a pris dans la chaîne
 *  de la fenêtre 1 : le bouton « Öffnen » aurait ouvert un écran BLANC, et
 *  une cloche qui invite à réagir refermait la porte. J'avais inventé un
 *  nom au lieu de le lire chez son producteur.
 *
 *  EN LE RÉPARANT, j'ai trouvé mieux qu'un bouchon : les deux cibles
 *  existent, dans DEUX espaces de noms que le banc de la maison distingue
 *  expressément. L'application du Mitarbeiter a l'onglet « heute » ; la
 *  Disposition a la vue « assistent » (le Josan-Assistent et son volet des
 *  veilles). La cible juste dépend donc de QUI reçoit — et cette couche
 *  pure ne le sait pas. C'est l'hôte qui le sait, et c'est lui qui la
 *  passe ; le défaut reste l'onglet du Mitarbeiter, pour que rien ne
 *  régresse là où la cloche fonctionne déjà. */
export const WACHE_ZIEL = Object.freeze({
  MITARBEITER: Object.freeze({ tab: "heute" }),
  DISPOSITION: Object.freeze({ view: "assistent" }),
});

/** Le préfixe des cloches des veilles. L'hôte émet ET retire sous ce préfixe,
 *  et il ne touche qu'à ses propres avis. */
export const WACHE_GLOCKE_PRAEFIX = "assistent-wache:";

/** Les cloches à émettre, UNE par veille réalisée et jamais annoncée.
 *
 *  Elle ne part pas d'ici : cette fonction rend des objets, et l'hôte les
 *  passe par la porte des notifications. Une règle qui écrirait elle-même
 *  dans un magasin serait une seconde porte à surveiller.
 *
 *  L'identifiant est DÉTERMINISTE : le même fait ne sonne pas deux fois,
 *  même si le tour repasse. */
export function glockenFuerWachen(eingetreten = [], { an = "", ziel = null } = {}) {
  const wohin = ziel && typeof ziel === "object" ? ziel : WACHE_ZIEL.MITARBEITER;
  return (Array.isArray(eingetreten) ? eingetreten : [])
    .filter((w) => w && w.gemeldet !== true)
    .map((w) => ({
      id: `${WACHE_GLOCKE_PRAEFIX}${txt(w.id)}`,
      an: txt(an) || txt(w.an) || "",
      typ: "assistent_wache_eingetreten",
      // « mittel » n est pas un niveau : prioKlasse ne connait que
      // kritisch, wichtig/hoch, et info pour le reste. Une veille qu on a
      // demandee se dit, elle ne crie pas.
      prioritaet: "info",
      titel: "Deine Wache ist eingetreten",
      text: [txt(w.text), txt(w.gesehen)].filter(Boolean).join(" — "),
      // 02.10.2026 : l onglet « assistent » n existe pas ; le champ de l assistant
      // vit sur l onglet « heute » (le banc des cibles de cloche l a relevé).
      ziel: { ...wohin, bereich: "wachen", wache: txt(w.id) },
    }));
}

/** Marque comme annoncées les veilles dont la cloche est partie. L'hôte
 *  l'appelle APRÈS l'émission : tant que la cloche n'est pas partie, la
 *  veille n'est pas annoncée, et un tour suivant la reprendra. */
export function wachenGemeldet(speicher, ids = []) {
  const alt = wachenLesen(speicher);
  if (alt === null) return null;
  const menge = new Set((Array.isArray(ids) ? ids : []).map(txt).filter(Boolean));
  if (!menge.size) return alt;
  const neu = alt.map((w) => (menge.has(txt(w.id)) ? { ...w, gemeldet: true } : w));
  return wachenSchreiben(speicher, neu) ? neu : null;
}

// ------------------------------------------------------------
//  ③ LES RELANCES — elles LISENT la liste des travaux, elles ne l'écrivent pas.
// ------------------------------------------------------------
/** Les travaux préparés et pas confirmés depuis le délai.
 *
 *  La liste des Aufträge vient de `lib/assistent/auftraege.js` (fenêtre 5) et
 *  m'est INJECTÉE : la relance n'écrit rien dans cette liste, elle la relit.
 *  Forme d'une ligne : { id, titel, stufe, stand, person, frage, geste,
 *  grund, zeit, geaendert }.
 *
 *  Rend `{ gelesen, liste }` : `gelesen: false` et `liste: null` quand la
 *  liste n'a pas été lue — « aucune relance » et « je n'ai pas pu lire la
 *  liste » ne se disent pas du même silence. */
export function relancen({ auftraege = null, jetzt = null,
  fristStunden = RELANCE_FRIST_STUNDEN, stufen = RELANCE_STUFEN } = {}) {
  if (!Array.isArray(auftraege)) return { gelesen: false, liste: null };
  const quand = new Date(iso(jetzt) || new Date().toISOString()).getTime();
  const frist = Number(fristStunden);
  const grenze = Number.isFinite(frist) ? frist : RELANCE_FRIST_STUNDEN;
  const erlaubt = Array.isArray(stufen) ? stufen.map(txt) : [];
  const liste = [];
  for (const a of auftraege) {
    if (!a || txt(a.stand) !== "offen") continue;
    if (!erlaubt.includes(txt(a.stufe))) continue;
    // LE TEMPS SE LIT SUR `geaendert`, et à défaut sur `zeit` : un travail
    // qu'on vient de toucher n'attend pas depuis sa naissance. Une date
    // illisible ne devient PAS « il y a longtemps » : elle sort du compte, et
    // le tour n'invente pas une attente qu'il n'a pas mesurée.
    const marke = iso(a.geaendert) || iso(a.zeit);
    if (!marke) continue;
    const stunden = (quand - new Date(marke).getTime()) / 3600000;
    if (!(stunden >= grenze)) continue;
    liste.push({ id: txt(a.id), titel: txt(a.titel), stufe: txt(a.stufe),
      person: txt(a.person), seit: marke, stunden: Math.floor(stunden) });
  }
  liste.sort((x, y) => y.stunden - x.stunden);
  return { gelesen: true, liste };
}

// ------------------------------------------------------------
//  ④ LES PHRASES — gabarits allemands, marques gardées, traduction sur le
//     gabarit nu (règle ③ de `formulierung.js`).
// ------------------------------------------------------------
export const WACHE_SATZ = Object.freeze({
  wache_offen: "Ich beobachte: {was} — seit {seit}.",
  wache_eingetreten: "Eingetreten: {was} — {gesehen}.",
  wache_zurueckgezogen: "Zurückgezogen: {was} — {grund}.",
  wache_nicht_gelesen: "{was}: die Quelle habe ich nicht gelesen.",
  wache_keine: "Du hast keine Wache gesetzt.",
  wache_nicht_gelesen_alle: "Deine Wachen habe ich nicht lesen können.",
  relance_offen: "{titel}: seit {stunden} Stunden vorbereitet und nicht bestätigt.",
  relance_keine: "Nichts wartet auf deine Bestätigung.",
  relance_nicht_gelesen: "Deine Aufträge habe ich nicht lesen können.",
});

/** Les marques d'un gabarit, pour que le banc tienne la règle ③ : une phrase
 *  qui porte un nombre ou un nom n'est pas une clé. */
export const marken = (s) => (String(s).match(/\{[a-z]+\}/g) || []).slice().sort();
