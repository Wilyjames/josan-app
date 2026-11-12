// =============================================================================
// T18 (C) · le Worker « josan-sicherung » : SÉPARÉ de l'app, sans route HTTP (aucun `fetch`), réveillé
// seulement par son cron (wrangler.toml). Il relie le cœur pur (nacht.js) à :
//   env.DB          — Hyperdrive vers Postgres, utilisateur sicherung_robot (rôle minimal, migration T18 C) ;
//   env.SICHERUNG   — la liaison R2 native (aucun jeton S3) ;
//   env.SICHERUNG_OEFFENTLICH — la clé PUBLIQUE du propriétaire (JWK). La clé privée n'est JAMAIS ici.
// Une erreur LÈVE : la tâche planifiée apparaît « échouée » dans Cloudflare, rien n'est avalé.
// =============================================================================
import postgres from "postgres";
import { nacht } from "./nacht.js";

export default {
  async scheduled(event, env, ctx) {
    const sql = postgres(env.DB.connectionString, { max: 1, prepare: false, fetch_types: false });
    try {
      const abfrage = (text, params = []) => sql.unsafe(text, params);
      const r = await nacht({ abfrage, fach: env.SICHERUNG, oeffentlichJwk: JSON.parse(env.SICHERUNG_OEFFENTLICH), jetzt: new Date(event.scheduledTime) });
      console.log(JSON.stringify(r));
    } finally {
      ctx.waitUntil(sql.end({ timeout: 5 }));
    }
  },
};
