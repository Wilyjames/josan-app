// ============================================================
//  V2 · L0 · regeln.js (R-A, 16.12.2026) — LES SIX MESURES JUSTES (concept ch. 03.3, recette R37–R48).
//  Chaque fonction compte une chose UNE fois et rend de quoi construire un Verdikt (kern). Données en mémoire seulement.
//   a · postenEinmal      — une personne, un poste à la fois, toutes fonctions et tous blocs réunis (R37–R39)
//   b · gemeinsameTage    — une équipe indivisible n'existe qu'un jour où TOUS sont libres (R40–R41)
//   c · naechteDecken     — chaque nuit, chaque occupant : nuitées-personnes (R42–R43)
//   d · stundenEinmal     — heures distinctes : union des segments, gain réel de chaque levée (R10, R44–R45)
//   e · wochenPaare       — séries jointes par semaine ISO (année comprise) avant toute corrélation (R46–R47)
//   f · bestandEinmal     — un stock par article × lieu × intervalle, demandes cumulées, retransmission unique (R48)
//  L0 MESURE ; il ne choisit pas l'affectation finale (R-B), ni les ressources (R-C). Le compte de `postenEinmal` est exact
//  pour de petits groupes (recherche complète, ordre des entrées sans effet) ; au-delà de LIMIT nœuds, il s'arrête et le dit.
//  PUR : importe seulement le kern.
// ============================================================
import { istSegment, ueberlappt, enthaelt, ohne, minutenEinmal, schnitt, dauer,
  aufenthaltNaechte, isoWoche, istIsoTag } from "../kern/zeit.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const R1 = (x) => Math.round(x * 10) / 10;
const nachId = (a, b) => (txt(a.id) < txt(b.id) ? -1 : txt(a.id) > txt(b.id) ? 1 : 0);

// ------------------------------------------------------------
//  a · une personne, un poste à la fois
// ------------------------------------------------------------
export const LIMIT = 200000;

/**
 * @param posten     [{ id, engagementId, block?, funktion, segment }]   un poste = une personne demandée
 * @param kandidaten [{ id, funktionen: [..], verfuegbar?: Segment[] }]  sans `verfuegbar` : disponible (mesure seule)
 * @returns { posten, gedeckt, fehlen, offen: [postenId], zuteilungen: [{ ressourceId, engagementId, segment, rolle, postenId }],
 *            bloeckeImDefizit, vollstaendig }   vollstaendig=false : recherche arrêtée, « gedeckt » est un minimum
 */
export function postenEinmal(posten = [], kandidaten = []) {
  const P = (Array.isArray(posten) ? posten : []).filter((p) => p && txt(p.id) && istSegment(p.segment));
  const K = [...(Array.isArray(kandidaten) ? kandidaten : [])].filter((k) => k && txt(k.id)).sort(nachId);
  const geeignet = (k, p) => (k.funktionen || []).map(txt).includes(txt(p.funktion))
    && (!Array.isArray(k.verfuegbar) || enthaelt(k.verfuegbar, p.segment));
  const optionen = new Map(P.map((p) => [p.id, K.filter((k) => geeignet(k, p)).map((k) => k.id)]));
  const reihe = [...P].sort((a, b) => optionen.get(a.id).length - optionen.get(b.id).length || nachId(a, b));
  const belegt = new Map();                                  // personId → [segment]
  let best = { n: -1, wahl: null }, knoten = 0, abgebrochen = false;
  const wahl = new Map();
  const frei = (kid, s) => !(belegt.get(kid) || []).some((x) => ueberlappt(x, s));
  (function suche(i, n) {
    if (abgebrochen) return;
    if (++knoten > LIMIT) { abgebrochen = true; return; }
    if (n + (reihe.length - i) <= best.n) return;              // borne : impossible de faire mieux
    if (i === reihe.length) { best = { n, wahl: new Map(wahl) }; return; }
    const p = reihe[i];
    for (const kid of optionen.get(p.id)) {
      if (!frei(kid, p.segment)) continue;
      (belegt.get(kid) || belegt.set(kid, []).get(kid)).push(p.segment); wahl.set(p.id, kid);
      suche(i + 1, n + 1);
      belegt.get(kid).pop(); wahl.delete(p.id);
      if (best.n === reihe.length) return;
    }
    suche(i + 1, n);                                           // ce poste reste ouvert
  })(0, 0);
  const w = best.wahl || new Map();
  const offen = P.filter((p) => !w.has(p.id)).map((p) => p.id).sort();
  const bloecke = new Set(P.filter((p) => !w.has(p.id)).map((p) => txt(p.block) || txt(p.engagementId)));
  return {
    posten: P.length, gedeckt: w.size, fehlen: P.length - w.size, offen,
    zuteilungen: P.filter((p) => w.has(p.id)).sort(nachId).map((p) => ({ ressourceId: w.get(p.id), engagementId: txt(p.engagementId), segment: p.segment, rolle: txt(p.funktion), postenId: p.id })),
    bloeckeImDefizit: bloecke.size, vollstaendig: !abgebrochen,
  };
}

