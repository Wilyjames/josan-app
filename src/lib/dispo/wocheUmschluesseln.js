// ============================================================
//  OKT-UMSCHLÜSSELN : UNE SEMAINE REMPLACÉE SANS QU'UNE HEURE RÉELLE
//  CHANGE DE PERSONNE.
//
//  LE BESOIN. Octobre 2026 est remplacé, semaine par semaine, par le classeur
//  de la Dispo (`scripts/dispo/woche-ersetzen.mjs`, Wortlaut 527). L'outil
//  remplace `plan:week:<tag>` ; il ne touchait PAS aux magasins qui désignent
//  une Schicht par sa POSITION (`<tag>_<bi>_<d>_<pi>`, `b<bi>:t<d>:p<pi>`,
//  `<tag>|<bi>|<d>`). Or ces magasins portent la paie (state:ist), la présence
//  (state:anwesen), les Bestätigungen (state:conf2)… Un Kasten qui change de
//  rang, une ligne insérée, et l'heure réelle d'un homme s'attache à un autre :
//  la corruption de l'incident du 06.11 (ré-indexation positionnelle).
//
//  LA RÈGLE D'APPARTENANCE N'EST PAS RECOPIÉE. Quelles clés appartiennent à
//  la semaine, et par quelle forme, est écrit UNE fois dans
//  `kw41Loeschplan.js` (Wortlaut 515, en-tête : « une clé d'Einsatz
//  `tag_bi_d_pi` ou de personne `tag_<nom>` (state:ist, state:anwesen,
//  state:psaq, state:conf, state:conf2, state:durchfuehrung, state:wa,
//  state:erinner) », « une clé de Kasten `tag|bi` ou de cellule `tag|bi|d`
//  (state:ln, …) », state:hinweise `wi_bi`, state:warueck par `tag`). On en
//  importe `wochenMerkmale` (les préfixes). Les formes des références
//  portées par une valeur (ⓕ) sont celles que kw41Loeschplan nomme dans son
//  en-tête (`tag|bi|d`, `tag_bi_d_pi`, `tag:bi:d:<ma>`, le slug des
//  conversations). Les listes de familles ci-dessous
//  sont celles de `kw41Loeschplan`, dans son ordre, et le banc vérifie
//  qu'elles le restent.
//
//  CE QUE CE FICHIER FAIT, ET RIEN DE PLUS. Il ne lit aucune base.
//    ① `wocheTeilweiseErsetzen(alt, neu, tage)` : la semaine finale quand
//       seuls certains jours changent. Les jours hors de `tage` restent ceux
//       d'avant, Schicht pour Schicht, `sid` compris.
//    ② `seitenUmschluesseln({ tag, alt, neu, werte, tage })` : chaque entrée
//       positionnelle retrouve la MÊME personne dans la MÊME Schicht de la
//       semaine finale. Sans correspondance UNIQUE, rien n'est deviné ni
//       supprimé : l'entrée va « beiseite », gardée telle quelle sous
//       `backup:okt-umschluesseln:<tag>`, avec son motif.
//
//  CE QUI EST UNE MÊME SCHICHT. Même jour ; même `sid` quand il est gardé
//  (sidsUebernehmen) ; sinon même Baustelle, même A-Nummer, même heure, et ce
//  repère est UNIQUE des deux côtés. Hors de `tage`, la Schicht est la même
//  par construction : elle suit son Kasten.
//  CE QUI EST UNE MÊME PERSONNE. La personne EFFECTIVE de la case
//  (`effektiveZelle`, woche.js : « abgerechnet » prime) ; par l'identifiant de
//  fiche si la case en porte un, sinon par le nom (`namensSchluessel`). Une
//  personne passée dans une AUTRE Schicht le même jour n'emporte pas ses
//  heures : ce serait payer une Baustelle pour une autre. Elle va beiseite,
//  et le motif dit où elle est maintenant.
// ============================================================
import { wochenMerkmale } from "./kw41Loeschplan.js";
import { effektiveZelle, weekEinsaetze } from "../woche.js";
import { baustelleFadenName } from "../../modules/chat/logic.js";
import { namensSchluessel } from "../format.js";

const t = (v) => String(v == null ? "" : v).trim();
const norm = (v) => t(v).toLowerCase().replace(/\s+/g, " ");
const istObjekt = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const kopie = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

/** Les familles de `kw41Loeschplan` (② de son plan), dans son ordre. */
export const EINSATZ_FAMILIEN = Object.freeze(["state:ist", "state:anwesen", "state:psaq"]);
export const PERSONEN_FAMILIEN = Object.freeze(["state:conf", "state:conf2", "state:durchfuehrung", "state:wa", "state:erinner"]);
export const KASTEN_FAMILIEN = Object.freeze(["state:ln", "state:rechnungzuordnung", "state:baustellenfotos", "state:dateien_status", "state:elkontrolle"]);
/** Les magasins dont les VALEURS nomment la semaine (③ de kw41Loeschplan) :
 *  ce lot ne les recale pas. Une entrée qui y vise un Kasten PAR POSITION
 *  est comptée et listée (`unbehandelt`) ; l'outil refuse d'écrire tant
 *  qu'on ne l'a pas vue. */
export const WERT_FAMILIEN = Object.freeze(["state:tankbelegzuordnung", "state:lnklaerung", "state:koordination", "state:sonstige_antraege",
  "state:dispomsgs", "state:msgs", "state:fuelreq"]);

export const beiseiteSchluessel = (tag) => `backup:okt-umschluesseln:${wochenMerkmale(tag).tag}`;

/** Les jours `0..6` (lundi = 0). Accepte une liste ou « 3,4,5,6 ». */
export function tageLesen(tage) {
  const roh = Array.isArray(tage) ? tage : t(tage).split(/[,\s]+/).filter(Boolean);
  const s = new Set();
  for (const x of roh) {
    const n = Number(x);
    if (!Number.isInteger(n) || n < 0 || n > 6) throw new Error(`jour « ${x} » hors de 0..6 (lundi = 0)`);
    s.add(n);
  }
  if (!s.size) throw new Error("aucun jour : `tage` est vide");
  return s;
}

const aktiv = (D) => !!(D && (t(D.uhrzeit) || t(D.kunde) || t(D.anr)));
const titelAm = (b, d) => t(((b && b.titles) || [])[d]) || t(((b && b.titles) || []).find(Boolean));
const zelleBelegt = (x) => !!(x && (t(x.gemeldet) || t(x.abgerechnet) || t(x.funktion) || t(x.auto)));
const leererTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "" });
const leereZelle = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const tagVon = (m) => (m && /^\d$/.test(t(m.tag)) ? Number(m.tag) : null);

/** Une copie du Kasten réduite aux jours `behalten` (les autres vidés). */
export function kastenTeil(b, behalten) {
  const k = kopie(b);
  //  Le titre EFFECTIF d'un jour gardé ne change pas : un Kasten qui ne
  //  portait son titre qu'au lundi le garde sur ses jours actifs gardés.
  k.titles = Array.from({ length: 7 }, (_, d) => (!behalten(d) ? ""
    : t((b.titles || [])[d]) ? (b.titles || [])[d] : aktiv(b.days && b.days[d]) ? titelAm(b, d) : ""));
  k.days = Array.from({ length: 7 }, (_, d) => (behalten(d) && b.days && b.days[d] ? kopie(b.days[d]) : leererTag()));
  k.pers = (b.pers || []).map((p) => ({ ...kopie(p), perDay: Array.from({ length: 7 }, (_, d) => (behalten(d) && p && p.perDay && p.perDay[d] ? kopie(p.perDay[d]) : leereZelle())) }));
  k.mat = (b.mat || []).filter((m) => { const d = tagVon(m); return d == null ? behalten(-1) : behalten(d); }).map(kopie);
  return k;
}
function teilHatInhalt(b, behalten) {
  for (let d = 0; d < 7; d++) {
    if (!behalten(d)) continue;
    if (aktiv(b.days && b.days[d])) return true;
    if ((b.pers || []).some((p) => zelleBelegt(p && p.perDay && p.perDay[d]))) return true;
  }
  //  Le matériel compte : avec son jour, ou sans jour pour la part qui le
  //  garde (`behalten(-1)`). Un Kasten qui ne porte plus que du matériel
  //  n'est pas perdu.
  return (b.mat || []).some((m) => { const d = tagVon(m); return t(m && m.name) && (d == null ? behalten(-1) : behalten(d)); });
}

