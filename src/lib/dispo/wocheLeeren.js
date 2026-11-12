// ============================================================
//  SEPTEMBRE VIDÉ (06.11.2026, ordre de le propriétaire relayé par le coordinateur) —
//  LA PARTIE PURE DE `scripts/dispo/woche-leeren.mjs`.
//
//  « Vider septembre » : SEULEMENT LE PLAN. Les Kästen et les Schichten des
//  jours demandés disparaissent du Wochenplan (KV plan:week ET tables) ;
//  state:ist, conf2, ln, warueck, Tankbelege… restent tels quels, sans
//  recalage ni mise de côté.
//
//  D'où la règle de forme, la MÊME pour une semaine entière et pour une
//  partie (relecture adverse du 06.11 : une semaine sans Kasten faisait
//  supprimer plan_bloecke et tout ce qui en descend) : AUCUN Kasten ne change
//  de rang ni ne disparaît. Chaque Kasten reste à sa place, ses jours vidés
//  deviennent des cases vides (Schicht, personnes, matériel daté de ce jour,
//  titre — sauf le premier titre, qui fait la Baustelle ; option B : sur un
//  Kasten fantôme, il passe dans l'adresse) ; ses autres jours
//  restent identiques à l'octet. Retirer un Kasten décalerait les clés
//  `tag_bi_d_pi` des jours gardés, et ferait supprimer ses lignes en base.
// ============================================================
import { unpackWeek } from "../woche.js";
import { tageLesen } from "./wocheUmschluesseln.js";

const t = (v) => (v == null ? "" : String(v).trim());
const aktiv = (D) => !!(D && (t(D.uhrzeit) || t(D.kunde) || t(D.anr)));
const titelAm = (b, d) => t(((b && b.titles) || [])[d]) || t(((b && b.titles) || []).find(Boolean));
const belegt = (x) => !!(x && (t(x.gemeldet) || t(x.abgerechnet)));
const zelleVoll = (x) => !!(x && (t(x.gemeldet) || t(x.abgerechnet) || t(x.funktion) || t(x.auto)));
/** Le jour porte-t-il quelque chose : une Schicht ou une case de personne remplie ? */
const traegt = (b, d) => aktiv(b && b.days && b.days[d]) || ((b && b.pers) || []).some((p) => zelleVoll(p && p.perDay && p.perDay[d]));
const ALLE = [0, 1, 2, 3, 4, 5, 6];

//  Les formes vides que packWeek écrit : un jour (13 champs), une case de
//  personne (4 champs).
const LEER_TAG_ROH = () => Array(13).fill("");
const LEER_ZELLE_ROH = () => ["", "", "", ""];
/** La règle de public.papierkorb_plan_tag_geplant (ext21), sur un jour stocké :
 *  heure, Kunde ou A-Nr, ou la marque « geplant » (index 15). */
export function tagGeplant(x) {
  if (!Array.isArray(x)) return false;
  const mk = x[15];
  return !!(t(x[0]) || t(x[1]) || t(x[2])
    || (mk && typeof mk === "object" && !Array.isArray(mk) && !["", "false", "0"].includes(mk.geplant == null ? "" : String(mk.geplant))));
}
const sidRoh = (x) => (Array.isArray(x) ? t(x[13]) : "");
const tagRoh = (m) => (Array.isArray(m) && /^\d$/.test(t(m[0])) ? Number(t(m[0])) : null);

/**
 * La semaine (forme STOCKÉE, packWeek) vidée sur `tage` ; rend la forme stockée.
 * 06.11 (coordinateur, plan prod du 28.09) : les jours hors `tage` sortent
 * IDENTIQUES À L'OCTET — ils viennent d'être écrits depuis Excel et contrôlés.
 * Le travail se fait donc SUR LA FORME STOCKÉE, sans la redéplier : seuls
 * t[d], d[d] et p[i][d] des jours vidés, et le matériel daté de ces jours,
 * changent. Le titre : celui d'un jour vidé part, SAUF s'il est le titre de
 * repli (le premier non vide) d'un jour gardé qui porte quelque chose sans
 * titre propre ; il reste alors, pour que ce jour garde son nom.
 */
/**
 * 06.11 (coordinateur, option B) : le Kasten « fantôme » — un Kasten dont le
 * premier titre vit sur un jour vidé, qu'aucun jour gardé ne porte (ni Schicht
 * ni personne), sans titre gardé et SANS adresse. Garder son titre sur le jour
 * vidé en faisait une Schicht pour la Präsenz-Kontrolle et le LN-Postfach.
 * Le titre passe donc dans `a` (l'adresse) : même clé de Baustelle
 * (baustelle_schluessel(titre, a) = slug du titre, sinon de `a`), même
 * baustelle_id, et tous les titres des jours vidés partent. Rend ce titre, ou
 * null si le Kasten n'est pas dans ce cas. Calculé sur la semaine AVANT.
 */
