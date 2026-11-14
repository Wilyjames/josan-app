// =============================================================================
// T18 (C) · L'HEURE DE BERLIN, ÉTÉ COMME HIVER (M1.a2-gestes, 13.11). Le propriétaire a dit « 02:17 Berlin » ; Cloudflare
// ne connaît que l'UTC. Le Worker est donc réveillé DEUX fois (00:17 et 01:17 UTC, wrangler.toml) et un seul réveil
// travaille, exactement une fois par nuit de Berlin :
//   · l'heure de Berlin vaut 2 et ne valait pas 2 une heure plus tôt (hiver : 01:17Z ; été : 00:17Z ; le dernier
//     dimanche d'octobre, 02:17 existe deux fois : seul le premier passage travaille) ;
//   · OU elle vaut 3 alors qu'elle valait 1 une heure plus tôt : le dernier dimanche de mars, 02:17 n'existe pas, la
//     nuit se fait à 03:17 (sinon elle serait perdue).
// La copie reste idempotente (photo du jour et objet R2 déjà là → « schon_da ») : la garde évite le travail double,
// elle ne protège pas la donnée, qui l'est déjà.
// =============================================================================
const STUNDE = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hour: "2-digit", hourCycle: "h23" });
export const berlinStunde = (jetzt) => Number(STUNDE.format(jetzt));
export function nachtLaeuft(jetzt) {
  const t = jetzt instanceof Date ? jetzt : new Date(jetzt);
  const h = berlinStunde(t), vorher = berlinStunde(new Date(t.getTime() - 3600 * 1000));
  return (h === 2 && vorher !== 2) || (h === 3 && vorher === 1);
}
