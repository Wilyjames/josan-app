// =============================================================================
// scripts/w4-storage/auslagern.mjs — 25.12.2026 : eine Datei, die BEWIESEN gleich
// im Bucket liegt, gibt ihren Platz in app_state frei (Migration dateien_auslagern_1225).
// =============================================================================
//   node scripts/w4-storage/auslagern.mjs --ref <ref>                       Trockenlauf : liest jedes Objekt zurück, zählt, schreibt nichts
//   node scripts/w4-storage/auslagern.mjs --ref <ref> --ja --erwartet <N>   auslagern (N aus dem Trockenlauf, sonst geschieht nichts)
//   node scripts/w4-storage/auslagern.mjs --ref <ref> --zurueck --ja        alles zurück in app_state (Rückweg)
//   Optionen : --ab <Bytes> (Standard 4096), --hoechstens <N>, --pause-ms <ms> (Standard 150)
//
// · Der Trockenlauf läuft auch VOR der Migration und ohne Schalter : er ist der Beweis.
// · DREI Prüfsummen müssen gleich sein : das zurückgelesene Objekt = kv_dateien_stand
//   (hier geprüft) = der Wert in app_state (in der Basis, unter Zeilensperre, geprüft).
// · Fehlt ein Objekt oder ist es veraltet : zuerst scripts/w2-kv/dateien-uebernahme.mjs.
// · Es wird nichts gelöscht, weder in app_state noch im Bucket.
// · Ausgabe : nur Zähler, Bytes und Kurz-Prüfsummen. Kein Name, kein Schlüssel.
// =============================================================================
import { pathToFileURL } from "node:url";
import { restFuer, serviceSchluessel, sha256, kurz } from "../w2-kv/dateien-uebernahme.mjs";

const REFS = ["uvtruhrykxkvjutbzkup", "sbiwnyrmfroabvnbjslj"];
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const nurDatei = (key) => /^file:./.test(key);

/** Trockenlauf und Lauf. standZeilen() → { key, sha256, bytes, ausgelagert_am } ; objekt(key, sha) → Text | null ; auslagern(key, sha) → Wort. */
export async function auslagernLauf({ standZeilen, objekt, auslagern, ja = false, erwartet = null, ab = 4096, hoechstens = Infinity, pauseMs = 0 }) {
  const b = { gelesen: 0, ohne_wert: 0, klein: 0, ausgelagert_vorher: 0, ausgelagert_defekt: 0, objekt_fehlt: 0, objekt_anders: 0, bereit: 0, bytes_bereit: 0, ergebnis: {}, bytes_frei: 0, fehler: [] };
  const plan = [];
  for await (const z of standZeilen()) {
    if (!nurDatei(z.key)) continue;
    b.gelesen += 1;
    if (!z.sha256) { b.ohne_wert += 1; continue; }
    if (!z.ausgelagert_am && (z.bytes || 0) < ab) { b.klein += 1; continue; }
    const text = await objekt(z.key, z.sha256);
    const gleich = text != null && sha256(text) === z.sha256;
    if (z.ausgelagert_am) { b.ausgelagert_vorher += 1; if (!gleich) { b.ausgelagert_defekt += 1; b.fehler.push({ k: kurz(z.key), meldung: "ausgelagert, Objekt nicht lesbar oder anders" }); } continue; }
    if (text == null) { b.objekt_fehlt += 1; continue; }
    if (!gleich) { b.objekt_anders += 1; continue; }
    if (plan.length < hoechstens) { plan.push(z); b.bereit += 1; b.bytes_bereit += z.bytes || 0; }
  }
  if (!ja) return b;
  if (erwartet == null || Number(erwartet) !== plan.length) { b.abbruch = `--erwartet ${erwartet} ≠ bereit ${plan.length} : nichts geschrieben`; return b; }
  if (b.ausgelagert_defekt) { b.abbruch = "eine schon ausgelagerte Datei ist nicht lesbar : nichts geschrieben"; return b; }
  for (const z of plan) {
    try {
      const wort = await auslagern(z.key, z.sha256);
      b.ergebnis[wort] = (b.ergebnis[wort] || 0) + 1;
      if (wort === "ausgelagert") b.bytes_frei += z.bytes || 0;
    } catch (e) { b.fehler.push({ k: kurz(z.key), meldung: String((e && e.message) || e).slice(0, 160) }); if (b.fehler.length >= 3) { b.abbruch = "drei Fehler : angehalten"; break; } }
    if (pauseMs) await warten(pauseMs);
  }
  return b;
}

