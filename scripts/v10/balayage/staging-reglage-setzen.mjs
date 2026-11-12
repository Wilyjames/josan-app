// ============================================================
//  V10 · UN RÉGLAGE DE FONCTION, SUR LE STAGING SEUL.
//  (Wortlaut 310 et 334, décision Q-310, 01.10.2026.)
//
//  Certains comportements ne doivent exister QUE sur le staging : le premier
//  est l'invitation de test sans courriel (`JOSAN_EINLADUNG_OHNE_MAIL=1`,
//  lue par supabase/functions/admin-accounts). Cet outil pose un tel réglage
//  comme secret de fonction du projet STAGING, et de lui seul.
//
//  LA SERRURE : la référence du projet de production est lue dans `.env` et
//  REFUSÉE. Il n'existe aucun drapeau pour la viser : la production reste la
//  main de le propriétaire, et un réglage « staging seul » posé en production
//  détruirait exactement la garde qu'il sert.
//
//  LISTE FERMÉE : seuls les noms ci-dessous se posent. Un outil qui écrirait
//  n'importe quel secret serait une porte de trop.
//
//  Usage :
//    node scripts/v10/balayage/staging-reglage-setzen.mjs                 (lit, n'écrit rien)
//    node scripts/v10/balayage/staging-reglage-setzen.mjs JOSAN_EINLADUNG_OHNE_MAIL 1 --anwenden
// ============================================================
import { refs, jeton } from "./sql-mondes.mjs";

const ERLAUBT = Object.freeze({
  JOSAN_EINLADUNG_OHNE_MAIL: ["0", "1"],
});
const API = "https://api.supabase.com/v1/projects";
const args = process.argv.slice(2);
const ANWENDEN = args.includes("--anwenden");
const [name, wert] = args.filter((a) => !a.startsWith("--"));

const ref = refs.staging;
if (!ref || ref === refs.production) { console.error("ROUGE : la référence du staging manque ou vaut celle de la production."); process.exit(2); }
const kopf = { Authorization: `Bearer ${jeton()}`, "Content-Type": "application/json" };

const lesen = async () => {
  const r = await fetch(`${API}/${ref}/secrets`, { headers: kopf, signal: AbortSignal.timeout(60_000) });
  if (!r.ok) throw new Error(`lecture des réglages : HTTP ${r.status}`);
  return (await r.json()).map((s) => s.name);
};

const da = await lesen();
console.log(`staging ${ref.slice(0, 4)}… · ${da.length} réglage(s) de fonction`);
for (const n of Object.keys(ERLAUBT)) console.log(`   ${da.includes(n) ? "posé  " : "absent"} ${n}`);
if (!name) process.exit(0);

if (!ERLAUBT[name]) { console.error(`ROUGE : « ${name} » n'est pas dans la liste fermée (${Object.keys(ERLAUBT).join(", ")}).`); process.exit(3); }
if (!ERLAUBT[name].includes(String(wert))) { console.error(`ROUGE : valeur refusée pour ${name} ; attendu ${ERLAUBT[name].join(" ou ")}.`); process.exit(3); }
if (!ANWENDEN) { console.log(`plan : poser ${name}=${wert} sur le staging. Rien n'est écrit sans --anwenden.`); process.exit(0); }

const r = await fetch(`${API}/${ref}/secrets`, { method: "POST", headers: kopf,
  body: JSON.stringify([{ name, value: String(wert) }]), signal: AbortSignal.timeout(60_000) });
if (!r.ok) { console.error(`ROUGE : écriture refusée, HTTP ${r.status} ${(await r.text()).slice(0, 200)}`); process.exit(4); }
const nachher = await lesen();
console.log(nachher.includes(name) ? `FAIT : ${name} est posé sur le staging (relu).` : `ROUGE : ${name} n'apparaît pas à la relecture.`);
process.exit(nachher.includes(name) ? 0 : 5);
