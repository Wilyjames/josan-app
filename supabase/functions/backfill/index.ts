// Edge Function "backfill" — remplit les TABLES v2 depuis le KV app_state.
// Phase 1 (bascule 23-24.07) : mitarbeiter + lien profiles.mitarbeiter_uuid +
//   baustellen + schichten + zuweisungen — au FORMAT CANONIQUE du repository
//   planung (source_key `plan:<tag>:b<bi>:t<d>`, sidecar notiz v2kv, enums
//   schicht_status réels) : le backfill et le miroir Doppelschreiben écrivent
//   EXACTEMENT les mêmes lignes (idempotence croisée, lecture readWeekTables).
// Phase 2 (bascule 24.07) : Fuhrpark (fahrzeuge, zuordnungen, ereignisse,
//   kfz-kosten) + Kraftstoff (anfragen, transaktionen, tankbelege, konto-
//   bewegungen). body {phase:1|2|3|4|5|6|"alle"} — PAS de défaut (400).
// Phase 1 (K4-BACKFILL-SICHER, 29.10.2026) : refusée sauf sous
//   read_from.planung = "kv" ; {trocken:true} compte sans écrire ;
//   {loeschen:true} seul supprime les Schichten absentes du KV, après photo
//   (backfill_sicherungen, migration 20261031099400).
//
// Sécurité : service_role côté serveur uniquement ; l'appelant doit être
// Disposition master/chefin (même patron que admin-accounts). IDEMPOTENT :
// upserts par source_key / client_request_id / colonnes uniques — relançable
// sans doublons (les tables sans clé naturelle sont dédupliquées à la main).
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
// T23 (12.11.2026) : chaque fonction porte sa version, comme les autres (admin-accounts, konfig, notify…).
const FUNKTION_VERSION = "backfill 2026-12-24.1";
const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });

