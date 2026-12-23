// C2-PLAN-BILD · 23.12.2026 — ein langer Verlauf in der Bank: `n` erfundene Einträge über `tage` Tage, dichter in der Arbeitszeit, mit den Arten der App. Keine echten Namen.
export async function vieleEintraege(db, n, tage = 60) {
  if (!n) return 0; const vor = (await db.query("select count(*)::int as n from public.event_log where quelle_key = 'verlauf'")).rows[0].n;
  await db.query(`insert into public.event_log (quelle_key, typ, am, domaene, aktion, akteur_name, rolle, ref_text, payload)
    select 'verlauf', 'verlauf', now() - make_interval(secs => (i::float / $1) * $2 * 86400 + (i * 7919 % 600)), d.dom, d.akt, 'Übung ' || (i % 40), d.rolle, null,
      jsonb_build_object('id', 'ueb-' || i, 'domaene_roh', d.dom, 'details', jsonb_build_object('anzahl', i % 9, 'block', i % 12, 'tag', i % 7, 'woche', '21.12-27.12.26', 'text', repeat('Übung ', 12)))
    from generate_series(1, $1) i join (values (0, 'plan', 'schicht_zugewiesen', 'einsatzleiter'), (1, 'bestaetigung', 'schicht_bestaetigt', 'mitarbeiter'), (2, 'app', 'client_fehler', 'mitarbeiter'), (3, 'notifications', 'notifications_gesendet', 'einsatzleiter'), (4, 'koordination', 'aufgabe_erinnert', 'administrator'), (5, 'durchfuehrung', 'checkin_gebucht', 'mitarbeiter')) d(k, dom, akt, rolle) on d.k = i % 6`, [n, tage]);
  await db.query("analyze public.event_log"); return vor;
}
