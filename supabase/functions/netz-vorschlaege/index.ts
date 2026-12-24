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
// material:miete_ende_server_1204 ou material:bestand_niedrig_server_1204 est AN (netzEreignisGruppen). AUTO-RES (14.12) : + « psa » quand zwilling:autopilot_1214 et autopilot:res_1214 sont AN (drahtResPsa1214.js).
// PAIE : aucun lien (la LAGE ne contient aucune table de paie ; un lien de paie a stufe 0 et ne produit rien).

import { createClient } from "npm:@supabase/supabase-js@2";
import { netzLauf, ereignisseSammeln, LAUF_VERSION, NETZ_EREIGNIS_GRUPPEN, t2Gruppen, antragIdsAus, antragArtAnwenden, t2FaktenAufteilen, netzEreignisGruppen, NETZ_EREIGNIS_GRUPPE_MATERIAL } from "../../../src/lib/zwilling/netzLauf.js";   // M10 (04.12) lot T2 : + t2Gruppen, antragIdsAus, antragArtAnwenden, t2FaktenAufteilen (hier : —) ; lots T4b + T5 : le groupe material derrière ses clés (hier : NETZ_EREIGNIS_GRUPPEN seul)
import { drahtKatalog, DRAHT_QE_SCHALTER, t2Schalter, DRAHT_T45_SCHALTER } from "../../../src/lib/zwilling/drahtVorschlaege.js";   // M9 (02.12) : liens QE derrière netz:draht_qe_1202 (hier : DRAHT_VORSCHLAEGE) ; M10 (04.12) lot T2 : + t2Schalter ; lots T4b + T5 : S100–S102 derrière leurs clés serveur
import { t15Schalter, t15Gruppen, drahtKatalogT15, NETZ_EREIGNIS_GRUPPE_T15 } from "../../../src/lib/zwilling/drahtT15.js";   // M10-A16b (04.12) intégration 6, lot T15 : le lien S103 sous fuhrpark:fuehrerschein_d2_1204 (hier : —)
import { t15bisSchalter, drahtKatalogT15bis } from "../../../src/lib/zwilling/drahtT15bis.js";   // M40-P8 (06.12) lot T15-bis : les liens S104–S108 sous netz:signale_server_plan_1204 (hier : —)
import { lnOffenbachSchalter, drahtKatalogLnOffenbach } from "../../../src/lib/zwilling/drahtLnOffenbach1208.js"; import { drahtKatalogNkVerw, nkVerwSchalter } from "../../../src/lib/zwilling/drahtNkVerw1214.js"; import { resPsaSchalter, resPsaGruppen, drahtKatalogResPsa, NETZ_EREIGNIS_GRUPPE_RES_PSA } from "../../../src/lib/zwilling/drahtResPsa1214.js"; /* AUTO-RES (14.12) : S112 et le groupe « psa » sous zwilling:autopilot_1214 + autopilot:res_1214 (hier : —) */   // M3-LN (08.12) : les liens R39 + S109 sous ln:offenbach_signal_1208 (hier : —)
import KERN from "../../../src/lib/zwilling/netzKern.gen.json" with { type: "json" };

