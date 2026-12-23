// MA-1 · 23.12.2026 — die Personen des Mitarbeiter-Rundgangs, auf der ERFUNDENEN Woche von woche.mjs (kein echter Name, kein echter Betrag).
//  heute : Schicht heute, noch nicht bestätigt · dabei : Schicht heute, bestätigt, Mitfahrer, Unterkunft · frei : keine Schicht diese Woche
//  ersatz : eben als Ersatz eingeplant (Freitag), Glocke dazu · geaendert : bestätigte Schicht am Donnerstag, danach neue Uhrzeit
//  sakra : Teamleiter dieser Schicht
//  nacht : Nachtschicht mit Unterkunft · fahrer : eigenes Fahrzeug, Tankbeleg fehlt · neu : ein ganz neues Konto ohne irgendwelche Daten
import { MONTAG, NEUE } from "../planspiel-abnahme-1222/woche.mjs"; import { KONTEN } from "../r33/boot-bank/welt.mjs";
import { packWeek, unpackWeek } from "../../src/lib/woche.js"; import { wKey } from "../../src/modules/bestaetigung/logic.js";
export const NEULING = { id: "pa-ma-neu", name: "Nele Neuling", start: "", tel: "", pin: "0000", setupOk: true, sprache: "de" };
export const WER = { heute: NEUE[6].id, dabei: NEUE[1].id, frei: NEUE[10].id, nacht: NEUE[4].id, fahrer: "joris-fernbach", ersatz: NEUE[11].id, geaendert: NEUE[2].id, neu: NEULING.id, sakra: "enno-sandmark" };
Object.values(WER).forEach((person, i) => { if (!KONTEN.some((k) => k.person === person)) KONTEN.push({ id: `00000000-0000-4000-8000-00000000a1${10 + i}`, email: `ma1-${person}@bank.test`, rolle: "Mitarbeiter", drole: "mitarbeiter", role: "mitarbeiter", person }); });
export const ma1Welt = async (db) => {
  await db.query("select set_config('request.jwt.claims', '', false)");
  const r = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0], st = typeof r.value === "string" ? JSON.parse(r.value) : r.value;
  if (!st.mitarbeiter.some((m) => m.id === NEULING.id)) st.mitarbeiter.push(NEULING);
  await db.query("update public.app_state set value = $1, version = version + 1 where key = 'app:stammdaten'", [JSON.stringify(st)]);
  for (const k of KONTEN.filter((x) => x.person)) { await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [k.id, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, aktiv) values ($1, $2, 'mitarbeiter', null, $3, true) on conflict (id) do update set role = excluded.role, mitarbeiter_id = excluded.mitarbeiter_id", [k.id, k.email, k.person]); }
  // die Akte auf dem Server (Tabelle mitarbeiter) und ihr Schlüssel im Konto : ohne ihn lehnt ma_status_melden jeden ab (« nur für Mitarbeiter »)
  for (const m of st.mitarbeiter) { const u = `00000000-0000-4000-9000-${Buffer.from(m.id).toString("hex").padStart(12, "0").slice(-12)}`;
    await db.query("insert into public.mitarbeiter (id, name, source_key) values ($1, $2, $3) on conflict (id) do nothing", [u, m.name, m.id]);
    await db.query("update public.profiles set mitarbeiter_uuid = $1 where mitarbeiter_id = $2 and mitarbeiter_uuid is null", [u, m.id]); }
  const hol = async (k) => { const r = (await db.query("select value from public.app_state where key = $1", [k])).rows[0]; return typeof r.value === "string" ? JSON.parse(r.value) : r.value; };
  const setz = (k, v) => db.query("insert into public.app_state (key, value, version) values ($1, $2, 900002) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
  // Fahrgemeinschaften : das Wort, das die App liest (« Bestätigt »), nicht der Schlüssel von woche.mjs
  const fg = await hol("state:fahrgemeinschaften"); for (const f of fg.fahrgemeinschaften) if (f.status === "bestaetigt") f.status = "Bestätigt"; await setz("state:fahrgemeinschaften", fg);
  // Ersatz (Testdorf, Freitag, der offene Posten) und neue Uhrzeit (Beispielhausen, Donnerstag) : beides über das echte Tor der Tabellen
  const t2 = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}`, so = new Date(Date.parse(MONTAG) + 6 * 864e5).toISOString().slice(0, 10), tag = `${t2(MONTAG)}-${t2(so)}.${so.slice(2, 4)}`;
  const w = unpackWeek(await hol("plan:week:" + tag)), E = NEUE[11], frei = w.blocks[3].pers.find((x) => x.perDay[4].funktion && !x.perDay[4].gemeldet), pi = w.blocks[3].pers.indexOf(frei);
  Object.assign(frei.perDay[4], { gemeldet: E.name, maId: E.id }); w.blocks[1].days[3].uhrzeit = "09:00-17:00";
  const roh = packWeek(w), chef = KONTEN.find((k) => k.drole === "master"); await setz("plan:week:" + tag, roh);
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: chef.id, role: "authenticated" })]); await db.exec("set role authenticated");
  const erg = (await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [tag, JSON.stringify(roh)])).rows[0].r; await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)");
  const eben = new Date(Date.now() - 6e5).toISOString(), wa = await hol("state:wa"); wa[wKey(tag, E.name)] = eben; wa[wKey(tag, NEUE[2].name)] = eben; await setz("state:wa", wa);
  const nk = (await db.query("select 1 from public.app_state where key = 'state:notifv2'")).rows.length ? await hol("state:notifv2") : [];
  nk.push({ id: "ma1-ersatz", created_at: eben, prioritaet: "wichtig", an: "ma:" + E.id, typ: "schicht_bestaetigung", titel: "Ersatzschicht — bitte bestätigen", text: "Du bist als Ersatz für eine Schicht eingeplant. Bitte bestätige sie.", ziel: { tab: "plan", weekTag: tag, block: 3, tag: 4 }, gelesen: false });
  await setz("state:notifv2", nk);
  // comme en production : la cloche vit dans la table, où le serveur réécrit titre et texte entre collègues (constat MA-RECETTE)
  await db.query("update public.app_config set value = value || '{\"notifications\":\"tables\",\"notifications:kv\":\"aus\",\"chat:bilanz\":\"server\"}'::jsonb where key = 'read_from'");
  const sp = (await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0], fehler = [];
  for (const k of Object.keys((sp && sp.value) || {})) await db.query("select public.kv_spiegel_angleichen($1, true)", [k]).catch((e) => fehler.push(k + ": " + e.message.slice(0, 80)));
  return `ma1Welt (Posten ${pi}, Plan ${JSON.stringify(erg).slice(0, 80)}) : ${Object.values(WER).join(", ")}${fehler.length ? " — Fehler: " + fehler.join(" | ") : ""}`;
};
