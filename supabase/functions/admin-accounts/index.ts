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

// ---- s2:cors — LOT S2 (03.11.2026) : CORS nur für die Ursprünge der App.
//  Vorher « * » : jede Seite im Netz durfte diese Funktion aus dem Browser
//  eines angemeldeten Nutzers rufen und die Antwort lesen. Jetzt : Produktion
//  (josan-cockpit.de, www), Staging (workers.dev), die iOS-Schale
//  (capacitor://localhost, https://localhost) und die Entwicklung
//  (http://localhost / 127.0.0.1, jeder Port). Ein anderer Ursprung erhält
//  keinen Allow-Origin-Kopf (der Browser gibt die Antwort nicht heraus), seine
//  Vorab-Anfrage (OPTIONS) ein 403. Aufrufe ohne Origin (Server, Skripte)
//  bleiben, wie sie waren : der JWT entscheidet.
//  Dieser Block steht wortgleich in jeder Funktion, die der Browser ruft
//  (der Deploy lädt nur index.ts hoch) ; die Bank src/__tests__/s2/s2-edge-funktionen vergleicht sie.
const CORS_URSPRUENGE = [
  "https://josan-cockpit.de",
  "https://www.josan-cockpit.de",
  "https://josan-app-staging.josan-cockpit.workers.dev",
  "capacitor://localhost",
  "https://localhost",
];
export function ursprungErlaubt(origin: string | null): boolean {
  const o = String(origin || "");
  return CORS_URSPRUENGE.includes(o) || /^http:\/\/(localhost|127\.0\.0\.1)(:[0-9]{1,5})?$/.test(o);
}
export function corsKoepfe(origin: string | null): Record<string, string> {
  const k: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (ursprungErlaubt(origin)) k["Access-Control-Allow-Origin"] = String(origin);
  return k;
}
export async function mitCors(req: Request, behandeln: (req: Request) => Promise<Response>): Promise<Response> {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") {
    return new Response(ursprungErlaubt(origin) ? "ok" : "Ursprung nicht erlaubt",
      { status: ursprungErlaubt(origin) ? 200 : 403, headers: corsKoepfe(origin) });
  }
  const antwort = await behandeln(req);
  const h = new Headers(antwort.headers);
  for (const [k, v] of Object.entries(corsKoepfe(origin))) h.set(k, v);
  return new Response(antwort.body, { status: antwort.status, statusText: antwort.statusText, headers: h });
}
// ---- /s2:cors

const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });

// ============================================================
//  BUGS-947 · S207-3 — `listUsers` NE REND QUE SA PREMIERE PAGE.
//
//  Les deux lectures de comptes Auth demandaient { page: 1, perPage: 200 } et
//  prenaient le resultat pour la maison entiere. Au 201e compte, deux
//  mensonges silencieux : `list` perdait le statut invite/actif de tous les
//  comptes suivants (ils paraissaient invites pour toujours, et l'ecran
//  proposait « Einladen » a quelqu'un qui a deja son acces), et `reinvite`
//  repondait « Kein Konto zu dieser E-Mail » a un compte qui existe.
//
//  On tourne donc les pages jusqu'a ce qu'une page rende moins que `perPage`.
//  La borne de 50 pages (10 000 comptes) n'est pas un seuil de mesure : c'est
//  un garde-fou contre une boucle infinie si l'API se mettait a rendre
//  toujours une page pleine. Elle est tres au-dessus de la maison.
// ============================================================
const AUTH_SEITE = 200;
const AUTH_MAX_SEITEN = 50;

async function alleAuthKonten(admin: { auth: { admin: { listUsers: (o: { page: number; perPage: number }) => Promise<{ data?: { users?: unknown[] } | null; error?: { message: string } | null }> } } }) {
  const aus: Array<Record<string, unknown>> = [];
  for (let page = 1; page <= AUTH_MAX_SEITEN; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: AUTH_SEITE });
    if (error) throw new Error(error.message);
    const seite = (data?.users || []) as Array<Record<string, unknown>>;
    aus.push(...seite);
    if (seite.length < AUTH_SEITE) break;
  }
  return aus;
}

const normalizeEmail = (value: unknown) => String(value || "").trim().normalize("NFKC").toLowerCase();
const isValidEmail = (value: string) => value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

