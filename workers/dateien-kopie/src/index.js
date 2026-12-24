// =============================================================================
// SRV2-SCHNELL (24.12.2026) · le Worker « josan-dateien-kopie » : sans adresse, réveillé par son cron seulement (wrangler.toml).
//   env.SICHERUNG                 la liaison R2 (Union européenne) ;
//   env.SICHERUNG_OEFFENTLICH     la clé PUBLIQUE du propriétaire : le Worker ne peut pas ouvrir ses copies ;
//   env.SUPABASE_SERVICE_ROLE_KEY la clé du projet, pour LIRE les fichiers (secret du Worker). Elle ouvre plus que la lecture : ce code ne fait que lire.
// Une erreur LÈVE : la nuit apparaît « échouée » dans Cloudflare.
// =============================================================================
import { nachtLaeuft } from "../../sicherung/src/uhr.js";
import { nachtDateien } from "./nacht.js";

export default {
  async scheduled(event, env) {
    if (!nachtLaeuft(new Date(event.scheduledTime))) { console.log(JSON.stringify({ DATEIEN_UHR: "nicht 02:47 Berlin — nichts zu tun" })); return; }
    const r = await nachtDateien({ ref: env.SUPABASE_REF, schluessel: env.SUPABASE_SERVICE_ROLE_KEY, fach: env.SICHERUNG, oeffentlich: JSON.parse(env.SICHERUNG_OEFFENTLICH), jetzt: new Date(event.scheduledTime) });
    console.log(JSON.stringify(r));
    if (r.alarm.length) throw new Error(`Dateien-Kopie : ${r.alarm.join(", ")}`);
  },
};
