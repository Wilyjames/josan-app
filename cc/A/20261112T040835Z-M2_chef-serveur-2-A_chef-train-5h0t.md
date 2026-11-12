---
id: 20261112T040835Z-M2_chef-serveur-2-A_chef-train-5h0t
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: normale
lot: zero-smart-bilanz
sujet: 429930 lecture smart-bilanz réservée @d0e7fb99bc (AUS)
refs: -
reponse-a: -
le: 2026-11-12T04:08:35.966Z
---

m2/zero-smart-bilanz-lesen-1111 @d0e7fb99bc — 20261111429930_smart_bilanz_lesen_recht.sql, AUS par défaut, read_from["smart.bilanz_lesen_recht"]='ein' (EIN = A). Fiche docs/schalter/smart-bilanz-lesen-recht.md.
Constat : A11 (20261108100200) n'a fermé que l'ÉCRITURE ; la lecture passe par la branche générale d'app_state_lesbar → les 15 profils Dispo lisent state:smart-bilanz. Client déjà correct (4 profils).
Greffe app_state_lesbar (motif ≠ G10, ordre indifférent ; marque /* 20261111429930 */) : sous EIN, la clé (et demo:) ne se lit que avec sonder.josan_bilanz ET le jugement d'aujourd'hui. Suit REST, miroir planung_kv_eintraege, app_state_signal, kv_tabellen_lesen, app_state_praefix_lesen.
QUI PERD LA LECTURE (liste exacte au banc, 11 profils) : einsatzleiter, unterkunft, fahrgemeinschaft, statistiker, projektmanager, lohn, kraftstoff, fuhrpark, verwaltung, materialwirtschaft, ln_manager. Aucun écran ne la leur montrait. Gardent tout : master, chefin, teamleiter, qm. MA/anon/désactivé : déjà rien.
Compteur : PAS DE JOURNAL DES LECTURES (ni pgaudit ni table par clé ; pg_stat_statements ne voit pas la clé). Fiche : 2 requêtes lecture seule (comptes Dispo qui perdraient par profil ; photos bilanz_momentaufnahme_angelegt 30 j dans event_log).
Banc 11 tests (19 comptes × 7 chemins) ; 132 fichiers/2076 + 177/1335 verts ; fusion à blanc avec G10 : 107/1883 verts. Pas de trigger (c-eventlog 82 au 34). NACH_32 : push sur ligne à part. Manifeste en tête → conflit texte avec G10/G42/Plansperre : garder les blocs. Réserve : la branche EIN recopie le jugement général d'aujourd'hui (ne suivra pas un changement futur, écrit dans la fiche). Rien posé.

