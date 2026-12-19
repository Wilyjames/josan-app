// ============================================================
//  ROUGES · 19.12.2026 — HOTFIX : les lignes « Zuständige Funktion » d'un signal dans l'onglet « Einstellen » du Planspiel
//  (clé fix:planspiel_einstellen_lesbar_1219, AUS).
//  Relevé (monde réel : boot-bank R33, prod 5ad3b1a410, carte prod 05:58, Chefin) sur les lignes netz.signal.<regel>.zuordnung :
//   (1) le titre et « Heute in der App » disaient « nicht gelesen » (le nom du catalogue est le code brut de la règle) ;
//   (2) les choix étaient le code brut de la fonction (« buchhaltung », « einsatzleitung »…) ou « nicht gelesen » ;
//   (3) la Probe d'un autre choix répondait toujours « Keine Änderung im Entwurf. » : gestenBruecke.a3Eingabe lit la ligne
//       comme une Stufe du Netz (Number("buchhaltung") → rien) — le choix n'atteignait aucun brouillon.
//  Sources (aucune copie à la main) :
//   · le titre d'une règle : son texte officiel (src/lib/entscheidungen.js, la file des décisions), avant « — » ;
//   · le nom d'une fonction : le Stamm du Tagesbericht (tagesbericht_funktionen.name, tenu par la Geschäftsführung),
//     lu par tagesberichtRepository.stammLesen() — Leitung seulement ; seuls { id, name } et { typ, funktion_id } sont gardés ;
//     (vérif monde réel 08:30Z : le Stamm de la boot-bank est vide → « Name nicht gelesen », fermé, au lieu d'une liste vide) ;
//   · la fonction d'aujourd'hui : la ligne de la Geschäftsführung (Stamm « signale »), sinon la table standard (VORRAT_STANDARD,
//     jumelle de la migration 20261126250000) — la même règle que tagesbericht_vorrat_lesen.
//  La Probe dit la vraie différence (« ginge an B statt an A ») et dit honnêtement pourquoi rien n'est repris ici : la
//  Zuordnung d'un signal n'a pas de geste dans le Planspiel ; la Geschäftsführung la règle dans le Tagesbericht › Signale.
//  AUS (ou clé illisible) : tout rend null / undefined / la même référence → l'onglet d'avant, à l'octet. Aucune paie lue.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { ENTSCHEIDUNG_REGELN, SCHALTER_REGELN, C2_REGELN } from "../../../../lib/entscheidungen.js";
import { VORRAT_STANDARD } from "../../../tagesbericht/vorrat.js";
import { tagesberichtRepository } from "../../../tagesbericht/repository.js";
import { aktiveFunktionen } from "../../../tagesbericht/signale.js";

export const FIX_PLANSPIEL_EINSTELLEN_LESBAR_SCHALTER = "fix:planspiel_einstellen_lesbar_1219";
export const ZUORDNUNG_RE = /^netz\.signal\.([a-z0-9_]+)\.zuordnung$/;
export const LESBAR_TEXT = Object.freeze({
  titel: "Zuständige Funktion",
  ohneStamm: "Name nicht gelesen",
  gleich: (neu) => `Probe · nichts wird gespeichert: „${neu}“ ist heute schon zuständig — keine Änderung.`,
  anders: (regel, neu, alt) => `Probe · nichts wird gespeichert: „${regel}“ ginge an „${neu}“ statt an „${alt}“. Übernehmen ist hier nicht möglich: die Zuordnung stellt die Geschäftsführung im Tagesbericht unter „Signale“ ein.`,
});
// six règles portent le même texte officiel (« Anforderung überfällig ») : le domaine les distingue, en allemand
const ANFORDERUNG = Object.freeze({ bestaetigung: "Bestätigung", ln: "LN", kraftstoff: "Kraftstoff", verfuegbarkeit: "Verfügbarkeit", anschlaege: "Anschläge", checkliste: "Checkliste" });

export const lesbarAn = (f = schalterAn) => { try { return f(FIX_PLANSPIEL_EINSTELLEN_LESBAR_SCHALTER) === true; } catch { return false; } };
const txt = (v) => (v == null ? "" : String(v).trim());
const REGELN = () => [...ENTSCHEIDUNG_REGELN, ...SCHALTER_REGELN, ...C2_REGELN];

/** Le titre officiel d'une règle (avant « — ») ; null si le registre ne la connaît pas. */
export function regelText(typ) {
  const r = REGELN().find((x) => x && x.regel === typ);
  const t = r ? txt(String(r.text || "").split(" — ")[0]) : "";
  if (!t) return null;
  const m = /^anforderung_ueberfaellig_([a-z]+)$/.exec(String(typ || ""));
  return m && ANFORDERUNG[m[1]] ? `${t} · ${ANFORDERUNG[m[1]]}` : t;
}

