// =============================================================================
// scripts/daten/glocken-bereinigen.mjs — DIE ERLEDIGTEN « Abweichung Ist/Soll »-GLOCKEN ZURÜCKZIEHEN
// (n°144 + n°227, NUIT 21.11.2026, M8.projektierung). Inhaber : Bereinigung der ~1 710 offenen Glocken
// `ist-abweichung:<case>` erlaubt (M6 rfh9). Bedingungen M6 djmn, CTRL d1-d8, M3 02b6.
// AUSGEFÜHRT VOM DEPLOY-AGENTEN (M6) ALLEIN, Staging zuerst, nach dem CTRL-Urteil. Der Autor führt NICHTS aus.
// Vorlage : scripts/daten/fileindex-bereinigen.mjs.
// =============================================================================
//   node scripts/daten/glocken-bereinigen.mjs --ref <ref>                                        Vorschau (nur lesend)
//   node scripts/daten/glocken-bereinigen.mjs --ref <ref> --sicherung                            nur die Sicherung (lokale Datei)
//   node scripts/daten/glocken-bereinigen.mjs --ref <ref> --ja --erwartet <n> --als <uuid>       zurückziehen (Sicherung inklusive)
//   node scripts/daten/glocken-bereinigen.mjs --ref <ref> --nachher                              zweite Vorschau : 0 zurückzuziehen ?
//   node scripts/daten/glocken-bereinigen.mjs --ref <ref> --rollback <datei>                     Rückweg, Vorschau
//   node scripts/daten/glocken-bereinigen.mjs --ref <ref> --rollback <datei> --ja                Rückweg, schreiben
//   Option : --sicherung-ordner <pfad> (Standard ./sicherungen)
//
// GENAU EIN DING, sonst nichts :
//   Eine OFFENE Glocke (zurueckgezogen_am is null) mit quelle_id `ist-abweichung:<k>` wird zurückgezogen,
//   wenn die Case <k> in state:ist ERLEDIGT ist : Marke `st` = « ok » (freigegeben) oder « abgelehnt »
//   (verworfen, ist_status). Alles andere BLEIBT :
//     · Case noch « offen »                                       → bleibt (offen) ;
//     · Case fehlt in state:ist                                   → bleibt (introuvable) ;
//     · Marke leer / unbekannt, Schlüssel unsauber, KV und Spiegel
//       ist_zeiten widersprechen sich                             → bleibt (ambig).
//   Die gesammelte Glocke `ist-abweichung-rueckwirkend:*` (anderes Präfix) wird nicht berührt.
//
// WEG DER APP, NICHTS ANDERES (M6 djmn) :
//   · zurückgezogen wird über public.glocke_zurueckziehen(text[]) — die Tür von
//     notificationsRepository.zurueckziehenAlle — unter der Sitzung eines aktiven Büro-Kontos (--als) ;
//     sie setzt NUR zurueckgezogen_am (updated_at folgt durch trg_90_updated_at, wie bei jedem App-Rückzug).
//   · KEIN DELETE, kein anderes Feld, keine andere Tabelle. state:ist wird NUR GELESEN (Kriterium) ;
//     NICHTS wird in state:ist, state:anwesen, Zeitbefund oder Lohn geschrieben (M3 02b6).
//   · Die Sicherung ist eine LOKALE DATEI (keine Schreibung in der Datenbank außer den Glocken) :
//     die ids der Glocken, ihre quelle_id, ihre SHA-256 ; nach dem Lauf kommt der Stempel dazu.
//
// · Die Vorschau läuft in `begin transaction read only … rollback` (read_only: true) : jede Schreibung
//   wird von der Datenbank verweigert.
// · --ja verlangt --erwartet <n> (Zahl der zurückzuziehenden Zeilen) und --als <uuid> (aktives Büro-Profil).
//   Weicht der Plan ab, Exit 2, nichts geschrieben. In DERSELBEN Transaktion wird die Zahl der offenen
//   Zeilen dieser quelle_ids nachgezählt : hat sich der Stand bewegt (die App zieht parallel zurück, eine
//   neue Glocke kam), bricht die Transaktion ab, nichts geschrieben, Exit 2.
// · --rollback <datei> setzt zurueckgezogen_am = null für GENAU die Zeilen dieses Laufs (id UND Stempel) ;
//   eine Zeile, die seitdem anders steht, bleibt (gezählt).
// · Die Ausgabe trägt Zahlen, Case-Schlüssel (positional, ohne Namen) und quelle_ids : keine Namen, keine
//   Empfänger, keine Texte. Das Token (SUPABASE_ACCESS_TOKEN) und --als werden nie gedruckt.
// · Exit : 0 gut · 1 Fehler (state:ist unlesbar, Sicherung fehlt/beschädigt, --als ungültig) ·
//   2 Zahlen weichen ab (--erwartet, Stand bewegt, --nachher ≠ 0).
// =============================================================================
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