// ------------------------------------------------------------
//  b · les jours où toute l'équipe est libre
// ------------------------------------------------------------
/**
 * @param o { tage: [iso], personen: n, tageNoetig?: 1, stundenJeTag: 8, frei: { personId: [iso] } }
 * @returns { personentage, jeTag: [{ tag, frei }], gemeinsam: [iso], stundenGefragt, stundenBereit, machbar }
 */
export function gemeinsameTage({ tage = [], personen = 1, tageNoetig = 1, stundenJeTag = 8, frei = {} } = {}) {
  const T = (Array.isArray(tage) ? tage : []).filter(istIsoTag);
  const listen = Object.values(frei || {}).map((l) => new Set((Array.isArray(l) ? l : []).filter((d) => T.includes(d))));
  const jeTag = T.map((tag) => ({ tag, frei: listen.filter((s) => s.has(tag)).length }));
  const gemeinsam = jeTag.filter((x) => x.frei >= personen).map((x) => x.tag);
  const deckbareTage = Math.min(tageNoetig, gemeinsam.length);
  return {
    personentage: listen.reduce((s, l) => s + l.size, 0), jeTag, gemeinsam,
    stundenGefragt: R1(personen * tageNoetig * stundenJeTag),
    stundenBereit: deckbareTage === tageNoetig ? R1(personen * tageNoetig * stundenJeTag) : 0,   // équipe indivisible : tout ou rien
    machbar: deckbareTage === tageNoetig,
  };
}

// ------------------------------------------------------------
//  c · nuitées-personnes
// ------------------------------------------------------------
/**
 * @param bedarf    { anreise, abreise, personen: n }                       nuits [anreise, abreise)
 * @param buchungen [{ id, anreise, abreise, betten, storniert?, belegt?: [personId] }]
 * @returns { naechte: [{ datum, benoetigt, betten, gedeckt, namentlich }], benoetigt, gedeckt, offen, namentlich }
 *          `gedeckt` = lits disponibles (capacité) ; `namentlich` = occupants nommés (preuve) — jamais au-delà du besoin.
 */
export function naechteDecken(bedarf = {}, buchungen = []) {
  const N = aufenthaltNaechte(bedarf.anreise, bedarf.abreise);
  const pers = Math.max(0, Number(bedarf.personen) || 0);
  const aktiv = (Array.isArray(buchungen) ? buchungen : []).filter((b) => b && !b.storniert);
  const naechte = N.map((datum) => {
    const hier = aktiv.filter((b) => aufenthaltNaechte(b.anreise, b.abreise).includes(datum));
    const betten = hier.reduce((s, b) => s + Math.max(0, Number(b.betten) || 0), 0);
    const namen = new Set(hier.flatMap((b) => (Array.isArray(b.belegt) ? b.belegt.map(txt).filter(Boolean) : [])));
    return { datum, benoetigt: pers, betten, gedeckt: Math.min(pers, betten), namentlich: Math.min(pers, namen.size) };
  });
  const benoetigt = N.length * pers, gedeckt = naechte.reduce((s, n) => s + n.gedeckt, 0);
  return { naechte, benoetigt, gedeckt, offen: benoetigt - gedeckt, namentlich: naechte.reduce((s, n) => s + n.namentlich, 0) };
}

