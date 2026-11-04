// Edge Function "assistent-ki" — 27.10.2026, choix de Wilfrid : « Cloudflare
// Workers AI » (gratuit, sur le compte Cloudflare déjà existant ; le premier
// fournisseur choisi n'avait pas de plan gratuit pour lui), « Répondre + proposer ».
//
// UN métier : reformuler une phrase que le moteur local du Josan-Assistent n'a
// pas comprise en une phrase de la maison (celles qu'il sait lire). Le modèle
// ne répond pas, ne calcule pas, n'écrit rien : la phrase repart vers
// l'appareil, qui la relit avec les droits de l'utilisateur ; un ordre y
// attend toujours son « oui ».
//
// Ce qui arrive ici est DÉJÀ pseudonymisé par l'appareil (src/lib/ki/
// pseudonym.js) : les noms de la maison sont des jetons « ⟦P1⟧ ». Cette
// fonction ne journalise JAMAIS la phrase, ni ce que le modèle rend.
//
// Secrets Supabase, posés par le propriétaire : CLOUDFLARE_ACCOUNT_ID et
// CLOUDFLARE_AI_TOKEN — un jeton DÉDIÉ, droit « Workers AI » seulement,
// jamais celui du déploiement. Sans eux : 503 « nicht eingerichtet », et
// l'appareil éteint l'appel pour la session. Modèle : KI_MODELL (défaut
// ci-dessous). Quota gratuit épuisé (429) : l'appareil répond sans l'IA.
// Confiance : tout profil AUTHENTIFIÉ et non désactivé (C15 E22/38-12 : avec le
// Schalter e22_12 EIN, seulement avec ansicht.assistent). Plafond : 40 appels
// par utilisateur et par dix minutes (par instance).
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

const MAX_FRAGE = 400, MAX_SATZ = 240, MAX_BEISPIELE = 40;
const FENSTER_MS = 10 * 60 * 1000, PLAFOND = 40;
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
const JETON = /⟦[A-Z]\d{1,3}⟧/g;
// Le modèle par défaut du catalogue Workers AI ; KI_MODELL le remplace sans
// toucher au code (la liste vivante : GET /accounts/<id>/ai/models/search).
const STANDARD_MODELL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

// Le premier objet JSON de la réponse : les modèles ouverts entourent parfois
// le JSON de texte ou d'une clôture ```json. Illisible : null (→ « unklar »).
function jsonAus(inhalt: unknown): { art?: string; satz?: string } | null {
  if (typeof inhalt !== "string") return null;
  const a = inhalt.indexOf("{"), b = inhalt.lastIndexOf("}");
  if (a < 0 || b <= a) return null;
  try { const o = JSON.parse(inhalt.slice(a, b + 1)); return o && typeof o === "object" ? o : null; } catch { return null; }
}

const SYSTEM = [
  "Du bist der Übersetzer des Josan-Assistenten (Disposition einer Bahn-Sicherungsfirma).",
  "Deine EINZIGE Aufgabe: die Frage oder Bitte des Nutzers in GENAU EINEN deutschen Satz umformulieren,",
  "der so gebaut ist wie einer der Beispielsätze. Du beantwortest die Frage NICHT und erfindest keine Fakten.",
  "Platzhalter wie ⟦P1⟧ (Person), ⟦B1⟧ (Baustelle), ⟦K1⟧ (Kunde) übernimmst du unverändert; erfinde keine neuen.",
  "Relative Tage (heute, morgen) darfst du stehen lassen oder mit dem gegebenen Datum auflösen.",
  "Funktionskürzel (SA, SiPO, BÜP, SAS …) und Uhrzeiten übernimmst du.",
  "Passt kein Beispielsatz, antworte {\"art\":\"unklar\"}.",
  "Antworte NUR mit JSON: {\"art\":\"umschreibung\",\"satz\":\"…\"} oder {\"art\":\"unklar\"}.",
].join(" ");

