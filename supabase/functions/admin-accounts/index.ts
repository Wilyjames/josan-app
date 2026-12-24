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
//   - kontoUmhaengen : relie un compte Mitarbeiter existant à une AUTRE fiche
//                      (D9, 04.11.2026 — décision n°9 du Business-Audit)
//
// AUD-D01-G1-009 (04.11.2026) : chaque écriture réussie laisse sa trace CÔTÉ
// SERVEUR (event_log, domaine « zugaenge ») — voir le bloc g1:kontoSpur. La
// trace écrite jusque-là par le navigateur (logEreignis dans legacy/App.jsx)
// ne couvrait ni setRole/setDroles ni un appel direct à l'API.
//
// verify_jwt=false (déployée ainsi) : la fonction valide ELLE-MÊME le jeton —
// `admin.auth.getUser(jwt)` interroge le service Auth (signature, expiration,
// session) avant tout geste ; sans jeton valide, 401. Vérifié le 04.11.2026.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";   // M12 (03.12) OF-3 : invitations par Microsoft sous auth:einladung_ms_1203 — module chargé à la demande (fin du fichier)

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
const KOERPER_MAX = 256 * 1024;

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
function ursprungErlaubt(origin: string | null): boolean {
  const o = String(origin || "");
  return CORS_URSPRUENGE.includes(o) || /^http:\/\/(localhost|127\.0\.0\.1)(:[0-9]{1,5})?$/.test(o);
}
function corsKoepfe(origin: string | null): Record<string, string> {
  const k: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (ursprungErlaubt(origin)) k["Access-Control-Allow-Origin"] = String(origin);
  return k;
}
async function mitCors(req: Request, behandeln: (req: Request) => Promise<Response>): Promise<Response> {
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
function rechtUrteil(antwort: { data?: unknown; error?: unknown }): boolean {
  return !antwort?.error && antwort?.data === true;
}
// ---- /s2:rechtUrteil

// ---- g1:kontoSpur — AUD-D01-G1-009 (04.11.2026) : LA TRACE SERVEUR D'UN
//  CHANGEMENT DE COMPTE. Pure (sans réseau) : le banc
//  src/__tests__/audit-g1/g1-admin-accounts.test.js la lit dans ce fichier.
//  L'entrée suit la forme que `verlauf_anhaengen` (event_log) exige : id
//  [A-Za-z0-9_-]{4,64}, aktion [A-Za-z0-9_.:-], vorher/nachher en texte. Le
//  mot de passe temporaire n'y entre JAMAIS (seul le geste est tracé).
export const KONTO_SPUR_AKTIONEN: Record<string, string> = {
  invite: "zugang_eingeladen",
  reinvite: "einladung_erneut_gesendet",
  setRole: "rollen_geaendert",
  setDroles: "rollen_geaendert",
  resetPassword: "passwort_zurueckgesetzt",
  setActive: "zugang_aktiviert",
  delete: "zugang_geloescht",
  kontoUmhaengen: "konto_umgehaengt",   // D9 (04.11.2026, décision n°9) : « Konto umhängen »
};
export function kontoSpurEintrag({ action, id, ts, userId, vorher, nachher, details }:
  { action: string; id: string; ts: string; userId: string; vorher?: unknown; nachher?: unknown;
    details?: Record<string, unknown> }) {
  let aktion = KONTO_SPUR_AKTIONEN[action];
  if (!aktion) return null;
  if (action === "setActive" && nachher === "inaktiv") aktion = "zugang_deaktiviert";
  const text = (v: unknown) => (v === undefined || v === null || v === "" ? null
    : String(Array.isArray(v) ? v.join(", ") : v).slice(0, 4000));
  return {
    id: String(id).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64),
    ts, domaene: "zugaenge", aktion,
    ref: JSON.stringify({ userId }),
    vorher: text(vorher), nachher: text(nachher),
    details: { ...(details || {}), quelle: "server", aktion_api: action },
  };
}
// ---- /g1:kontoSpur

