# Interrupteur · `zeit:nachmeldung_reklamation` — le Mitarbeiter déclare un jour non planifié et réclame une heure (T05)

M1.ba-13, 12.11.2026. Concept : `travail/concepts/T05.md` (bus coord/bus-1111), validé par le propriétaire.
**Aucune migration.** **Standard AUS.**

## Clé
`app_config.read_from["zeit:nachmeldung_reklamation"]` — `"an"` = EIN (`schalterAn`, src/data/backendFlag.js) ; absente ou
toute autre valeur = AUS. Lue par `src/modules/zeitMeldung/logic.js` → `zeitMeldungAn()`.

## AUS (défaut) = aujourd'hui, à l'octet
`Stunden` (src/modules/maDesign2/stunden/Stunden.jsx) rend le même markup qu'avant, avec ou sans la porte `onMeldung`
(banc ③). Aucune lecture de plus (la liste « Meine Meldungen » ne lit `state:antraege` que sous EIN).
Sans le patch App.jsx (FAUTE à A.u-app1, `onMeldung`), même EIN ne montre rien : il faut les deux.

## EIN — deux gestes AJOUTÉS au Mitarbeiter (Stunden)
- **« Tag nachmelden »** (carte « Urlaub & Stundenkonto ») : date (pas dans le futur), Baustelle, heures (≤ 16 h), motif →
  un Antrag `typ: "nachmeldung"` dans `state:antraege` par la porte d'Antrag existante (App.jsx `submit` : journal
  `antrag_eingereicht`, cloche). Cloche : `dispo:einsatzleiter`. Décide : la Dispo.
- **« Reklamieren »** (feuille d'un jour, ligne d'un mois clos ou corrigée par le Lohn) : motif + pièce facultative →
  `typ: "reklamation"`, cloche `dispo:lohn`. Décide : le Lohn.
- **« Zeiten bestreiten »** (ajout M1, constat ba-04) : sur un jour dont l'Ist a été saisie par un AUTRE (Sakra via
  `istSetzen`, ou la Dispo — `Zeitbefund.ist.quelle`, sinon `meldung`), même un mois ouvert : motif → `typ: "reklamation"`,
  `art: "ist_bestreiten"`, `erfasstVon`. Cloches : Lohn + le Sakra (`ma:<id>`), ou l'Einsatzleitung si la Dispo a saisi
  (`glockeAuch`, forme bornée dans App.jsx : `ma:<id>` ou `dispo:einsatzleiter`, au plus deux). La correction reste au
  Sakra / au Lohn, dans l'app.
- **« Meine Meldungen »** : le Mitarbeiter suit ses demandes (offen / angenommen / abgelehnt + motif / erledigt).

## Ce qui ne change JAMAIS (EIN comme AUS)
- Une demande n'est **pas une heure** : aucun lecteur de la paie ne la lit (`kategorienAusDaten`, `abwesenheitsTage`,
  `belegteTageAusFakten` filtrent par `typ`) — banc ①, avec une demande `eingereicht` ET `genehmigt`.
- Après l'accord, la Dispo pose la Schicht dans le Plan (chemin d'aujourd'hui, avec Bestätigung) ; le Lohn corrige dans
  l'app (Abrechnung). **Jamais par SQL.** Le module n'écrit rien lui-même (banc ② : ni `sSet`, ni repository).
- Le serveur ne borne pas `typ` dans `state:antraege` (20261105070000 : « state:antraege non borné ») ; le Mitarbeiter
  y écrit déjà ses propres demandes (règle « eigen », Lot B). Aucun droit ajouté ni retiré côté serveur.

## Qui perd / gagne quoi
- **Gagne (EIN)** : tout compte Mitarbeiter — deux types de demande.
- **Personne ne perd.** Les profils du bureau voient deux types de plus dans « Anträge » (patch App.jsx).

## Bancs
`src/modules/zeitMeldung/__tests__/t05-nachmeldung-reklamation.test.js` (vitest, SSR, sans navigateur) :
① jamais payé avant validation ; ② mois clos : réclamation acceptée, aucune écriture directe ; ③ AUS = écran inchangé ;
+ suivi du statut.

## Basculer (A seul, staging d'abord)
```sql
update public.app_config set value = value || '{"zeit:nachmeldung_reklamation":"an"}'::jsonb where key = 'read_from';
```
## Retour arrière
```sql
update public.app_config set value = value - 'zeit:nachmeldung_reklamation' where key = 'read_from';
```
Les demandes déjà déposées restent dans `state:antraege` (on archive, on n'efface pas) ; sous AUS elles ne s'affichent
plus chez le Mitarbeiter, et le bureau les voit toujours (patch App.jsx), pour les clore.