/** Der Rückweg : jedes ausgelagerte Objekt zurück in app_state, Prüfsumme in der Basis geprüft. */
export async function zurueckLauf({ standZeilen, objekt, zurueckholen, ja = false, pauseMs = 0 }) {
  const b = { ausgelagert: 0, ergebnis: {}, fehler: [] };
  for await (const z of standZeilen()) {
    if (!z.ausgelagert_am) continue;
    b.ausgelagert += 1;
    if (!ja) continue;
    try {
      const text = await objekt(z.key, z.sha256);
      const wort = text == null ? "objekt_fehlt" : await zurueckholen(z.key, text);
      b.ergebnis[wort] = (b.ergebnis[wort] || 0) + 1;
      if (wort !== "zurueck") b.fehler.push({ k: kurz(z.key), meldung: wort });
    } catch (e) { b.fehler.push({ k: kurz(z.key), meldung: String((e && e.message) || e).slice(0, 160) }); }
    if (pauseMs) await warten(pauseMs);
  }
  return b;
}

function tuer(ref, schluessel) {
  const basis = `https://${ref}.supabase.co`, kopf = { Authorization: `Bearer ${schluessel}`, apikey: schluessel };
  const rest = restFuer(ref, schluessel);
  const rpc = async (name, args) => {
    const r = await fetch(`${basis}/rest/v1/rpc/${name}`, { method: "POST", headers: { ...kopf, "Content-Type": "application/json" }, body: JSON.stringify(args), signal: AbortSignal.timeout(120_000) });
    if (!r.ok) throw new Error(`${name} ${r.status} : ${(await r.text()).slice(0, 120)}`);
    return r.json();
  };
  return {
    async *standZeilen() {
      const weg = new Set(); let nach = null;
      for (let seite; ;) {   // die ausgelagerten zuerst ; vor der Migration fehlt die Spalte (400) : dann ist keine ausgelagert
        const u = new URL(`${basis}/rest/v1/kv_dateien_stand`);
        u.searchParams.set("select", "key"); u.searchParams.set("ausgelagert_am", "not.is.null"); u.searchParams.set("order", "key.asc"); u.searchParams.set("limit", "500");
        if (nach != null) u.searchParams.append("key", `gt.${nach}`);
        const r = await fetch(u, { headers: kopf, signal: AbortSignal.timeout(60_000) });
        if (r.status === 400) break;
        if (!r.ok) throw new Error(`kv_dateien_stand lesen ${r.status}`);
        seite = await r.json(); for (const z of seite) weg.add(z.key);
        if (seite.length < 500) break; nach = seite[seite.length - 1].key;
      }
      for await (const z of rest.standZeilen()) yield { ...z, ausgelagert_am: weg.has(z.key) ? "ja" : null };
    },
    objekt: (key, sha) => rest.bucket.lesen(key, sha),
    auslagern: (key, sha) => rpc("kv_datei_auslagern", { p_key: key, p_sha: sha }),
    zurueckholen: (key, wert) => rpc("kv_datei_zurueckholen", { p_key: key, p_wert: wert }),
  };
}

async function main() {
  const argv = process.argv.slice(2), opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
  const ref = opt("--ref"), ja = argv.includes("--ja");
  if (!REFS.includes(ref)) { console.error("--ref <Projekt> fehlt (Test oder Produktion, ausgeschrieben)."); process.exit(2); }
  const t = tuer(ref, await serviceSchluessel(ref)), pauseMs = Number(opt("--pause-ms") ?? 150);
  const b = argv.includes("--zurueck") ? await zurueckLauf({ ...t, ja, pauseMs })
    : await auslagernLauf({ ...t, ja, pauseMs, erwartet: opt("--erwartet"), ab: Number(opt("--ab") ?? 4096), hoechstens: Number(opt("--hoechstens") ?? Infinity) });
  console.log(JSON.stringify({ ref, modus: (argv.includes("--zurueck") ? "zurueck" : "auslagern") + (ja ? "" : " (Trockenlauf)"), ...b }, null, 2));
  if (!ja && !argv.includes("--zurueck")) console.log(`Weiter : --ref ${ref} --ja --erwartet ${b.bereit}`);
  if (b.fehler.length || b.abbruch) process.exit(1);
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
