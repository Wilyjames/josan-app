// Relire le corps d'une fonction de bord TEL QUE LE SERVEUR LE PORTE.
// Un numéro de version qui monte ne prouve pas que le bon code est parti.
import { refs, token } from "../../../.codex_staging_sync/_verif/sql.mjs";
const [, , env, slug, motif] = process.argv;
const r = await fetch(`https://api.supabase.com/v1/projects/${refs[env]}/functions/${slug}/body`,
  { headers: { Authorization: `Bearer ${token}` } });
const t = await r.text();
if (!r.ok) { console.log(`ECHEC ${r.status} : ${t.slice(0, 200)}`); process.exit(1); }
console.log(`corps lu : ${t.length} octets`);
if (motif) {
  const re = new RegExp(motif);
  const ligne = t.split("\n").find((l) => re.test(l));
  console.log(ligne ? `TROUVE : ${ligne.trim().slice(0, 120)}` : `ABSENT : « ${motif} » ne se lit pas dans le corps servi`);
}
