# ln:audit_fix_1208

- **Clé** : `app_config.read_from["ln:audit_fix_1208"]` — allumée : `"an"` (`schalterAn`). Absente, autre valeur ou carte illisible : AUS.
- **Lecteur** : `src/modules/ln/auditFix1208.js` (`lnAuditFixAn`).
- **État à la livraison** : AUS (clé neuve, lot `m3/ln-audit-fix-1208`, audit LN du 08.12.2026). Aucune migration ne la lit.

## AUS (défaut)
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

## Sans la clé (vrais bugs)
C1 (numéro du LN Büro, bouton « Nummer ziehen », message de l'Edge), C7 (R9 lit les LN acceptés au Postfach ; migration
20261208120000), C9, C11, C12, C15, C16.

## Preuve
`src/__tests__/m3-ln-audit-1208/`.

## Retour arrière
Retirer la valeur.
