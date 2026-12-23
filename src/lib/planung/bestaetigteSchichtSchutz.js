// ============================================================
//  HOTFIX 19.11 (propriétaire) — UNE SCHICHT CONFIRMÉE NE DISPARAÎT PLUS EN SILENCE.
//
//  Constat (prod, KW47) : des Schichten déjà confirmées (`state:conf2`, st = « bestaetigt »)
//  ont été réattribuées à la main dans l'écran du plan. L'Einsatzleitung n'a rien vu qui
//  l'avertisse ; le Mitarbeiter a vu sa Schicht disparaître sans un mot.
//
//  Clé NEUVE, ÉTEINTE : `planung:bestaetigte_schicht_schutz_1119`.
//   AUS (absente, autre valeur, carte illisible) : rien ne change, ni à l'écran du plan, ni
//        dans la cloche, ni chez le Mitarbeiter.
//   AN : ① le plan DEMANDE avant de retirer / remplacer une personne qui a confirmé la case ;
//        Abbrechen = rien n'est écrit ;
//        ② la personne retirée reçoit la cloche « schicht_entfernt » qui existe déjà
//        (`meldeEntfernt` → `melde`), avec jour, heure, Baustelle ;
//        ③ chez le Mitarbeiter (semaine en cours et suivante), une ligne grise dit la
//        Schicht confirmée qui n'est plus à lui (lue dans le `snap` de conf2).
//  Aucune écriture nouvelle : on LIT conf2 (déjà chargé par `useBestaetigung`) et on
//  réutilise la cloche existante. Fiche : docs/schalter/planung-bestaetigte-schicht-schutz-1119.md
//
//  Pur : ni React, ni réseau, ni magasin.
// ============================================================
import { schalterAn } from "../schalterKarte.js";
import { clean, gleicherName, namensSchluessel } from "../format.js";
import { wochenEintragSchluessel } from "../wochenEintrag.js";   // HF 19.11 : la clé A22 sans maId
import { DAYS, dayDate, isoDay } from "../dates.js";

export const SCHICHT_SCHUTZ_SCHALTER = "planung:bestaetigte_schicht_schutz_1119";

