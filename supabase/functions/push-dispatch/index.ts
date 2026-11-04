// Edge Function "push-dispatch" — fan-out Web Push VAPID (PLAN-V2 §5, phase P2).
//
// 24.09.2026, decision de Wilfrid (« Construire la chaine ») — L HORLOGE.
// L appel vient de pg_cron, par la fonction SQL public.push_uhr_ticken
// (migrations 20260925090000 et 20260925090100) : une minute au plus apres
// qu un avis attend un appareil connu, ou toutes les quinze minutes pour une
// sonde. Cette fonction :
//   ① fait verifier la signature recue par la BASE (rpc push_dispatch_tor) :
//      elle ne connait aucun secret partage. Le secret est ne dans Vault et
//      n en sort pas ; l horloge envoie un horodatage et son HMAC-SHA256,
//      valables deux minutes. (L ancien PUSH_DISPATCH_SECRET n est plus lu.)
//      LOT S2 (03.11.2026) : UNE SIGNATURE NE SERT QU UNE FOIS. La base la
//      consomme (public.push_dispatch_verbraucht, migration
//      20261103180390) : un appel rejoue dans les deux minutes rend 401.
//      Rien ne change ici — la porte reste push_dispatch_tor.
//   ② PREND ce qui est du (rpc push_faellige_beanspruchen : SKIP LOCKED et
//      reservation de trois minutes) : deux tours ne prennent jamais la meme
//      ligne ;
//   ③ envoie a chaque appareil du destinataire (ou aux seuls appareils
//      manques au tour precedent, ou au seul appareil d une sonde) ;
//   ④ REND COMPTE avis par avis, juste apres ses envois (rpc
//      push_ergebnis_melden) : servi, a reprendre pour tels appareils, clos ;
//   ⑤ purge les adresses mortes (404 / 410) et donne son pouls a la base
//      (rpc push_uhr_melden), dont la carte « Benachrichtigungen » depend.
//
// Idempotence. Un meme avis porte le meme `tag` (l appareil REMPLACE
// l affichage) et le meme `topic` (le service push remplace un message pas
// encore livre) : si un tour meurt entre l envoi et le compte rendu, la
// reprise ne fait pas sonner deux fois.
//
// Deploiement : verify_jwt=false (l horloge ne presente pas de JWT).
//   node scripts/v10/balayage/rz-fonction-deployer.mjs <monde> push-dispatch --no-verify-jwt
//
// Payload (ALIGNE sur public/sw.js et src/modules/notifications/push.js) :
//   { titel, text, url, id, prioritaet, tag }
//
// Env requis (secrets de la fonction, poses par push-schluessel-setzen.mjs) :
//   VAPID_PUBLIC_KEY   — cle publique VAPID (base64url, la meme que VITE_VAPID_PUBLIC_KEY)
//   VAPID_PRIVATE_KEY  — cle privee VAPID
//   VAPID_SUBJECT      — "mailto:…" (contact operateur, exige par la spec)
//   SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY — injectes automatiquement.

import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const BATCH = 100;           // avis pris par tour (un tour par minute au plus)
const TTL_S = 6 * 3600;      // duree de vie chez le service push (= seuil d age de la prise)
const PARALLEL = 6;          // envois simultanes pour UN avis (ses appareils)

const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });

type Faellig = {
  id: string;
  empfaenger_id: string;
  typ: string;
  prioritaet: string; // n°344 : l'app en ecrit sept, l'enum n'en garde que trois
  titel: string;
  inhalt: string | null;
  quelle_id: string | null;
  stand: string;
  rest: string[] | null;
  nur_abo: string | null;
};

type SubRow = {
  id: string;
  profile_id: string;
  endpoint: string;
  keys: { p256dh: string; auth: string };
};

// Deep-link : le front route sur "?notif=<id>" (ouvre la cloche / l'element vise).
// Miroir de bauePushPayload() dans src/modules/notifications/push.js.
export function bauePushPayload(n: { id: string; titel?: string; text?: string | null; prioritaet?: string }) {
  return {
    titel: n.titel || "Josan Cockpit",
    text: n.text || "",
    url: "/?notif=" + n.id,
    id: n.id,
    prioritaet: n.prioritaet || "info",
    tag: "josan-" + n.id,
  };
}

// n°344 (Wortlaut 173) : `hoch` est entendu comme `wichtig` — cote client ET
// cote serveur. Miroir EXACT de prioNorm() dans src/modules/notifications/
// logic.js : le telephone et l'ecran doivent classer le meme avis pareil.
export function prioNorm(prioritaet: string): string {
  return prioritaet === "hoch" ? "wichtig" : prioritaet;
}

