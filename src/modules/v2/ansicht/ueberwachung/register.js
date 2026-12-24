// ============================================================
//  V2 · ÜBERWACHUNG · register.js (plan 1217, V2-TERRAIN LOT R8, concept 13.3 et 14.7) — CE QUI TOURNE SANS NAVIGATEUR ET
//  CE QUI N'EXISTE QU'AVEC UN NAVIGATEUR OUVERT. Rien d'inventé :
//   · SERVER_JOBS : chaque nom posé par `cron.schedule(...)` dans supabase/migrations (le banc vérifie l'égalité exacte) ;
//     le Bereich est lu dans le nom du job (préfixe), dit comme tel à l'écran ;
//   · BROWSER : les producteurs qui ne tournent QUE dans un navigateur, chacun avec la ligne de code qui le prouve.
//  Si un job tourne vraiment, et quand : seul le serveur le dit (zwilling_ueberwachung_stand, cron.job_run_details). PUR.
// ============================================================

export const SERVER_JOBS = Object.freeze([
  "au-fehlt-server", "aufbewahrung-inventar", "bestaetigung-ep-erinnern", "dokumente-ablauf", "dokumente-blob-nachzug", "erinnerungen-verarbeiten", "event-log-partitionen", "fuhrpark-adac",
  "fuhrpark-fristen", "fuhrpark-fs-60", "fuhrpark-glocken", "fuhrpark-tuev-60", "g6-event-log-pflege", "geld-lexoffice-auto-abgleich",
  "geld-lexoffice-auto-freigabe", "komm-autopilot-1214", "kraftstoff-lexoffice", "kv-spiegel-fehler-alarm", "l1-abgelehnt-ohne-ersatz",
  "l2-fristen-glocken", "l3-klaerung-fristen", "ln-mail", "ln-offenbach-ln-fehlt", "ma-fristen-glocken", "material-bestand", "material-miete-ende",
  "n3-bg-frist", "n3-fz-tuev-sortie", "n3-ln-kw-fehlt-alle", "n3-lv-verbrauch", "netz-perf-weiter", "notifications-gelesen-purge",
  "notify-auto-taeglich", "papierkorb-frist", "planungsfall-offen-erinnern", "psa-ausgabe-erinnern", "push-abo-erinnerung", "push-uhr",
  "push-uhr-kehraus", "s2-aufbewahrung", "s2-profil-austritt", "sicherung-taeglich", "signale-v2-digest", "smart-dauerauftraege",
  "tagesbericht-auto-erinnerung-morgen", "tagesbericht-auto-erinnerung-nachmittag", "team-anforderung-auto-erinnern", "unterkunft-fristen-glocken",
  "v2-befund-l2", "v2-ereignisse-r10", "verlauf-archiv-tage", "vernetzung-tick", "waechter-uhr", "waisen-berechnen-stuendlich", "zwilling-kette-woche-mahnen", "zwilling-tag-vorbei",
]);

/** 22.12 : les jobs des migrations 20261222125200, 20261222151000, 20261222188100 (23.12 : 20261223142000 et 20261223303000), écrites au dépôt et pas encore posées. Nommés ici (registre exact), PAS encore
 *  montrés : l'écran dirait « nicht eingeplant » pour un job qui n'existe pas. Après la pose : les passer dans SERVER_JOBS et JOB_NAMEN. */
<<<<<<< HEAD
export const SERVER_JOBS_1222 = Object.freeze(["josan-wachen", "ketten-medizin-kopie-weg", "netz-wort-memo-fuellen-1222", "planspiel-prognose-datiert", "v2-lesejournal-purge", "zwilling-stau-waechter", "zwilling-vertretung", "zwilling-fenster-lauf", "abwesenheit-abgleich-server", "stufe4-server-lauf", "signale-faelle-zu", "signale-faelle-zu-2", "zuordnung-suchen"]);
=======
export const SERVER_JOBS_1222 = Object.freeze(["josan-wachen", "netz-wort-memo-fuellen-1222", "planspiel-prognose-datiert", "v2-lesejournal-purge", "zwilling-stau-waechter", "zwilling-vertretung", "zwilling-fenster-lauf", "abwesenheit-abgleich-server", "stufe4-server-lauf", "signale-faelle-zu", "signale-faelle-zu-2", "zuordnung-suchen", "zwilling-tag-vorbei"]);
>>>>>>> 46493e3064f

/** Jobs planifiés seulement si pg_cron existait déjà (juillet) et jamais rattrapés : leur fonction est menée par un autre job
 *  (enquête cron 18.12, docs/plan-1217/v2-cron/enquete-5-emetteurs.md ; banc signale1216/cron-emetteurs-1218). */
export const DURCH = Object.freeze({
  "dokumente-ablauf": Object.freeze({ job: "waechter-uhr", beleg: "supabase/migrations/20261130194100_material_rueckgabe_server.sql (waechter_uhr_ticken ①)" }),
  "erinnerungen-verarbeiten": Object.freeze({ job: "waechter-uhr", beleg: "supabase/migrations/20261130194100_material_rueckgabe_server.sql (waechter_uhr_ticken ②)" }),
});

/** Le Bereich d'un job, lu dans son nom (préfixe) ; inconnu → « System ». */
const BEREICH_NACH_NAME = [
  [/^(fuhrpark-|n3-fz-)/, "Fuhrpark"],
  [/^(material-|psa-|aufbewahrung-inventar)/, "Material"],
  [/^unterkunft-/, "Unterkunft"],
  [/^(kraftstoff-|geld-)/, "Kraftstoff und Geld"],
  [/^(ln-|n3-ln-|n3-lv-)/, "Leistungsnachweise"],
  [/^(ma-|dokumente-|au-|n3-bg-)/, "Personal und Dokumente"],
  [/^(bestaetigung-|planungsfall-|team-anforderung-|l[123]-)/, "Planung"],
  [/^(tagesbericht-|netz-|komm-)/, "Tagesberichte und Abläufe"],
  [/^(vernetzung-|zwilling-|signale-|waechter-|waisen-|smart-|v2-)/, "Zwilling und Vernetzung"],
];
export const bereichVonJob = (name) => (BEREICH_NACH_NAME.find(([re]) => re.test(String(name || ""))) || [null, "System"])[1];

/** Ce qui ne tourne QUE dans un navigateur ouvert (preuve : la ligne de code). */
export const BROWSER = Object.freeze([
  { id: "kompass", quelle: "kompass", text: "Kompass-Prüfungen (Regeln, die ein offener Browser misst und meldet)", bereich: "alle Bereiche",
    beleg: "src/modules/zwillingZustand/zustand.js:157" },
  { id: "assistent", quelle: "assistent", text: "Befunde der Assistenten", bereich: "alle Bereiche", beleg: "src/modules/zwillingZustand/laden.js:50" },
  { id: "vernetzung-faellig", quelle: null, text: "Fällige Vernetzungs-Aufträge ausführen", bereich: "Zwilling und Vernetzung",
    beleg: "src/modules/zwillingRegler/vernetzung/ZwillingAuftraege.jsx:26", hinweis: "Der Server macht sie fällig (vernetzung-tick); ausgeführt werden sie erst, wenn jemand „Mein Überblick“ öffnet." },
]);