// ------------------------------------------------------------
//  d · heures distinctes
// ------------------------------------------------------------
/**
 * @param posten  [{ id, segment, teilbar? }]                  teilbar absent = indivisible (décision R-A)
 * @param signale [{ postenId, ursache, segment? }]             sans segment : tout le poste
 * @returns { minutenBedroht, minutenDirekt, blockaden, jeUrsache: { u: minuten }, jePosten: [...], gewinn: { u: minuten },
 *            gewinnAlle }   gain = minutes de service rendues prêtes si on lève CETTE seule cause
 */
export function stundenEinmal(posten = [], signale = []) {
  const P = (Array.isArray(posten) ? posten : []).filter((p) => p && txt(p.id) && istSegment(p.segment));
  const S = (Array.isArray(signale) ? signale : []).filter((s) => s && txt(s.postenId) && txt(s.ursache));
  const jePosten = P.map((p) => {
    const hier = S.filter((s) => s.postenId === p.id);
    const jeU = new Map();
    for (const s of hier) {
      const seg = s.segment == null ? p.segment : schnitt(s.segment, p.segment);
      if (!seg) continue;
      (jeU.get(s.ursache) || jeU.set(s.ursache, []).get(s.ursache)).push(seg);
    }
    const alle = [...jeU.values()].flat();
    const direkt = minutenEinmal(alle);
    const teilbar = p.teilbar === true;
    const bedroht = !alle.length ? 0 : teilbar ? direkt : dauer(p.segment);
    const gewinn = {};
    for (const u of jeU.keys()) {
      const rest = [...jeU].filter(([k]) => k !== u).flatMap(([, l]) => l);
      gewinn[u] = teilbar ? minutenEinmal(ohne(alle, rest)) : (rest.length ? 0 : dauer(p.segment));
    }
    return { id: p.id, teilbar, minutenDirekt: direkt, minutenBedroht: bedroht, ursachen: [...jeU.keys()].sort(), gewinn,
      jeUrsache: Object.fromEntries([...jeU].map(([u, l]) => [u, minutenEinmal(l)])) };
  });
  const sum = (f) => jePosten.reduce((s, x) => s + f(x), 0);
  const jeUrsache = {}, gewinn = {};
  for (const x of jePosten) for (const u of x.ursachen) { jeUrsache[u] = (jeUrsache[u] || 0) + x.jeUrsache[u]; gewinn[u] = (gewinn[u] || 0) + x.gewinn[u]; }
  return { minutenBedroht: sum((x) => x.minutenBedroht), minutenDirekt: sum((x) => x.minutenDirekt),
    blockaden: sum((x) => x.ursachen.length), jeUrsache, gewinn, gewinnAlle: sum((x) => x.minutenBedroht), jePosten };
}

// ------------------------------------------------------------
//  e · semaines alignées
// ------------------------------------------------------------
//  24.12.2026 (ordre du Chef, « aucun plafond inventé ») : le minimum de 4 paires est parti. 2 n'est pas un réglage : sur une seule semaine
//  commune une corrélation n'existe pas. Le lien se dit dès qu'il existe, avec le nombre de semaines qui le porte.
export const MIN_PAARE = 2;

const wocheSchluessel = (x) => {
  const d = txt(x && (x.montag || x.datum));
  if (!istIsoTag(d)) return null;
  const w = isoWoche(d);
  return `${w.jahr}-W${String(w.woche).padStart(2, "0")}`;
};