// ---- kontoTor (r33 · Etappe 3) — reine Entscheidung, ohne Typen: der Test
//      src/modules/verwaltung/__tests__/r33-e3-admin-accounts-qm-liest.test.js liest sie aus dieser Datei.
export const LESE_AKTIONEN: string[] = ["list"];
export function kontoTor({ action, isAdmin, darfEinladen, darfLesen }:
  { action: string; isAdmin: boolean; darfEinladen: boolean; darfLesen: boolean }): "ok" | "403" {
  if (isAdmin || darfEinladen) return "ok";
  if (darfLesen && LESE_AKTIONEN.includes(action)) return "ok";
  return "403";
}
// ---- /kontoTor

// ---- s2:rechtUrteil — ein Fehler der Prüfung ist ein NEIN, nie ein Repli.
export function rechtUrteil(antwort: { data?: unknown; error?: unknown }): boolean {
  return !antwort?.error && antwort?.data === true;
}
// ---- /s2:rechtUrteil

const behandeln = async (req: Request): Promise<Response> => {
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
    // ============================================================
    //  BUGS-947 · routage L16 n°2 — UN COMPTE DESACTIVE RESTAIT ADMIN.
    //
    //  Le `select` ne demandait pas `aktiv`, et aucune ligne du fichier ne le
    //  lisait : une Chefin desactivee gardait donc TOUS les gestes de cette
    //  fonction — dont `setActive`, par lequel elle se reactivait elle-meme.
    //  Desactiver un compte etait une decision que le serveur n'appliquait
    //  pas.
    //
    //  `aktiv !== false` et non `aktiv === true` : la colonne est nullable et
    //  les comptes nes avant son arrivee la portent a NULL. Les refuser
    //  fermerait la porte a des admins legitimes — on refuse ce qui est
    //  EXPLICITEMENT desactive.
    // ============================================================
    const { data: prof } = await admin.from("profiles").select("role,drole,droles,aktiv").eq("id", u.user.id).maybeSingle();
    const meineRollen = [prof?.drole, ...(Array.isArray(prof?.droles) ? prof.droles : [])];
    const ichBinAktiv = prof?.aktiv !== false;
    // W4 · 27.10.2026 : le serveur juge par DROIT NOMMÉ (role_permissions,
    // réglable dans l'app). La liste écrite ne sert plus que de repli tant que
    // la migration W4 n'est pas posée (RPC absente).
    // LOT S2 (03.11.2026) : SCHEITERT DIE PRÜFUNG, IST DIE ANTWORT NEIN. Der
    // Repli auf die geschriebene Liste (master/chefin …) lebte weiter, als die
    // RPC längst stand (Prod + Staging : hat_recht_fuer vorhanden, jedes
    // Master-/Chefin-Konto trägt sonder.vollzugriff) — ein Fehler der RPC
    // (Zeitüberschreitung, Rechte, Netz) öffnete damit die Verwaltung nach
    // einer Liste, die der Inhaber in der App nicht mehr sieht. Das zweite
    // Argument bleibt an den Aufrufstellen stehen (es nennt die alte Liste),
    // entscheidet aber nichts mehr : rechtUrteil.
    const rechtFuer = async (recht: string, _alteListe: boolean) =>
      rechtUrteil(await admin.rpc("hat_recht_fuer", { p_uid: u.user.id, p_recht: recht }));
    const isAdmin = ichBinAktiv && prof?.role === "disposition"
      && await rechtFuer("sonder.vollzugriff", meineRollen.some((r) => r === "master" || r === "chefin"));

    // ============================================================
    //  07.10.2026 · Wortlaut 390 — « IL DOIT AVOIR LA POSSIBILITÉ D'INVITER
    //  LES MITARBEITER... SEULEMENT LES MITARBEITER, PAS LES GÉRANTS DES
    //  PROFILS. »
    //
    //  La Verwaltung tient le dossier de l'homme et ne pouvait pas lui ouvrir
    //  son accès. Elle entre donc ici — par une porte ÉTROITE, pas par
    //  `isAdmin` : trois actions, et rien d'autre.
    //    · `list`     — sans elle, l'écran ne sait pas qui a déjà un compte et
    //                   proposerait « Einladen » à tout le monde (S32) ;
    //    · `invite`   — refusée plus bas si `role !== "mitarbeiter"` ;
    //    · `reinvite` — le renvoi à un compte invité qui n'a jamais répondu.
    //  `setRole`, `resetPassword`, `setActive` et `delete` restent Master /
    //  Chefin : ce sont les gestes qui touchent au POUVOIR dans la maison,
    //  et ce n'est pas ce que le Wortlaut ouvre.
    //
    //  LA LISTE EST ÉCRITE ICI, ET C'EST LE SIXIÈME ENDROIT. Ce fichier porte
    //  déjà trois notes sur une liste de rôles tenue à la main et trouvée en
    //  retard sur roles.js (06.08, 09.08, 01.10). Celle-ci ne peut pas être
    //  lue du client : la surcharge Schreibrechte vit dans
    //  `stammdaten.schreibrechte`, un champ du magasin de l'application, que
    //  cette fonction ne lit pas (elle ne connaît que `profiles`). C'est
    //  pourquoi `darfMitarbeiterEinladen` (roles.js) IGNORE lui aussi la
    //  surcharge : un droit accordé par réglage montrerait le bouton à
    //  l'écran et récolterait un 403 au clic. Les deux bouts lisent la liste
    //  STANDARD du domaine `verwaltung`, et le banc
    //  `admin-accounts-rollen-liste` les compare.
    // ============================================================
    const body = await req.json().catch(() => ({}));
    const action = body.action as string;

    const EINLADE_AKTIONEN = ["list", "invite", "reinvite"];
    const EINLADE_ROLLEN = ["master", "chefin", "verwaltung"];
    const darfEinladen = prof?.role === "disposition"
      && EINLADE_AKTIONEN.includes(action)
      && await rechtFuer("sonder.mitarbeiter_einladen", meineRollen.some((r) => r && EINLADE_ROLLEN.includes(r)));
    // n°2 : la porte etroite de la Verwaltung juge la meme chose — un compte
    // desactive n'invite pas davantage qu'il n'administre.
    if (!ichBinAktiv) return json({ error: "Dieses Konto ist deaktiviert." }, 403);
    // r33 · Etappe 3 (Koordination, Entscheid a) — QM LIEST, SCHREIBT NICHT.
    // System-Health (DiagnoseView) liest die Zugangsliste; QM hat die Ansicht
    // seit 20261028030300 („alles lesend“) und bekam hier 403. Die LESENDE
    // Aktion öffnet sich über das bestehende Recht `ansicht.diagnose`
    // (Administrator, QM) — NICHT über `ansicht.konto`, das jedes Dispo-Profil
    // trägt. Jede schreibende Aktion bleibt bei isAdmin / der Verwaltungs-Tür.
    const darfLesen = LESE_AKTIONEN.includes(action) && prof?.role === "disposition"
      && await rechtFuer("ansicht.diagnose", meineRollen.some((r) => r === "master"));
    if (kontoTor({ action, isAdmin, darfEinladen, darfLesen }) !== "ok")
      return json({ error: `Keine Berechtigung (role=${prof?.role ?? "null"}, drole=${prof?.drole ?? "null"}, uid=${u.user.id})` }, 403);
    // Ce profil-là n'invite QUE des Mitarbeiter. Le refus NOMME la limite —
    // un 403 nu se lit comme une panne de session.
    if (!isAdmin && action === "invite" && body.role !== "mitarbeiter")
      return json({ error: "Dieses Profil darf nur Mitarbeiter einladen — Dispositions-Rollen lädt die Geschäftsführung ein." }, 403);

    // ============================================================
    //  27.10.2026 · INHABER (W4) — « La modification des droits dans l'app doit
    //  être EXCLUSIVEMENT réservée à l'admin. » Donner ou retirer le profil
    //  Administrator (master), c'est donner ou retirer TOUS les droits : sans
    //  cette garde, la Geschäftsführung (isAdmin) se nommait elle-même master
    //  par setDroles et contournait la décision. Seul qui porte `rechte.write`
    //  (= l'Administrator) change le statut master d'un compte.
    // ============================================================
    if (action === "invite" || action === "setRole" || action === "setDroles") {
      const nachher = [body.drole, ...(Array.isArray(body.droles) ? body.droles : [])].includes("master");
      let vorher = false;
      if (body.userId) {
        const { data: z } = await admin.from("profiles").select("drole,droles").eq("id", body.userId).maybeSingle();
        vorher = [z?.drole, ...(Array.isArray(z?.droles) ? z.droles : [])].includes("master");
      }
      if (nachher !== vorher && !(await rechtFuer("rechte.write", meineRollen.includes("master"))))
        return json({ error: "Die Rolle Administrator vergibt und entzieht nur der Administrator.", grund: "nur_administrator" }, 403);
    }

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
      let authUnvollstaendig = false;
      try {
        byId = new Map((await alleAuthKonten(admin)).map((x) => [x.id, x]));
      } catch (_) { authUnvollstaendig = true; /* on renvoie quand même les comptes */ }
      const rows = (data || []).map((p) => {
        const au = byId.get(p.id);
        return { ...p, confirmed: !!au?.email_confirmed_at, last_sign_in_at: au?.last_sign_in_at || null };
      });
      // S207-3 : si la lecture Auth a echoue, `confirmed: false` est une
      // SUPPOSITION, pas un fait. L'ecran doit pouvoir le savoir plutot que
      // d'afficher « invite » a des comptes actifs.
      return json(authUnvollstaendig ? { profiles: rows, statusUnbekannt: true } : { profiles: rows });
    }

    // --- INVITATION ---
    if (action === "invite") {
      const { role, drole, mitarbeiter_id, redirectTo } = body;
      const email = normalizeEmail(body.email);
      if (!email || !role) return json({ error: "email und role erforderlich" }, 400);
      if (!isValidEmail(email)) return json({ error: "Ungültige E-Mail-Adresse" }, 400);
      if (role === "mitarbeiter" && !mitarbeiter_id)
        return json({ error: "Ein Mitarbeiter-Konto muss einem Namen zugeordnet sein." }, 400);
      // ============================================================
      //  BUGS-947 · routage L16 X6② — UNE INVITATION DISPOSITION SANS PROFIL.
      //
      //  Plus bas, l'upsert ecrit `drole: drole || null`. Une invitation
      //  `role: "disposition"` sans `drole` creait donc un compte Dispo dont
      //  le profil est NUL : cote serveur `rolle_aus_drole` rend `null`, donc
      //  AUCUN droit ; cote ecran, la personne ouvre l'app et ne voit rien,
      //  sans que personne sache pourquoi. La symetrie avec la ligne
      //  au-dessus est exacte : un compte Mitarbeiter doit un nom, un compte
      //  Disposition doit un profil.
      //
      //  Et le profil doit etre un profil CONNU : `ALLOWED` est la liste que
      //  `setRole` exige deja. Un mot inconnu produirait le meme compte sans
      //  droit, par un autre chemin.
      // ============================================================
      if (role === "disposition" && !drole)
        return json({ error: "Ein Dispositions-Konto muss ein Profil tragen.", grund: "kein_drole" }, 400);
      if (role === "disposition" && !ALLOWED.includes(drole))
        return json({ error: "Unbekannte Rolle" }, 400);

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
        // ============================================================
        //  07.10.2026 · Wortlaut 391 — « ÇA C'EST BLOQUÉ PARCE QUE J'AI
        //  INVITÉ PLUSIEURS MITARBEITER À LA FOIS. »
        //
        //  CE QUI EST REMPLACÉ : `return json({ error: invErr.message }, 400)`.
        //  Tout échec devenait un 400, et son MOTIF se perdait dans une
        //  phrase anglaise que l'écran affichait telle quelle. Or trois
        //  causes très différentes passent par là :
        //    · la LIMITE D'ENVOI d'Auth (429, « email rate limit exceeded »),
        //      atteinte précisément quand on invite plusieurs personnes de
        //      suite : elle est TEMPORAIRE, et c'est le cas de Wilfrid ;
        //    · l'adresse DÉJÀ INSCRITE (422) : le compte existe, il faut
        //      renvoyer l'invitation, pas en créer une seconde ;
        //    · le reste (adresse refusée par le serveur, SMTP cassé).
        //  Confondues en 400, l'écran ne pouvait ni conseiller d'attendre, ni
        //  proposer le renvoi, ni savoir qu'il devait ARRÊTER un envoi
        //  groupé au lieu de brûler la file.
        //
        //  Le statut HTTP et un motif en un mot (`grund`) remontent donc tels
        //  quels. C'est la même règle que S32 (lib/kontenFehler.js) : un
        //  corps seul ne sépare pas « non » de « pas maintenant ».
        // ============================================================
        if (invErr) {
          const roh = String(invErr.message || "");
          const status = (invErr as { status?: number }).status || 0;
          const istLimit = status === 429 || /rate limit|too many/i.test(roh);
          const istDoppelt = status === 422 || /already (been )?registered|already exists/i.test(roh);
          if (istLimit)
            return json({ error: "Das Versand-Limit für Einladungs-E-Mails ist erreicht. Die bereits verschickten Einladungen sind unterwegs; die übrigen bitte später erneut senden.",
              grund: "versand_limit", roh }, 429);
          if (istDoppelt)
            return json({ error: "Für diese E-Mail besteht schon ein Konto — die Einladung lässt sich erneut senden statt ein zweites Konto anzulegen.",
              grund: "konto_besteht", roh }, 409);
          return json({ error: roh, grund: "unbekannt", roh }, 400);
        }
        inv = gesendet;
      }

      // Crée/actualise la ligne profiles (rôle porté par le compte)
      const { error: pErr } = await admin.from("profiles").upsert({
        id: inv!.user.id, email, role, drole: drole || null,
        mitarbeiter_id: mitarbeiter_id || null, aktiv: true,
      });
      // ============================================================
      //  BUGS-947 · routage L16 A.2/invite — UN COMPTE SANS PROFIL RESTAIT
      //  DERRIERE.
      //
      //  L'utilisateur Auth NAIT d'abord (`inviteUserByEmail` ou
      //  `generateLink`), le profil s'ecrit ensuite. Quand l'upsert echouait,
      //  on sortait en 400 sans defaire la naissance : il restait un compte
      //  Auth sans ligne `profiles`, donc sans role et sans profil. L'ecran
      //  ne le montre pas (la liste part de `profiles`), et une seconde
      //  invitation a la meme adresse se heurte a Auth (« already
      //  registered ») — le compte etait donc invisible ET inreparable par
      //  l'ecran.
      //
      //  On defait donc ce qu'on vient de creer, et on le DIT : si le
      //  nettoyage echoue a son tour, le message porte l'id, parce qu'il
      //  faudra la main de quelqu'un.
      // ============================================================
      if (pErr) {
        const { error: wegFehler } = await admin.auth.admin.deleteUser(inv!.user.id);
        if (wegFehler)
          return json({ error: pErr.message, grund: "konto_ohne_profil",
            userId: inv!.user.id, aufraeumen: wegFehler.message }, 500);
        return json({ error: pErr.message, grund: "profil_abgelehnt", zurueckgenommen: true }, 400);
      }
      // ============================================================
      //  27.10.2026 · r33 — L'ADRESSE CORRIGÉE NE LAISSE PLUS UN SECOND
      //  COMPTE SUR LA MÊME FICHE.
      //
      //  Une invitation partie à une adresse mal tapée reste un compte
      //  NON confirmé, lié à la fiche. Quand la Verwaltung corrige l'e-mail
      //  et invite à nouveau, la fiche portait DEUX comptes — et l'ancien,
      //  jamais réclamé, restait une porte ouverte sur la fiche pour qui
      //  lirait un jour ce courriel égaré. On retire donc ici les comptes de
      //  la MÊME fiche, d'une AUTRE adresse, JAMAIS confirmés. Un compte
      //  confirmé n'est jamais touché : il appartient à quelqu'un qui s'est
      //  déjà connecté, et le retirer est le geste `delete` (Master/Chefin).
      // ============================================================
      let ersetzt = 0;
      if (role === "mitarbeiter" && mitarbeiter_id) {
        const { data: alte } = await admin.from("profiles").select("id,email")
          .eq("mitarbeiter_id", mitarbeiter_id).neq("id", inv!.user.id);
        for (const alt of alte || []) {
          if (normalizeEmail(alt.email) === email) continue;
          const { data: au } = await admin.auth.admin.getUserById(alt.id);
          if (!au?.user || au.user.email_confirmed_at || au.user.last_sign_in_at) continue;
          const { error: pWeg } = await admin.from("profiles").delete().eq("id", alt.id);
          if (pWeg) continue;
          await admin.auth.admin.deleteUser(alt.id);
          ersetzt++;
        }
      }
      const recipientDomain = email.split("@")[1];
      console.info("Invitation handed to Supabase Auth", { recipientDomain, userId: inv!.user.id, ersetzt });
      return json({
        ok: true,
        userId: inv!.user.id,
        email,
        recipientDomain,
        invitedAt: new Date().toISOString(),
        delivery: ohneMail ? "nicht_gesendet_testadresse" : "smtp_accepted",
        ersetzt,
      });
    }

    // ============================================================
    //  --- RENVOI D'UNE INVITATION RESTÉE SANS RÉPONSE ---
    //
    //  07.10.2026 · Wortlaut 391. Un compte créé par `invite` et jamais
    //  confirmé n'avait AUCUN chemin de retour : l'écran montrait
    //  « ⏳ Eingel. » et seulement « Reset » et « Löschen ». Si le courriel
    //  s'était perdu — boîte pleine, spam, limite d'envoi atteinte au milieu
    //  d'une série — la seule issue était de SUPPRIMER le compte pour le
    //  recréer. On détruisait un accès pour renvoyer un message.
    //
    //  POURQUOI PAS `inviteUserByEmail` : Auth refuse un second envoi sur une
    //  adresse déjà inscrite. `recovery` fait le même travail pour un compte
    //  sans mot de passe — la personne suit le lien et pose le sien, ce qui
    //  est exactement ce que l'invitation lui demandait. L'écran le DIT dans
    //  ces termes : on ne promet pas « une nouvelle invitation » si ce qui
    //  part est un lien de mot de passe.
    //
    //  GARDE : seulement pour un compte NON confirmé. Sur un compte actif, ce
    //  serait une réinitialisation déguisée, et la maison en a déjà une, qui
    //  demande confirmation parce qu'elle coupe l'accès à la seconde même.
    // ============================================================
    if (action === "reinvite") {
      const email = normalizeEmail(body.email);
      const { redirectTo } = body;
      if (!email) return json({ error: "email erforderlich" }, 400);
      // S207-3 : toutes les pages, pas la premiere. Un « kein_konto » rendu
      // parce qu'on n'a pas tourne la page est un refus a un compte qui
      // existe — et l'ecran invite alors une adresse deja inscrite, ce que
      // Auth refuse a son tour.
      let liste: Array<Record<string, unknown>>;
      try { liste = await alleAuthKonten(admin); }
      catch (e) { return json({ error: String((e as Error)?.message || e), grund: "auth_unlesbar" }, 502); }
      const vorhanden = liste.find((x) => normalizeEmail(x.email) === email);
      if (!vorhanden) return json({ error: "Kein Konto zu dieser E-Mail — bitte normal einladen.", grund: "kein_konto" }, 404);
      if (vorhanden.email_confirmed_at)
        return json({ error: "Dieses Konto ist bereits aktiv — eine Einladung erneut zu senden ändert nichts.", grund: "schon_aktiv" }, 409);
      const { error: rErr } = await admin.auth.resetPasswordForEmail(email,
        redirectTo ? { redirectTo } : undefined);
      if (rErr) {
        const roh = String(rErr.message || "");
        const status = (rErr as { status?: number }).status || 0;
        if (status === 429 || /rate limit|too many/i.test(roh))
          return json({ error: "Das Versand-Limit für E-Mails ist erreicht. Bitte später erneut senden.",
            grund: "versand_limit", roh }, 429);
        return json({ error: roh, grund: "unbekannt", roh }, 400);
      }
      console.info("Re-invitation handed to Supabase Auth", { recipientDomain: email.split("@")[1], userId: vorhanden.id });
      return json({ ok: true, userId: vorhanden.id, email, delivery: "smtp_accepted", art: "passwort_link" });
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
      // ============================================================
      //  BUGS-947 · routage L16 n°24 — `setRole` PROMOUVAIT UN MITARBEITER.
      //
      //  La mise a jour IMPOSAIT `role: "disposition"` sans jamais lire le
      //  role ACTUEL du compte. Le geste s'appelle « changer le rôle d'un
      //  accès Disposition EXISTANT » (le commentaire au-dessus le dit), mais
      //  rien ne verifiait qu'il en soit un : un `userId` de compte
      //  `mitarbeiter` devenait Disposition, et avec n'importe quel `drole` de
      //  la liste ALLOWED — `master` compris. Un homme devenait Administrator
      //  par un seul appel.
      //
      //  On LIT donc le compte avant de l'ecrire. Changer un role Dispo reste
      //  permis ; faire NAITRE un acces Dispo par ce geste ne l'est plus — la
      //  maison a une porte pour cela, `invite`, et elle a ses propres gardes.
      // ============================================================
      const { data: ziel, error: zielFehler } = await admin.from("profiles")
        .select("role,mitarbeiter_id").eq("id", userId).maybeSingle();
      if (zielFehler) return json({ error: zielFehler.message }, 400);
      if (!ziel) return json({ error: "Kein Konto zu dieser userId.", grund: "kein_konto" }, 404);
      if (ziel.role !== "disposition")
        return json({ error: "Dieses Konto ist kein Dispositions-Zugang: eine Rolle wird hier geändert, nicht vergeben.",
          grund: "kein_dispo_konto" }, 409);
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
      // ============================================================
      //  BUGS-947 · routage L16 n°39 — LA GARDE DE SOI MANQUAIT ICI ET A LA
      //  SUPPRESSION.
      //
      //  `setRole` et `setDroles` la portent depuis toujours, avec son motif
      //  ecrit : « on ne se retire pas soi-meme les droits (evite de se
      //  bloquer hors de l'admin) ». Mais le meme compte pouvait se
      //  DESACTIVER ou se SUPPRIMER — ce qui est la meme perte d'acces, en
      //  pire : sans profil ni compte, il n'y a plus personne pour revenir.
      //  Si la maison n'a qu'un admin actif, le geste fermait la porte de
      //  l'administration sur tout le monde.
      // ============================================================
      if (userId === u.user.id)
        return json({ error: "Das eigene Konto kann hier nicht deaktiviert werden." }, 400);
      const { error } = await admin.from("profiles").update({ aktiv: !!aktiv }).eq("id", userId);
      if (error) return json({ error: error.message }, 400);
      return json({ ok: true });
    }

    // --- SUPPRESSION ---
    if (action === "delete") {
      const { userId } = body;
      if (!userId) return json({ error: "userId erforderlich" }, 400);
      // BUGS-947 · routage L16 n°39 — la meme garde de soi qu'a `setActive`
      // (voir son motif la-haut) : un compte qui se supprime lui-meme ne peut
      // plus revenir du tout.
      if (userId === u.user.id)
        return json({ error: "Das eigene Konto kann hier nicht gelöscht werden." }, 400);
      // BUGS-947 · S207-4 — LES DEUX ERREURS ETAIENT JETEES, ET LA REPONSE
      // DISAIT « ok ». Un compte dont la suppression echoue (une contrainte
      // sur `profiles`, un id inconnu d'Auth) etait rapporte comme supprime :
      // l'ecran retirait la ligne, et l'acces restait ouvert. C'est le pire
      // sens possible pour un geste de securite.
      //
      // L'ORDRE EST GARDE : `profiles` d'abord, Auth ensuite. Si Auth echoue
      // apres que le profil est parti, on le DIT au lieu de se taire — le
      // compte n'a plus de profil, donc plus de role ni de vue, mais il peut
      // encore s'authentifier, et c'est precisement ce qu'il faut savoir.
      const { error: profilFehler } = await admin.from("profiles").delete().eq("id", userId);
      if (profilFehler) return json({ error: profilFehler.message }, 400);
      const { error: authFehler } = await admin.auth.admin.deleteUser(userId);
      if (authFehler)
        return json({ error: authFehler.message, grund: "auth_rest", profilEntfernt: true }, 400);
      return json({ ok: true });
    }

    return json({ error: "Unbekannte Aktion" }, 400);
  } catch (e) {
    console.error("admin-accounts error:", e);
    return json({ error: String(e && e.message || e) }, 500);
  }
};

Deno.serve((req) => mitCors(req, behandeln));
