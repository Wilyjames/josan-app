# Reprise — couloir DATENCENTER

Écrit le 14.11.2026 à 17:21Z, à partir des LIGNES DU REGISTRE
(`travail/M4/plan/registre/TRAIN-41.txt`, `TRAIN-42.txt`) et de `git ls-remote`,
pas de mémoire.

Couloir : `src/modules/datencenter/*`, `src/data/repositories/auditMappe.js`.
Repris en cours de route (rééquilibrage 09:59Z) : **C-LN-b** (P80, P82) et
**les 5 lignes J1 de DatencenterView.jsx** (E54, tranché par M4).

Base de tout ce qui suit : gel 39 `e0744362ca`. La tête du gel a bougé depuis
(`m4/train39-gel-1114` = `fe28c08b14` au 17:19Z) ; **mes branches n'ont pas été
rebasées** — l'assembleuse intègre en squash/cherry-pick.

---

## 1. Les items, ligne de registre par ligne de registre

### Train 41

| Item | Ligne du registre (abrégée) | État | Prochaine étape | Rouges connus |
|---|---|---|---|---|
| **B11** (= P83) | « E-mail gardé : une version d'Audit-Mappe nomme la personne, jamais son e-mail (F16) » | **FAIT au candidat** `de9ab99c9b` (contenu vérifié) · rendu `t41@b1025df21c` | rien | aucun |
| **B3** (= P81) | « Datencenter ne charge que les sources des catégories visibles (Lohn, AU, Akte non lus sans droit) ; tuiles « Stand nicht gelesen » ; protocole de suppression relu » | **FAIT au candidat** `de9ab99c9b` · rendu `t41@554e51047d` | allumage sur staging par M4 quand il le voudra | aucun |
| **J1** (part Datencenter) | « T31 : fenêtres et boutons « fermer » utilisables au clavier et au lecteur d'écran » | **FAIT au candidat** `de9ab99c9b` · rendu `t41@d58b64e6bd` | rien | aucun |
| **P80** | « Dokumente et Audit : versions « gilt » + prédécesseur ; « Dokument archivieren? » hors LN ; Mappe lue par paquets ; refus NK en phrase allemande ; bouton « Nachweis-Paket aus dieser Mappe » » | **FAIT au candidat** `de9ab99c9b` · rendu `t41@f6e8646999` | rien | aucun |
| **P82** | « Audit-Mappe : texte T-14 corrigé ; parcours guidé en six pas » | **FAIT au candidat** `de9ab99c9b` · rendu `t41@57be28b84c` | vérifier le banc une fois de plus au candidat (voir § 5) | 1 rouge **qui vient de se lever** : il attendait la ligne `aktionen.js` `auditmappe_rahmen`, **présente au candidat depuis** (posée par VERLAUF) |
| **G21** (correctif de banc) | — (pas un item du registre : rouge d'assemblage classé) | **FAIT au candidat** · rendu `t41@3541c7fc51` | rien | aucun |

**P81 et P83** du registre (couloir C-LN) sont le MÊME défaut que B3 et B11 :
c'est ce couloir qui a porté le code, une seule fois. Ne pas les refaire.

### Train 42

| Item | Ligne du registre (abrégée) | État | Prochaine étape | Rouges connus |
|---|---|---|---|---|
| **B5** | « Datencenter : planErledigt ne survit pas à la fermeture (sans effet) » | **RENDU** `m4/t42-b5-1114@c4f12956eb` — pas encore au candidat 41/42 | assemblage du 42 | aucun |
| **B4** | « Wiedervorlage : `fakt` porte des ids pseudonymes lisibles par tout porteur de ansicht.datencenter » | **RENDU** `m4/t42-b4-1114@c8d54bd282` | assemblage du 42 | aucun |
| **B10** (+ doublon **P123**) | « E-mail gardé : App.jsx utilise l'e-mail comme nom (`wer`, setVerlaufAkteur, invitations) » / « Team/Chat : l'e-mail sert encore de nom (App.jsx l.2962 « wer », invitations) » | **RENDU en LIGNES** (App.jsx ne se touche pas) : `travail/M4/lignes/T42/B10.txt` + son banc `travail/M4/lignes/T42/B10-banc.test.js` | l'assembleuse pose les 2 lignes ET le banc dans le MÊME commit, à la place `B10` de l'ordre App.jsx du 42 | aucun (le banc est vert avec les lignes, rouge sans — prouvé) |

---

## 2. Branches (git ls-remote, 17:19Z)

```
3541c7fc51  refs/heads/m4/t41-datencenter-1114
c4f12956eb  refs/heads/m4/t42-b5-1114      (escalier sur t41@3541c7fc51)
c8d54bd282  refs/heads/m4/t42-b4-1114      (escalier sur t41@3541c7fc51)
```

Les deux branches du 42 ont été re-fusionnées sur t41 après le correctif G21 :
**prendre ces têtes-là**, sinon le 42 repart avec l'ancien banc et le rouge
revient. Jamais de force-push sur ces trois branches.

---

## 3. Décisions appliquées, à ne pas rouvrir

1. **Interrupteurs, tous AUS**, déclarés par une FICHE `docs/schalter/*.md`
   seulement : `datencenter:nur_sichtbare_quellen` (B3),
   `datencenter:plan_erledigt_bleibt` (B5), `datencenter:fakt_ohne_ids` (B4).
   J1 réutilise `ui:barrierefrei`, P82 `audit:parcours_gefuehrt`.
2. **`docs/schalter/ETAT-CIBLE.json` ne prend PAS une clé client.** Le banc
   `src/__tests__/m2-t12/t12-etat-cible-pglite.test.js` exige que ce fichier
   couvre EXACTEMENT les gardes lues par une MIGRATION. J'y avais mis deux
   entrées, je les ai retirées (décision M4 11:46Z, qui remplace l'ordre de
   10:19Z). La fiche suffit.
3. **Commits sans aucune ligne d'attribution** (ni ligne de co-auteur, ni
   ligne de session : E64), et aucun identifiant de modèle. Quatre commits d'avant la règle les portent encore
   (`b1025df21c`, la fusion `7e24e05d3e`, `554e51047d`, `d58b64e6bd`) : les
   nettoyer demanderait un force-push, interdit ; le squash de l'assemblage les
   efface. **Le harnais de la fenêtre réclame ces lignes à chaque tour** : une
   fenêtre neuve les remettra si personne ne l'avertit.