export function pushUrgency(prioritaet: string): "high" | "normal" | "low" {
  const p = prioNorm(prioritaet);
  if (p === "kritisch") return "high";
  if (p === "wichtig") return "normal";
  return "low";
}

// Les services push connus : miroir de public.push_endpoint_erlaubt (SQL). Une
// adresse hors liste n est jamais appelee (la fonction ne sert pas de relais).
const ENDPOINT_RE = /^https:\/\/(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)\/[A-Za-z0-9_:/.=%+?&~-]+$/;
export function endpointErlaubt(endpoint: string): boolean {
  return typeof endpoint === "string" && endpoint.length >= 40 && endpoint.length <= 1024 && ENDPOINT_RE.test(endpoint);
}

// Le `topic` Web Push (RFC 8030 §5.4) : 32 signes base64url au plus. Le
// service push REMPLACE un message du meme topic qui n a pas encore ete livre.
export function pushTopic(id: string): string {
  return String(id || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32);
}

// Ce que dit un code de retour du service push :
//   ok        → servi ;
//   tot       → 404 / 410 : l abonnement n existe plus, on le purge ;
//   abgelehnt → 400 / 403 / 413 : refus definitif pour CET envoi (403 = cle
//               VAPID qui n est pas celle de l abonnement). On ne purge pas
//               (une mauvaise cle cote serveur viderait tous les abonnements) :
//               on MARQUE l abonnement (abgelehnt_am), l appareil se reabonne a
//               son prochain chargement et sa carte ne dit plus « aktiv » ;
//   spaeter   → 429, 5xx, reseau : on reprendra cet appareil-la.
export function antwortKlasse(status: number | undefined): "ok" | "tot" | "abgelehnt" | "spaeter" {
  if (typeof status === "number" && status >= 200 && status < 300) return "ok";
  if (status === 404 || status === 410) return "tot";
  if (status === 400 || status === 403 || status === 413) return "abgelehnt";
  return "spaeter";
}

