// ============================================================
//  « Wer hat nicht bestätigt » + Rückmeldung WhatsApp — logique pure
//  (PLAN-V2 §2.8/§5/§7 P2, cahier §3 + §19). Testable sans React.
//
//  Deux domaines :
//   1. Zeilen du board Einsatzplaner : par MA, les Schichten encore
//      sans réponse (offen/pendeln) ou à re-confirmer (geändert),
//      ancienneté de la demande (state:wa = envoi du plan), deadline
//      (24 h config), stufe de relance escaladante (1→2→3 Teamleiter).
//   2. Retour WhatsApp erfasst par l'Einsatzplaner → file de validation
//      Einsatzleiter. Règle de priorité : la décision APP la plus
//      récente garde priorité — un eintrag définitif (bestätigt/
//      abgelehnt) plus récent que la RÉCEPTION du retour WhatsApp et
//      contradictoire n'est pas écrasé → planungs_fall documenté.
// ============================================================
import { weekEinsaetze } from "../../lib/woche.js";
import { sKey, wKey, fingerprint } from "./logic.js";

/** Deadline Bestätigung (PLAN-V2 : 24 h, app_config côté serveur). */
export const BESTAETIGUNG_FRIST_H = 24;

// ------------------------------------------------------------
//  1) Board « Wer hat nicht bestätigt »
// ------------------------------------------------------------
/** Stufe d'escalade (PLAN-V2 §5) : 1 = demande initiale, 2 = relancé
 *  (Einsatzplaner), 3 = escalade Teamleiter (≥ 2 relances). */
export const stufeFuer = (erinnert) => Math.min(3, 1 + (erinnert || []).length);

/** Zeilen du board : un MA par ligne, seulement s'il reste des Schichten
 *  en attente (offen / pendeln / geändert). Trié : überfällig d'abord,
 *  puis nombre d'attentes décroissant, puis nom. */
export function unbestaetigteZeilen(week, statusMap, { waState = {}, erinnerungen = {}, jetzt = new Date() } = {}) {
  if (!week || !statusMap) return [];
  const proName = new Map();
  for (const e of weekEinsaetze(week)) {
    if (!e.wirk.zaehlt) continue;
    const st = (statusMap.get(e.id) || { st: "offen" }).st;
    if (!proName.has(e.name))
      proName.set(e.name, { name: e.name, offen: [], pendeln: [], geaendert: [], abgelehnt: [], gesamt: 0 });
    const z = proName.get(e.name);
    z.gesamt++;
    if (z[st]) z[st].push(e);
  }
  const zeilen = [];
  for (const z of proName.values()) {
    const wartend = z.offen.length + z.pendeln.length + z.geaendert.length;
    if (!wartend) continue; // tout répondu (vert/rot définitif) → pas dans la liste
    const k = wKey(week.tag, z.name);
    const gesendetAm = waState[k] || null;           // envoi du plan (state:wa, v1)
    const erinnert = erinnerungen[k] || [];
    const deadline = gesendetAm
      ? new Date(new Date(gesendetAm).getTime() + BESTAETIGUNG_FRIST_H * 3600000).toISOString()
      : null;
    zeilen.push({
      ...z, wartend, gesendetAm, deadline,
      ueberfaellig: !!(deadline && jetzt.toISOString() > deadline),
      erinnerungen: erinnert, stufe: stufeFuer(erinnert),
    });
  }
  return zeilen.sort((a, b) =>
    (b.ueberfaellig - a.ueberfaellig) || (b.wartend - a.wartend) || a.name.localeCompare(b.name));
}

/** « vor 5 min / vor 3 h / vor 2 T » — ancienneté compacte (Dispo). */
export function vorZeit(iso, jetzt = new Date()) {
  if (!iso) return "";
  const min = Math.max(0, Math.round((jetzt - new Date(iso)) / 60000));
  if (min < 60) return "vor " + min + " min";
  const h = Math.round(min / 60);
  if (h < 48) return "vor " + h + " h";
  return "vor " + Math.round(h / 24) + " T";
}

