// ============================================================
//  Z1 · Q3 · lignes 135 et O3 (13.12.2026, clé zwilling:q3_konzept_1213 ; AUS : rien n'est appelé) — « les propositions
//  calculent les options du régulateur » : une SEULE liste, rangée par effet, des propositions ouvertes de plusieurs modules,
//  là où la Leitung planifie (Planungsassistent, onglet « Vorschlag »).
//   · Personal         : les lignes du brouillon de la semaine (candidat proposé, ou poste encore vide), en heures de leur
//                        Schicht (`stundenSumme`, etape5/impakt.js — la même mesure que « Lücke in Stunden ») ;
//   · Material         : les Vorschläge du radar, mesurés par N4 (`materialVorschlaegeNachWirkung` : Schichten planifiées
//                        des 14 prochains jours au chantier qu'ils touchent) ;
//   · Fahrgemeinschaft : les Vorschläge encore ouverts (« Vorschlag »), en heures des Schichten planifiées de leur chantier
//                        ce jour-là (la règle « chantier + jour » du jumeau, conceptReste/effekt.js) ;
//   · Netz             : les propositions du réseau que l'appelant peut voir, mesurées AU SERVEUR (zwilling_q3_netz_wirkung,
//                        migration 20261213730600 : la Schicht que nomme la Glocke de l'Anlass, ses heures von → bis).
//  Le tri est celui du jumeau (`nachEffektSortieren` : plus d'heures d'abord, inconnu après, ordre d'origine à égalité).
//  Une source non lue reste « nicht gelesen » et ne compte pas pour zéro. Pur. Aucun montant, aucune écriture.
// ============================================================
import { nachEffektSortieren } from "../conceptReste/effekt.js";
import { planSchichten } from "../conceptReste/plan.js";
import { stundenSumme } from "../etape5/impakt.js";
import { materialVorschlaegeNachWirkung, EFFEKT_TAGE } from "../../material/vorschlagEffekt.js";
import { berlinTagPlus } from "../../../lib/dates.js"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const norm = (v) => txt(v).toLowerCase().replace(/\s+/g, " ");
const R1 = (x) => Math.round((Number(x) || 0) * 10) / 10;
const tagKurz = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(txt(iso)) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.` : "");

export const MODUL_WORT = Object.freeze({ personal: "Personal", material: "Material", fahrgemeinschaft: "Fahrgemeinschaft", netz: "Netz" });
export const MODUL_VIEW = Object.freeze({ personal: null, material: "material", fahrgemeinschaft: "fahrgemeinschaft", netz: null });
const TUN_WORT = Object.freeze({ starten: "Ablauf starten", melden: "Schritt melden", beenden: "Ablauf beenden" });
const NETZ_GRUND = Object.freeze({ ohne_schicht: "Anlass ohne Schicht — nicht messbar", ohne_objekt: "Anlass ohne Objekt — nicht messbar",
  ohne_uhrzeit: "Uhrzeit der Schicht fehlt — Stunden unbekannt" });

/** Personal : une entrée par ligne du brouillon (candidat ou poste vide). `zeilen` null = brouillon non calculé. */
export function personalEintraege(zeilen) {
  if (!Array.isArray(zeilen)) return null;
  return zeilen.filter(Boolean).map((z, i) => {
    const h = stundenSumme([z]).stunden;
    const ort = txt(z.baustelle) || "ohne Titel";
    const tag = tagKurz(z.datum);
    return { modul: "personal", key: `personal|${txt(z.datum)}|${ort}|${txt(z.funktion)}|${i}`, offen: !z.vorschlag,
      titel: z.vorschlag ? `${txt(z.vorschlag)} → ${ort}` : `Posten offen: ${ort}`,
      detail: [tag, txt(z.funktion)].filter(Boolean).join(" · "), stunden: h, schichten: h == null ? null : 1, ab: txt(z.datum).slice(0, 10) || null };
  });
}

/** Material : la mesure de N4 telle quelle. `vorschlaege` null = radar non lu ; `weeks` null = plan non lu (heures null). */
export function materialEintraege(vorschlaege, { weeks = null, inventar = [], bewegungen = [], heute = "" } = {}) {
  if (!Array.isArray(vorschlaege)) return null;
  return materialVorschlaegeNachWirkung(vorschlaege, { weeks, inventar, bewegungen, heute }).map((v) => ({
    modul: "material", key: `material|${txt(v.key)}`, offen: false, titel: txt(v.titel) || "Material-Vorschlag",
    detail: txt(v.baustelle), stunden: v.wirkung ? v.wirkung.stunden : null, schichten: v.wirkung ? v.wirkung.schichten : null,
    ab: v.wirkung ? v.wirkung.ab : null }));
}

/** Fahrgemeinschaft : les Vorschläge encore ouverts, dans la fenêtre des 14 jours, en heures du chantier ce jour-là. */
export function fahrgemeinschaftEintraege(vorschlaege, { weeks = null, heute = "" } = {}) {
  if (!Array.isArray(vorschlaege)) return null;
  const offen = vorschlaege.filter((v) => v && txt(v.status || "Vorschlag") === "Vorschlag" && txt(v.datum) && txt(v.baustelle));
  const gelesen = Array.isArray(weeks) && /^\d{4}-\d{2}-\d{2}$/.test(txt(heute));
  const bis = gelesen ? berlinTagPlus(heute, EFFEKT_TAGE - 1) : "";
  const imFenster = gelesen ? offen.filter((v) => txt(v.datum).slice(0, 10) >= heute && txt(v.datum).slice(0, 10) <= bis) : offen;
  const schichten = gelesen ? planSchichten(weeks).filter((s) => s.geplant) : [];
  return imFenster.map((v) => {
    const tag = txt(v.datum).slice(0, 10);
    const t = gelesen ? schichten.filter((s) => s.iso === tag && norm(s.baustelle) === norm(v.baustelle)) : null;
    const fahrer = v.fahrer && txt(v.fahrer.name);
    return { modul: "fahrgemeinschaft", key: `fahrgemeinschaft|${txt(v.id) || `${tag}|${norm(v.baustelle)}`}`, offen: false,
      titel: `Fahrgemeinschaft nach ${txt(v.baustelle)}${fahrer ? ` · Fahrer ${fahrer}` : ""}`, detail: tagKurz(tag),
      stunden: t ? R1(t.reduce((a, s) => a + (s.stunden || 0), 0)) : null, schichten: t ? t.length : null, ab: tag };
  });
}

/** Netz : ce que rend zwilling_q3_netz_wirkung() (null = non lu : clé, droit ou Netz éteint). */
export function netzEintraege(liste) {
  if (!Array.isArray(liste)) return null;
  return liste.filter((v) => v && txt(v.id)).map((v) => ({ modul: "netz", key: `netz|${txt(v.id)}`, offen: false,
    titel: `${TUN_WORT[txt(v.tun)] || "Netz-Vorschlag"}: ${txt(v.ablauf_name) || "Ablauf"}`,
    detail: [txt(v.baustelle), tagKurz(txt(v.ab))].filter(Boolean).join(" · "),
    stunden: v.gemessen && v.stunden != null && Number.isFinite(Number(v.stunden)) ? R1(v.stunden) : null,
    schichten: v.gemessen ? Number(v.schichten) || 0 : null, ab: txt(v.ab) || null, grund: txt(v.grund) || null }));
}

/**
 *  La liste unique. Chaque source : un tableau d'entrées ou null (non lue).
 *  → { eintraege (triées par effet), quellen: { personal|material|fahrgemeinschaft: { gelesen, anzahl, stunden } },
 *      gemessen (entrées avec heures), ungemessen }
 */
export function alleNachWirkung({ personal = null, material = null, fahrgemeinschaft = null, netz = null } = {}) {
  const quellen = {};
  const alle = [];
  for (const [modul, l] of [["personal", personal], ["material", material], ["fahrgemeinschaft", fahrgemeinschaft], ["netz", netz]]) {
    if (!Array.isArray(l)) { quellen[modul] = { gelesen: false, anzahl: 0, stunden: null }; continue; }
    const mit = l.filter((e) => e.stunden != null);
    quellen[modul] = { gelesen: true, anzahl: l.length, stunden: mit.length ? R1(mit.reduce((a, e) => a + e.stunden, 0)) : null };
    alle.push(...l);
  }
  const eintraege = nachEffektSortieren(alle, (e) => e.stunden);
  return { eintraege, quellen, gemessen: eintraege.filter((e) => e.stunden != null).length, ungemessen: eintraege.filter((e) => e.stunden == null).length };
}

/** La phrase d'effet d'une entrée, en allemand. */
export function eintragWirkung(e) {
  if (e && e.modul === "netz" && e.stunden == null) return NETZ_GRUND[e.grund] || "Wirkung nicht gemessen";
  if (!e || e.stunden == null) return e && e.modul === "personal" ? "Stunden der Schicht unbekannt" : "Wirkung nicht gemessen";
  if (e.modul !== "personal" && !e.schichten) return leerSatz(`Keine geplante Schicht in den nächsten ${EFFEKT_TAGE} Tagen`, QUELLE.plan);
  const h = `${String(e.stunden).replace(".", ",")} Std.`;
  if (e.modul === "personal") return e.offen ? `${h} offen` : `${h} gedeckt`;
  return `Betrifft ${e.schichten} ${e.schichten === 1 ? "Schicht" : "Schichten"} · ${h}`;
}