// ---- f3:grenzen — AUDIT-SERVEUR S2/F3 (24.12.2026). Dieser Block steht wortgleich in jeder Funktion
//  (Bank : src/__tests__/ma2-edge-1224/edge-grenzen-1224.test.js).
//  fetchMitFrist : kein Ruf der Funktion an Base, Auth oder Ablage wartet ohne Ende (30 s, Antwort eingeschlossen).
//  Ein LESEN (GET, HEAD), das am Netz oder an 502/503/504 scheitert, wird EINMAL wiederholt ; ein Schreiben nie :
//  es kann angekommen sein. koerperLesen : ein zu grosser Koerper wird beim Lesen abgebrochen, nie ganz geladen.
const FRIST_MS = 30_000, WIEDERHOLEN_NACH_MS = 250;
async function fetchMitFrist(ziel: any, init: any = {}): Promise<Response> {
  const art = String(init?.method || ziel?.method || "GET").toUpperCase();
  const einmal = () => {
    const uhr = AbortSignal.timeout(FRIST_MS);
    return fetch(ziel, { ...init, signal: init?.signal ? AbortSignal.any([init.signal, uhr]) : uhr });
  };
  if (art !== "GET" && art !== "HEAD") return einmal();
  let r: Response | null = null;
  try { r = await einmal(); } catch (e) { if (init?.signal?.aborted) throw e; }
  if (r && ![502, 503, 504].includes(r.status)) return r;
  try { await r?.body?.cancel(); } catch { /* leer */ }
  await new Promise((weiter) => setTimeout(weiter, WIEDERHOLEN_NACH_MS));
  return einmal();
}
async function koerperLesen(req: Request, max: number): Promise<{ zuGross: boolean; wert: any }> {
  if (Number(req.headers.get("content-length") || 0) > max) return { zuGross: true, wert: undefined };
  try {
    const leser = req.body?.getReader();
    const teile: Uint8Array[] = [];
    let n = 0;
    while (leser) {
      const { done, value } = await leser.read();
      if (done) break;
      n += value.byteLength;
      if (n > max) { leser.cancel().catch(() => {}); return { zuGross: true, wert: undefined }; }
      teile.push(value);
    }
    return { zuGross: false, wert: JSON.parse(await new Blob(teile as BlobPart[]).text()) };
  } catch { return { zuGross: false, wert: undefined }; }
}
// ---- /f3:grenzen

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
  const sb = createClient(url, key, { auth: { persistSession: false }, global: { fetch: fetchMitFrist } });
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
    // M10 (04.12) lot T2 : la MÊME lecture de la carte donne aussi les quatre clés du lot (hier : qeSchalterLesen, qe seul)
    // M10 (04.12) lots T4b + T5 : la MÊME lecture (une seule) porte les clés des liens S100–S102 ; une clé material AN ajoute le
    // groupe material APRÈS ceux d'hier (clés AUS : mêmes appels, même ordre, même catalogue qu'hier)
    // M10-A1 (04.12) intégration 4 : les deux lots composés — UNE lecture de la carte, d'abord le groupe material (T4b + T5,
    // dans `antworten`, avant ereignisseSammeln), puis la sorte des demandes et les groupes du lot T2 (dans lageT2).
    const karte = await karteLesen(sb);
    const qeAn = karte[DRAHT_QE_SCHALTER] === "an";
    const t2 = t2Schalter(karte);
    const t45 = Object.fromEntries(Object.values(DRAHT_T45_SCHALTER).map((k) => [k, karte[k] === "an"]));
    const lnOffenbach = lnOffenbachSchalter(karte); const resPsa = resPsaSchalter(karte);   /* AUTO-RES (14.12) : la MÊME carte porte les deux clés du groupe « psa » (hier : —) */   // M3-LN (08.12) : la MÊME carte (une seule lecture) porte la clé de R39 + S109 ; aucun groupe à ajouter (le fait est une Glocke, déjà dans la lage)
    const t15bis = t15bisSchalter(karte);   // M40-P8 (06.12) lot T15-bis : la MÊME carte (une seule lecture) porte la clé de S104–S108 ; aucun groupe à ajouter (« plan » est déjà lu)
    const t15 = t15Schalter(karte);   // M10-A16b (04.12) intégration 6, lot T15 : la MÊME carte (une seule lecture) porte la clé de S103 (hier : —)
    const gruppen = resPsaGruppen(t15Gruppen(netzEreignisGruppen(t45[DRAHT_T45_SCHALTER.S101] === true || t45[DRAHT_T45_SCHALTER.S102] === true), t15), resPsa);   // M10-A16b lot T15 : + « fuehrerschein » APRÈS ceux d'hier, clé AN seulement ; AUS : le même objet (hier : netzEreignisGruppen(…))
    for (const gruppe of gruppen.filter((g) => g === NETZ_EREIGNIS_GRUPPE_MATERIAL || g === NETZ_EREIGNIS_GRUPPE_T15 || g === NETZ_EREIGNIS_GRUPPE_RES_PSA)) {   // M10-A16b lot T15 : + le groupe fuehrerschein (hier : material seul)
      const { data, error } = await sb.rpc(`tagesbericht_netz_ereignisse_${gruppe}`);
      antworten.push({ gruppe, data, error: error ? true : false });
    }
    const gesammelt = ereignisseSammeln(antworten, gruppen);
    const lageT2: Record<string, unknown> = { ...lage, ereignisse: gesammelt.ereignisse };
    // M10 (04.12) lot T2 — netz:antrag_art_1204 : la SORTE des demandes citées par les Glocken antrag_neu (jamais le contenu) ;
    // non lue (erreur) = les Glocken d'hier (aucune sorte devinée) (hier : —)
    if (t2.antragArt) {
      const ids = antragIdsAus((lage as { glocken?: unknown[] }).glocken);
      let arten: unknown = {};
      if (ids.length) { const { data, error } = await sb.rpc("tagesbericht_netz_antrag_arten", { p_ids: ids }); arten = error ? null : data; }
      lageT2.glocken = antragArtAnwenden((lage as { glocken?: unknown[] }).glocken, arten);
    }
    // M10 (04.12) lot T2 — netz:kette_start_d2_1204, netz:regel_server_1204 : les groupes du lot, lus seulement sous leur clé (hier : —)
    const gruppenT2 = t2Gruppen(t2);
    if (gruppenT2.length) {
      const antwortenT2 = [];
      for (const gruppe of gruppenT2) {
        const { data, error } = await sb.rpc(`tagesbericht_netz_ereignisse_${gruppe}`);
        antwortenT2.push({ gruppe, data, error: error ? true : false });
      }
      Object.assign(lageT2, t2FaktenAufteilen(ereignisseSammeln(antwortenT2, gruppenT2).ereignisse, t2));
    }
    const r = netzLauf({ lage: lageT2, register: KERN.register, vorschlaege: drahtKatalogResPsa(drahtKatalogNkVerw(drahtKatalogLnOffenbach(drahtKatalogT15bis(drahtKatalogT15(drahtKatalog(qeAn, t2, t45), t15), t15bis), lnOffenbach), nkVerwSchalter(karte)), resPsa), t2 });   // M3-LN (08.12) : + R39, S109 à la fin, clé AN seulement ; AUS : le même catalogue (hier : drahtKatalogT15bis(…))   // M40-P8 (06.12) lot T15-bis : + S104–S108 à la fin, clé AN seulement ; AUS : le même catalogue (hier : drahtKatalogT15(…))   // M10-A16b (04.12) lot T15 : + S103 à la fin, clé AN seulement ; AUS : le même catalogue (hier : drahtKatalog(qeAn, t2, t45))   // M10 (04.12) lot T2 (hier : lage { ...lage, ereignisse }, drahtKatalog(qeAn)) ; lots T4b + T5 : + t45 ; M10-A1 : les deux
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
// M10 (04.12) lots T2 et T4b + T5 : rend la CARTE (une seule lecture, la même requête qu'hier) ; toute erreur = {} = toutes les clés AUS (hier : qeSchalterLesen → booléen QE).
async function karteLesen(sb: ReturnType<typeof createClient>): Promise<Record<string, unknown>> {
  try {
    const { data, error } = await sb.from("app_config").select("value").eq("key", "read_from").maybeSingle();
    if (error || !data) return {};
    const karte = (data as { value?: Record<string, unknown> }).value;
    return !!karte && typeof karte === "object" && !Array.isArray(karte) ? karte : {};
  } catch { return {}; }
}
