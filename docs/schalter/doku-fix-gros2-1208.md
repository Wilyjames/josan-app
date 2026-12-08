# Interrupteur `doku:fix_gros2_1208` — corrections de l'audit « gros-2 » (M3, 08.12.2026)

Branche `m3/fix-gros2-1208`, base b27562e58a. Rapport : AUDIT-COMPLET-1208/gros-2.md.
Écrans : DokumentAnsicht, BaustellenPostfach, DiagnoseView, DatencenterView.
Lecteur : `src/lib/fixGros2.js` (`fixGros2An()` = `schalterAn("doku:fix_gros2_1208")`).

## Sans interrupteur (corrigé pour tous, tout de suite)

- **BLOQUANT 1 — fuite entre profils.** Les Aushänge du Baustellen-Postfach étaient ceux de toute la maison,
  Zielgruppe ignorée. Ils suivent maintenant la règle du Brett (`anschlaegeFuer` → `sichtbarFuer`, lecteur Dispo
  du profil) et, quand un Aushang nomme une Baustelle (`baustelleKey`, sinon `baustelle`), seulement ce chantier.
  Un Aushang sans Baustelle vaut pour la maison. Fonction : `anschlaegeFuerBaustelle` (anschlaege/logic.js).
  Une fuite de données entre profils ne se met pas derrière un interrupteur : la règle du lot le permet.
- `tt()` ajouté à quelques libellés (n°26, n°28) : `tt` est l'identité (i18n.js), le rendu ne change pas d'un octet.

## Sous l'interrupteur (AN)

