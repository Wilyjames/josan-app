// ============================================================
//  LES DÉLAIS DE L'ENTREPRISE — LEURS MOTS ET LEURS PORTES, une seule fois : « Einstellungen » de l'app (laden1225.js) et celles de la ville
//  (planspiel1215/host/plan1222/regler) disent la même phrase et écrivent par la même porte (migration 20261224019400). FEUILLE.
// ============================================================
/** Clé d'app_config → [nom, phrase, maison, unité]. */
export const FRIST_WORT = {
  deadline_bestaetigung_h: ["Zeit für die Bestätigung nach dem Versand", "So viele Stunden nach dem Versand des Plans gilt eine Schicht ohne Antwort als überfällig.", "wochenplan", "Stunden"],
  vorabfahrt_erinnerung_h: ["Vor der Abfahrt: Erinnerung", "So viele Stunden vor Beginn steht bei einer offenen Schicht „Erinnerung“.", "wochenplan", "Stunden"],
  vorabfahrt_dringend_h: ["Vor der Abfahrt: dringende Erinnerung", "So viele Stunden vor Beginn wird daraus eine dringende Erinnerung.", "wochenplan", "Stunden"],
  vorabfahrt_alarm_h: ["Vor der Abfahrt: Einsatzleitung alarmieren", "So viele Stunden vor Beginn muss es die Einsatzleitung wissen.", "wochenplan", "Stunden"],
  vorabfahrt_ersatz_h: ["Vor der Abfahrt: Ersatz vorschlagen", "So viele Stunden vor Beginn sucht die App einen Ersatz, statt noch einmal zu erinnern.", "wochenplan", "Stunden"],
  erinnerung_stufen_intervall_h: ["Von der Erinnerung zur Weitergabe", "So viele Stunden wartet der Server nach einer Erinnerung ohne Reaktion, dann gibt er sie weiter.", "kommunikation", "Stunden"],
  ln_eskalation_ablehnungen: ["Leistungsnachweis: Weitergabe nach Ablehnungen", "Nach so vielen Ablehnungen erfährt es die Leitung.", "berichte", "Ablehnungen"],
};
const rpcFrist = async (name, args) => { const { supabase } = await import("../../../supabase.js"), { data, error } = await supabase.rpc(name, args); if (error) throw error; return data; };
export const FRIST_PORTEN = Object.freeze({ lesen: () => rpcFrist("betriebswerte_lesen", {}), setzen: (key, wert, erwartet) => rpcFrist("betriebswert_setzen", { p_schluessel: key, p_wert: wert, p_erwartet: erwartet }) });
export const FRIST_NEIN = (e) => (e && e.code === "42501" ? "Dafür fehlt dir das Recht in der App." : e && e.code === "PT409" ? "Der Wert wurde gerade von jemand anderem geändert. Bitte noch einmal ansehen."
  : e && e.hint === "reihenfolge" ? "Die Reihenfolge muss stimmen: erst Erinnerung, dann dringend, dann Alarm, dann Ersatz, jeweils mit weniger Stunden." : "Nicht gespeichert. Bitte noch einmal versuchen.");
