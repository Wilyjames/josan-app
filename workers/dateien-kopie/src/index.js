// =============================================================================
// SRV2-SCHNELL (24.12.2026) · le Worker « josan-dateien-kopie » : sans adresse, réveillé par son cron seulement (wrangler.toml).
//   env.SICHERUNG                 la liaison R2 (Union européenne) ;
//   env.SICHERUNG_OEFFENTLICH     la clé PUBLIQUE du propriétaire : le Worker ne peut pas ouvrir ses copies ;
//   env.DATEIEN_KOPIE_PASSWORT    le mot de passe du compte de copie (secret). Ce compte ne sait que LIRE le casier kv-dateien (migration 20261223664000) ;
//   env.SUPABASE_PUBLISHABLE_KEY, env.DATEIEN_KOPIE_EMAIL, env.SUPABASE_REF, env.AUFBEWAHREN_TAGE   des réglages, pas des secrets.
// Une erreur LÈVE : la nuit apparaît « échouée » dans Cloudflare.
// =============================================================================
import { nachtLaeuft } from "../../sicherung/src/uhr.js";
import { nachtDateien } from "./nacht.js";

export default {
  async scheduled(event, env) {
    if (!nachtLaeuft(new Date(event.scheduledTime))) { console.log(JSON.stringify({ DATEIEN_UHR: "nicht 02:47 Berlin — nichts zu tun" })); return; }
    const r = await nachtDateien({ ref: env.SUPABASE_REF, tage: Number(env.AUFBEWAHREN_TAGE || 0),
      konto: { oeffentlich: env.SUPABASE_PUBLISHABLE_KEY, email: env.DATEIEN_KOPIE_EMAIL, passwort: env.DATEIEN_KOPIE_PASSWORT }, fach: env.SICHERUNG, oeffentlich: JSON.parse(env.SICHERUNG_OEFFENTLICH), jetzt: new Date(event.scheduledTime) });
    console.log(JSON.stringify(r));
    if (r.alarm.length) throw new Error(`Dateien-Kopie : ${r.alarm.join(", ")}`);
  },
};
