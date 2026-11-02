// =============================================================================
// scripts/schalter/d2-pruefen.mjs — SCHALTER D2 (K3-SCHALTER-D2, #36 6498385156) :
// VOR UND NACH `read_from["kvs:dokumente"]` → tables. NE LIT QUE. N'écrit rien.
// =============================================================================
//   node scripts/schalter/d2-pruefen.mjs --ref <staging>
//   node scripts/schalter/d2-pruefen.mjs --ref <prod> --nur-lesen-prod
//   Env : SUPABASE_ANON_KEY (le compte de lecture), KONTO_EMAIL / KONTO_PASSWORT
//         (un compte de l'app ; jamais en argument, jamais affichés).
// · Mesure par compte : le mode du serveur (app_config.read_from), les octets de
//   `state:dokumente` (ce qu'un boot tire sous kv) et ceux de la porte
//   `dokumente_koepfe_stand_lesen` (ce que les vues de liste tireront sous
//   tables), puis un `dokument_lesen` sur la première tête (la fiche seule),
//   jamais en dual (la porte y écrit kv_lese_abweichungen).
// · Sortie : mode, octets, nombre de têtes, oui/non. Aucune valeur de fiche.
// · Une ref hors Staging (la production comprise) exige --nur-lesen-prod, sinon EXIT 2.
// · EXIT 0 : portes présentes, têtes lisibles ; 1 : befund ; 2 : refus / config.
// =============================================================================
import process from "node:process";
import { pathToFileURL } from "node:url";
import { refErlaubt } from "../w4-storage/retest-dual.mjs";

export const D2_DOMAENE = "kvs:dokumente";

/** Le garde : Staging libre ; toute autre ref seulement avec --nur-lesen-prod. */
export function refZugelassen(ref, argv = []) {
  if (!ref || !/^[a-z0-9]{20}$/.test(ref)) return false;
  return refErlaubt(ref) || argv.includes("--nur-lesen-prod");
}

/** Octets d'une réponse JSON (comme sur le fil, sans compression). */
export const bytes = (v) => (v == null ? 0 : Buffer.byteLength(typeof v === "string" ? v : JSON.stringify(v), "utf8"));

/** Bytes je Boot : sous kv les vues de liste tirent la ligne entière ; sous
 *  tables seulement les têtes (une lecture partagée, kopfStand.js). */
export function bytesJeBoot({ kvBytes, koepfeBytes }) {
  const vorher = Math.max(0, kvBytes | 0);
  const nachher = Math.max(0, koepfeBytes | 0);
  return { vorher, nachher, ersparnis: vorher - nachher, faktor: nachher > 0 ? Math.round((vorher / nachher) * 10) / 10 : null };
}

/** Le verdict, sans valeur. */
export function urteil({ modus, kvBytes, koepfe, fiche }) {
  const befunde = [];
  if (!koepfe || !Array.isArray(koepfe.liste)) befunde.push("dokumente_koepfe_stand_lesen fehlt oder leer");
  if (koepfe && Array.isArray(koepfe.liste) && koepfe.liste.length > 0 && fiche && fiche.da !== true) befunde.push("dokument_lesen findet die erste Kopf-id nicht");
  const b = bytesJeBoot({ kvBytes, koepfeBytes: bytes(koepfe) });
  if (koepfe && b.nachher >= b.vorher && b.vorher > 0) befunde.push("Köpfe nicht kleiner als die Zeile");
  return { modus: ["kv", "dual", "tables"].includes(modus) ? modus : "kv", koepfe: koepfe && Array.isArray(koepfe.liste) ? koepfe.liste.length : null, ...b, befunde, gruen: befunde.length === 0 };
}

async function main() {
  const argv = process.argv.slice(2);
  const opt = (n) => { const i = argv.indexOf(n); return i >= 0 && argv[i + 1] ? argv[i + 1] : null; };
  const ref = opt("--ref");
  if (!refZugelassen(ref, argv)) { console.error("d2-pruefen : Ref nicht zugelassen (Prod nur mit --nur-lesen-prod)."); process.exit(2); }
  const anon = process.env.SUPABASE_ANON_KEY, email = process.env.KONTO_EMAIL, pw = process.env.KONTO_PASSWORT;
  if (!anon || !email || !pw) { console.error("d2-pruefen : SUPABASE_ANON_KEY / KONTO_EMAIL / KONTO_PASSWORT fehlen."); process.exit(2); }
  const { createClient } = await import("@supabase/supabase-js");
  const sb = createClient(`https://${ref}.supabase.co`, anon, { auth: { persistSession: false } });
  const { error: le } = await sb.auth.signInWithPassword({ email, password: pw });
  if (le) { console.error("d2-pruefen : Anmeldung fehlgeschlagen."); process.exit(2); }
  const cfg = await sb.from("app_config").select("value").eq("key", "read_from").maybeSingle();
  const modus = cfg.data && cfg.data.value ? cfg.data.value[D2_DOMAENE] : null;
  const zeile = await sb.from("app_state").select("value").eq("key", "state:dokumente").maybeSingle();
  const kvBytes = bytes(zeile.data ? zeile.data.value : null);
  const k = await sb.rpc("dokumente_koepfe_stand_lesen");
  const koepfe = k.error ? null : k.data;
  let fiche = null;
  const erste = koepfe && Array.isArray(koepfe.liste) && koepfe.liste[0] ? koepfe.liste[0].id : null;
  // dual : dokument_lesen note une abweichung (volatile) qui bloquerait `schalten tables` — pas d'appel (PRÜFER-9 H1).
  if (erste && modus !== "dual") { const f = await sb.rpc("dokument_lesen", { p_id: erste, p_demo: false }); fiche = f.error ? { da: false } : f.data; }
  await sb.auth.signOut();
  const u = urteil({ modus, kvBytes, koepfe, fiche });
  console.log(JSON.stringify(u));
  process.exit(u.gruen ? 0 : 1);
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error("d2-pruefen :", String(e && e.message || e).slice(0, 200)); process.exit(2); });
}
