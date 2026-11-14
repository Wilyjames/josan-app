# Interrupteur `rechte:verdienst_eigen_leer` — le standard de `sonder.verdienst_eigen` devient vide (FAUTE-A2-droits-03)

M2.a2-droits (audit 2, 13.11.2026), porté par M2.s-droits37 sur ordre de M1. Interrupteur : client seul. Texte (partie 2) : migration 20261113432540, sans interrupteur.
**Position par défaut : AUS.** A ou M1 l'allume après la preuve (staging d'abord, contrôle avant et après).

## Le défaut
`sonder.verdienst_eigen` (« Eigenen Verdienst in € sehen (Mitarbeiter-App) ») est dans le catalogue des droits
(`src/lib/rechteKatalog.js`) et dans la table `role_permissions` (saat `20261028030000`, ligne `mitarbeiter`).
**Aucun écran et aucune garde serveur ne le lisent** (banc ⑤ ci-dessous) : le Haken de l'éditeur ne fait rien.
La décision ② du propriétaire (`20261028030100`, hors prod) dit : le Mitarbeiter ne voit pas ses montants en €.

## Ce qui change
| Partie | Interrupteur | Avant | Après |
|---|---|---|---|
| standard (code) | `rechte:verdienst_eigen_leer` | `["mitarbeiter"]` | AUS : `["mitarbeiter"]` ; AN : `[]` |

La table `role_permissions` ne change pas (aucune écriture, aucune migration).

## Label et erklaerung (partie 2) — SANS interrupteur
| Partie | Avant | Après |
|---|---|---|
| label | « Eigenen Verdienst in € sehen (Mitarbeiter-App) » | « … — ohne Wirkung » |
| erklaerung | « Der Mitarbeiter sieht in seiner App die Euro-Beträge seines eigenen Verdienstes. » | « Ohne Wirkung : kein Bildschirm liest dieses Recht. Der Mitarbeiter sieht keine eigenen €-Beträge. » |

**Attention : ce texte s'affiche DÈS LA POSE, interrupteur AUS ou AN.** C'est du texte, pas un droit : il ne dépend PAS de
`rechte:verdienst_eigen_leer`. Ne pas le prendre pour un effet de l'interrupteur (remarque s-lib37, relecture wgtz).
Il est porté par la migration `20261113432540_m2_verdienst_eigen_ohne_wirkung.sql` (table `rechte_katalog`, que l'écran lit :
`katalogZusammen`, `src/lib/rechte.js`) et par `src/lib/rechteKatalog.js` ; le bloc W4 de `20261028030000` reste byte-égal
grâce à `TEXT_NACH_W4` (`scripts/w4/rechte-saat.mjs`). Numéro et relecture A.mig (nabj, 3a3y). Retour arrière : le ROLLBACK
de l'en-tête de la migration (texte d'avant).

## Qui perd quoi (AN)
| Profil | Perd | Effet visible |
|---|---|---|
| mitarbeiter | le droit `sonder.verdienst_eigen` dans le **standard du code** : repli de `hatRecht` / `rollenMitRecht` (`src/lib/rechte.js`) tant que les droits ne sont pas lus, et la marque « Standard » de l'éditeur des droits | **aucun** : aucun écran ne lit ce droit |
| tous les autres | rien | aucun |
Le droit lu dans la table (`role_permissions`) reste ce qu'il est : seul l'éditeur des droits le change.

## Pourquoi sous AUS
Le standard du code est l'« Alt » des bancs w4 (`w4-rechte-einheit`, `w4-rechte-alle-rollen` : Alt = Neu par rôle et par clé,
avec la saat 030000). AUS, la parité ne bouge pas ; aucune assertion w4 n'est retirée.
AN suppose la même décision côté table (030100 ②, ou l'éditeur) ; sinon l'éditeur montre un écart Standard ≠ table pour cette seule ligne.

## Bascule et retour
`read_from["rechte:verdienst_eigen_leer"] = "an"` (procédure Interrupteur de PROCEDURES.md). Toute autre valeur = AUS.
Retour : retirer la valeur ; la carte se relit toutes les 5 minutes, sans redéploiement.

## Banc
`src/lib/__tests__/a2-droits-03/verdienst-eigen-leer.test.js` : ① label/erklaerung inchangés ; ② AUS = `["mitarbeiter"]` ; ③ AN = `[]`, aucun autre droit ne bouge ; ④ autre valeur = AUS ; ⑤ aucun lecteur dans `src/` ni `supabase/functions` (hors bancs et commentaires).
