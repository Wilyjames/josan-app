// ============================================================
//  V2 · C2-A54 (19.12.2026) — QUATRE FERMETURES de l'audit §00-§11 (rapport C, AUDIT-FINAL-V2 l. 156, 169, 170, 185).
//  Clé concept:v2_audit54_1219 (AUS) : seule la porte `audit54Tor.js` expose ces fonctions ; personne ne l'importe dans
//  l'app. Les moteurs aktiviert (zeit/zahlen, zeit/vertraege, dossier/beziehung, kern/vertrag) ne sont PAS modifiés :
//  ce module les lit et ajoute, rien d'autre.
//   5.3      un seul vocabulaire de la relation : celui du dossier (BINDUNGEN) ; les mots de zeit/vertraege y sont
//            rapportés un à un (alternative → alternativ, optional → fakultativ, vorlaeufig → provisorisch).
//   A06-5    6.5 : le rouge porte la date d'échéance (jour de Berlin) ET le responsable ; sans l'un des deux, pas de rouge.
//   A06-6    6.6 geste 2 : « même périmètre » = dates communes, mêmes sites, mêmes états d'annulation, même version du plan,
//            dernier maillon mesurable commun ; une source absente est dite, jamais comptée 0.
//   7.5 n°2  7.6 « entrée par poste » : la priorité contractuelle de chaque poste (`prioritaet`, entier ≥ 1, 1 = d'abord).
//  PUR : importe seulement le kern, le dossier et zeit. Aucun montant de paie, aucun motif, aucune ville de Mitarbeiter
//  (les `ort` sont des sites de chantier).
// ============================================================
import { BINDUNGEN } from "../dossier/beziehung.js";
import { RELATION_ARTEN } from "../zeit/vertraege.js";
import { fristStand, angleichen, GLIEDER } from "../zeit/zahlen.js";
import { pruefeBedarf } from "../kern/vertrag.js";
import { schnitt, istSegment, berlinTeile } from "../kern/zeit.js";

const txt = (v) => (v == null ? "" : String(v)).trim();

// ------------------------------------------------------------
//  5.3 · un seul vocabulaire
// ------------------------------------------------------------
export const VOKABULAR = BINDUNGEN;
/** Les mots de zeit/vertraege.js, rapportés au vocabulaire unique (même ordre que RELATION_ARTEN). */
export const AUS_VERTRAEGE = Object.freeze(Object.fromEntries(RELATION_ARTEN.map((w, i) => [w, BINDUNGEN[i]])));

/** Le mot unique d'une relation ; null si le mot n'appartient à aucun des deux vocabulaires. */
export function bindungEinheitlich(wort) {
  const w = txt(wort);
  if (BINDUNGEN.includes(w)) return w;
  return Object.prototype.hasOwnProperty.call(AUS_VERTRAEGE, w) ? AUS_VERTRAEGE[w] : null;
}

/** Le mot unique → le mot que le contrôle aktiviert de zeit/vertraege.js attend encore (passage, le temps que le compte 1 unifie). */
export const NACH_VERTRAEGE = Object.freeze(Object.fromEntries(BINDUNGEN.map((w, i) => [w, RELATION_ARTEN[i]])));
/** Une relation écrite dans l'un ou l'autre vocabulaire, présentée au contrôle de zeit/vertraege.js ; mot inconnu → inchangée. */
export function relationFuerVertraege(r) {
  if (!r || typeof r !== "object") return r;
  const w = bindungEinheitlich(r.art != null ? r.art : r.bindung);
  return w ? { ...r, art: NACH_VERTRAEGE[w] } : r;
}

/** Une relation (forme dossier `bindung` ou forme zeit `art`) lue dans le vocabulaire unique. */
export function relationEinheitlich(r = {}) {
  const roh = r.bindung != null ? r.bindung : r.art;
  const bindung = bindungEinheitlich(roh);
  return { ...r, bindung, fehler: bindung ? [] : [`Relation: Bindung unbekannt (${txt(roh) || "leer"})`] };
}

// ------------------------------------------------------------
//  A06-5 · le rouge porte une date et un responsable
// ------------------------------------------------------------
const datumDe = (minute) => { const [j, m, d] = berlinTeile(minute).tag.split("-"); return `${d}.${m}.${j}`; };

/** fristStand du moteur zeit, avec la date d'échéance écrite dans tout « überfällig ». Les autres états : inchangés. */
export function fristStandMitDatum(o = {}, jetzt) {
  const r = fristStand(o, jetzt);
  if (r.stand !== "ueberfaellig") return r;
  const datum = datumDe(o.faelligAm), wer = txt(o.verantwortlich);
  return wer
    ? { stand: r.stand, ton: "gefahr", text: `überfällig seit ${datum} · zuständig: ${wer}`, faelligAm: datum, verantwortlich: wer }
    : { stand: r.stand, ton: "warnung", text: `überfällig seit ${datum} · zuständig unbekannt`, faelligAm: datum, verantwortlich: null };
}

// ------------------------------------------------------------
//  A06-6 · même périmètre
// ------------------------------------------------------------
const GLIED_NR = Object.fromEntries(GLIEDER.map((g) => [g.key, g.nr]));

/**
 * a, b : { name, fenster: {von,bis}, planVersion, letztesGlied (clé de GLIEDER),
 *          schichten: [{ id, segment?, ort?, storniert?, stunden, zaehlt }] }
 * @returns { vergleichbar, start (angleichen, les deux chiffres de départ), umfang: { fenster, orte, planVersion,
 *            letztesGlied, schichten }, quote: { [name]: messwert } | null, ausgeschlossen: { id: grund }, fehlt: [texte] }
 */
