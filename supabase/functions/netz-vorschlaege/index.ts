// Edge Function "netz-vorschlaege" — NETZ 1c (concept Josan-Netz ; option A retenue par M3 le 28.11, conditions a–g).
// Un passage : lit la LAGE (tagesbericht_netz_lage), calcule les PROPOSITIONS avec le noyau pur src/lib/zwilling
// (importé tel quel, SANS COPIE : netzLauf.js → verdrahtungKern.js → netzBasis.js ; drahtVorschlaege.js ;
// l'instantané généré netzKern.gen.json), puis les écrit (tagesbericht_netz_vorschlaege_schreiben). Rien ne démarre
// seul : stufe ≤ 1, la GF accepte par le départ existant.
//  · bancs : src/lib/zwilling/__tests__/netz-lauf.test.js (le noyau), netz-1c-vorschlaege-pglite.test.js (la base),
//    netz-1c-deno.test.js (ce fichier et le noyau se résolvent et tournent dans Deno, sans React ni Vite).
//
// LIVRÉE PRÊTE, NI DÉPLOYÉE NI PLANIFIÉE. Déploiement et planification : gestes de M3, staging d'abord :
//
//   npx supabase functions deploy netz-vorschlaege --project-ref <ref du monde> --use-api
//   update public.tagesbericht_netz_uhr set edge_url = 'https://<ref du monde>.supabase.co/functions/v1/netz-vorschlaege' where id = 1;
//   -- secret au Vault (nom netz_vorschlaege_schluessel) = la valeur de SUPABASE_SERVICE_ROLE_KEY de la plateforme (sb_secret_…)
//   select cron.schedule('netz-vorschlaege', '*/15 * * * *', $$select public.tagesbericht_netz_ticken()$$);
//   -- allumer (absente = AUS) : read_from["tagesbericht:netz"] = "an"
//
// PORTE (modèle tagesbericht-anhang-loeschen) : seul un appel portant la clé injectée par la plateforme
// (Authorization: Bearer <SUPABASE_SERVICE_ROLE_KEY>, clé « secret » sb_secret_…) est servi ; sinon 401. Pas de CORS :
// aucun appel du navigateur. Env injectés par la plateforme : SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Aucun secret
// dans le dépôt. Journal : des nombres seulement — jamais un type d'objet, un id, un nom.
// GROUPES D2 : tagesbericht_netz_ereignisse_<groupe>() pour chaque groupe de NETZ_EREIGNIS_GRUPPEN (netzLauf.js) ;
// une fonction absente (groupe pas encore posé) ou éteinte (clé AUS) est ignorée. M10 (04.12) : + « material » quand
// material:miete_ende_server_1204 ou material:bestand_niedrig_server_1204 est AN (netzEreignisGruppen).
// PAIE : aucun lien (la LAGE ne contient aucune table de paie ; un lien de paie a stufe 0 et ne produit rien).

import { createClient } from "npm:@supabase/supabase-js@2";
import { netzLauf, ereignisseSammeln, LAUF_VERSION, NETZ_EREIGNIS_GRUPPEN, netzEreignisGruppen, NETZ_EREIGNIS_GRUPPE_MATERIAL } from "../../../src/lib/zwilling/netzLauf.js";   // M10 (04.12) : le groupe material derrière ses clés (hier : NETZ_EREIGNIS_GRUPPEN seul)
import { drahtKatalog, DRAHT_QE_SCHALTER, DRAHT_T45_SCHALTER } from "../../../src/lib/zwilling/drahtVorschlaege.js";   // M9 (02.12) : liens QE derrière netz:draht_qe_1202 (hier : DRAHT_VORSCHLAEGE) ; M10 (04.12) : S100–S102 derrière leurs clés serveur
import KERN from "../../../src/lib/zwilling/netzKern.gen.json" with { type: "json" };

