// ============================================================
//  V2 · ÜBERWACHUNG · register.js (plan 1217, V2-TERRAIN LOT R8, concept 13.3 et 14.7) — CE QUI TOURNE SANS NAVIGATEUR ET
//  CE QUI N'EXISTE QU'AVEC UN NAVIGATEUR OUVERT. Rien d'inventé :
//   · SERVER_JOBS : chaque nom posé par `cron.schedule(...)` dans supabase/migrations (le banc vérifie l'égalité exacte), plus
//     SERVER_JOBS_VON_HAND : les jobs que la production a, posés hors des migrations, chacun avec sa preuve ;
//     le Bereich est lu dans le nom du job (préfixe), dit comme tel à l'écran ;
//   · BROWSER : les producteurs qui ne tournent QUE dans un navigateur, chacun avec la ligne de code qui le prouve.
//  Si un job tourne vraiment, et quand : seul le serveur le dit (zwilling_ueberwachung_stand, cron.job_run_details). PUR.
// ============================================================

/** 24.12 : planifiés en production (cron.job lu par COORD2, 04:34) sans `cron.schedule('nom', …)` littéral dans une migration : posés à la
 *  main, ou par une fonction qui reçoit le nom d'une table. `beleg` = le fichier du dépôt qui porte la fonction appelée ou la consigne. */
export const SERVER_JOBS_VON_HAND = Object.freeze({
  "netz-motor": "docs/schalter/netz-motor-1201.md",
  "netz-signal-digest": "docs/schalter/netz-signal-kanal-1204.md",
  "netz-vorschlaege": "supabase/functions/netz-vorschlaege/index.ts",
  "netz-vorschlaege-folgen": "supabase/migrations/20261202000900_netz_vorschlaege_folgen.sql",
  "signale-v2-fuhrpark": "supabase/migrations/20261216300000_signale_v2.sql",
  "signale-v2-ln-woche": "supabase/migrations/20261216300000_signale_v2.sql",
  "tagesbericht-anhang-loeschen": "supabase/functions/tagesbericht-anhang-loeschen/index.ts",
});

export const SERVER_JOBS = Object.freeze([
  "au-fehlt-server", "aufbewahrung-inventar", "bestaetigung-ep-erinnern", "dokumente-ablauf", "dokumente-blob-nachzug", "erinnerungen-verarbeiten", "event-log-partitionen", "fuhrpark-adac",
  "fuhrpark-fristen", "fuhrpark-fs-60", "fuhrpark-glocken", "fuhrpark-tuev-60", "g6-event-log-pflege", "geld-lexoffice-auto-abgleich",
  "geld-lexoffice-auto-freigabe", "komm-autopilot-1214", "kraftstoff-lexoffice", "ks-schaetz-waechter", "kv-spiegel-fehler-alarm", "l1-abgelehnt-ohne-ersatz",
  "l2-fristen-glocken", "l3-klaerung-fristen", "ln-mail", "ln-offenbach-ln-fehlt", "ma-fristen-glocken", "material-bestand", "material-miete-ende",
  "n3-bg-frist", "n3-fz-tuev-sortie", "n3-ln-kw-fehlt-alle", "n3-lv-verbrauch", "netz-perf-weiter", "notifications-gelesen-purge",
  "notify-auto-taeglich", "papierkorb-frist", "planungsfall-offen-erinnern", "psa-ausgabe-erinnern", "push-abo-erinnerung", "push-uhr",
  "push-uhr-kehraus", "s2-aufbewahrung", "s2-profil-austritt", "sicherung-taeglich", "signale-v2-digest", "smart-dauerauftraege",
  "tagesbericht-auto-erinnerung-morgen", "tagesbericht-auto-erinnerung-nachmittag", "team-anforderung-auto-erinnern", "unterkunft-fristen-glocken",
  "v2-befund-l2", "v2-ereignisse-r10", "verlauf-archiv-tage", "vernetzung-tick", "waechter-uhr", "waisen-berechnen-stuendlich", "zwilling-kette-woche-mahnen", "zwilling-tag-vorbei",
  // 24.12 : posés en production depuis le 22.12 (avant : une liste à part, pas encore montrée)
  "abwesenheit-abgleich-server", "josan-wachen", "ketten-medizin-kopie-weg", "netz-wort-memo-fuellen-1222", "planspiel-prognose-datiert", "signale-faelle-zu", "signale-faelle-zu-2",
  "stufe4-server-lauf", "zwilling-server-rappel", "zwilling-ereignis-ende", "v2-lesejournal-purge", "zuordnung-suchen", "zwilling-fenster-lauf", "zwilling-stau-waechter", "zwilling-vertretung", "v2-sicht-audit-purge", "zwilling-vertretung-rechte-1223",
  // 24.12, Zug 25 : posés avec 20261224005600, 005700, 005900, 006100, 006300
  "server-heilung-lauf", "server-heilung-waechter", "zwilling-nachpruefung", "sicherung-waechter", "dok-glocken-geregelt", "zwilling-ausfall-abgleich", "zwilling-ereignis-ausgang", "glocken-rest-geregelt",
  // 25.12 : posé avec 20261224015900
  "zwilling-nacht",
  // 25.12 : posés avec 20261224016200, 017800, 019100, 019200
  "zwilling-ersatz", "zwilling-geprueft-weg", "zwilling-vorwarnung", "tagesbericht-frist-erinnern",
  // 26.12 : posé avec 20261226010300 (éteint sans dateien:nacht_1226)
  "dateien-nacht",
  ...Object.keys(SERVER_JOBS_VON_HAND),
]);