| N° | Écran | Ce qui change |
|---|---|---|
| 2 | DA | « Als unterschrieben anerkennen » (et le bouton plein) seulement si `uebergangPruefen(→ unterschrieben)` passe |
| 3 | DA | retour rangé sans changement d'état (`hinweis` de la porte) : toast d'avertissement, plus le « zugeordnet » |
| 16 | DA | porte muette du mode client : « Aktion fehlgeschlagen », plus « Ohne gezeichnete Unterschrift… » |
| 17 | DA | destinataires pas encore lus : « Empfänger werden gelesen … » |
| 18 | DA | « Ablehnung erfassen » partout où le modèle l'autorise (aussi depuis « zurück erhalten ») |
| 19 | DA | le bouton de mode client d'une zone ouvre CETTE zone |
| 20 | DA | bouton de version grisé si l'hôte ne câble pas `onVersion` |
| 21 | DA | ⚙️ 📥 ✍ 📎 → icônes au trait (`LinienIcon`) |
| 6 | BP | une lecture tombée (NK, Klärung, Unterkunft, Fahrgemeinschaft, Dokumente, Rechnungs-Zuordnung, clés kv) se dit en tête du dossier |
| 7 | BP | « Nur freie Tage » se confirme par une seconde question : fermer la boîte ne dépose plus rien |
| 9 | BP | chantiers homonymes : le rattachement par le nom (Unterkunft, Fahrten, Kanal, Material, Stellungnahmen) est dit |
| 10 | BP | équipe par `maId` (deux homonymes = deux contacts, la fiche lue par id) |
| 15 | BP | `state:finanzen` n'est lu que pour un profil qui voit les montants (`postfachBetraegeSichtbar`) |
| 22 | BP | un nouvel essai (même lot, même fichier) réutilise le binaire déjà rangé : plus de fichier orphelin |
| 23 | BP | « LN entfernen » : garde contre le double appui ; échec partiel = « x/N déjà au Papierkorb », haken intacts ; rien retiré = haken intacts |
| 24 | BP | « Rechnungs-Zuordnung entfernen » seulement s'il y a une Zuordnung (`rechnr` ou sidecar) |
| 11 | DV | lecture seule (QM) : le fieldset ne grise plus tout ; Details, « neu prüfen », Lese-Umschalter, Bereitschaft restent libres ; chaque geste d'écriture est grisé |
| 12 | DV | photo du mois illisible après WIEDERHERSTELLEN : « Backup nicht lesbar » |
| 13 | DV | « tables » sans prüfung aboutie : avertissement « Bereitschaft konnte nicht geprüft werden » |
| 27 | DV | carte Speicher : le pire du serveur et du cache local |
| 29 | DV | feux et barres KPI en jetons `var(--st-*)` (plus de plaque claire en sombre) |
| 30 | DV | trace d'un backup refusé qui cède : le refus est quand même dit |
| 31 | DV | toast d'erreur sans message : « Fehlgeschlagen » |
| 14 | DC | Stand non lu : le changement est refusé avec un mot (rien n'écrase un état inconnu) |
| 32 | DC | dates du centre et du Lösch-Protokoll au fuseau de Berlin, Stichtag = `heuteIso()` |
| 33 | DC | Lösch-Protokoll illisible : `LeseFehlerHinweis`, plus une section absente |
| 35 | DC | barres KPI en jetons `var(--st-*)` |
| 36 | DC | NachweisPaket reçoit l'acteur avec repli sur le rôle |
| 37 | DC | `zeigerAufmachen` : une exception devient un toast |

AUS (absent, Standard, Prod) : les quatre écrans rendent l'app d'avant octet pour octet
(banc `src/__tests__/m3-fix-gros2-1208/aus-md5.test.jsx`, mêmes md5 sur b27562e58a et sur la branche).

## État livré : AN (règle de la propriétaire, 08.12)

La livraison se pose ET s'allume. La clé reste le bouton de retour.
Vérifications sous AN :
- bancs AN (`an-statisch.test.jsx`, 11 tests, + `b1-aushaenge-zielgruppe.test.jsx`) verts en UTC et en Europe/Berlin ;
- captures CSS de DA, BP, DV, DC sous AN, 440 et 1280 px, clair et sombre : aucun débordement horizontal (scrollWidth = largeur),
  feux et puces de DiagnoseView sombres en sombre (plus de plaque claire), avis « homonymes » et lecture tombée lisibles ;
- ce que l'allumage change aux données : RIEN. Tous les points sous la clé sont des gestes et des lectures d'écran ;
  aucune ligne réécrite, aucune cloche, aucune tâche, aucune migration. Le seul effet réseau : `state:finanzen` n'est
  plus lu dans le Baustellen-Postfach par un profil sans montants (une lecture de moins) ;
- paie : aucun calcul touché (lohn.js et lohn/logic.js intacts ; `maByName` est seulement lu, comme avant).

## Allumer / éteindre

```sql
update public.app_config set value = value || '{"doku:fix_gros2_1208": "an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'doku:fix_gros2_1208' where key = 'read_from';
```

Le client relit `read_from` toutes les 5 minutes. Aucune migration, aucune donnée réécrite ; éteindre rend l'écran d'avant.

## Bancs

- `src/__tests__/m3-fix-gros2-1208/b1-aushaenge-zielgruppe.test.jsx` — BLOQUANT 1 (sans clé).
- `src/__tests__/m3-fix-gros2-1208/an-statisch.test.jsx` — AUS puis AN sur le rendu des vrais écrans.
- `src/__tests__/m3-fix-gros2-1208/aus-md5.test.jsx` — AUS = avant, md5 par scène.

## Non corrigés ici

- n°4 non reproduit : `lnQrAusDatei` attrape tout et rend `null`, `lnQrLesen` et la mise en garde ne lèvent pas.
- n°5 reporté : `sammelKandidaten` (vertrauen.js) dédoublonne déjà par nom, et la porte juge par nom ; deux clés identiques sont impossibles à l'écran. Distinguer deux homonymes demande le modèle et la porte (hors de ces écrans).
- n°8 non reproduit sur la matrice standard : `dateien` ⊇ DARF_LN/RECH/TANK, et chaque geste porte déjà le droit de son domaine (`canLn`/`canRech`/`canTank`). Une divergence ne naît que d'une surcharge GF.
- n°25 non reproduit : `lnPapierOhnePlantagGilt` exige une Baustelle non vide, le seul appelant passe par lui.
- n°34 non reproduit : l'écran lit l'état par `dok.id` seul (datencenter/logic.js), le remettre par `id` remet ce qu'il montre.
- n°26 (emojis et styles en ligne du Postfach) : reporté, refonte de présentation hors du strict nécessaire.