const PRODUKTION = "uvtruhrykxkvjutbzkup";
const STAGING = "sbiwnyrmfroabvnbjslj";

export const PRAEFIX = "ist-abweichung:";
export const ERLEDIGT = Object.freeze(["ok", "abgelehnt"]);
/** Die EINZIGE Spalte, die der Lauf schreibt (über die App-Tür). */
export const GESCHRIEBEN = Object.freeze(["public.notifications.zurueckgezogen_am"]);
export const BEISPIEL_ZAHL = 5;

export const sha256 = (s) => createHash("sha256").update(String(s), "utf8").digest("hex");
export const lit = (s) => (s == null ? "null" : "'" + String(s).replace(/'/g, "''") + "'");
const arr = (xs, typ = "text") => `array[${xs.map(lit).join(", ")}]::${typ}[]`;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Ein sauberer Case-Schlüssel (eKey : weekTag_bi_d_pi), sonst "". */
const sauber = (k) => (typeof k === "string" && k.length > 0 && k.length <= 200 && k === k.trim() && !/[\s'"\\]/.test(k) ? k : "");

// ---------------------------------------------------------------------------
//  Abfragen. Jede ist EINE Anweisung ; die Vorschau läuft read only.
// ---------------------------------------------------------------------------
export const SQL = {
  glocken: () => `select n.id::text as id, n.quelle_id from public.notifications n
    where left(n.quelle_id, ${PRAEFIX.length}) = ${lit(PRAEFIX)} and n.zurueckgezogen_am is null order by n.quelle_id, n.id`,
  istKv: () => `select value from public.app_state where key = 'state:ist'`,
  spiegelDa: () => `select (to_regclass('public.ist_zeiten') is not null
      and exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'ist_zeiten' and column_name = 'source_key')
      and exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'ist_zeiten' and column_name = 'daten')) as da`,
  spiegel: () => `select substr(i.source_key, 11) as k, i.daten::text as daten from public.ist_zeiten i
    where left(i.source_key, 10) = 'state:ist|' and i.daten is not null`,
  als: (uid) => `select p.role::text as rolle, coalesce(p.aktiv, false) as aktiv from public.profiles p where p.id = ${lit(uid)}::uuid`,
};

/** Die Marke einer Case (`st`), "" wenn keine. */
const marke = (e) => (e && typeof e === "object" && typeof e.st === "string" ? e.st.trim() : "");

/** Ordnet eine Case ein. Rein. */
export function einordnen(k, kv, spiegel) {
  if (!sauber(k)) return "ambig";
  if (!kv || !Object.prototype.hasOwnProperty.call(kv, k) || kv[k] == null) return "introuvable";
  const st = marke(kv[k]);
  if (spiegel && spiegel.has(k) && spiegel.get(k) !== st) return "ambig";
  if (ERLEDIGT.includes(st)) return "zurueckziehen";
  if (st === "offen") return "offen";
  return "ambig";
}

/** Liest Glocken, state:ist und den Spiegel und rechnet den Plan. Schreibt nichts. */
export async function planen(db) {
  const zeilen = await db.lesen(SQL.glocken());
  const [ist] = await db.lesen(SQL.istKv());
  let kv = {};
  if (ist && ist.value != null && String(ist.value).trim() !== "null") {
    try { kv = JSON.parse(ist.value); } catch { kv = undefined; }
    if (!kv || typeof kv !== "object" || Array.isArray(kv)) return { unlesbar: true };
  }
  let spiegel = null;
  const [sd] = await db.lesen(SQL.spiegelDa());
  if (sd && sd.da) {
    spiegel = new Map();
    for (const z of await db.lesen(SQL.spiegel())) {
      let d; try { d = typeof z.daten === "string" ? JSON.parse(z.daten) : z.daten; } catch { d = null; }
      spiegel.set(String(z.k), marke(d));
    }
  }
  const klassen = { zurueckziehen: new Map(), offen: new Map(), introuvable: new Map(), ambig: new Map() };
  const marken = {};
  for (const z of zeilen) {
    const q = String(z.quelle_id), k = q.slice(PRAEFIX.length);
    const c = einordnen(k, kv, spiegel);
    if (!klassen[c].has(q)) {
      klassen[c].set(q, []);
      const m = c === "introuvable" ? "(fehlt)" : (marke(kv[k]) || "(leer)");
      marken[m] = (marken[m] || 0) + 1;
    }
    klassen[c].get(q).push(String(z.id));
  }
  const zahl = (m) => ({ zeilen: [...m.values()].reduce((s, l) => s + l.length, 0), faelle: m.size });
  const weg = [...klassen.zurueckziehen.keys()].sort();
  return {
    zahlen: {
      offen_gesamt: { zeilen: zeilen.length, faelle: new Set(zeilen.map((z) => z.quelle_id)).size },
      zurueckziehen: zahl(klassen.zurueckziehen),
      bleiben_case_offen: zahl(klassen.offen),
      bleiben_ambig: zahl(klassen.ambig),
      bleiben_introuvable: zahl(klassen.introuvable),
      faelle_nach_marke: marken,
      spiegel_ist_zeiten: spiegel ? spiegel.size : null,
    },
    weg,                                          // quelle_ids, sortiert
    ids: weg.flatMap((q) => klassen.zurueckziehen.get(q)),
    beispiel: weg.slice(0, BEISPIEL_ZAHL),
  };
}

const stempel = () => new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");

/** Die Sicherung : eine lokale Datei, mit Prüfsumme über ihren Inhalt. */
export function sicherungSchreiben(ordner, lauf, plan, grund) {
  fs.mkdirSync(ordner, { recursive: true });
  const kern = { art: "glocken-bereinigen-sicherung", lauf, am: new Date().toISOString(), grund,
    praefix: PRAEFIX, quelle_ids: plan.weg, ids: plan.ids };
  const datei = path.join(ordner, `glocken-bereinigen-${lauf}.json`);
  if (fs.existsSync(datei)) throw new Error("Sicherung existiert schon");
  fs.writeFileSync(datei, JSON.stringify({ ...kern, sha256: sha256(JSON.stringify(kern)) }, null, 1), { flag: "wx" });
  return datei;
}
export function sicherungLesen(datei) {
  let s; try { s = JSON.parse(fs.readFileSync(datei, "utf8")); } catch { return { fehler: "Sicherung nicht gefunden oder unlesbar" }; }
  if (!s || s.art !== "glocken-bereinigen-sicherung" || s.praefix !== PRAEFIX) return { fehler: "Sicherung unlesbar oder fremd" };
  const { sha256: h, ergebnis, ...kern } = s;
  if (sha256(JSON.stringify(kern)) !== h) return { fehler: "Prüfsumme der Sicherung stimmt nicht — nichts geschrieben" };
  return { s };
}
function ergebnisAnhaengen(datei, ergebnis) {
  const s = JSON.parse(fs.readFileSync(datei, "utf8"));
  s.ergebnis = ergebnis;
  fs.writeFileSync(datei, JSON.stringify(s, null, 1));
}

/** EINE Anfrage (eine implizite Transaktion) : nachzählen, über die App-Tür zurückziehen, Stempel lesen. */
export function schreibSql(plan, alsUid) {
  const claims = JSON.stringify({ sub: alsUid, role: "authenticated" });
  const q = arr(plan.weg);
  return [
    `select set_config('request.jwt.claims', ${lit(claims)}, true)`,
    `do $n144$ begin
       if (select count(*) from public.notifications n where n.quelle_id = any (${q}) and n.zurueckgezogen_am is null) <> ${plan.ids.length}
       then raise exception 'glocken-bereinigen : der Stand hat sich bewegt — nichts geschrieben'; end if;
     end $n144$`,
    `select public.glocke_zurueckziehen(${q}) as n`,
    `select now()::text as stempel, coalesce(array_agg(n.id::text order by n.id), '{}') as ids from public.notifications n
       where n.quelle_id = any (${q}) and n.zurueckgezogen_am = now()`,
  ].join(";\n");
}

/** Der ganze Lauf auf injizierbaren Türen (der Banc spielt sie auf PGlite). db : { lesen(sql), schreiben(sql) }. */
export async function bereinigen(db, { ja = false, erwartet = null, als = null, nurSicherung = false, nachher = false,
  ordner = "sicherungen", lauf = stempel(), vorDemSchreiben = async () => {} } = {}) {
  const bericht = { modus: nurSicherung ? "sicherung" : nachher ? "nachher" : ja ? "bereinigen" : "vorschau", praefix: PRAEFIX };
  const p = await planen(db);
  if (p.unlesbar) return { exit: 1, bericht: { ...bericht, fehler: "state:ist unlesbar (kein Objekt) — nichts geschrieben" } };
  Object.assign(bericht, p.zahlen, { beispiel: p.beispiel, geschriebene_felder: GESCHRIEBEN });
  if (!ja && !nurSicherung) bericht.schluessel = p.weg;   // die LISTE der Glocken, die der Lauf zurückziehen würde
  if (nachher) return { exit: p.zahlen.zurueckziehen.zeilen === 0 ? 0 : 2, bericht };
  if (nurSicherung) {
    try { return { exit: 0, bericht: { ...bericht, sicherung: sicherungSchreiben(ordner, lauf, p, "sicherung") } }; }
    catch (e) { return { exit: 1, bericht: { ...bericht, fehler: String(e.message || e) } }; }
  }
  if (!ja) return { exit: 0, bericht, weiter: `--ja --erwartet ${p.zahlen.zurueckziehen.zeilen} --als <uuid eines aktiven Büro-Profils>` };
  const soll = /^\s*\d+\s*$/.test(String(erwartet ?? "")) ? Number(erwartet) : null;
  if (soll == null) return { exit: 2, bericht: { ...bericht, abbruch: "--erwartet <n> fehlt — nichts geschrieben" } };
  if (!UUID.test(String(als || ""))) return { exit: 1, bericht: { ...bericht, fehler: "--als <uuid> fehlt — nichts geschrieben" } };
  const [prof] = await db.lesen(SQL.als(als));
  if (!prof || !prof.aktiv || prof.rolle === "mitarbeiter")
    return { exit: 1, bericht: { ...bericht, fehler: "--als ist kein aktives Büro-Profil — nichts geschrieben" } };
  bericht.als_rolle = prof.rolle;
  if (p.zahlen.zurueckziehen.zeilen !== soll)
    return { exit: 2, bericht: { ...bericht, abbruch: `erwartet ${soll} ≠ Plan ${p.zahlen.zurueckziehen.zeilen} — nichts geschrieben` } };
  if (!p.ids.length) return { exit: 0, bericht: { ...bericht, unveraendert: true } };
  let datei;
  try { datei = sicherungSchreiben(ordner, lauf, p, "vor bereinigen"); }
  catch (e) { return { exit: 1, bericht: { ...bericht, fehler: "Sicherung : " + String(e.message || e) + " — nichts geschrieben" } }; }
  await vorDemSchreiben();
  let z;
  try { [z] = await db.schreiben(schreibSql(p, als)); }
  catch (e) {
    const t = String((e && e.message) || e);
    if (/Stand hat sich bewegt/.test(t)) return { exit: 2, bericht: { ...bericht, sicherung: datei, abbruch: "der Stand hat sich bewegt — nichts geschrieben, neu starten" } };
    throw e;
  }
  const ids = (z && Array.isArray(z.ids) ? z.ids : String((z && z.ids) || "").replace(/[{}]/g, "").split(",").filter(Boolean)).map(String);
  ergebnisAnhaengen(datei, { stempel: z && z.stempel, ids });
  const gleich = ids.length === p.ids.length && [...ids].sort().join(",") === [...p.ids].sort().join(",");
  return { exit: gleich ? 0 : 1, bericht: { ...bericht, geschrieben: true, zurueckgezogen: ids.length, deckungsgleich: gleich, sicherung: datei },
    rueckweg: `--rollback ${datei} --ja` };
}

/** Der Rückweg : zurueckgezogen_am = null für genau die Zeilen dieses Laufs (id UND Stempel). */
export async function zurueck(db, { datei, ja = false } = {}) {
  const bericht = { modus: ja ? "rollback" : "rollback-vorschau", sicherung: datei };
  const { s, fehler } = sicherungLesen(datei);
  if (fehler) return { exit: 1, bericht: { ...bericht, fehler } };
  if (!s.ergebnis || !s.ergebnis.stempel || !Array.isArray(s.ergebnis.ids))
    return { exit: 1, bericht: { ...bericht, fehler: "die Sicherung trägt kein Ergebnis (kein Lauf geschrieben) — nichts zurückzunehmen" } };
  const ids = s.ergebnis.ids.filter((x) => UUID.test(String(x)));
  bericht.zeilen_lauf = ids.length;
  if (!ids.length) return { exit: 0, bericht: { ...bericht, unveraendert: true } };
  const [n] = await db.lesen(`select count(*)::int as n from public.notifications
    where id = any (${arr(ids, "uuid")}) and zurueckgezogen_am = ${lit(s.ergebnis.stempel)}::timestamptz`);
  bericht.zuruecknehmbar = n ? Number(n.n) : 0;
  bericht.seitdem_anders = ids.length - bericht.zuruecknehmbar;   // bleiben, wie sie sind
  if (!ja) return { exit: 0, bericht };
  const rows = await db.schreiben([
    `select set_config('josan.intern', 'on', true)`,
    `update public.notifications set zurueckgezogen_am = null
      where id = any (${arr(ids, "uuid")}) and zurueckgezogen_am = ${lit(s.ergebnis.stempel)}::timestamptz returning id::text as id`,
  ].join(";\n"));
  return { exit: 0, bericht: { ...bericht, geschrieben: true, wieder_offen: rows.length } };
}

// ---------------------------------------------------------------------------
//  Die echte Tür (Management-API). Nichts hiervon spielt der Banc.
// ---------------------------------------------------------------------------
export function apiTuer(ref, token = process.env.SUPABASE_ACCESS_TOKEN) {
  const senden = async (query, nurLesen) => {
    const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query, ...(nurLesen ? { read_only: true } : {}) }),
      signal: AbortSignal.timeout(300_000),
    });
    const t = await r.text();
    if (!r.ok) throw new Error(`${r.status} ${t.slice(0, 300)}`);
    return JSON.parse(t);
  };
  return {
    lesen: (sql) => senden(`begin transaction read only; set local statement_timeout = '180s'; ${sql}; rollback;`, true),
    schreiben: (sql) => senden(sql, false),
  };
}

