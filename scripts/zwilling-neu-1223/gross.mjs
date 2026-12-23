// Z5-SERVER · 23.12.2026 — LE GRAND VOLUME, tout inventé : la forme de la production (331 ordres ouverts, dont 208 propositions de champs et 94 « Dokument anfordern »),
// 160 chaînes en cours, 3 000 faits, 250 décisions, 12 semaines de chaîne des heures, un an de journal. Aucun nom de personne, aucun montant.
import { weltGross } from "../c2-vitesse/gross.mjs"; import { KONTEN } from "../r33/boot-bank/welt.mjs";
export async function grossMachen(db, f = 1) {
  const r0 = await weltGross(db, f), id = (d) => KONTEN.find((k) => k.drole === d).id, CHEF = id("chefin"), EL = id("einsatzleiter");
  await db.exec("set session_replication_role = replica");   // sans les déclencheurs pendant le remplissage (banc seulement)
  const q = (s, p = []) => db.query(s, p);
  // ordres du Zwilling : ouverts (331) + passés
  await q(`insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, entwurf, stufe, status, einspruch_bis, erstellt_am, erstellt_von, ergebnis)
    select 'z5-offen-' || i, case when i <= 208 then 'stamm.feld_setzen' when i <= 302 then 'dokument.anfordern' else 'aufgabe.anlegen' end,
           (array['D1.app.wocheAnlegen','D4.phasec.lnBuero','D5.zwilling.nkRelance'])[1 + i % 3], 's' || (1 + i % 4), jsonb_build_object('feld', 'feld_' || (i % 12), 'wert', 'erfunden'),
           2 + i % 3, case when i <= 302 then 'vorschlag' when i <= 316 then 'wartet_ja' when i <= 326 then 'einspruch_frist' else 'fehler' end,
           case when i between 317 and 326 then now() + interval '3 hours' end, now() - (i || ' hours')::interval, $1, null from generate_series(1, 331) i`, [CHEF]);
  await q(`insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, entwurf, stufe, status, erstellt_am, erstellt_von, entschieden_am, ausgefuehrt_am, rueckgaengig_am, ergebnis)
    select 'z5-alt-' || i, (array['stamm.feld_setzen','dokument.anfordern','aufgabe.anlegen'])[1 + i % 3], 'D1.app.wocheAnlegen', 's1', '{}'::jsonb, 2 + i % 3,
           (array['ausgefuehrt','abgelehnt','rueckgaengig','verworfen'])[1 + i % 4], now() - (i * 7 || ' minutes')::interval, $1, now() - (i * 7 || ' minutes')::interval,
           case when i % 4 in (0, 2) then now() - (i * 7 || ' minutes')::interval end, case when i % 4 = 2 then now() - (i * 7 || ' minutes')::interval end, '{"ok":true}'::jsonb from generate_series(1, $2::int) i`, [CHEF, 4000 * f]);
  // les faits de la file
  await q(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, katalog_id, objekt_art, objekt_ref, titel, daten, frist, schwere, inhaber, geschuetzt, offen, erste_am, letzte_am, geschlossen_am)
    select 'regel:z5#' || i, 'ereignis', 'z5', 'z5_regel', k.id, null, 'o' || i, 'Erfundener Punkt ' || i, '{}'::jsonb, current_date + (i % 20) - 8, (array['info','orange','rot'])[1 + i % 3],
           '{}'::text[], false, i % 3 = 0, now() - (i || ' minutes')::interval, now() - (i % 600 || ' minutes')::interval, case when i % 3 = 0 then null else now() - (i % 9000 || ' minutes')::interval end
      from generate_series(1, $1::int) i join lateral (select id from public.zwilling_katalog order by id offset (i * 7) % 1500 limit 1) k on true`, [3000 * f]);
  // les décisions
  await q(`insert into public.zwilling_entscheidungen (id, objekt, diagnose, mandat, optionen, phase, gewaehlt, effekt, erstellt_von, erstellt_am, entschieden_von, entschieden_am, verlauf)
    select 'ent-' || substr(md5('z5' || i), 1, 16), 'Erfundene Entscheidung ' || i, jsonb_build_object('text', repeat('erfundene Diagnose ', 20)), '{"profil":"einsatzleiter"}'::jsonb,
           (select jsonb_agg(jsonb_build_object('id', 'o' || n, 'titel', 'Option ' || n, 'text', repeat('erfunden ', 30))) from generate_series(1, 4) n), (array['gespeichert','entschieden','verworfen'])[1 + i % 3],
           case when i % 3 = 1 then 'o1' end, null, case when i % 2 = 0 then $1::uuid else $2::uuid end, now() - (i || ' hours')::interval, case when i % 3 = 1 then $1::uuid end, case when i % 3 = 1 then now() - (i || ' hours')::interval end,
           (select jsonb_agg(jsonb_build_object('am', now(), 'was', 'erfunden')) from generate_series(1, 6)) from generate_series(1, $3::int) i`, [CHEF, EL, 250 * f]);
  // la chaîne des heures, écrite par quelqu'un
  await q(`insert into public.zwilling_kette_woche (montag, glied, stunden, geschrieben_am, geschrieben_von)
    select public.zwilling_montag_heute() - 7 * w, g, 100 + g, now() - (w * 7 || ' days')::interval, case when w % 2 = 0 then $1::uuid else $2::uuid end from generate_series(1, 12) w, generate_series(1, 7) g on conflict do nothing`, [CHEF, EL]);
  await q(`insert into public.zwilling_autonomie_messung (katalog_id, ergebnis, am) select k.id, (array['ausgefuehrt','korrigiert','ausgefuehrt','fehler'])[1 + i % 4], now() - (i * 5 || ' minutes')::interval
    from generate_series(1, $1::int) i join lateral (select id from public.zwilling_katalog order by id offset (i * 11) % 1500 limit 1) k on true`, [6000 * f]);
  // les chaînes en cours et leurs tâches, à la suite de celles du monde
  const hol = async (k) => JSON.parse((await q("select value from public.app_state where key=$1", [k])).rows[0].value), ketten = await hol("state:ketten"), koord = await hol("state:koordination");
  const alt = ketten.filter((x) => x.kette === "funktion_folge" && x.kontext?.folge?.schritte?.length), tag = (n) => new Date(Date.now() + n * 864e5).toISOString();
  for (let i = 0; i < 160 * f; i++) {
    const v = structuredClone(alt[i % alt.length]); v.id = `funktion_folge:${v.kontext.folge.modell.id}:z5_${i}`; v.kontext.anlass = "Erfunden " + i; v.eroeffnetAm = tag(-(i % 25)); v.geaendertAm = tag(-(i % 5));
    const fertig = i % v.kontext.folge.schritte.length; v.schritte = v.kontext.folge.schritte.map((s, n) => ({ code: "folge_" + s.nr, stand: n < fertig ? "erledigt" : "offen", rang: 0, freigabe: null, ergebnis: null, refus: null, versuche: 0 }));
    v.kontext.folge.schritte.slice(0, fertig + 1).forEach((s, n) => koord.todos.push({ id: `kette:${v.id}:folge_${s.nr}`, titel: s.titel, status: n < fertig ? "erledigt" : "offen", createdAt: tag(-(i % 25)), ...(n < fertig ? { erledigtAm: tag(-(i % 5)) } : {}), deadline: tag((i % 9) - 4).slice(0, 10) }));
    ketten.push(v);
  }
  for (const [k, v] of [["state:ketten", ketten], ["state:koordination", koord]]) await q("update public.app_state set value=$2 where key=$1", [k, JSON.stringify(v)]);
  await db.exec("set session_replication_role = origin"); await db.exec("analyze");
  return r0;
}