// ---- sedge:eingaben — M2.s-edge · 11.11.2026 (v15). Pur (sans réseau) : le
//  banc src/__tests__/m2-s-edge/admin-accounts.test.js le lit dans ce fichier.
//  S-EDGE-08 : LES ENTRÉES SONT JUGÉES AVANT TOUT GESTE. `userId` partait tel
//  quel dans `.eq("id", …)` : une valeur qui n'a pas la forme d'un uuid fait
//  ÉCHOUER la requête (Postgres 22P02), et les gardes d'avant (« la cible
//  porte-t-elle master ? ») lisaient cet échec comme « non ». `aktiv` était
//  lu par `!!aktiv` : le texte "false" ACTIVAIT le compte, un champ oublié le
//  DÉSACTIVAIT. Le mot de passe temporaire n'avait ni type ni borne.
export const FUNKTION_VERSION = "admin-accounts v18 (2026-12-24.1, S2-F3)";
export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const KONTO_ROLLEN: string[] = ["mitarbeiter", "disposition"];
/** Rend null (tout va bien) ou { error, grund } pour un 400. */
export function eingabeFehler(action: string, body: Record<string, unknown>): { error: string; grund: string } | null {
  const b = body || {};
  if (b.userId !== undefined && b.userId !== null && b.userId !== "" && !(typeof b.userId === "string" && UUID_RE.test(b.userId)))
    return { error: "Ungültige userId.", grund: "eingabe_userid" };
  if (action === "setActive" && typeof b.aktiv !== "boolean")
    return { error: "aktiv muss true oder false sein.", grund: "eingabe_aktiv" };
  if (action === "resetPassword" && b.newPassword !== undefined && b.newPassword !== null && b.newPassword !== ""
    && !(typeof b.newPassword === "string" && b.newPassword.length <= 72))
    return { error: "Das Passwort ist ungültig (Text, höchstens 72 Zeichen).", grund: "eingabe_passwort" };
  const einladung = action === "invite";
  if (einladung) {
    // S-EDGE-07 : un compte est Mitarbeiter ou Disposition, rien d'autre.
    if (b.role !== undefined && b.role !== null && b.role !== "" && !KONTO_ROLLEN.includes(String(b.role)))
      return { error: "Unbekannte Kontoart — erlaubt: mitarbeiter, disposition.", grund: "eingabe_role" };
    if (b.mitarbeiter_id !== undefined && b.mitarbeiter_id !== null
      && !((typeof b.mitarbeiter_id === "string" || typeof b.mitarbeiter_id === "number") && String(b.mitarbeiter_id).length <= 120))
      return { error: "Ungültige mitarbeiter_id.", grund: "eingabe_mitarbeiter_id" };
  }
  // S-EDGE-17 (PR-gf-c-03) : l'état d'avant, quand l'écran l'envoie, est une
  // liste de profils (texte court), rien d'autre.
  if (action === "setDroles" && b.vorher_droles !== undefined && b.vorher_droles !== null
    && !(Array.isArray(b.vorher_droles) && b.vorher_droles.length <= 30
      && b.vorher_droles.every((d) => typeof d === "string" && d.length <= 60)))
    return { error: "vorher_droles muss eine Liste von Profilen sein.", grund: "eingabe_vorher_droles" };
  // AUS-05 (audit serveur 11.11.2026) : la Rücksprung-Adresse n'était bornée
  // qu'en longueur ; elle doit désormais viser une origine de l'app — la même
  // liste blanche que le CORS (s2:cors). L'écran envoie `location.origin`.
  if ((action === "invite" || action === "reinvite" || action === "resetPassword")
    && b.redirectTo !== undefined && b.redirectTo !== null
    && !(typeof b.redirectTo === "string" && b.redirectTo.length <= 300 && (b.redirectTo === "" || ruecksprungErlaubt(b.redirectTo))))
    return { error: "Ungültige Rücksprung-Adresse.", grund: "eingabe_redirect" };
  // AUS-05 : l'Akte visée par « Konto umhängen » est un identifiant de fiche
  // (id du magasin, ex. base36, « m01 », « anna-a », ou un uuid) : forme et
  // longueur bornées (≤ 128) avant toute lecture.
  if (action === "kontoUmhaengen" && b.mitarbeiter_id !== undefined && b.mitarbeiter_id !== null
    && !((typeof b.mitarbeiter_id === "string" || typeof b.mitarbeiter_id === "number")
      && AKTE_ID_RE.test(String(b.mitarbeiter_id).trim())))
    return { error: "Ungültige mitarbeiter_id.", grund: "eingabe_mitarbeiter_id" };
  return null;
}
export const AKTE_ID_RE = /^[A-Za-z0-9_.:-]{1,128}$/;
/** AUS-05 : une adresse de retour dont l'origine est dans la liste blanche CORS. */
export function ruecksprungErlaubt(r: string): boolean {
  const s = String(r || "");
  if (ursprungErlaubt(s)) return true;
  const m = /^([a-z][a-z0-9+.-]*:\/\/[^/?#]+)([/?#].*)?$/i.exec(s);
  return !!m && ursprungErlaubt(m[1]);
}
// S-EDGE-10 : UNE PANNE DE BASE EST UN 500 NEUTRE. Le texte brut de Postgres
// (noms de tables, de contraintes, valeurs) partait au navigateur en 400 ;
// il reste au journal du serveur, la réponse nomme seulement le motif.
export function dbFehlerAntwort(wo: string, fehler: { message?: string } | null | undefined) {
  console.error("admin-accounts: Datenbank", wo, String(fehler?.message || fehler || ""));
  return { error: "Datenbankfehler — Details im Server-Protokoll.", grund: "datenbank" };
}
// G38 (12.11.2026, migration 20261111429880, interrupteur konto.eine_fiche_ein_konto) :
// la garde trg_08_g38_eine_fiche_ein_konto refuse en 23505 (hint « akte_hat_konto »)
// un 2e compte actif et ouvert sur une fiche. Ce refus est un MOTIF, pas une panne :
// il rend le même 409 lisible que la vérification de l'edge, au lieu du 500 neutre.
export const AKTE_HAT_KONTO_ANTWORT = { error: "Diese Personalakte hat bereits ein Konto — erst jenes Konto lösen oder löschen.", grund: "akte_hat_konto" };
export function istAkteHatKonto(fehler: { code?: unknown; hint?: unknown } | null | undefined): boolean {
  return !!fehler && String(fehler.code ?? "") === "23505" && String(fehler.hint ?? "") === "akte_hat_konto";
}
// M3 · konto-fix 1208 (G3 · G4 · G10) — UNE FICHE SORTIE NE REÇOIT PAS D'ACCÈS.
// Même règle que la base (s2_profil_ausgetreten, 20261103180310) : fiche vivante,
// et `aktiv = false` OU `austritt` avant aujourd'hui (Europe/Berlin ; le jour de
// sortie est encore un jour de travail). L'invitation, la réactivation et
// « Umhängen » vers une telle fiche ouvraient un compte que la tâche de nuit
// (s2-profil-austritt) refermait le lendemain. Une fiche inconnue de la base
// (pas encore reflétée) ou illisible ne bloque pas : comme avant.
export const AKTE_AUSGETRETEN_ANTWORT = { error: "Diese Personalakte ist deaktiviert oder ausgetreten — erst die Personalakte wieder aktivieren, dann das Konto.", grund: "akte_ausgetreten" };
export function berlinHeute(jetzt: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(jetzt);
}
export function ficheAusgetreten(m: { aktiv?: unknown; austritt?: unknown; deleted_at?: unknown } | null | undefined, heute: string): boolean {
  if (!m || m.deleted_at) return false;
  const aus = String(m.austritt ?? "").slice(0, 10);
  return m.aktiv === false || (/^\d{4}-\d{2}-\d{2}$/.test(aus) && aus < heute);
}
// deno-lint-ignore no-explicit-any
async function akteAusgetreten(admin: any, ref: unknown, uuid: unknown = null): Promise<boolean> {
  let id = typeof uuid === "string" && uuid ? uuid : "";
  const key = String(ref ?? "").trim();
  if (!id && key) {
    const { data } = await admin.rpc("ma_von_source", { p_key: key });
    if (typeof data === "string" && data) id = data;
  }
  if (!id) return false;
  const { data: m, error } = await admin.from("mitarbeiter").select("id,aktiv,austritt,deleted_at").eq("id", id).maybeSingle();
  if (error) { rohImProtokoll("akte/ausgetreten", error); return false; }
  return ficheAusgetreten(m, berlinHeute());
}
// AUS-03 (audit serveur 11.11.2026) : le texte brut d'Auth / de Postgres
// (`error.message`, `roh`) partait encore au client par quelques sorties
// restées hors S-EDGE-10. Il va au journal du serveur ; la réponse porte un
// texte lisible. Le code HTTP de chaque sortie ne change pas.
export function rohImProtokoll(wo: string, fehler: unknown): void {
  const t = fehler && typeof fehler === "object" ? String((fehler as { message?: unknown }).message ?? "") : String(fehler ?? "");
  console.error("admin-accounts:", wo, t);
}
// T23 (12.11.2026) : MESSAGES EN CLAIR, SANS DÉTAIL INTERNE. Le texte brut
// d'Auth ou de Postgres (`roh`, `aufraeumen`, `error: x.message`) partait au
// navigateur ; il reste au journal du serveur. Se pose en tête de la réponse :
// `json({ ...nurProtokoll(wo, fehler), error: "…", grund: "…" }, status)`.
export function nurProtokoll(wo: string, fehler: unknown): Record<string, never> {
  console.error("admin-accounts:", wo, String((fehler as { message?: string } | null)?.message || fehler || ""));
  return {};
}
// ---- /sedge:eingaben

// ---- zero-aus:passwort — AUS-02 (audit serveur 11.11.2026). Pur : le banc
//  src/__tests__/zero-aus-edge-1111/ le joue. La garde A1 ne protège que les
//  comptes master : avec `sonder.vollzugriff` (Geschäftsführung) on posait un
//  mot de passe de son choix sur le compte d'une autre GF ou du Lohn, et on se
//  connectait à sa place. DÉCISION DU PROPRIÉTAIRE (11.11.2026, ~22:05Z) :
//  seul l'Administrateur pose le mot de passe d'un compte GF (chefin) ou Lohn
//  (lohn) ; la GF garde la main sur tous les autres comptes.
//  Derrière l'interrupteur app_config read_from["admin.passwort_nur_rechte"] =
//  "ein" : un compte qui PORTE chefin ou lohn (drole ou droles), confirmé ou non
//  (une invitation en suspens se détourne aussi), exige `rechte.write`.
//  Tout autre compte (Dispo d'un autre profil, Mitarbeiter), ou interrupteur
//  AUS / illisible : comme avant, mot pour mot. Le lien par e-mail (sans
//  newPassword) part à la boîte du titulaire : inchangé.
export const PASSWORT_SCHALTER = "admin.passwort_nur_rechte";
export const PASSWORT_NUR_ADMIN_ROLLEN = ["chefin", "lohn"];
export function passwortTor({ schalterEin, zielGeschuetzt, darfRechte }:
  { schalterEin: boolean; zielGeschuetzt: boolean; darfRechte: boolean }): "ok" | "403" {
  if (!schalterEin || !zielGeschuetzt) return "ok";
  return darfRechte ? "ok" : "403";
}
export function traegtGeschuetztesProfil(z: { drole?: unknown; droles?: unknown } | null | undefined): boolean {
  if (!z) return false;
  const rollen = [z.drole, ...(Array.isArray(z.droles) ? z.droles : [])];
  return rollen.some((r) => typeof r === "string" && PASSWORT_NUR_ADMIN_ROLLEN.includes(r));
}
// ---- /zero-aus:passwort


// ---- g1:listeSpalten — AUD-D01-G1-010/011 (04.11.2026) : la liste ne lit
//  plus `select *` (einstellungen, avatar_*, zuletzt_gesehen_am, dispo_seit
//  de chaque compte partaient vers la Verwaltung). Les colonnes ci-dessous
//  sont celles que lisent l'écran Konten (legacy/App.jsx), la Diagnose
//  (sammler.js rollenFuerDiagnose, gueltigeZieleFuerDiagnose) et kontoDerAdresse.
//  `last_sign_in_at` (Auth) n'est rendu qu'à l'administration.
export const LISTE_SPALTEN = "id,email,role,drole,droles,rolle,aktiv,name,mitarbeiter_id,mitarbeiter_uuid,created_at";
export const AUTH_CACHE_MS = 60_000;
// ---- /g1:listeSpalten

// AUD-D01-G1-010 : la pagination complète d'Auth (alleAuthKonten) coûtait
// 0,5–1 s à CHAQUE ouverture de « Mein Konto » / Diagnose. Elle est gardée
// 60 s dans l'instance (et vidée par toute écriture de compte de la même
// instance). Le seul champ qu'elle nourrit est `confirmed` / last_sign_in_at :
// 60 s de retard sur « invité → actif » est sans conséquence de droit.
// ---- t23:drossel — T23 (12.11.2026) : admin-accounts n'avait aucune limite d'appels.
//  200 appels par compte en 10 minutes (domaine « admin_accounts » de
//  edge_drossel_zaehlen, migration 20261112402160) ; au-delà : 429.
const FENSTER_MS = 10 * 60 * 1000, PLAFOND = 200;
const zaehler = new Map<string, number[]>();
// ---- g6:drossel — AUD-BACK-G6-028 (04.11.2026) : die Grenze gilt je KONTO,
//  nicht je Instanz. Der Zähler lebt in der Base (edge_drossel_zaehlen, nur
//  service_role) ; antwortet sie nicht, gilt wie bisher die Map der Instanz.
async function drosselErlaubt(admin: any, uid: string, bereich: string, plafond: number,
  lokal: Map<string, number[]>, jetzt: number, fensterMs: number): Promise<boolean> {
  try {
    const { data, error } = await admin.rpc("edge_drossel_zaehlen",
      { p_uid: uid, p_bereich: bereich, p_max: plafond, p_fenster_s: Math.round(fensterMs / 1000) });
    if (!error && typeof data === "boolean") return data;
  } catch { /* Netz : lokale Drossel */ }
  const spur = (lokal.get(uid) || []).filter((t) => jetzt - t < fensterMs);
  if (spur.length >= plafond) return false;
  spur.push(jetzt); lokal.set(uid, spur);
  return true;
}
// ---- /g6:drossel

let authCache: { am: number; konten: Array<Record<string, unknown>> } | null = null;
function authCacheLeeren() { authCache = null; }

const behandeln = async (req: Request): Promise<Response> => {
  // AUD-D01-G1-007 (04.11.2026) : le refus était en français (« POST attendu »).
  if (req.method !== "POST") return json({ error: "Nur POST erlaubt" }, 405);

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false }, global: { fetch: fetchMitFrist } });

    // 1) Authentifier l'appelant à partir de son jeton
    const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
    if (!jwt) return json({ error: "Nicht angemeldet" }, 401);
    const { data: u, error: uErr } = await admin.auth.getUser(jwt);
    if (uErr || !u?.user) return json({ error: "Nicht angemeldet" }, 401);
    if (!(await drosselErlaubt(admin, u.user.id, "admin_accounts", PLAFOND, zaehler, Date.now(), FENSTER_MS)))
      return json({ error: "Zu viele Anfragen — bitte einige Minuten warten und erneut versuchen.", grund: "zu_viele_anfragen" }, 429);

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
    // AUD-D01-G1-010 (04.11.2026) : les trois questions de droit partaient
    // L'UNE APRÈS L'AUTRE (3 allers-retours de 150–400 ms avant le premier
    // geste). Elles sont indépendantes : on les pose ensemble (body lu d'abord,
    // sa valeur décide lesquelles sont posées). Chaque réponse garde son sens.
    const gelesen = await koerperLesen(req, KOERPER_MAX);
    if (gelesen.zuGross) return json({ error: "Anfrage zu groß.", grund: "zu_gross" }, 413);
    const bodyRoh = gelesen.wert ?? {};
    // S-EDGE-08 : un corps qui n'est pas un objet (null, tableau, texte) n'est
    // pas lu champ par champ — `null.action` tombait en 500.
    const body = bodyRoh && typeof bodyRoh === "object" && !Array.isArray(bodyRoh) ? bodyRoh : {};
    const action = body.action as string;
    const istDispo = prof?.role === "disposition";
    const EINLADE_AKTIONEN = ["list", "invite", "reinvite"];
    const EINLADE_ROLLEN = ["master", "chefin", "verwaltung"];
    const [rechtVoll, rechtEinladen, rechtDiagnose] = await Promise.all([
      ichBinAktiv && istDispo ? rechtFuer("sonder.vollzugriff", meineRollen.some((r) => r === "master" || r === "chefin")) : false,
      istDispo && EINLADE_AKTIONEN.includes(action)
        ? rechtFuer("sonder.mitarbeiter_einladen", meineRollen.some((r) => r && EINLADE_ROLLEN.includes(r))) : false,
      LESE_AKTIONEN.includes(action) && istDispo ? rechtFuer("ansicht.diagnose", meineRollen.some((r) => r === "master")) : false,
    ]);
    const isAdmin = ichBinAktiv && rechtVoll;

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
    // (body, action, EINLADE_AKTIONEN et EINLADE_ROLLEN sont lus plus haut :
    //  AUD-D01-G1-010, les questions de droit partent ensemble.)
    const darfEinladen = istDispo && EINLADE_AKTIONEN.includes(action) && rechtEinladen;
    // n°2 : la porte etroite de la Verwaltung juge la meme chose — un compte
    // desactive n'invite pas davantage qu'il n'administre.
    if (!ichBinAktiv) return json({ error: "Dieses Konto ist deaktiviert." }, 403);
    // r33 · Etappe 3 (Koordination, Entscheid a) — QM LIEST, SCHREIBT NICHT.
    // System-Health (DiagnoseView) liest die Zugangsliste; QM hat die Ansicht
    // seit 20261028030300 („alles lesend“) und bekam hier 403. Die LESENDE
    // Aktion öffnet sich über das bestehende Recht `ansicht.diagnose`
    // (Administrator, QM) — NICHT über `ansicht.konto`, das jedes Dispo-Profil
    // trägt. Jede schreibende Aktion bleibt bei isAdmin / der Verwaltungs-Tür.
    const darfLesen = LESE_AKTIONEN.includes(action) && istDispo && rechtDiagnose;
    // AUD-D01-G1-004 (04.11.2026) : le refus RENDAIT au client le rôle, le
    // drole et l'UUID Auth de l'appelant. Ils restent au journal du serveur
    // (pour qui cherche) ; la réponse nomme le motif, pas la personne.
    if (kontoTor({ action, isAdmin, darfEinladen, darfLesen }) !== "ok") {
      console.warn("admin-accounts: verweigert", { action, role: prof?.role ?? null, drole: prof?.drole ?? null, uid: u.user.id });
      return json({ error: "Keine Berechtigung", grund: "rolle" }, 403);
    }
    // S-EDGE-08 (11.11.2026) : les entrées, APRÈS la porte (un appelant sans
    // droit n'apprend rien de la forme attendue), AVANT toute lecture ciblée.
    {
      const ef = eingabeFehler(action, body);
      if (ef) return json(ef, 400);
    }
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
      const nachher = (action === "setRole" ? [body.drole] : action === "setDroles" ? (Array.isArray(body.droles) ? body.droles : []) : [body.drole, ...(Array.isArray(body.droles) ? body.droles : [])]).includes("master"); // LOT L 11.11.2026 : jugé sur ce que le geste ÉCRIT (setRole écrit drole, setDroles écrit droles) — un champ leurre ne maquille plus un retrait de master
      let vorher = false;
      if (body.userId) {
        const { data: z } = await admin.from("profiles").select("drole,droles").eq("id", body.userId).maybeSingle();
        vorher = [z?.drole, ...(Array.isArray(z?.droles) ? z.droles : [])].includes("master");
      }
      if (nachher !== vorher && !(await rechtFuer("rechte.write", meineRollen.includes("master"))))
        return json({ error: "Die Rolle Administrator vergibt und entzieht nur der Administrator.", grund: "nur_administrator" }, 403);
    }

    // ============================================================
    //  AUDIT-DROITS A1 (06.11.2026) — LA MÊME DÉCISION, POUR LE COMPTE LUI-MÊME.
    //  Sans cette garde, la Geschäftsführung (sans rechte.write) posait un mot
    //  de passe de son choix sur le compte Administrator, se connectait avec,
    //  et portait rechte.write ; ou elle le désactivait / le supprimait. Quand
    //  la CIBLE porte master, resetPassword, setActive et delete exigent
    //  rechte.write. resetPassword par e-mail seul : le compte est résolu par
    //  l'e-mail (normalisé, comparé à tous les profils) AVANT le test.
    // ============================================================
    if (action === "resetPassword" || action === "setActive" || action === "delete") {
      let ziele: any[] = [];
      if (body.userId) {
        const { data: z } = await admin.from("profiles").select("id,drole,droles").eq("id", body.userId).maybeSingle();
        if (z) ziele = [z];
      } if (action === "resetPassword" && normalizeEmail(body.email) && !(body.userId && body.newPassword)) { // LOT L 11.11.2026 : ohne newPassword geht der Link an body.email — DIESES Konto wird beurteilt, auch wenn eine (andere) userId mitkommt
        const gesucht = normalizeEmail(body.email);
        const { data: alle } = await admin.from("profiles").select("id,email,drole,droles");
        ziele = ziele.concat((Array.isArray(alle) ? alle : []).filter((p: any) => normalizeEmail(p?.email) === gesucht));
      }
      // Verdict A1, remarque (1) : la cible est aussi jugée par le serveur
      // (hat_recht_fuer(<cible>, 'rechte.write')), pas seulement par drole/droles
      // — une ligne ancienne rolle=administrator sans drole=master n'échappe
      // plus. Une erreur de cette question compte comme « master » (refus).
      let zielMaster = ziele.some((z: any) => [z?.drole, ...(Array.isArray(z?.droles) ? z.droles : [])].includes("master"));
      for (const z of ziele) {
        if (zielMaster || !z?.id) break;
        const antwort = await admin.rpc("hat_recht_fuer", { p_uid: z.id, p_recht: "rechte.write" });
        if (antwort?.error || antwort?.data === true) zielMaster = true;
      }
      if (zielMaster && !(await rechtFuer("rechte.write", meineRollen.includes("master"))))
        return json({ error: "Das Konto des Administrators verwaltet nur der Administrator.", grund: "nur_administrator" }, 403);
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
      // 01.10.2026 (Wortlaut 328, capture de Proprietaire 19h13 : « Unbekannte
      // Rolle: qm ») : + "qm". TROISIÈME fois que cette liste manque un profil.
      // QM1 avait posé l'enum, `rolle_aus_drole` et roles.js, pas cette liste.
      // Le banc `admin-accounts-rollen-liste` la compare désormais à
      // DROLE_ORDER : un profil ajouté à roles.js sans elle rougit.
      "qm",
    ];

    // AUD-D01-G1-009 (04.11.2026) — LA TRACE SERVEUR. `verlauf_anhaengen` lit
    // l'auteur dans `auth.uid()` : on l'appelle donc AU NOM de l'appelant
    // (clé publique + SON jeton), jamais en service_role (qui n'a pas d'uid et
    // signerait « personne »). Le geste est déjà fait quand la trace part :
    // un échec de trace ne le défait pas, mais il se DIT (journal serveur +
    // `spur: false` dans la réponse), au lieu de se taire.
    const spuren = async (eintrag: ReturnType<typeof kontoSpurEintrag>): Promise<boolean> => {
      authCacheLeeren();
      if (!eintrag) return false;
      try {
        const alsAufrufer = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY")!, {
          auth: { persistSession: false }, global: { fetch: fetchMitFrist, headers: { Authorization: `Bearer ${jwt}` } },
        });
        const { error } = await alsAufrufer.rpc("verlauf_anhaengen", { p_eintraege: [eintrag] });
        if (error) { console.error("admin-accounts: Spur fehlgeschlagen", { aktion: eintrag.aktion, fehler: error.message }); return false; }
        return true;
      } catch (e) {
        console.error("admin-accounts: Spur fehlgeschlagen", { aktion: eintrag.aktion, fehler: String((e as Error)?.message || e) });
        return false;
      }
    };
    const spur = (action: string, userId: string, vorher?: unknown, nachher?: unknown, details?: Record<string, unknown>) =>
      spuren(kontoSpurEintrag({ action, id: "srv-" + crypto.randomUUID(), ts: new Date().toISOString(), userId, vorher, nachher, details }));

    // --- LISTE ---
    if (action === "list") {
      // AUD-D01-G1-010/011 (04.11.2026) : colonnes nommées (LISTE_SPALTEN) et
      // les deux lectures EN MÊME TEMPS (profiles ‖ Auth, celle-ci gardée 60 s).
      const authLesen = (async () => {
        if (authCache && Date.now() - authCache.am < AUTH_CACHE_MS) return authCache.konten;
        const konten = await alleAuthKonten(admin);
        authCache = { am: Date.now(), konten };
        return konten;
      })();
      authLesen.catch(() => {});   // l'échec est lu plus bas ; pas de rejet orphelin
      const { data, error } = await admin.from("profiles").select(LISTE_SPALTEN).order("created_at", { ascending: true });
      if (error) return json(dbFehlerAntwort("list", error), 500);
      // Statut de confirmation (invité / actif) — résilient si listUsers échoue
      let byId = new Map();
      let authUnvollstaendig = false;
      try {
        byId = new Map((await authLesen).map((x) => [x.id, x]));
      } catch (_) { authUnvollstaendig = true; /* on renvoie quand même les comptes */ }
      const rows = (data || []).map((p) => {
        const au = byId.get(p.id);
        const zeile: Record<string, unknown> = { ...p, confirmed: !!au?.email_confirmed_at };
        if (isAdmin) zeile.last_sign_in_at = au?.last_sign_in_at || null;
        return zeile;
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

      // ============================================================
      //  AUDIT-DROITS A5 ① (06.11.2026) — PAS DE SECOND COMPTE SUR UNE FICHE
      //  DÉJÀ OUVERTE. La porte étroite de la Verwaltung (« inviter les
      //  Mitarbeiter ») acceptait n'importe quel mitarbeiter_id, même celui
      //  d'une fiche dont le compte est CONFIRMÉ : le second compte, une
      //  adresse au choix de l'invitant, devenait le salarié. Même règle que
      //  kontoUmhaengen (409 « akte_hat_konto ») : la fiche est cherchée par
      //  son id KV et par son uuid v2 (ma_von_source). Restent permis : la
      //  même adresse (réinvitation) et les comptes JAMAIS ouverts, que le
      //  remplacement plus bas (`ersetzt`) retire déjà. Décision : un compte
      //  ouvert puis DÉSACTIVÉ bloque aussi (on le réactive par setActive ;
      //  sinon la réactivation referait le doublon).
      // ============================================================
      if (role === "mitarbeiter" && mitarbeiter_id) {
        const akte = String(mitarbeiter_id).trim();
        const { data: perId, error: idFehler } = await admin.from("profiles").select("id,email").eq("mitarbeiter_id", akte);
        if (idFehler) return json(dbFehlerAntwort("invite/akte", idFehler), 500);
        let perUuid: { id: string; email?: string }[] = [];
        const { data: akteUuid } = await admin.rpc("ma_von_source", { p_key: akte });
        if (typeof akteUuid === "string" && akteUuid) {
          const { data: d, error: uFehler } = await admin.from("profiles").select("id,email").eq("mitarbeiter_uuid", akteUuid);
          if (uFehler) return json(dbFehlerAntwort("invite/akte-uuid", uFehler), 500);
          perUuid = d || [];
        }
        const gesehen = new Set<string>();
        for (const alt of [...(perId || []), ...perUuid]) {
          if (!alt?.id || gesehen.has(alt.id)) continue;
          gesehen.add(alt.id);
          if (normalizeEmail(alt.email) === email) continue;
          const { data: au } = await admin.auth.admin.getUserById(alt.id);
          if (au?.user && !au.user.email_confirmed_at && !au.user.last_sign_in_at) continue;
          return json({ error: "Diese Personalakte hat bereits ein Konto — erst jenes Konto lösen oder löschen.",
            grund: "akte_hat_konto" }, 409);
        }
      }

      // M3 konto-fix 1208 (G3) : une fiche sortie ou désactivée ne reçoit pas de compte.
      if (role === "mitarbeiter" && mitarbeiter_id && await akteAusgetreten(admin, mitarbeiter_id))
        return json(AKTE_AUSGETRETEN_ANTWORT, 409);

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
        if (linkErr || !link?.user) {
          if (linkErr) rohImProtokoll("invite/generateLink", linkErr);   // AUS-03 + T23 : brut au journal seulement
          return json({ error: "Einladung nicht erzeugt (Details im Server-Protokoll).", grund: "unbekannt" }, 400);
        }
        inv = { user: { id: link.user.id } };
      } else {
        // Envoie l'e-mail d'invitation + crée l'utilisateur (sans mot de passe)
        const { data: gesendet, error: invErr } = await einladungOderSupabase(admin, "invite", "einladung", email, redirectTo, () => admin.auth.admin.inviteUserByEmail(email, redirectTo ? { redirectTo } : undefined));   // OF-3 : AUS = l'appel d'hier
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
        //      suite : elle est TEMPORAIRE, et c'est le cas de Proprietaire ;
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
        if (invErr) { if (msFehlgeschlagen(invErr)) return msFehlerAntwort();   // OF-3 : échec Graph visible, pas de repli
          const roh = String(invErr.message || "");
          const status = (invErr as { status?: number }).status || 0;
          const istLimit = status === 429 || /rate limit|too many/i.test(roh);
          const istDoppelt = status === 422 || /already (been )?registered|already exists/i.test(roh);
          // T23 : le texte brut d'Auth reste au journal du serveur, jamais dans la réponse.
          console.error("admin-accounts: invite abgelehnt", status, roh);
          if (istLimit)
            return json({ error: "Das Versand-Limit für Einladungs-E-Mails ist erreicht. Die bereits verschickten Einladungen sind unterwegs; die übrigen bitte später erneut senden.",
              grund: "versand_limit" }, 429);
          if (istDoppelt)
            return json({ error: "Für diese E-Mail besteht schon ein Konto. Eine zweite Einladung legt keines an: Ist es deaktiviert oder hängt es an einer anderen (oder gelöschten) Personalakte, bitte in der Kontenliste „Umhängen“ bzw. „Aktivieren“ verwenden; wartet es noch auf die erste Anmeldung, „Erneut senden“.",
              grund: "konto_besteht" }, 409);   // M3 konto-fix 1208 (G6) : « erneut senden » seul menait dans l'impasse (compte d'un sorti, Wiedereintritt)
          const versand = versandAntwort(invErr, "invite");   // P6 23.12
          if (versand) return versand;
          return json({ error: "Der Anmeldedienst hat die Einladung abgelehnt — bitte die E-Mail-Adresse prüfen und später erneut versuchen (Details im Server-Protokoll).",
            grund: "unbekannt" }, 400);
        }
        inv = gesendet;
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
      //
      //  M3 konto-fix 1208 (B1) — CE RETRAIT PASSE AVANT L'ÉCRITURE DU PROFIL.
      //  Il venait après : le déclencheur trg_06 (profil_mitarbeiter_ziel) voyait
      //  encore l'ancien compte sur la fiche et laissait mitarbeiter_uuid NULL, et
      //  rien ne le reposait ensuite (supprimer un profil ne relance pas le lien).
      //  Le compte de l'adresse corrigée n'était jamais relié côté serveur.
      //  Le nouvel utilisateur Auth existe déjà (son id est exclu ci-dessous).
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
      // Crée/actualise la ligne profiles (rôle porté par le compte)
      // S-EDGE-07 (11.11.2026) — UN COMPTE MITARBEITER NE PORTE PAS DE PROFIL
      // DISPO. `drole` s'écrivait tel quel, quel que soit `role` : la porte
      // étroite de la Verwaltung (Wortlaut 390 : « SEULEMENT LES MITARBEITER,
      // PAS LES GÉRANTS DES PROFILS ») posait donc `drole: "chefin"` sur un
      // compte Mitarbeiter. Le serveur ne lui donne aucun droit aujourd'hui
      // (rollen_von rend « mitarbeiter »), mais la ligne dormait avec un
      // profil de direction, à un changement de `role` de le devenir.
      const droleGeschrieben = role === "disposition" ? (drole || null) : null;
      const { error: pErr } = await admin.from("profiles").upsert({
        id: inv!.user.id, email, role, drole: droleGeschrieben,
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
        rohImProtokoll("invite/profil", pErr);
        const { error: wegFehler } = await admin.auth.admin.deleteUser(inv!.user.id);
        // M3 konto-fix 1208 (B1) : un 23505 (index unique, garde G38) est un MOTIF —
        // la fiche a déjà un compte — pas un « profil abgelehnt » muet. Le compte neuf est repris de même.
        if (String((pErr as { code?: unknown }).code ?? "") === "23505" && !wegFehler)
          return json({ ...AKTE_HAT_KONTO_ANTWORT, zurueckgenommen: true }, 409);
        // T23 : le texte brut de Postgres / d'Auth reste au journal du serveur.
        console.error("admin-accounts: invite/profil", String(pErr.message || ""), wegFehler ? String(wegFehler.message || "") : "");
        if (wegFehler)
          return json({ error: "Das Profil wurde abgelehnt und das neue Anmeldekonto konnte nicht zurückgenommen werden — bitte den Betreiber informieren (Details im Server-Protokoll).",
            grund: "konto_ohne_profil", userId: inv!.user.id }, 500);
        return json({ error: "Das Profil wurde abgelehnt — die Einladung ist zurückgenommen (Details im Server-Protokoll).",
          grund: "profil_abgelehnt", zurueckgenommen: true }, 400);
      }
      const recipientDomain = email.split("@")[1];
      console.info("Invitation handed to Supabase Auth", { recipientDomain, userId: inv!.user.id, ersetzt });
      const gespurt = await spur("invite", inv!.user.id, null, role === "disposition" ? drole : role,
        { email, rolle: role, drole: droleGeschrieben, mitarbeiter_id: mitarbeiter_id || null, ersetzt, ...(body.sammel === true ? { sammel: true } : {}) });   // AUD-D01-G1-009 (04.11.2026, lot appjsx) : la série « Alle einladen » se dit au Verlauf, comme la trace client qu'elle remplace
      return json({
        ok: true, spur: gespurt,
        userId: inv!.user.id,
        email,
        recipientDomain,
        invitedAt: new Date().toISOString(),
        delivery: ohneMail ? "nicht_gesendet_testadresse" : (inv && MS_ZUGESTELLT.has(inv) ? "ms_graph" : "smtp_accepted"),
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
      // S-EDGE-09 (11.11.2026) — LE RENVOI NE LIT PLUS TOUTE LA MAISON. Chaque
      // renvoi tournait TOUTES les pages d'Auth (200 comptes complets par
      // page) pour en trouver UN ; la série « Alle einladen » le refaisait à
      // chaque adresse. Le compte est d'abord cherché par son profil (une
      // ligne) puis lu chez Auth par son id (un compte). Sans profil à cette
      // adresse (compte Auth orphelin), l'ancienne lecture complète reste.
      let vorhanden: Record<string, unknown> | undefined;
      {
        const muster = email.replace(/[\\%_]/g, "\\$&");
        const { data: perMail, error: mailFehler } = await admin.from("profiles").select("id,email").ilike("email", muster).limit(5);
        for (const p of (mailFehler ? [] : perMail || []) as { id: string; email?: string }[]) {
          if (normalizeEmail(p.email) !== email) continue;
          const { data: au } = await admin.auth.admin.getUserById(p.id);
          if (au?.user && normalizeEmail((au.user as { email?: string }).email) === email) { vorhanden = au.user as Record<string, unknown>; break; }
        }
      }
      if (!vorhanden) {
        let liste: Array<Record<string, unknown>>;
        try { liste = await alleAuthKonten(admin); }
        catch (e) {
          console.error("admin-accounts: Auth unlesbar", String((e as Error)?.message || e));
          return json({ error: "Der Anmeldedienst ist nicht lesbar — bitte später erneut senden.", grund: "auth_unlesbar" }, 502);
        }
        vorhanden = liste.find((x) => normalizeEmail(x.email) === email);
      }
      if (!vorhanden) return json({ error: "Kein Konto zu dieser E-Mail — bitte normal einladen.", grund: "kein_konto" }, 404);
      if (vorhanden.email_confirmed_at)
        return json({ error: "Dieses Konto ist bereits aktiv — eine Einladung erneut zu senden ändert nichts.", grund: "schon_aktiv" }, 409);
      const { error: rErr, ms: rMs } = await einladungOderSupabase(admin, "recovery", "einladung", email, redirectTo, () => admin.auth.resetPasswordForEmail(email,
        redirectTo ? { redirectTo } : undefined));
      if (rErr) { if (msFehlgeschlagen(rErr)) return msFehlerAntwort();   // OF-3 : échec Graph visible, pas de repli
        const roh = String(rErr.message || "");
        const status = (rErr as { status?: number }).status || 0;
        console.error("admin-accounts: reinvite abgelehnt", status, roh);   // T23 : le texte brut reste au journal
        if (status === 429 || /rate limit|too many/i.test(roh))
          return json({ error: "Das Versand-Limit für E-Mails ist erreicht. Bitte später erneut senden.",
            grund: "versand_limit" }, 429);
        const versand = versandAntwort(rErr, "link");   // P6 23.12
        if (versand) return versand;
        return json({ error: "Der Anmeldedienst hat die E-Mail abgelehnt — bitte die Adresse prüfen und später erneut senden (Details im Server-Protokoll).",
          grund: "unbekannt" }, 400);
      }
      console.info("Re-invitation handed to Supabase Auth", { recipientDomain: email.split("@")[1], userId: vorhanden.id });
      const gespurt = await spur("reinvite", String(vorhanden.id), null, null, { email, ...(body.sammel === true ? { sammel: true } : {}) });
      return json({ ok: true, spur: gespurt, userId: vorhanden.id, email, delivery: rMs ? "ms_graph" : "smtp_accepted", art: "passwort_link" });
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
        .select("role,mitarbeiter_id,drole,droles,email").eq("id", userId).maybeSingle();
      if (zielFehler) return json(dbFehlerAntwort("setRole/ziel", zielFehler), 500);
      if (!ziel) return json({ error: "Kein Konto zu dieser userId.", grund: "kein_konto" }, 404);
      if (ziel.role !== "disposition")
        return json({ error: "Dieses Konto ist kein Dispositions-Zugang: eine Rolle wird hier geändert, nicht vergeben.",
          grund: "kein_dispo_konto" }, 409);
      // On aligne aussi droles sur le rôle unique (cohérence multi-profils).
      const { error } = await admin.from("profiles").update({ role: "disposition", drole, droles: [drole] }).eq("id", userId);
      if (error) return json(dbFehlerAntwort("setRole", error), 500);
      const gespurt = await spur("setRole", userId,
        Array.isArray(ziel.droles) && ziel.droles.length ? ziel.droles : ziel.drole, [drole], { email: ziel.email || "" });
      return json({ ok: true, spur: gespurt });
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
      // AUD-D01-G1-009 : l'état d'AVANT est lu pour la trace (et un id inconnu
      // répond 404 comme setRole, au lieu d'un « ok » sur zéro ligne).
      const { data: vorZiel } = await admin.from("profiles").select("role,drole,droles,email").eq("id", userId).maybeSingle();
      if (!vorZiel) return json({ error: "Kein Konto zu dieser userId.", grund: "kein_konto" }, 404);
      // AUDIT2 SERVEUR EDGE-1 (10.11.2026) — LA JUMELLE DE BUGS-947 n°24. `setRole`
      // refuse depuis longtemps de faire NAÎTRE un accès Disposition ; `setDroles`
      // (le geste que l'écran « Rollen » envoie) imposait toujours
      // `role: "disposition"` sans lire le rôle actuel : un compte Mitarbeiter
      // devenait Disposition par un seul appel, sans passer par `invite` et ses
      // gardes. Même refus, même code que setRole.
      if (vorZiel.role !== "disposition")
        return json({ error: "Dieses Konto ist kein Dispositions-Zugang: Rollen werden hier geändert, nicht vergeben.",
          grund: "kein_dispo_konto" }, 409);
      // M2.s-edge · 11.11.2026 · S-EDGE-17 (= PR-gf-c-03, M2.p-gf-c) — UN PROFIL
      // AJOUTÉ PAR UN AUTRE ADMIN N'EST PLUS EFFACÉ SANS LE SAVOIR. L'écran
      // envoie la liste ENTIÈRE ; écrite sans regarder l'état d'avant, elle
      // effaçait un profil posé entre-temps par un collègue. Quand l'appel
      // porte `vorher_droles` (la liste que l'écran a montrée), elle est
      // comparée EN ENSEMBLE à l'état lu ; différente → 409 « veraltet »
      // (modèle kontoUmhaengen). Sans `vorher_droles` (l'écran d'aujourd'hui) :
      // rien ne change.
      if (Array.isArray(body.vorher_droles)) {
        const ist = new Set((Array.isArray(vorZiel.droles) && vorZiel.droles.length ? vorZiel.droles : [vorZiel.drole])
          .filter(Boolean).map(String));
        const gesehen = new Set((body.vorher_droles as string[]).filter(Boolean).map(String));
        if (ist.size !== gesehen.size || [...ist].some((d) => !gesehen.has(d)))
          return json({ error: "Die Rollen dieses Kontos wurden inzwischen geändert — bitte die Liste neu laden.",
            grund: "veraltet" }, 409);
      }
      const { error } = await admin.from("profiles")
        .update({ role: "disposition", drole: primary, droles: uniq }).eq("id", userId);
      if (error) return json(dbFehlerAntwort("setDroles", error), 500);
      const gespurt = await spur("setDroles", userId,
        Array.isArray(vorZiel.droles) && vorZiel.droles.length ? vorZiel.droles : vorZiel.drole, uniq, { email: vorZiel.email || "" });
      return json({ ok: true, spur: gespurt });
    }

    // --- RÉINITIALISATION MOT DE PASSE ---
    // Priorité : l'admin fixe directement un mot de passe temporaire (sans e-mail, non
    // limité par le quota). Repli : e-mail de réinitialisation si seulement l'e-mail est fourni.
    if (action === "resetPassword") {
      const { userId, newPassword, email, redirectTo } = body;
      if (userId && newPassword) {
        // Ce chemin administrateur sert aussi de secours lorsqu'un serveur destinataire
        // bloque l'invitation : le compte devient alors immédiatement utilisable.
        // AUS-02 (zero-aus:passwort) : l'interrupteur est lu à chaque appel ;
        // une lecture qui échoue = AUS (comme avant).
        let schalterEin = false;
        try {
          const { data: cfg } = await admin.from("app_config").select("value").eq("key", "read_from").maybeSingle();
          schalterEin = (cfg?.value as Record<string, unknown> | null)?.[PASSWORT_SCHALTER] === "ein";
        } catch { /* AUS : wie bisher */ }
        if (schalterEin) {
          // Une fiche illisible compte comme protégée (refus plutôt que repli ouvert).
          const { data: zp, error: zpErr } = await admin.from("profiles").select("drole,droles").eq("id", userId).maybeSingle();
          const zielGeschuetzt = !!zpErr || traegtGeschuetztesProfil(zp);
          const darfRechte = zielGeschuetzt ? await rechtFuer("rechte.write", meineRollen.includes("master")) : false;
          if (passwortTor({ schalterEin, zielGeschuetzt, darfRechte }) !== "ok") {
            console.warn("admin-accounts: Passwort verweigert", { uid: u.user.id, ziel: userId, grund: "passwort_nur_rechte" });
            return json({ error: "Das Passwort eines Geschäftsführungs- oder Lohn-Kontos setzt nur der Administrator.", grund: "passwort_nur_rechte" }, 403);
          }
        }
        const { error } = await admin.auth.admin.updateUserById(userId, {
          password: newPassword,
          email_confirm: true,
        });
        if (error) {
          console.error("admin-accounts: resetPassword/temp", String(error.message || ""));   // T23
          return json({ error: "Das Passwort wurde vom Anmeldedienst abgelehnt — bitte ein längeres oder anderes Passwort wählen (Details im Server-Protokoll).",
            grund: "passwort_abgelehnt" }, 400);
        }
        // Le GESTE est tracé, jamais le mot de passe.
        const gespurt = await spur("resetPassword", userId, null, null, { art: "temporaeres_passwort" });
        return json({ ok: true, loginReady: true, spur: gespurt });
      }
      const normalizedEmail = normalizeEmail(email);
      if (!normalizedEmail) return json({ error: "userId+newPassword oder email erforderlich" }, 400);
      if (!isValidEmail(normalizedEmail)) return json({ error: "Ungültige E-Mail-Adresse" }, 400);
      const { error, ms: pMs } = await einladungOderSupabase(admin, "recovery", "passwort", normalizedEmail, redirectTo, () => admin.auth.resetPasswordForEmail(normalizedEmail, redirectTo ? { redirectTo } : undefined));
      if (error) { if (msFehlgeschlagen(error)) return msFehlerAntwort();   // OF-3 : échec Graph visible, pas de repli
        console.error("admin-accounts: resetPassword/mail", String(error.message || ""));   // T23
        const versand = versandAntwort(error, "link");   // P6 23.12
        if (versand) return versand;
        return json({ error: "Die E-Mail zum Zurücksetzen wurde nicht verschickt — bitte später erneut versuchen (Details im Server-Protokoll).",
          grund: "unbekannt" }, 400);
      }
      const gespurt = await spur("resetPassword", "", null, null, { art: "passwort_link", email: normalizedEmail });
      return json({ ok: true, email: normalizedEmail, delivery: pMs ? "ms_graph" : "smtp_accepted", spur: gespurt });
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
      // AUD-D01-G1-005 (04.11.2026) : un id inconnu répondait 200 {ok:true}
      // (update sur zéro ligne) et l'écran annonçait un succès. On rend les
      // lignes écrites ; aucune → 404, comme setRole.
      const { data: vorKonto } = await admin.from("profiles").select("aktiv,email,mitarbeiter_id,mitarbeiter_uuid").eq("id", userId).maybeSingle();
      // M3 konto-fix 1208 (G4) : réactiver le compte d'une fiche sortie le rouvrait
      // jusqu'à la tâche de nuit s2. Les comptes de test sont exclus comme en base.
      if (aktiv === true && vorKonto && !String(vorKonto.email || "").toLowerCase().endsWith("@josan-test.invalid")
        && await akteAusgetreten(admin, vorKonto.mitarbeiter_id, vorKonto.mitarbeiter_uuid))
        return json(AKTE_AUSGETRETEN_ANTWORT, 409);
      const { data: geschrieben, error } = await admin.from("profiles").update({ aktiv: aktiv === true }).eq("id", userId).select("id");
      if (istAkteHatKonto(error)) return json(AKTE_HAT_KONTO_ANTWORT, 409);   // G38 : refus de la garde 429880
      if (error) return json(dbFehlerAntwort("setActive", error), 500);
      if (!Array.isArray(geschrieben) || geschrieben.length === 0)
        return json({ error: "Kein Konto zu dieser userId.", grund: "kein_konto" }, 404);
      const gespurt = await spur("setActive", userId, vorKonto?.aktiv === false ? "inaktiv" : "aktiv",
        aktiv ? "aktiv" : "inaktiv", { email: vorKonto?.email || "" });
      return json({ ok: true, spur: gespurt });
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
      // DISAIT « ok ». Un compte dont la suppression echoue etait rapporte
      // comme supprime : l'ecran retirait la ligne, et l'acces restait ouvert.
      //
      // AUD-D01-G1-006 (04.11.2026) — L'ORDRE EST RETOURNÉ, ET LE MESSAGE EST
      // ALLEMAND. Avant : `profiles` d'abord, Auth ensuite ; quand Auth
      // échouait (id inconnu), la réponse était 400 « User not found »
      // (anglais) avec « profilEntfernt: true » même s'il n'y avait AUCUN
      // profil — et un compte Auth réel pouvait rester sans profil, capable
      // de s'authentifier. Maintenant :
      //   ① on LIT les deux (profil ‖ Auth) : ni l'un ni l'autre → 404 ;
      //   ② Auth est supprimé EN PREMIER (profiles.id → auth.users ON DELETE
      //      CASCADE : le profil part avec lui) ; s'il échoue, rien n'a bougé
      //      (profilEntfernt: false) et on le dit en allemand ;
      //   ③ le profil est ensuite supprimé explicitement (idempotent) ; un
      //      échec ici se dit (grund « profil_rest »).
      const [{ data: profilVorher, error: profilLeseFehler }, { data: authVorher }] = await Promise.all([
        admin.from("profiles").select("id,email,role,drole,droles").eq("id", userId).maybeSingle(),
        admin.auth.admin.getUserById(userId),
      ]);
      if (profilLeseFehler) return json(dbFehlerAntwort("delete/lesen", profilLeseFehler), 500);
      if (!profilVorher && !authVorher?.user)
        return json({ error: "Kein Konto zu dieser userId.", grund: "kein_konto" }, 404);
      if (authVorher?.user) {
        const { error: authFehler } = await admin.auth.admin.deleteUser(userId);
        if (authFehler) rohImProtokoll("delete/auth", authFehler);
        if (authFehler)
          return json({ error: "Das Konto konnte im Anmeldedienst nicht gelöscht werden — es bleibt unverändert.",
            grund: "auth_abgelehnt", profilEntfernt: false }, 400);
      }
      const { error: profilFehler } = await admin.from("profiles").delete().eq("id", userId);
      if (profilFehler) rohImProtokoll("delete/profil", profilFehler);
      if (profilFehler)
        return json({ error: "Das Anmeldekonto ist gelöscht, die Profilzeile aber nicht — bitte erneut löschen.",
          grund: "profil_rest", authEntfernt: !!authVorher?.user }, 400);
      const weg = profilVorher?.email || String(authVorher?.user?.email || "");
      const gespurt = await spur("delete", userId, weg, null, {
        email: weg,
        rollen: [profilVorher?.drole, ...(Array.isArray(profilVorher?.droles) ? profilVorher.droles : [])].filter(Boolean).join(", "),
        nur_profil: !authVorher?.user, nur_auth: !profilVorher,
      });
      return json({ ok: true, spur: gespurt });
    }

    // ============================================================
    //  D9 (04.11.2026) · DÉCISION n°9 DU BUSINESS-AUDIT — « KONTO UMHÄNGEN ».
    //
    //  Les comptes m01–m11 devaient passer sur des fiches neuves : l'écran ne
    //  savait pas relier un compte EXISTANT à une autre fiche (une seconde
    //  invitation répond 409 « konto_besteht »). Le propriétaire a tranché :
    //  un écran, pas une écriture en base. Ce geste-ci :
    //    · est celui de `setRole` : `isAdmin` seul (kontoTor — la porte
    //      étroite de la Verwaltung ne l'ouvre pas, il n'est pas dans
    //      EINLADE_AKTIONEN) ;
    //    · ne touche QUE `mitarbeiter_id` d'un compte `mitarbeiter` : ni rôle,
    //      ni droit, ni Auth. Le lien v2 (`mitarbeiter_uuid`) suit par le
    //      déclencheur trg_06_mitarbeiter_link (profil_mitarbeiter_ziel) ;
    //    · REFUSE une fiche cible qui a déjà un compte (409 « akte_hat_konto ») :
    //      deux comptes sur une fiche, c'est le cas que P1 (27.10) a dû
    //      trancher à la main ;
    //    · refuse un état d'AVANT périmé (`vorher_mitarbeiter_id`) : la
    //      confirmation a nommé l'ancienne fiche, c'est celle-là qu'on quitte ;
    //    · se trace au Verlauf CÔTÉ SERVEUR, comme les autres (KONTO_SPUR_AKTIONEN).
    // ============================================================
    if (action === "kontoUmhaengen") {
      const { userId } = body;
      const ziel = String(body.mitarbeiter_id ?? "").trim();
      if (!userId || !ziel) return json({ error: "userId und mitarbeiter_id erforderlich" }, 400);
      const { data: konto, error: kontoFehler } = await admin.from("profiles")
        .select("id,role,email,mitarbeiter_id,mitarbeiter_uuid").eq("id", userId).maybeSingle();
      if (kontoFehler) return json(dbFehlerAntwort("kontoUmhaengen/konto", kontoFehler), 500);
      if (!konto) return json({ error: "Kein Konto zu dieser userId.", grund: "kein_konto" }, 404);
      if (konto.role !== "mitarbeiter")
        return json({ error: "Nur ein Mitarbeiter-Konto wird umgehängt — ein Dispositions-Zugang hängt an keiner Personalakte.",
          grund: "kein_ma_konto" }, 409);
      const vorher = String(konto.mitarbeiter_id ?? "").trim();
      if (vorher === ziel) return json({ error: "Das Konto hängt bereits an dieser Personalakte.", grund: "gleiche_akte" }, 409);
      if (body.vorher_mitarbeiter_id !== undefined && String(body.vorher_mitarbeiter_id ?? "").trim() !== vorher)
        return json({ error: "Das Konto wurde inzwischen geändert — bitte die Liste neu laden.", grund: "veraltet" }, 409);
      // La fiche cible a-t-elle déjà un compte ? Par son id KV, et par son
      // uuid v2 quand la base la connaît (ma_von_source, service_role).
      const { data: anderePerId, error: pidFehler } = await admin.from("profiles").select("id")
        .eq("mitarbeiter_id", ziel).neq("id", userId);
      if (pidFehler) return json(dbFehlerAntwort("kontoUmhaengen/akte", pidFehler), 500);
      const { data: zielUuid } = await admin.rpc("ma_von_source", { p_key: ziel });
      let anderePerUuid: unknown[] = [];
      if (typeof zielUuid === "string" && zielUuid) {
        const { data: d, error: puFehler } = await admin.from("profiles").select("id")
          .eq("mitarbeiter_uuid", zielUuid).neq("id", userId);
        if (puFehler) return json(dbFehlerAntwort("kontoUmhaengen/akte-uuid", puFehler), 500);
        anderePerUuid = d || [];
      }
      if ((anderePerId || []).length || anderePerUuid.length)
        return json({ error: "Diese Personalakte hat bereits ein Konto — erst jenes Konto lösen oder löschen.",
          grund: "akte_hat_konto" }, 409);
      // M3 konto-fix 1208 (G10) : comme l'invitation, pas de compte sur une fiche sortie.
      if (await akteAusgetreten(admin, ziel, typeof zielUuid === "string" ? zielUuid : null))
        return json(AKTE_AUSGETRETEN_ANTWORT, 409);
      const { data: geschrieben, error: schreibFehler } = await admin.from("profiles")
        .update({ mitarbeiter_id: ziel }).eq("id", userId).select("id,mitarbeiter_uuid");
      if (istAkteHatKonto(schreibFehler)) return json(AKTE_HAT_KONTO_ANTWORT, 409);   // G38 : refus de la garde 429880
      if (schreibFehler) return json(dbFehlerAntwort("kontoUmhaengen", schreibFehler), 500);
      if (!Array.isArray(geschrieben) || geschrieben.length === 0)
        return json({ error: "Kein Konto zu dieser userId.", grund: "kein_konto" }, 404);
      const name = (v: unknown) => String(v ?? "").trim().slice(0, 120) || null;
      const gespurt = await spur("kontoUmhaengen", userId, vorher || null, ziel, {
        email: konto.email || "", akte_vorher: vorher || null, akte_nachher: ziel,
        akte_vorher_name: name(body.vorher_name), akte_nachher_name: name(body.ziel_name),
      });
      // `verknuepft` : le lien v2 est posé (la fiche existe en base et n'a pas
      // d'autre compte). Faux quand la fiche n'est pas encore en base : le
      // déclencheur trg_96_profil_link la rattrapera à sa naissance.
      return json({ ok: true, spur: gespurt, verknuepft: !!(geschrieben[0] as { mitarbeiter_uuid?: string | null }).mitarbeiter_uuid });
    }

    return json({ error: "Unbekannte Aktion" }, 400);
  } catch (e) {
    // S-EDGE-10 : le texte de l'exception reste au journal du serveur.
    console.error("admin-accounts error:", e);
    return json({ error: "Interner Fehler — Details im Server-Protokoll.", grund: "intern" }, 500);
  }
};

Deno.serve((req) => mitCors(req, behandeln));


// ============================================================
//  M12 (03.12) OF-3 — LE CHEMIN MICROSOFT DES INVITATIONS ET LIENS DE MOT DE PASSE (clé auth:einladung_ms_1203, AUS).
//  einladungOderSupabase : clé ≠ "an", secrets MS absents, pas d'« Absender für Einladungen » prêt (liste ln_mail_absender,
//  Testmail OK, ni inactif ni abwesend), ou la moindre erreur de lecture → `heute()` : l'appel Supabase d'hier, tel quel.
//  Sinon : auth.admin.generateLink (type invite | recovery) crée le lien SANS l'envoyer, puis le modèle (invite.html /
//  reset-password.html) part par Graph /sendMail depuis l'Absender. Rend { data, error, ms } comme l'appel d'hier
//  ({ data, error }) : les réponses et motifs qui suivent ne changent pas. Le lien n'est JAMAIS journalisé ni rendu ;
//  le journal ne reçoit que le code Graph assaini.
//  recovery sur une adresse sans compte : comme resetPasswordForEmail (aucun refus visible), rien ne part.
//  invite dont l'envoi Graph échoue après la naissance du compte : erreur « unbekannt » d'hier ; « Einladung erneut
//  senden » relance l'envoi (même chemin).
// ============================================================
const MS_ZUGESTELLT = new WeakSet<object>();
function msEnv() {
  return { MS_TENANT_ID: Deno.env.get("MS_TENANT_ID") || "", MS_CLIENT_ID: Deno.env.get("MS_CLIENT_ID") || "",
    MS_CLIENT_SECRET: Deno.env.get("MS_CLIENT_SECRET") || "" };
}
// deno-lint-ignore no-explicit-any
async function einladungOderSupabase(admin: any, typ: "invite" | "recovery", art: "einladung" | "passwort", email: string,
  redirectTo: string | undefined, heute: () => Promise<any>): Promise<any> {
  // AUS (clé absente ou ≠ "an") ou lecture impossible : l'appel d'hier, sans charger le module Microsoft
  let an = false;
  try {
    const { data: cfg } = await admin.from("app_config").select("value").eq("key", "read_from").maybeSingle();
    an = (cfg?.value as Record<string, unknown> | null)?.["auth:einladung_ms_1203"] === "an";
  } catch { an = false; }
  if (!an) return await heute();
  // module absent du paquet déployé : rien n'est encore parti → l'appel d'hier (code seul au journal)
  let einladungOderHeute;
  try { ({ einladungOderHeute } = await import("../_shared/einladungMs.js")); }
  catch { console.error("admin-accounts: ms-versand", "modul_fehlt"); return await heute(); }
  const r = await einladungOderHeute({ admin, env: msEnv(), typ, art, email, redirectTo, heute, fetchFn: fetch,
    protokoll: (code: string) => console.error("admin-accounts: ms-versand", code),   // code Graph assaini seulement
    // revue M3 F1 : le compte existait-il avant generateLink(invite) ? (sinon, échec Graph → retiré, aucun orphelin)
    kontoVorhanden: async (e: string) => (await alleAuthKonten(admin)).some((u) => normalizeEmail(u.email) === e) });
  if (r && r.ms && r.data && !r.error) MS_ZUGESTELLT.add(r.data);
  return r;
}

// OF-3 (M3) : un échec Graph sur le chemin Microsoft ne repasse JAMAIS en silence par Supabase/Brevo — l'erreur se voit.
// deno-lint-ignore no-explicit-any
function msFehlgeschlagen(e: any): boolean { return !!e && e.quelle === "ms_versand"; }
function msFehlerAntwort(): Response {
  return json({ error: "Einladung über Microsoft fehlgeschlagen – bitte Absender prüfen", grund: "ms_versand" }, 502);
}

// ============================================================
//  P6 (23.12.2026) — LE MAIL N'EST PAS PARTI : C'EST LE SERVEUR D'ENVOI, PAS L'ADRESSE.
//  Auth rend 500 « Error sending invite/recovery email » quand le SMTP refuse (paquet verrouillé, mot de passe faux).
//  supabase-js JETTE ce texte pour tout 5xx (AuthRetryableFetchError, message « {} ») : seul le STATUT reste.
//  L'écran disait « bitte die E-Mail-Adresse prüfen » : faux. Deux faits, deux motifs :
//   · mail_versand (502) : 500 = Auth a échoué, rien n'est parti (le texte exact : Supabase › Logs › Auth) ;
//   · mail_unklar (504)  : 502, 503, 504, 52x = pas de réponse d'Auth, on ne sait pas.
//  Tout autre refus rend null : la réponse d'hier reste.
// ============================================================
// deno-lint-ignore no-explicit-any
function versandAntwort(e: any, art: "invite" | "link"): Response | null {
  const status = Number(e?.status) || 0;
  const roh = `${e?.code || ""} ${e?.message || ""}`;
  if (/error sending|email_address_not_authorized|email address not authorized/i.test(roh) || (status === 500 && e?.name === "AuthRetryableFetchError")) {
    return json({ error: art === "invite"
      ? "Die Einladung ging nicht raus: Der Anmeldedienst konnte sie nicht versenden. Meist liegt das am E-Mail-Server, nicht an der Adresse. Anderer Weg: Der Administrator wählt unter „LN-Versand (E-Mail)“ einen „Absender für Einladungen“, dann geht die Einladung über Microsoft."
      : "Die E-Mail ging nicht raus: Der Anmeldedienst konnte sie nicht versenden. Meist liegt das am E-Mail-Server, nicht an der Adresse. Anderer Weg: Der Administrator oder die Geschäftsführung setzt mit „Reset“ sofort ein Passwort.",
      grund: "mail_versand" }, 502);
  }
  if (status > 500 || /request_timeout/i.test(roh)) {
    return json({ error: "Der Anmeldedienst hat nicht rechtzeitig geantwortet. Es ist nicht bekannt, ob die E-Mail rausging. Bitte zuerst die Kontenliste prüfen, dann erneut senden.",
      grund: "mail_unklar" }, 504);
  }
  return null;
}
