// Edge Function "notify" — miroir TABLES de la cloche (bascule 24.07).
// L'app émet ses notifications côté client (kv.sende → state:notifv2) ; en
// mode équipe elle appelle AUSSI cette fonction, qui route `an:` vers les
// profils et écrit la table `notifications` via notification_upsert
// (security definer — aucune policy INSERT client, durcissement P2 intact).
//
// Routage — réplique de passtZuWho (src/modules/notifications/logic.js) :
//   "ma:<idKV>"      → profils actifs dont mitarbeiter_id = idKV
//   "ma:*"           → tous les profils Mitarbeiter actifs
//   "dispo"          → tous les profils Disposition actifs (tronc commun ;
//                      le repli de clic reste côté client — sicheresZiel)
//   "dispo:<drole>"  → profils Disposition actifs dont drole/droles ∋ <drole>
//   "konto:<id>"     → LE seul profil actif dont profiles.id = <id> (Q21,
//                      03.09.2026 — l'adresse d'UN compte nommé)
//
// Confiance : tout profil AUTHENTIFIÉ et AKTIV peut émettre (parité exacte
// avec la cloche KV actuelle — outil interne). Longueurs bornées.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const clean = (s: unknown) => String(s ?? "").trim();
const PRIOS = ["info", "wichtig", "kritisch"];
// n°344 (Wortlaut 173), BALAYAGE DE FAMILLE — la porte de la table était le
// site le plus grave : l'enum `notification_prioritaet` ne connaît que trois
// mots, donc un `hoch` émis par l'app tombait ici sur le repli `"info"` et
// l'avis perdait son devoir AVANT même d'atteindre push-dispatch. On traduit
// au SEUIL (`hoch` → `wichtig`), jamais chez l'émetteur : les producteurs
// continuent d'écrire `hoch` (Wortlaut 173, « INCHANGÉ »).
const prioNorm = (p: string) => (p === "hoch" ? "wichtig" : p);

// 03.09.2026 (Q21) — LA CINQUIÈME FORME D'ADRESSE, CÔTÉ SERVEUR.
// Le client la connaît depuis ce matin (src/modules/notifications/logic.js :
// KONTO_PRAEFIX / istKontoZiel / kontoAdresse, et `passtZuWho` la lit AVANT
// les deux régimes de service). Cette porte-ci, elle, la renvoyait en
// `400 an: unbekanntes Format` — repository.js l.912 nommait la limite :
// « un avis konto:<id> n'est PAS encore miroité dans la table ». Tant que
// `v2:read_from` lit le KV personne ne perd rien ; le jour de la bascule,
// c'est ici que l'avis se serait perdu. Miroir EXACT de `ma:<id>` — une
// colonne d'égalité, rien d'autre : là `mitarbeiter_id`, ici `id`, la clé
// primaire de `profiles` (= auth.users.id), celle que `saveRollen` manipule.
const KONTO_PRAEFIX = "konto:";
// `profiles.id` est de type `uuid` (baseline l.110) : une valeur qui n'en a
// pas la forme ne rend pas une liste vide, elle fait ÉCHOUER la requête
// (Postgres 22P02) et l'appelant lirait un 500 « le serveur est cassé » là
// où la faute est dans l'adresse. On la nomme donc en 400, avec son propre
// mot pour que le triage des logs ne la confonde pas avec un format inconnu.
// (À retirer le jour où `profiles.id` cesserait d'être un uuid.)
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST attendu" }, 405);
  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

    // ---- Auth : n'importe quel profil actif (parité cloche KV) ----
    const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    if (!jwt) return json({ error: "Nicht angemeldet" }, 401);
    const { data: u, error: uErr } = await admin.auth.getUser(jwt);
    if (uErr || !u?.user) return json({ error: "Nicht angemeldet" }, 401);
    const { data: absender } = await admin.from("profiles")
      .select("id,aktiv").eq("id", u.user.id).maybeSingle();
    if (!absender || absender.aktiv === false) return json({ error: "Keine Berechtigung" }, 403);

    const b = await req.json().catch(() => null);
    const an = clean(b?.an);
    const titel = clean(b?.titel).slice(0, 200);
    if (!an || !titel) return json({ error: "an/titel fehlen" }, 400);

    // ---- Routage an: → profils destinataires ----
    let q = admin.from("profiles").select("id").eq("aktiv", true);
    // 03.09.2026 (Q21) — l'adresse personnelle passe EN PREMIER, comme dans
    // `passtZuWho` : elle ne se lit ni comme un profil Dispo ni comme un
    // Mitarbeiter, et le rôle du compte visé n'entre pas en compte (le seul
    // filtre commun, `aktiv`, reste — un compte désactivé ne peut plus ouvrir
    // la cloche, lui écrire ne préviendrait personne).
    if (an.startsWith(KONTO_PRAEFIX)) {
      const kontoId = an.slice(KONTO_PRAEFIX.length);
      // `konto:` NU = faute d'émetteur, pas une diffusion : sans ce garde-fou
      // un préfixe vide serait une adresse valide (côté client `istKontoZiel`
      // le refuse déjà — même refus des deux côtés).
      if (!kontoId) return json({ error: "an: unbekanntes Format" }, 400);
      if (!UUID_RE.test(kontoId)) return json({ error: "an: unbekannte Konto-Id" }, 400);
      q = q.eq("id", kontoId);
    } else if (an.startsWith("ma:")) {
      const ziel = an.slice(3);
      q = ziel === "*" ? q.eq("role", "mitarbeiter") : q.eq("mitarbeiter_id", ziel);
    } else if (an === "dispo") {
      q = q.eq("role", "disposition");
    } else if (an.startsWith("dispo:")) {
      const drole = an.slice(6);
      q = q.eq("role", "disposition").or(`drole.eq.${drole},droles.cs.{${drole}}`);
    } else {
      return json({ error: "an: unbekanntes Format" }, 400);
    }
    const { data: empfaenger, error: eErr } = await q;
    if (eErr) return json({ error: "profiles: " + eErr.message }, 500);

    let n = 0;
    for (const p of empfaenger || []) {
      const { error } = await admin.rpc("notification_upsert", {
        p_empfaenger: p.id,
        p_typ: clean(b?.typ).slice(0, 60) || "nachricht",
        p_prioritaet: PRIOS.includes(prioNorm(clean(b?.prioritaet)))
          ? prioNorm(clean(b?.prioritaet)) : "info",
        p_titel: titel,
        p_text: clean(b?.text).slice(0, 600) || null,
        p_ziel: b?.ziel && typeof b.ziel === "object" ? b.ziel : null,
        p_quelle_id: clean(b?.id).slice(0, 120) || null,
      });
      if (!error) n++;
    }
    return json({ ok: true, empfaenger: n });
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
