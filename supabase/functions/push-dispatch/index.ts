// Edge Function "push-dispatch" — fan-out Web Push VAPID (PLAN-V2 §5, phase P2).
//
// Rôle : lit les `notifications` pas encore poussées (push_gesendet_am null),
// charge les `push_subscriptions` des destinataires, envoie le payload via
// Web Push (clés VAPID en variables d'environnement — JAMAIS en dur), purge
// les endpoints morts (404/410) et marque push_gesendet_am.
//
// Déclenchement : pg_cron + pg_net (voir README.md à côté) ou appel manuel.
// Auth : header "x-push-secret" comparé à PUSH_DISPATCH_SECRET (la fonction
// est déployée avec --no-verify-jwt : les clés API "sb_secret_…" du projet ne
// sont pas des JWT, la vérification JWT intégrée ne s'applique donc pas).
//
// Payload (ALIGNÉ sur public/sw.js et src/modules/notifications/push.js) :
//   { titel, text, url, id, prioritaet, tag }
//
// Env requis (supabase secrets set …) :
//   VAPID_PUBLIC_KEY   — clé publique VAPID (base64url, la même que VITE_VAPID_PUBLIC_KEY)
//   VAPID_PRIVATE_KEY  — clé privée VAPID
//   VAPID_SUBJECT      — "mailto:…" (contact opérateur, exigé par la spec)
//   PUSH_DISPATCH_SECRET — secret partagé avec le job pg_cron
//   SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY — injectés automatiquement.

import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const BATCH = 200;          // notifications traitées par run (run = 1 min → largement assez)
const TTL_S = 6 * 3600;     // durée de vie du push chez le push-service

const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });

type NotifRow = {
  id: string;
  empfaenger_id: string;
  typ: string;
  prioritaet: string; // n°344 : l'app en écrit sept, l'enum n'en garde que trois
  titel: string;
  text: string | null;
};

type SubRow = {
  id: string;
  profile_id: string;
  endpoint: string;
  keys: { p256dh: string; auth: string };
};

// Deep-link : le front route sur "?notif=<id>" (ouvre la cloche / l'élément visé).
// Miroir de bauePushPayload() dans src/modules/notifications/push.js.
export function bauePushPayload(n: NotifRow) {
  return {
    titel: n.titel || "Josan Cockpit",
    text: n.text || "",
    url: "/?notif=" + n.id,
    id: n.id,
    prioritaet: n.prioritaet,
    tag: "josan-" + n.id,
  };
}

// n°344 (Wortlaut 173) : `hoch` est entendu comme `wichtig` — côté client ET
// côté serveur. Miroir EXACT de prioNorm() dans src/modules/notifications/
// logic.js : le téléphone et l'écran doivent classer le même avis pareil.
export function prioNorm(prioritaet: string): string {
  return prioritaet === "hoch" ? "wichtig" : prioritaet;
}

export function pushUrgency(prioritaet: string): "high" | "normal" | "low" {
  const p = prioNorm(prioritaet);
  if (p === "kritisch") return "high";
  if (p === "wichtig") return "normal";
  return "low";
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "POST attendu" }, 405);

  const secret = Deno.env.get("PUSH_DISPATCH_SECRET");
  if (!secret || req.headers.get("x-push-secret") !== secret) {
    return json({ error: "Nicht autorisiert" }, 401);
  }

  const pub = Deno.env.get("VAPID_PUBLIC_KEY");
  const priv = Deno.env.get("VAPID_PRIVATE_KEY");
  const subject = Deno.env.get("VAPID_SUBJECT") || "mailto:info@josan-bahnbetrieb.de";
  if (!pub || !priv) return json({ error: "VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY fehlen" }, 500);
  webpush.setVapidDetails(subject, pub, priv);

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } },
  );

  try {
    // 1) Notifications à pousser (les plus anciennes d'abord).
    const { data: notifs, error: nErr } = await admin
      .from("notifications")
      .select("id, empfaenger_id, typ, prioritaet, titel, text")
      .is("push_gesendet_am", null)
      .order("created_at", { ascending: true })
      .limit(BATCH);
    if (nErr) return json({ error: "notifications: " + nErr.message }, 500);
    if (!notifs || notifs.length === 0) return json({ ok: true, gesendet: 0, notifications: 0 });

    // 2) Subscriptions des destinataires concernés, groupées par profil.
    const empfaenger = [...new Set(notifs.map((n) => n.empfaenger_id))];
    const { data: subs, error: sErr } = await admin
      .from("push_subscriptions")
      .select("id, profile_id, endpoint, keys")
      .in("profile_id", empfaenger);
    if (sErr) return json({ error: "push_subscriptions: " + sErr.message }, 500);

    const proProfil = new Map<string, SubRow[]>();
    for (const s of (subs || []) as SubRow[]) {
      const arr = proProfil.get(s.profile_id) || [];
      arr.push(s);
      proProfil.set(s.profile_id, arr);
    }

    // 3) Envoi. Endpoints 404/410 (désabonné/expiré) → purge.
    let gesendet = 0;
    let fehler = 0;
    const tote = new Set<string>();
    for (const n of notifs as NotifRow[]) {
      const payload = JSON.stringify(bauePushPayload(n));
      for (const sub of proProfil.get(n.empfaenger_id) || []) {
        if (tote.has(sub.endpoint)) continue;
        try {
          await webpush.sendNotification(
            { endpoint: sub.endpoint, keys: sub.keys },
            payload,
            { TTL: TTL_S, urgency: pushUrgency(n.prioritaet) },
          );
          gesendet++;
        } catch (err) {
          const code = (err as { statusCode?: number }).statusCode;
          if (code === 404 || code === 410) tote.add(sub.endpoint);
          else {
            fehler++;
            console.error("push-dispatch:", n.id, "→", sub.endpoint.slice(0, 48), code, String(err));
          }
        }
      }
    }

    // 4) Marquer TOUTES les notifications du batch (aussi celles sans
    //    subscription — sinon elles seraient re-scannées à chaque run).
    const jetzt = new Date().toISOString();
    const { error: mErr } = await admin
      .from("notifications")
      .update({ push_gesendet_am: jetzt })
      .in("id", notifs.map((n) => n.id));
    if (mErr) return json({ error: "markieren: " + mErr.message }, 500);

    // 5) Purge des endpoints morts.
    if (tote.size > 0) {
      await admin.from("push_subscriptions").delete().in("endpoint", [...tote]);
    }

    return json({ ok: true, notifications: notifs.length, gesendet, fehler, geloescht: tote.size });
  } catch (e) {
    console.error("push-dispatch error:", e);
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
