# Les migrations sans fichier de leur numéro
LOTS-RESTES, 26.12.2026. Comparé par programme : le texte posé le 20 et le 21.12. (`compte3/besoins/`) contre le fichier du code, commentaires et espaces mis à part. Les deux bases n'ont pas été relues.

**Résultat : les dix sont expliquées. Aucun fichier à écrire, rien à poser, rien à rejouer.** Le texte a été posé à la main sous un numéro, puis rangé dans le code sous un autre. Chaque fichier du code a son inverse.

| Numéro en base | Ce que c'est | Fichier du code | Même texte ? |
|---|---|---|---|
| 20261220214400 | quatre dates d'un fait | 20261222130100_vier_daten_basis_1220 | oui, sauf « create or replace trigger » au lieu de « create trigger » (rejouable) |
| 20261220710000 | droits par chantier (`v2_sicht_baustelle_1220`) | 20261222150000_rechte_je_baustelle_1222 | même table et mêmes politiques ; la fonction y est dans sa version suivante, qui ne restreint jamais la direction |
| 20261221000100 | statistique du dossier | 20261220700300_v2_dossier_statistik_1220 | oui, entier |
| 20261221001100 | frais restants d'une Unterkunft annulée | 20261223635000_unterkunft_storno_rest_1223 | oui, entier |
| 20261221001300 | phases du dossier | 20261220700100_v2_dossier_phasen_1220 | oui, entier |
| 20261221001400 | plusieurs ordres dans un dossier | 20261220700200_v2_dossier_mehrere_auftraege_1220 | oui, entier |
| 20261221001500 | un Ja ne vaut que pour le brouillon vu | 20261220700600_v2_ja_veraltet_1220 | oui, entier |
| 20261221001600 | journal des lectures | 20261220700400_v2_sicht_audit_1220 | oui, entier |
| 20261221002200 | Vorlieben | 20261220700500_v2_praeferenzen_1220 | oui, entier |
| 20261221140000 | rappels retirés | 20261223030100_v2_erinnerungen_wie_produktion_1224 | oui, entier |

Ces fichiers ne font rien là où l'objet existe déjà, ou le remettent à l'identique ; une base neuve reçoit donc la même chose que la production.
La réponse de l'ancien COORD2 (`compte4/passation-coord2/QUESTIONS.md`) disait que 20261220710000 n'existait qu'en `besoins` : 20261222150000 la reprend, comme son en-tête le dit.

## « Files: Lauf » : une correction
Le bus disait : le code n'a plus le pas, la base l'a encore. C'était l'inverse. Le code avait QUATRE pas « Files », la base trois. Le quatrième est arrivé avec a2b31e84761 (Z3, réseau faible).
« Files: Lauf » n'est pas un geste : c'est un envoi automatique dans `src/lib/files.js`. Le geste est « Files: Save File ». Le relevé du code ne lit donc plus ces deux envois, et 20261226011200 retire la ligne `lib_files` nr 3 de la base, seulement si rien ne la cite.