const clean = (s: unknown) => String(s ?? "").trim();
// Réplique fidèle de slug() (src/lib/format.js) — les clés bst: doivent
// coïncider au caractère près avec celles du miroir writeWeekTables.
const DIAKRITIKA = new RegExp("[\\u0300-\\u036f]", "g"); // plage explicite (encodage-sûr)
const slug = (s: unknown) => clean(s).toLowerCase().normalize("NFD")
  .replace(DIAKRITIKA, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const isX = (s: unknown) => clean(s).toUpperCase() === "X";
// Réplique d'isSakraFn (src/lib/lohn.js) — « SA-UV » ou « SA » isolé, jamais « SAS ».
const isSakraFn = (fn: unknown) => {
  const s = " " + String(fn || "").toUpperCase() + " ";
  return s.includes("SA-UV") || (/\sSA[\s-]/.test(s) && !s.includes("SAS"));
};
const oderNull = (s: unknown) => clean(s) || null;
const zahlOderNull = (x: unknown) => (x == null || String(x) === "" || isNaN(+String(x)) ? null : +String(x));
/** Restreint une valeur à un enum Postgres (une valeur hors liste ferait
 *  échouer tout le lot d'upsert). */
const imEnum = (wert: unknown, erlaubt: string[], sonst: string) => {
  const w = clean(wert);
  return erlaubt.includes(w) ? w : sonst;
};

// Les semaines sont stockées COMPRESSÉES (packWeek, src/lib/woche.js :
// blocks = { a, rn, t(titles), d(days[10]), p(pers), m(mat) }). Réplique
// fidèle d'unpackWeek — tolérante à un éventuel format déjà déplié.
const unpackWeek = (x: any) => {
  if (!x || !Array.isArray(x.blocks)) return x;
  const packed = x.blocks.length > 0 && x.blocks[0] && ("d" in x.blocks[0] || "t" in x.blocks[0]) && !("days" in x.blocks[0]);
  if (!packed) return x;
  return {
    tag: x.tag, monday: x.monday,
    blocks: x.blocks.map((b: any) => ({
      addr: b.a || "", rechnr: b.rn || "",
      titles: b.t || Array(7).fill(""),
      days: (b.d || []).map((a: any[]) => ({
        uhrzeit: a?.[0] || "", kunde: a?.[1] || "", anr: a?.[2] || "", ln: a?.[3] || "",
        lo: a?.[4] || "", re: a?.[5] || "", status: a?.[6] || "", kritisch: a?.[7] || "",
        tp: a?.[8] || "", ap: a?.[9] || "",
      })),
      pers: (b.p || []).map((r: any[]) => ({
        perDay: (r || []).map((y: any[]) => ({
          funktion: y?.[0] || "", gemeldet: y?.[1] || "", abgerechnet: y?.[2] || "", auto: y?.[3] || "",
        })),
      })),
      mat: (b.m || []).map((a: any[]) => ({
        tag: a?.[0], name: a?.[1] || "", menge: a?.[2], status: a?.[3] || "", standort: a?.[4] || "",
      })),
    })),
  };
};

// Réplique de schichtStatusEnum (src/data/repositories/planung.js) — enum réel
// de la base : geplant/bestaetigt/storniert/ausfall_bezahlt/ausfall_unbezahlt/
// abgeschlossen. "" et "Problem" → geplant (statut v1 conservé dans v2kv).
const schichtStatusEnum = (s: string) => ({
  "Erfolgreich": "abgeschlossen",
  "Ausfallschicht bezahlt": "ausfall_bezahlt",
  "Ausfallschicht unbezahlt": "ausfall_unbezahlt",
  "Storniert": "storniert",
} as Record<string, string>)[clean(s)] || "geplant";

// ---- s2:rechtUrteil — ein Fehler der Prüfung ist ein NEIN, nie ein Repli.
function rechtUrteil(antwort: { data?: unknown; error?: unknown }): boolean {
  return !antwort?.error && antwort?.data === true;
}
// ---- /s2:rechtUrteil

// ---- sedge:streng — S-EDGE-13 : la valeur de l'interrupteur, lue en TEXTE
//  (une valeur inattendue vaut AUS, jamais une exception). Pur.
function backfillStreng(wert: unknown): boolean {
  const t = typeof wert === "string" ? wert : wert === true ? "true" : "";
  return ["true", "an", "ein", "on", "1"].includes(t.trim().toLowerCase());
}
// ---- /sedge:streng

// S2 (24.12.2026) : der Backfill hatte keine Grenze. 60 Aufrufe je Konto und zehn Minuten.
const FENSTER_MS = 10 * 60 * 1000;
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
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false }, global: { fetch: fetchMitFrist } });

    // ---- Auth : master/chefin uniquement ----
    const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    if (!jwt) return json({ error: "Nicht angemeldet" }, 401);
    const { data: u, error: uErr } = await admin.auth.getUser(jwt);
    if (uErr || !u?.user) return json({ error: "Nicht angemeldet" }, 401);
    if (!(await drosselErlaubt(admin, u.user.id, "backfill", 60, zaehler, Date.now(), FENSTER_MS)))
      return json({ error: "Zu viele Anfragen — bitte einige Minuten warten und erneut versuchen.", grund: "zu_viele_anfragen" }, 429);
    // A02 (26.10.2026) : meme garde qu'admin-accounts — un compte EXPLICITEMENT
    // desactive (aktiv = false) perd la main ; NULL (comptes anciens) passe.
    const { data: prof } = await admin.from("profiles").select("role,drole,droles,aktiv").eq("id", u.user.id).maybeSingle();
    // W4 · 27.10.2026 : droit nommé `sonder.vollzugriff` (role_permissions).
    // AUD-BACK-G6-025 (04.11.2026) : UN ÉCHEC DE LA VÉRIFICATION EST UN NON. Le
    // repli sur la liste écrite (master/chefin) ouvrait le backfill quand la RPC
    // échouait — même règle qu'admin-accounts (LOT S2, rechtUrteil).
    const vollzugriff = rechtUrteil(await admin.rpc("hat_recht_fuer", { p_uid: u.user.id, p_recht: "sonder.vollzugriff" }));
    if (!(prof?.aktiv !== false && prof?.role === "disposition" && vollzugriff))
      return json({ error: "Keine Berechtigung" }, 403);

    // 29.10.2026 · K4-BACKFILL-SICHER (Koordinator #43 6509565934 Punkt 1,
    // Entscheid 6509611437) — PLUS DE PHASE PAR DÉFAUT. Le défaut « alle »
    // faisait d'un appel sans corps un backfill complet : c'est ainsi que
    // Staging a perdu 1624 Schichten. Une phase ne tourne que nommée ; un
    // corps vide ou sans `phase` est refusé AVANT toute écriture.
    const gelesen = await koerperLesen(req, KOERPER_MAX);
    if (gelesen.zuGross) return json({ error: "Anfrage zu groß.", grund: "zu_gross" }, 413);
    const koerper: any = gelesen.wert ?? null;
    const phaseRoh: unknown = koerper && typeof koerper === "object" ? koerper.phase : undefined;
    // Nombre ou texte, rien d'autre : String(["1"]) vaut "1", et un tableau
    // passait le contrôle sans faire tourner aucune phase — mais après
    // l'upsert des mitarbeiter (PRÜFER-24, Hinweis 3).
    const phase: string | number | undefined =
      typeof phaseRoh === "number" || typeof phaseRoh === "string" ? phaseRoh : undefined;
    if (phase == null || !["1", "2", "3", "4", "5", "6", "alle"].includes(String(phase))) {
      return json({ error: "phase fehlt oder ist unbekannt — der Backfill hat keinen Standard mehr. "
        + "Erlaubt: {\"phase\": 1|2|3|4|5|6|\"alle\"}; Phase 1 zusätzlich {\"trocken\": true} (nur zählen) "
        + "und {\"loeschen\": true} (im KV fehlende Schichten nach Sicherung löschen). Nichts wurde geschrieben." }, 400);
    }
    const trocken = koerper.trocken === true;
    const loeschen = koerper.loeschen === true && !trocken;
    // ============================================================
    //  M2.s-edge · 11.11.2026 (v14) · S-EDGE-13 — INTERRUPTEUR
    //  `edge_backfill_streng` (app_config, AUS par défaut : rien ne change).
    //  Deux gestes de cette fonction touchent à ce que la campagne interdit
    //  par ce chemin (PROTOCOLE §7) :
    //    · {loeschen: true} SUPPRIME des Schichten (après photo, mais c'est
    //      un DELETE) ;
    //    · la phase 2 INSÈRE des lignes dans ma_konto_bewegungen — le compte
    //      du salarié, d'où partent Aufrechnung et Lohnabzug : une écriture
    //      de paie qui ne passe pas par l'app.
    //  EIN : {loeschen: true} est refusé (409) AVANT toute écriture, et la
    //  phase 2 saute les Konto-Bewegungen (comptées : ksBewegungenGesperrt).
    //  Tout le reste du backfill tourne comme avant. Illisible ou absent =
    //  AUS. Fiche : docs/schalter/edge-backfill-streng.md.
    // ============================================================
    const { data: strengZeile, error: strengFehler } = await admin.from("app_config").select("value").eq("key", "edge_backfill_streng").maybeSingle();
    const streng = !strengFehler && backfillStreng(strengZeile?.value);
    if (streng && loeschen) {
      return json({ error: "Löschen verweigert: der Schalter edge_backfill_streng ist EIN — der Backfill löscht keine Schichten. Nichts wurde geschrieben.",
        grund: "streng_kein_loeschen" }, 409);
    }
    const p1 = phase === 1 || phase === "1" || phase === "alle";
    if (trocken && !(phase === 1 || phase === "1")) {
      return json({ error: "trocken gilt nur für {\"phase\": 1}. Nichts wurde geschrieben." }, 400);
    }
    // PHASE 1 NE TOURNE QUE SOUS read_from.planung = "kv". Sous « tables »
    // (le défaut d'équipe, src/data/repositories/planung.js TEAM_STANDARD) ou
    // « dual », les tables portent des Schichten que le KV n'a pas : rejouer
    // le KV par-dessus les écraserait ou les supprimerait. Le Schalter se LIT
    // (même lecture que la phase 3) ; illisible, absent ou autre que « kv » =
    // refus, AVANT toute écriture (ni mitarbeiter, ni profils, ni chantiers).
    if (p1) {
      const { data: rf1, error: rf1Fehler } = await admin.from("app_config").select("value").eq("key", "read_from").maybeSingle();
      if (rf1Fehler) {
        console.error("backfill read_from:", rf1Fehler.message);   // AUD-BACK-G6-026 : der rohe Text nicht an den Browser
        return json({ error: "Phase 1 verweigert: app_config.read_from ist nicht lesbar"
          + ". Der Schalter wird gelesen, nie angenommen. Nichts wurde geschrieben." }, 409);
      }
      const karte1 = rf1 && rf1.value;
      const planungQuelle = karte1 == null ? "tables"
        : (typeof karte1 === "object" && !Array.isArray(karte1)) ? (karte1 as Record<string, unknown>).planung ?? "tables"
        : "unlesbar";
      if (planungQuelle !== "kv") {
        return json({ error: `Phase 1 verweigert: read_from.planung = ${JSON.stringify(planungQuelle)} — die Tabellen sind die Quelle, `
          + "der KV-Stand darf sie nicht überschreiben oder löschen. Phase 1 läuft nur unter read_from.planung = \"kv\". Nichts wurde geschrieben.",
          planung: planungQuelle }, 409);
      }
    }
    const p2 = phase === 2 || phase === "2" || phase === "alle";
    const p3 = phase === 3 || phase === "3" || phase === "alle";
    const p4 = phase === 4 || phase === "4" || phase === "alle";
    const p5 = phase === 5 || phase === "5" || phase === "alle";
    const p6 = phase === 6 || phase === "6" || phase === "alle";

    // ---- Lire le KV ----
    const kv = async (key: string) => {
      const { data } = await admin.from("app_state").select("value").eq("key", key).maybeSingle();
      try { return data?.value != null ? JSON.parse(data.value) : null; } catch { return null; }
    };
    const stamm = (await kv("app:stammdaten")) || {};
    const maListe = Array.isArray(stamm.mitarbeiter) ? stamm.mitarbeiter : [];
    const stats: Record<string, unknown> = { version: 14, phase, trocken, loeschen, streng };   // 13 : kein Standard, Phase 1 nur unter planung = kv, trocken, Sicherung (K4-BACKFILL-SICHER)
    // Une phase qui casse ne doit pas anéantir les autres ni les compteurs
    // déjà atteints : on isole, on note le motif, on continue.
    const fehler: Record<string, string> = {};
    // ============================================================
    //  M2.s-edge · 11.11.2026 · S-EDGE-15 — LES PHASES 2, 5 ET 6 N'AVAIENT PAS
    //  LA GARDE DE LA PHASE 1. Elles réécrivent des lignes par upsert
    //  (kraftstoff_anfragen, tankbelege et leur `verbucht_differenz`,
    //  fahrzeuge, leistungsnachweise.status…) depuis le KV, sans regarder si
    //  le domaine lit déjà les TABLES : le KV est alors une copie gelée, et
    //  la rejouer remet l'état du jour de l'arrêt par-dessus le travail fait
    //  depuis (un LN accepté redevient « angefordert », un Tankbeleg clos
    //  redevient ouvert). C'est la panne de la phase 1 (K4-BACKFILL-SICHER),
    //  par une autre porte. Sous `edge_backfill_streng` (AUS par défaut), une
    //  phase ne tourne que si SON domaine lit encore le KV :
    //    phases 2 et 5 → read_from.kraftstoff = "kv" ; phase 6 → read_from.ln = "kv".
    //  Absent ou illisible = « tables » (la même lecture que la phase 1) :
    //  la phase est sautée et NOMMÉE dans stats.gesperrt.
    // ============================================================
    let quellen: Record<string, unknown> | null = null;
    if (streng && (p2 || p5 || p6)) {
      const { data: rfS, error: rfSFehler } = await admin.from("app_config").select("value").eq("key", "read_from").maybeSingle();
      const k = !rfSFehler && rfS ? rfS.value : null;
      quellen = k && typeof k === "object" && !Array.isArray(k) ? k as Record<string, unknown> : {};
    }
    const gesperrt: Record<string, string> = {};
    const frei = (name: string, domaene: string): boolean => {
      if (!streng) return true;
      if ((quellen || {})[domaene] === "kv") return true;
      gesperrt[name] = `read_from.${domaene} ist nicht "kv" — die Tabellen sind die Quelle, der KV-Stand überschreibt sie nicht.`;
      stats.gesperrt = gesperrt;
      return false;
    };
    const phaseLauf = async (name: string, fn: () => Promise<void>) => {
      try { await fn(); }
      catch (e) {
        // AUS-03 (audit serveur 11.11.2026) : le texte brut (Postgres) reste au
        // journal du serveur ; stats.fehler nomme la phase, pas la table.
        console.error("backfill Phase", name, String((e as Error)?.message || e).slice(0, 300));
        fehler[name] = "Phase fehlgeschlagen — Details im Server-Protokoll.";
      }
    };

    // ---- 1) mitarbeiter (source_key = id KV) — toujours exécuté : les deux
    //         phases ont besoin du mapping id KV → uuid. ----
    // AUD-BACK-G6-001 (04.11.2026) — LE BACKFILL VIDAIT LES FONCTIONS DE CHAQUE
    // FICHE. La fiche porte `funktionen: string[]` (src/data/repositories/
    // stammdatenTabellen.js MA_SPALTEN, miroir serveur kvs_stammdaten :
    // sd_liste(f, 'funktionen')) ; la ligne lisait `m.funktion` (champ absent)
    // → `funktionen = []`. Et l'upsert `onConflict: source_key` RÉÉCRIVAIT
    // toutes les colonnes d'une fiche existante (Staging, 29.10 22:00 : 544
    // mises à jour sans acteur, 117 fiches vidées), alors que la table est
    // tenue par le miroir kvs_stammdaten (KV) ou est elle-même la source
    // (read_from.verwaltung = "tables"). Désormais : ① les fonctions viennent
    // de `funktionen` (repli : l'ancien champ unique `funktion`) ; ② une fiche
    // déjà dans la table N'EST PLUS RÉÉCRITE (ignoreDuplicates) — le backfill
    // n'a besoin que du mapping id KV → uuid ; il crée seulement ce qui manque.
    const funktionenDer = (m: any): string[] => {
      const liste: unknown[] = Array.isArray(m.funktionen) ? m.funktionen : [m.funktion];
      return [...new Set(liste.map(clean).filter(Boolean))];
    };
    const maRows = maListe.filter((m: any) => m && m.id && clean(m.name)).map((m: any) => ({
      source_key: m.id, name: clean(m.name), tel: oderNull(m.tel), email: oderNull(m.email),
      start_adresse: oderNull(m.start || m.adresse),
      funktionen: funktionenDer(m),
      aktiv: m.aktiv !== false, quelle: "migration",
    }));
    stats.mitarbeiter = 0;
    // Trockenlauf : rien n'est écrit, pas même les mitarbeiter (le mapping se
    // lit dans la table telle qu'elle est).
    if (trocken) stats.mitarbeiterNichtGeschrieben = maRows.length;
    for (let i = 0; !trocken && i < maRows.length; i += 100) {
      const { error } = await admin.from("mitarbeiter")
        .upsert(maRows.slice(i, i + 100), { onConflict: "source_key", ignoreDuplicates: true });
      if (error) {
        console.error("backfill mitarbeiter:", error.message);
        return json({ error: "Mitarbeiter konnten nicht angelegt werden (Details im Server-Protokoll).", stats }, 500);
      }
      stats.mitarbeiter = (stats.mitarbeiter as number) + Math.min(100, maRows.length - i);
    }
    const { data: maDb } = await admin.from("mitarbeiter").select("id,source_key,name");
    const maUuid = new Map((maDb || []).filter((r: any) => r.source_key).map((r: any) => [r.source_key, r.id]));
    const maUuidJeName = new Map((maDb || []).map((r: any) => [clean(r.name).toLowerCase(), r.id]));
    const maUuidVonName = (name: string) => maUuidJeName.get(clean(name).toLowerCase()) || null;

    // =========================================================================
    //  PHASE 1 — profiles-Link + baustellen + schichten + zuweisungen au
    //  format CANONIQUE du repository planung (weekToRows).
    // =========================================================================
    if (p1) await phaseLauf("p1", async () => {
      const planIndex: string[] = (await kv("plan:index")) || [];
      const conf2 = (await kv("state:conf2")) || {};
      Object.assign(stats, { profileLinks: 0, baustellen: 0, schichten: 0, zuweisungen: 0,
        wochen: planIndex.length, wochenFehlt: 0, tageAktiv: 0, altFormatBereinigt: 0,
        // K4-BACKFILL-SICHER : ce qui serait / a été fait, semaine par semaine.
        neu: 0, geaendert: 0, unveraendert: 0, fehlend: 0, geloescht: 0, gesichert: 0, wocheDetail: {} });
      const wocheDetail = stats.wocheDetail as Record<string, unknown>;
      // Un appel = un lauf : toutes les photos de cet appel portent le même id.
      const lauf = trocken ? null : crypto.randomUUID();
      if (lauf) stats.sicherungLauf = lauf;
      const likeRoh = (x: string) => x.replace(/[\\%_]/g, (c) => "\\" + c);
      const hhmm = (t: unknown) => (t == null ? null : String(t).slice(0, 5));
      const gleicheSchicht = (ist: any, soll: any) => ist.baustelle_id === soll.baustelle_id
        && String(ist.datum).slice(0, 10) === soll.datum && hhmm(ist.von) === soll.von && hhmm(ist.bis) === soll.bis
        && (ist.typ ?? null) === (soll.typ ?? null) && ist.status === soll.status
        && !!ist.kritisch === !!soll.kritisch && (ist.notiz ?? null) === (soll.notiz ?? null);
      /** Les Schichten de la table dont la clé commence par `praefix` (lecture
       *  seule, par pages : PostgREST plafonne une réponse). */
      const tabelleLesen = async (praefix: string) => {
        const zeilen: any[] = [];
        for (let ab = 0; ; ab += 1000) {
          const { data, error } = await admin.from("schichten")
            .select("id,source_key,baustelle_id,datum,von,bis,typ,status,kritisch,notiz")
            .like("source_key", likeRoh(praefix) + "%").order("source_key").range(ab, ab + 999);
          if (error) throw new Error("schichten lesen: " + error.message);
          for (const r of data || []) if (String(r.source_key).startsWith(praefix)) zeilen.push(r);
          if (!data || data.length < 1000) break;
        }
        return zeilen;
      };

      const { data: profs, error: profsFehler } = await admin.from("profiles").select("id,mitarbeiter_id,mitarbeiter_uuid");
      if (profsFehler) throw new Error("profiles: " + profsFehler.message);
      for (const p of profs || []) {
        const ziel = p.mitarbeiter_id ? maUuid.get(p.mitarbeiter_id) : null;
        if (ziel && p.mitarbeiter_uuid !== ziel && trocken) {
          stats.profileLinksWuerden = (stats.profileLinksWuerden as number || 0) + 1;
          continue;
        }
        if (ziel && p.mitarbeiter_uuid !== ziel) {
          // BUGS-947 · S207-5 — LE COMPTE SE FAISAIT AVANT DE SAVOIR. Le
          // resultat de l'`update` n'etait pas lu : `profileLinks` montait
          // meme quand le lien n'avait pas ete pose. Le rapport de backfill
          // annoncait donc un travail qu'il n'avait pas fait — et c'est sur
          // ce rapport qu'on decide de rejouer ou non. Le prochain passage
          // retente, donc on ne jette pas ; on compte juste ce qui a reussi,
          // et on NOMME ce qui a echoue plutot que de le taire.
          const { error: linkFehler } = await admin.from("profiles")
            .update({ mitarbeiter_uuid: ziel }).eq("id", p.id);
          if (linkFehler) stats.profileLinksFehler = (stats.profileLinksFehler as number || 0) + 1;
          else stats.profileLinks = (stats.profileLinks as number) + 1;
        }
      }

      const bstUuid = new Map<string, string | null>();
      const holeBaustelle = async (key: string, name: string, addr: string | null, rechnr: string | null) => {
        if (bstUuid.has(key)) return bstUuid.get(key)!;
        if (trocken) {
          // Trockenlauf : on lit le chantier, on ne le crée pas.
          const { data, error } = await admin.from("baustellen").select("id").eq("source_key", key).maybeSingle();
          if (error) throw new Error("baustellen lesen: " + error.message);
          if (!data) stats.baustellenNeu = (stats.baustellenNeu as number || 0) + 1;
          bstUuid.set(key, data?.id || null);
          return data?.id || null;
        }
        const { data, error } = await admin.from("baustellen")
          .upsert({ source_key: key, name, adresse: addr, auftrag_nr: rechnr }, { onConflict: "source_key" })
          .select("id").single();
        if (error || !data) throw new Error("baustellen: " + (error?.message || "?"));
        bstUuid.set(key, data.id);
        stats.baustellen = (stats.baustellen as number) + 1;
        return data.id;
      };
      const zeit = (uhrzeit: string) => {
        const m = String(uhrzeit || "").match(/(\d{1,2})[:.](\d{2})\s*-\s*(\d{1,2})[:.](\d{2})/);
        return m ? { von: `${m[1].padStart(2, "0")}:${m[2]}`, bis: `${m[3].padStart(2, "0")}:${m[4]}` } : { von: null, bis: null };
      };
      const persLeer = (pd: any) => !(pd && (pd.funktion || pd.gemeldet || pd.abgerechnet || pd.auto));

      for (const tag of planIndex) {
        const w = unpackWeek(await kv("plan:week:" + tag));
        if (!w || !Array.isArray(w.blocks) || !w.monday) { stats.wochenFehlt = (stats.wochenFehlt as number) + 1; continue; }
        const montag = new Date(w.monday);
        if (isNaN(montag.getTime())) { stats.wochenFehlt = (stats.wochenFehlt as number) + 1; continue; }

        // Restes de l'ANCIEN format de backfill (`<tag>_<bi>_<d>`) : la purge
        // passe désormais par backfill_woche_ersetzen (p_loeschen, après
        // photo) — plus aucune suppression REST ici (K4-BACKFILL-SICHER).

        // EXT-33 · E01 (28.10.2026) — LA SEMAINE EST UNE TRANSACTION. Les
        // Schichten, leurs Zuweisungen et la sortie des Schichten disparues
        // partent ENSEMBLE à `backfill_woche_ersetzen` (20261030400000) : une
        // coupure ne laisse plus une semaine à moitié réécrite. On rejoue la
        // semaine entière, et elle converge (upsert par source_key).
        const wocheSchichten: any[] = [];
        for (let bi = 0; bi < w.blocks.length; bi++) {
          const b = w.blocks[bi];
          const titel1 = (b.titles || []).find(Boolean) || "";
          const bstName = titel1 || b.addr || `Baustelle ${tag} #${bi + 1}`;
          // 12.09.2026 — UN CHANTIER EST SON NOM, PAS SON ADRESSE.
          //  Cette ligne prenait l'adresse d'abord et le titre ensuite. Or
          //  l'adresse est un champ FACULTATIF du Kasten : le même chantier
          //  planifié sur deux semaines, une fois avec son adresse et une fois
          //  sans, produisait DEUX identités. Mesuré le même jour dans la
          //  reprise du plan, qui portait la même faute : cinq lignes pour
          //  quatre chantiers, et trente-trois tables qui pointent vers elles
          //  sans savoir laquelle est la bonne.
          //  TOUTE LA MAISON IDENTIFIE UN CHANTIER PAR SON NOM, et depuis
          //  toujours : la cascade de suppression purge par nom, le
          //  justificatif de prestation le porte par nom, la documentation le
          //  nomme. Une adresse change, un chantier ferroviaire se déplace le
          //  long de la voie, et deux chantiers différents partagent la même
          //  gare. L'adresse DÉCRIT le chantier, elle ne l'IDENTIFIE pas.
          //  ET SANS CETTE CORRECTION, CE REMPLISSAGE ÉCHOUERAIT NET : la base
          //  porte depuis le 12.09 un index unique sur le nom des chantiers
          //  vivants. Une clef bâtie sur l'adresse ne retrouverait pas la ligne
          //  existante, tenterait d'en insérer une seconde du même nom, et se
          //  ferait refuser — arrêtant la phase 1 tout entière.
          //  Le serveur fait le même calcul, sous le nom
          //  `public.baustelle_schluessel(titel, adresse)`.
          const bstKey = "bst:" + (slug(titel1 || b.addr) || `woche-${tag}-b${bi}`);
          for (let d = 0; d < 7; d++) {
            const D = (b.days || [])[d] || {};
            const titel = (b.titles || [])[d] || "";
            const persTag = (b.pers || []).map((p: any) => (p.perDay || [])[d]);
            const matTag = (b.mat || []).filter((m: any) => m.tag === d);
            const belegt = D.uhrzeit || D.kunde || D.anr || titel ||
              persTag.some((pd: any) => !persLeer(pd)) || matTag.length;
            if (!belegt) continue;
            stats.tageAktiv = (stats.tageAktiv as number) + 1;
            // Midi local (comme dayDate) : insensible aux bascules d'heure.
            const datum = new Date(montag.getTime() + d * 86400000 + 12 * 3600000);
            const iso = `${datum.getFullYear()}-${String(datum.getMonth() + 1).padStart(2, "0")}-${String(datum.getDate()).padStart(2, "0")}`;
            const bId = await holeBaustelle(bstKey, bstName, oderNull(b.addr), oderNull(b.rechnr));
            const { von, bis } = zeit(D.uhrzeit);
            const sKey = `plan:${tag}:b${bi}:t${d}`;
            // Sidecar v2kv identique à weekToRows : round-trip readWeekTables
            // sans perte, réconciliation KV ↔ tables possible.
            const notiz = JSON.stringify({ v2kv: {
              monday: w.monday, bi, t: d,
              addr: b.addr || "", rechnr: b.rechnr || "", titel,
              uhrzeit: D.uhrzeit || "", kunde: D.kunde || "", anr: D.anr || "",
              ln: D.ln || "", lo: D.lo || "", re: D.re || "",
              status: D.status || "", kritisch: D.kritisch || "",
              tp: D.tp || "", ap: D.ap || "",
              p: (b.pers || []).map((p: any) => {
                const x = (p.perDay || [])[d] || {};
                return [x.funktion || "", x.gemeldet || "", x.abgerechnet || "", x.auto || ""];
              }),
              m: matTag.map((m: any) => [m.name, m.menge, m.status, m.standort]),
            } });
            const schicht: any = { source_key: sKey, baustelle_id: bId, datum: iso, von, bis,
              typ: titel || null, status: schichtStatusEnum(D.status),
              kritisch: isX(D.kritisch) || clean(D.kritisch).toUpperCase() === "JA",
              notiz };
            // Zuweisungen : remplacement complet (KV = vérité), statut réel
            // depuis conf2 (`${tag}_${Name}` → schichten[b<bi>:t<d>:p<pi>]).
            // BUGS-947 · S207-6 — LE REMPLACEMENT COMPLET N'EST PAS UN
            // REMPLACEMENT SI SEULE LA SUPPRESSION PASSE. L'erreur de
            // `delete` etait jetee : une suppression refusee laissait les
            // anciennes lignes en place et l'insertion qui suit les
            // doublait. Et plus bas, une insertion ratee etait SAUTEE en
            // silence (`if (!zErr)`) : les zuweisungen de la Schicht
            // disparaissaient — supprimees, jamais reecrites — et le
            // backfill rendait « ok ». La meme forme que `schichten` juste
            // au-dessus : on jette, le backfill s'arrete et se rejoue.
            // E01 (26.10.2026) — ET LA SUPPRESSION SANS L'INSERTION NE DOIT
            // PLUS POUVOIR ARRIVER. Deux requêtes REST = deux transactions :
            // une coupure entre elles (timeout, réseau) laissait la Schicht
            // vide. Le remplacement passe désormais par UNE RPC
            // (backfill_zuweisungen_ersetzen, 20261026200200) : verrou de la
            // Schicht, version attendue, delete + insert, bilan — tout ou rien.
            const zRows: any[] = [];
            const gesehen = new Set<string>();
            for (let pi = 0; pi < persTag.length; pi++) {
              const pd = persTag[pi];
              if (persLeer(pd)) continue;
              const name = clean(pd.abgerechnet) || clean(pd.gemeldet);
              const maId = name ? maUuidVonName(name) : null;
              if (!maId || gesehen.has(maId)) continue;
              gesehen.add(maId);
              const ma = maListe.find((m: any) => clean(m.name).toLowerCase() === name.toLowerCase());
              const eintrag = ma ? (conf2[`${tag}_${ma.name}`] || {}).schichten?.[`b${bi}:t${d}:p${pi}`] : null;
              const zStatus = imEnum(eintrag?.st, ["offen", "bestaetigt", "pendeln", "abgelehnt"], "offen");
              zRows.push({ mitarbeiter_id: maId, funktion: oderNull(pd.funktion),
                status: zStatus, bestaetigte_version: zStatus === "bestaetigt" ? 1 : null,
                antwort_am: eintrag?.ts || null, mit_auto: isX(pd.auto) });
            }
            schicht.zuweisungen = zRows;
            wocheSchichten.push(schicht);
          }
        }
        // Une requête, une transaction : upsert des Schichten, remplacement de
        // leurs Zuweisungen (backfill_zuweisungen_ersetzen, version attendue),
        // puis sortie des Schichten de la semaine absentes du KV (jour vidé,
        // bloc supprimé — une FK résiduelle y est comptée, pas bloquante).
        const soll = wocheSchichten.reduce((n, s) => n + s.zuweisungen.length, 0);
        // K4-BACKFILL-SICHER — LE COMPTE AVANT L'ÉCRITURE : ce que la semaine
        // ajouterait, changerait, et ce que la table porte sans le KV.
        const ist = await tabelleLesen(`plan:${tag}:`);
        const altFormat = (await tabelleLesen(`${tag}_`)).length;
        const istJeKey = new Map(ist.map((r: any) => [r.source_key, r]));
        const sollKeys = new Set(wocheSchichten.map((x) => x.source_key));
        let neu = 0, geaendert = 0, unveraendert = 0;
        for (const x of wocheSchichten) {
          const r = istJeKey.get(x.source_key);
          if (!r) neu++; else if (gleicheSchicht(r, x)) unveraendert++; else geaendert++;
        }
        const fehlend = ist.filter((r: any) => !sollKeys.has(r.source_key)).length;
        const detail: Record<string, unknown> = { neu, geaendert, unveraendert, fehlend, altFormat, zuweisungen: soll };
        wocheDetail[tag] = detail;
        Object.assign(stats, { neu: (stats.neu as number) + neu, geaendert: (stats.geaendert as number) + geaendert,
          unveraendert: (stats.unveraendert as number) + unveraendert, fehlend: (stats.fehlend as number) + fehlend + altFormat });
        if (trocken) {
          // Trockenlauf : `geloescht` dit ce qu'un appel avec loeschen:true
          // supprimerait ; rien n'est écrit.
          detail.wuerdeLoeschen = fehlend + altFormat;
          stats.geloescht = (stats.geloescht as number) + fehlend + altFormat;
          continue;
        }
        const { data: wBilanz, error: wErr } = await admin.rpc("backfill_woche_ersetzen", {
          p_tag: tag, p_schichten: wocheSchichten, p_loeschen: loeschen, p_lauf: lauf,
        });
        if (wErr) throw new Error(`woche ${tag}: ` + wErr.message);
        if (Number(wBilanz?.schichten) !== wocheSchichten.length || Number(wBilanz?.zuweisungen) !== soll) {
          throw new Error(`woche ${tag}: bilan ${wBilanz?.schichten}/${wBilanz?.zuweisungen} ≠ ${wocheSchichten.length}/${soll}`);
        }
        stats.schichten = (stats.schichten as number) + wocheSchichten.length;
        stats.zuweisungen = (stats.zuweisungen as number) + soll;
        detail.geloescht = Number(wBilanz?.entfernt) || 0;
        detail.gesichert = Number(wBilanz?.gesichert) || 0;
        if (wBilanz?.bereinigung_fk) detail.loeschungDurchFkBlockiert = true;
        stats.geloescht = (stats.geloescht as number) + (Number(wBilanz?.entfernt) || 0);
        stats.gesichert = (stats.gesichert as number) + (Number(wBilanz?.gesichert) || 0);
        if (Number(wBilanz?.entfernt)) stats.altFormatBereinigt = (stats.altFormatBereinigt as number) + Number(wBilanz.entfernt);
      }
      if (trocken) stats.hinweis = "Trockenlauf: nichts geschrieben. neu/geaendert/unveraendert/fehlend je Woche in wocheDetail; geloescht = was {loeschen: true} löschen würde.";
      else if (!loeschen && (stats.fehlend as number) > 0) {
        stats.hinweis = "Schichten, die im KV-Stand fehlen, wurden NICHT gelöscht (nur gezählt: fehlend). Löschen nur mit {loeschen: true}, nach Sicherung in backfill_sicherungen.";
      }
    });

    // =========================================================================
    //  PHASE 2a — FUHRPARK : fahrzeuge (source_key = id KV, la Zuordnung
    //  ouverte passe par aktueller_mitarbeiter_id → le trigger serveur
    //  fahrzeug_zuordnung_sync crée l'historique ouvert, dont on recale le
    //  von), historique fermé inséré à la main (dédup fahrzeug|ma|von),
    //  ereignisse + kfz-kosten dédupliqués par clé naturelle.
    // =========================================================================
    if (p2 && frei("p2", "kraftstoff")) await phaseLauf("p2", async () => {
      const fp = (await kv("state:fuhrpark")) || {};
      const fpN = Array.isArray(fp) ? { fahrzeuge: fp } : fp; // compat seed P3 (tableau nu)
      const fahrzeuge: any[] = Array.isArray(fpN.fahrzeuge) ? fpN.fahrzeuge : [];
      const zuordnungen: any[] = Array.isArray(fpN.zuordnungen) ? fpN.zuordnungen : [];
      Object.assign(stats, { fahrzeuge: 0, fzZuordnungen: 0, fzEreignisse: 0, fzKosten: 0,
        fzOhneKennzeichen: 0, fzKostenOhneFahrzeug: 0 });

      const heute = new Date().toISOString().slice(0, 10);
      const zuOffen = (fzId: string) => zuordnungen.find((z) =>
        z && z.fahrzeugId === fzId && (!z.bis || String(z.bis).slice(0, 10) >= heute));
      const zuMaUuid = (z: any) => (z?.maId && maUuid.get(z.maId)) || (z?.maName ? maUuidVonName(z.maName) : null);

      for (const f of fahrzeuge) {
        if (!f || !f.id || !clean(f.kennzeichen)) { stats.fzOhneKennzeichen = (stats.fzOhneKennzeichen as number) + 1; continue; }
        const offen = zuOffen(f.id);
        const adac = f.adac ? ["ADAC", clean(f.adacNummer), f.adacBis ? "bis " + clean(f.adacBis) : ""].filter(Boolean).join(" ") : "";
        const { error } = await admin.from("fahrzeuge").upsert({
          source_key: f.id,
          kennzeichen: clean(f.kennzeichen),
          typ: imEnum(f.typ, ["auto", "bus"], "auto"),
          verbrauch_l_100km: zahlOderNull(f.verbrauch),
          tuev_bis: f.tuevBis || null,
          status: imEnum(f.status, ["verfuegbar", "unterwegs", "werkstatt", "stillgelegt"], "verfuegbar"),
          aktueller_mitarbeiter_id: offen ? zuMaUuid(offen) : null,
          notiz: [clean(f.name), adac, clean(f.notiz)].filter(Boolean).join(" · ") || null,
        }, { onConflict: "source_key" });
        if (error) throw new Error("fahrzeuge: " + error.message);
        stats.fahrzeuge = (stats.fahrzeuge as number) + 1;
      }
      const { data: fzDb } = await admin.from("fahrzeuge").select("id,source_key").not("source_key", "is", null);
      const fzUuid = new Map((fzDb || []).map((r: any) => [r.source_key, r.id]));

      // Historique des Zuordnungen : recaler le von de la période OUVERTE créée
      // par le trigger, insérer les périodes FERMÉES manquantes (pas de clé
      // unique en table → dédup par fahrzeug|ma|jour de début).
      const fzIds = [...fzUuid.values()];
      const { data: zuDb } = fzIds.length
        ? await admin.from("fahrzeug_zuordnungen").select("id,fahrzeug_id,mitarbeiter_id,von,bis").in("fahrzeug_id", fzIds)
        : { data: [] as any[] };
      const zuKey = (fz: string, ma: string, von: unknown) => `${fz}|${ma}|${String(von || "").slice(0, 10)}`;
      const vorhanden = new Set((zuDb || []).map((z: any) => zuKey(z.fahrzeug_id, z.mitarbeiter_id, z.von)));
      for (const z of zuordnungen) {
        const fzId = z?.fahrzeugId && fzUuid.get(z.fahrzeugId);
        const maId = zuMaUuid(z);
        if (!fzId || !maId || !z.von) continue;
        const offen = !z.bis || String(z.bis).slice(0, 10) >= heute;
        if (offen) {
          // von réel sur la ligne ouverte que le trigger vient de créer.
          await admin.from("fahrzeug_zuordnungen").update({ von: z.von })
            .eq("fahrzeug_id", fzId).eq("mitarbeiter_id", maId).is("bis", null);
          stats.fzZuordnungen = (stats.fzZuordnungen as number) + 1;
          continue;
        }
        if (vorhanden.has(zuKey(fzId, maId, z.von))) continue;
        const { error } = await admin.from("fahrzeug_zuordnungen")
          .insert({ fahrzeug_id: fzId, mitarbeiter_id: maId, von: z.von, bis: z.bis });
        if (!error) { vorhanden.add(zuKey(fzId, maId, z.von)); stats.fzZuordnungen = (stats.fzZuordnungen as number) + 1; }
      }

      // Ereignisse (panne/unfall/wartung/tuev) — dédup par clé naturelle.
      const { data: erDb } = fzIds.length
        ? await admin.from("fahrzeug_ereignisse").select("fahrzeug_id,typ,datum,beschreibung").in("fahrzeug_id", fzIds)
        : { data: [] as any[] };
      const erKey = (r: any) => `${r.fahrzeug_id}|${r.typ}|${String(r.datum).slice(0, 10)}|${clean(r.beschreibung)}`;
      const erVorh = new Set((erDb || []).map(erKey));
      for (const e of Array.isArray(fpN.ereignisse) ? fpN.ereignisse : []) {
        const fzId = e?.fahrzeugId && fzUuid.get(e.fahrzeugId);
        if (!fzId) continue;
        const row = { fahrzeug_id: fzId, typ: imEnum(e.typ, ["panne", "unfall", "wartung", "tuev", "sonstiges"], "sonstiges"),
          beschreibung: oderNull(e.beschreibung), kosten: zahlOderNull(e.kosten),
          datum: (e.datum || String(e.createdAt || "").slice(0, 10) || heute) };
        if (erVorh.has(erKey(row))) continue;
        const { error } = await admin.from("fahrzeug_ereignisse").insert(row);
        if (!error) { erVorh.add(erKey(row)); stats.fzEreignisse = (stats.fzEreignisse as number) + 1; }
      }

      // Kfz-Kosten (Steuer/Versicherung/Leasing/Reparatur) — la table exige un
      // véhicule ; les positions KV sans fahrzeugId sont comptées à part.
      const { data: koDb } = fzIds.length
        ? await admin.from("fahrzeug_kosten").select("fahrzeug_id,typ,betrag,datum").in("fahrzeug_id", fzIds)
        : { data: [] as any[] };
      const koKey = (r: any) => `${r.fahrzeug_id}|${r.typ}|${(+r.betrag).toFixed(2)}|${String(r.datum).slice(0, 10)}`;
      const koVorh = new Set((koDb || []).map(koKey));
      for (const k of Array.isArray(fpN.kfzKosten) ? fpN.kfzKosten : []) {
        const fzId = k?.fahrzeugId && fzUuid.get(k.fahrzeugId);
        if (!fzId) { stats.fzKostenOhneFahrzeug = (stats.fzKostenOhneFahrzeug as number) + 1; continue; }
        if (zahlOderNull(k.betrag) == null) continue;
        const row = { fahrzeug_id: fzId,
          typ: imEnum(k.art, ["kfz_steuer", "versicherung", "leasing", "reparatur", "sonstiges"], "sonstiges"),
          betrag: +k.betrag, datum: k.datum || heute, notiz: oderNull(k.bezeichnung) };
        if (koVorh.has(koKey(row))) continue;
        const { error } = await admin.from("fahrzeug_kosten").insert(row);
        if (!error) { koVorh.add(koKey(row)); stats.fzKosten = (stats.fzKosten as number) + 1; }
      }

      // =======================================================================
      //  PHASE 2b — KRAFTSTOFF : anfragen (client_request_id = 'kv:'+id KV),
      //  transaktionen (unique anfrage_id), tankbelege (unique transaktion_id),
      //  ma_konto_bewegungen (immuables → dédup par marqueur [kv:<id>] en notiz).
      // =======================================================================
      const fr = (await kv("state:fuelreq")) || {};
      const anfragen: any[] = Array.isArray(fr.anfragen) ? fr.anfragen : [];
      const transaktionen: any[] = Array.isArray(fr.transaktionen) ? fr.transaktionen : [];
      const belege: any[] = Array.isArray(fr.belege) ? fr.belege : [];
      const bewegungen: any[] = Array.isArray(fr.bewegungen) ? fr.bewegungen : [];
      Object.assign(stats, { ksAnfragen: 0, ksTransaktionen: 0, ksBelege: 0, ksBewegungen: 0,
        ksOhneMa: 0, ksSchichtFehlt: 0, ksBelegeDirekt: 0 });

      // Mapping schicht KV `${tag}_${bi}_${d}_${pi}` → source_key CANONIQUE
      // `plan:<tag>:b<bi>:t<d>` (le tag peut contenir des underscores : on
      // parse depuis la FIN).
      const schichtUuid = new Map<string, string | null>();
      const holeSchicht = async (kvSchichtId: string) => {
        const teile = String(kvSchichtId || "").split("_");
        if (teile.length < 4) return null;
        teile.pop(); // pi
        const d = teile.pop(), bi = teile.pop(), tag = teile.join("_");
        if (!/^\d+$/.test(String(d)) || !/^\d+$/.test(String(bi))) return null;
        const sKey = `plan:${tag}:b${bi}:t${d}`;
        if (schichtUuid.has(sKey)) return schichtUuid.get(sKey) || null;
        const { data } = await admin.from("schichten").select("id").eq("source_key", sKey).maybeSingle();
        schichtUuid.set(sKey, data?.id || null);
        return data?.id || null;
      };

      for (const a of anfragen) {
        if (!a || !a.id) continue;
        const maId = a.maId && maUuid.get(a.maId);
        if (!maId) { stats.ksOhneMa = (stats.ksOhneMa as number) + 1; continue; }
        const schichtId = a.schichtId ? await holeSchicht(a.schichtId) : null;
        if (a.schichtId && !schichtId) stats.ksSchichtFehlt = (stats.ksSchichtFehlt as number) + 1;
        const besonderheit = !schichtId; // contrainte : (schicht_id is null) = besonderheit
        const grund = clean(a.besonderheitGrund || a.grund)
          || (a.schichtId ? "Migration: Schicht nicht mehr im Plan" : "Migration: Besondere Fahrt");
        const { error } = await admin.from("kraftstoff_anfragen").upsert({
          client_request_id: "kv:" + a.id,
          mitarbeiter_id: maId, schicht_id: schichtId,
          besonderheit, besonderheit_grund: besonderheit ? grund : null,
          fahrzeug_typ: imEnum(a.fahrzeugTyp || a.typ, ["auto", "bus"], "auto"),
          start_adresse: oderNull(a.start), hin_rueck: a.hinRueck !== false,
          km_berechnet: zahlOderNull(a.km ?? a.kmBerechnet),
          betrag_vorschlag: zahlOderNull(a.betragVorschlag),
          betrag_freigegeben: zahlOderNull(a.betragFreigegeben),
          status: imEnum(a.status === "freigegeben" ? "angenommen" : a.status === "offen" ? "eingereicht" : a.status,
            ["eingereicht", "angenommen", "abgelehnt", "ausgezahlt", "beleg_erhalten", "abgeschlossen"], "eingereicht"),
          ablehnungsgrund: oderNull(a.ablehnungsgrund), bearbeitung_notiz: oderNull(a.notiz || a.bearbeitungNotiz),
        }, { onConflict: "client_request_id" });
        if (error) throw new Error("kraftstoff_anfragen: " + error.message);
        stats.ksAnfragen = (stats.ksAnfragen as number) + 1;
      }
      const { data: kaDb } = await admin.from("kraftstoff_anfragen").select("id,client_request_id").like("client_request_id", "kv:%");
      const anfrageUuid = new Map((kaDb || []).map((r: any) => [String(r.client_request_id).slice(3), r.id]));

      for (const t of transaktionen) {
        const aId = t?.anfrageId && anfrageUuid.get(t.anfrageId);
        if (!aId || zahlOderNull(t.betrag) == null) continue;
        const { error } = await admin.from("kraftstoff_transaktionen").upsert({
          anfrage_id: aId, betrag: +t.betrag,
          gesendet_am: t.gesendetAm || t.createdAt || new Date().toISOString(),
        }, { onConflict: "anfrage_id" });
        if (!error) stats.ksTransaktionen = (stats.ksTransaktionen as number) + 1;
      }
      const { data: txDb } = await admin.from("kraftstoff_transaktionen").select("id,anfrage_id");
      const txUuidVonAnfrage = new Map((txDb || []).map((r: any) => [r.anfrage_id, r.id]));
      const txUuidVonKv = new Map(transaktionen
        .filter((t: any) => t?.id && t?.anfrageId && anfrageUuid.get(t.anfrageId))
        .map((t: any) => [t.id, txUuidVonAnfrage.get(anfrageUuid.get(t.anfrageId)!)]));

      for (const b of belege) {
        if (b?.direkt || !b?.transaktionId) { if (b?.direkt) stats.ksBelegeDirekt = (stats.ksBelegeDirekt as number) + 1; continue; }
        const txId = txUuidVonKv.get(b.transaktionId);
        if (!txId || zahlOderNull(b.betragGesendet) == null) continue;
        const { error } = await admin.from("tankbelege").upsert({
          transaktion_id: txId,
          beleg_betrag: zahlOderNull(b.belegBetrag), betrag_gesendet: +b.betragGesendet,
          ocr_betrag: zahlOderNull(b.ocrBetrag),
          ocr_status: ["vorschlag", "uebernommen", "korrigiert"].includes(clean(b.ocrStatus)) ? clean(b.ocrStatus) : null,
          status: imEnum(b.status, ["fehlt", "eingereicht", "geprueft", "abgeschlossen"], "eingereicht"),
          verbucht_differenz: zahlOderNull(b.verbuchtDifferenz) ?? 0,
        }, { onConflict: "transaktion_id" });
        if (!error) stats.ksBelege = (stats.ksBelege as number) + 1;
      }

      // Konto-Bewegungen : immuables côté table (toute correction = nouvelle
      // ligne) → marqueur [kv:<id>] dans notiz comme clé d'idempotence.
      // S-EDGE-13 : sous `edge_backfill_streng`, aucune ligne de compte salarié
      // ne naît par ce chemin (ni lecture de la table, ni écriture).
      if (streng) {
        stats.ksBewegungenGesperrt = bewegungen.filter((bw) => bw && bw.id).length;
        return;
      }
      const { data: bwDb } = await admin.from("ma_konto_bewegungen").select("notiz").like("notiz", "%[kv:%");
      const bwVorh = new Set((bwDb || []).map((r: any) => (String(r.notiz).match(/\[kv:([^\]]+)\]/) || [])[1]).filter(Boolean));
      for (const bw of bewegungen) {
        if (!bw || !bw.id || bwVorh.has(bw.id)) continue;
        const maId = bw.maId && maUuid.get(bw.maId);
        if (!maId || !zahlOderNull(bw.betrag)) continue;
        const { error } = await admin.from("ma_konto_bewegungen").insert({
          mitarbeiter_id: maId, betrag: +bw.betrag,
          grund: imEnum(bw.grund, ["tankbeleg_differenz", "aufrechnung", "korrektur", "auszahlung"], "korrektur"),
          notiz: [clean(bw.notiz), `[kv:${bw.id}]`].filter(Boolean).join(" "),
        });
        if (!error) { bwVorh.add(bw.id); stats.ksBewegungen = (stats.ksBewegungen as number) + 1; }
      }
    });

    // =========================================================================
    //  PHASE 3 — CLOCHE : historique state:notifv2 → table notifications via
    //  notification_upsert (migration P9a). Idempotent par quelle_id 'kv:<id>'.
    //  L'état lu/accusé (state:notifstatus, namespacé par destinataire) et le
    //  created_at d'origine sont reportés. Todos et Noten restent au KV
    //  (mappings non fiables — voir docs/STAGING-BASCULE.md).
    // =========================================================================
    if (p3) await phaseLauf("p3", async () => {
      Object.assign(stats, { nfNotifs: 0, nfEmpfaenger: 0, nfStatus: 0, nfOhneEmpfaenger: 0 });
      // 29.10.2026 · K4-NOTIF-WERKZEUGE — SOUS read_from["notifications:kv"] =
      // "aus" (même règle que backendFlag.kvAus : seulement sous « tables »),
      // la copie state:notifv2 est GELÉE et la table est la source. La rejouer
      // poserait l'état du jour de l'arrêt sur la table (notification_upsert
      // ramène une ligne retirée et la remet non lue). On lit donc la table
      // (compte des avis vivants) et on ne rejoue rien. Le Schalter se LIT :
      // app_config illisible = la phase s'arrête, elle ne suppose pas « an ».
      const { data: rf, error: rfFehler } = await admin.from("app_config").select("value").eq("key", "read_from").maybeSingle();
      if (rfFehler) throw new Error("app_config: " + rfFehler.message);
      const karte = ((rf && rf.value) || {}) as Record<string, unknown>;
      if (karte.notifications === "tables" && karte["notifications:kv"] === "aus") {
        const { count, error: zFehler } = await admin.from("notifications")
          .select("id", { count: "exact", head: true }).not("quelle_id", "is", null).is("zurueckgezogen_am", null);
        if (zFehler) throw new Error("notifications: " + zFehler.message);
        stats.nfQuelle = "tabelle";
        stats.nfTabelle = count ?? 0;
        stats.nfHinweis = "notifications:kv = aus — die Tabelle notifications ist die Quelle; die eingefrorene Kopie state:notifv2 wird nicht zurückgespielt.";
        return;
      }
      stats.nfQuelle = "kv";
      const v2: any[] = (await kv("state:notifv2")) || [];
      const statusRaw = (await kv("state:notifstatus")) || {};
      const { data: profsAlle } = await admin.from("profiles")
        .select("id,role,drole,droles,mitarbeiter_id,aktiv");
      const aktive = (profsAlle || []).filter((p: any) => p.aktiv !== false);
      // Réplique de passtZuWho (routage strict Wortlaut 17.07).
      const zielProfile = (an: string) => {
        // 03.09.2026 (Q21) — la cinquieme forme d adresse, konto:<id> : le seul
        // compte dont profiles.id correspond, comme dans notify/index.ts et
        // passtZuWho. Sans elle, le rejeu du backfill perdait l avis en silence.
        if (an.startsWith("konto:")) return aktive.filter((p: any) => p.id === an.slice(6));
        if (an === "ma:*") return aktive.filter((p: any) => p.role === "mitarbeiter");
        if (an.startsWith("ma:")) return aktive.filter((p: any) => p.mitarbeiter_id === an.slice(3));
        if (an === "dispo") return aktive.filter((p: any) => p.role === "disposition");
        if (an.startsWith("dispo:")) {
          const d = an.slice(6);
          return aktive.filter((p: any) => p.role === "disposition"
            && (p.drole === d || (Array.isArray(p.droles) && p.droles.includes(d))));
        }
        return [];
      };
      // Namespaces de statut d'un profil (multi-profils : tous ses droles).
      const nsListe = (p: any) => p.role === "mitarbeiter"
        ? ["ma:" + p.mitarbeiter_id]
        : [p.drole, ...(Array.isArray(p.droles) ? p.droles : [])].filter(Boolean).map((d) => "dispo:" + d);
      const istNs = (k: string) => /^(ma:|dispo:|global$)/.test(k);
      const statusVon = (p: any, nid: string) => {
        let s: any = !istNs(nid) && (statusRaw as any)[nid] && typeof (statusRaw as any)[nid] === "object"
          && !nsListe(p).length ? null : null; // l'ancien format global est fusionné ci-dessous
        const legacy = (statusRaw as any)[nid];
        if (legacy && typeof legacy === "object" && ("g" in legacy || "b" in legacy)) s = { ...legacy };
        for (const ns of nsListe(p)) {
          const e = ((statusRaw as any)[ns] || {})[nid];
          if (e) s = { ...(s || {}), ...e };
        }
        return s;
      };
      for (const n of v2) {
        if (!n || !n.id || !clean(n.titel)) continue;
        const empf = zielProfile(clean(n.an));
        if (!empf.length) { stats.nfOhneEmpfaenger = (stats.nfOhneEmpfaenger as number) + 1; continue; }
        stats.nfNotifs = (stats.nfNotifs as number) + 1;
        for (const p of empf) {
          const { data: nid, error } = await admin.rpc("notification_upsert", {
            p_empfaenger: p.id,
            p_typ: clean(n.typ).slice(0, 60) || "nachricht",
            // n°344 (Wortlaut 173) — 2ᵉ porte de la famille : sans cette
            // traduction, une reprise du KV rangerait tous les `hoch` en
            // `info` et l'historique perdrait leur devoir en silence.
            p_prioritaet: imEnum(clean(n.prioritaet) === "hoch" ? "wichtig" : n.prioritaet,
              ["info", "wichtig", "kritisch"], "info"),
            p_titel: clean(n.titel).slice(0, 200),
            p_text: clean(n.text).slice(0, 600) || null,
            p_ziel: n.ziel && typeof n.ziel === "object" ? n.ziel : null,
            p_quelle_id: "kv:" + n.id,
            // 24.09.2026 — UNE REPRISE NE FAIT PAS VIBRER LES TELEPHONES.
            // Depuis la chaine push, toute ligne de `notifications` dont
            // `push_gesendet_am` est nul est reclamee par le tic de la minute.
            // Cette phase-ci en cree des milliers (KV : 2 083 au staging, 94
            // en production) : sans ce drapeau, une reprise jouee apres
            // l allumage poussait douze jours d historique sur chaque appareil
            // abonne. Le `created_at` d origine, reporte plus bas, ne suffit
            // PAS : il est pose par un UPDATE qui suit l insertion, et le tic
            // peut reclamer la ligne dans l intervalle — et il manque
            // completement aux entrees KV qui n en portent pas.
            // La ligne nait donc livree, verdict « vor_start », exactement
            // comme le solde de l arriere de la migration.
            p_vor_start: true,
          });
          if (error) {
            // Fonction absente = migration P9a pas encore appliquée : on
            // n'insiste pas (200 appels en échec), hint clair dans les stats.
            // 24.09.2026 : la signature porte desormais p_absender et
            // p_vor_start. Une base restee a l ancienne version rend « la
            // fonction est introuvable » — le remede est le meme, appliquer
            // les migrations D ABORD (P9a, puis 20260925090000).
            console.error("backfill notification_upsert:", String(error.message).slice(0, 300));   // AUS-03
            stats.nfHinweis = "notification_upsert fehlt oder ist zu alt — zuerst die Migrationen anwenden (P9a, dann 20260925090000_push_kette_zustellung). Details im Server-Protokoll.";
            return; // phase 3 interrompue : la migration P9a manque
          }
          stats.nfEmpfaenger = (stats.nfEmpfaenger as number) + 1;
          // created_at d'origine + lu/accusé du destinataire (service_role
          // passe le trg_00_schutz — jwt_rolle() null).
          const st = statusVon(p, n.id);
          const patch: Record<string, unknown> = {};
          if (n.created_at) patch.created_at = n.created_at;
          if (st && st.g) patch.gelesen_am = st.g;
          if (st && st.b) patch.bestaetigt_am = st.b;
          if (Object.keys(patch).length && nid) {
            await admin.from("notifications").update(patch).eq("id", nid);
            if (st && (st.g || st.b)) stats.nfStatus = (stats.nfStatus as number) + 1;
          }
        }
      }
    });

    // =========================================================================
    //  PHASE 4 — CHAT : fils KV chat:konv:* (index state:chatindex) → tables
    //  konversationen / konversation_teilnehmer / nachrichten.
    //  Identités : s_<slugTag>_b<bi>_t<d> → fil du Schicht (via RPC serveur
    //  schicht_konversation_sichern, idempotent — teilnehmer déjà synchronisés
    //  par le trigger zuweisungen) ; b_<slugTag>_b<bi> → typ 'gruppe' (fil de
    //  bloc, dédup par titel) ; d_<basis>_<slugA>__<slugB> → typ 'direkt'
    //  (dédup par titel technique 'kv:<konvId>'). Messages dédupliqués par
    //  (created_at, text) ; auteur → profil via mitarbeiter, sinon le nom est
    //  préservé en préfixe du texte.
    // =========================================================================
    if (p4) await phaseLauf("p4", async () => {
      Object.assign(stats, { chThreads: 0, chNachrichten: 0, chTeilnehmer: 0,
        chOhneZuordnung: 0, chDirektOhneProfil: 0 });
      // Source = state:chatindex ∪ les clés chat:konv:* d'app_state — l'index
      // n'existe que depuis le 23.07, les fils antérieurs n'y figurent pas ;
      // côté serveur on peut lister les clés (impossible côté client).
      const { data: chatKeys } = await admin.from("app_state")
        .select("key").like("key", "chat:konv:%");
      const ausTabelle = (chatKeys || []).map((r: any) => String(r.key).slice("chat:konv:".length));
      const chatIndex: string[] = [...new Set([...(((await kv("state:chatindex")) || []) as string[]), ...ausTabelle])];
      const planIndexP4: string[] = (await kv("plan:index")) || [];
      const tagVonSlug = new Map(planIndexP4.map((t) => [slug(t), t]));
      const { data: profsP4 } = await admin.from("profiles")
        .select("id,role,drole,droles,mitarbeiter_id,mitarbeiter_uuid,aktiv");
      const aktiveP4 = (profsP4 || []).filter((p: any) => p.aktiv !== false);
      const profilVonMaKv = new Map(aktiveP4.filter((p: any) => p.mitarbeiter_id).map((p: any) => [p.mitarbeiter_id, p.id]));
      const dispoProfile = aktiveP4.filter((p: any) => p.role === "disposition").map((p: any) => p.id);
      const maVonSlug = new Map(maListe.filter((m: any) => m && m.name).map((m: any) => [slug(m.name), m]));
      const profilVonName = (name: string) => {
        const m = maListe.find((x: any) => clean(x.name).toLowerCase() === clean(name).toLowerCase());
        return m ? profilVonMaKv.get(m.id) || null : null;
      };

      const schichtUuidP4 = async (tag: string, bi: string, d: string) => {
        const { data } = await admin.from("schichten").select("id")
          .eq("source_key", `plan:${tag}:b${bi}:t${d}`).maybeSingle();
        return data?.id || null;
      };
      const teilnehmerSichern = async (konvId: string, profilIds: string[]) => {
        for (const pid of [...new Set(profilIds)].filter(Boolean)) {
          const { error } = await admin.from("konversation_teilnehmer")
            .upsert({ konversation_id: konvId, profil_id: pid }, { onConflict: "konversation_id,profil_id", ignoreDuplicates: true });
          if (!error) stats.chTeilnehmer = (stats.chTeilnehmer as number) + 1;
        }
      };
      /** Résout/crée la konversation tables d'un konvId KV — null si insoluble. */
      const konvSichern = async (konvId: string): Promise<string | null> => {
        // d_<basis>_<slugA>__<slugB> — privé entre deux personnes du Schicht.
        const dm = konvId.match(/^d_(.+)_([a-z0-9-]+)__([a-z0-9-]+)$/);
        if (dm) {
          const a = maVonSlug.get(dm[2]), b = maVonSlug.get(dm[3]);
          const pa = a && profilVonMaKv.get(a.id), pb = b && profilVonMaKv.get(b.id);
          if (!pa || !pb) { stats.chDirektOhneProfil = (stats.chDirektOhneProfil as number) + 1; return null; }
          const marker = "kv:" + konvId;
          const { data: alt } = await admin.from("konversationen").select("id")
            .eq("typ", "direkt").eq("titel", marker).maybeSingle();
          if (alt) return alt.id;
          const { data: neu, error } = await admin.from("konversationen")
            .insert({ typ: "direkt", titel: marker }).select("id").single();
          if (error || !neu) return null;
          await teilnehmerSichern(neu.id, [pa, pb]);
          return neu.id;
        }
        // s_<slugTag>_b<bi>_t<d> — fil du Schicht (RPC idempotente serveur).
        const sm = konvId.match(/^s_(.+)_b(\d+)_t(\d+)$/);
        if (sm) {
          const tag = tagVonSlug.get(sm[1]);
          const sUuid = tag ? await schichtUuidP4(tag, sm[2], sm[3]) : null;
          if (!sUuid) return null;
          const { data, error } = await admin.rpc("schicht_konversation_sichern", { p_schicht: sUuid });
          return error ? null : (data as string);
        }
        // b_<slugTag>_b<bi> — fil de bloc (Baustelle × semaine) → typ 'gruppe'.
        const bm = konvId.match(/^b_(.+)_b(\d+)$/);
        if (bm) {
          const tag = tagVonSlug.get(bm[1]);
          if (!tag) return null;
          const w = unpackWeek(await kv("plan:week:" + tag));
          const block = w && Array.isArray(w.blocks) ? w.blocks[Number(bm[2])] : null;
          const titel1 = block ? ((block.titles || []).find(Boolean) || block.addr || `Baustelle ${Number(bm[2]) + 1}`) : `Baustelle ${Number(bm[2]) + 1}`;
          const titel = `${titel1} · ${tag}`;
          const { data: alt } = await admin.from("konversationen").select("id")
            .eq("typ", "gruppe").eq("titel", titel).maybeSingle();
          let kid = alt?.id || null;
          if (!kid) {
            const { data: neu, error } = await admin.from("konversationen")
              .insert({ typ: "gruppe", titel }).select("id").single();
            if (error || !neu) return null;
            kid = neu.id;
          }
          // Membres : la Dispo + l'équipe du bloc sur la semaine.
          const namen = new Set<string>();
          for (const p of block?.pers || []) for (const pd of p.perDay || []) {
            const n = clean(pd?.abgerechnet) || clean(pd?.gemeldet);
            if (n) namen.add(n);
          }
          await teilnehmerSichern(kid, [...dispoProfile, ...[...namen].map((n) => profilVonName(n)).filter(Boolean) as string[]]);
          return kid;
        }
        return null;
      };

      for (const konvId of chatIndex) {
        const store = await kv("chat:konv:" + konvId);
        const msgs: any[] = store && Array.isArray(store.messages) ? store.messages : [];
        if (!msgs.length) continue;
        const kid = await konvSichern(String(konvId));
        if (!kid) { stats.chOhneZuordnung = (stats.chOhneZuordnung as number) + 1; continue; }
        stats.chThreads = (stats.chThreads as number) + 1;
        const { data: exDb } = await admin.from("nachrichten")
          .select("created_at,text").eq("konversation_id", kid);
        // Clé normalisée par epoch — les formats d'horodatage Postgres
        // (+00:00) et JS (Z) diffèrent en texte pour le même instant.
        const exKey = (ts: unknown, tx: unknown) => `${new Date(String(ts)).getTime()}|${clean(tx)}`;
        const vorhanden = new Set((exDb || []).map((r: any) => exKey(r.created_at, r.text)));
        for (const m of msgs) {
          if (!m) continue;
          const autor = (m.vonId && profilVonMaKv.get(m.vonId)) || (m.vonName ? profilVonName(m.vonName) : null);
          // Fichiers KV : pas de ligne `dateien` → trace lisible dans le texte.
          let text = clean(m.text);
          if (m.dateiName) text = [text, `[📎 ${clean(m.dateiName)}]`].filter(Boolean).join(" ");
          if (!text) continue;
          // Auteur sans profil (Dispo, MA sans compte) : nom préservé en préfixe.
          if (!autor && clean(m.vonName) && clean(m.vonName) !== "—") text = `${clean(m.vonName)}: ${text}`;
          const ts = m.ts || null;
          if (ts && vorhanden.has(exKey(ts, text))) continue;
          const zeile: Record<string, unknown> = { konversation_id: kid, autor_id: autor || null, text, gepinnt: !!m.gepinnt };
          if (ts) zeile.created_at = ts;
          const { error } = await admin.from("nachrichten").insert(zeile);
          if (!error) { stats.chNachrichten = (stats.chNachrichten as number) + 1;
            if (ts) vorhanden.add(exKey(ts, text)); }
        }
      }
    });

    // =========================================================================
    //  PHASE 5 — DOCUMENTS FUHRPARK (migration P9d) : Führerscheine,
    //  Protokolle signés (immuables → insert unique par source_key),
    //  Fahrzeugpostfach, Fahrzeug-Anfragen.
    // =========================================================================
    if (p5 && frei("p5", "kraftstoff")) await phaseLauf("p5", async () => {
      Object.assign(stats, { fsScheine: 0, fzProtokolle: 0, fzDokumente: 0, fzAnfragen: 0,
        p5OhneFahrzeug: 0, p5OhneMa: 0 });
      const fp5 = (await kv("state:fuhrpark")) || {};
      const fpN5 = Array.isArray(fp5) ? {} : fp5;
      const { data: fzDb5 } = await admin.from("fahrzeuge").select("id,source_key").not("source_key", "is", null);
      const fzUuid5 = new Map((fzDb5 || []).map((r: any) => [r.source_key, r.id]));

      // 1) Führerscheine (clé primaire = mitarbeiter_id → upsert direct).
      for (const [maKvId, fs] of Object.entries(fpN5.fuehrerscheine || {})) {
        const maId = maUuid.get(maKvId);
        if (!maId || !fs) { stats.p5OhneMa = (stats.p5OhneMa as number) + 1; continue; }
        const f = fs as any;
        const { error } = await admin.from("fuehrerscheine").upsert({
          mitarbeiter_id: maId, nummer: oderNull(f.nummer), klasse: clean(f.klasse) || "B",
          gueltig_bis: f.gueltigBis || null, geprueft_am: f.geprueftAm || null,
          geprueft_von: oderNull(f.geprueftVon), privat_auto: !!f.privatAuto,
        }, { onConflict: "mitarbeiter_id" });
        if (!error) stats.fsScheine = (stats.fsScheine as number) + 1;
      }

      // 2) Protokolle — IMMUABLES : jamais d'update, insert ignoré si le
      //    source_key existe déjà (idempotence sans réécriture).
      const { data: prDb } = await admin.from("fahrzeug_protokolle")
        .select("source_key").not("source_key", "is", null);
      const prVorh = new Set((prDb || []).map((r: any) => r.source_key));
      for (const p of Array.isArray(fpN5.protokolle) ? fpN5.protokolle : []) {
        if (!p || !p.id || prVorh.has(p.id)) continue;
        const fzId = p.fahrzeugId && fzUuid5.get(p.fahrzeugId);
        if (!fzId) { stats.p5OhneFahrzeug = (stats.p5OhneFahrzeug as number) + 1; continue; }
        const { error } = await admin.from("fahrzeug_protokolle").insert({
          source_key: p.id, fahrzeug_id: fzId,
          mitarbeiter_id: (p.maId && maUuid.get(p.maId)) || null,
          ma_name: clean(p.maName) || "—",
          art: imEnum(p.art, ["uebernahme", "rueckgabe"], "uebernahme"),
          km: Math.round(Number(p.km) || 0), tank: oderNull(p.tank),
          zustand: oderNull(p.zustand), maengel: oderNull(p.maengel),
          bedingungen: oderNull(p.bedingungen), bedingungen_ok: !!p.bedingungenOk,
          schaeden_uebernahme: !!p.schaedenUebernahme, ort: clean(p.ort) || "Betrieb",
          selbst_abholung: !!p.selbstAbholung, unterschrift_id: oderNull(p.unterschriftId),
          wer: oderNull(p.wer), created_at: p.ts || new Date().toISOString(),
        });
        if (!error) { prVorh.add(p.id); stats.fzProtokolle = (stats.fzProtokolle as number) + 1; }
      }

      // 3) Fahrzeugpostfach.
      for (const d of Array.isArray(fpN5.dokumente) ? fpN5.dokumente : []) {
        if (!d || !d.id || !d.dateiId) continue;
        const fzId = d.fahrzeugId && fzUuid5.get(d.fahrzeugId);
        if (!fzId) { stats.p5OhneFahrzeug = (stats.p5OhneFahrzeug as number) + 1; continue; }
        const { error } = await admin.from("fahrzeug_dokumente").upsert({
          source_key: d.id, fahrzeug_id: fzId, art: imEnum(d.art, ["uebergabeprotokoll", "fahrzeugschein", "versicherung", "tuev", "adac", "rechnung", "sonstiges"], "sonstiges"), // E8 : DOK_ARTEN (FuhrparkBereich.jsx) = CHECK fahrzeug_dokumente_art_liste
          titel: clean(d.titel) || clean(d.dateiName) || "Dokument",
          datei_id: String(d.dateiId), datei_name: oderNull(d.dateiName),
          wer: oderNull(d.wer), created_at: d.ts || new Date().toISOString(),
        }, { onConflict: "source_key" });
        if (!error) stats.fzDokumente = (stats.fzDokumente as number) + 1;
      }

      // 4) Fahrzeug-Anfragen des Mitarbeiters.
      for (const a of Array.isArray(fpN5.fahrzeugAnfragen) ? fpN5.fahrzeugAnfragen : []) {
        if (!a || !a.id) continue;
        const { error } = await admin.from("fahrzeug_anfragen").upsert({
          source_key: a.id, mitarbeiter_id: (a.maId && maUuid.get(a.maId)) || null,
          ma_name: clean(a.maName) || "—", grund: clean(a.grund) || "—",
          status: imEnum(a.status, ["offen", "erledigt"], "offen"),
          antwort: oderNull(a.antwort), erledigt_am: a.erledigtAm || null,
          created_at: a.createdAt || new Date().toISOString(),
        }, { onConflict: "source_key" });
        if (!error) stats.fzAnfragen = (stats.fzAnfragen as number) + 1;
      }
    });

    // =========================================================================
    //  PHASE 6 — LEISTUNGSNACHWEISE : state:ln (clés `${tag}|${bi}|${d}`) →
    //  leistungsnachweise. Le rec v1 EXACT est conservé dans v2kv (P9k) : le
    //  canal d'arrivée (hochgeladen/geprueft/whatsapp/excel) n'existe pas dans
    //  l'enum v2 et serait perdu par un simple mapping de statut.
    // =========================================================================
    if (p6 && frei("p6", "ln")) await phaseLauf("p6", async () => {
      Object.assign(stats, { lnGesamt: 0, lnUebertragen: 0, lnOhneSchicht: 0,
        // Diagnostic : QUELLE clé n'a pas trouvé sa Schicht, et la Schicht
        // existe-t-elle encore dans le KV ? (orphelin légitime d'un planning
        // supprimé vs. clé mal interprétée). Sans ça, on bascule à l'aveugle
        // et le LN concerné disparaîtrait de l'écran.
        lnVerwaist: [] as unknown[] });
      const lnKv = (await kv("state:ln")) || {};
      const schluessel = Object.keys(lnKv);
      stats.lnGesamt = schluessel.length;
      if (!schluessel.length) return;

      // Statut v1 → enum v2 (les règles serveur s'appuient dessus ; v2kv garde
      // la nuance pour l'affichage).
      const lnStatus = (st: string) => {
        const s = clean(st);
        if (s === "abgelehnt") return "abgelehnt";
        if (s === "hochgeladen" || s === "eingereicht") return "eingereicht";
        if (s === "geprueft" || s === "whatsapp" || s === "excel" || s === "akzeptiert") return "akzeptiert";
        return "angefordert";
      };

      for (const key of schluessel) {
        const rec = lnKv[key];
        if (!rec) continue;
        // `${tag}|${bi}|${d}` — le tag ne contient pas de « | ».
        const teile = String(key).split("|");
        if (teile.length < 3) { stats.lnOhneSchicht = (stats.lnOhneSchicht as number) + 1; continue; }
        const d = teile.pop(), bi = teile.pop(), tag = teile.join("|");
        const { data: sch } = await admin.from("schichten")
          .select("id,baustelle_id").eq("source_key", `plan:${tag}:b${bi}:t${d}`).maybeSingle();
        if (!sch) {
          stats.lnOhneSchicht = (stats.lnOhneSchicht as number) + 1;
          if ((stats.lnVerwaist as unknown[]).length < 5) {
            // La semaine et le jour existent-ils encore côté KV ?
            const w = unpackWeek(await kv("plan:week:" + tag));
            const b = w && Array.isArray(w.blocks) ? w.blocks[Number(bi)] : null;
            const D = b && Array.isArray(b.days) ? b.days[Number(d)] : null;
            (stats.lnVerwaist as unknown[]).push({
              key, gesuchterSourceKey: `plan:${tag}:b${bi}:t${d}`,
              st: clean(rec.st) || null,
              wocheImKv: !!w, blockImKv: !!b,
              tagBelegtImKv: !!(D && (D.uhrzeit || D.kunde || D.anr)),
            });
          }
          continue;
        }
        // Le Sakra du Schicht : SANS lui, la RLS masque le LN à celui-là même
        // qui doit le fournir (un MA n'a pas ln.select — il ne voit que les
        // lignes où sakra_mitarbeiter_id est le sien).
        const { data: zuw } = await admin.from("zuweisungen")
          .select("mitarbeiter_id,funktion").eq("schicht_id", sch.id);
        const sakra = (zuw || []).find((z: any) => isSakraFn(z.funktion));
        const { error } = await admin.from("leistungsnachweise").upsert({
          source_key: "kv:" + key,
          schicht_id: sch.id, baustelle_id: sch.baustelle_id,
          sakra_mitarbeiter_id: sakra ? sakra.mitarbeiter_id : null,
          status: lnStatus(rec.st),
          eingereicht_am: rec.ts || null,
          v2kv: rec,
        }, { onConflict: "source_key" });
        if (!error) stats.lnUebertragen = (stats.lnUebertragen as number) + 1;
      }
    });


    if (Object.keys(fehler).length) stats.fehler = fehler;
    return json({ ok: true, stats });
  } catch (e) {
    // AUD-BACK-G6-026 (04.11.2026) : der rohe Text bleibt im Server-Protokoll.
    console.error("backfill error:", e);
    return json({ error: "Interner Fehler — Details im Server-Protokoll." }, 500);
  }
};

Deno.serve((req) => mitCors(req, behandeln));
