// ============================================================
//  PLANSPIEL · PLAN 1222 · OPTIMUM — LA RECHERCHE DE P1 (PUR) : les K meilleures combinaisons, exactement.
//  Le parcours est le solveur commun de la V2 (ziel/loeser.js#durchsuchen) ; ici : le coût, la borne et les conflits.
//
//  Le coût est un vecteur (ordre de _vertrag.js#KRITERIEN), comparé critère après critère. Cet ordre se conserve par addition :
//  la somme des minimums des Schichten restantes est donc une borne sûre, et couper à cette borne ne perd aucune solution.
//  Trois bornes : le minimum exact de chaque Schicht prise seule ; les places que même un couplage maximal ne remplit pas (trop peu de personnes
//  pour des Schichten simultanées) ; les lits qui manquent de toute façon.
//  Au-delà de `grenze` nœuds : `vollstaendig: false`, et le meilleur trouvé jusque-là — jamais une fausse certitude.
// ============================================================
import { durchsuchen } from "../../../../v2/ziel/loeser.js";

export const V = Object.freeze({ GESCH: 0, VERLOREN: 1, UMPLAN: 2, BEDINGT: 3, BETT_SUCHEN: 4, BETT_FREI: 5, FZ: 6, WEG_UNGELESEN: 7, WEG: 8, VORLIEBE: 9 });
export const NULL_V = Object.freeze(Array(10).fill(0));
export const plus = (a, b) => a.map((x, i) => x + b[i]);
/** < 0 : a est meilleur. */
export const vergleich = (a, b) => { for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return a[i] - b[i]; return 0; };
const min = (a, b) => (vergleich(a, b) <= 0 ? a : b);
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

const offenesBett = (c) => c.bett === "braucht" || c.bett === "ungelesen";
const LEER = Object.freeze({ leer: true });

/**
 * @param einheiten [{ id, minuten, sockel? (minutes déjà perdues par place : la Schicht est arrêtée et l'horloge avance), gesch, plaetze, unsicher (bool), muss (bool), segment, posten: [{ key, funktion, kandidaten, partner? }] }]
 *        kandidat = { id, rang, sicher, spaet (minutes), umplan 0|1, auchPartner, bett: "nein"|"belegt"|"braucht"|"ungelesen", weg, wegUngelesen }
 * @param o.konflikt (personId, einheitA, einheitB) → bool      deux Schichten pour la même personne
 * @param o.woche    (personId, einheiten[]) → bool             la limite de la semaine tient-elle encore ?
 * @param o.betten   (Map einheitId → nombre de lits à prendre) → { suchen, frei, unsicher: Set(einheitId) }
 * @param o.bettKap  (einheit) → { gruppe, frei } | null         capacité de sa nuit et de son lieu (borne)
 * @param o.fahrzeuge (Map einheit → [personId], Set einheitId déjà à confirmer, Map einheitId → minutes que la Schicht rend encore) → { je: Map einheitId → wahl | null } ; null = aucun véhicule → Schicht perdue
 * @param o.fahrzeugMoeglich (einheit, [personId]) → bool        sans les autres Schichten
 * @param o.fahrzeugMin (einheit, [personId] | null) → { wechsel 0|1, sicher }   le moins cher SANS les autres Schichten (null : toute équipe)
 * @returns { loesungen: [{ v, wahl: Map einheitId → [kandidat] | null, fahrzeuge, betten }], knoten, vollstaendig }
 */
