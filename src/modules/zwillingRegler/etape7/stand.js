// ============================================================
//  Z1 · ÉTAPE 7 (13.12.2026) — REGLER, SIMULATEUR COMMUN, AUTONOMIE : la clé et les portes serveur.
//  Clé zwilling:regler_1213. AUS : rien n'est lu, rien n'est rendu (l'app d'hier). Toutes les portes rendent { … } ou
//  { fehler, code } ; le texte montré vient de REFUS (allemand, sans mot technique), jamais le message brut du serveur.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js"; import { fristenVeraltet } from "../leitstand/fristenWirken.js"; import { einstellungGeaendert } from "../leitstand/einstellungSofort1225.js";   // REGLER-100 (25.12.) : gespeichert, dann rechnet alles mit dem neuen Wert
import { freigabeTor, zwillingBuero, NICHT_FREIGEGEBEN } from "../freigabe1216.js"; import { nurAnsehen } from "../../../lib/planspielRecht1223.js";   // FIX-SERVEUR 16.12 B1 : zwilling:freigabe_vorab_1216 (AUS : l'appel d'hier)

export const REGLER_SCHALTER = "zwilling:regler_1213";
export function reglerAn() {
  try { return schalterAn(REGLER_SCHALTER) === true; } catch { return false; }
}

export const REFUS = Object.freeze({
  "55000": "Der Regler ist gerade ausgeschaltet.",
  "42501": "Dafür fehlt dir das Recht — die Leitung stellt das ein.",
  "22023": "Diese Angabe ist nicht gültig — bitte die Auswahl prüfen.",
  "23514": "Diese Stufe liegt über der Grenze dieser Zeile.",
  "23P01": "Noch zu wenig gemessener Verlauf für diese Stufe.",
  "0A000": "Das geht hier nicht: eine Übung ändert nichts, und Stufe 5 gibt es noch nicht.",
  "PT409": "Seit dem Durchspielen hat sich die Grundlage geändert — bitte neu durchspielen.",   // t7 · Q5 348 (zwilling:q5_t7_1213)
  "FREIGABE": NICHT_FREIGEGEBEN,   // FIX-SERVEUR 16.12 B1 : seulement rendu clé zwilling:freigabe_vorab_1216 AN (AUS : jamais)
});
export const REFUS_SONST = "Nicht gespeichert — bitte erneut versuchen.";
export const refusText = (r) => { const c = String((r && r.code) || ""), t = REFUS[c] || REFUS_SONST; return c === "42501" ? nurAnsehen(t) : t; };

