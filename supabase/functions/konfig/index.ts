// Edge Function "konfig" — levier de bascule LECTURE par domaine (24.07).
// app_config.read_from est protégée par la RLS `config.write`, qui exige le
// claim JWT user_role ∈ {administrator, geschaeftsfuehrung} (hook d'accès).
// Les comptes de production portent les rôles v1 (disposition/master) : le
// claim n'est pas posé et l'écriture directe est refusée. Cette fonction
// applique donc le MÊME contrôle que `backfill` (Disposition master/chefin)
// et écrit avec service_role — aucun droit élargi côté client.
//
// body : { action:"lesen" } | { action:"setzen", domain:"planung", wert:"tables"|"kv" }
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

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

// Domaines basculables — liste blanche : une clé inconnue ne doit pas polluer
// la config runtime (elle serait invisible et impossible à annuler depuis l'UI).
const DOMAENEN = ["planung", "notifications", "chat", "kraftstoff", "ln", "lohn", "material", "verwaltung",
  // W2 Stufe D (27.10.2026) : où vivent les binaires file:/foto: (lib/dateienSpeicher.js).
  "dateien"];
// EXT-28 (28.10.2026) : un schalter par famille de fichiers, prime sur « dateien »
// pour sa famille (lib/dateienSpeicher.js dateienModusAus ; #36, Variante a).
const DATEI_SCHALTER = ["dateien_file", "dateien_foto"];
// Z1 audit-fix 13.12.2026 : clés verrouillées par la propriétaire — même liste que src/lib/gesperrteSchalter.js
// (banc gesperrte-schalter-audit-fix-1213 : les deux listes restent égales). Ni « domaine », ni « domaine:wert ».
const GESPERRT = ["notifications:kv", "verlauf:kv", "tagesbericht:datenschutz", "tagesbericht:aufbewahrung_loeschen",
  "netz:testmodus_1201", "planung:arbzg_streng", "planung:woche_archivieren", "plan:treffpunkt_nur_uk_kraft", "josan.arbzg_tor",
  "ui:responsive_gesamt", "netz:qe_saisie_1202", "gf:profil_v2", "auth:ma_sitzung_id", "zeit:zf_mineurs",
  "rechte:gesundheit_lesen_katalog_1122", "kvs:lohnsaetze"];
const FUNKTION_VERSION = "konfig 2026-12-24.1";   // S-EDGE-14, S-EDGE-16, T23

// ---- s2:rechtUrteil — ein Fehler der Prüfung ist ein NEIN, nie ein Repli.
function rechtUrteil(antwort: { data?: unknown; error?: unknown }): boolean {
  return !antwort?.error && antwort?.data === true;
}
// ---- /s2:rechtUrteil

// ---- t23:drossel — T23 (12.11.2026) : konfig n'avait aucune limite d'appels.
//  60 appels par compte en 10 minutes (domaine « konfig » de
//  edge_drossel_zaehlen, migration 20261112402160) ; au-delà : 429.
const FENSTER_MS = 10 * 60 * 1000, PLAFOND = 60;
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