export function besteK(einheiten, o) {
  const k = o.anzahl;
  // les Schichten les plus lourdes et les plus contraintes d'abord ; ordre stable, indépendant de l'entrée
  const eng = (e) => Math.min(...e.posten.map((p) => p.kandidaten.length));
  const E = [...einheiten].sort((a, b) => (b.gesch - a.gesch) || (eng(a) - eng(b)) || (b.minuten - a.minuten) || cmp(a.id, b.id));
  const ebenen = E.flatMap((e, ei) => e.posten.map((p, pi) => ({ e, ei, p, pi, letzte: pi === e.posten.length - 1 })));

  // rien de ce que l'on décide maintenant ne commence avant maintenant : une Schicht arrêtée a déjà perdu ce temps, quelle que soit l'équipe
  const sockel = (e) => e.sockel || 0, spaetVon = (e, cs) => Math.max(sockel(e), ...cs.map((c) => c.spaet || 0));
  const verlust = (e) => { const v = [...NULL_V]; v[V.VERLOREN] = e.minuten; if (e.gesch) v[V.GESCH] = e.minuten; return v; };
  const postenV = (p, c) => {
    const v = [...NULL_V];
    if (c.zweit) return v;
    v[V.UMPLAN] = c.umplan || 0; v[V.WEG_UNGELESEN] = c.wegUngelesen ? 1 : 0; v[V.WEG] = c.weg || 0; v[V.VORLIEBE] = c.vorliebe || 0;   // la dernière place : seulement à égalité (kombination.js, `vorlieben`)
    if (c.bett === "braucht") v[V.BETT_FREI] = 1;                       // borne optimiste : un lit libre existe
    return v;
  };
  let knotenVorher = 0;
  const minGemerkt = new Map();
  const postenMin = (p) => {
    let v = minGemerkt.get(p);
    if (!v) {
      v = [...NULL_V];
      if (!(p.partner != null && p.kandidaten.some((c) => c.auchPartner))) { const vs = p.kandidaten.map((c) => postenV(p, c)); v = v.map((_, i) => Math.min(...vs.map((x) => x[i]))); }
      minGemerkt.set(p, v);
    }
    return v;
  };
  // borne d'une Schicht entière : composante par composante (sûr), puis « la laisser ouverte » si c'est moins cher
  const grenzeE = E.map((e) => {
    if (e.posten.some((p) => !p.kandidaten.length)) return verlust(e);
    const v = [...NULL_V];
    let spaet = sockel(e), offen = e.unsicher;
    for (const p of e.posten) {
      if (p.partner != null && p.kandidaten.some((c) => c.auchPartner)) { if (!p.kandidaten.some((c) => c.sicher)) offen = true; continue; }
      postenMin(p).forEach((n, i) => { v[i] += n; });
      spaet = Math.max(spaet, Math.min(...p.kandidaten.map((c) => c.spaet || 0)));
      if (!p.kandidaten.some((c) => c.sicher && !offenesBett(c))) offen = true;
    }
    v[V.VERLOREN] += spaet * e.plaetze; if (e.gesch) v[V.GESCH] += spaet * e.plaetze;
    const f = o.fahrzeugMin && e.fzBedarf ? o.fahrzeugMin(e, null) : null;
    if (f) { v[V.FZ] += f.wechsel; if (!f.sicher) offen = true; }
    if (offen) v[V.BEDINGT] += e.minuten - spaet * e.plaetze;
    return e.muss ? v : min(v, verlust(e));
  });
  // le minimum EXACT de chaque Schicht prise seule : la borne la plus serrée qui s'additionne encore
  const exakt = E.length === 1 ? grenzeE : E.map((e, i) => {
    const x = besteK([e], { ...o, anzahl: 1, gleichzeitig: null, grenze: 3000 });
    knotenVorher += x.knoten;
    return x.vollstaendig && x.loesungen.length ? x.loesungen[0].v : grenzeE[i];
  });
  const rest = Array(E.length + 1).fill(NULL_V);
  for (let i = E.length - 1; i >= 0; i -= 1) rest[i] = plus(rest[i + 1], exakt[i]);
  // les lits qui manquent de toute façon, par nuit et lieu : ceux déjà demandés par les Schichten décidées, plus ceux que les autres
  // demanderont quelle que soit la personne ; tenus à jour à chaque étape
  const lits = new Map();
  if (o.bettKap) E.forEach((e, ei) => {
    const kap = o.bettKap(e);
    if (!kap || exakt[ei][V.VERLOREN] >= e.minuten) return;       // perdue de toute façon : elle ne demande aucun lit
    const l = lits.get(kap.gruppe) || { frei: kap.frei, einheiten: [], ab: new Map() };
    l.einheiten.push({ ei, id: e.id, schon: exakt[ei][V.BETT_SUCHEN], plaetze: e.posten.filter((p) => p.kandidaten.length && p.partner == null).map((p) => new Set(p.kandidaten.filter((c) => c.bett !== "braucht").map((c) => c.id))) });
    lits.set(kap.gruppe, l);
  });
  // un lieu qui a toujours assez de lits, même si chaque place en demandait un, ne manquera jamais de rien
  const knapp = [...lits.values()].filter((l) => l.einheiten.reduce((n, y) => n + E[y.ei].posten.length, 0) > l.frei);
  /** Ce que les Schichten encore ouvertes à partir de `ab` demandent à ce lieu, avant toute décision : ne dépend que de `ab`, donc compté une fois. */
  const offenAb = (l, ab) => {
    let x = l.ab.get(ab);
    if (!x) {
      const offen = l.einheiten.filter((y) => y.ei >= ab), plaetze = offen.flatMap((y) => y.plaetze.map((mit) => ({ e: E[y.ei], mit }))), kann = new Map();
      for (const p of plaetze) for (const id of p.mit) { const es = kann.get(id); if (es) es.push(p.e); else kann.set(id, [p.e]); }
      let gespart = 0;
      for (const [id, es] of kann) gespart += hoechstens(id, es);
      x = { schon: offen.reduce((n, y) => n + y.schon, 0), anzahl: plaetze.length, ohne: plaetze.filter((p) => !p.mit.size).length, kann, gespart, weniger: new WeakMap() }; l.ab.set(ab, x);
    }
    return x;
  };
  /** Combien de lits devront être cherchés en plus de ce que `rest` compte déjà, à partir de la Schicht `ab` (décidées : avant `ab`, ou commencée). */
  const bettenFehlen = (ab, angefangeneDazu) => {
    const los = angefangeneDazu ? ab + 1 : ab; let n = 0;
    for (const l of knapp) {
      const x = offenAb(l, los); let brauchen = 0, gespart = x.gespart;
      for (const y of l.einheiten) { if (y.ei >= los) break; const cs = wahl.get(y.id); if (cs && !cs.some((c) => c.leer)) for (const c of cs) if (c.bett === "braucht" && !c.zweit) brauchen += 1; }
      // une personne qui a déjà son lit n'en épargne que pour les Schichten qu'elle peut vraiment prendre : seules les personnes déjà posées changent ce compte
      for (const [id, es] of x.kann) {
        const schon = je.get(id); if (!schon) continue;
        let d = x.weniger.get(schon);                          // la liste d'une personne est refaite à chaque pose, jamais changée : elle sert de clé
        if (d == null) { const geht = es.filter((e) => !schon.some((y) => o.konflikt(id, y, e))); d = geht.length < es.length ? hoechstens(id, geht) - hoechstens(id, es) : 0; x.weniger.set(schon, d); }
        gespart += d;
      }
      brauchen += x.ohne + Math.max(0, x.anzahl - x.ohne - gespart);
      n += Math.max(0, brauchen - l.frei - x.schon);
    }
    return n;
  };
  /** Combien de ces Schichten une seule personne peut tenir au plus : l'une après l'autre, la première finie d'abord. */
  const zahlGemerkt = new Map();
  const hoechstens = (id, es) => {
    const key = `${id}|${es.map((e) => e.id).join()}`; let n = zahlGemerkt.get(key);
    if (n == null) {
      n = 0; let letzte = null;
      for (const e of [...new Set(es)].sort((x, y) => x.segment.bis - y.segment.bis)) if (!letzte || !o.konflikt(id, letzte, e)) { n += 1; letzte = e; }
      zahlGemerkt.set(key, n);
    }
    return n;
  };

  const wahl = new Map(E.filter((e) => !e.posten.length).map((e) => [e.id, []]));   // einheitId → [kandidat | LEER]
  const je = new Map();                   // personId → [einheit]
  let summe = NULL_V;
  const stapel = [];
  let besten = [];                        // [{ v, sig, … }] trié
  const wieGut = () => (besten.length < k ? null : besten[k - 1].v);

  /** La borne d'une Schicht en cours : ses places décidées comptent pour de vrai, les autres au minimum. */
  const angefangen = (e, cs) => {
    if (cs.some((c) => c.leer)) return verlust(e);
    let v = NULL_V, spaet = sockel(e), offen = e.unsicher;
    e.posten.forEach((p, i) => {
      const c = cs[i];
      if (c) { v = plus(v, postenV(p, c)); spaet = Math.max(spaet, c.spaet || 0); if (!c.sicher || (offenesBett(c) && !c.zweit)) offen = true; } else v = plus(v, postenMin(p));
    });
    const a = [...v], f = o.fahrzeugMin && e.fzBedarf ? o.fahrzeugMin(e, null) : null;
    a[V.VERLOREN] += spaet * e.plaetze; if (e.gesch) a[V.GESCH] += spaet * e.plaetze;
    if (f) { a[V.FZ] += f.wechsel; if (!f.sicher) offen = true; }
    if (offen) a[V.BEDINGT] += e.minuten - spaet * e.plaetze;
    return a;
  };
  /** La même, l'équipe complète, avec son meilleur véhicule comme si elle était seule. */
  const fertigV = (e, cs) => {
    const a = einheitV(e, cs);
    if (!o.fahrzeugMin || !e.fzBedarf || cs.some((c) => c.leer)) return a;
    const f = o.fahrzeugMin(e, cs.map((c) => c.id), a[V.BEDINGT] > 0);
    if (!f) return a;
    const b = [...a]; b[V.FZ] += f.wechsel; if (!f.sicher && !b[V.BEDINGT]) b[V.BEDINGT] = e.minuten - spaetVon(e, cs) * e.plaetze;
    return b;
  };
  /** Le coût d'une Schicht décidée, sans lit libre/à chercher ni véhicule (jugés au bout). */
  const einheitV = (e, cs) => {
    if (cs.some((c) => c.leer)) return verlust(e);
    let v = NULL_V, spaet = sockel(e), offen = e.unsicher;
    e.posten.forEach((p, i) => { v = plus(v, postenV(p, cs[i])); spaet = Math.max(spaet, cs[i].spaet || 0); if (!cs[i].sicher || (offenesBett(cs[i]) && !cs[i].zweit)) offen = true; });
    const a = [...v];
    a[V.VERLOREN] += spaet * e.plaetze; if (e.gesch) a[V.GESCH] += spaet * e.plaetze;
    if (offen) a[V.BEDINGT] += e.minuten - spaet * e.plaetze;
    return a;
  };

  /** Couplage maximal des Schichten restantes qui se gênent toutes entre elles : minutes perdues au minimum. */
  const zugleich = o.gleichzeitig ? o.gleichzeitig(E) : [];
  const knappheit = (ab) => {
    let extra = 0;
    for (const g of zugleich) {
      const offen = g.filter((i) => i >= ab && exakt[i][V.VERLOREN] < E[i].minuten);
      if (offen.length < 2) continue;
      const plaetze = offen.flatMap((i) => E[i].posten.filter((p) => !(p.partner != null && p.kandidaten.some((c) => c.auchPartner))).map((p) => ({ i, p })));
      const match = new Map();
      const frei = (c, i) => !(je.get(c.id) || []).some((x) => o.konflikt(c.id, x, E[i]));
      const geht = (n, gesehen) => {
        for (const c of plaetze[n].p.kandidaten) {
          if (gesehen.has(c.id) || !frei(c, plaetze[n].i)) continue;
          gesehen.add(c.id);
          if (!match.has(c.id) || geht(match.get(c.id), gesehen)) { match.set(c.id, n); return true; }
        }
        return false;
      };
      let voll = 0;
      for (let n = 0; n < plaetze.length; n += 1) if (geht(n, new Set())) voll += 1;
      let fehlt = plaetze.length - voll;
      if (!fehlt) continue;
      // chaque Schicht laissée ouverte rend ses places : les moins chères d'abord, en fraction (borne sûre)
      const teile = offen.map((i) => ({ n: E[i].posten.length, je: (E[i].minuten - exakt[i][V.VERLOREN]) / E[i].posten.length })).sort((a, b) => a.je - b.je);
      for (const t of teile) { const n = Math.min(fehlt, t.n); extra += n * t.je; fehlt -= n; if (!fehlt) break; }
    }
    return Math.ceil(extra - 1e-6);        // des minutes entières
  };

  const blatt = () => {
    const team = new Map(), bedingt = new Set(), brauchtBett = new Map(), nochDrin = new Map();
    for (const e of E) {
      const cs = wahl.get(e.id);
      if (cs.some((c) => c.leer)) continue;
      nochDrin.set(e.id, e.minuten - spaetVon(e, cs) * e.plaetze);
      team.set(e, [...new Set(cs.map((c) => c.id))]);
      if (einheitV(e, cs)[V.BEDINGT]) bedingt.add(e.id);
      const n = cs.filter((c) => c.bett === "braucht" && !c.zweit).length;
      if (n) brauchtBett.set(e.id, n);
    }
    const fz = o.fahrzeuge ? o.fahrzeuge(team, bedingt, nochDrin) : { je: new Map() };
    let v = NULL_V;
    const fertig = new Map();
    for (const e of E) {
      const cs = wahl.get(e.id);
      const ohneFz = team.has(e) && fz.je.has(e.id) && fz.je.get(e.id) == null;
      if (ohneFz && e.muss) return;
      const leer = cs.some((c) => c.leer) || ohneFz;
      if (leer) { v = plus(v, verlust(e)); fertig.set(e.id, null); brauchtBett.delete(e.id); continue; }
      const f = fz.je.get(e.id);
      const a = [...einheitV(e, cs)];
      if (f) { a[V.FZ] += f.wechsel ? 1 : 0; if (!f.sicher && !a[V.BEDINGT]) a[V.BEDINGT] = e.minuten - spaetVon(e, cs) * e.plaetze; }
      v = plus(v, a);
      fertig.set(e.id, cs);
    }
    const b = brauchtBett.size && o.betten ? o.betten(brauchtBett) : { suchen: 0, je: new Map() };
    if (b.suchen) { v = [...v]; v[V.BETT_SUCHEN] += b.suchen; v[V.BETT_FREI] -= b.suchen; }
    // deux options sont différentes si elles n'emploient pas les mêmes personnes (sans poste ouvert : pas le même véhicule)
    const sig = ebenen.length ? E.map((e) => { const cs = fertig.get(e.id); return cs ? e.posten.map((p, i) => `${p.funktion}:${cs[i].id}`).sort().join("+") : "-"; }).join("|") : "";
    const alt = besten.findIndex((x) => x.sig === sig);
    if (alt >= 0) { if (vergleich(v, besten[alt].v) >= 0) return; besten.splice(alt, 1); }
    besten.push({ v, sig, wahl: fertig, fahrzeuge: fz.je, betten: b.je });
    besten.sort((x, y) => vergleich(x.v, y.v) || cmp(x.sig, y.sig));
    besten = besten.slice(0, k);
  };

  const { knoten, abgebrochen } = durchsuchen({
    tiefe: ebenen.length,
    kandidaten: (i) => {
      const { e, p, pi } = ebenen[i];
      const bisher = pi ? wahl.get(e.id) : null;
      if (bisher && bisher.some((c) => c.leer)) return [LEER];
      const out = p.partner != null && bisher && bisher[p.partner] ? p.kandidaten.filter((c) => c.id === bisher[p.partner].id).map((c) => ({ ...c, zweit: true })) : [];
      out.push(...p.kandidaten);
      if (!e.muss && (pi === 0)) out.push(LEER);
      return out;
    },
    frei: (i, c) => {
      if (c.leer || c.zweit) return true;
      const { e, p, pi } = ebenen[i];
      const cs = wahl.get(e.id) || [];
      if (pi && cs.some((x) => x.id === c.id)) return false;
      // deux places de même fonction : un seul ordre (sinon la même équipe est comptée deux fois)
      if (pi && e.posten[pi - 1].funktion === p.funktion && p.partner == null && e.posten[pi - 1].partner == null && c.rang < cs[pi - 1].rang) return false;
      const andere = je.get(c.id) || [];
      if (andere.some((x) => o.konflikt(c.id, x, e))) return false;
      if (o.woche && !o.woche(c.id, [...andere, e])) return false;
      if (ebenen[i].letzte && o.fahrzeugMoeglich && !o.fahrzeugMoeglich(e, [...cs, c].map((x) => x.id))) return false;
      return true;
    },
    setzen: (i, c) => {
      const { e, letzte } = ebenen[i];
      const cs = [...(ebenen[i].pi ? wahl.get(e.id) : []), c];
      stapel.push({ summe, vorher: wahl.get(e.id) });
      wahl.set(e.id, cs);
      if (!c.leer && !c.zweit) je.set(c.id, [...(je.get(c.id) || []), e]);
      if (letzte) summe = plus(summe, fertigV(e, cs));
    },
    loesen: (i, c) => {
      const { e } = ebenen[i];
      const z = stapel.pop();
      summe = z.summe;
      if (z.vorher) wahl.set(e.id, z.vorher); else wahl.delete(e.id);
      if (!c.leer && !c.zweit) { const l = je.get(c.id).slice(0, -1); if (l.length) je.set(c.id, l); else je.delete(c.id); }
    },
    schranke: (i) => {
      const w = wieGut();
      if (!w || i === ebenen.length) return false;
      const { ei, pi } = ebenen[i];
      let u = pi === 0 ? plus(summe, rest[ei]) : plus(plus(summe, angefangen(ebenen[i].e, wahl.get(ebenen[i].e.id))), rest[ei + 1]);
      if (vergleich(u, w) >= 0) return true;
      if (knapp.length) { const n = bettenFehlen(ei, pi !== 0); if (n) { u = [...u]; u[V.BETT_SUCHEN] += n; u[V.BETT_FREI] -= n; if (vergleich(u, w) >= 0) return true; } }
      if (pi === 0 && zugleich.length) {
        const x = knappheit(ei);
        if (x > 0) { u = [...u]; u[V.VERLOREN] += x; for (let j = V.UMPLAN; j < u.length; j += 1) u[j] = -Infinity; if (vergleich(u, w) >= 0) return true; }
      }
      return false;
    },
    blatt, grenze: o.grenze,
  });
  return { loesungen: besten, knoten: knoten + knotenVorher, vollstaendig: !abgebrochen };
}

/** K meilleures combinaisons de deux groupes indépendants (la somme garde l'ordre). */
export function verbinden(a, b, k) {
  const out = [];
  for (const x of a) for (const y of b) out.push({ v: plus(x.v, y.v), sig: `${x.sig}||${y.sig}`, wahl: new Map([...x.wahl, ...y.wahl]), fahrzeuge: new Map([...x.fahrzeuge, ...y.fahrzeuge]), betten: new Map([...x.betten, ...y.betten]) });
  return out.sort((x, y) => vergleich(x.v, y.v) || cmp(x.sig, y.sig)).slice(0, k);
}