export function adresseTausch(gepackt, bi, tage) {
  const T = tage instanceof Set ? tage : tageLesen(tage);
  const roh = ((gepackt && gepackt.blocks) || [])[bi];
  if (!roh || !Array.isArray(roh.t) || t(roh.a)) return null;
  const f = roh.t.findIndex((x) => !!t(x));
  if (f < 0 || !T.has(f)) return null;
  if (roh.t.some((x, d) => !T.has(d) && !!t(x))) return null;
  const b = (unpackWeek(gepackt).blocks || [])[bi];
  if (ALLE.some((d) => !T.has(d) && traegt(b, d))) return null;
  return t(roh.t[f]);
}

export function wocheLeeren(gepackt, tage = ALLE) {
  const T = tageLesen(tage);
  const roh = JSON.parse(JSON.stringify(gepackt || {}));
  const tausch = (roh.blocks || []).map((_, bi) => adresseTausch(gepackt, bi, T));
  //  06.11 (relecture adverse, BLOQUANT) : la semaine ENTIÈRE prend le même
  //  chemin. Une semaine sans Kasten faisait faire à plan_woche_schreiben_kern
  //  `delete from plan_bloecke where block_index >= 0` (cascade : Schichten,
  //  Zuweisungen, Bestätigungen, LN… ; ids neufs au retour). Ici chaque Kasten
  //  reste, ses jours deviennent vides : le noyau les met à jour SUR PLACE.
  (roh.blocks || []).forEach((b, bi) => {
    if (!b) return;
    if (tausch[bi] != null) {
      //  Option B : le titre devient l'adresse, tous les titres des jours vidés partent.
      b.a = tausch[bi];
      for (const d of T) if (d < b.t.length) b.t[d] = "";
    } else if (Array.isArray(b.t)) {
      //  Le PREMIER titre non vide fait la clé de la Baustelle du Kasten
      //  (baustelle_schluessel) et le titre de repli des jours gardés. S'il
      //  vit sur un jour vidé et que le premier titre restant n'est pas le
      //  même, il reste : même baustelle_id, aucune Baustelle créée, même nom
      //  affiché. (Prix déclaré : ce titre reste visible sur son jour vidé.)
      const f = b.t.findIndex((x) => !!t(x));
      const erster = f >= 0 ? t(b.t[f]) : "";
      const nachher = b.t.find((x, d) => !T.has(d) && !!t(x));
      const braucht = f >= 0 && T.has(f) && t(nachher) !== erster;
      for (const d of T) if (d < b.t.length && !(braucht && d === f)) b.t[d] = "";
    }
    //  06.11 (Papierkorb, ext21) : l'enveloppe plan_woche_schreiben dépose un
    //  Kasten dont AUCUNE sid ne revient, et un jour PLANIFIÉ dont la sid
    //  revient non planifié. Un jour vidé NON planifié garde donc sa sid (le
    //  Kasten reste reconnu, rien n'est déposé) ; un jour planifié vidé la perd
    //  (pas de dépôt « tag »). Le retour remet chaque sid.
    if (Array.isArray(b.d)) for (const d of T) if (d < b.d.length) {
      const alt = b.d[d], sid = sidRoh(alt);
      b.d[d] = sid && !tagGeplant(alt) ? [...LEER_TAG_ROH(), sid] : LEER_TAG_ROH();
    }
    if (Array.isArray(b.p)) b.p.forEach((row) => { if (Array.isArray(row)) for (const d of T) if (d < row.length) row[d] = LEER_ZELLE_ROH(); });
    if (Array.isArray(b.m)) b.m = b.m.filter((m) => { const d = tagRoh(m); return d == null || !T.has(d); });
  });
  return roh;
}

/** Le premier chemin JSON où `a` et `b` diffèrent, ou null. */
export function ersterUnterschied(a, b, pfad = "") {
  if (JSON.stringify(a) === JSON.stringify(b)) return null;
  if (Array.isArray(a) && Array.isArray(b)) {
    for (let i = 0; i < Math.max(a.length, b.length); i++) { const u = ersterUnterschied(a[i], b[i], `${pfad}[${i}]`); if (u) return u; }
    return pfad || "(racine)";
  }
  if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a) && !Array.isArray(b)) {
    for (const k of [...new Set([...Object.keys(a), ...Object.keys(b)])]) { const u = ersterUnterschied(a[k], b[k], pfad ? `${pfad}.${k}` : k); if (u) return u; }
  }
  return pfad || "(racine)";
}

/**
 * LE GARDE BRUT : tout ce qui n'appartient pas aux jours vidés doit être
 * identique à l'octet dans la forme stockée. Rend la liste des chemins JSON
 * qui diffèrent (le premier en tête) ; [] = identique.
 */