async function echtesRpc(name, args) {
  const { supabase } = await import("../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}
async function tor(name, args, rpc = echtesRpc) {
  try {
    const d = await rpc(name, args);
    return d == null ? { fehler: true, code: "" } : d;
  } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
}

async function verlauf(aktion, ref, vorher, nachher, grund) {
  try {
    const { logEreignis, verlaufAkteur } = await import("../../../lib/verlauf.js");
    const a = (() => { try { return verlaufAkteur(); } catch { return null; } })();
    await logEreignis({ domaene: "system", aktion, akteur: (a && a.name) || "", rolle: (a && a.drole) || "", ref, vorher, nachher, grund });
  } catch { /* le journal du serveur (zwilling_regler_verlauf) garde la trace */ }
}

/** Clé fix:frist_entfernen_1222 (AUS : la réponse d'hier). */
export const FRIST_ENTFERNEN_SCHALTER = "fix:frist_entfernen_1222";
const fristEntfernenAn = () => { try { return schalterAn(FRIST_ENTFERNEN_SCHALTER) === true; } catch { return false; } };

/** Les portes. `rpc` : bancs et scène ; sinon le vrai serveur. */
export function reglerPorten(rpc = echtesRpc) {
  const t = (n, a) => tor(n, a, rpc);
  return {
    lesen: () => freigabeTor("zwilling_regler_lesen", {}, zwillingBuero, () => t("zwilling_regler_lesen", {})),
    ziel: (modell) => t("zwilling_regler_ziel", { p_modell: modell }),
    autonomieLesen: () => freigabeTor("zwilling_autonomie_lesen", {}, zwillingBuero, () => t("zwilling_autonomie_lesen", {})),
    async fristSetzen({ art, element, portee = "firma", ref = "", wert, einheit = "werktage", grund = "" }) {
      let leer = false;   // fix:frist_entfernen_1222 : une Frist enlevée sans valeur de départ → le serveur répond « null » : c'est fait, pas un échec
      const mitLeer = async (n, a) => { const d = await rpc(n, a); leer = d == null; return d; };
      let r = await tor("zwilling_frist_setzen", { p_art: art, p_element: element, p_portee: portee, p_portee_ref: ref, p_wert: wert, p_einheit: einheit, p_grund: grund || null }, mitLeer);
      if (r.fehler && leer && wert == null && fristEntfernenAn()) r = { entfernt: true };
      if (!r.fehler) fristenVeraltet();   // Z1 25.12 : gilt sofort, nicht erst in 10 Minuten
      if (!r.fehler) { einstellungGeaendert(); await verlauf("zwilling_frist", `${art}:${element}@${portee}`, null, { wert, einheit }, grund || null); }
      return r;
    },
    async sollSetzen({ objektiv, wert, grund = "" }) {
      const r = await t("zwilling_regler_soll_setzen", { p_objektiv: objektiv, p_wert: wert, p_grund: grund || null });
      if (!r.fehler) { einstellungGeaendert(); await verlauf("zwilling_regler_soll", objektiv, { wert: r.vorher }, { wert }, grund || null); }
      return r;
    },
    /** Z1 25.12.2026 : was wirklich gemessen wurde (90 Tage), für die Vorschläge der Fristen und Ziele ; fehlt die Funktion auf dem Server : { fehler }. */
    zeitenLesen: () => t("zwilling_zeiten_lesen_1225", {}),
    async profilzielSetzen({ profil, ziel, wert, grund = "" }) {
      const r = await t("zwilling_profilziel_soll_setzen", { p_profil: profil, p_ziel: ziel, p_wert: wert });
      if (!r.fehler) { await import("../eineSeite/sollZiele.js").then((m) => m.profilSollNeu(), () => {}); einstellungGeaendert(); await verlauf("zwilling_profilziel", `${profil}:${ziel}`, { wert: r.vorher }, { wert }, grund || null); }
      return r;
    },
    async autonomieSetzen({ id, stufe, grund = "" }) {
      const r = await t("zwilling_autonomie_setzen", { p_id: id, p_stufe: stufe, p_grund: grund || null });
      if (!r.fehler) { einstellungGeaendert(); await verlauf("zwilling_autonomie", id, { stufe: r.vorher }, { stufe }, grund || null); }
      return r;
    },
    vorschau: (art, eingaben) => t("zwilling_szenario_vorschau", { p_art: art, p_eingaben: eingaben }),
    async speichern({ titel, art, modus, eingaben }) {   // correctif 13.12 (audit B 9) : un scénario enregistré s'écrit aussi au Verlauf de l'app
      const r = await t("zwilling_szenario_speichern", { p_titel: titel, p_art: art, p_modus: modus, p_eingaben: eingaben });
      if (!r.fehler) await verlauf("zwilling_szenario", r.id || "", null, { gespeichert: true, art, modus, titel: String(titel || "").slice(0, 120) }, null);
      return r;
    },
    async annehmen(id) {
      const r = await t("zwilling_szenario_annehmen", { p_id: id });
      if (!r.fehler) { einstellungGeaendert(); await verlauf("zwilling_szenario", id, null, { angenommen: true }, null); }
      return r;
    },
    // Q6 l.166 : le plan — Rückfrage (bestaetigt false), puis la décision ; l'app applique, puis confirme (clé q6)
    async uebernehmen(id, bestaetigt = false) {
      const r = await t("zwilling_szenario_uebernehmen", { p_id: id, p_bestaetigt: !!bestaetigt });
      if (!r.fehler && r.angenommen) await verlauf("zwilling_szenario", id, null, { angenommen: true, plan: true }, null);
      return r;
    },
    angewendet: (id, ok, abgelehnt) => t("zwilling_szenario_angewendet", { p_id: id, p_ok: ok, p_fehler: abgelehnt }),
    async verwerfen(id) {   // correctif 13.12 (audit B 9) : idem pour un scénario écarté
      const r = await t("zwilling_szenario_verwerfen", { p_id: id });
      if (!r.fehler) await verlauf("zwilling_szenario", id, null, { verworfen: true }, null);
      return r;
    },
  };
}

/** Les niveaux d'autonomie (chapitre 14) — et leur lien avec l'échelle du Netz. */
export const STUFEN = Object.freeze([
  { n: 1, name: "Informieren", rolle: "Der Zwilling meldet." },
  { n: 2, name: "Vorschlagen", rolle: "Der Zwilling schlägt Optionen vor." },
  { n: 3, name: "Nach Ja ausführen", rolle: "Der Zwilling führt nach deinem Ja aus." },
  { n: 4, name: "Selbst in Grenzen", rolle: "Der Zwilling führt selbst aus, mit Einspruch." },
  { n: 5, name: "Lernt selbst", rolle: "Noch nicht verfügbar." },
]);

/** Le rejeu en mots : « 3 von 20 zu spät (85 %) ». */
export function rejeuText(r) {
  if (!r || !r.anzahl) return "Keine Schritte in den letzten 4 Wochen";
  return `${r.spaet} von ${r.anzahl} zu spät · ${String(r.quote).replace(".", ",")} % fristgerecht`;
}
