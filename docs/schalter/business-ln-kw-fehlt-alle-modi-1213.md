# business:ln_kw_fehlt_alle_modi_1213 — « LN der KW fehlt » au serveur pour les autres modes de LN (Z1, lot N3, 13.12.2026)

**Constat (audit app-BUSINESS-1213, MOYEN « 4→5 LN manquant »)** : le filet serveur « LN der KW <n> noch nicht erzeugt » (`ln_offenbach_ln_fehlt_pruefen`, 20261208003400) ne vaut que pour les projets `ln_modus = infrago_buero`. Pour les autres Kästen, le LN manquant ne se voyait que dans la file du profil, côté client. Aucune cloche serveur, rien sans navigateur ouvert.

- **AN** (`20261213200600`, pg_cron `n3-ln-kw-fehlt-alle` le lundi à 05:35 UTC, avant l'envoi ln-mail) : pour la semaine écoulée, une cloche « LN der KW <n> noch nicht erzeugt ».
  - Destinataires : `dispo:lnb` **et** `dispo:chefin`. Priorité `wichtig`. Typ `ln_kw_fehlt`.
  - Le texte nomme le chantier, la KW et le nombre de jours. La quelle est `ln-kw-fehlt-alle:<AAAA-Wnn>:b<bloc>`.
  - **Règle du jour** : identique au filet Büro. Un jour est planifié et a une personne posée ; seul « Storniert » dispense ; un Ausfall reste dû.
  - **Périmètre** : tout Kasten qui n'appartient pas à un projet `infrago_buero`. Ceux-là gardent leur filet ; les deux ne se doublent pas.
  - **Couverture** (modes classiques, lue au plus large : « noch nicht erzeugt »). Un jour est couvert par l'un de ces éléments :
    - la croix LN du jour au plan ;
    - un LN du magasin `state:ln` pour la box ou pour le jour, sauf s'il est `abgelehnt` ;
    - un document LN né du plan, dont les `sids` contiennent le sid du jour, ni archivé ni effacé.
  - **Retrait** : la KW écoulée et les 6 d'avant sont rejugées à chaque passage. Une cloche dont le Kasten est désormais couvert est retirée (`zurueckgezogen_am`, jamais de DELETE).
- **Limite** : la couverture lit le magasin `state:ln` (mode KV). En mode tables du LN, elle peut sonner pour un LN présent seulement dans les tables. C'est une raison de plus pour garder la clé AUS jusqu'à la décision.
- **AUS** : « aus » est rendu avant toute lecture ; rien n'est écrit.
- **Droits** : SECURITY DEFINER. `_pruefen` est exécutable par service_role seul ; `_kaesten` et `_ticken` par personne.
- **Paie** : rien de lu ni d'écrit.
- **Retour** : la clé ≠ « an ». Inverse `supabase/rollback/20261213200600_n3_ln_kw_fehlt_alle_inverse.sql` : il retire le job et les fonctions, n'efface ni ne rouvre aucune cloche, et refuse tant que la clé est AN.

Banc : `src/__tests__/n3-circuits-1213/a-ln-kw-fehlt-alle-pglite.test.js`.
