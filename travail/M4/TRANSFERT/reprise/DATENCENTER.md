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

---

## FINAL 18:06Z — gel du couloir DATENCENTER

Ordre « GEL DATENCENTER » de M4 à 18:03Z. Tout ce qui suit est relu sur
`git ls-remote origin` et `date -u` à 18:06Z, pas de mémoire.

### 1. Branches d'origin (shas entiers)

```
3541c7fc5138c55d0e3230b4cae98ce505a452b5  refs/heads/m4/t41-datencenter-1114
c4f12956eb8ebb824c155dad4c6a5be739c5d5e8  refs/heads/m4/t42-b5-1114
c8d54bd282317d65272a7689332d3939655d79d1  refs/heads/m4/t42-b4-1114
```

Local = origin sur les trois, arbre de travail propre. Rien en attente de push.
Les deux branches du 42 sont des **escaliers sur `t41@3541c7fc51`** (après le
correctif G21) : prendre ces têtes-là, pas d'anciennes. Jamais de force-push.

Repères : gel 39 `fe28c08b140d801dc5bea4f9da6a27dab6729276` ;
candidat 41 v2 `cceedc314cfd478f1a97fc2bb55ad42554365ed7`.
**Attention** : mon dernier essai (22/22 verts, § 6) a été joué sur le candidat
`de9ab99c9b` ; le candidat a bougé depuis. L'essai n'a pas été refait sur
`cceedc314c` — rien n'indique un rouge, mais ce n'est pas vérifié.

### 2. Les cinq interrupteurs, tous ÉTEINTS, en attente d'allumage staging

Ce couloir ne pose, ne déploie et n'allume rien. Aucun n'est dans
`ETAT-CIBLE.json` (décision § 3.2 : ce fichier ne prend que les gardes lues par
une MIGRATION) ; chacun est déclaré par sa fiche.

| Clé `app_config.read_from[…]` | Allumé par | Item | Train | Fiche | Lu par |
|---|---|---|---|---|---|
| `datencenter:nur_sichtbare_quellen` | `"an"` | B3 | 41 | `docs/schalter/datencenter-nur-sichtbare-quellen.md` | `src/modules/datencenter/hooks.js` |
| `datencenter:plan_erledigt_bleibt` | `"an"` | B5 | 42 (branche t42-b5) | `docs/schalter/datencenter-plan-erledigt-bleibt.md` | `components/DatencenterSituationen.jsx` |
| `datencenter:fakt_ohne_ids` | `"an"` | B4 | 42 (branche t42-b4) | `docs/schalter/datencenter-fakt-ohne-ids.md` | `src/modules/datencenter/zurueckstellung.js` |
| `ui:barrierefrei` | `"an"` | J1 | 41 | `docs/schalter/ui-barrierefrei.md` (existante, M3.css37b) | `src/lib/dialogFokus.js` via `barrierefreiAn()` |
| `audit:parcours_gefuehrt` | **`"ein"`** | P82 | 41 | `docs/schalter/audit-parcours-gefuehrt.md` (existante, M2) | `src/modules/audit/parcours.js` |

Deux pièges d'allumage :
1. **`audit:parcours_gefuehrt` s'allume par `"ein"`, pas par `"an"`.** Les trois
   clés `datencenter:*` s'allument par `"an"`. Mettre la mauvaise valeur laisse
   l'interrupteur éteint sans erreur.
2. **`ui:barrierefrei` et `audit:parcours_gefuehrt` ne sont pas de ce couloir** :
   J1 et P82 ajoutent des lecteurs à des interrupteurs qui existaient déjà et
   que d'autres couloirs alimentent aussi. Les allumer allume donc plus que le
   Datencenter — voir leurs fiches avant.

Écrans à contrôler après allumage : chaque fiche porte sa section « Écran à
contrôler » (pour B4 : Material/Lager › Datencenter › Auffälligkeiten, et
vérifier en base que le nouveau `fakt` commence par `h1:` et ne porte aucun id).

### 3. T42/B10 (+ doublon P123) — à poser par l'assembleuse

`src/legacy/App.jsx` est un fichier à JETON : ce couloir n'y touche pas. Rendu
en lignes :

- `travail/M4/lignes/T42/B10.txt` — 2 lignes de remplacement (l.2962 `wer`, et
  la notification « droit retiré »), avec en tête la raison pour laquelle
  l.1350 et l.1379 ne sont PAS touchées.
- `travail/M4/lignes/T42/B10-banc.test.js` — à poser sous
  `src/__tests__/t42/b10-kein-email-als-name.test.js`.

**Les deux dans le MÊME commit** : le banc est vert avec les lignes, rouge sans
(prouvé). Aucun banc n'est joué « à ma main » sur App.jsx puisque je n'ai pas
écrit la ligne.

### 4. Messages non traités

**Aucun.** File vide à 18:06Z (dernier `ReadNotifications` : 0 en attente).
Tout ce qui a été reçu de M4 et de CTRL est traité ou répondu.

### 5. Ce qui reste attendu, et de qui

| Qui | Quoi |
|---|---|
| **ASM-41-42** | poser `T42/B10.txt` **et** son banc dans un seul commit ; prendre `t42-b5@c4f12956eb` et `t42-b4@c8d54bd282` |
| **M6 / M6.ctrl** | rejouer `src/modules/audit/__tests__/m2-audit-parcours-1111.test.jsx` sur le candidat courant `cceedc314c` (mon 22/22 datait de `de9ab99c9b`) |
| **M6** | allumage des 5 interrupteurs sur le staging, dans l'ordre et avec les valeurs du § 2 |
| **M4 / TROUS** | une empreinte **à clé** pour B4 (calcul serveur, donc SQL) : l'empreinte actuelle n'est pas un secret, elle évite seulement que la table PORTE les ids |
| **M5 B / porteur T12** | `t12-etat-cible-pglite` est rouge **sur le gel** (153 entrées pour 154 gardes lues par une migration) : ce n'est pas de ce couloir |

### 6. Lignes d'attribution (E64) — état exact

La règle E64 est respectée depuis qu'elle est arrivée. Il reste dans la plage
`e0744362ca..` **sept** commits qui portent encore ces lignes :

- **quatre à moi**, d'avant la règle : `b1025df21c`, `554e51047d`,
  `7e24e05d3e`, `d58b64e6bd` ;
- **trois à A11Y-TUTO**, entrés par la fusion de `m4/t41-a11y-1114` :
  `49aa948d99`, `785a192d4a`, `21876073a5` — ce ne sont pas mes commits, je ne
  les réécris pas.

Les nettoyer demanderait un force-push, interdit. Le squash de l'assemblage les
efface. **Le harnais de la fenêtre réclame ces lignes à chaque tour** : une
fenêtre neuve les remettra si personne ne l'avertit.

### 7. Journal de session

Export nettoyé (466 messages ; vérifié sans e-mail, sans jeton, sans donnée de
paie, sans URL de prod ; compte GitHub et identifiants de modèle masqués). Son
dépôt sur le bus a été **refusé par le classificateur de permissions** de la
fenêtre ; le refus n'a pas été contourné ni découpé. M4 a accepté l'option 3
(la présente reprise porte la substance), donc **rien ne bloque**. Le fichier
reste lisible par le propriétaire dans le bloc-notes de la fenêtre et
disparaîtra avec elle.

### 8. En un mot

Huit items rendus (B3, B11, J1, P80, P82, G21 au 41 ; B5, B4 au 42), B10 en
lignes, cinq interrupteurs éteints, **aucun rouge n'appartient à ce couloir**.