function korrelation(x, y) {
  const n = x.length;
  const mx = x.reduce((s, v) => s + v, 0) / n, my = y.reduce((s, v) => s + v, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i += 1) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
  if (sxx < 1e-12 || syy < 1e-12) return null;
  return sxy / Math.sqrt(sxx * syy);
}

/**
 * @param a, b [{ montag | datum, wert }]  wert null/absent = donnée absente (≠ 0)
 * @returns { paare: [{ woche, a, b }], ausgeschlossen: [{ woche, grund }], n, r, zustand, text }
 *   zustand : "gemessen" | "zu_wenig" (moins de MIN_PAARE paires) | "flach" (série constante)
 */
export function wochenPaare(a = [], b = []) {
  const ausgeschlossen = [];
  const karte = (liste, seite) => {
    const m = new Map(), doppelt = new Set();
    for (const x of Array.isArray(liste) ? liste : []) {
      const k = wocheSchluessel(x);
      if (!k) { ausgeschlossen.push({ woche: null, grund: `Datum ungültig (${seite})` }); continue; }
      if (m.has(k)) doppelt.add(k);
      m.set(k, x.wert == null || x.wert === "" || !Number.isFinite(Number(x.wert)) ? null : Number(x.wert));
    }
    for (const k of doppelt) { m.delete(k); ausgeschlossen.push({ woche: k, grund: `Woche doppelt (${seite}), Revision klären` }); }
    return m;
  };
  const A = karte(a, "A"), B = karte(b, "B");
  const paare = [];
  for (const k of [...new Set([...A.keys(), ...B.keys()])].sort()) {
    const va = A.has(k) ? A.get(k) : undefined, vb = B.has(k) ? B.get(k) : undefined;
    if (va == null || vb == null) { ausgeschlossen.push({ woche: k, grund: va == null && vb == null ? "beide fehlen" : va == null ? "A fehlt" : "B fehlt" }); continue; }
    paare.push({ woche: k, a: va, b: vb });
  }
  const n = paare.length;
  if (n < MIN_PAARE) return { paare, ausgeschlossen, n, r: null, zustand: "zu_wenig", text: `${n} gemeinsame ${n === 1 ? "Woche" : "Wochen"} · ein Zusammenhang zeigt sich erst ab der zweiten Woche` };
  const r = korrelation(paare.map((p) => p.a), paare.map((p) => p.b));
  if (r == null) return { paare, ausgeschlossen, n, r: null, zustand: "flach", text: `${n} gemeinsame Wochen · Reihe konstant, nicht messbar` };
  const r2 = Math.round(r * 100) / 100;
  return { paare, ausgeschlossen, n, r: r2, zustand: "gemessen",
    text: `${n} gemeinsame Wochen · ${r2 > 0 ? "hängt positiv zusammen" : r2 < 0 ? "hängt negativ zusammen" : "kein Zusammenhang"} · kleine Stichprobe, keine Wirkung belegt` };
}

// ------------------------------------------------------------
//  f · un stock compté une fois
// ------------------------------------------------------------
/**
 * @param anfragen [{ zeileId, artikel, ort, menge, segment }]   même zeileId = retransmission technique, comptée une fois
 * @param bestand  [{ artikel, ort, menge }]                      stock utilisable (hors service déjà déduit)
 * @param belegt   [{ artikel, ort, menge, segment }]             déjà engagé ailleurs sur ce lieu
 * @returns [{ artikel, ort, bedarfSpitze, belegtSpitze, verfuegbar, fehlt, zustand, hinweis, zeilen }]
 *   zustand : "gedeckt" | "fehlt" | "unbekannt" (quantité ou stock non lus → « nicht gemessen »)
 */
