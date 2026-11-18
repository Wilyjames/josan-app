# Interrupteur `lohn:zb_fremd_schreiben_1118` — state:zeitbefunde : sur l'entrée d'un collègue, le Mitarbeiter n'écrit que la Meldung (18.11.2026, HOTFIX)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:zb_fremd_schreiben_1118"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `public.lohn_zb_fremd_an()` (migration `20261118150400_lohn_zb_fremd_schreiben.sql`). Interrupteur SERVEUR. **Seul M6 allume.** Staging d'abord.

## Pourquoi (constat M3.paie dfga)
La règle MA de `state:zeitbefunde` (`{"form":"karte","eigen":"ort_team"}`) laisse un compte Mitarbeiter changer TOUTE entrée de son Block-Tag. L'attribution de la paie passe par la clé, sauf le repli sans sid (`zeitbefund:abrechnung_ohne_sid` = an en prod) qui apparie par nom + jour + case : un MA qui renomme l'entrée d'un collègue à son nom fait perdre son décompte au collègue, et dans la même case le décompte (minutes décidées par le Lohn) peut aller sur SA paie. Un maId posé à la main voyage aussi dans le Zeitbefund.

| AUS (aujourd'hui) | `"an"` | Type | Banc |
|---|---|---|---|
| Rien ne change : codes et valeurs identiques, MA et bureau, vue Sakra AUS et AN. | Session MITARBEITER seulement (`app_state_ma_sitzung`), déclencheur `trg_15zb_lohn_zb_fremd` (après `trg_15_app_state_ma_eigene`, avant la Listen-Wache). Entrée EXISTANTE qui n'est pas la sienne (identité par `person.name` replié ; sans nom, la part `\|p:` de la clé — jamais par maId) : retirée ou clé renommée → 42501 ; modifiée → seuls `ts` et `quellen.praesenz` (la Meldung, `zeitbefundRepository.melden`) peuvent changer, sinon 42501 (person.name, person.maId, ort, sid, tag, korrekturen, klaerungRef, autres quellen). Ses entrées et les entrées nouvelles : la règle d'aujourd'hui. Bureau : non jugé. | écriture fermée (serveur) — aucun calcul ne change | `src/__tests__/lohn-1118/zb-fremd-schreiben-pglite.test.js` |

Comparaison : null JSON = absent ; à la racine `""`, `[]`, `{}` = absent (le squelette `leeresZusatz` pose `klaerungRef: null`, `korrekturen: []`, `person.maId: null`) ; `person.name` comparé après repli des espaces (comme `clean`), casse gardée.

## Avant de basculer (lecture seule)
```sql
select count(*) from pg_trigger where tgname = 'trg_15zb_lohn_zb_fremd';   -- 1
```
## Basculer
```sql
update public.app_config set value = value || '{"lohn:zb_fremd_schreiben_1118": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging) : compte Mitarbeiter Sakra — Meldung (présent / absent) sur un collègue de son équipe : passe ; renommer l'entrée d'un collègue : refusé (42501). Bureau : inchangé.
Retour en arrière : supprimer l'entrée. Retrait complet : ROLLBACK écrit dans la migration.

## Réserves
- Une entrée NOUVELLE (collègue sans Zeitbefund) reste jugée par la règle d'aujourd'hui (ort_team) : son contenu n'est pas borné ici (le décompte y est fermé par `trg_19z_zb_abrechnung_nur_lohn` quand `lohn:abrechnung_nur_lohn` est AN).
- Train : `c-eventlog-stand-ohne-transition` compte 111 sur cette branche ; avec 160000 (`trg_19z_lohn_monat_antraege`, aussi 110 → 111) l'union fait 112.