/**
 *  ① La semaine finale. `alt` et `neu` sont DÉPLIÉES (unpackWeek). Les Kästen
 *  d'avant viennent d'abord, dans leur ordre, réduits aux jours hors de
 *  `tage` ; puis ceux du classeur, dans son ordre, réduits aux jours de
 *  `tage`. Un Kasten qui n'a rien sur sa part n'est pas repris. Les lignes de
 *  personnes d'un Kasten repris le sont TOUTES, vides comprises, pour que
 *  leur rang ne bouge pas. Le matériel suit son jour (`mat.tag`) ; celui
 *  d'avant sans jour reste avec son Kasten, celui du classeur sans jour ou
 *  hors de `tage` n'entre pas et est compté (`materialVerworfen`). Les sept
 *  jours remplacés : chaque Kasten du classeur entre, tel quel.
 *  Rend `{ woche, herkunft: [{ quelle: "alt"|"neu", bi }], materialVerworfen }`.
 */
export function wocheTeilweiseErsetzen(alt, neu, tage) {
  const T = tageLesen(tage);
  const ersetzt = (d) => T.has(d);
  const altTeil = (d) => d >= 0 && !ersetzt(d) || d === -1;
  //  Les sept jours remplacés : la semaine est le classeur tel quel (Kästen
  //  vides et matériel sans jour compris), comme l'outil l'écrivait avant.
  const ganz = T.size === 7;
  const neuTeil = (d) => (d >= 0 ? ersetzt(d) : ganz);
  const blocks = [], herkunft = [];
  ((alt && alt.blocks) || []).forEach((b, bi) => {
    if (!b || ganz || !teilHatInhalt(b, altTeil)) return;
    blocks.push(kastenTeil(b, altTeil)); herkunft.push({ quelle: "alt", bi });
  });
  let materialVerworfen = 0;
  ((neu && neu.blocks) || []).forEach((b, bi) => {
    if (!b) return;
    materialVerworfen += (b.mat || []).filter((m) => { const d = tagVon(m); return t(m && m.name) && (d == null ? !ganz : !ersetzt(d)); }).length;
    if (!ganz && !teilHatInhalt(b, neuTeil)) return;
    blocks.push(kastenTeil(b, neuTeil)); herkunft.push({ quelle: "neu", bi });
  });
  const basis = alt && alt.tag ? alt : (neu || {});
  return { woche: { tag: basis.tag, monday: basis.monday, blocks }, herkunft, materialVerworfen };
}

// ------------------------------------------------------------
//  LES CORRESPONDANCES : Schicht, Kasten, personne.
// ------------------------------------------------------------
const schichtRepere = (b, d) => [d, norm(titelAm(b, d)), norm(b.days[d].anr), norm(b.days[d].uhrzeit).replace(/\s/g, "")].join("|");

function schichtenSammeln(week) {
  const nachSid = new Map(), nachRepere = new Map();
  ((week && week.blocks) || []).forEach((b, bi) => (b.days || []).forEach((D, d) => {
    if (!aktiv(D)) return;
    const s = t(D.sid);
    if (s) nachSid.set(`${d}|${s}`, [...(nachSid.get(`${d}|${s}`) || []), bi]);
    const r = schichtRepere(b, d);
    nachRepere.set(r, [...(nachRepere.get(r) || []), bi]);
  }));
  return { nachSid, nachRepere };
}

/** La table des Schichten : `bi:d` d'avant → `{ bi }` final, ou `{ grund }`. */
function schichtTabelle(alt, fin, herkunft, T) {
  const vonAlt = new Map(herkunft.map((h, i) => [h, i]).filter(([h]) => h.quelle === "alt").map(([h, i]) => [h.bi, i]));
  const A = schichtenSammeln(alt), F = schichtenSammeln(fin);
  const tab = new Map();
  ((alt && alt.blocks) || []).forEach((b, bi) => (b.days || []).forEach((D, d) => {
    const k = `${bi}:${d}`;
    if (!T.has(d)) {
      const ziel = vonAlt.get(bi);
      tab.set(k, ziel == null ? { grund: "Kasten d'avant absent de la semaine finale" } : { bi: ziel });
      return;
    }
    if (!aktiv(D)) { tab.set(k, { grund: "case d'avant sans Schicht (ni heure, ni client, ni A-Nr.)" }); return; }
    const s = t(D.sid);
    //  Le sid est cherché LE MÊME JOUR : un sid retrouvé un autre jour ne
    //  désigne pas cette Schicht-ci.
    const parSid = s ? (F.nachSid.get(`${d}|${s}`) || []) : [];
    if (parSid.length === 1 && (A.nachSid.get(`${d}|${s}`) || []).length === 1) { tab.set(k, { bi: parSid[0] }); return; }
    if (parSid.length > 1) { tab.set(k, { grund: `sid ${s} porté par ${parSid.length} Schichten finales`, art: "mehrdeutig", kandidaten: parSid }); return; }
    const r = schichtRepere(b, d);
    const vor = A.nachRepere.get(r) || [], nach = F.nachRepere.get(r) || [];
    if (vor.length === 1 && nach.length === 1) { tab.set(k, { bi: nach[0] }); return; }
    //  Ce qui ne se résout pas par la Schicht seule garde de quoi tenter les
    //  replis PAR LA PERSONNE (06.11, étape 4) : les candidates du même repère
    //  (repli 1), ou la Baustelle du jour (repli 2).
    tab.set(k, nach.length === 0
      ? { grund: `Schicht disparue (${titelAm(b, d)}, A-Nr. ${t(D.anr) || "—"}, ${t(D.uhrzeit) || "—"})`, art: "verschwunden",
        baustelle: norm(titelAm(b, d)), vorher: `${t(D.uhrzeit) || "—"} / ${t(D.anr) || "—"}` }
      : { grund: `Schicht ambiguë : ${vor.length} avant, ${nach.length} après pour le même repère`, art: "mehrdeutig", kandidaten: nach });
  }));
  return tab;
}

/** Le Kasten d'avant → le Kasten final : toutes ses Schichten actives vont au
 *  MÊME Kasten final ; sinon `{ grund }`. */
function kastenTabelle(alt, schichten) {
  const tab = new Map();
  ((alt && alt.blocks) || []).forEach((b, bi) => {
    const ziele = new Set(); let gruende = 0;
    (b.days || []).forEach((D, d) => {
      if (!aktiv(D)) return;
      const z = schichten.get(`${bi}:${d}`);
      if (z && z.bi != null) ziele.add(z.bi); else gruende += 1;
    });
    if (ziele.size === 1 && !gruende) tab.set(bi, { bi: [...ziele][0] });
    else tab.set(bi, { grund: ziele.size > 1 ? `ses Schichten sont réparties sur ${ziele.size} Kästen finaux` : "aucune de ses Schichten ne se retrouve d'une seule façon" });
  });
  return tab;
}

const person = (x) => { const e = effektiveZelle(x); return { name: namensSchluessel(e.name), id: t(e.maId) }; };

/** La ligne `pi` du Kasten final `bi`, jour `d`, où se trouve la personne. */
function personFinden(fin, bi, d, p) {
  const zeilen = [];
  ((fin.blocks[bi] && fin.blocks[bi].pers) || []).forEach((r, pi) => {
    const q = person(r && r.perDay && r.perDay[d]);
    if (!q.name) return;
    const gleich = p.id ? (q.id ? q.id === p.id : q.name === p.name) : q.name === p.name;
    if (gleich) zeilen.push(pi);
  });
  return zeilen;
}
/** Où la personne est-elle ce jour-là, ailleurs ? Pour le motif seulement. */
function anderswo(fin, d, p, ausser) {
  const orte = [];
  (fin.blocks || []).forEach((b, bi) => { if (bi !== ausser && personFinden(fin, bi, d, p).length) orte.push(`Kasten ${bi} (${titelAm(b, d) || "—"})`); });
  return orte;
}