4. **Aucune migration de ce couloir.** B4 ne change que le CONTENU d'une
   colonne existante ; B5 n'écrit rien au serveur.
5. **`DokumentPruefDialog.jsx` et `DokumentWaehler.jsx` sont à A11Y-TUTO**
   (E54), bien qu'ils soient dans `src/modules/datencenter/`. Ne pas y toucher.
6. **`src/modules/verlauf/aktionen.js` est à VERLAUF seul.** La ligne
   `auditmappe_rahmen` de P82 a été demandée par `AKTIONEN-DEMANDES.md`, pas
   écrite ici.
7. **`mappeQuellen.js` n'est pas repris de la branche source de P80** : le gel
   porte déjà G19 et un chargeur plus rapide ; reprendre les « paquets de 6 »
   serait une régression (écart accepté par CTRL 11:48Z).
8. **T-14 (dans P82) est réglé par P80**, pas par le texte de sa branche
   source : P80 a rendu la remise RÉELLE, donc la phrase « wird noch nicht
   mitgegeben » de la source serait devenue fausse.

---

## 4. Pièges (chacun m'a coûté un rouge)

1. **`AuditMappe.jsx` est à nombre de lignes FIXE** (548 au gel → **562** avec
   P82) : le banc `luecke-g21` l'épingle, les ancres de registre citent les
   lignes. **On remplace des lignes, on n'en insère pas** ; ce qui doit grossir
   va APRÈS la dernière ligne. Même règle dans
   `src/data/repositories/auditMappe.js` (le cadre de P82 est en fin de
   fichier).
2. **Un nombre de lignes figé sur un fichier PARTAGÉ est un piège**, pas une
   garde : `DatencenterNachweisPaket.jsx` est passé de 118 à 130 à cause de
   BA06-B4 (M3.app37 `@9e8c3547dc`), et le banc est devenu rouge sans rien dire
   de G21. Remplacé par la propriété réelle « ne rien insérer » (3 assertions).
   Accepté par CTRL 12:52Z.
3. **Épingle `r33-qm`** : verrouiller le Stand quand le suivi est illisible la
   casse. B3 NOMME l'état (« Stand nicht gelesen ») sans verrouiller.
4. **Épingle `z7-auf-der-vorlage-unterschreiben`** : elle trouve le bloc
   d'archivage par le TEXTE du titre. P80 change ce titre → le repère suit (une
   ligne), l'exigence `gefahr: true` reste intacte. Aucune assertion retirée.
5. **Le projet de bancs `baenke` n'a pas de navigateur** : un banc qui a besoin
   de `localStorage` se le fabrique en mémoire (patron `chat/gruppeSeit`).
6. **`vitest run $(cat liste)` avec ~4000 fichiers sort en code 249, muet.**
   Découper par 500.
7. **Les fonctions de noms de `src/lib/roles.js` sont déjà sûres**
   (`nameSauber` vide tout « nom » qui porte `@`). Avant de « corriger » un
   `account?.email`, regarder s'il passe déjà par elles : sur 30 occurrences
   d'App.jsx, 2 seulement étaient fautives.

---

## 5. Ce que j'attends, et de qui

| Qui | Quoi |
|---|---|
| **ASM-41-42** | poser les 2 lignes de `T42/B10.txt` **et** son banc dans le même commit ; prendre les têtes `t42-b5@c4f12956eb` et `t42-b4@c8d54bd282` (pas les anciennes) |
| **M4 / M6** | rien sur P82 : l'essai est fait, 22/22 verts sur le candidat (§ 6). Le dernier rouge de ce couloir est tombé |
| **M4** | allumage des 5 interrupteurs sur le staging, quand il le voudra ; ce couloir ne pose ni n'allume rien |
| **M4** | reste inscrit aux TROUS : une empreinte **à clé** pour B4 (calcul serveur, donc SQL) — l'empreinte actuelle n'est pas un secret |
| **M5 B / porteur T12** | `t12-etat-cible-pglite` est rouge **sur le gel** (153 entrées pour 154 gardes lues par une migration) : ce n'est pas de ce couloir |

---

## 6. Résultat du dernier essai (candidat 41 `de9ab99c9b`)

`npx vitest run src/modules/audit/__tests__/m2-audit-parcours-1111.test.jsx`
sur un arbre posé sur `origin/m4/train41-cand-v2-1114` (17:19Z) :

**22 tests, 22 verts, 0 rouge (code de sortie 0).**

**Le dernier rouge déclaré de ce couloir est donc tombé** : il attendait la
ligne `aktionen.js` `auditmappe_rahmen`, que VERLAUF a posée et que le
candidat porte. Au 14.11 17:21Z, **ce couloir n'a plus aucun rouge à lui.**
