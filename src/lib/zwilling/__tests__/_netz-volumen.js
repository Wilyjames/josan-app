// ============================================================
//  M9 (02.12) netz-perf — LE VOLUME DU NETZ EN MODE RÉEL, pour les bancs de coût (hier : aucun banc à ce volume).
//  500 dossiers suivis, 13 Abläufe, 3 mois d'historique : state:ketten, state:koordination, netz_motor_vorgaenge,
//  netz_motor_aktionen, tagesbericht_netz_vorschlaege, notifications. DONNÉES INVENTÉES : aucun nom, aucun texte
//  libre ; des identifiants techniques (d0001, f_03…) et les comptes du monde des bancs (KONTEN).
//  Déterministe (graine fixe) : deux mondes construits avec les mêmes options sont identiques, hors uuid tirés par
//  la base. `heute` = le jour de Berlin de la base au moment du remplissage.
// ============================================================
import { KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

/** Générateur pseudo-aléatoire à graine (mulberry32). */
function zufall(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const SCHALTER_ECHT = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an",
  "netz:motor_1201": "an", "netz:stufen_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:zwilling_verlauf_1201": "an",
  "netz:leitstand_1201": "an", "netz:steuerung_1201": "an", "netz:leitung_entscheid_1201": "an" };

const ABT = ["einsatzleiter", "fuhrpark", "verwaltung", "projektmanager", "material", "qm"];
const PERSONEN = ["einsatzleiter", "teamleiter", "unterkunft", "fahrgemeinschaft", "projektmanager", "kraftstoff", "fuhrpark",
  "verwaltung", "material", "lnb", "qm", "statistiker"].map((k) => KONTEN[k].sub);

/**
 * Remplit la base `db` (monde des bancs, toutes migrations). Rend { heute, n } (nombres par table).
 * opts : dossiers (suivis, ouverts) 500 ; erledigt (dossiers finis sur 90 j) 1500 ; tage 90 ; ablaeufe 13 ; seed.
 */
export async function netzVolumen(db, { dossiers = 500, erledigt = 1500, tage = 90, ablaeufe = 13, seed = 1202, notifications = 20000, kanten = true } = {}) {
  const r = zufall(seed);
  const pick = (xs) => xs[Math.floor(r() * xs.length)];
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const heute = (await q("select to_char(public.tagesbericht_heute(), 'YYYY-MM-DD') h"))[0].h;
  const jetzt = Date.parse((await q("select to_char(now() at time zone 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') t"))[0].t);
  let tick = 0;   // chaque horodatage distinct (une milliseconde de plus) : les listes plafonnées (limit 5000) n'ont pas d'ex aequo à la coupe
  const zeit = (tageZurueck, std = 9) => new Date(jetzt - tageZurueck * 86400000 + (std - 9) * 3600000 + (tick += 1)).toISOString();
  const tag = (tageZurueck) => zeit(tageZurueck).slice(0, 10);

  // fonctions (12, plus einsatzleitung = la fonction du palier « Leitung »), Abteilungen, porteurs et remplaçants
  const F = ["einsatzleitung", ...Array.from({ length: 11 }, (_, i) => `f_${String(i + 1).padStart(2, "0")}`)];
  await q(`insert into public.tagesbericht_funktionen (id, name, position)
    select x, 'Funktion ' || o, o from unnest($1::text[]) with ordinality u(x, o) on conflict do nothing`, [F]);
  await q(`insert into public.tagesbericht_funktion_abteilungen (funktion_id, rolle)
    select x, ($2::text[])[1 + (o::int % 6)] from unnest($1::text[]) with ordinality u(x, o) on conflict do nothing`, [F, ABT]);
  const zu = F.flatMap((f, i) => [{ p: PERSONEN[i % PERSONEN.length], f, art: "haupt", rang: null },
    { p: PERSONEN[(i + 3) % PERSONEN.length], f, art: "vertretung", rang: 1 }]);
  await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang)
    select gen_random_uuid(), (z ->> 'p')::uuid, z ->> 'f', z ->> 'art', '2026-01-01', (z ->> 'rang')::smallint from jsonb_array_elements($1::jsonb) z`, [JSON.stringify(zu)]);

  // 13 modèles, 2 à 5 étapes ; le 12e est de paie (garde-fou), le 13e « client »
  const M = Array.from({ length: ablaeufe }, (_, i) => {
    const n = 2 + (i % 4);
    const id = i === 11 ? "lohn_monat" : i === 12 ? "rechnung_pruefen" : `ablauf_${String(i + 1).padStart(2, "0")}`;
    return { id, name: i === 11 ? "Monatsabschluss" : i === 12 ? "Rechnung prüfen" : `Ablauf ${i + 1}`,
      schritte: Array.from({ length: n }, (_, k) => ({ nr: k + 1, funktion_id: F[(i + k) % F.length], titel: `Schritt ${k + 1}`, frist_werktage: 1 + ((i + k) % 3) })) };
  });
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte)
    select m ->> 'id', m ->> 'name', 1, m -> 'schritte' from jsonb_array_elements($1::jsonb) m on conflict do nothing`, [JSON.stringify(M)]);
  const suivis = M.filter((m) => m.id !== "lohn_monat");

  // dossiers : ouverts (suivis) et finis (90 jours) ; quelques interrompus ; des chaînes d'autres sortes
  const ketten = []; const todos = []; const vg = []; const ak = [];
  const neu = (modell, nr) => ({ code: `folge_${nr}`, stand: "offen", rang: 0, freigabe: null });
  let k = 0;
  const dossier = (offen) => {
    k += 1;
    const m = pick(offen ? suivis : M);
    const anlass = `d${String(k).padStart(5, "0")}`;
    const id = `funktion_folge:${m.id}:${anlass}`;
    const n = m.schritte.length;
    const alter = offen ? 1 + Math.floor(r() * 25) : 3 + Math.floor(r() * (tage - 3));
    const aktuell = offen ? 1 + Math.floor(r() * n) : n + 1;
    const eintraege = m.schritte.map((s) => ({ ...neu(m.id, s.nr), stand: s.nr < aktuell ? "erledigt" : "offen" }));
    ketten.push({ id, kette: "funktion_folge", kontext: { folge: { modell: { id: m.id, version: 1 }, schritte: m.schritte.map(({ nr, funktion_id, frist_werktage }) => ({ nr, funktion_id, frist_werktage })) } },
      schritte: eintraege, abgebrochen: null, eroeffnetAm: zeit(alter) });
    const proSchritt = Math.max(1, Math.floor(alter / (n + 1)));
    for (const s of m.schritte) {
      if (s.nr > aktuell) break;
      const ab = alter - (s.nr - 1) * proSchritt;
      const fertig = s.nr < aktuell;
      const bis = Math.max(0, ab - Math.floor(r() * proSchritt));
      todos.push({ id: `kette:${id}:folge_${s.nr}`, status: fertig ? pick(["erledigt", "geprueft"]) : pick(["offen", "in_arbeit"]),
        deadline: tag(ab - s.frist_werktage - 1), createdAt: zeit(ab), ...(fertig ? { erledigtAm: zeit(bis, 15) } : {}) });
      if (m.id === "lohn_monat") continue;   // la paie n'est pas suivie
      const frist = tag(ab - s.frist_werktage - 1);
      vg.push({ ablauf_id: m.id, nr: s.nr, anlass, funktion_id: s.funktion_id, traeger: PERSONEN[F.indexOf(s.funktion_id) % PERSONEN.length],
        frist, eroeffnet_am: zeit(ab), stand: fertig ? "geschlossen" : "offen", geschlossen_am: fertig ? zeit(bis, 15) : null,
        geschlossen_von: fertig ? "motor" : null, grund: fertig ? "erledigt" : null });
      const schl = `${m.id}#${anlass}#${s.nr}`;
      if (fertig) {
        ak.push({ s: `schliessen:${schl}`, aktion: "schliessen", ablauf_id: m.id, nr: s.nr, anlass, grund: "erledigt", stufe: 3, zustand: "ausgefuehrt",
          erstellt_am: zeit(bis, 15), erledigt_am: zeit(bis, 15), erledigt_von: "motor", empf: 0 });
        if (s.nr < n) ak.push({ s: `weitergeben:${schl}`, aktion: "weitergeben", ablauf_id: m.id, nr: s.nr + 1, anlass, stufe: 2, zustand: "ausgefuehrt",
          erstellt_am: zeit(bis, 15), erledigt_am: zeit(bis, 15), erledigt_von: "motor", empf: 1, glocken_tag: tag(bis) });
      }
      // l'escalade : un rappel par palier franchi (au plus 3), exécuté ; un sur 25 refusé par la Leitung
      const retard = Math.max(0, (fertig ? (ab - bis) : ab) - s.frist_werktage - 1);
      for (let p = 1; p <= Math.min(3, retard); p += 1) {
        const am = Math.max(0, ab - s.frist_werktage - 1 - p);
        const nein = r() < 0.04;
        ak.push({ s: `erinnern:${schl}:${p}`, aktion: "erinnern", ablauf_id: m.id, nr: s.nr, anlass, palier: p, stufe: 2,
          zustand: nein ? "eingespruch" : "ausgefuehrt", erstellt_am: zeit(am, 8), erledigt_am: zeit(am, nein ? 10 : 8),
          erledigt_von: nein ? KONTEN.chefin.sub : "motor", empf: nein ? 0 : 1, glocken_tag: nein ? null : tag(am) });
        if (nein) break;
      }
    }
  };
  for (let i = 0; i < dossiers; i += 1) dossier(true);
  for (let i = 0; i < erledigt; i += 1) dossier(false);
  for (let i = 0; i < 300; i += 1) ketten.push({ id: `auf-${i}`, kette: pick(["neuer_auftrag", "fahrzeug_rueckgabe", "mangel"]), kontext: {}, schritte: [], abgebrochen: null });
  for (let i = 0; i < 3000; i += 1) todos.push({ id: `t-${i}`, status: pick(["offen", "erledigt", "in_arbeit"]), deadline: tag(Math.floor(r() * tage)), createdAt: zeit(Math.floor(r() * tage)) });
  // des gestes encore en attente (niveau 2 : wartet ; niveau 1 : vorgeschlagen) sur les étapes ouvertes, pour les écrans
  const offen = vg.filter((v) => v.stand === "offen");
  for (const v of offen.slice(0, 40)) ak.push({ s: `erinnern:${v.ablauf_id}#${v.anlass}#${v.nr}:w`, aktion: "erinnern", ablauf_id: v.ablauf_id, nr: v.nr, anlass: v.anlass, palier: 1, stufe: 2,
    zustand: "wartet", erstellt_am: zeit(0, 7), faellig_ab: zeit(-1, 7), empf: 1 });
  for (const v of offen.slice(40, 80)) ak.push({ s: `schliessen:${v.ablauf_id}#${v.anlass}#${v.nr}:v`, aktion: "schliessen", ablauf_id: v.ablauf_id, nr: v.nr, anlass: v.anlass, stufe: 1,
    grund: "erledigt", zustand: "vorgeschlagen", erstellt_am: zeit(1, 7), empf: 0 });
  for (const v of offen.slice(80, 100)) ak.push({ s: `schliessen:${v.ablauf_id}#${v.anlass}#${v.nr}:n`, aktion: "schliessen", ablauf_id: v.ablauf_id, nr: v.nr, anlass: v.anlass, stufe: 1,
    grund: "erledigt", zustand: "abgelehnt", erstellt_am: zeit(3, 7), erledigt_am: zeit(2, 10), erledigt_von: KONTEN.chefin.sub, empf: 0 });

  if (kanten && ketten.length > 10) {   // les cas de bord des lectures : interrompu, étape illisible, tâche stornée, date cassée
    ketten[3] = { ...ketten[3], abgebrochen: { grund: "doppelt" } };
    ketten[5].kontext.folge.schritte.push({ nr: "x", funktion_id: F[1] });
    const t7 = todos.find((t) => t.id.startsWith(`kette:${ketten[7].id}:`)); if (t7) t7.status = "storniert";
    const t9 = todos.find((t) => t.id.startsWith(`kette:${ketten[9].id}:`) && t.erledigtAm); if (t9) t9.createdAt = "kaputt";
  }
  await q("set session_replication_role = replica");
  await q(`insert into public.app_state (key, value, version) values ('state:ketten', $1, 1), ('state:koordination', $2, 1)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify(ketten), JSON.stringify({ todos })]);
  await q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, traeger_art, frist, eroeffnet_am, stand, geschlossen_am, geschlossen_von, grund)
    select x.ablauf_id, x.nr, x.anlass, 'dossier', x.funktion_id, x.traeger, 'haupt', x.frist, x.eroeffnet_am, x.stand, x.geschlossen_am, x.geschlossen_von, x.grund
      from jsonb_to_recordset($1::jsonb) x(ablauf_id text, nr int, anlass text, funktion_id text, traeger uuid, frist date, eroeffnet_am timestamptz,
                                           stand text, geschlossen_am timestamptz, geschlossen_von text, grund text)`, [JSON.stringify(vg)]);
  await q(`insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, palier, grund, stufe, simuliert, zustand,
      faellig_ab, empfaenger, erstellt_am, erledigt_am, erledigt_von, glocken_tag)
    select x.aktion || ':' || v.id::text || coalesce(':' || x.palier, '') || case when x.s like '%:w' then ':w' when x.s like '%:v' then ':v' when x.s like '%:n' then ':n' else '' end,
           x.aktion, v.id, x.ablauf_id, x.nr, x.anlass, x.palier, x.grund, x.stufe, false, x.zustand, x.faellig_ab,
           case when x.empf > 0 then array[v.traeger] end, x.erstellt_am, x.erledigt_am, x.erledigt_von, x.glocken_tag
      from jsonb_to_recordset($1::jsonb) x(s text, aktion text, ablauf_id text, nr int, anlass text, palier int, grund text, stufe int, zustand text,
                                           faellig_ab timestamptz, empf int, erstellt_am timestamptz, erledigt_am timestamptz, erledigt_von text, glocken_tag date)
      join public.netz_motor_vorgaenge v on v.ablauf_id = x.ablauf_id and v.anlass = x.anlass
       and v.nr = case when x.aktion = 'weitergeben' then x.nr - 1 else x.nr end`, [JSON.stringify(ak)]);
  // propositions du réseau sur 90 jours (décidées), quelques-unes ouvertes
  await q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, stufe, stand, erstellt_am, entschieden_am, entschieden_von)
    select 'starten', ($1::text[])[1 + (g % cardinality($1::text[]))], null, 'glocke_typ_' || (g % 7) || ':o' || g, 'glocke:glocke_typ_' || (g % 7), 1,
           case when g <= 25 then 'offen' when g % 3 = 0 then 'verworfen' else 'angenommen' end,
           now() - make_interval(hours => (g * 7) % ($2::int * 24)),
           case when g > 25 then now() - make_interval(hours => (g * 7) % ($2::int * 24)) + interval '2 hours' end,
           case when g > 25 and g % 5 <> 0 then $3::uuid end
      from generate_series(1, 3000) g`, [suivis.map((m) => m.id), tage, KONTEN.chefin.sub]);
  await q(`insert into public.notifications (empfaenger_id, typ, prioritaet, titel, created_at, quelle_id)
    select ($1::uuid[])[1 + (g % cardinality($1::uuid[]))], case when g % 3 = 0 then 'netz_motor' else 'typ_' || (g % 11) end, 'info',
           'Hinweis', now() - make_interval(mins => (g * 37) % ($2::int * 1440)), 'q:' || g
      from generate_series(1, $3::int) g`, [PERSONEN, tage, notifications]);
  if (kanten) {   // des uuid dans anlass / signal (pseudonymes), des Glocken à juger, des remplaçants empêchés, une fonction sans personne
    const u = (i) => `0000aaaa-0000-4000-8000-${String(i).padStart(12, "0")}`;
    await q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, stufe, stand, erstellt_am)
      select 'starten', $1, null, 'typ_vor:' || ($2::text[])[g], 'glocke:typ_vor', 1, 'offen', now() - interval '1 hour' from generate_series(1, 20) g`,
    [suivis[1].id, Array.from({ length: 20 }, (_, i) => u(i + 1))]);
    await q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, signal, herkunft, funktion_id, traeger, traeger_art, frist, eroeffnet_am)
      select $1, 1, 'typ_sig:' || ($2::text[])[g], 'glocke:typ_sig', 'motor', $3, $4, 'haupt', current_date - 3, now() - interval '4 days' from generate_series(1, 10) g`,
    [suivis[2].id, Array.from({ length: 10 }, (_, i) => u(100 + i)), suivis[2].schritte[0].funktion_id, PERSONEN[0]]);
    await q(`insert into public.notifications (empfaenger_id, typ, prioritaet, titel, quelle_id, zurueckgezogen_am)
      select $1, t, 'info', 'Hinweis', q, case when g = 1 then now() end from (
        select g, 'typ_vor' t, ($2::text[])[g] q from generate_series(1, 10) g
        union all select g, 'typ_sig', ($3::text[])[g] from generate_series(1, 5) g) x`,
    [PERSONEN[1], Array.from({ length: 10 }, (_, i) => u(i + 1)), Array.from({ length: 5 }, (_, i) => u(100 + i))]);
    await q(`insert into public.tagesbericht_absagen (funktion_id, profil_id, datum)
      select z.funktion_id, z.profil_id, current_date - d from public.tagesbericht_zuordnungen z, generate_series(1, 20, 4) d
       where z.art = 'vertretung' and z.funktion_id in ('f_01', 'f_02') on conflict do nothing`);
    await q(`insert into public.tagesbericht_funktionen (id, name, position) values ('f_ohne', 'Funktion ohne', 98), ('f_leer', 'Funktion leer', 99) on conflict do nothing`);
    await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values (gen_random_uuid(), $1, 'f_ohne', 'haupt', '2026-01-01')`, [PERSONEN[2]]);
  }
  await q("set session_replication_role = origin");
  if (kanten) {
    await q(`insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('signal', 'glocke:typ_sig', 'alle', 2),
      ('signal', 'glocke:x:' || $1, 'erinnern', 1), ('schritt', $2 || '#1', 'schliessen', 2) on conflict do nothing`, ["0000aaaa-0000-4000-8000-000000000999", suivis[3].id]);
  }
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(SCHALTER_ECHT)]);
  await q(`update public.netz_motor_einstellungen set werte = $1::jsonb, version = 2 where id = 1`,
    [JSON.stringify(kanten ? { testmodus: false, schritt_ende: { [`${suivis[0].id}#1`]: { quelle: "glocke:typ_ende", wenn: "da" } } } : { testmodus: false })]);
  await q(`update public.netz_motor_uhr set an_seit = now() - make_interval(days => $1::int), echt_seit = now() - make_interval(days => $1::int),
    stufen_seit = now() - make_interval(days => $1::int), letzter_lauf = now() - interval '15 minutes', letzter_modus = 'echt' where id = 1`, [tage]);
  await q("analyze");
  const n = (await q(`select (select count(*) from public.netz_motor_vorgaenge)::int vorgaenge,
    (select count(*) from public.netz_motor_vorgaenge where stand = 'offen')::int offen,
    (select count(*) from public.netz_motor_aktionen)::int aktionen, (select count(*) from public.tagesbericht_netz_vorschlaege)::int vorschlaege,
    (select count(*) from public.notifications)::int notifications, (select length(value) from public.app_state where key = 'state:ketten')::int ketten_bytes,
    (select length(value) from public.app_state where key = 'state:koordination')::int koordination_bytes`))[0];
  return { heute, n, ketten: ketten.length, todos: todos.length };
}
