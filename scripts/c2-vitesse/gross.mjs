// C2-VITESSE — grossit le monde de banc à une taille réaliste (données INVENTÉES ; Abläufe = forme de la fixture du dépôt
// ablaeufe-prod-20261207-nach-v1.json, qui ne porte aucun nom de personne). Triggers coupés pendant le remplissage.
import fs from "node:fs";
const FIX = "src/modules/tagesbericht/__tests__/fixtures/ablaeufe-prod-20261207-nach-v1.json";
export async function weltGross(db, f = 1) {
  const n = {}; const fehler = [];
  const q = async (name, sql, p = []) => { try { const r = await db.query(sql, p); n[name] = (n[name] || 0) + (r.affectedRows || 0); } catch (e) { fehler.push(name + ": " + String(e.message).slice(0, 140)); } };

  const A = JSON.parse(fs.readFileSync(FIX, "utf8")).ablaeufe;
  const fun = [...new Set(A.flatMap((a) => (a.schritte || []).map((s) => s.funktion_id).filter(Boolean)))];
  for (const [i, id] of fun.entries()) await q("funktionen", "insert into public.tagesbericht_funktionen (id, name, position) values ($1, $2, $3) on conflict do nothing", [id, "Funktion " + id, i]);
  for (const a of A) await q("ablaeufe", "insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing", [a.id, a.name, JSON.stringify(a.schritte || [])]);
  const stAlt = A.flatMap((a) => (a.schritte || []).map((s) => [a.id, s.nr]));
  // h85+ (hotfix:alt_weg_1217 an en prod) : le moteur ne garde que les Abläufe du catalogue tiré du code (jumeau_katalog_1216) ;
  // les lignes du moteur prennent donc ces pas-là quand la table existe (comme la prod), sinon les anciens.
  let stNeu = [];
  try { const r = await db.query("select ablauf_id, nr from public.jumeau_katalog_1216 order by ablauf_id, nr"); stNeu = r.rows.map((x) => [x.ablauf_id, Number(x.nr)]); } catch { stNeu = []; }
  const st = stNeu.length ? stNeu : stAlt;
  n.katalog_pas = stNeu.length;
  // Eskalation : une chaîne pour 1 pas sur 3, 50 × f versions
  for (const [k, [aid, nr]] of stAlt.entries()) if (k % 3 === 0) await q("ketten", "insert into public.netz_eskalation_ketten (ablauf_id, nr, kette, version) values ($1, $2, $3::jsonb, $4) on conflict do nothing", [aid, nr, JSON.stringify(["erinnerung", "leitung"]), k + 1]);
  for (let v = 1; v <= 80 * f; v++) { const [aid, nr] = stAlt[v % stAlt.length]; await q("versionen", "insert into public.netz_eskalation_versionen (version, art, ablauf_id, nr, alt, neu, quelle, grund, geaendert_am, ergebnis) values ($1, 'anwenden', $2, $3, '[]', '[\"leitung\"]', 'hand', 'Bank', now() - make_interval(hours => $1::int), '{}'::jsonb) on conflict do nothing", [v, aid, nr]); }
  // Motor : actions, vorgänge, vorschläge sur 60 jours
  for (let i = 0; i < 3000 * f; i++) { const [aid, nr] = st[i % st.length]; await q("aktionen", `insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, anlass, stufe, simuliert, zustand, erledigt_am, erledigt_von, erstellt_am)
    values ($1, $2, $3, $4, 'bank', 2, $5, $6, now() - ($7 || ' minutes')::interval, $8, now() - ($7 || ' minutes')::interval)`, ["bank-" + i, i % 4 ? "erinnern" : "starten", aid, nr, i % 7 === 0, i % 7 === 0 ? "simuliert" : i % 5 ? "ausgefuehrt" : "wartet", i * 29, i % 2 ? "motor" : null]); }
  for (let i = 0; i < 800 * f; i++) { const [aid, nr] = st[i % st.length]; await q("vorgaenge", "insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, stand, eroeffnet_am, geschlossen_am) values ($1, $2, $6, $3, $4, now() - ($5 || ' hours')::interval, case when $4 = 'offen' then null else now() end)", [aid, nr, i % 3 ? "motor" : "dossier", i % 4 ? "geschlossen" : "offen", i, "bank" + i]); }
  for (let i = 0; i < 1500 * f; i++) { const [aid, nr] = st[i % st.length]; await q("vorschlaege", "insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, stufe, stand, automatisch_am, automatisch_grund, erstellt_am) values ('starten', $1, $2, 'bank', 'bank:' || $5, 1, $3, now() - ($4 || ' minutes')::interval, 'stufe3', now() - ($4 || ' minutes')::interval)", [aid, nr, i % 3 ? "automatisch" : "offen", i * 41, "v" + i]); }
  // Zwilling : verlauf, szenarien, selbstständigkeit, autonomie, fristen
  for (let i = 0; i < 600 * f; i++) await q("verlauf", "insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von_profil, am) values ('autonomie', $1, '1', '2', 'Bank', 'leitung', now() - ($2 || ' hours')::interval)", ["ziel-" + (i % 90), i]);
  for (let i = 0; i < 120 * f; i++) await q("szenarien", "insert into public.zwilling_szenario (titel, art, modus, eingaben, ergebnis, erstellt_am) values ($1, 'ablauf_ausfall', $2, '{}'::jsonb, '{}'::jsonb, now() - ($3 || ' hours')::interval)", ["Szenario " + i, i % 2 ? "entwurf" : "training", i]);
  const B = ["global", "planung", "terrain", "leistung", "projekte", "geld", "ressourcen", "konformitaet", "kommunikation", "ablaeufe", "zentral"];
  for (let v = 1; v <= 40; v++) await q("selbst", "insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund) values ($1, $2, $3, 'Bank')", [B[v % B.length], 1 + (v % 4), v]);
  await q("autonomie", "insert into public.zwilling_autonomie (katalog_id, stufe) select id, 1 + (abs(hashtext(id)) % 4) from public.zwilling_katalog where abs(hashtext(id)) % 9 = 0 on conflict do nothing");
  await q("stufen", "insert into public.netz_motor_stufen (art, element, aktion, stufe) select 'ablauf', a.element, 'starten', 1 + (abs(hashtext(a.element)) % 3) from public.zwilling_anker a where a.art = 'modell' on conflict do nothing");
  await q("stufen", "insert into public.netz_motor_stufen (art, element, aktion, stufe) select 'ablauf', id, 'starten', 2 from public.tagesbericht_ablaeufe on conflict do nothing");


  return { n, fehler: [...new Set(fehler.map((x) => x.slice(0, 150)))].slice(0, 12), fehlerZahl: fehler.length };
}