// ------------------------------------------------------------
//  2) Rückmeldung WhatsApp (erfasst → validiert/verworfen)
// ------------------------------------------------------------
/** Nouveau retour WhatsApp erfasst par l'Einsatzplaner (st:'offen' —
 *  n'applique RIEN tant que l'Einsatzleiter n'a pas validé, cahier §19). */
export function neueRueckmeldung({ tag, name, umfang, schichtKey = null, antwort, grund = null,
  erfasstVon = "", empfangenAm = null, jetzt = new Date() }) {
  const ts = jetzt.toISOString();
  return {
    id: "wr-" + jetzt.getTime() + "-" + Math.random().toString(36).slice(2, 8),
    tag, name,
    umfang: umfang === "schicht" ? "schicht" : "woche",
    schichtKey: umfang === "schicht" ? schichtKey : null,
    antwort: antwort === "abgelehnt" ? "abgelehnt" : "bestaetigt",
    grund: grund || null,
    empfangen_am: empfangenAm || ts, // réception WhatsApp (référence de la règle de priorité)
    erfasst_von: erfasstVon || "", erfasst_am: ts,
    st: "offen", // offen → validiert | verworfen (décision Einsatzleiter, horodatée)
  };
}

/** Einsätze zählenden couverts par le retour (semaine entière ou UNE Schicht). */
export const gedeckteEinsaetze = (week, rueck) =>
  weekEinsaetze(week).filter((e) => e.wirk.zaehlt && e.name === rueck.name &&
    (rueck.umfang === "woche" || sKey(e) === rueck.schichtKey));

/** Conflits : décision définitive (bestätigt/abgelehnt) plus récente que la
 *  réception du retour ET contradictoire → l'app garde priorité. Un pendeln
 *  n'est pas une décision ; une décision identique n'est pas un conflit. */
export function konflikteFuer(rueck, schichten, schichtKeys) {
  const out = [];
  for (const k of schichtKeys || []) {
    const alt = (schichten || {})[k];
    if (alt && ["bestaetigt", "abgelehnt"].includes(alt.st) && alt.st !== rueck.antwort
      && String(alt.ts || "") > String(rueck.empfangen_am || ""))
      out.push({ schichtKey: k, appStatus: alt.st, appTs: alt.ts, appQuelle: alt.quelle || "app" });
  }
  return out;
}

/** Applique le retour validé sur les entrées tri-état — hors conflits.
 *  anwendungen = [{schichtKey, snap}] à la version COURANTE du plan
 *  (règle verte : un bestätigt WhatsApp vaut aussi à la version courante). */
export function wendeRueckAn(schichten, rueck, anwendungen, jetzt = new Date()) {
  const konflikte = konflikteFuer(rueck, schichten, (anwendungen || []).map((a) => a.schichtKey));
  const gesperrt = new Set(konflikte.map((x) => x.schichtKey));
  const ts = jetzt.toISOString();
  const neu = { ...schichten };
  const angewendet = [];
  for (const a of anwendungen || []) {
    if (gesperrt.has(a.schichtKey)) continue;
    const eintrag = { st: rueck.antwort, ts, quelle: "whatsapp" };
    if (rueck.antwort === "bestaetigt") { eintrag.v = fingerprint(a.snap); eintrag.snap = a.snap; }
    if (rueck.antwort === "abgelehnt" && rueck.grund) eintrag.grund = rueck.grund;
    neu[a.schichtKey] = eintrag;
    angewendet.push(a.schichtKey);
  }
  return { schichten: neu, angewendet, konflikte };
}

/** Beschreibung du planungs_fall (réutilise la table P1 côté tables ;
 *  miroir KV en attendant le mapping des ids en P3). */
export const fallText = (rueck, k) =>
  `WhatsApp-Rückmeldung „${rueck.antwort}" (empfangen ${rueck.empfangen_am}) widerspricht ` +
  `neuerer App-Entscheidung „${k.appStatus}" (${k.appTs}) — ${rueck.name}, ${rueck.tag}, ` +
  `Schicht ${k.schichtKey}. Die App-Entscheidung behält Vorrang.`;