export function bestandEinmal(anfragen = [], bestand = [], belegt = []) {
  const norm = (s) => txt(s).toLowerCase();
  const schl = (x) => `${norm(x.artikel)}|${norm(x.ort)}`;
  const einmal = new Map();
  for (const x of Array.isArray(anfragen) ? anfragen : []) {
    if (!x || !txt(x.artikel) || !istSegment(x.segment)) continue;
    const id = txt(x.zeileId) || `${schl(x)}|${x.segment.von}|${x.segment.bis}|${x.menge}|${einmal.size}`;
    if (!einmal.has(id)) einmal.set(id, x);
  }
  const gruppen = new Map();
  for (const [id, x] of einmal) (gruppen.get(schl(x)) || gruppen.set(schl(x), []).get(schl(x))).push({ id, ...x });
  const spitze = (liste) => {                                  // somme simultanée maximale sur le temps
    const ev = [];
    for (const x of liste) { ev.push([x.segment.von, Number(x.menge)]); ev.push([x.segment.bis, -Number(x.menge)]); }
    ev.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    let cur = 0, max = 0;
    for (const [, d] of ev) { cur += d; max = Math.max(max, cur); }
    return max;
  };
  const out = [];
  for (const [k, liste] of [...gruppen].sort((p, q) => (p[0] < q[0] ? -1 : 1))) {
    const { artikel, ort } = liste[0];
    const stock = (Array.isArray(bestand) ? bestand : []).filter((b) => b && schl(b) === k);
    const anderswo = (Array.isArray(belegt) ? belegt : []).filter((b) => b && schl(b) === k && istSegment(b.segment) && liste.some((x) => ueberlappt(x.segment, b.segment)));
    const mengeFehlt = liste.some((x) => x.menge == null || !Number.isFinite(Number(x.menge)));
    const verfuegbar = stock.length && stock.every((b) => Number.isFinite(Number(b.menge))) ? stock.reduce((s, b) => s + Number(b.menge), 0) : null;
    const doppelt = liste.length > 1 && liste.some((x, i) => liste.some((y, j) => j > i && Number(x.menge) === Number(y.menge) && x.segment.von === y.segment.von && x.segment.bis === y.segment.bis));
    const hinweis = doppelt ? `${txt(artikel)} steht mehrfach mit derselben Menge im selben Zeitraum. Bitte bestätige, ob das Absicht ist.` : null;
    if (mengeFehlt || verfuegbar == null) {
      out.push({ artikel: txt(artikel), ort: txt(ort), bedarfSpitze: null, belegtSpitze: null, verfuegbar, fehlt: null, zustand: "unbekannt", hinweis, zeilen: liste.length, text: "nicht gemessen" });
      continue;
    }
    const bedarfSpitze = spitze(liste);
    const belegtSpitze = spitze(anderswo);
    const gesamt = spitze([...liste, ...anderswo]);
    const fehlt = Math.max(0, gesamt - verfuegbar);
    out.push({ artikel: txt(artikel), ort: txt(ort), bedarfSpitze, belegtSpitze, verfuegbar, fehlt, zustand: fehlt > 0 ? "fehlt" : "gedeckt", hinweis, zeilen: liste.length,
      text: fehlt > 0 ? `${txt(artikel)}: ${gesamt} gebraucht, ${verfuegbar} verfügbar, ${fehlt} fehlen` : `${txt(artikel)}: gedeckt` });
  }
  return out;
}


/**
 * AUDIT 19 G4 (concept 19.2 « Journée-personne : sa disponibilité sur une heure précise reste à vérifier ») — fonction voisine,
 * PURE : `gemeinsameTage` rend exactement le même objet qu'avant ; ceci dit seulement ce que son résultat ne prouve pas.
 * @param r le résultat de gemeinsameTage
 * @returns {{ stundeGeprueft: false, stundeText: string }} — l'heure n'est jamais lue par gemeinsameTage
 */
export function personentagStunde(r) {
  return { stundeGeprueft: false, stundeText: r && r.machbar ? "Tag frei, Uhrzeit nicht geprüft" : "Uhrzeit nicht geprüft" };
}
