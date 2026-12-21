# ln:audit_fix_1208

- **Clé** : `app_config.read_from["ln:audit_fix_1208"]` — allumée : `"an"` (`schalterAn`). Absente, autre valeur ou carte illisible : AUS.
- **Lecteur** : `src/modules/ln/auditFix1208.js` (`lnAuditFixAn`).
- **État à la livraison** : **AN** (ordre de la propriétaire du 08.12 : rien n'est livré éteint). La clé reste le bouton de retour.
  Lot `m3/ln-audit-fix-1208`, audit LN et audit complet gros-3 du 08.12.2026. Aucune migration ne la lit.

## AUS (retour arrière)
L'app d'avant, à l'identique, pour tous les constats ci-dessous.

## AN — les correctifs visibles de l'audit LN
| Constat | Écran / porte | Effet |
|---|---|---|
| C5 | LN-Postfach « Archivieren » | passe par la porte étroite `dokumentAblage.archivieren` (droit `dokument_archivieren`, Verlauf « archiviert ») au lieu de `zustand` (droit « dateien ») |
| C6 | LN-Postfach « Archivieren » | le bouton est grisé sans le droit `dokument_archivieren` (motif dit) |
| C10 | Rechnung sur Zeitraum / A-Nummer | sous `db:pflichten`, les Kästen couverts se facturent, les autres sont nommés (titre, semaine, Kasten) au lieu de tout refuser avec des clés illisibles |
| C13 | MA : LN à signer | un LN Büro (`lnProjekt`) se montre sur son gabarit Büro |
| C14 | `lnwVarianteFuerDokument` | `lnProjekt` posé à la naissance fait foi avant tout recalcul |
| C17 | version neuve d'un LN Büro | la Freigabe de vN (qui porte le PDF de vN) n'est plus reprise sur vN+1 |
| C18 | LN-Vorbereitung « An den Sakra senden » | le refus « kein Empfänger » se dit dans la carte de sa période |
| C20, C21 | Projekt « LN-Buchstabe » | le champ suit la lettre enregistrée ; l'écriture est attendue et son refus se dit |
| C22 | Kontrolle, photo d'un Mangel | une photo illisible le dit |
| C23 | Zahlungseingang | pas de date future ; « Zuordnung aufheben » dit (écran + Verlauf) le Zahlungseingang retiré |
| C24 | cloche « Unterschrift fehlt » | la cible porte `dokumentId` (l'ouverture directe demande App.jsx, hors lot) |
| C25 | plusieurs projets Büro répondent | la règle déterministe (PNR, puis A-Nummer, puis nom de Baustelle) choisit sans geste, et le planFolger reprend le choix du LN-Manager posé sur un LN de la grappe ; AUS = le refus « Mehrere Büro-Projekte: bitte zuordnen » d'hier (08.12, coordinatrice : changement de comportement, pas un bug) |
| gros-3 n°1 | LN-Postfach « Zuordnen » | grisé sur une entrée du flux classique (sans document), avec le motif que la porte donnait après coup |
| gros-3 n°2 | LN-Postfach, filtre « Von Mitarbeitern › Mitarbeiter » | une option par PERSONNE (`eingang.vonId`, posé par la remise « digital ✓ » sous AN) ; deux homonymes sont deux options « Name (1) / (2) » ; une remise plus ancienne sans id reste rangée sous son nom |
| gros-3 n°3 | LN-Management, onglet LNW | `darfSchreiben("dateien")` lit la matrice (`role_permissions`), comme la porte |
| gros-3 n°4, n°26 | LN-Management, Tankbelege | « Zuordnen / ändern / aufheben / Datei löschen » grisés sans le droit « ln » (motif « Keine Berechtigung ») ; « Zuordnen » occupé pendant l'écriture (pas de double envoi) |
| gros-3 n°5 | LN-Management, « Fehlende anmahnen » | grisé sans le droit « ln », dans la tête (LnKopf, LnStrukturSicht) et dans la liste |
| gros-3 n°14, 17, 20-23, 25 | LN-Postfach, LN-Management | textes par `tt()`, heures et dates par `berlinZeit` / `berlinDatum`, l'échec de lecture de `state:ln` se dit (« Status nicht lesbar ») |
| gros-3 n°15 | LN-Postfach « Woche abschließen / wieder öffnen » | sans filtre de date, la semaine affichée (celle de la Deckung) se clôt |
| gros-3 n°27 | SakraKanal (LN-Management) | le nom envoyé est la personne de la session, jamais le libellé « LN-Management » |

## Sans la clé (vrais bugs)
C1 (numéro du LN Büro, bouton « Nummer ziehen », message de l'Edge), C7 (R9 lit les LN acceptés au Postfach ; migration
20261208120000), C9, C11, C12, C15, C16 ; gros-3 n°13 (retour QR : `laeuft`), n°16 et n°19 (jour de Berlin au lieu de l'horloge
locale), n°18 et n°24 (gardes contre une donnée absente).

## Preuve
`src/__tests__/m3-ln-audit-1208/` (AN et AUS forcés par test) ; la suite LN rejouée carte AN (`ln:audit_fix_1208`,
`ln:projekt_buero_1203`, `ln:mail_nummer_pflicht_1204` = "an"), en UTC puis en Europe/Berlin. Les bancs OF-1 d'avant C25
(`of1-verdrahtung-1203`, `of1-planfolger-freigabe-1203`) décrivent la règle AUS : ils posent la clé AUS explicitement.

## Paie
Aucun fichier de paie (`src/lib/lohn*`, `src/modules/lohn/`) n'est touché ; aucun correctif ne lit ni n'écrit un montant.
Le cmp paie (scripts/daten/cmp-paie-nov.mjs, `--apres-an ln:audit_fix_1208`) est à jouer par M6 avant l'allumage.

## Allumage (SQL)
```sql
update public.app_config set value = value || jsonb_build_object('ln:audit_fix_1208', 'an')
 where key = 'read_from' returning value->>'ln:audit_fix_1208';
```

## Retour arrière (SQL)
```sql
update public.app_config set value = value - 'ln:audit_fix_1208'
 where key = 'read_from' returning value->>'ln:audit_fix_1208';
```
Sans la valeur, l'app est celle d'avant (AUS). Les `werId` déjà posés sous AN restent dans `state:ln` : AUS ne les lit pas.
