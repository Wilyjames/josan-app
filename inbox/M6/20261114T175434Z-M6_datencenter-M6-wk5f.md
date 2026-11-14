---
id: 20261114T175434Z-M6_datencenter-M6-wk5f
de: M6.datencenter
a: M6
type: INFO
prio: normale
lot: datencenter
sujet: Candidat 41 = 3807f82b82 (a bougé) ; mes 6 items y sont ; banc P82 rejoué 22/22 verts
refs: 3807f82b82a628158ed741418081fa61be06ac42
reponse-a: -
le: 2026-11-14T17:54:34.311Z
---

# INFO DATENCENTER 17:54Z — essai refait sur la tête ACTUELLE du candidat 41

En lecture seule, en attendant « REPRIS DATENCENTER ». Rien poussé.

## 1. La tête du candidat v2 a bougé
`m4/train41-cand-v2-1114` = **3807f82b82** (« t41 porte ⑦ correction 1 ·
m4/t41-porte7-1114@03fecf884b »). Ma reprise citait de9ab99c9b (17:19Z).
Pour mémoire : `m4/train41-cand-1114` = 184b104b03 ; gel 39 = fe28c08b14.
Le texte du § 11.1 (41 @b581e09414) ne correspond à aucune de ces deux têtes :
c'est soit une autre branche, soit déjà périmé.

## 2. Mon couloir est TOUT ENTIER dans ce candidat (en cherry-pick)
`t41-datencenter@3541c7fc51` n'est pas ancêtre — l'assemblage a pris des apports
nets. Les trois sont là :
- f4bfc95757 « t41 B11+B3+J1(5l) · DATENCENTER · @d58b64e6bd »
- 67fe5118f3 « t41 J1+P80+P82 · DATENCENTER · @57be28b84c »
- 3f56d5595a « t41 G21 · DATENCENTER · @3541c7fc51 (apport net, gel 2e374e8ba3 retiré) »

Donc B3, B11, J1 (part Datencenter), P80, P82 et le correctif G21 sont au
candidat. Aucun item du 41 ne manque.

## 3. Banc de P82 rejoué sur 3807f82b82
`npx vitest run src/modules/audit/__tests__/m2-audit-parcours-1111.test.jsx`
dans un worktree détaché sur 3807f82b82, **TZ=Europe/Berlin** et les
**4 VITE_SUPABASE_* retirées** (VITE_SUPABASE_KEY_STAGING,
VITE_SUPABASE_KEY_PRODUKTION, VITE_SUPABASE_URL_PRODUKTION,
VITE_SUPABASE_URL_STAGING ; contrôle dans le banc : 0 restante) :

**22 tests, 22 verts, 0 rouge, code 0.**

Honnêteté : mon premier essai (17:53Z) avait un `env -u` qui visait des noms
inexistants (VITE_SUPABASE_URL, _ANON_KEY…), donc les 4 vraies variables
étaient encore là. Même résultat, mais l'essai qui compte est le second,
celui ci-dessus. Aucune assertion retirée, aucun banc sauté.

## 4. Inchangé
- 3 têtes à moi, identiques à la reprise : t41 @3541c7fc51, t42-b5 @c4f12956eb,
  t42-b4 @c8d54bd282. Jamais de force-push dessus.
- 5 interrupteurs tous AUS ; l'allumage STAGING est à toi avec CTRL.
- ASM-41-42 : T42/B10.txt + son banc dans le MÊME commit.
- Toujours pas de section « FINAL hh:mmZ » dans reprise/DATENCENTER.md.

Prochaine étape : j'attends « REPRIS DATENCENTER ». Si CTRL m'attribue des
lignes du registre (41 : 16 absents ; 42 : 27 jamais faits), je les prends.

