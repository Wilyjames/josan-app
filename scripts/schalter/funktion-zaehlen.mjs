// =============================================================================
// scripts/schalter/funktion-zaehlen.mjs — MELDUNG DES INHABERS NR. 10
// (K3-HELFER-STANDARD, #20 6521791142) : « Standardmäßig haben alle Mitarbeiter
// die Funktion Helfer. » NE LIT QUE. N'écrit rien.
// =============================================================================
//   node scripts/schalter/funktion-zaehlen.mjs --ref <staging>
//   node scripts/schalter/funktion-zaehlen.mjs --ref <prod> --nur-lesen-prod
//   Env : SUPABASE_ANON_KEY, KONTO_EMAIL / KONTO_PASSWORT (jamais en argument,
//         jamais affichés).
// · Lit `app:stammdaten` (les fiches) et `state:verwaltung` (la Zuordnung
//   `maFunktionen`), comme `funktionenVon` : la Zuordnung d'abord, la fiche sinon.
// · Sortie : le nombre de fiches par fonction (code) et le nombre de MA SANS
//   fonction — ceux que l'app lit désormais comme 200 HELFER. Des CHIFFRES
//   seulement : aucun nom, aucun identifiant.
// · Réécrire les fiches sans fonction est la décision du Inhaber : ce script ne
//   le fait pas, et aucun autre geste de ce lot non plus.
// · Une ref hors Staging (la production comprise) exige --nur-lesen-prod, sinon EXIT 2.
// · EXIT 0 : compté ; 2 : refus / config / lecture.
// =============================================================================
import process from "node:process";
import { pathToFileURL } from "node:url";
import { refZugelassen } from "./d2-pruefen.mjs";
import { abrechnungsCode, funktionsCode } from "../../src/lib/funktionen.js";

/** Le compte, sans valeur de fiche. `mitarbeiter` : les fiches du blob ;
 *  `maFunktionen` : la Zuordnung de la Verwaltung (`{ [maId]: [...] }`). */
export function funktionenZaehlen(mitarbeiter, maFunktionen) {
  const karte = maFunktionen && typeof maFunktionen === "object" ? maFunktionen : {};
  const jeFunktion = {};
  let ohneFunktion = 0, fichen = 0, inaktiv = 0, unbekannt = 0;
  for (const m of Array.isArray(mitarbeiter) ? mitarbeiter : []) {
    if (!m) continue;
    fichen++;
    if (m.aktiv === false) inaktiv++;
    const roh = (Array.isArray(karte[m.id]) ? karte[m.id] : null) || (Array.isArray(m.funktionen) ? m.funktionen : []);
    const codes = [...new Set(roh.map((f) => funktionsCode(f) || abrechnungsCode(f)).filter(Boolean))];
    if (roh.length && !codes.length) unbekannt++;
    if (!codes.length) { ohneFunktion++; continue; }
    for (const c of codes) jeFunktion[c] = (jeFunktion[c] || 0) + 1;
  }
  const sortiert = Object.fromEntries(Object.entries(jeFunktion).sort(([a], [b]) => a.localeCompare(b)));
  return { fichen, davonInaktiv: inaktiv, jeFunktion: sortiert, ohneFunktion, davonNurUnbekannteSchrift: unbekannt };
}

async function main() {
  const argv = process.argv.slice(2);
  const opt = (n) => { const i = argv.indexOf(n); return i >= 0 && argv[i + 1] ? argv[i + 1] : null; };
  const ref = opt("--ref");
  if (!refZugelassen(ref, argv)) { console.error("funktion-zaehlen : Ref nicht zugelassen (Prod nur mit --nur-lesen-prod)."); process.exit(2); }
  const anon = process.env.SUPABASE_ANON_KEY, email = process.env.KONTO_EMAIL, pw = process.env.KONTO_PASSWORT;
  if (!anon || !email || !pw) { console.error("funktion-zaehlen : SUPABASE_ANON_KEY / KONTO_EMAIL / KONTO_PASSWORT fehlen."); process.exit(2); }
  const { createClient } = await import("@supabase/supabase-js");
  const sb = createClient(`https://${ref}.supabase.co`, anon, { auth: { persistSession: false } });
  const { error: le } = await sb.auth.signInWithPassword({ email, password: pw });
  if (le) { console.error("funktion-zaehlen : Anmeldung fehlgeschlagen."); process.exit(2); }
  const sd = await sb.from("app_state").select("value").eq("key", "app:stammdaten").maybeSingle();
  const vw = await sb.from("app_state").select("value").eq("key", "state:verwaltung").maybeSingle();
  await sb.auth.signOut();
  if (sd.error || !sd.data) { console.error("funktion-zaehlen : app:stammdaten nicht lesbar."); process.exit(2); }
  const v = vw.data && vw.data.value ? vw.data.value : {};
  console.log(JSON.stringify(funktionenZaehlen(sd.data.value && sd.data.value.mitarbeiter, v.maFunktionen)));
  process.exit(0);
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error("funktion-zaehlen :", String(e && e.message || e).slice(0, 200)); process.exit(2); });
}