export function gleicherUmfang(a, b) {
  const start = angleichen(a, b);
  const fehlt = [];
  for (const x of [a, b]) {
    if (!txt(x.planVersion)) fehlt.push(`${x.name}: Planversion nicht gelesen`);
    if (!GLIED_NR[x.letztesGlied]) fehlt.push(`${x.name}: letztes Glied nicht gelesen`);
    const ohneOrt = x.schichten.filter((s) => !txt(s.ort)).length;
    if (ohneOrt) fehlt.push(`${x.name}: Ort nicht gelesen (${ohneOrt} Schichten)`);
    const ohneZeit = x.schichten.filter((s) => !istSegment(s.segment)).length;
    if (ohneZeit) fehlt.push(`${x.name}: Datum nicht gelesen (${ohneZeit} Schichten)`);
  }
  if (txt(a.planVersion) && txt(b.planVersion) && a.planVersion !== b.planVersion) fehlt.push(`Planversion verschieden (${a.planVersion} / ${b.planVersion})`);
  const fenster = istSegment(a.fenster) && istSegment(b.fenster) ? schnitt(a.fenster, b.fenster) : null;
  if (!fenster) fehlt.push("keine gemeinsamen Daten");
  const glied = GLIED_NR[a.letztesGlied] && GLIED_NR[b.letztesGlied]
    ? GLIEDER[Math.min(GLIED_NR[a.letztesGlied], GLIED_NR[b.letztesGlied]) - 1].key : null;
  const orteVon = (x) => new Set(x.schichten.map((s) => txt(s.ort)).filter(Boolean));
  const oa = orteVon(a), ob = orteVon(b);
  const orte = [...oa].filter((o) => ob.has(o)).sort();
  const A = new Map(a.schichten.filter((s) => txt(s.id)).map((s) => [s.id, s]));
  const B = new Map(b.schichten.filter((s) => txt(s.id)).map((s) => [s.id, s]));
  const ausgeschlossen = {}, drin = [];
  for (const id of [...new Set([...A.keys(), ...B.keys()])].sort()) {
    const sa = A.get(id), sb = B.get(id);
    const seg = sa && istSegment(sa.segment) ? sa.segment : sb && sb.segment;
    if (!fenster || !istSegment(seg) || seg.von < fenster.von || seg.bis > fenster.bis) { ausgeschlossen[id] = "Zeitraum"; continue; }
    if (!sa || !sb) { ausgeschlossen[id] = `nur ${sa ? a.name : b.name}`; continue; }
    if (!orte.includes(txt(sa.ort)) || txt(sa.ort) !== txt(sb.ort)) { ausgeschlossen[id] = "Ort"; continue; }
    if (!!sa.storniert !== !!sb.storniert) { ausgeschlossen[id] = "Stornierung"; continue; }
    drin.push(id);
  }
  const vergleichbar = fehlt.length === 0;
  let quote = null;
  if (vergleichbar) {
    const nurDrin = (x, m) => ({ ...x, schichten: drin.map((id) => m.get(id)) });
    quote = angleichen(nurDrin(a, A), nurDrin(b, B)).gleicherUmfang;
  }
  return { vergleichbar, start, umfang: { fenster, orte, planVersion: vergleichbar ? a.planVersion : null, letztesGlied: glied, schichten: drin }, quote, ausgeschlossen, fehlt };
}

// ------------------------------------------------------------
//  7.5 n° 2 · priorité contractuelle par poste
// ------------------------------------------------------------
export const PRIORITAET_FELD = "prioritaet";

/** Le contrôle du kern, plus la priorité contractuelle de chaque poste. Le kern lui-même n'est pas changé. */
export function pruefeBedarfPrioritaet(b) {
  const basis = pruefeBedarf(b);
  const f = [...basis.fehler];
  if (b && Array.isArray(b.posten)) b.posten.forEach((p, i) => {
    if (!p || typeof p !== "object") return;
    if (p[PRIORITAET_FELD] == null) f.push(`Bedarf.posten[${i}]: vertragliche Priorität fehlt`);
    else if (!Number.isInteger(p[PRIORITAET_FELD]) || p[PRIORITAET_FELD] < 1) f.push(`Bedarf.posten[${i}]: vertragliche Priorität muss eine ganze Zahl ≥ 1 sein`);
  });
  return { ok: f.length === 0, fehler: f };
}

/** Les postes de tous les besoins, rangés par priorité contractuelle ; sans priorité lue → à la fin, dit. Ordre d'entrée sinon. */
export function nachPrioritaet(bedarfe = []) {
  const zeilen = [];
  (Array.isArray(bedarfe) ? bedarfe : []).forEach((b) => (b && Array.isArray(b.posten) ? b.posten : []).forEach((p) => {
    const r = Number.isInteger(p[PRIORITAET_FELD]) && p[PRIORITAET_FELD] >= 1 ? p[PRIORITAET_FELD] : null;
    zeilen.push({ engagementId: b.engagementId, funktion: p.funktion, anzahl: p.anzahl, prioritaet: r, n: zeilen.length });
  }));
  return zeilen
    .sort((x, y) => (x.prioritaet ?? Infinity) - (y.prioritaet ?? Infinity) || x.n - y.n)
    .map(({ n, ...z }) => ({ ...z, regel: z.prioritaet == null ? "vertragliche Priorität nicht gelesen" : `vertragliche Priorität ${z.prioritaet}` }));
}