const behandeln = async (req: Request): Promise<Response> => {
  // AUD-BACK-G6-027 (04.11.2026) : die Antworten der Funktionen sind deutsch.
  if (req.method !== "POST") return json({ error: "POST erwartet" }, 405);
  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false }, global: { fetch: fetchMitFrist } });

    const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    if (!jwt) return json({ error: "Nicht angemeldet" }, 401);
    const { data: u, error: uErr } = await admin.auth.getUser(jwt);
    if (uErr || !u?.user) return json({ error: "Nicht angemeldet" }, 401);
    if (!(await drosselErlaubt(admin, u.user.id, "konfig", PLAFOND, zaehler, Date.now(), FENSTER_MS)))
      return json({ error: "Zu viele Anfragen — bitte einige Minuten warten und erneut versuchen.", grund: "zu_viele_anfragen" }, 429);
    // A02 (26.10.2026) : meme garde qu'admin-accounts — un compte EXPLICITEMENT
    // desactive (aktiv = false) perd la main ; NULL (comptes anciens) passe.
    const { data: prof } = await admin.from("profiles").select("role,drole,droles,aktiv").eq("id", u.user.id).maybeSingle();
    // W4 · 27.10.2026 : droit nommé `sonder.vollzugriff` (role_permissions) ; la liste = repli sans migration W4.
    // AUD-BACK-G6-025 (04.11.2026) : UN ÉCHEC DE LA VÉRIFICATION EST UN NON —
    // plus de repli sur la liste master/chefin (même règle qu'admin-accounts).
    const vollzugriff = rechtUrteil(await admin.rpc("hat_recht_fuer", { p_uid: u.user.id, p_recht: "sonder.vollzugriff" }));
    if (!(prof?.aktiv !== false && prof?.role === "disposition" && vollzugriff))
      return json({ error: "Keine Berechtigung" }, 403);

    const gelesen = await koerperLesen(req, KOERPER_MAX);
    if (gelesen.zuGross) return json({ error: "Anfrage zu groß.", grund: "zu_gross" }, 413);
    const body = gelesen.wert ?? {};
    const { data: row } = await admin.from("app_config").select("value").eq("key", "read_from").maybeSingle();
    const karte: Record<string, string> = (row?.value as Record<string, string>) || {};

    // --- Contrôle de PRÉPARATION avant une bascule d'équipe -----------------
    // En lecture tables, la RLS décide de tout : un compte sans rôle v2
    // (claim user_role absent → authorize() faux) ou un Mitarbeiter sans
    // mitarbeiter_uuid verrait un écran VIDE. On le détecte AVANT le flip.
    if (body?.action === "pruefen") {
      const { data: alle } = await admin.from("profiles")
        .select("id,email,role,drole,rolle,mitarbeiter_id,mitarbeiter_uuid,aktiv");
      const aktiv = (alle || []).filter((p: any) => p.aktiv !== false);
      // SRV3 (23.12.2026) : nur das eine gefragte Recht. Die ganze Tabelle (rund 1 900 Zeilen) schnitt die API bei 1 000 ab —
      // ein berechtigtes Profil galt dann als « ohne plan.select ». Eine Panne ist keine leere Antwort.
      const { data: perms, error: permsFehler } = await admin.from("role_permissions").select("rolle,permission").eq("permission", "plan.select");
      if (permsFehler) {
        console.error("konfig role_permissions:", permsFehler.message);
        return json({ error: "Rechte konnten nicht gelesen werden (Details im Server-Protokoll)." }, 500);
      }
      const mitPerm = (r: string, p: string) => (perms || []).some((x: any) => x.rolle === r && x.permission === p);

      const ohneRolle = aktiv.filter((p: any) => !p.rolle);
      const maOhneLink = aktiv.filter((p: any) => p.role === "mitarbeiter" && !p.mitarbeiter_uuid);
      // MULTI-PROFILS (Wortlaut 24.07) : depuis P9g le jeton porte TOUS les
      // rôles du compte et authorize() accorde si l'UN d'eux suffit. Le
      // contrôle doit raisonner pareil, sinon il déclare « non prêt » un
      // compte qui a le droit via son second profil.
      const V1_V2: Record<string, string> = {
        master: "administrator", chefin: "geschaeftsfuehrung", teamleiter: "teamleiter",
        einsatzleiter: "einsatzleiter", statistiker: "statistiker", kraftstoff: "kraftstoff",
        fuhrpark: "fuhrpark", verwaltung: "verwaltung", lohn: "lohn",
        material: "materialwirtschaft", lnb: "ln_manager",
        // A03 (26.10.2026) : la même table que public.rolle_aus_drole — sans
        // ces quatre, la vérification de bascule ne voyait pas leurs rôles.
        unterkunft: "unterkunft", fahrgemeinschaft: "fahrgemeinschaft",
        projektmanager: "projektmanager", qm: "qualitaetsmanagement",
      };
      const alleRollen = (p: any): string[] => {
        if (p.role === "mitarbeiter") return ["mitarbeiter"];
        const v1 = [p.drole, ...(Array.isArray(p.droles) ? p.droles : [])].filter(Boolean);
        const v2 = v1.map((d: string) => V1_V2[d]).filter(Boolean);
        // A03 : comme aktuelle_rollen() — principal (rolle) ET profils v1, unis.
        return [...new Set([...(p.rolle ? [p.rolle] : []), ...v2])];
      };
      const dispoOhnePlanSelect = aktiv.filter((p: any) =>
        p.role === "disposition" && p.rolle
        && !alleRollen(p).some((r) => mitPerm(r, "plan.select")));
      const rollenZaehlung: Record<string, number> = {};
      for (const p of aktiv) rollenZaehlung[String(p.rolle || "—")] = (rollenZaehlung[String(p.rolle || "—")] || 0) + 1;

      return json({ ok: true, pruefung: {
        konten: aktiv.length,
        rollen: rollenZaehlung,
        ohneRolleV2: ohneRolle.length,
        ohneRolleV2Beispiele: ohneRolle.slice(0, 5).map((p: any) => p.email || p.id),
        maOhneMitarbeiterLink: maOhneLink.length,
        maOhneLinkBeispiele: maOhneLink.slice(0, 5).map((p: any) => p.email || p.id),
        dispoOhnePlanSelect: dispoOhnePlanSelect.length,
        // Combien de comptes portent plusieurs profils (contrôle du claim
        // user_roles côté client : « alle Profile: … »).
        multiProfil: aktiv.filter((p: any) => alleRollen(p).length > 1).length,
        // Verdict par domaine : ce qui casserait si on basculait maintenant.
        bereit: {
          notifications: true, // empfaenger_id = auth.uid() — aucun rôle requis
          planung: ohneRolle.length === 0 && maOhneLink.length === 0 && dispoOhnePlanSelect.length === 0,
          chat: maOhneLink.length === 0,
          kraftstoff: ohneRolle.length === 0 && maOhneLink.length === 0,
        },
      } });
    }

    // --- Attribution des rôles v2 (profiles.rolle) depuis les rôles v1 ------
    // Le hook custom_access_token copie profiles.rolle dans le claim JWT
    // user_role, seule source des RLS. Les comptes créés avant P1 ont la
    // colonne à null → authorize() faux → écrans vides en lecture tables.
    // N'AFFECTE PAS l'app (qui lit role/drole/droles) : uniquement les droits
    // serveur. Réversible (remettre à null). `trocken` = simulation.
    if (body?.action === "rollen_setzen") {
      const KARTE_V1_V2: Record<string, string> = {
        master: "administrator", chefin: "geschaeftsfuehrung", teamleiter: "teamleiter",
        einsatzleiter: "einsatzleiter", statistiker: "statistiker", kraftstoff: "kraftstoff",
        fuhrpark: "fuhrpark", verwaltung: "verwaltung", lohn: "lohn",
        material: "materialwirtschaft", lnb: "ln_manager",
        // A03 (26.10.2026) : la même table que public.rolle_aus_drole — sans
        // ces quatre, la vérification de bascule ne voyait pas leurs rôles.
        unterkunft: "unterkunft", fahrgemeinschaft: "fahrgemeinschaft",
        projektmanager: "projektmanager", qm: "qualitaetsmanagement",
      };
      const { data: alle } = await admin.from("profiles")
        .select("id,email,role,drole,droles,rolle,aktiv");
      const plan: Array<Record<string, unknown>> = [];
      for (const p of alle || []) {
        if (p.aktiv === false) continue;
        // Multi-profils : le JWT ne porte qu'UN rôle → drole (le principal) prime.
        const ziel = p.role === "mitarbeiter" ? "mitarbeiter" : KARTE_V1_V2[String(p.drole || "")];
        if (!ziel || p.rolle === ziel) continue;
        plan.push({ id: p.id, email: p.email, von: p.rolle || null, nach: ziel });
      }
      if (!body?.trocken) {
        // M2.s-edge · 11.11.2026 · S-EDGE-14 : UNE ÉCRITURE PAR RÔLE CIBLE, plus
        // une par compte (N allers-retours en file pour N comptes ; il y a au
        // plus seize rôles). Même effet, même arrêt à la première erreur.
        const jeRolle = new Map<string, string[]>();
        for (const z of plan) jeRolle.set(String(z.nach), [...(jeRolle.get(String(z.nach)) || []), String(z.id)]);
        for (const [nach, ids] of jeRolle) {
          const { error } = await admin.from("profiles").update({ rolle: nach }).in("id", ids);
          if (error) {   // AUD-BACK-G6-026 : der rohe Text bleibt im Server-Protokoll
            console.error("konfig profiles.rolle:", error.message);
            return json({ error: "Rolle konnte nicht gesetzt werden (Details im Server-Protokoll).", plan }, 500);
          }
        }
      }
      return json({ ok: true, simulation: !!body?.trocken, geaendert: plan.length, plan });
    }

    if (body?.action === "setzen") {
      const domain = String(body.domain || "");
      const wert = String(body.wert || "");
      if (GESPERRT.includes(domain) || GESPERRT.includes(domain + ":" + wert)) return json({ error: "Von der Inhaberin gesperrt." }, 403);
      if (!DOMAENEN.includes(domain) && !DATEI_SCHALTER.includes(domain)) return json({ error: "Unbekannte Domäne: " + domain }, 400);
      // P15 (26.10.2026) : le journal passe par un état intermédiaire « dual »
      // (KV + table, lecture unie) avant « tables ». Les autres domaines n'en
      // ont pas de branche : pour eux, « dual » reste refusé.
      const erlaubt = domain === "verlauf" ? ["kv", "dual", "tables"]
        : domain === "dateien" ? ["kv", "dual", "storage"]
        : DATEI_SCHALTER.includes(domain) ? ["kv", "dual", "storage"] : ["kv", "tables"];
      if (!erlaubt.includes(wert)) return json({ error: `wert muss ${erlaubt.join("|")} sein` }, 400);
      // M2.s-edge · 11.11.2026 · S-EDGE-16 (= PR-gf-c-04) — EINE BASCULE LÖSCHT
      // NICHT DIE EINES KOLLEGEN. Vorher : die GANZE Karte (oben gelesen) mit der
      // eigenen Domäne zurückgeschrieben ; zwei Bascules im selben Moment, die
      // zweite löschte die erste, beide sahen « ✓ Gespeichert ». Jetzt setzt die
      // Base EINEN Schlüssel (konfig_read_from_setzen, Migration 20261111427100)
      // und gibt die Karte zurück, wie sie danach IST. Fehlt die RPC (Migration
      // noch nicht gesetzt) : der alte Weg, unverändert.
      // (11.11, Entscheid M2.chef-serveur / A : 20261111427100 wird gesetzt,
      // die Doppel-Pforte 426100 von M2.s-realtime nicht — sie wird nicht gerufen.)
      const fehltRpc = (e: { message?: string; code?: string } | null | undefined) =>
        !!e && /could not find the function|does not exist|PGRST202/i.test(String(e.message || "") + " " + String(e.code || ""));
      const atomar = await admin.rpc("konfig_read_from_setzen", { p_domain: domain, p_wert: wert, p_uid: u.user.id });
      if (!atomar.error && atomar.data && typeof atomar.data === "object") {
        return json({ ok: true, read_from: atomar.data });
      }
      const fehlt = fehltRpc(atomar.error);
      if (atomar.error && !fehlt) {
        console.error("konfig read_from (atomar):", atomar.error.message);
        return json({ error: "Schalter konnte nicht gespeichert werden (Details im Server-Protokoll)." }, 500);
      }
      const altKarte = { ...karte };
      altKarte[domain] = wert;
      const { error } = await admin.from("app_config")
        .upsert({ key: "read_from", value: altKarte, geaendert_von: u.user.id, geaendert_am: new Date().toISOString() },
          { onConflict: "key" });
      if (error) {   // AUD-BACK-G6-026
        console.error("konfig app_config:", error.message);
        return json({ error: "Schalter konnte nicht gespeichert werden (Details im Server-Protokoll)." }, 500);
      }
      return json({ ok: true, read_from: altKarte });
    }
    return json({ ok: true, read_from: karte });
  } catch (e) {
    // AUD-BACK-G6-026 (04.11.2026) : der rohe Text bleibt im Server-Protokoll.
    console.error("konfig error:", e);
    return json({ error: "Interner Fehler — Details im Server-Protokoll." }, 500);
  }
};

Deno.serve((req) => mitCors(req, behandeln));
