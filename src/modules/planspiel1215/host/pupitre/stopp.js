// ============================================================
//  PUPITRE 1217 · STOPP JE BEREICH (clé planspiel:pupitre_stopp_1217) — la lecture et les textes, sans accès serveur ici.
//  Décision de la Chefin : le Stopp par domaine = Geschäftsführung seule ; « un Stopp doit tout arrêter » ; « Wieder starten »
//  rend exactement l'état d'avant (gardé côté serveur).
//  LOT 5 (20261218450000) : le Stopp est DUR et serveur — une ligne zwilling_bereich_stopp ; tant qu'elle est posée,
//  vernetzung_stufe rend 0 pour tout le Bereich (lignes Netz des pas, Katalogzeilen, lignes propres, chaînes, Selbstständigkeit).
//  AUCUNE ligne de réglage n'est touchée : lever le Stopp rend exactement l'état d'avant. Lohn : jamais (kein Stopp nötig).
//  (LOT 4, remplacé : mettait chaque Ablauf à 0 ; ne recouvrait ni les pas ni les Katalogzeilen.)
//  PUR : ni React, ni réseau, ni horloge.
// ============================================================

export const STOPP_BEREICHE = Object.freeze(["verw", "plan", "terrain", "res", "komm", "netz", "geld", "ln", "projekte", "notation"]);

/** La lecture du serveur (zwilling_bereich_stopp_lesen) → { gelesen, gestoppt: Set, seit: {Bereich: iso}, darf } ; refus → non lu. */
export function stoppAus(r) {
  if (!r || typeof r !== "object" || r.fehler || !r.gestoppt || typeof r.gestoppt !== "object") return { gelesen: false, gestoppt: new Set(), seit: {}, darf: false };
  const ids = Object.keys(r.gestoppt).filter((d) => STOPP_BEREICHE.includes(d));
  return { gelesen: true, gestoppt: new Set(ids), seit: Object.fromEntries(ids.map((d) => [d, (r.gestoppt[d] && r.gestoppt[d].seit) || null])), darf: r.darf === true };
}

/** Ce qu'un Stopp n'arrête PAS (23.12, Z2 et Z5, lu dans les fonctions du serveur). Une seule phrase pour tous les écrans.
 *   · un ordre déjà préparé : retenu sous zwilling:nach_planspiel_1223 (ausfuehren.js relit le Stopp juste avant d'exécuter). Clé AUS, il
 *     s'exécute encore : l'appelant passe alors `haelt: false` ;
 *   · le moteur du Netz (netz:motor_1201) : il ne lit le Stopp qu'avec 20261223206000 et zwilling:nach_planspiel_1223 (`netzHaelt`), et alors
 *     seulement celui de « netz » ou de « projekte » ; il propose encore, il ne fait plus rien seul ;
 *   · les tâches à l'heure. `bereich` null : tous les Bereiche. */
export const NETZ_MOTOR_SCHALTER = "netz:motor_1201";
export const AUFTRAEGE_HALTEN = true;
export function stoppWeiter({ bereich = null, motor = true, netzHaelt = false, haelt = AUFTRAEGE_HALTEN } = {}) {
  const netz = !motor ? "" : !netzHaelt ? "Auch die Tages-Abläufe im Netz laufen weiter." : !bereich || bereich === "netz" ? "Die Tages-Abläufe im Netz schlagen nur noch vor."
    : bereich === "projekte" ? "Die Tages-Abläufe der Projekte schlagen nur noch vor." : "Die Tages-Abläufe im Netz laufen weiter: Die stoppst du unter „Abläufe & Netz“.";
  return [haelt ? "Was er schon vorbereitet hat, bleibt liegen, bis du wieder startest." : "Was er schon vorbereitet hat, läuft trotzdem, bis du widersprichst.", netz, "Feste Erinnerungen kommen weiter."].filter(Boolean).join(" ");
}
/** R35 (24.12.2026) : qui n'a pas « Wieder starten » (la Geschäftsführung arrête, l'Administrator relance) ne lit pas « bis du wieder startest ». */
export const startWort = (text, darfStart) => (darfStart ? text : String(text ?? "").replace(/bis du ((?:ihn|den Bereich) )?wieder startest/g, (_, was = "") => `bis der Administrator ${was}wieder startet`));
/** Ce qu'un Stopp fait, avant le « Ja ». */
export const stoppWas = (o) => `Der Zwilling beginnt in diesem Bereich nichts Neues. Die Einstellungen bleiben gespeichert. ${stoppWeiter(o)}`;

/** Le Grund (facultatif, ≤ 300) : « Stopp <Bereich>: … » / « Wieder gestartet <Bereich>: … ». */
export const stoppGrund = (art, name, grund) => `${art === "start" ? "Wieder gestartet" : "Stopp"} ${name}: ${String(grund == null ? "" : grund).trim()}`.trim().slice(0, 300);

/** « seit 18.12., 14:05 » en heure de Berlin ; null → "". */
export function seitText(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const t = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(d);
  return `seit ${t.replace(", ", ", ")}`;
}