/** G3 (M3 t25p) : comparaison en temps constant (toute la longueur est parcourue, quelle que soit la 1re différence). */
function gleich(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a); const y = new TextEncoder().encode(b);
  let d = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i += 1) d |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return d === 0;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  // G3 : la porte AVANT tout le reste — sans clé de plateforme, personne n'entre (jamais un 500 qui renseigne)
  if (!key || !gleich(req.headers.get("authorization") || "", `Bearer ${key}`)) return new Response("Unauthorized", { status: 401 });
  const url = Deno.env.get("SUPABASE_URL") || "";
  if (!url) return Response.json({ fehler: "env fehlt" }, { status: 500 });
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const bis = new Date().toISOString();
  try {
    const { data: lage, error: e1 } = await sb.rpc("tagesbericht_netz_lage", { p_bis: bis });
    if (e1) throw e1;
    if (lage && (lage as { aus?: boolean }).aus) return Response.json({ version: LAUF_VERSION, aus: true });
    // groupes D2 : une fonction de lecture par groupe ; absente (pas encore posée) ou éteinte = ignorée
    const antworten = [];
    for (const gruppe of NETZ_EREIGNIS_GRUPPEN) {
      const { data, error } = await sb.rpc(`tagesbericht_netz_ereignisse_${gruppe}`);
      antworten.push({ gruppe, data, error: error ? true : false });
    }
    // M9 (02.12) : la clé netz:draht_qe_1202 lue dans la carte read_from (même contrat que schalterAn : seul « an » allume) ;
    // illisible ou absente = AUS = le catalogue d'hier (hier : vorschlaege: DRAHT_VORSCHLAEGE)
    // M10 (04.12) : la MÊME lecture (une seule) porte les clés des liens S100–S102 ; une clé material AN ajoute le groupe
    // material APRÈS ceux d'hier (clés AUS : mêmes appels, même ordre, même catalogue qu'hier)
    const karte = await karteLesen(sb);
    const qeAn = karte[DRAHT_QE_SCHALTER] === "an";
    const t45 = Object.fromEntries(Object.values(DRAHT_T45_SCHALTER).map((k) => [k, karte[k] === "an"]));
    const gruppen = netzEreignisGruppen(t45[DRAHT_T45_SCHALTER.S101] === true || t45[DRAHT_T45_SCHALTER.S102] === true);
    for (const gruppe of gruppen.filter((g) => g === NETZ_EREIGNIS_GRUPPE_MATERIAL)) {
      const { data, error } = await sb.rpc(`tagesbericht_netz_ereignisse_${gruppe}`);
      antworten.push({ gruppe, data, error: error ? true : false });
    }
    const gesammelt = ereignisseSammeln(antworten, gruppen);
    const r = netzLauf({ lage: { ...lage, ereignisse: gesammelt.ereignisse }, register: KERN.register, vorschlaege: drahtKatalog(qeAn, t45) });
    const { data: geschrieben, error: e2 } = await sb.rpc("tagesbericht_netz_vorschlaege_schreiben",
      { p_zeilen: r.zeilen, p_bis: bis, p_zaehler: r.zaehler });
    if (e2) throw e2;
    console.log(JSON.stringify({ fn: "netz-vorschlaege", ...r.zaehler, ...gesammelt.zaehler, ...(geschrieben || {}) }));
    return Response.json({ version: LAUF_VERSION, ...r.zaehler, ...(geschrieben || {}) });
  } catch {
    console.log(JSON.stringify({ fn: "netz-vorschlaege", ereignis: "abbruch" }));
    return Response.json({ version: LAUF_VERSION, fehler: "Abbruch" }, { status: 500 });
  }
});

// M9 (02.12) : la carte read_from lue au moment du passage (comme ks-schaetz-waechter) ; toute erreur = AUS (hier : aucune lecture).
// M10 (04.12) : rend la carte (une seule lecture, la même requête qu'hier) ; illisible = {} = toutes les clés AUS.
async function karteLesen(sb: ReturnType<typeof createClient>): Promise<Record<string, unknown>> {
  try {
    const { data, error } = await sb.from("app_config").select("value").eq("key", "read_from").maybeSingle();
    if (error || !data) return {};
    const karte = (data as { value?: Record<string, unknown> }).value;
    return !!karte && typeof karte === "object" && !Array.isArray(karte) ? karte : {};
  } catch { return {}; }
}
