// Edge Function "admin-accounts" — gestion des comptes RÉSERVÉE à Master/Chefin.
// Accès à l'application UNIQUEMENT sur invitation (pas d'inscription libre).
//
// Sécurité : cette fonction tourne côté serveur et détient la clé "service_role"
// (jamais exposée au navigateur). Elle vérifie que l'appelant est bien
// Disposition/master ou Disposition/chefin avant toute action.
//
// Actions (POST { action, ... }) :
//   - list           : liste tous les comptes (profiles) + statut
//   - invite         : invite un e-mail (Mitarbeiter lié à un nom, ou rôle Dispo)
//   - setRole        : change le rôle (drole) d'un accès Disposition existant
//   - resetPassword  : envoie un e-mail de réinitialisation
//   - setActive      : active/désactive un compte
//   - delete         : supprime un compte (auth + profils)

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const normalizeEmail = (value: unknown) => String(value || "").trim().normalize("NFKC").toLowerCase();
const isValidEmail = (value: string) => value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST attendu" }, 405);

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

    // 1) Authentifier l'appelant à partir de son jeton
    const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    if (!jwt) return json({ error: "Nicht angemeldet" }, 401);
    const { data: u, error: uErr } = await admin.auth.getUser(jwt);
    if (uErr || !u?.user) return json({ error: "Nicht angemeldet" }, 401);

    // 2) Vérifier qu'il est Master/Chefin — via drole OU l'un de ses droles (multi-profils).
    const { data: prof } = await admin.from("profiles").select("role,drole,droles").eq("id", u.user.id).maybeSingle();
    const meineRollen = [prof?.drole, ...(Array.isArray(prof?.droles) ? prof.droles : [])];
    const isAdmin = prof?.role === "disposition" && meineRollen.some((r) => r === "master" || r === "chefin");
    if (!isAdmin) return json({ error: `Keine Berechtigung (role=${prof?.role ?? "null"}, drole=${prof?.drole ?? "null"}, uid=${u.user.id})` }, 403);

    const body = await req.json().catch(() => ({}));
    const action = body.action as string;

    // Rôles Disposition valides (multi-profils inclus). Doit rester aligné avec
    // DISPO_ALLOW côté client (roles.js).
    // 06.08 (n°108) : + "projektmanager" — son absence faisait échouer
    // l'attribution du rôle avec « Anfrage fehlgeschlagen » côté Konten.
    // 09.08 (test final) : + "unterkunft" et "fahrgemeinschaft". Devenus des
    // profils à part entière le 08.08 côté app, ils étaient restés inconnus
    // ici — l'écran les proposait, cette liste les refusait par un 400
    // « Unbekannte Rolle », et le bouton Speichern ne faisait donc rien.
    // C'est la DEUXIÈME fois que cette liste manque un profil (voir la note
    // du 06.08 juste au-dessus), et la troisième liste de rôles écrite à la
    // main qu'on trouve en retard sur `DISPO_ALLOW` le même jour, avec
    // KOORD_ROLLEN et l'enum `public.rolle`. Quand on ajoute un profil à
    // roles.js, il faut le poser aux QUATRE endroits — sans quoi l'app promet
    // ce que le serveur refuse.
    const ALLOWED = [
      "master", "chefin", "teamleiter", "einsatzleiter", "statistiker",
      "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb",
      "projektmanager", "unterkunft", "fahrgemeinschaft",
      // 01.10.2026 (Wortlaut 328, capture de Wilfrid 19h13 : « Unbekannte
      // Rolle: qm ») : + "qm". TROISIÈME fois que cette liste manque un profil.
      // QM1 avait posé l'enum, `rolle_aus_drole` et roles.js, pas cette liste.
      // Le banc `admin-accounts-rollen-liste` la compare désormais à
      // DROLE_ORDER : un profil ajouté à roles.js sans elle rougit.
      "qm",
    ];

    // --- LISTE ---
    if (action === "list") {
      const { data, error } = await admin.from("profiles").select("*").order("created_at", { ascending: true });
      if (error) return json({ error: error.message }, 400);
      // Statut de confirmation (invité / actif) — résilient si listUsers échoue
      let byId = new Map();
      try {
        const { data: users } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
        byId = new Map((users?.users || []).map((x) => [x.id, x]));
      } catch (_) { /* on renvoie quand même les comptes */ }
      const rows = (data || []).map((p) => {
        const au = byId.get(p.id);
        return { ...p, confirmed: !!au?.email_confirmed_at, last_sign_in_at: au?.last_sign_in_at || null };
      });
      return json({ profiles: rows });
    }

    // --- INVITATION ---
    if (action === "invite") {
      const { role, drole, mitarbeiter_id, redirectTo } = body;
      const email = normalizeEmail(body.email);
      if (!email || !role) return json({ error: "email und role erforderlich" }, 400);
      if (!isValidEmail(email)) return json({ error: "Ungültige E-Mail-Adresse" }, 400);
      if (role === "mitarbeiter" && !mitarbeiter_id)
        return json({ error: "Ein Mitarbeiter-Konto muss einem Namen zugeordnet sein." }, 400);

      // 01.10.2026 · Wortlaut 310 et 334, décision Q-310 — L'INVITATION DE TEST
      // NE FAIT SORTIR AUCUN COURRIEL, ET SEULEMENT SUR LE STAGING.
      //
      // Six fonctions de la campagne invitent un compte « …@josan-test.invalid ».
      // Ce domaine ne reçoit rien (RFC 2606) : l'envoi échouait toujours
      // (« Error sending invite email ») et les six restaient rouges.
      //
      // DEUX conditions, les deux exigées : le monde porte le réglage
      // JOSAN_EINLADUNG_OHNE_MAIL=1 (posé sur le STAGING seul ; la production
      // ne le porte pas, donc rien n'y change), ET l'adresse finit par
      // « @josan-test.invalid ». Le compte naît alors par `generateLink`, qui
      // crée l'utilisateur et rend le lien SANS l'envoyer. Toute autre adresse
      // passe par l'envoi normal, staging compris.
      const ohneMail = Deno.env.get("JOSAN_EINLADUNG_OHNE_MAIL") === "1"
        && email.endsWith("@josan-test.invalid");
      let inv: { user: { id: string } } | null = null;
      if (ohneMail) {
        const { data: link, error: linkErr } = await admin.auth.admin.generateLink({
          type: "invite", email, options: redirectTo ? { redirectTo } : undefined,
        });
        if (linkErr || !link?.user) return json({ error: linkErr?.message || "Einladung nicht erzeugt" }, 400);
        inv = { user: { id: link.user.id } };
      } else {
        // Envoie l'e-mail d'invitation + crée l'utilisateur (sans mot de passe)
        const { data: gesendet, error: invErr } = await admin.auth.admin.inviteUserByEmail(email, redirectTo ? { redirectTo } : undefined);
        if (invErr) return json({ error: invErr.message }, 400);
        inv = gesendet;
      }

      // Crée/actualise la ligne profiles (rôle porté par le compte)
      const { error: pErr } = await admin.from("profiles").upsert({
        id: inv!.user.id, email, role, drole: drole || null,
        mitarbeiter_id: mitarbeiter_id || null, aktiv: true,
      });
      if (pErr) return json({ error: pErr.message }, 400);
      const recipientDomain = email.split("@")[1];
      console.info("Invitation handed to Supabase Auth", { recipientDomain, userId: inv!.user.id });
      return json({
        ok: true,
        userId: inv!.user.id,
        email,
        recipientDomain,
        invitedAt: new Date().toISOString(),
        delivery: ohneMail ? "nicht_gesendet_testadresse" : "smtp_accepted",
      });
    }

    // --- ATTRIBUER / CHANGER LE RÔLE (drole) D'UN COMPTE DISPOSITION ---
    // Réservé Master/Chefin (déjà vérifié plus haut). Le rôle est porté par le compte
    // (table profiles) : on le met à jour ici pour un accès Disposition existant.
    if (action === "setRole") {
      const { userId, drole } = body;
      if (!userId || !drole) return json({ error: "userId und drole erforderlich" }, 400);
      if (!ALLOWED.includes(drole)) return json({ error: "Unbekannte Rolle" }, 400);
      // Sécurité : on ne se retire pas soi-même les droits (évite de se bloquer hors de l'admin).
      if (userId === u.user.id) return json({ error: "Die eigene Rolle kann nicht geändert werden." }, 400);
      // On aligne aussi droles sur le rôle unique (cohérence multi-profils).
      const { error } = await admin.from("profiles").update({ role: "disposition", drole, droles: [drole] }).eq("id", userId);
      if (error) return json({ error: error.message }, 400);
      return json({ ok: true });
    }

    // --- MULTI-PROFILS : plusieurs rôles pour UN compte (Wortlaut 18.07) ---
    // Un e-mail = UN compte Auth ; pour lui donner plusieurs profils on ne
    // ré-invite PAS (Auth refuse un doublon) → on pose profiles.droles = tableau.
    // Le 1er de la liste devient le rôle par défaut (drole → claim JWT via rolle).
    if (action === "setDroles") {
      const { userId, droles } = body;
      if (!userId || !Array.isArray(droles) || droles.length === 0)
        return json({ error: "userId und droles[] erforderlich" }, 400);
      const uniq = [...new Set(droles)];
      const bad = uniq.filter((d) => !ALLOWED.includes(d));
      if (bad.length) return json({ error: "Unbekannte Rolle: " + bad.join(", ") }, 400);
      // On PEUT se donner plusieurs rôles à soi-même, mais jamais se retirer
      // l'accès admin (Administrator/Geschäftsführung) — sinon lock-out.
      if (userId === u.user.id && !uniq.some((r) => r === "master" || r === "chefin"))
        return json({ error: "Du kannst dir selbst die Admin-Rolle (Administrator/Geschäftsführung) nicht entziehen." }, 400);
      const primary = uniq[0];
      const { error } = await admin.from("profiles")
        .update({ role: "disposition", drole: primary, droles: uniq }).eq("id", userId);
      if (error) return json({ error: error.message }, 400);
      return json({ ok: true });
    }

    // --- RÉINITIALISATION MOT DE PASSE ---
    // Priorité : l'admin fixe directement un mot de passe temporaire (sans e-mail, non
    // limité par le quota). Repli : e-mail de réinitialisation si seulement l'e-mail est fourni.
    if (action === "resetPassword") {
      const { userId, newPassword, email, redirectTo } = body;
      if (userId && newPassword) {
        // Ce chemin administrateur sert aussi de secours lorsqu'un serveur destinataire
        // bloque l'invitation : le compte devient alors immédiatement utilisable.
        const { error } = await admin.auth.admin.updateUserById(userId, {
          password: newPassword,
          email_confirm: true,
        });
        if (error) return json({ error: error.message }, 400);
        return json({ ok: true, loginReady: true });
      }
      const normalizedEmail = normalizeEmail(email);
      if (!normalizedEmail) return json({ error: "userId+newPassword oder email erforderlich" }, 400);
      if (!isValidEmail(normalizedEmail)) return json({ error: "Ungültige E-Mail-Adresse" }, 400);
      const { error } = await admin.auth.resetPasswordForEmail(normalizedEmail, redirectTo ? { redirectTo } : undefined);
      if (error) return json({ error: error.message }, 400);
      return json({ ok: true, email: normalizedEmail, delivery: "smtp_accepted" });
    }

    // --- ACTIVER / DÉSACTIVER ---
    if (action === "setActive") {
      const { userId, aktiv } = body;
      if (!userId) return json({ error: "userId erforderlich" }, 400);
      const { error } = await admin.from("profiles").update({ aktiv: !!aktiv }).eq("id", userId);
      if (error) return json({ error: error.message }, 400);
      return json({ ok: true });
    }

    // --- SUPPRESSION ---
    if (action === "delete") {
      const { userId } = body;
      if (!userId) return json({ error: "userId erforderlich" }, 400);
      await admin.from("profiles").delete().eq("id", userId);
      await admin.auth.admin.deleteUser(userId);
      return json({ ok: true });
    }

    return json({ error: "Unbekannte Aktion" }, 400);
  } catch (e) {
    console.error("admin-accounts error:", e);
    return json({ error: String(e && e.message || e) }, 500);
  }
});
