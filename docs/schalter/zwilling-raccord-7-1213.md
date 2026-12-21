# zwilling:raccord_7_1213

**Clé** : `read_from["zwilling:raccord_7_1213"] = "an"` (AUS par défaut). Z1, concept ch. 7 raccordement 7 « une seule voix »,
et étape 5 (aperçu d'impact). Clé client seule, aucune migration, aucun appel serveur neuf.

**Pourquoi** (concept ch. 7 : « Lage et Mein Zwilling deviennent un seul écran d'accueil. Le Josan-Knopf porte la bande
Zwilling sur chaque écran. » ; ch. 6 Terrain : « L'employé voit sa propre chaîne […] Une seule prochaine action. » ; ch. 5 :
l'aperçu d'impact avant d'enregistrer).

## AN

| Où | Ce qui change | Fichiers |
|---|---|---|
| Lage de chaque profil du bureau | Sous « Mein Regelkreis » : « Dein Gewicht in der Gesamtschleife » (ce que SA file bloque, ce que la file entière bloque, sa part ; heures « ≈ » estimées à 8 h par Schicht comme à l'étape 4, sinon des cas ; chaque fait compté une fois ; monde non déposé = « noch nicht gelesen ») ; la boucle du profil si la clé de l'étape 4 ne l'a pas posée ; puis le contenu de « Mein digitaler Zwilling » (Schritte, Aufträge, Signale, Vertretung : même composant, mêmes lectures, mêmes gestes) quand `zwilling:mein_zwilling_1205` est allumée. | `src/modules/zwillingRegler/raccord7/ZwillingAccueil.jsx`, `raccord7/stimme.js` (`profilGewicht`), `src/modules/smart/components/Lage.jsx` (deux lignes : import en bas, rendu sous ProfilRegelkreis), `src/modules/tagesbericht/components/MeinZwilling.jsx` (prop `eingebettet`) |
| Vue « Mein digitaler Zwilling » | Rien n'est retiré : l'entrée du menu et la vue restent ; les réglages de la Leitung (Verteilung, Regler) restent ICI et ne sont pas repris dans la Lage. | — |
| Josan-Knopf (tiroir), écran SANS bande (Lage, Kompass, Mein Zwilling, Assistent…) | La section « Zwilling · deine ganze Liste » : la file entière du profil triée par effet, heures en jeu quand connues, la meilleure action (un clic l'ouvre là où elle se règle), son « Warum? », la part du profil dans la boucle générale. Écran AVEC bande : la voix de l'étape 5b, inchangée. | `raccord7/StimmeGesamt.jsx`, `etape5/ZwillingStimme.jsx`, `etape5/ZwillingModulBand.jsx` (le monde est déposé aussi sous cette seule clé, `band: null`) |
| App Mitarbeiter, onglet Heute | La bande Zwilling du MA en tête : sa prochaine Schicht (le plan), sa seule prochaine action, « n bei dir · m beim Büro » ; son tiroir en lecture : « Meine Schicht », « Meine Aufgaben », « Was mich betrifft », ce qui n'est pas lisible. Source : SA chaîne (`zwillingMa` : `useZwillingQuellen` + `ketteBauen`, vue « ma », les droits de « Mein Stand »). Jamais un montant (Vorschuss, Lohnabzug, Bußgeld, Verlust exclus ; `betrag` retiré), jamais une Krankmeldung, jamais en vue empruntée. Aucun bouton n'écrit. | `raccord7/MaZwilling.jsx`, `raccord7/stimme.js` (`maStand`) |
| Wochenplan · Einsatztabelle | Sous « + Mitarbeiter » de chaque Kasten : l'aperçu replié « Person einsetzen / herausnehmen » de cette Schicht (heures du plan, profils touchés, faits ouverts sur la Schicht). | `etape5/ImpaktVorschau.jsx` (geste `schicht_besetzung`), `raccord7/stimme.js` |
| Anträge · Urlaub | Sous « Genehmigen » / « Ablehnen » d'une demande d'Urlaub ouverte : ses Schichten planifiées dans la période (le plan), heures, profils touchés. Krankmeldung : jamais. | `etape5/ImpaktVorschau.jsx` (geste `urlaub`), `raccord7/stimme.js` |

App.jsx : couche **Z1R7**, quatre lignes existantes (266, 10947, 13596, 19961), aucune ligne ajoutée —
`docs/tagesbericht/Z1R7-APP-PATCH.md`, `_patchStand.js`.

Hors de portée : « Einsatz freigeben » d'AbwesenheitenView (garde d'invariance de la paie) — non touché.
Paie : aucun calcul, aucun montant ni taux, aucune donnée de paie individuelle lue (seuls le code de règle et le compte d'un fait).
Santé : aucune donnée. Destinataires : les profils de l'app (DROLE_LABEL), jamais une Funktion du Tagesbericht.

## AUS

Rien n'est rendu, rien n'est lu : la Lage, la vue « Mein digitaler Zwilling », le tiroir de Josan, la Einsatztabelle, les
Anträge et l'onglet Heute du MA sont ceux d'hier au caractère près (banc). La clé de l'étape 5 seule n'allume pas les deux gestes.

## Bancs

`src/modules/zwillingRegler/__tests__/raccord7-1213.test.jsx` ; chaîne App.jsx : `erfassungs-stand`, `tb-ersatz-bericht-tag`,
`app-kopplung` ; `entete-alle-1058-c` (paires de retrait de la Lage) ; `impakt-1213`.
Scène : `src/modules/zwillingRegler/__tests__/browser/raccord7.html` (`?v=lage|stimme|ma|ma-tiroir|schicht|urlaub`, `?dark=1`).

## Allumer / retour

```sql
update public.app_config set value = value || '{"zwilling:raccord_7_1213":"an"}'::jsonb where key = 'read_from';
-- Retour
update public.app_config set value = value - 'zwilling:raccord_7_1213' where key = 'read_from';
```
Relu dans les 5 minutes. Aucune migration.
