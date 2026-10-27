-- =============================================================================
-- W4 « QM SIEHT ALLES, NUR LESEND » (27.10.2026) — INHABER-ENTSCHEID, EN DONNÉES.
-- =============================================================================
-- INHABER (via coordination) : « QM: sieht ALLE Menüs, aber nur LESEND (kein
-- Schreibrecht), um Fehler zu finden. … Beträge € je Person und
-- Gesundheitsdateien bleiben für qm nach den früheren Inhaber-Entscheiden
-- maskiert (Ansicht offen, Werte maskiert). »
--
--  ① chaque menu du catalogue (`ansicht.*`), sauf System-Health (`ansicht.diagnose`) :
--     l'écran ne s'ouvre qu'au master (fixé dans le code, Wortlaut n304) — le
--     donner rendrait le menu visible sur un refus ;
--  ② chaque droit de LECTURE du catalogue (art 'lesen'), SAUF les montants par
--     personne et la santé : lohn.betraege_lesen, personalkosten.select,
--     personal.gesundheit_lesen, dokumente.medizinisch.select — la vue s'ouvre,
--     les projections de RLS-Lesen masquent ces valeurs ; et lesen.thema.lohn
--     (les Mitteilungen de paie se lisent en clair, aucune projection ne les
--     masque) ;
--  ③ AUCUN droit d'écriture nouveau (`schreiben.*`, `*.write`, `sonder.*`) : les
--     écritures de fond d'un lecteur sont sautées sans trace (torwache.still),
--     un geste de la main reçoit le refus nommé.
--
-- ROLLBACK : les lignes ajoutées sont journalisées par trg_99_audit
-- (event_log, tabelle role_permissions) ; les retirer, ou dans la matrice.
-- =============================================================================

insert into public.role_permissions (rolle, permission)
select 'qualitaetsmanagement', k.recht
  from public.rechte_katalog k
 where k.art in ('ansicht', 'lesen')
   and k.recht not in ('lohn.betraege_lesen', 'personalkosten.select',
                       'personal.gesundheit_lesen', 'dokumente.medizinisch.select',
                       'lesen.thema.lohn', 'ansicht.diagnose')
on conflict do nothing;
