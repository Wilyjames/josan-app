// =============================================================================
// T18 (C) · le Worker « josan-sicherung » : SÉPARÉ de l'app, sans route HTTP (aucun `fetch`), réveillé
// seulement par son cron (wrangler.toml). Il relie le cœur pur v3 PAR TABLE (tabellen.js ; nacht.js, le paquet
// entier borné à 24 Mo, ne suffit plus en prod : 193 Mo, mesure M2 14:44Z) à :
//   env.DB          — Hyperdrive vers Postgres, utilisateur sicherung_robot (rôle minimal, migration T18 C) ;
//   env.SICHERUNG   — la liaison R2 native (aucun jeton S3) ;
//   env.SICHERUNG_OEFFENTLICH — la clé PUBLIQUE du propriétaire (JWK). La clé privée n'est JAMAIS ici.
// Une erreur LÈVE : la tâche planifiée apparaît « échouée » dans Cloudflare, rien n'est avalé.
// =============================================================================
import postgres from "postgres";
import { nachtTabellen } from "./tabellen.js";
import { nachtLaeuft } from "./uhr.js";

export default {
  async scheduled(event, env, ctx) {
    // deux réveils par nuit (00:17 et 01:17 UTC) : un seul travaille, à 02:17 Berlin été comme hiver (uhr.js)
    if (!nachtLaeuft(new Date(event.scheduledTime))) { console.log(JSON.stringify({ T18_UHR: "nicht 02:17 Berlin — nichts zu tun", geplant: new Date(event.scheduledTime).toISOString() })); return; }
    const sql = postgres(env.DB.connectionString, { max: 1, prepare: false, fetch_types: false });
    try {
      const abfrage = (text, params = []) => sql.unsafe(text, params);
      // le plan et toutes les tranches dans UN instantané (une copie cohérente, comme un seul SELECT)
      const transaktion = (fn) => sql.begin("isolation level repeatable read read only", (tx) => fn((text, params = []) => tx.unsafe(text, params)));
      const r = await nachtTabellen({ abfrage, transaktion, fach: env.SICHERUNG, oeffentlichJwk: JSON.parse(env.SICHERUNG_OEFFENTLICH), jetzt: new Date(event.scheduledTime) });
      console.log(JSON.stringify(r));
      if (r.warnungen && r.warnungen.length) console.warn(JSON.stringify({ T18_ALARM: "Zeile > 10 Mo (Grenze 16 Mo)", warnungen: r.warnungen }));
      if (r.warnungen && r.warnungen.some((w) => w.art === "T18_PLAN_LANG")) console.warn(JSON.stringify({ T18_PLAN_LANG: r.planMs }));
      for (const w of (r.warnungen || []).filter((x) => x.art === "T18_TABELLE_GROSS" || x.art === "T18_TX_LANG")) console.warn(JSON.stringify({ [w.art]: w }));
    } finally {
      ctx.waitUntil(sql.end({ timeout: 5 }));
    }
  },
};