// ------------------------------------------------------------
//  ② LE PLAN DE RECALAGE.
// ------------------------------------------------------------
/**
 *  `werte` : `{ [key]: valeur parsée }` des magasins (absente = non lue) ;
 *  `alt` et `neu` DÉPLIÉES ; `tage` : les jours remplacés (0 = lundi), tous
 *  par défaut. Rend :
 *    · `woche` : la semaine finale (dépliée), `herkunft` ;
 *    · `familien` : par magasin, `{ key, verschoben: [{von, nach}],
 *       unveraendert, beiseite: [{ von, grund }], neu }` (`neu` absent quand
 *       rien ne change) ;
 *    · `beiseiteKey`, `beiseiteNeu` (la valeur à écrire sous cette clé, ou
 *       absente) ; `unbehandelt` : les magasins de valeurs qui visent la
 *       semaine par position, comptés.
 */
export function seitenUmschluesseln({ tag, alt, neu, werte = {}, tage = [0, 1, 2, 3, 4, 5, 6] } = {}) {
  const M = wochenMerkmale(tag);
  const T = tageLesen(tage);
  const { woche: fin, herkunft, materialVerworfen } = wocheTeilweiseErsetzen(alt, neu, [...T]);
  fin.tag = M.tag;
  const schichten = schichtTabelle(alt, fin, herkunft, T);
  const kaesten = kastenTabelle(alt, schichten);
  const hat = (k) => Object.prototype.hasOwnProperty.call(werte, k) && werte[k] != null;
  const familien = [];
  const beiseiteAlle = [];

  /** Une référence d'Einsatz (bi, d, pi) de la personne `p` (ou de la case d'avant). */
  // ------------------------------------------------------------
  //  06.11.2026 · ÉTAPE 4 — LES DEUX REPLIS, PAR LA PERSONNE, ET RIEN D'AUTRE.
  //  Mesuré sur l'essai à blanc d'octobre : deux équipes portent la même
  //  Schicht le même jour (repère ambigu), ou la Dispo a changé l'heure ou
  //  l'A-Nr. (repère disparu). Dans les deux cas la Schicht seule ne tranche
  //  pas, la PERSONNE peut trancher :
  //    · repli 1 (repère ambigu) : la personne figure dans UNE SEULE des
  //      Schichten finales du même repère → elle y va ;
  //    · repli 2 (repère disparu) : même jour, même Baustelle (nom
  //      normalisé), la personne figure dans UNE SEULE Schicht de cette
  //      Baustelle ce jour-là → elle y va, et le plan dit ce qui a changé.
  //  Jamais un autre jour, jamais une autre Baustelle. Sinon : de côté.
  // ------------------------------------------------------------
  const repliZiel = (s, d, p) => {
    const kandidaten = s.art === "mehrdeutig" ? s.kandidaten
      : s.art === "verschwunden" ? (fin.blocks || []).map((b, x) => x).filter((x) => aktiv(fin.blocks[x].days[d]) && norm(titelAm(fin.blocks[x], d)) === s.baustelle)
      : [];
    if (!kandidaten.length) return { grund: s.grund };
    const treffer = kandidaten.map((x) => ({ bi: x, zeilen: personFinden(fin, x, d, p) })).filter((h) => h.zeilen.length);
    if (treffer.length === 1 && treffer[0].zeilen.length === 1) {
      const z = treffer[0]; const D = fin.blocks[z.bi].days[d];
      return { bi: z.bi, d, pi: z.zeilen[0], repli: s.art === "mehrdeutig"
        ? `recalée par repli 1 : ${kandidaten.length} Schichten finales du même repère, la personne n'est que dans le Kasten ${z.bi}`
        : `recalée par repli 2 : heure ou A-Nr changée (${s.vorher} → ${t(D.uhrzeit) || "—"} / ${t(D.anr) || "—"})` };
    }
    return { grund: `${s.grund} ; ${treffer.length > 1 || (treffer[0] && treffer[0].zeilen.length > 1) ? `la personne figure dans ${treffer.reduce((n, h) => n + h.zeilen.length, 0)} cases candidates` : `la personne n'est dans aucune des ${kandidaten.length} Schicht(en) candidate(s)`}` };
  };
  /** La Schicht finale de la personne `p`, pour une Schicht d'avant (bi, d) :
   *  `{ bi, d, pi?, repli? }` ou `{ grund }`. */
  const personZiel = (bi, d, p) => {
    const s = schichten.get(`${bi}:${d}`);
    if (!s) return { grund: `Kasten ${bi} ou jour ${d} absent de la semaine d'avant` };
    if (s.bi == null) return repliZiel(s, d, p);
    const zeilen = personFinden(fin, s.bi, d, p);
    if (zeilen.length === 1) return { bi: s.bi, d, pi: zeilen[0] };
    if (zeilen.length > 1) return { grund: `deux candidats ou plus dans la Schicht finale (lignes ${zeilen.join(", ")})` };
    const ailleurs = anderswo(fin, d, p, s.bi);
    return { grund: `personne absente de sa Schicht finale${ailleurs.length ? ` ; présente le même jour dans ${ailleurs.join(", ")}` : ""}` };
  };
  const einsatzZiel = (bi, d, pi, pErwartet) => {
    const s = schichten.get(`${bi}:${d}`);
    if (!s) return { grund: `Kasten ${bi} ou jour ${d} absent de la semaine d'avant` };
    const zelle = alt.blocks[bi] && alt.blocks[bi].pers && alt.blocks[bi].pers[pi] && alt.blocks[bi].pers[pi].perDay && alt.blocks[bi].pers[pi].perDay[d];
    const p = person(zelle);
    if (!p.name) return { grund: s.bi == null ? s.grund : `ligne ${pi} vide dans la semaine d'avant : l'entrée ne désigne personne` };
    if (pErwartet && pErwartet !== p.name) return { grund: `l'entrée nomme « ${pErwartet} », la case d'avant porte une autre personne` };
    if (s.bi == null) return repliZiel(s, d, p);
    const zeilen = personFinden(fin, s.bi, d, p);
    if (zeilen.length === 1) return { bi: s.bi, d, pi: zeilen[0] };
    if (zeilen.length > 1) return { grund: `deux candidats ou plus dans la Schicht finale (lignes ${zeilen.join(", ")})` };
    const ailleurs = anderswo(fin, d, p, s.bi);
    return { grund: `personne absente de sa Schicht finale${ailleurs.length ? ` ; présente le même jour dans ${ailleurs.join(", ")}` : ""}` };
  };

  const neueFamilie = (key) => ({ key, verschoben: [], unveraendert: 0, beiseite: [], nichtPositional: 0, neu: undefined });
  const abschliessen = (f, geaendert, neuWert) => { if (geaendert) f.neu = neuWert; familien.push(f); };
  /** Une table `{ alte: neue }` doit être injective, et ne pas atterrir sur
   *  une clé gardée. Les collisions vont beiseite, toutes. */
  const kollisionen = (paare, bleibende) => {
    const ziel = new Map();
    for (const p of paare) ziel.set(p.nach, [...(ziel.get(p.nach) || []), p]);
    const weg = new Set();
    for (const [n, l] of ziel) if (l.length > 1 || bleibende.has(n)) l.forEach((p) => weg.add(p));
    return weg;
  };

  //  ⓐ LES CLÉS D'EINSATZ `tag_bi_d_pi`. kw41Loeschplan range TOUTES les
  //     familles `tag_…` sous « clé d'Einsatz OU de personne » : la même
  //     passe sert donc aussi aux magasins de personnes (ⓑ).
  const einsatzRe = new RegExp(`^${M.tag.replace(/\./g, "\\.")}_(\\d+)_(\\d+)_(\\d+)$`);
  function einsatzKeysRecalen(key, f, alt0, neuWert, sonst) {
    const paare = [];
    for (const [k, v] of Object.entries(alt0)) {
      const m = einsatzRe.exec(k);
      if (!m) { sonst(k, v); continue; }
      const erwartet = istObjekt(v) && t(v.name) ? namensSchluessel(v.name) : "";
      const z = einsatzZiel(+m[1], +m[2], +m[3], erwartet);
      if (z.grund) { f.beiseite.push({ von: k, wert: v, grund: z.grund }); continue; }
      paare.push({ von: k, nach: `${M.tag}_${z.bi}_${z.d}_${z.pi}`, wert: v, repli: z.repli });
    }
    const weg = kollisionen(paare, new Set());
    for (const p of paare) {
      if (weg.has(p)) { f.beiseite.push({ von: p.von, wert: p.wert, grund: `collision : plusieurs entrées iraient sur ${p.nach}` }); continue; }
      neuWert[p.nach] = p.wert;
      if (p.nach === p.von) f.unveraendert += 1; else f.verschoben.push({ von: p.von, nach: p.nach, ...(p.repli ? { repli: p.repli } : {}) });
    }
  }
  for (const key of EINSATZ_FAMILIEN) {
    if (!hat(key) || !istObjekt(werte[key])) continue;
    const f = neueFamilie(key); const neuWert = {};
    //  Une clé qui n'a pas la forme `tag_bi_d_pi` ne désigne pas de position :
    //  elle reste où elle est (comptée si elle nomme la semaine).
    einsatzKeysRecalen(key, f, werte[key], neuWert, (k, v) => { if (k.startsWith(M.unterstrich)) f.nichtPositional += 1; neuWert[k] = v; });
    f.beiseite.forEach((b) => beiseiteAlle.push({ key, ...b }));
    abschliessen(f, f.verschoben.length || f.beiseite.length, neuWert);
  }

  //  ⓑ LES CLÉS DE PERSONNE `tag_<nom>`, et leurs références imbriquées
  //     `b<bi>:t<d>:p<pi>` (ou `b<bi>:t<d>`) dans `schichten` et
  //     `gedeckt.schluessel` (conf2, bestaetigung/repository.js).
  const refRe = /^b(\d+):t(\d+)(?::p(\d+))?$/;
  for (const key of PERSONEN_FAMILIEN) {
    if (!hat(key) || !istObjekt(werte[key])) continue;
    const f = neueFamilie(key); const neuWert = {}; let geaendert = false;
    const rest = {};
    einsatzKeysRecalen(key, f, werte[key], neuWert, (k, v) => { rest[k] = v; });
    if (f.verschoben.length || f.beiseite.length) geaendert = true;
    for (const [k, v] of Object.entries(rest)) {
      if (!k.startsWith(M.unterstrich) || !istObjekt(v) || (!istObjekt(v.schichten) && !(istObjekt(v.gedeckt) && Array.isArray(v.gedeckt.schluessel)))) {
        neuWert[k] = v; if (k.startsWith(M.unterstrich)) f.nichtPositional += 1; continue;
      }
      const name = namensSchluessel(k.slice(M.unterstrich.length));
      const ziel = (sk) => {
        const m = refRe.exec(t(sk));
        if (!m) return { grund: "référence d'une forme inconnue" };
        const [bi, d] = [+m[1], +m[2]];
        if (m[3] == null) {
          const s = schichten.get(`${bi}:${d}`);
          if (!s) return { grund: `Kasten ${bi} ou jour ${d} absent de la semaine d'avant` };
          if (s.bi != null) return { ref: `b${s.bi}:t${d}` };
          //  La référence de Schicht d'une personne : les mêmes replis, par son nom.
          const z = repliZiel(s, d, { name, id: "" });
          return z.grund ? z : { ref: `b${z.bi}:t${d}`, repli: z.repli };
        }
        const z = einsatzZiel(bi, d, +m[3], name);
        return z.grund ? z : { ref: `b${z.bi}:t${z.d}:p${z.pi}`, repli: z.repli };
      };
      const e = { ...v };
      if (istObjekt(v.schichten)) {
        const paare = [];
        for (const [sk, sv] of Object.entries(v.schichten)) {
          const z = ziel(sk);
          if (z.grund) f.beiseite.push({ von: `${k}#schichten.${sk}`, wert: sv, grund: z.grund });
          else paare.push({ von: sk, nach: z.ref, wert: sv, repli: z.repli });
        }
        const weg = kollisionen(paare, new Set());
        e.schichten = {};
        for (const p of paare) {
          if (weg.has(p)) { f.beiseite.push({ von: `${k}#schichten.${p.von}`, wert: p.wert, grund: `collision : plusieurs entrées iraient sur ${p.nach}` }); continue; }
          e.schichten[p.nach] = p.wert;
          if (p.nach === p.von) f.unveraendert += 1; else f.verschoben.push({ von: `${k}#schichten.${p.von}`, nach: `${k}#schichten.${p.nach}`, ...(p.repli ? { repli: p.repli } : {}) });
        }
      }
      if (istObjekt(v.gedeckt) && Array.isArray(v.gedeckt.schluessel)) {
        const liste = [];
        for (const sk of v.gedeckt.schluessel) {
          const z = ziel(sk);
          if (z.grund) { f.beiseite.push({ von: `${k}#gedeckt.${sk}`, wert: sk, grund: z.grund }); continue; }
          if (liste.includes(z.ref)) { f.beiseite.push({ von: `${k}#gedeckt.${sk}`, wert: sk, grund: `collision : ${z.ref} déjà couvert` }); continue; }
          liste.push(z.ref);
          if (z.ref === sk) f.unveraendert += 1; else f.verschoben.push({ von: `${k}#gedeckt.${sk}`, nach: `${k}#gedeckt.${z.ref}`, ...(z.repli ? { repli: z.repli } : {}) });
        }
        e.gedeckt = { ...v.gedeckt, schluessel: liste };
      }
      if (JSON.stringify(e) !== JSON.stringify(v)) geaendert = true;
      neuWert[k] = e;
    }
    f.beiseite.forEach((b) => beiseiteAlle.push({ key, ...b }));
    abschliessen(f, geaendert, neuWert);
  }

  //  ⓒ state:warueck : les retours « schicht » de la semaine, par `schichtKey`.
  if (hat("state:warueck") && Array.isArray(werte["state:warueck"])) {
    const key = "state:warueck"; const f = neueFamilie(key); const neuWert = []; const ziele = new Map();
    for (const r of werte[key]) {
      if (!istObjekt(r) || t(r.tag) !== M.tag || !t(r.schichtKey)) { neuWert.push(r); if (istObjekt(r) && t(r.tag) === M.tag) f.nichtPositional += 1; continue; }
      const m = refRe.exec(t(r.schichtKey));
      const z = !m || m[3] == null ? { grund: "schichtKey d'une forme inconnue" } : einsatzZiel(+m[1], +m[2], +m[3], namensSchluessel(r.name));
      if (z.grund) { f.beiseite.push({ von: `${key}#${t(r.id)}`, wert: r, grund: z.grund }); continue; }
      const nach = `b${z.bi}:t${z.d}:p${z.pi}`;
      const kl = `${namensSchluessel(r.name)}|${t(r.id)}|${nach}`;
      if (ziele.has(kl)) { f.beiseite.push({ von: `${key}#${t(r.id)}`, wert: r, grund: `collision sur ${nach}` }); continue; }
      ziele.set(kl, true);
      if (nach === t(r.schichtKey)) { f.unveraendert += 1; neuWert.push(r); }
      else { f.verschoben.push({ von: `${key}#${t(r.id)}:${r.schichtKey}`, nach: `${key}#${t(r.id)}:${nach}`, ...(z.repli ? { repli: z.repli } : {}) }); neuWert.push({ ...r, schichtKey: nach }); }
    }
    f.beiseite.forEach((b) => beiseiteAlle.push({ key, ...b }));
    abschliessen(f, f.verschoben.length || f.beiseite.length, neuWert);
  }

  //  ⓓ LES CLÉS DE KASTEN `tag|bi` ET DE CELLULE `tag|bi|d[…]`.
  const pipeRe = new RegExp(`^${M.tag.replace(/\./g, "\\.")}\\|(\\d+)(?:\\|(\\d+))?(.*)$`);
  const kastenOderSchicht = (bi, d) => {
    if (d == null) { const k = kaesten.get(bi); return !k ? { grund: `Kasten ${bi} absent de la semaine d'avant` } : k; }
    const s = schichten.get(`${bi}:${d}`);
    return !s ? { grund: `Kasten ${bi} ou jour ${d} absent de la semaine d'avant` } : s;
  };
  for (const key of KASTEN_FAMILIEN) {
    if (!hat(key) || !istObjekt(werte[key])) continue;
    const f = neueFamilie(key); const neuWert = {}; const paare = [];
    for (const [k, v] of Object.entries(werte[key])) {
      const m = pipeRe.exec(k);
      if (!m) { neuWert[k] = v; continue; }
      const d = m[2] == null ? null : +m[2];
      const z = kastenOderSchicht(+m[1], d);
      if (z.bi == null) { f.beiseite.push({ von: k, wert: v, grund: z.grund }); continue; }
      paare.push({ von: k, nach: `${M.tag}|${z.bi}${d == null ? "" : `|${d}`}${m[3]}`, wert: v });
    }
    const weg = kollisionen(paare, new Set(Object.keys(neuWert)));
    for (const p of paare) {
      if (weg.has(p)) { f.beiseite.push({ von: p.von, wert: p.wert, grund: `collision : plusieurs entrées iraient sur ${p.nach}` }); continue; }
      neuWert[p.nach] = p.wert;
      if (p.nach === p.von) f.unveraendert += 1; else f.verschoben.push({ von: p.von, nach: p.nach });
    }
    f.beiseite.forEach((b) => beiseiteAlle.push({ key, ...b }));
    abschliessen(f, f.verschoben.length || f.beiseite.length, neuWert);
  }

  let hinweiseOffen = false;
  //  ⓔ state:hinweise `wi_bi` (wi = rang de l'étiquette dans plan:index).
  if (hat("state:hinweise") && istObjekt(werte["state:hinweise"])) {
    const idx = werte["plan:index"];
    const tags = Array.isArray(idx) ? idx : (istObjekt(idx) && Array.isArray(idx.tags) ? idx.tags : null);
    const wi = tags ? tags.map(t).indexOf(M.tag) : -1;
    const key = "state:hinweise"; const f = neueFamilie(key); const neuWert = {}; const paare = [];
    const re = new RegExp(`^${wi}_(\\d+)$`);
    for (const [k, v] of Object.entries(werte[key])) {
      const m = wi >= 0 ? re.exec(k) : null;
      if (!m) { const mp = pipeRe.exec(k); const zp = mp && mp[2] == null && !mp[3] ? kastenOderSchicht(+mp[1], null) : null; if (!zp) { neuWert[k] = v; continue; } if (zp.bi == null) { f.beiseite.push({ von: k, wert: v, grund: zp.grund }); continue; } paare.push({ von: k, nach: `${M.tag}|${zp.bi}`, wert: v }); continue; }   // L-REFUS-7 · A#5/X5 : clé stable `tag|bi`
      const z = kastenOderSchicht(+m[1], null);
      if (z.bi == null) { f.beiseite.push({ von: k, wert: v, grund: z.grund }); continue; }
      paare.push({ von: k, nach: `${wi}_${z.bi}`, wert: v });
    }
    const weg = kollisionen(paare, new Set(Object.keys(neuWert)));
    for (const p of paare) {
      if (weg.has(p)) { f.beiseite.push({ von: p.von, wert: p.wert, grund: `collision sur ${p.nach}` }); continue; }
      neuWert[p.nach] = p.wert;
      if (p.nach === p.von) f.unveraendert += 1; else f.verschoben.push({ von: p.von, nach: p.nach });
    }
    if (wi < 0 && Object.keys(werte[key]).length) hinweiseOffen = true;
    f.beiseite.forEach((b) => beiseiteAlle.push({ key, ...b }));
    abschliessen(f, f.verschoben.length || f.beiseite.length, neuWert);
  }

  //  ⓖ LES FILS DE CHAT (06.11, étape 5). Un fil de chantier s'appelle
  //     `b_<slug>_b<bi>` (chat/logic.js `baustelleKonvId`) : il est rangé par
  //     l'INDEX du Kasten. Un fil privé `d_b_<slug>_b<bi>_<a>__<b>` porte le
  //     même index ; un fil de Schicht `s_<slug>_b<bi>_t<d>` porte aussi le
  //     jour. Leurs messages vivent sous `chat:konv:<id>`, et `state:chatindex`
  //     les énumère. Un fil ne doit jamais changer de chantier (donc de
  //     personnes) ni disparaître :
  //       · le fil d'un Kasten va au chantier du MÊME NOM dans la semaine
  //         finale (`baustelleFadenName`, la règle de fusion n°485) : il reste
  //         où il est si son index y porte encore ce chantier, sinon il rejoint
  //         le fil canonique (plus petit index) du chantier ;
  //       · un Kasten sans nom suit son Kasten (kastenTabelle) ; un fil de
  //         Schicht suit sa Schicht ;
  //       · plusieurs fils qui arrivent au même id sont réunis, chaque message
  //         une fois (par son id) ;
  //       · sans destination unique : le magasin entier va dans la sauvegarde,
  //         listé, et son ancien id est vidé — il ne parle plus au nom d'un
  //         autre chantier.
  //     Les magasins `chat:konv:<id>` doivent avoir été LUS : ceux qui
  //     manquent sont rendus dans `chatZuLesen`, et l'outil refuse d'écrire
  //     sans eux.
  const chatZuLesen = [];
  //  Le nom de chantier de chaque Kasten (règle de fusion n°485,
  //  `baustelleFadenName`), avant et après, et le Kasten canonique du nom.
  const namen = (week) => {
    const m = new Map();
    for (const e of weekEinsaetze(week)) { if (!e || !e.name || m.has(e.block)) continue; const n = baustelleFadenName(e.baustelle); if (n) m.set(e.block, n); }
    return m;
  };
  const altNamen = namen(alt), finNamen = namen(fin);
  const kanon = new Map();
  for (const [b, n] of [...finNamen].sort((x, y) => x[0] - y[0])) if (!kanon.has(n)) kanon.set(n, b);
  if (hat("state:chatindex") && Array.isArray(werte["state:chatindex"])) {
    const key = "state:chatindex"; const f = neueFamilie(key);
    const kastenFaden = (bi) => {
      const n = altNamen.get(bi);
      if (n) {
        if (finNamen.get(bi) === n) return { bi };
        return kanon.has(n) ? { bi: kanon.get(n) } : { grund: `le chantier « ${n} » n'est plus dans la semaine finale` };
      }
      const z = kaesten.get(bi);
      return z && z.bi != null ? { bi: z.bi } : { grund: z ? z.grund : `Kasten ${bi} absent de la semaine d'avant` };
    };
    const esc = M.slug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const RE_B = new RegExp(`^(d_)?b_${esc}_b(\\d+)(_.+)?$`);
    const RE_S = new RegExp(`^(d_)?s_${esc}_b(\\d+)_t(\\d+)(_.+)?$`);
    const fadenZiel = (id) => {
      let m;
      if ((m = RE_S.exec(id))) {
        if (!m[1] && m[4]) return null;
        const z = schichten.get(`${m[2]}:${m[3]}`);
        return !z ? { grund: "Schicht absente de la semaine d'avant" } : z.bi == null ? { grund: z.grund } : { id: `${m[1] || ""}s_${M.slug}_b${z.bi}_t${m[3]}${m[4] || ""}` };
      }
      if ((m = RE_B.exec(id))) {
        if (!m[1] && m[3]) return null;
        const z = kastenFaden(+m[2]);
        return z.grund ? z : { id: `${m[1] || ""}b_${M.slug}_b${z.bi}${m[3] || ""}` };
      }
      return null;
    };
    const ziele = new Map(); const neuIndex = []; const weg = [];
    for (const id of werte[key]) {
      const z = typeof id === "string" ? fadenZiel(id) : null;
      if (!z) { if (!neuIndex.includes(id)) neuIndex.push(id); continue; }
      if (z.grund) { weg.push({ id, grund: z.grund }); if (!neuIndex.includes(id)) neuIndex.push(id); continue; }
      ziele.set(id, z.id);
      if (!neuIndex.includes(z.id)) neuIndex.push(z.id);
      if (z.id === id) f.unveraendert += 1; else f.verschoben.push({ von: id, nach: z.id });
    }
    //  Les magasins touchés : chaque source qui bouge, chaque cible, chaque fil de côté.
    const quellenVon = new Map();
    for (const [von, nach] of ziele) quellenVon.set(nach, [...(quellenVon.get(nach) || []), von]);
    const betroffen = new Set([...f.verschoben.flatMap((v) => [v.von, v.nach]), ...weg.map((w) => w.id)]);
    const gelesen = (k) => Object.prototype.hasOwnProperty.call(werte, k);
    for (const id of betroffen) if (!gelesen(`chat:konv:${id}`)) chatZuLesen.push(`chat:konv:${id}`);
    const chatNeu = {};
    if (!chatZuLesen.length) {
      const laden = (id) => { const v = werte[`chat:konv:${id}`]; return istObjekt(v) ? v : null; };
      for (const id of betroffen) {
        const quellen = quellenVon.get(id) || [];
        const eigen = laden(id);
        const basis = quellen.includes(id) ? eigen : (quellen.length ? laden(quellen[0]) : eigen);
        if (!quellen.length) { if (eigen && (eigen.messages || []).length) chatNeu[`chat:konv:${id}`] = { ...eigen, messages: [] }; continue; }
        const gesehen = new Set(); const messages = [];
        for (const q of [...quellen.filter((x) => x === id), ...quellen.filter((x) => x !== id)]) {
          for (const msg of ((laden(q) || {}).messages || [])) {
            const mid = istObjekt(msg) && t(msg.id) ? t(msg.id) : JSON.stringify(msg);
            if (gesehen.has(mid)) continue; gesehen.add(mid); messages.push(msg);
          }
        }
        const neuWert = { ...(basis || {}), messages };
        if (JSON.stringify(neuWert) !== JSON.stringify(eigen || { messages: [] })) chatNeu[`chat:konv:${id}`] = neuWert;
      }
      for (const w of weg) {
        const v = laden(w.id);
        f.beiseite.push({ von: w.id, wert: w.id, grund: w.grund });
        if (v && (v.messages || []).length) beiseiteAlle.push({ key: `chat:konv:${w.id}`, von: `chat:konv:${w.id}`, wert: v, grund: w.grund });
      }
    } else for (const w of weg) f.beiseite.push({ von: w.id, wert: w.id, grund: w.grund });
    f.beiseite.forEach((b) => beiseiteAlle.push({ key, ...b }));
    f.chatNeu = chatNeu;
    abschliessen(f, JSON.stringify(neuIndex) !== JSON.stringify(werte[key]), neuIndex);
  }

  //  ⓕ LES MAGASINS DE VALEURS (06.11, étape 4). Une chaîne qui EST une
  //     référence positionnelle complète de la semaine est recalée par la
  //     même règle :
  //       `tag_bi_d_pi` (Einsatz : la personne de la case d'avant),
  //       `tag:bi:d:<ma>` (Check-in : la personne nommée, fiche ou nom),
  //       `tag:b<bi>:t<d>[:p<pi>]` (refId), `tag|bi|d` (Schicht), `tag|bi` (Kasten).
  //     Une chaîne qui NOMME la semaine sans être une telle référence
  //     (identifiants de conversation, clés composées) n'est pas touchée :
  //     elle est imprimée avec son chemin pour une revue à la main, comme
  //     toute référence qui ne trouve pas sa correspondance unique.
  const unbehandelt = [];
  if (hinweiseOffen) unbehandelt.push({ key: "state:hinweise", eintraege: Object.keys(werte["state:hinweise"]).map((x) => ({ pfad: x, ref: x, grund: "plan:index ne nomme pas la semaine : les clés `wi_bi` ne se résolvent pas" })) });
  const esc = M.tag.replace(/\./g, "\\.");
  const RE_EINSATZ = new RegExp(`^${esc}_(\\d+)_(\\d+)_(\\d+)$`);
  const RE_ZUWEISUNG = new RegExp(`^${esc}:(\\d+):(\\d+):(.+)$`);
  const RE_REFID = new RegExp(`^${esc}:b(\\d+):t(\\d+)(?::p(\\d+))?$`);
  const RE_PIPE = new RegExp(`^${esc}\\|(\\d+)(?:\\|(\\d+))?$`);
  //  Une chaîne avec des blancs est de la PROSE (le texte d'un message déjà
  //  envoyé, « *Einsatzplan KW 43* … ») : une trace, jamais une référence ;
  //  décision du coordinateur du 06.11 : elle ne bouge pas.
  const nenntTag = (x) => x !== M.tag && !/\s/.test(x) && (x.includes(M.tag) || x.includes(`_${M.slug}_`) || x.startsWith(`b_${M.slug}_`));
  //  Une référence complète derrière un préfixe (`auto:ln:<tag>|bi|d`,
  //  todo/logic.js vorschlagKeyFuer) : le préfixe reste, la référence suit.
  const RE_EINGEBETTET = new RegExp(`^(.+:)(${esc}(?:\\|\\d+(?:\\|\\d+)?|_\\d+_\\d+_\\d+))$`);
  //  Un Kasten d'une référence de valeur qui ne se retrouve pas par ses
  //  Schichten (semaine partielle : ses jours se partagent) suit son CHANTIER
  //  par le nom, comme un fil de chat : le Kasten canonique du même nom.
  const kastenNachName = (bi) => {
    const n = altNamen.get(bi);
    if (!n) return null;
    if (finNamen.get(bi) === n) return { bi, repli: `suit son chantier « ${n} » par le nom` };
    return kanon.has(n) ? { bi: kanon.get(n), repli: `suit son chantier « ${n} » par le nom` } : null;
  };
  //  Sans correspondance unique : l'ancienne position désigne-t-elle
  //  maintenant AUTRE CHOSE dans la semaine finale ? Si oui, le lien est
  //  coupé (sinon il viserait un autre homme ou une autre Schicht) ; sinon il
  //  ne désigne plus rien, il reste, et la liste le justifie.
  const repereAm = (week, bi, d) => { const b = week && week.blocks && week.blocks[bi]; return b && b.days && aktiv(b.days[d]) ? schichtRepere(b, d) : ""; };
  const personAm = (week, bi, d, pi) => { const b = week && week.blocks && week.blocks[bi]; const x = b && b.pers && b.pers[pi] && b.pers[pi].perDay && b.pers[pi].perDay[d]; return person(x); };
  const besetztAnders = (x) => {
    let m;
    const gleichePerson = (a, b) => (a.id && b.id ? a.id === b.id : a.name === b.name);
    if ((m = RE_EINSATZ.exec(x)) || ((m = RE_REFID.exec(x)) && m[3] != null)) {
      const [bi, d, pi] = [+m[1], +m[2], +m[3]];
      const a = personAm(alt, bi, d, pi), n = personAm(fin, bi, d, pi);
      return !!n.name && (!a.name || !gleichePerson(a, n) || repereAm(alt, bi, d) !== repereAm(fin, bi, d));
    }
    if ((m = RE_ZUWEISUNG.exec(x)) || (m = RE_REFID.exec(x))) {
      const n = repereAm(fin, +m[1], +m[2]);
      return !!n && n !== repereAm(alt, +m[1], +m[2]);
    }
    if ((m = RE_PIPE.exec(x))) {
      if (m[2] != null) { const n = repereAm(fin, +m[1], +m[2]); return !!n && n !== repereAm(alt, +m[1], +m[2]); }
      const nf = finNamen.get(+m[1]);
      return !!(fin.blocks || [])[+m[1]] && nf !== altNamen.get(+m[1]);
    }
    return false;
  };
  /** La nouvelle chaîne, `{ neu, repli? }`, ou `{ grund }`, ou null (pas une référence). */
  const wertRef = (x) => {
    let m;
    if ((m = RE_EINSATZ.exec(x))) { const z = einsatzZiel(+m[1], +m[2], +m[3], ""); return z.grund ? z : { neu: `${M.tag}_${z.bi}_${z.d}_${z.pi}`, repli: z.repli }; }
    if ((m = RE_ZUWEISUNG.exec(x))) {
      const ma = t(m[3]);
      //  `<ma>` est une fiche ou un nom : on essaie les deux, et on n'accepte
      //  que si les essais qui aboutissent disent la même chose.
      const essais = [personZiel(+m[1], +m[2], { name: "\u0000", id: ma }), personZiel(+m[1], +m[2], { name: namensSchluessel(ma), id: "" })].filter((z) => !z.grund);
      const ziele = [...new Set(essais.map((z) => `${z.bi}:${z.d}`))];
      if (ziele.length !== 1) return { grund: essais.length ? "la personne mène à deux Schichten différentes" : "personne introuvable dans sa Schicht finale" };
      return { neu: `${M.tag}:${essais[0].bi}:${essais[0].d}:${m[3]}`, repli: essais[0].repli };
    }
    if ((m = RE_REFID.exec(x))) {
      if (m[3] != null) { const z = einsatzZiel(+m[1], +m[2], +m[3], ""); return z.grund ? z : { neu: `${M.tag}:b${z.bi}:t${z.d}:p${z.pi}`, repli: z.repli }; }
      const s2 = schichten.get(`${m[1]}:${m[2]}`);
      return !s2 ? { grund: "Schicht absente de la semaine d'avant" } : s2.bi == null ? { grund: s2.grund } : { neu: `${M.tag}:b${s2.bi}:t${m[2]}` };
    }
    if ((m = RE_PIPE.exec(x))) {
      const z = kastenOderSchicht(+m[1], m[2] == null ? null : +m[2]);
      if (z.bi == null && m[2] == null) { const n = kastenNachName(+m[1]); if (n) return { neu: `${M.tag}|${n.bi}`, repli: n.repli }; }
      return z.bi == null ? { grund: z.grund } : { neu: `${M.tag}|${z.bi}${m[2] == null ? "" : `|${m[2]}`}` };
    }
    if ((m = RE_EINGEBETTET.exec(x))) {
      const r = wertRef(m[2]);
      return !r || r.grund ? (r ? { ...r, innen: m[2], praefix: m[1] } : null) : { neu: `${m[1]}${r.neu}`, repli: r.repli };
    }
    return null;
  };
  for (const key of WERT_FAMILIEN) {
    if (!hat(key)) continue;
    const f = neueFamilie(key); const revue = []; let gesehen = false; f.ersetzungen = [];
    const gehen = (v, pfad, weg = []) => {
      if (typeof v === "string") {
        const r = wertRef(v);
        if (r == null) { if (nenntTag(v)) revue.push({ pfad, ref: v, grund: "nomme la semaine sans être une référence positionnelle reconnue" }); return v; }
        gesehen = true;
        if (r.grund) {
          const innen = r.innen || v;
          if (besetztAnders(innen)) {
            const neu2 = `beiseite:${v}`;
            f.beiseite.push({ von: pfad, wert: v, grund: `${r.grund} ; l'ancienne position désigne maintenant autre chose : lien coupé` });
            f.ersetzungen.push({ pfad: weg, von: v, nach: neu2 });
            return neu2;
          }
          revue.push({ pfad, ref: v, grund: `${r.grund} ; la position n'existe plus ou ne désigne personne d'autre : la référence ne vise plus rien`, justifiee: true });
          return v;
        }
        if (r.neu === v) f.unveraendert += 1;
        else { f.verschoben.push({ von: `${pfad}=${v}`, nach: `${pfad}=${r.neu}`, ...(r.repli ? { repli: r.repli } : {}) }); f.ersetzungen.push({ pfad: weg, von: v, nach: r.neu }); }
        return r.neu;
      }
      if (Array.isArray(v)) return v.map((x, i) => gehen(x, `${pfad}[${i}]`, [...weg, i]));
      if (istObjekt(v)) {
        const o = {};
        for (const [k2, x] of Object.entries(v)) {
          if (nenntTag(k2)) revue.push({ pfad: `${pfad}${pfad ? "." : ""}${k2}`, ref: k2, grund: "une CLÉ d'objet nomme la semaine : non renommée" });
          o[k2] = gehen(x, `${pfad}${pfad ? "." : ""}${k2}`, [...weg, k2]);
        }
        return o;
      }
      return v;
    };
    const neuWert = gehen(werte[key], "");
    if (revue.length) unbehandelt.push({ key, eintraege: revue });
    f.beiseite.forEach((b) => beiseiteAlle.push({ key, ...b }));
    if (gesehen) abschliessen(f, f.verschoben.length > 0 || f.beiseite.length > 0, neuWert);
  }

  //  ⓖ 06.11.2026 (2e essai au staging, semaine 28.09) — UN TANKBELEG NE
  //     SUIT PAS SON CHANTIER SANS SA FREIGABE. trg_10_tankbeleg_freigabe
  //     refuse un rattachement « tag|bi » qui CHANGE si la demande du Beleg
  //     porte une liste freigegebenFuer sans Schicht de ce Kasten. Quand la
  //     Freigabe a été coupée (sa Schicht a disparu) alors que le Beleg suit
  //     son chantier par le nom, le déplacement serait refusé, et étendre la
  //     Freigabe au chantier reviendrait à autoriser du carburant pour une
  //     Schicht que personne n'a validée (décision du Inhaber, 27.10).
  //     RÈGLE : la même que le déclencheur, jouée sur la fuelreq FINALE ; un
  //     rattachement qu'elle refuserait est MIS DE CÔTÉ entier (sauvegarde,
  //     retour par `weg`) : le Beleg redevient « à rattacher » dans l'app.
  const tf = familien.find((f) => f.key === "state:tankbelegzuordnung" && f.neu !== undefined && istObjekt(f.neu));
  if (tf) {
    const ff = familien.find((f) => f.key === "state:fuelreq" && f.neu !== undefined);
    const frFinal = ff ? ff.neu : werte["state:fuelreq"];
    const altZ = istObjekt(werte["state:tankbelegzuordnung"]) ? werte["state:tankbelegzuordnung"] : {};
    for (const [beleg, rec] of Object.entries(tf.neu)) {
      if (JSON.stringify(altZ[beleg]) === JSON.stringify(rec)) continue;
      const ziel = tankbelegFreigabeFehler(frFinal, beleg, rec);
      if (ziel == null) continue;
      delete tf.neu[beleg];
      const drin = (pf) => pf === beleg || pf.startsWith(`${beleg}.`) || pf.startsWith(`${beleg}[`);
      tf.verschoben = tf.verschoben.filter((v) => !drin(String(v.von).split("=")[0]));
      tf.ersetzungen = tf.ersetzungen.filter((e) => !(Array.isArray(e.pfad) && e.pfad[0] === beleg));
      tf.beiseite = tf.beiseite.filter((b) => !drin(String(b.von)));
      for (let i = beiseiteAlle.length - 1; i >= 0; i--) if (beiseiteAlle[i].key === tf.key && drin(String(beiseiteAlle[i].von))) beiseiteAlle.splice(i, 1);
      const b = { von: beleg, wert: altZ[beleg], grund: `rattachement → ${ziel} : la Freigabe de sa demande ne couvre plus ce Kasten après le recalage (Freigabe coupée) ; le Beleg est à rattacher à la main` };
      tf.beiseite.push(b); beiseiteAlle.push({ key: tf.key, ...b });
      tf.ersetzungen.push({ pfad: [beleg], von: altZ[beleg], weg: true });
    }
  }

  //  LA CLÉ DE SAUVEGARDE : ce qui va beiseite s'AJOUTE à ce qu'elle porte.
  const beiseiteKey = beiseiteSchluessel(M.tag);
  const vorher = istObjekt(werte[beiseiteKey]) && Array.isArray(werte[beiseiteKey].eintraege) ? werte[beiseiteKey] : null;
  //  06.11 (relance après un retour) : une entrée déjà gardée À L'IDENTIQUE
  //  (même clé, même place, même valeur) n'est pas ajoutée une seconde fois ;
  //  rien de neuf, rien à écrire.
  const schonDa = new Set((vorher ? vorher.eintraege : []).map((e) => JSON.stringify([e && e.key, e && e.von, e && e.wert])));
  const neuBeiseite = beiseiteAlle.filter((b) => !schonDa.has(JSON.stringify([b.key, b.von, b.wert])));
  const beiseiteNeu = neuBeiseite.length
    ? { tag: M.tag, eintraege: [...(vorher ? vorher.eintraege : []), ...neuBeiseite.map((b) => ({ key: b.key, von: b.von, wert: b.wert, grund: b.grund }))] }
    : undefined;

  return { merkmale: M, woche: fin, herkunft, materialVerworfen, familien, beiseiteKey, beiseiteNeu, unbehandelt, chatZuLesen };
}

/** Les clés que le recalage ÉCRIT (avec leur nouvelle valeur). */
export function umschluesselnZuSchreiben(plan) {
  const l = (plan && plan.familien ? plan.familien : []).filter((f) => f.neu !== undefined).map((f) => ({ key: f.key, neu: f.neu }));
  //  Les magasins des fils de chat déplacés, réunis ou mis de côté.
  for (const f of (plan && plan.familien) || []) for (const [key, neu] of Object.entries(f.chatNeu || {})) l.push({ key, neu });
  if (plan && plan.beiseiteNeu) l.push({ key: plan.beiseiteKey, neu: plan.beiseiteNeu, beiseite: true });
  return l;
}

/**
 * 06.11.2026 (échec partiel au staging, semaine 28.09) — L'ORDRE D'ÉCRITURE.
 * trg_10_tankbeleg_freigabe juge chaque rattachement « tag|bi » de
 * state:tankbelegzuordnung contre la valeur EN PLACE de state:fuelreq
 * (freigegebenFuer). Recalée avant fuelreq, la nouvelle cible est refusée
 * (23514). Règle, dans les deux sens (écriture et retour) : la sauvegarde
 * « beiseite » d'abord, puis state:fuelreq AVANT state:tankbelegzuordnung ;
 * le reste garde son ordre.
 */
export function schreibReihenfolge(liste) {
  const l = [...(liste || [])].sort((a, b) => Number(!!b.beiseite) - Number(!!a.beiseite));
  const fi = l.findIndex((z) => z.key === "state:fuelreq"), ti = l.findIndex((z) => z.key === "state:tankbelegzuordnung");
  if (fi > -1 && ti > -1 && fi > ti) { const [f] = l.splice(fi, 1); l.splice(ti, 0, f); }
  return l;
}

/**
 * La règle de public.tankbeleg_freigabe_ziele_pruefen (20261027100000), en JS,
 * pour UN rattachement : le premier baustelleKey « tag|bi » que la demande du
 * Beleg (beleg → transaktionId → anfrageId → freigegebenFuer) ne couvre pas,
 * ou null. Pas de demande, pas de liste, liste vide : rien n'est jugé.
 */
export function tankbelegFreigabeFehler(fr, beleg, rec) {
  if (!istObjekt(fr) || !istObjekt(rec)) return null;
  const liste = (x) => (Array.isArray(x) ? x : []);
  const txt = (x) => (x == null ? "" : typeof x === "string" ? x : JSON.stringify(x));
  const b = liste(fr.belege).find((x) => istObjekt(x) && txt(x.id) === beleg);
  const tx = b ? txt(b.transaktionId) : "";
  if (!tx) return null;
  const t = liste(fr.transaktionen).find((x) => istObjekt(x) && txt(x.id) === tx);
  const anf = t ? txt(t.anfrageId) : "";
  if (!anf) return null;
  const a = liste(fr.anfragen).find((x) => istObjekt(x) && txt(x.id) === anf);
  const frei = a ? a.freigegebenFuer : null;
  if (!Array.isArray(frei) || !frei.length) return null;
  const ziele = Array.isArray(rec.ziele) ? rec.ziele : rec.baustelleKey ? [{ baustelleKey: rec.baustelleKey }] : [];
  for (const z of ziele) {
    const kk = istObjekt(z) ? txt(z.baustelleKey) : "";
    if (!kk) continue;
    const m = /^([\s\S]*)\|([0-9]+)$/.exec(kk);
    if (!m) continue;
    const praefix = `${m[1]}_${m[2]}_`;
    if (!frei.some((f) => txt(f).startsWith(praefix))) return kk;
  }
  return null;
}

/** Les clés que l'outil doit LIRE pour le recalage. */
export function umschluesselnZuLesen(tag) {
  return ["plan:index", ...EINSATZ_FAMILIEN, ...PERSONEN_FAMILIEN, "state:warueck", ...KASTEN_FAMILIEN, "state:hinweise", ...WERT_FAMILIEN, "state:chatindex", beiseiteSchluessel(tag)];
}

// ------------------------------------------------------------
//  LE RETOUR NE REMET QUE LA SEMAINE.
//  La photo garde la valeur ENTIÈRE de chaque magasin recalé ; ces magasins
//  portent toutes les semaines. Remettre la valeur entière effacerait ce que
//  l'app a écrit depuis pour les AUTRES semaines (des heures réelles, par
//  exemple). Le retour reprend donc la valeur d'aujourd'hui, en retire les
//  entrées de la semaine `tag` et y remet celles de la photo, selon la même
//  règle d'appartenance (kw41Loeschplan) que le recalage.
// ------------------------------------------------------------
export function wocheZurueckspielen({ tag, key, jetzt, photo, wi = -1 }) {
  const M = wochenMerkmale(tag);
  if (key === "state:chatindex") {
    const gehoert = (id) => typeof id === "string" && new RegExp(`^(d_)?[bs]_${M.slug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}_b\\d+`).test(id);
    const rest = (Array.isArray(jetzt) ? jetzt : []).filter((id) => !gehoert(id));
    return [...rest, ...(Array.isArray(photo) ? photo : []).filter((id) => gehoert(id) && !rest.includes(id))];
  }
  if (key === "state:warueck") {
    const gehoert = (r) => istObjekt(r) && t(r.tag) === M.tag;
    return [...(Array.isArray(jetzt) ? jetzt : []).filter((r) => !gehoert(r)), ...(Array.isArray(photo) ? photo : []).filter(gehoert)];
  }
  const gehoert = EINSATZ_FAMILIEN.includes(key) || PERSONEN_FAMILIEN.includes(key) ? (k) => k.startsWith(M.unterstrich)
    : KASTEN_FAMILIEN.includes(key) ? (k) => k.startsWith(M.pipe)
    : key === "state:hinweise" ? (k) => (wi >= 0 && new RegExp(`^${wi}_\\d+$`).test(k)) || /^\d+$/.test(k.startsWith(M.pipe) ? k.slice(M.pipe.length) : "")   // L-REFUS-7 · A#5/X5
    : null;
  if (!gehoert) throw new Error(`${key} n'est pas un magasin recalé : pas de retour partiel`);
  const neu = {};
  for (const [k, v] of Object.entries(istObjekt(jetzt) ? jetzt : {})) if (!gehoert(k)) neu[k] = v;
  for (const [k, v] of Object.entries(istObjekt(photo) ? photo : {})) if (gehoert(k)) neu[k] = v;
  return neu;
}

/** Le retour d'une famille de VALEURS : chaque chaîne recalée revient à son
 *  ancienne forme, au même chemin, SEULEMENT si elle y porte encore la valeur
 *  que le recalage a écrite. Ce que l'app a écrit depuis (une tâche ajoutée,
 *  une référence changée) reste. */
export function wertZurueckspielen(jetzt, ersetzungen) {
  const neu = kopie(jetzt);
  for (const e of ersetzungen || []) {
    const weg = Array.isArray(e && e.pfad) ? e.pfad : null;
    if (!weg) continue;
    if (!weg.length) { if (neu === e.nach) return e.von; continue; }
    //  Une entrée RETIRÉE par le recalage (`weg`) : remise si sa place est
    //  toujours vide (rien de ce que l'app a posé depuis n'est écrasé).
    if (e.weg) {
      let o2 = neu;
      for (const s2 of weg.slice(0, -1)) { o2 = o2 == null ? undefined : o2[s2]; }
      if (o2 != null && typeof o2 === "object" && !Object.prototype.hasOwnProperty.call(o2, weg[weg.length - 1])) o2[weg[weg.length - 1]] = e.von;
      continue;
    }
    let o = neu;
    for (const s2 of weg.slice(0, -1)) { o = o == null ? undefined : o[s2]; }
    const letzt = weg[weg.length - 1];
    if (o != null && typeof o === "object" && o[letzt] === e.nach) o[letzt] = e.von;
  }
  return neu;
}