const ZEIT_RE = /^[0-9]{10}$/;
const SIG_RE = /^[0-9a-f]{64}$/;

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "POST erwartet" }, 405);   // AUD-BACK-G6-027 (04.11.2026) : deutsch

  const zeit = req.headers.get("x-push-zeit") || "";
  const sig = req.headers.get("x-push-sig") || "";
  if (!ZEIT_RE.test(zeit) || !SIG_RE.test(sig)) return json({ error: "Nicht autorisiert" }, 401);

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } },
  );

  // ① la base juge la signature ; cette fonction ne connait pas le secret
  const tor = await admin.rpc("push_dispatch_tor", { p_zeit: zeit, p_sig: sig });
  if (tor.error || tor.data !== true) return json({ error: "Nicht autorisiert" }, 401);

  const melden = async (ok: boolean, grund: string, zahlen: Record<string, number> | null) => {
    const r = await admin.rpc("push_uhr_melden", { p_ok: ok, p_grund: grund, p_zahlen: zahlen });
    if (r.error) console.error("push-dispatch: pouls non rendu", r.error.message);
  };

  const pub = Deno.env.get("VAPID_PUBLIC_KEY");
  const priv = Deno.env.get("VAPID_PRIVATE_KEY");
  const subject = Deno.env.get("VAPID_SUBJECT") || "mailto:info@josan-gmbh.de";
  if (!pub || !priv) {
    await melden(false, "vapid_fehlt", null);
    return json({ error: "VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY fehlen" }, 500);
  }
  try {
    webpush.setVapidDetails(subject, pub, priv);
  } catch {
    await melden(false, "vapid_ungueltig", null);
    return json({ error: "VAPID ungültig" }, 500);
  }

  const body = await req.json().catch(() => ({}));
  if (body && body.probe === true) {
    // Sonde : la porte, les cles et la base repondent. Rien a envoyer.
    await melden(true, "probe", null);
    return json({ ok: true, probe: true });
  }

  try {
    // ② prendre
    const prise = await admin.rpc("push_faellige_beanspruchen", { p_limit: BATCH });
    if (prise.error) {
      await melden(false, "prise", null);
      return json({ error: "beanspruchen: " + prise.error.message }, 500);
    }
    const faellig = (prise.data || []) as Faellig[];
    if (!faellig.length) {
      await melden(true, "leer", { notifications: 0 });
      return json({ ok: true, notifications: 0, gesendet: 0 });
    }

    const empfaenger = [...new Set(faellig.map((n) => n.empfaenger_id))];
    const abos = await admin
      .from("push_subscriptions")
      .select("id, profile_id, endpoint, keys")
      .in("profile_id", empfaenger);
    if (abos.error) {
      await melden(false, "abos", null);
      return json({ error: "push_subscriptions: " + abos.error.message }, 500);
    }
    const proProfil = new Map<string, SubRow[]>();
    for (const s of (abos.data || []) as SubRow[]) {
      const arr = proProfil.get(s.profile_id) || [];
      arr.push(s);
      proProfil.set(s.profile_id, arr);
    }

    // ③ envoyer, ④ rendre compte avis par avis
    let gesendet = 0, abgelehnt = 0, spaeter = 0;
    const tote = new Set<string>();
    const refusees = new Set<string>();
    const servies = new Set<string>();
    for (const n of faellig) {
      let ziele = proProfil.get(n.empfaenger_id) || [];
      if (n.nur_abo) ziele = ziele.filter((s) => s.id === n.nur_abo);
      else if (n.rest && n.rest.length) ziele = ziele.filter((s) => n.rest!.includes(s.id));
      ziele = ziele.filter((s) => !tote.has(s.id));

      //  24.09.2026 — LE LIEN DU TELEPHONE PORTE L ID QUE LA CLOCHE CONNAIT.
      //  Le `id` de la ligne est celui de la TABLE ; la cloche, en mode « kv »
      //  (les deux mondes ce jour), liste des avis dont l id vit dans
      //  `quelle_id`. Un lien bati sur l id de la table ne designait donc rien
      //  de ce que l ecran montre. Le `topic` (idempotence chez le service
      //  push) reste, lui, celui de la LIGNE : c est elle qu on n envoie pas
      //  deux fois.
      const zeigeId = n.quelle_id || n.id;
      const payload = JSON.stringify(bauePushPayload({ id: zeigeId, titel: n.titel, text: (n.inhalt || "").slice(0, 1000), prioritaet: n.prioritaet }));
      const rest: string[] = [];
      let ok = 0, abgelehntHier = 0;
      for (let i = 0; i < ziele.length; i += PARALLEL) {
        const tranche = ziele.slice(i, i + PARALLEL);
        const ergebnisse = await Promise.all(tranche.map(async (sub) => {
          if (!endpointErlaubt(sub.endpoint)) return { sub, klasse: "tot" as const };
          try {
            await webpush.sendNotification(
              { endpoint: sub.endpoint, keys: sub.keys },
              payload,
              { TTL: TTL_S, urgency: pushUrgency(n.prioritaet), topic: pushTopic(n.id) },
            );
            return { sub, klasse: "ok" as const };
          } catch (err) {
            const code = (err as { statusCode?: number }).statusCode;
            const klasse = antwortKlasse(code);
            if (klasse !== "tot") console.error("push-dispatch:", n.id, "→", new URL(sub.endpoint).host, code, klasse);
            return { sub, klasse };
          }
        }));
        for (const e of ergebnisse) {
          if (e.klasse === "ok") { ok++; servies.add(e.sub.id); }
          else if (e.klasse === "tot") tote.add(e.sub.id);
          else if (e.klasse === "abgelehnt") { abgelehntHier++; refusees.add(e.sub.id); }
          else rest.push(e.sub.id);
        }
      }
      gesendet += ok; abgelehnt += abgelehntHier; spaeter += rest.length;
      const verdikt = rest.length ? null
        : ok ? "gesendet"
        : abgelehntHier ? "abgelehnt"
        : "ohne_abo";
      const bericht = await admin.rpc("push_ergebnis_melden",
        { p_id: n.id, p_stand: n.stand, p_rest: rest.length ? rest : null, p_ergebnis: verdikt });
      if (bericht.error) console.error("push-dispatch: compte rendu", n.id, bericht.error.message);
    }

    // ⑤ purge, marques, pouls
    if (tote.size > 0) {
      const weg = await admin.from("push_subscriptions").delete().in("id", [...tote]);
      if (weg.error) console.error("push-dispatch: purge", weg.error.message);
    }
    for (const id of servies) refusees.delete(id);
    if (refusees.size > 0) {
      const m = await admin.from("push_subscriptions").update({ abgelehnt_am: new Date().toISOString() }).in("id", [...refusees]);
      if (m.error) console.error("push-dispatch: marque", m.error.message);
    }
    if (servies.size > 0) {
      const m = await admin.from("push_subscriptions").update({ abgelehnt_am: null }).in("id", [...servies]).not("abgelehnt_am", "is", null);
      if (m.error) console.error("push-dispatch: marque levee", m.error.message);
    }
    const zahlen = { notifications: faellig.length, gesendet, abgelehnt, spaeter, geloescht: tote.size };
    await melden(true, "gesendet", zahlen);
    return json({ ok: true, ...zahlen });
  } catch (e) {
    console.error("push-dispatch error:", e);
    await melden(false, "ausnahme", null);
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