/** Les jobs des migrations du dépôt PAS ENCORE posées (24.12, Zug 25 : aucun). Nommés ici (registre exact), pas encore montrés : l'écran dirait
 *  « nicht eingeplant » pour un job qui n'existe pas. Après la pose : les passer dans SERVER_JOBS et JOB_NAMEN. */
export const SERVER_JOBS_NOCH_NICHT = Object.freeze([]);

/** Jobs planifiés seulement si pg_cron existait déjà (juillet) et jamais rattrapés : leur fonction est menée par un autre job
 *  (enquête cron 18.12, docs/plan-1217/v2-cron/enquete-5-emetteurs.md ; banc signale1216/cron-emetteurs-1218). */
export const DURCH = Object.freeze({
  "dokumente-ablauf": Object.freeze({ job: "waechter-uhr", beleg: "supabase/migrations/20261130194100_material_rueckgabe_server.sql (waechter_uhr_ticken ①)" }),
  "erinnerungen-verarbeiten": Object.freeze({ job: "waechter-uhr", beleg: "supabase/migrations/20261130194100_material_rueckgabe_server.sql (waechter_uhr_ticken ②)" }),
  // signale_v2_cron_anwenden a retiré ces huit jobs et les joue l'un après l'autre dans deux jobs communs (production, 24.12)
  ...Object.fromEntries([["signale-v2-fuhrpark", ["fuhrpark-glocken", "fuhrpark-tuev-60", "n3-fz-tuev-sortie", "fuhrpark-fristen", "fuhrpark-fs-60", "fuhrpark-adac"]],
    ["signale-v2-ln-woche", ["ln-offenbach-ln-fehlt", "n3-ln-kw-fehlt-alle"]]]
    .flatMap(([job, alt]) => alt.map((a) => [a, Object.freeze({ job, beleg: "supabase/migrations/20261216300000_signale_v2.sql (signale_v2_cron_fusion)" })]))),
});

/** Le Bereich d'un job, lu dans son nom (préfixe) ; inconnu → « System ». */
const BEREICH_NACH_NAME = [
  [/^(fuhrpark-|n3-fz-|signale-v2-fuhrpark)/, "Fuhrpark"],
  [/^(material-|psa-|aufbewahrung-inventar)/, "Material"],
  [/^unterkunft-/, "Unterkunft"],
  [/^(kraftstoff-|geld-|zuordnung-|ks-)/, "Kraftstoff und Geld"],
  [/^(ln-|n3-ln-|n3-lv-|signale-v2-ln-)/, "Leistungsnachweise"],
  [/^(ma-|dok-|dokumente-|au-|n3-bg-)/, "Personal und Dokumente"],
  [/^(bestaetigung-|planungsfall-|team-anforderung-|abwesenheit-|l[123]-)/, "Planung"],
  [/^(tagesbericht-|netz-|komm-)/, "Tagesberichte und Abläufe"],
  [/^(vernetzung-|ketten-|zwilling-|signale-|glocken-|waechter-|waisen-|smart-|v2-|josan-|planspiel-|stufe4-)/, "Zwilling und Vernetzung"],
];
export const bereichVonJob = (name) => (BEREICH_NACH_NAME.find(([re]) => re.test(String(name || ""))) || [null, "System"])[1];

/** Ce qui ne tourne QUE dans un navigateur ouvert (preuve : la ligne de code). */
export const BROWSER = Object.freeze([
  { id: "kompass", quelle: "kompass", text: "Kompass-Prüfungen (Regeln, die ein offener Browser misst und meldet)", bereich: "alle Bereiche",
    beleg: "src/modules/zwillingZustand/zustand.js:158" },
  { id: "assistent", quelle: "assistent", text: "Befunde der Assistenten", bereich: "alle Bereiche", beleg: "src/modules/zwillingZustand/laden.js:50" },
  { id: "vernetzung-faellig", quelle: null, text: "Fällige Vernetzungs-Aufträge ausführen", bereich: "Zwilling und Vernetzung",
    beleg: "src/modules/zwillingRegler/vernetzung/ZwillingAuftraege.jsx:26", hinweis: "Der Server macht sie fällig (vernetzung-tick); ausgeführt werden sie erst, wenn jemand „Mein Überblick“ öffnet." },
]);