export function rohAbweichungen(vorher, nachher, tage) {
  const T = tageLesen(tage);
  const A = vorher || {}, N = nachher || {};
  const out = [];
  const pruef = (pfad, x, y) => { const u = ersterUnterschied(x, y, pfad); if (u) out.push(u); };
  for (const k of [...new Set([...Object.keys(A), ...Object.keys(N)])]) if (k !== "blocks") pruef(k, A[k], N[k]);
  const ab = A.blocks || [], nb = N.blocks || [];
  if (ab.length !== nb.length) out.push(`blocks (${ab.length} → ${nb.length} Kästen)`);
  ab.forEach((b, bi) => {
    const c = nb[bi] || {}, P = `blocks[${bi}]`;
    //  Option B : le SEUL écart admis hors jours — `a` vide devenu le premier
    //  titre, sur un Kasten fantôme (adresseTausch, calculé sur l'AVANT).
    const tausch = adresseTausch(A, bi, T);
    for (const k of [...new Set([...Object.keys(b || {}), ...Object.keys(c)])]) {
      if (["t", "d", "p", "m"].includes(k)) continue;
      if (k === "a" && tausch != null && c.a === tausch) continue;
      pruef(`${P}.${k}`, b[k], c[k]);
    }
    for (const k of ["t", "d"]) for (const d of ALLE) if (!T.has(d)) pruef(`${P}.${k}[${d}]`, (b[k] || [])[d], (c[k] || [])[d]);
    if ((b.p || []).length !== (c.p || []).length) out.push(`${P}.p (${(b.p || []).length} → ${(c.p || []).length} lignes)`);
    (b.p || []).forEach((row, i) => { for (const d of ALLE) if (!T.has(d)) pruef(`${P}.p[${i}][${d}]`, (row || [])[d], ((c.p || [])[i] || [])[d]); });
    const gardé = (l) => (l || []).filter((m) => { const d = tagRoh(m); return d == null || !T.has(d); });
    pruef(`${P}.m (gardé)`, gardé(b.m), gardé(c.m));
  });
  return out;
}

/** Par jour : Kästen actifs (Schichten), affectations, matériel daté. Forme stockée. */
export function tageZaehlen(gepackt) {
  const w = unpackWeek(gepackt || {});
  return ALLE.map((d) => {
    let schichten = 0, personen = 0, material = 0;
    for (const b of w.blocks || []) {
      if (aktiv(b.days && b.days[d])) schichten += 1;
      for (const p of b.pers || []) if (belegt(p && p.perDay && p.perDay[d])) personen += 1;
      material += (b.mat || []).filter((m) => t(m && m.name) && t(m && m.tag) === String(d)).length;
    }
    return { tag: d, schichten, personen, material };
  });
}

/** Ce que porte un jour, sans nom de personne : titre, heure, nombre d'affectations. */
export function tagInhalt(gepackt, d) {
  const w = unpackWeek(gepackt || {});
  return (w.blocks || []).map((b, bi) => ({ bi, titel: titelAm(b, d), uhrzeit: t(b.days && b.days[d] && b.days[d].uhrzeit),
    aktiv: aktiv(b.days && b.days[d]), personen: (b.pers || []).filter((p) => belegt(p && p.perDay && p.perDay[d])).length }))
    .filter((x) => x.aktiv || x.personen);
}

/** Les jours hors `tage` sont-ils restés identiques, case par case ? Rend la liste des écarts. */
export function ausserhalbGleich(vorher, nachher, tage) {
  const T = tageLesen(tage);
  const a = unpackWeek(vorher || {}), n = unpackWeek(nachher || {});
  const ecarts = [];
  if (T.size === 7) return ecarts;
  if ((a.blocks || []).length !== (n.blocks || []).length) ecarts.push(`nombre de Kästen ${(a.blocks || []).length} → ${(n.blocks || []).length}`);
  (a.blocks || []).forEach((b, bi) => {
    const c = (n.blocks || [])[bi];
    for (const d of ALLE) {
      if (T.has(d)) continue;
      //  Le titre EFFECTIF ne compte que sur un jour qui porte quelque chose :
      //  sur un jour vide, c'est le repli d'un autre jour, qui ne désigne rien
      //  (06.11, plan prod du 28.09 : 6 Kästen qui n'existaient que lun-mer).
      const titel = (x) => (traegt(b, d) || traegt(x, d) ? titelAm(x, d) : "");
      const A = JSON.stringify([titel(b), b.days && b.days[d], (b.pers || []).map((p) => p && p.perDay && p.perDay[d])]);
      const N = c ? JSON.stringify([titel(c), c.days && c.days[d], (c.pers || []).map((p) => p && p.perDay && p.perDay[d])]) : "absent";
      if (A !== N) ecarts.push(`Kasten ${bi} jour ${d} a changé`);
    }
  });
  return ecarts;
}
