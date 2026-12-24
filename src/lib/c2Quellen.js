// ============================================================
//  TB C2 · 26.11.2026 — LES SOURCES DES RÈGLES NEUVES DE LA FILE (concept Tagesbericht v7 §4 « C », T2 §4.3).
//  PUR : des données déjà lues entrent, des listes d'objets nommés sortent, au format que `quelleLesen`
//  (lib/entscheidungen.js) lit. Rien n'est recalculé de mémoire : chaque producteur appelle LA fonction du module
//  qui juge déjà ce fait (anforderungZeile, antragWartetAufEntscheidung, lvAlarme, bestandNiedrigNotifikationen,
//  fahrzeugBedarf, rechnungOffenListe).
//  Trois états, comme toute source de la file : `undefined` (pas demandé → la règle se tait), `null` (demandé mais
//  illisible → « nicht gemessen »), une liste (le fait, par objet ; [] = rien d'ouvert).
//  Aucun nom de personne dans les objets (l'écran du module les montre ; la file n'en a pas besoin) ; aucun montant.
//  Aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue.
// ============================================================
import { nachWochen, registerZuerst } from "../modules/ln/rechnungWochen1223.js";
import { schalterAn } from "./schalterKarte.js"; import { ANFORDERUNG_TYP } from "../modules/anforderungen/anforderungen.js";
import { anforderungZeile } from "../modules/anforderungen/dispoAnsicht.js";
import { antragWartetAufEntscheidung } from "../modules/antraege/logic.js";
import { C2_ANFORDERUNG_FLUSS } from "./entscheidungen.js";
import { isoDay } from "./dates.js";

const liste = (x) => (Array.isArray(x) ? x.filter((y) => y != null) : null);
const text = (v) => String(v == null ? "" : v).trim();

/** team_anforderungen_lesen → une source par flux : les Anforderungen EN RETARD (statut du serveur, jamais recalculé). */
export function anforderungQuellen(lesung) {
  if (lesung === undefined) return {};
  const alle = lesung && liste(lesung.anforderungen);
  const out = {};
  for (const [fluss, x] of Object.entries(C2_ANFORDERUNG_FLUSS)) {
    out[x.quelle] = alle === null || alle === undefined ? null : alle
      .filter((a) => a && a.id && ANFORDERUNG_TYP[a.typ] && ANFORDERUNG_TYP[a.typ].fluss === fluss && anforderungZeile(a).status === "ueberfaellig")
      .map((a) => ({ id: text(a.id), frist: text(a.frist).slice(0, 10) }));
  }
  return out;
}

/** Les Anträge (state:sonstige_antraege) → les Schichttausch qui attendent une décision. Vorschuss : jamais (paie). */
export function tauschOffenQuelle(antraege) {
  if (antraege === undefined) return undefined;
  const l = liste(antraege);
  if (!l) return null;
  return l.filter((a) => a && a.id && a.typ === "tausch" && !a.deletedAt && antragWartetAufEntscheidung(a.status))
    .map((a) => ({ id: text(a.id), tag: text(a.createdAt).slice(0, 10) }));
}

/** Les cloches LV (lvAlarme / lvAlarmeTracker, MÊME producteur que LvWaechter) → un fait par Los ou projet en alarme,
 *  sans destinataire (la cloche en fait une par destinataire ; la file, une seule). Le titre ne porte aucun montant. */
export function lvAlarmQuelle(meldungen) {
  if (meldungen === undefined) return undefined;
  const l = liste(meldungen);
  if (!l) return null;
  const seen = new Map();
  for (const m of l) {
    if (!m || !m.id || !m.an) continue;
    const suffix = ":" + String(m.an).split(":")[1];
    const id = String(m.id).endsWith(suffix) ? String(m.id).slice(0, -suffix.length) : String(m.id);
    if (!seen.has(id)) seen.set(id, { id, name: text(String(m.titel || "").split(":")[0]) });
  }
  return [...seen.values()];
}

/** Les avis « Mindestbestand unterschritten » (bestandNiedrigNotifikationen, MÊME fabrique que MaterialWaechter). */
export function bestandNiedrigQuelle(notifs, praefix) {
  if (notifs === undefined) return undefined;
  const l = liste(notifs);
  if (!l) return null;
  return l.filter((n) => n && n.id).map((n) => ({ id: String(n.id).startsWith(praefix) ? String(n.id).slice(praefix.length) : String(n.id), ...artikelName(n) }));
}

/** Le besoin de véhicule (fahrzeugBedarf, MÊME calcul que la cloche fuhrpark:bedarf_glocke) : les besoins OUVERTS. */
// 24.12.2026 (falsche Alarme) : avec `heute`, un besoin dont tous les jours sont passés ne se dit plus, et le jour nommé est le prochain, pas lundi.
export function fahrzeugBedarfQuelle(bedarf, heute = "") {
  if (bedarf === undefined) return undefined;
  const l = liste(bedarf);
  if (!l) return null;
  return l.filter((b) => b && b.status === "offen" && b.schluessel && !(heute && b.bis && text(b.bis) < heute))
    .map((b) => { const tage = b.tage || [], t = (heute && tage.find((x) => x && text(x.datum) >= heute)) || tage[0]; return { id: text(b.schluessel), tag: text((heute && t && t.datum) || b.von), baustelle: text((t && t.baustelle) || "") }; });
}

/** rechnungOffenListe (todo/logic.js, la même que le Vorschlag « Rechnung fehlt ») → la source de la file.
 *  S5 23.12 : `nurVergangen` (josan:zwilling_eins_1223) : une Baustelle dont le dernier jour de travail n'est pas passé n'y est pas encore ; le 23.12., rien ne « manque » pour le 25.12. */
export function rechnungFehltQuelle(rechnungOffen, heute = "", { nurVergangen = false, rechnreg = null } = {}) {
  if (rechnungOffen === undefined) return undefined;
  const l = liste(rechnungOffen);
  if (!l) return null;
  const zeilen = l.filter((x) => x && x.key && !(nurVergangen && heute && x.datum instanceof Date && isoDay(x.datum) >= heute)).map((x) => ({ id: text(x.key), baustelle: text(x.baustelle), tag: x.datum instanceof Date ? isoDay(x.datum) : "", ...(heute && x.grund === "storniert" ? { grund: "storniert", nr: text(x.nr) } : {}) }));
  return heute ? registerZuerst(nachWochen(zeilen, heute), rechnreg) : zeilen;   // A2 23.12 : la KW nommée, les vieilles semaines d'une Baustelle en une ligne
}
/** Z0 23.12 (clé zwilling:nach_planspiel_1223, AUS : l'identifiant seul, comme hier) — « Ein Artikel ist fast aufgebraucht » dit LEQUEL : le nom que la cloche écrit déjà devant « : Bestand … ». */
function artikelName(n) { if (!schalterAn("zwilling:nach_planspiel_1223")) return {}; const m = /^(.+): Bestand /.exec(String(n.text || "")); return m && m[1] !== "Material" ? { name: m[1] } : {}; }
