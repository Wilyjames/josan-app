# Interrupteur `lohn:zb_fremd_schreiben_1118` — state:zeitbefunde : sur l'entrée d'un collègue, le Mitarbeiter n'écrit que la Meldung (18.11.2026, HOTFIX)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:zb_fremd_schreiben_1118"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `public.lohn_zb_fremd_an()` (migration `20261118150400_lohn_zb_fremd_schreiben.sql`), côté SERVEUR, et par `zusatzBasis` (`src/modules/zeitbefund/repository.js`, `schalterAn`), côté CLIENT (CTRL 8aah). **Seul M6 allume**, et seulement APRÈS le déploiement du client corrigé. Staging d'abord.

**Dépendance (M3.paie k4wh) : `lohn:abrechnung_nur_lohn` = `an`** (le décompte d'une entrée NOUVELLE est fermé par `trg_19z_zb_abrechnung_nur_lohn`). Ne pas allumer cette clé si elle est AUS.

## Pourquoi (constat M3.paie dfga)
La règle MA de `state:zeitbefunde` (`{"form":"karte","eigen":"ort_team"}`) laisse un compte Mitarbeiter changer TOUTE entrée de son Block-Tag. L'attribution de la paie passe par la clé, sauf le repli sans sid (`zeitbefund:abrechnung_ohne_sid` = an en prod) qui apparie par nom + jour + case : un MA qui renomme l'entrée d'un collègue à son nom fait perdre son décompte au collègue, et dans la même case le décompte (minutes décidées par le Lohn) peut aller sur SA paie. Un maId posé à la main voyage aussi dans le Zeitbefund.

| AUS (aujourd'hui) | `"an"` | Type | Banc |
|---|---|---|---|
| Rien ne change : codes et valeurs identiques, MA et bureau, vue Sakra AUS et AN. | Session MITARBEITER seulement (`app_state_ma_sitzung`), déclencheur `trg_15zb_lohn_zb_fremd` (après `trg_15_app_state_ma_eigene`, avant la Listen-Wache). Entrée EXISTANTE qui n'est pas la sienne (identité par `person.name` replié ; sans nom, la part `\|p:` de la clé — jamais par maId) : retirée ou clé renommée → 42501 ; modifiée → seuls `ts`, `quellen.praesenz` (la Meldung, `zeitbefundRepository.melden`) et `quellen.ist` (l'Ist du Sakra, `istSetzen`) peuvent changer, sinon 42501 (person.name, person.maId, ort, sid, tag, korrekturen, klaerungRef, autres quellen). Ses entrées et les entrées nouvelles : la règle d'aujourd'hui. Bureau : non jugé. | écriture fermée (serveur) — aucun calcul ne change | `src/__tests__/lohn-1118/zb-fremd-schreiben-pglite.test.js` |

Comparaison : null JSON = absent ; à la racine `""`, `[]`, `{}` = absent (le squelette `leeresZusatz` pose `klaerungRef: null`, `korrekturen: []`, `person.maId: null`) ; `person.name` comparé après repli des espaces (comme `clean`), casse gardée.

## Client (CTRL 8aah, À REPRENDRE sur 7021d7f176)
La vraie Meldung du Sakra (`Zeiterfassung.jsx` → `repository.melden`) passait `person` et `ort` de la LIGNE DU PLAN à `leeresZusatz`. Or la ligne porte `person.maId` venu de la Durchführung (`adapter.js`), et la ligne peut avoir bougé dans le plan (`pi`). Le serveur refusait donc la Meldung (42501) sous AN.
Choix LOHN : **corriger le client, le serveur reste strict**. Sous la clé AN, `zusatzBasis(alt, …)` garde, pour une entrée EXISTANTE, SON `person` (nom, maId) et SON `ort`. Une entrée nouvelle, ou la clé AUS, suit la règle d'aujourd'hui. Deux portes passent par là : `melden` (Meldung) et `istSetzen` (Ist).
Raisons :
- le serveur ne rouvre aucun vecteur (nom, maId, ort hors Meldung → 42501, contrôle inchangé) ;
- le maId de la Durchführung est relu par l'adaptateur à chaque lecture (`zb.person.maId ← durchfuehrung.maId`) : le garder hors du sidecar ne perd rien ;
- le repli sans sid (`zusatzOhneSid`) apparie par jour + nom + `weekTag/bi/d`, jamais par `pi` : une ligne déplacée dans sa case retrouve toujours l'entrée (banc).
**Remède M3 duez (M3.paie x30i, 19.11)** :
- `zusatzBasis` ne garde l'identité stockée QUE pour l'entrée d'un AUTRE. Cela vaut pour une session MA (`istMaRolle`), et l'identité se décide comme au serveur : `person.name` replié, sinon la part `|p:` de la clé, comparés au nom de l'auteur (`melder` / `akteur`). Sa propre entrée, le bureau, une entrée nouvelle et AUS : l'ort de la ligne, comme aujourd'hui.
- L'ort stocké d'une entrée d'autrui peut donc rester ancien. La paie ne le lit plus pour confirmer une case sous `lohn:gilt_case_nach_plan_1119` (fiche `lohn-gilt-case-nach-plan-1119.md`), qui s'allume dans la MÊME minute que cette clé et `lohn:sakra_zeitbefunde_server_1118`.

Un client d'AVANT (onglet resté ouvert sur l'ancien bundle) verrait sa Meldung refusée sur l'entrée d'un collègue sous AN : c'est pourquoi on allume seulement après le déploiement.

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

## Décision M6 19.11 00:52 Berlin — `quellen.ist` dans la liste
Le Sakra de la Schicht (compte MA) saisit l'Ist d'un collègue (`maRecht.js` `sakraDerSchicht` → `istSetzen`). `istSetzen` écrit d'abord `state:ist`, puis le sidecar avec `quellen.ist`. Avec la liste stricte (ts, quellen.praesenz), le sidecar était refusé APRÈS l'écriture de `state:ist` : une écriture à moitié faite, et un refus affiché pour un geste permis. `quellen` n'est lu par aucun calcul de paie : c'est la provenance.
Liste retenue : `ts`, `quellen.praesenz`, `quellen.ist`. Tout le reste → 42501. La sonde CTRL « quellen.ist ajouté → 42501 » devient « → ok ». Bancs :
- Ist d'un collègue sous AN : `state:ist` ET le sidecar sont écrits tous les deux ;
- `quellen.ist` seul → ok ;
- `quellen.ist` avec un nom changé → 42501.
Contre-preuve : avec l'ancienne liste, `state:ist` passe et le sidecar est refusé (42501).