let forciert = null;
/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function schichtSchutzAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(SCHICHT_SCHUTZ_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function schichtSchutzSetzen(an) { forciert = an == null ? null : !!an; }

export const SCHUTZ_TEXT = Object.freeze({
  titel: "Bestätigte Schicht ändern?",
  hatBestaetigt: "hat diese Schicht bestätigt.",
  habenBestaetigt: "haben diese Schicht bestätigt.",
  trotzdem: "Trotzdem ändern?",
  wirdBenachrichtigt: "Die Person wird benachrichtigt.",
  werdenBenachrichtigt: "Die Personen werden benachrichtigt.",
  ok: "Trotzdem ändern",
  titelMehrere: "Bestätigte Schichten ändern?",
  eineBetroffen: "bestätigte Schicht betroffen",
  mehrereBetroffen: "bestätigte Schichten betroffen",
  meldungTitel: "Bestätigte Schicht geändert",
  meldung: "Deine bestätigte Schicht wurde dir abgenommen / geändert. Du bist dafür nicht mehr eingeplant.",
  zeileVor: "Schicht am",
  zeileNach: "geändert – nicht mehr für dich eingeplant", zeileWartet: "zurzeit zurückgehalten – du stehst weiter im Plan. Frag deine Disposition, zum Beispiel ob ein Nachweis fehlt oder abgelaufen ist.",
  // R9 (19.11) : le motif quand la case est VIDÉE (personne d'autre n'est inscrit).
  ausgetragen: "Du bist aus dieser Schicht ausgetragen worden.",
});

/** R9 (19.11) — le motif du retrait quand la case est VIDÉE. `wechsel` : le rendu de
 *  `empfaengerWechsel` (personen.js). Sous AN, si quelqu'un quitte la case et que PERSONNE
 *  ne la reçoit (`neu` vide), le motif dit « ausgetragen » : « Jemand anderes ist … eingetragen »
 *  serait faux. Rend `null` dans tous les autres cas (AUS, quelqu'un d'autre inscrit, `wechsel`
 *  sans listes) : l'appelant garde alors son motif d'hier. */
export function austragGrund(wechsel) {
  if (!wechsel || !Array.isArray(wechsel.neu) || !Array.isArray(wechsel.entfallen)) return null;
  if (wechsel.neu.length || !wechsel.entfallen.length || !schichtSchutzAn()) return null;
  return SCHUTZ_TEXT.ausgetragen;
}

const id = (x) => String(x);

/** Les clés de semaine d'une personne dans conf2 : le maId (A22), puis le nom (`wKey` de la prod :
 *  `namensSchluessel`), puis toute clé de CE jour dont le nom se lit pareil (une clé d'avant n°323). */
function personSchluessel(conf2, weekTag, name, maId) {
  const k = [];
  const m = clean(maId);
  if (m) k.push(`${weekTag}_${m}`);
  const n = namensSchluessel(name);
  if (n) {
    k.push(`${weekTag}_${n}`);
    const praefix = `${weekTag}_`;
    for (const x of Object.keys(conf2 || {})) if (x.startsWith(praefix) && !k.includes(x) && namensSchluessel(x.slice(praefix.length)) === n) k.push(x);
    //  HF 19.11 (homonym-lesen) : SANS maId, sous A22 seulement, la clé « <tag>_<maId> » se retrouve par
    //  le nom inscrit dans l'entrée (lib/wochenEintrag.js, comme wKeySuchen). Avec une maId : jamais —
    //  l'entrée d'une homonyme d'un autre maId ne se lit pas pour celle-ci. AUS : rien de plus.
    if (!m) { const x = wochenEintragSchluessel(conf2, weekTag, name, null); if (x && !k.includes(x)) k.push(x); }
  }
  return k;
}

/** L'entrée conf2 de CETTE personne pour CETTE Schicht (`b:t:p`, puis `b:t` du serveur), ou null. */
export function eintragDerSchicht(conf2, weekTag, person, bi, d, pi) {
  if (!conf2 || typeof conf2 !== "object" || !person) return null;
  for (const wk of personSchluessel(conf2, weekTag, person.name, person.maId)) {
    const sch = conf2[wk] && conf2[wk].schichten;
    if (!sch || typeof sch !== "object") continue;
    const e = sch[`b${bi}:t${d}:p${pi}`] || sch[`b${bi}:t${d}`];
    if (e) return e;
  }
  return null;
}

/** Parmi ceux qui quittent la case (`empfaengerWechsel(...).entfallen`), ceux dont conf2 dit
 *  « bestaetigt » pour cette Schicht. Rend [{ name, maId, eintrag }]. */
export function bestaetigteVerlierer({ entfallen, conf2, weekTag, bi, d, pi, abgesagt = null }) {   // Z5 23.12 : `abgesagt(person, bi, d, pi)` — « Kann nicht » après sa confirmation (planung:absage_im_plan_1223)
  const out = [];
  for (const p of entfallen || []) {
    if (!p || !clean(p.name)) continue;
    const eintrag = eintragDerSchicht(conf2, weekTag, p, bi, d, pi);
    if (eintrag && eintrag.st === "bestaetigt" && !(abgesagt && abgesagt(p, bi, d, pi))) out.push({ name: clean(p.name), maId: clean(p.maId), eintrag });
  }
  return out;
}

/** « 2026-11-18 » → « 18.11. » ; autre chose → "". */
const kurzDatum = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.` : ""; };

/** Le lieu et l'heure à nommer : ceux que la personne a CONFIRMÉS (snap), sinon ceux du plan. */
export function schichtOrt({ week, bi, d, eintrag = null }) {
  const snap = (eintrag && eintrag.snap) || {};
  const b = week && week.blocks && week.blocks[bi];
  const D = (b && b.days && b.days[d]) || {};
  const datum = clean(snap.d) || (week ? isoDay(dayDate(week.monday, d)) : "");
  return {
    tag: Number(d),
    tagWort: DAYS[Number(d)] || "",
    datum,
    datumKurz: kurzDatum(datum),
    uhrzeit: clean(snap.u) || clean(D.uhrzeit),
    baustelle: clean(snap.b) || clean(b && b.titles && (b.titles[d] || b.titles.find(Boolean))) || "—",
  };
}

const ortZeile = (o, tt) => [`${tt(o.tagWort)} ${o.datumKurz}`.trim(), o.uhrzeit, o.baustelle].filter(Boolean).join(" · ");

/** Les options de `frage()` (lib/frage.js) pour la question du plan. */
export function schutzFrage(verlierer, ort, tt = id) {
  const T = SCHUTZ_TEXT; const viele = verlierer.length > 1;
  const namen = verlierer.map((v) => v.name).join(", ");
  return {
    titel: tt(T.titel),
    text: `${namen} ${tt(viele ? T.habenBestaetigt : T.hatBestaetigt)} ${tt(T.trotzdem)} ${tt(viele ? T.werdenBenachrichtigt : T.wirdBenachrichtigt)}`,
    details: ortZeile(ort, tt),
    okLabel: tt(T.ok),
    gefahr: true,
  };
}

/** La cloche du retrait, au format de `melde` (même `typ`, même priorité, même `ziel` que
 *  l'avis « Aus Schicht entfernt » d'aujourd'hui) ; seul le texte dit jour, heure, Baustelle. */
export function entzugMeldung({ maId, ort, wi, weekTag, bi, grund = "" }, tt = id) {
  const motiv = clean(grund) ? ` — ${tt(clean(grund))}` : "";
  return {
    an: "ma:" + clean(maId), typ: "schicht_entfernt", prioritaet: "kritisch",
    titel: SCHUTZ_TEXT.meldungTitel,
    text: `${ortZeile(ort, tt)} — ${tt(SCHUTZ_TEXT.meldung)}${motiv}`,
    ziel: { tab: "plan", wi, weekTag, block: bi, tag: ort.tag },
  };
}

/** Le portier du plan. Rend `true` s'il a PRIS la main (la question est posée : l'appelant
 *  n'écrit rien maintenant) ; `false` s'il laisse passer (AUS, personne de confirmé, ou
 *  second passage après « Trotzdem ändern »). Sur « Trotzdem ändern », `weiter()` est rejoué
 *  avec `durch.current = true` ; sur « Abbrechen », rien. */
export function schutzTor({ durch, conf2, week, bi, pi, d, entfallen, frage, tt = id, weiter, abgesagt = null }) {
  if ((durch && durch.current) || !schichtSchutzAn() || !week) return false;
  const v = bestaetigteVerlierer({ entfallen, conf2, weekTag: week.tag, bi, d, pi, abgesagt });
  if (!v.length) return false;
  Promise.resolve(frage(schutzFrage(v, schichtOrt({ week, bi, d, eintrag: v[0].eintrag }), tt))).then((ok) => {
    if (!ok) return;
    if (durch) durch.current = true;
    try { weiter(); } finally { if (durch) durch.current = false; }
  }, () => {});
  return true;
}

// ------------------------------------------------------------
//  Plusieurs cases d'un coup (un jour entier d'un Kasten, une Personenzeile,
//  un Kasten, une reprise du Zwilling, une duplication qui écrase)
// ------------------------------------------------------------
/** La personne EFFECTIVE d'une cellule (« abgerechnet als », sinon « gemeldet als »). */
export const zellPerson = (pd) => {
  const z = pd || {};
  const ab = clean(z.abgerechnet);
  return ab ? { name: ab, maId: clean(z.abMaId) } : { name: clean(z.gemeldet), maId: clean(z.maId) };
};

/** Les cases d'un Kasten à juger : `tage` (défaut : les 7), `zeilen` (défaut : toutes).
 *  Rend [{ bi, pi, d, person }] pour chaque case qui porte un nom. */
export function zieleImKasten({ week, bi, tage = null, zeilen = null }) {
  const b = week && week.blocks && week.blocks[bi];
  if (!b) return [];
  const out = [];
  (b.pers || []).forEach((r, pi) => {
    if (zeilen && !zeilen.includes(pi)) return;
    for (const d of (tage || [0, 1, 2, 3, 4, 5, 6])) {
      const person = zellPerson(r && r.perDay && r.perDay[d]);
      if (person.name) out.push({ bi, pi, d, person });
    }
  });
  return out;
}

/** Les cases que des actions du Zwilling (`{ art, bi, pi, tag, wert }`, einsatzsteuerung)
 *  font changer de personne : « entfernen », ou « zuweisen » à quelqu'un d'autre. */
export function zieleAusAktionen(week, aktionen) {
  const out = [];
  for (const a of aktionen || []) {
    if (!a || (a.art !== "entfernen" && a.art !== "zuweisen")) continue;
    const pd = week && week.blocks && week.blocks[a.bi] && week.blocks[a.bi].pers && week.blocks[a.bi].pers[a.pi] && week.blocks[a.bi].pers[a.pi].perDay[a.tag];
    const person = zellPerson(pd);
    if (!person.name || (a.art === "zuweisen" && gleicherName(person.name, a.wert))) continue;
    out.push({ bi: a.bi, pi: a.pi, d: a.tag, person });
  }
  return out;
}

/** Parmi des cases qui vont perdre leur personne, celles que cette personne avait
 *  CONFIRMÉES (conf2 « bestaetigt »). Une case n'est comptée qu'une fois. */
export function bestaetigteZiele({ conf2, week, ziele, abgesagt = null }) {
  if (!week) return [];
  const gesehen = new Set(); const out = [];
  for (const z of ziele || []) {
    if (!z || !z.person || !clean(z.person.name)) continue;
    const k = `${z.bi}:${z.pi}:${z.d}`;
    if (gesehen.has(k)) continue;
    const eintrag = eintragDerSchicht(conf2, week.tag, z.person, z.bi, z.d, z.pi);
    if (!eintrag || eintrag.st !== "bestaetigt" || (abgesagt && abgesagt(z.person, z.bi, z.d, z.pi))) continue;
    gesehen.add(k);
    out.push({ bi: z.bi, pi: z.pi, d: z.d, name: clean(z.person.name), maId: clean(z.person.maId), eintrag });
  }
  return out;
}

/** « 3 bestätigte Schichten betroffen: A (Mi 18.11.), B (Mi 18.11.), C (Do 19.11.). » ; "" si aucune. */
export function mengenZeile(liste, week, tt = id) {
  if (!liste || !liste.length) return "";
  const n = liste.length;
  const teile = liste.map((x) => {
    const o = schichtOrt({ week, bi: x.bi, d: x.d, eintrag: x.eintrag });
    return `${x.name} (${`${tt(o.tagWort)} ${o.datumKurz}`.trim()})`;
  });
  return `${n} ${tt(n === 1 ? SCHUTZ_TEXT.eineBetroffen : SCHUTZ_TEXT.mehrereBetroffen)}: ${teile.join(", ")}.`;
}

/** Le texte à ajouter à une boîte de suppression qui EXISTE déjà ; "" si aucune case confirmée. */
export function mengenHinweis(liste, week, tt = id) {
  const z = mengenZeile(liste, week, tt);
  if (!z) return "";
  return `${z} ${tt(SCHUTZ_TEXT.trotzdem)} ${tt(liste.length > 1 ? SCHUTZ_TEXT.werdenBenachrichtigt : SCHUTZ_TEXT.wirdBenachrichtigt)}`;
}

/** Pour une boîte de suppression qui EXISTE déjà : AUS → "" (rien n'est calculé) ; AN → `vor`
 *  + le compte des Schichten confirmées touchées, ou "" s'il n'y en a aucune. */
export function schutzZusatz({ conf2, week, ziele, tt = id, vor = " · ", abgesagt = null }) {
  if (!schichtSchutzAn() || !week) return "";
  const h = mengenHinweis(bestaetigteZiele({ conf2, week, ziele: typeof ziele === "function" ? ziele() : ziele, abgesagt }), week, tt);
  return h ? vor + h : "";
}

/** Les options de `frage()` pour un geste qui touche plusieurs cases. */
export function mengenFrage(liste, week, tt = id) {
  return {
    titel: tt(liste.length > 1 ? SCHUTZ_TEXT.titelMehrere : SCHUTZ_TEXT.titel),
    text: mengenHinweis(liste, week, tt),
    okLabel: tt(SCHUTZ_TEXT.ok),
    gefahr: true,
  };
}

/** Le portier des gestes à plusieurs cases. Même contrat que `schutzTor` : `true` = la
 *  question est posée, l'appelant n'écrit rien maintenant ; `weiter()` est rejoué sur
 *  « Trotzdem ändern », avec `durch.current = true` le temps de l'appel (les cases ne
 *  redemandent pas une à une). AUS ou aucune case confirmée : `false`, rien n'est calculé
 *  au-delà de la clé. `ziele` peut être une fonction (calculée seulement sous AN). */
export function schutzMengeTor({ durch, conf2, week, ziele, frage, tt = id, weiter, abgesagt = null }) {
  if ((durch && durch.current) || !schichtSchutzAn() || !week) return false;
  const liste = bestaetigteZiele({ conf2, week, ziele: typeof ziele === "function" ? ziele() : ziele, abgesagt });
  if (!liste.length) return false;
  Promise.resolve(frage(mengenFrage(liste, week, tt))).then((ok) => {
    if (!ok) return;
    if (durch) durch.current = true;
    try { weiter(); } finally { if (durch) durch.current = false; }
  }, () => {});
  return true;
}

// ------------------------------------------------------------
//  Côté Mitarbeiter
// ------------------------------------------------------------
const utcTag = (dt) => Math.round(Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate()) / 864e5);

/** La semaine affichée est-elle la semaine en cours (0) ou la suivante (1) ? */
export function wocheNahe(week, heute = new Date()) {
  const mo = week ? dayDate(week.monday, 0) : null;
  if (!mo || !(heute instanceof Date) || isNaN(heute)) return false;
  const heuteMo = utcTag(heute) - ((heute.getDay() + 6) % 7);
  const ab = (utcTag(mo) - heuteMo) / 7;
  return ab === 0 || ab === 1;
}

const istPerson = (pd, name, maId) => {
  const eff = zellPerson(pd);
  if (!eff.name) return false;
  if (clean(maId) && eff.maId) return eff.maId === clean(maId);
  return gleicherName(eff.name, name);
};

/** La personne tient-elle encore ce jour-là : dans le même Kasten (toute ligne), ou sur un
 *  Kasten du même jour qui porte la Baustelle qu'elle a confirmée (un Kasten renuméroté) ? */
function nochSeine(week, bi, d, name, maId, baustelle) {
  const blocks = (week && week.blocks) || [];
  const imKasten = (b) => ((b && b.pers) || []).some((r) => istPerson(r && r.perDay && r.perDay[d], name, maId));
  if (imKasten(blocks[bi])) return true;
  if (!clean(baustelle)) return false;
  return blocks.some((b) => b && imKasten(b) && gleicherName(clean((b.titles && (b.titles[d] || b.titles.find(Boolean))) || ""), baustelle));
}

/** Les Schichten que cette personne avait CONFIRMÉES cette semaine et qui ne sont plus à elle.
 *  Semaine en cours et suivante seulement. Rend [{ key, tag, tagWort, datum, datumKurz, uhrzeit, baustelle }]. */
export function entzogeneSchichten({ week, conf2, name, maId = null, heute = new Date() }) {
  if (!week || !conf2 || !clean(name) || !wocheNahe(week, heute)) return [];
  const gesehen = new Set(); const out = [];
  for (const wk of personSchluessel(conf2, week.tag, name, maId)) {
    const sch = conf2[wk] && conf2[wk].schichten;
    if (!sch || typeof sch !== "object") continue;
    for (const [sk, e] of Object.entries(sch)) {
      const m = /^b(\d+):t(\d+)(?::p(\d+))?$/.exec(sk);
      if (!m || !e || e.st !== "bestaetigt") continue;
      const bi = +m[1], d = +m[2];
      if (d < 0 || d > 6 || gesehen.has(`${bi}:${d}`)) continue;
      gesehen.add(`${bi}:${d}`);
      const ort = schichtOrt({ week, bi, d, eintrag: e });
      if (nochSeine(week, bi, d, name, maId, clean(e.snap && e.snap.b))) continue;
      out.push({ key: `${bi}:${d}`, ...ort, ...((week.nichtFreigegeben || []).includes(`${bi}:${d}`) ? { wartet: true } : null) });
    }
  }
  return out.sort((a, b) => a.tag - b.tag);
}

/** La ligne grise, en clair. */
export function entzugZeile(x, tt = id) {
  return `${tt(SCHUTZ_TEXT.zeileVor)} ${tt(x.tagWort)} ${x.datumKurz}${x.wartet ? ":" : ""} ${tt(x.wartet ? SCHUTZ_TEXT.zeileWartet : SCHUTZ_TEXT.zeileNach)}`.replace(/\s+/g, " ").trim();
}

/** HF 20.11 — LA LIGNE « verlassen ». Il a confirmé, la Dispo l'a retiré de la case
 *  (« Trotzdem ändern ») SANS renvoyer le plan : `weltFuerMa` (planSenden.js) lui rend
 *  la Schicht depuis la copie envoyée, à la FIN du Kasten (`ausKopie`), en lecture
 *  seule (`nurLesenIds`). Sa confirmation est à l'ancienne position : la carte ne la
 *  trouvait pas et disait « offen ». Sous AN, cette ligne se dit retirée (même texte
 *  que la ligne grise) ; sous AUS : false, rien ne change. Lecture seule, rien n'est écrit. */
export function verlasseneZeile(week, e) {
  if (!e || !week || !Array.isArray(week.nurLesenIds) || !week.nurLesenIds.includes(e.id) || !schichtSchutzAn()) return false;
  const r = week.blocks && week.blocks[e.block] && week.blocks[e.block].pers && week.blocks[e.block].pers[e.pi];
  return !!(r && r.ausKopie);
}

// ------------------------------------------------------------
//  21.11.2026 (M8, décision M6 56dn) · planung:ersetzt_hinweis_1121, STANDARD AUS —
//  « Zuvor bestätigt von <Name> » sur la case où Y a remplacé X, qui avait confirmé.
//  Source : conf2 SEUL (déjà chez PlanEdit). Affichage seul : aucune écriture, aucune requête,
//  aucune clé conf2 changée. Fiche : docs/schalter/planung-ersetzt-hinweis-1121.md
// ------------------------------------------------------------
export const ERSETZT_HINWEIS_SCHALTER = "planung:ersetzt_hinweis_1121";
export const ERSETZT_TEXT = "Zuvor bestätigt von";

let ersetztForciert = null;
/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function ersetztHinweisAn() {
  if (ersetztForciert !== null) return ersetztForciert;
  try { return schalterAn(ERSETZT_HINWEIS_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function ersetztHinweisSetzen(an) { ersetztForciert = an == null ? null : !!an; }

// conf2 est remplacé, jamais modifié sur place (useBestaetigung) : un index par objet lu, par semaine.
const bestaetigtIndex = new WeakMap();
/** sKey → [{ wer (suffixe de la clé de semaine : maId ou nom en minuscules), snap }] des « bestaetigt » à empreinte. */
function bestaetigteJeSchicht(conf2, weekTag) {
  let jeWoche = bestaetigtIndex.get(conf2);
  if (!jeWoche) { jeWoche = new Map(); bestaetigtIndex.set(conf2, jeWoche); }
  let idx = jeWoche.get(weekTag);
  if (idx) return idx;
  idx = new Map();
  const praefix = `${weekTag}_`;
  for (const wk of Object.keys(conf2)) {
    if (!wk.startsWith(praefix)) continue;
    const sch = conf2[wk] && conf2[wk].schichten;
    if (!sch || typeof sch !== "object") continue;
    for (const sk of Object.keys(sch)) {
      const e = sch[sk];
      if (!e || e.st !== "bestaetigt" || !e.snap) continue;
      if (!idx.has(sk)) idx.set(sk, []);
      idx.get(sk).push({ wer: wk.slice(praefix.length), snap: e.snap });
    }
  }
  jeWoche.set(weekTag, idx);
  return idx;
}

/** La case (bi, d, pi) est tenue par Y ; une AUTRE personne X a une entrée « bestaetigt » sous la même sKey de la
 *  semaine, dont l'empreinte (jour + Baustelle) est celle de la case. Rend { name, maId } de X, ou null :
 *  case vide, Y a confirmé, X tient encore ce jour dans le Kasten (revenu), X introuvable dans les Stammdaten,
 *  ou plusieurs X (ambigu). Pur. */
export function zuvorBestaetigtVon({ conf2, week, bi, d, pi, mitarbeiter = [] }) {
  if (!conf2 || typeof conf2 !== "object" || !week || !week.tag) return null;
  const b = week.blocks && week.blocks[bi];
  const Y = zellPerson(b && b.pers && b.pers[pi] && b.pers[pi].perDay && b.pers[pi].perDay[d]);
  if (!Y.name) return null;
  const sk = `b${bi}:t${d}:p${pi}`;
  const funde = bestaetigteJeSchicht(conf2, week.tag).get(sk);
  if (!funde || !funde.length) return null;
  const eY = eintragDerSchicht(conf2, week.tag, Y, bi, d, pi);
  if (eY && eY.st === "bestaetigt") return null;
  const dd = dayDate(week.monday, d);
  const datum = dd ? isoDay(dd) : "";
  const baustelle = clean(b.titles && b.titles[d]);
  if (!datum || !baustelle) return null;
  const eigene = new Set(personSchluessel(conf2, week.tag, Y.name, Y.maId));
  const liste = Array.isArray(mitarbeiter) ? mitarbeiter : [];
  const wer = new Map();
  for (const f of funde) {
    if (eigene.has(`${week.tag}_${f.wer}`)) continue;
    if (clean(f.snap.d) !== datum || !gleicherName(f.snap.b, baustelle)) continue;
    const m = liste.find((x) => x && clean(x.id) === f.wer) || liste.find((x) => x && namensSchluessel(x.name) === namensSchluessel(f.wer));
    if (!m || !clean(m.name)) return null;                       // un ancien confirmé qu'on ne sait pas nommer : rien
    wer.set(clean(m.id) || namensSchluessel(m.name), { name: clean(m.name), maId: clean(m.id) });
  }
  if (wer.size !== 1) return null;
  const X = [...wer.values()][0];
  if (istPerson({ gemeldet: Y.name, maId: Y.maId }, X.name, X.maId)) return null;
  if (((b && b.pers) || []).some((r) => istPerson(r && r.perDay && r.perDay[d], X.name, X.maId))) return null;
  return X;
}