async function main() {
  const argv = process.argv.slice(2);
  const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
  const ref = opt("--ref");
  if (![PRODUKTION, STAGING].includes(ref)) { console.error("--ref <staging|production ref> obligatorisch"); process.exit(2); }
  if (!process.env.SUPABASE_ACCESS_TOKEN) { console.error("SUPABASE_ACCESS_TOKEN fehlt"); process.exit(2); }
  const db = apiTuer(ref);
  const ja = argv.includes("--ja");
  const ordner = opt("--sicherung-ordner") || "sicherungen";
  const e = argv.includes("--rollback")
    ? await zurueck(db, { datei: opt("--rollback"), ja })
    : await bereinigen(db, { ja, erwartet: opt("--erwartet"), als: opt("--als"), ordner,
      nurSicherung: argv.includes("--sicherung") && !ja, nachher: argv.includes("--nachher") });
  console.log(JSON.stringify({ ref, am: new Date().toISOString(), ...e.bericht }, null, 2));
  if (e.weiter) console.log(`Weiter : --ref ${ref} ${e.weiter}`);
  if (e.rueckweg) console.log(`Rückweg : --ref ${ref} ${e.rueckweg}`);
  process.exit(e.exit);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch((err) => { console.error(String((err && err.message) || err).slice(0, 300)); process.exit(1); });
