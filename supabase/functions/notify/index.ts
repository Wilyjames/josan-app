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
//
// 24.09.2026 — LA CHAINE PUSH (decision de Wilfrid, « Construire la chaine »).
// Ce qui entre ici part desormais aussi sur des TELEPHONES (push-dispatch,
// appele par l horloge). Trois consequences, et seulement elles :
//   · l avis porte son AUTEUR (`p_absender`, colonne notifications.absender_id) :
//     un push sur le telephone d un collegue a quelqu un derriere lui ;
//   · la diffusion a TOUS les salaries (`ma:*`) reste a la Disposition : un
//     salarie ecrit a un collegue nomme (Tausch, Fahrgemeinschaft), jamais a
//     toute la maison ;
//   · un meme auteur ne pose pas plus de 300 lignes en dix minutes (429) :
//     une boucle folle ne fait pas vibrer tous les telephones.
// Et une quatrieme porte, qui ne cree rien : `aktion: "zurueckziehen"`, pour
// qu un avis retire de la cloche (KV) ne parte pas quand meme sur un telephone.
// Elle aussi est BORNEE a son demandeur (ce qui lui est adresse, ce qu il a
// emis ; la Disposition garde la portee large) : un `quelle_id` est partage
// entre destinataires, donc un retrait non borne eteignait l avis de toute la
// maison. Les deux portes qui ecrivent passent par le meme plafond de 300.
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
      .select("id,aktiv,role").eq("id", u.user.id).maybeSingle();
    if (!absender || absender.aktiv === false) return json({ error: "Keine Berechtigung" }, 403);

    const b = await req.json().catch(() => null);

    // ---- Le debit d un auteur. Il passe AVANT le retrait : les deux portes
    // qui suivent ecrivent dans `notifications`, et une boucle folle ne doit
    // pas plus marteler l une que l autre. ----
    const seit = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { count: zuletzt } = await admin.from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("absender_id", absender.id).gt("created_at", seit);
    if ((zuletzt || 0) >= 300) return json({ error: "Zu viele Mitteilungen" }, 429);

    // ---- Le retrait : l avis n est plus a pousser (ni a montrer en tables) ----
    // IL EST BORNE A SON DEMANDEUR. Les `quelle_id` sont DETERMINISTES et
    // PARTAGES entre destinataires : l index unique porte sur
    // (empfaenger_id, quelle_id), pas sur `quelle_id` seul, et un meme
    // `ziel:<zid>:<r>` ou `fz-tuev:<fzid>:<stufe>` designe donc une ligne PAR
    // personne. Sans borne, ce POST — joue par le client service_role —
    // eteignait le push, et le jour de la bascule `tables` la cloche, de
    // toute la maison, pour n importe quel avis dont on devine la clef : la
    // symetrie exacte du trou que ① vient de fermer dans l autre sens.
    // La Disposition garde la portee large — elle adresse deja `ma:*`. Un
    // salarie ne retire que ce qui LUI est adresse (le menage de sa propre
    // cloche, NotificationCenter « Erledigte aufraeumen », atteignable sous la
    // coquille Mitarbeiter) ou ce qu il a lui-meme emis. `absender.id` sort de
    // `profiles.id` (uuid) : rien d autre n entre dans le filtre.
    if (b?.aktion === "zurueckziehen") {
      const ids = (Array.isArray(b?.ids) ? b.ids : []).map((x: unknown) => clean(x).slice(0, 120)).filter(Boolean).slice(0, 50);
      if (!ids.length) return json({ ok: true, zurueckgezogen: 0 });
      let qz = admin.from("notifications")
        .update({ zurueckgezogen_am: new Date().toISOString() })
        .in("quelle_id", ids).is("zurueckgezogen_am", null);
      if (absender.role !== "disposition") {
        qz = qz.or(`empfaenger_id.eq.${absender.id},absender_id.eq.${absender.id}`);
      }
      const { data: weg, error: wErr } = await qz.select("id");
      if (wErr) return json({ error: "zurueckziehen: " + wErr.message }, 500);
      return json({ ok: true, zurueckgezogen: (weg || []).length });
    }

    const an = clean(b?.an);
    // 08.10.2026, lot 522 : la cloche de la maison admet un avis qui n a
    // qu un texte ; le refuser ici en 400 perdait un avis legitime. Le titre
    // manquant se prend au texte, comme le client le fait desormais.
    const titel = (clean(b?.titel) || clean(b?.text)).slice(0, 200);
    if (!an || !titel) return json({ error: "an/titel fehlen" }, 400);

    // LA DIFFUSION A TOUS LES SALARIES RESTE A LA DISPOSITION — et le controle
    // est ICI, hors du bloc de routage. Ce bloc-la est EXTRAIT de ce fichier
    // et JOUE tel quel par le banc agenten-q21-edge-notify-konto-adresse
    // (`new Function("admin", "an", "json", …)`), qui n injecte pas `absender` :
    // une garde posee dedans y leve un ReferenceError et fait rougir une garde
    // qui n a rien a voir. L egalite ci-dessous a exactement l effet qu aurait
    // eu le prefixe des salaries suivi de l etoile, teste dans la branche ; et
    // le bloc de routage reste une fonction pure de son adresse.
    // (Ne pas recopier ici un litteral de code du bloc : le meme banc juge des
    // POSITIONS par indexOf — une citation en commentaire deplace la mesure.)
    if (an === "ma:*" && absender.role !== "disposition") return json({ error: "Keine Berechtigung" }, 403);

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
      // C15 · E22/38-15 (K1E-03) : `drole` ist ein PARAMETER, kein Filtertext.
      // In den Filter kommt nur ein einzelnes Profil-Token (Buchstaben,
      // Ziffern, `_`, `-`) ; `,` `.` `(` `)` `{` `}` `"` und Leerzeichen können
      // das `or` nicht mehr erweitern, und ein leeres Token (`droles.cs.{}`
      // traf JEDES Dispo-Konto) ist ein Fehler des Absenders wie das nackte `konto:`.
      // Jeder Profilname hat diese Form ; der Client prüft dasselbe Token
      // (notifyForm.js DROLE_TOKEN), mit demselben Wort.
      if (!/^[A-Za-z0-9_-]{1,60}$/.test(drole)) return json({ error: "an: unbekanntes Format" }, 400);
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
        // ABW-NOTIF-FZ-TUEV-DOPPELT-01 — 120 ETAIT UNE SECONDE REGLE POUR LA
        // MEME CLEF. `glocke_senden` coupe `quelle_id` a 160
        // (20261010110000, l.168) ; ici on coupait a 120. Un avis dont l id
        // depasse 120 recevait donc DEUX clefs differentes selon le chemin,
        // et le `on conflict (empfaenger_id, quelle_id)` ne pouvait plus
        // apparier : la MEME cloche s ecrivait deux fois. Les deux limites
        // sont desormais la meme, et la migration
        // 20261023000000 pose la meme coupe cote serveur pour que la regle
        // vive a un seul endroit meme si un appelant oublie de couper.
        // CODE ECRIT, JAMAIS DEPLOYE.
        p_quelle_id: clean(b?.id).slice(0, 160) || null,
        p_absender: absender.id,
      });
      if (!error) n++;
    }
    return json({ ok: true, empfaenger: n });
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