/** Lecture du Stamm (Leitung) : { namen: {id: name}, signale: {typ: funktion_id} } ; null si rien n'est lu.
 *  Fonctions actives = la règle de l'écran « Signale » (aktiveFunktionen : drapeau « archiviert » du RPC). Un Stamm sans
 *  aucun nom (aucune fonction tenue par la GF) = aucun nom à montrer → null (« Name nicht gelesen », fermé), jamais une liste vide. */
export async function lesbarStammLesen(repo = tagesberichtRepository) {
  try {
    const s = await repo.stammLesen();
    if (!s || typeof s !== "object" || s.fehler || !Array.isArray(s.funktionen)) return null;
    const namen = {}, signale = {};
    for (const f of aktiveFunktionen(s)) if (txt(f.name)) namen[txt(f.id)] = txt(f.name);
    if (Object.keys(namen).length === 0) return null;
    for (const g of Array.isArray(s.signale) ? s.signale : []) if (g && txt(g.typ) && txt(g.funktion_id)) signale[txt(g.typ)] = txt(g.funktion_id);
    return Object.freeze({ namen: Object.freeze(namen), signale: Object.freeze(signale) });
  } catch { return null; }
}

const istStamm = (s) => !!s && typeof s === "object" && !!s.namen && typeof s.namen === "object";
/** La fonction d'aujourd'hui pour une règle : la ligne de la GF, sinon la table standard ; null si inconnue. */
export function heuteFunktion(typ, stamm) {
  if (istStamm(stamm) && stamm.signale && txt(stamm.signale[typ])) return txt(stamm.signale[typ]);
  const z = VORRAT_STANDARD.find((x) => x && x.typ === typ);
  return z && txt(z.funktion_id) ? txt(z.funktion_id) : null;
}
const funktionName = (id, stamm) => (istStamm(stamm) && stamm.namen[id] ? stamm.namen[id] : null);

/** L'élément de la fiche, ses lignes « .zuordnung » rendues lisibles (AN) ; sinon la même référence. */
export function lesbarElement(element, stamm, { schalter = schalterAn } = {}) {
  if (!lesbarAn(schalter) || !element || !Array.isArray(element.einstellungen)) return element;
  let geaendert = false;
  const einstellungen = element.einstellungen.map((e) => {
    const m = ZUORDNUNG_RE.exec(txt(e && (e.key ?? e.k)));
    if (!m) return e;
    geaendert = true;
    const regel = regelText(m[1]);
    const roh = Array.isArray(e.optionen) ? e.optionen : Array.isArray(e.opt) ? e.opt : [];
    // une fonction : son nom du Stamm ; une fonction absente du Stamm n'est pas proposée ; sans Stamm lu : « Name nicht gelesen », fermée
    const optionen = roh.filter((o) => o && txt(o.w ?? o.wert) !== "").map((o) => {
      const id = txt(o.w ?? o.wert), n = funktionName(id, stamm);
      return n ? { w: id, n } : istStamm(stamm) ? null : { w: id, n: LESBAR_TEXT.ohneStamm, zu: true };
    }).filter(Boolean).filter((o, i, alle) => !o.zu || alle.findIndex((x) => x.zu) === i);   // sans Stamm : UN seul choix fermé, pas vingt
    const { opt, ...rest } = e;   // eslint-disable-line no-unused-vars
    return { ...rest, n: regel ? `${LESBAR_TEXT.titel} · ${regel}` : LESBAR_TEXT.titel, name: regel ? `${LESBAR_TEXT.titel} · ${regel}` : LESBAR_TEXT.titel, optionen };
  });
  return geaendert ? { ...element, einstellungen } : element;
}

/** La valeur d'aujourd'hui d'une ligne « .zuordnung » (AN) : l'id de la fonction (l'option cochée) ; undefined sinon. */
export function lesbarWert(key, stamm, { schalter = schalterAn } = {}) {
  const m = ZUORDNUNG_RE.exec(txt(key));
  if (!m || !lesbarAn(schalter)) return undefined;
  const id = heuteFunktion(m[1], stamm);
  return id && funktionName(id, stamm) ? id : null;
}

/** La Probe d'une ligne « .zuordnung » (AN) : la vraie différence, rien d'écrit, « Ja » fermé ; null sinon (→ la Probe d'avant). */
export function lesbarProbe(zeile, wert, stamm, { schalter = schalterAn } = {}) {
  const m = ZUORDNUNG_RE.exec(txt(zeile && zeile.key));
  if (!m || !lesbarAn(schalter)) return null;
  const regel = regelText(m[1]) || LESBAR_TEXT.titel;
  const altId = heuteFunktion(m[1], stamm), neuId = txt(wert);
  const neu = funktionName(neuId, stamm) || LESBAR_TEXT.ohneStamm, alt = (altId && funktionName(altId, stamm)) || LESBAR_TEXT.ohneStamm;
  const satz = altId && neuId === altId ? LESBAR_TEXT.gleich(neu) : LESBAR_TEXT.anders(regel, neu, alt);
  return { ok: false, geschrieben: false, satz, nein: satz, id: "zuordnung", eingabe: { regel: m[1], funktion_id: neuId || null }, wert };
}