const behandeln = async (req: Request): Promise<Response> => {
  if (req.method !== "POST") return json({ error: "POST erwartet" }, 405);   // AUD-BACK-G6-027 (04.11.2026) : deutsch
  const KEY = Deno.env.get("CLOUDFLARE_AI_TOKEN");
  const KONTO = (Deno.env.get("CLOUDFLARE_ACCOUNT_ID") || "").trim();
  if (!KEY || !/^[0-9a-f]{32}$/i.test(KONTO)) return json({ error: "KI nicht eingerichtet" }, 503);
  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } });
    const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    if (!jwt) return json({ error: "Nicht angemeldet" }, 401);
    const { data: u, error: uErr } = await admin.auth.getUser(jwt);
    if (uErr || !u?.user) return json({ error: "Nicht angemeldet" }, 401);
    const { data: prof } = await admin.from("profiles").select("aktiv").eq("id", u.user.id).maybeSingle();
    if (!prof || prof.aktiv === false) return json({ error: "Keine Berechtigung" }, 403);

    // C15 · E22/38-12 (K1E-03) : Schalter `e22_12` in app_state_c15_schalter,
    // Standard AUS. EIN → die KI nur mit ansicht.assistent (geprüft wie
    // konfig/backfill ihr Recht, hat_recht_fuer). Kann der Schalter nicht
    // gelesen werden, gilt AUS : das Verhalten von heute. Vor Zähler und Aufruf.
    const { data: kiTuerZu } = await admin.rpc("c15_tuer_zu", { p_tuer: "e22_12" });
    // Q5 (04.11.2026, décision du propriétaire, AUD-D01-G1-008) : « allumer
    // l'assistant IA pour les MA ». Le Mitarbeiter n'a pas ansicht.assistent
    // (un droit de MENU Dispo) et sa propre app pose la question à Josan
    // (App.jsx, onglet « heute ») : EIN, il passe par son RÔLE (rollen_von,
    // lu au serveur), les profils Dispo restent jugés par ansicht.assistent.
    // Une erreur de lecture du rôle est un NON (rechtUrteil), comme le droit.
    if (kiTuerZu === true) {
      const [{ data: darfKi, error: kiRechtFehler }, { data: kiRollen, error: kiRollenFehler }] = await Promise.all([
        admin.rpc("hat_recht_fuer", { p_uid: u.user.id, p_recht: "ansicht.assistent" }),
        admin.rpc("rollen_von", { p_uid: u.user.id }),
      ]);
      const kiMitarbeiter = !kiRollenFehler && Array.isArray(kiRollen) && kiRollen.includes("mitarbeiter");
      if (!kiMitarbeiter && (kiRechtFehler || darfKi !== true)) return json({ error: "Keine Berechtigung" }, 403);
    }
    // C15 · E22/38-12 Ende

    const jetzt = Date.now();
    if (!(await drosselErlaubt(admin, u.user.id, "assistent_ki", PLAFOND, zaehler, jetzt, FENSTER_MS)))
      return json({ error: "Zu viele Fragen — bitte kurz warten" }, 429);

    const body = await req.json().catch(() => ({}));
    const frage = String(body?.frage ?? "").trim().slice(0, MAX_FRAGE);
    if (!frage) return json({ error: "Frage fehlt" }, 400);
    const beispiele = (Array.isArray(body?.beispiele) ? body.beispiele : [])
      .slice(0, MAX_BEISPIELE).map((s: unknown) => String(s ?? "").slice(0, MAX_SATZ)).filter(Boolean);
    const heute = /^\d{4}-\d{2}-\d{2}$/.test(String(body?.heute ?? "")) ? String(body.heute) : null;
    const sprache = String(body?.sprache ?? "de").slice(0, 5);

    const nutzer = [
      heute ? `Heute ist ${heute}.` : "",
      `Sprache des Nutzers: ${sprache}.`,
      "Beispielsätze:", ...beispiele.map((s: string) => "- " + s),
      "Frage des Nutzers:", frage,
    ].filter(Boolean).join("\n");

    const ctl = new AbortController();
    const zeit = setTimeout(() => ctl.abort(), 10000);
    let r: Response;
    try {
      r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${KONTO}/ai/v1/chat/completions`, {
        method: "POST", signal: ctl.signal,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${KEY}` },
        body: JSON.stringify({
          model: Deno.env.get("KI_MODELL") || STANDARD_MODELL,
          temperature: 0.1, max_tokens: 200,
          messages: [{ role: "system", content: SYSTEM }, { role: "user", content: nutzer }],
        }),
      });
    } finally { clearTimeout(zeit); }
    if (r.status === 429) return json({ error: "KI ausgelastet" }, 429);
    if (!r.ok) return json({ error: "KI nicht erreichbar" }, 502);
    const daten = await r.json().catch(() => null);
    const inhalt = daten?.choices?.[0]?.message?.content;
    let a: { art?: string; satz?: string } | null = null;
    a = jsonAus(inhalt);
    if (!a || a.art !== "umschreibung") return json({ art: "unklar" });
    const satz = String(a.satz ?? "").trim();
    // Le modèle n'invente pas de personne : un jeton que la question ne
    // portait pas rend la réponse nulle.
    const erlaubt = new Set(frage.match(JETON) || []);
    if (!satz || satz.length > MAX_SATZ || (satz.match(JETON) || []).some((j) => !erlaubt.has(j)))
      return json({ art: "unklar" });
    return json({ art: "umschreibung", satz });
  } catch (_e) {
    return json({ error: "KI-Fehler" }, 500);
  }
};

Deno.serve((req) => mitCors(req, behandeln));
