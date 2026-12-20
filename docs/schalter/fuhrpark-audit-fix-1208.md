# `fuhrpark:audit_fix_1208`: le visible de l'audit Fuhrpark / Material / Kraftstoff du 08.12

**Lot** M3 (08.12.2026), worktree `wt-fpfix`. Client seulement, aucune migration sous la clé.
**État livré** : ALLUMÉ (règle de la propriétaire du 08.12, « rien ne se livre éteint »). La clé reste le bouton de retour.
Les vrais correctifs (B1, B2, B3, G1–G12, G17) passent sans clé. La RPC `fuhrpark_abzug_entscheid_status`
(migration `20261208013200`, inverse `supabase/rollback/20261208013200_fuhrpark_abzug_entscheid_status_inverse.sql`) est aussi sans clé :
sans elle, le client lit `[]`, l'écran d'avant.

| Point | AUS (écran d'hier) | AN |
|---|---|---|
| C1–C10, G13–G16 | comme avant | voir `src/modules/fuhrpark/auditFix1208.js` et les bancs `src/__tests__/fp-audit-1208/` |
| CSS (a) Notfall-Tankung « Getankt am » | le gabarit du navigateur et « Datum wählen » se superposent | un seul texte, l'input natif réapparaît au focus |
| CSS (b) Verlust melden, 1280 px | date décalée à côté de son libellé | date sous son libellé, alignée sur « Menge » |
| CSS (c) Schaden / Panne / Unfall, sombre | le choix se fond dans les autres | choix `--mx-auf-nacht` sur `--mx-nacht`, ≥ 3:1 face aux autres, texte ≥ 4.5:1 |
| gros-1 n°1 Kfz-Kosten | `ereignisId` suit un changement de véhicule, la porte le range tel quel | changer de véhicule vide le lien ; la porte ne garde `ereignisId` que s'il désigne un Ereignis du MÊME véhicule |
| gros-1 n°8 fichiers | Anhang d'Ereignis et Rechnung de Panne : id neuf à chaque essai, fichier laissé à l'annulation | id gardé d'un essai à l'autre ; formulaire quitté sans envoi : le fichier posé est retiré (gardé si un envoi a été tenté) |
| gros-1 n°11 clefs d'envoi | la clef d'une création perdue resservait au formulaire suivant | une clef par formulaire ouvert (Ereignis, Kfz-Kosten, Versicherung) |
| gros-1 n°19–21 dates | jour et mois LOCAUX du poste ; « AAAA-MM-JJ » lu à minuit UTC | jour et mois de Berlin ; une date seule se lit telle quelle |
| gros-1 n°22 Versicherung | puce verte quel que soit le statut | aktiv vert ; gekündigt, abgelaufen, beendet… rouge ; autre texte neutre |
| gros-1 n°23 ADAC | double appui, deux écritures | une seule |
| gros-1 n°24 Protokolle | recherche sans procès-verbal : la section disparaît | « Keine Protokolle zu dieser Suche. », le compteur compte les résultats |
| gros-1 n°26 Periode ✎ | la porte seule refuse | permis et créneau rejoués avant l'envoi (le TÜV reste à la porte) |
| gros-1 n°35 TÜV abgelaufen | « Protokoll unterschreiben » actif, refus en fin de feuille | bouton fermé, motif en `title` |

Non retenus : n°25 (ListenFilter dit déjà « Keine Treffer für … »), n°27 (`darfFs` épinglé par
`m5-t42-a9`. App passe toujours un `drole`, `KEIN_PROFIL` sans profil, donc le cas vide n'existe pas en prod). n°28 : `tt` est l'identité, rien de visible.

**Paie** : aucun montant de paie ne change sous AN. Rien sous la clé n'écrit `state:lohnabzug_fuhrpark` ni un calcul Lohn.
n°1 touche la statistique des coûts Fuhrpark (Statistiker / Verwaltung), pas la paie.

**Comptage à blanc (prod, lecture seule)** : la requête ci-dessous (`begin transaction read only` … `rollback`, comptes seulement).
Il compte les Kfz-Kosten dont le lien Ereignis désigne un autre véhicule ou un Ereignis absent (n°1 : à leur prochaine
sauvegarde, le lien tombe), et les polices dont la puce changera de couleur (n°22). À lancer par qui a le droit de lire la prod
(résultat : NON MESURÉ par M3, l'accès prod lui a été refusé).

```sql
-- Comptage à blanc, clé fuhrpark:audit_fix_1208 (gros-1). LECTURE SEULE, comptes seulement, aucune donnée nominative.
begin transaction read only;
with s as (select value v from public.app_state where key = 'state:fuhrpark'),
k as (select x from s, jsonb_array_elements(coalesce(s.v->'kfzKosten','[]'::jsonb)) x),
e as (select x from s, jsonb_array_elements(coalesce(s.v->'ereignisse','[]'::jsonb)) x),
vs as (select x from s, jsonb_array_elements(coalesce(s.v->'versicherungen','[]'::jsonb)) x)
select
 (select value->>'fuhrpark:audit_fix_1208' from public.app_config where key = 'read_from') as schalter_jetzt,
 (select count(*) from k) as kfzkosten,
 (select count(*) from k where coalesce(x->>'ereignisId','') <> '') as kfzkosten_mit_ereignis,
 (select count(*) from k where coalesce(x->>'ereignisId','') <> '' and not exists (select 1 from e
    where e.x->>'id' = k.x->>'ereignisId' and coalesce(e.x->>'fahrzeugId','') = coalesce(k.x->>'fahrzeugId',''))) as n1_lien_faux,
 (select count(*) from vs) as versicherungen,
 (select count(*) from vs where lower(trim(coalesce(x->>'status',''))) not in ('', 'aktiv')) as n22_puce_change,
 (select count(*) from e) as ereignisse,
 (select jsonb_array_length(coalesce(v->'protokolle','[]'::jsonb)) from s) as protokolle;
rollback;
```

**Allumer** : `update public.app_config set value = value || '{"fuhrpark:audit_fix_1208":"an"}'::jsonb where key = 'read_from';`
**Vérifier** : `select value->>'fuhrpark:audit_fix_1208' from public.app_config where key = 'read_from';` → `an`. Ensuite, à l'écran
Kfz-Kosten, changer le véhicule d'une ligne reliée vide « Gehört zu Ereignis ».
**Éteindre (retour)** : `update public.app_config set value = value - 'fuhrpark:audit_fix_1208' where key = 'read_from';`
Toute autre valeur vaut AUS. Rien à défaire en base : sous la clé, rien n'est écrit d'autre que ce que l'écran écrivait déjà.
**Bancs** : `src/__tests__/fp-audit-1208/` (dont `gros1-kfzkosten-ereignis.test.js`, `gros1-fuhrpark-bereich-browser.test.js` avec la scène
`buehne/fuhrpark-bereich.html`, `motif-buehne.test.js` « CSS (a) (b) (c) »). Captures : `BANC_BILDER=<dossier>`.
