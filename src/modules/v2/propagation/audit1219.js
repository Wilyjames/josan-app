// ============================================================
//  V2 · CORRECTIONS D'AUDIT 19.12 (fenêtre P ; docs/plan-1217/audit/CORRECTIONS-AUDIT.md A13, A18, A22). Trois clés, AUS par
//  défaut (AUS = le calcul d'hier, à l'octet) :
//   · fix:v2_eskalation_katalog_1219 (A13, DOSSIER 12-05/12-18) — « Schicht ohne Besetzung » et « Schwere Meldung » :
//     qui agit et à qui va l'escalade viennent du CATALOGUE des signaux (signale1216/signalPlan.js), pas d'un nom de rôle
//     dans le code. Le porteur = le premier destinataire du type du catalogue (schicht_ohne_ersatz, ma_notfall) ; l'escalade
//     = le dernier palier de ce type (paliersVon). Hier le porteur était le premier profil de la liste du serveur, qui est
//     aussi le profil d'escalade : l'escalade ne partait jamais.
//   · fix:v2_signal_was_text_1219 (A18, DOSSIER 12-27) — « was » d'un signal : les titres allemands du catalogue §12.1
//     (EREIGNISSE.titel), plus jamais les ids internes.
//   · fix:v2_signal_domaenen_1219 (A22) — les verdicts Fahrzeug, Bett, Material et Büro de la semaine entrent dans la chaîne
//     des signaux (hier : tous forcés en « personal », donc ces domaines n'arrivaient jamais).
//  PUR (sauf la lecture de la clé, repli AUS). Aucun envoi, aucune écriture, aucun motif, aucune personne, jamais la paie.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { signalVon, paliersVon } from "../../signale1216/signalPlan.js";
import { ereignisDef } from "./ereignisse.js";

export const ESKALATION_KATALOG_SCHALTER = "fix:v2_eskalation_katalog_1219";
export const SIGNAL_WAS_SCHALTER = "fix:v2_signal_was_text_1219";
export const SIGNAL_DOMAENEN_SCHALTER = "fix:v2_signal_domaenen_1219";

const an = (k, lesen = schalterAn) => { try { return lesen(k) === true; } catch { return false; } };
export const eskalationKatalogAn = (lesen) => an(ESKALATION_KATALOG_SCHALTER, lesen);
export const signalWasAn = (lesen) => an(SIGNAL_WAS_SCHALTER, lesen);
export const signalDomaenenAn = (lesen) => an(SIGNAL_DOMAENEN_SCHALTER, lesen);

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v : []);

/** Le type du catalogue des signaux de chaque événement §12.1 dont le porteur venait du serveur (A13). */
export const KATALOG_TYP = Object.freeze({ nicht_verfuegbar: "schicht_ohne_ersatz", terrain_alarm: "ma_notfall" });
// les destinataires du catalogue qui ne sont pas un profil (une personne, un rôle relatif) : jamais un porteur de dossier
const KEIN_PROFIL = new Set(["traeger", "vertretung", "auftraggeber", "mitarbeiter", "jedes"]);
const istProfil = (p) => !!txt(p) && !KEIN_PROFIL.has(txt(p));

function katalogSignal(d) {
  for (const u of liste(d && d.ursachen)) {
    const s = signalVon(KATALOG_TYP[txt(u && u.typ)]);
    if (s) return s;
  }
  return null;
}

/** A13 · le porteur d'un dossier selon le catalogue ; null = la règle d'hier (clé AUS, type hors catalogue, porteur absent
 *  de la liste du serveur). */
export function traegerFuer(d, lesen) {
  if (!eskalationKatalogAn(lesen)) return null;
  const s = katalogSignal(d);
  const p = s ? liste(s.an).find(istProfil) : null;
  return p && liste(d.reagieren).includes(p) ? p : null;
}

/** A13 · le profil d'escalade d'un dossier : le dernier palier du type du catalogue ; `vorher` (la constante d'hier) quand la
 *  clé est AUS ou que le catalogue ne nomme pas de profil. */
export function eskalationFuer(d, vorher, lesen) {
  if (!eskalationKatalogAn(lesen)) return vorher;
  const s = katalogSignal(d);
  const p = s ? paliersVon(s) : null;
  const letzte = p && p.stufen.length ? p.stufen[p.stufen.length - 1].an : null;
  return istProfil(letzte) ? letzte : vorher;
}

/** A13 · l'escalade peut-elle partir ? AUS : la règle d'hier (jamais si le profil d'escalade réagit déjà). AN : dès que le
 *  porteur n'est pas lui-même le profil d'escalade. */
export function eskalationMoeglich(d, handeln, vorher, lesen) {
  if (!eskalationKatalogAn(lesen)) return !liste(d && d.reagieren).includes(vorher);
  return !!handeln && handeln !== eskalationFuer(d, vorher, lesen);
}

/** A18 · « was » : les titres allemands des événements, dans l'ordre, sans doublon ; `vorher` quand la clé est AUS. */
export function wasText(d, vorher, lesen) {
  if (!signalWasAn(lesen)) return vorher;
  const t = [...new Set(liste(d && d.ursachen).map((u) => txt((ereignisDef(txt(u && u.typ)) || {}).titel) || "Weitere Meldung"))];
  return t.length ? t.join(", ") : "Meldung ohne Titel";
}

/** A22 · les verdicts des autres domaines de la semaine (Fahrzeug, Bett, Material, Büro), avec leur domaine ; [] AUS. */
export function andereVerdikte({ g = null, buero = null, woche = null } = {}, lesen) {
  if (!signalDomaenenAn(lesen)) return [];
  const out = [];
  for (const e of liste(g && g.jeEngagement)) {
    if (!e || (woche && !woche.has(e.engagementId))) continue;
    for (const dom of ["fahrzeug", "bett", "material"]) {
      const v = e.domaene && e.domaene[dom];
      if (v) out.push({ ...v, engagementId: v.engagementId || e.engagementId, domaene: dom });
    }
  }
  if (buero && buero.gelesen) for (const v of liste(buero.verdikte)) if (v) out.push({ ...v, domaene: "buero" });
  return out;
}
