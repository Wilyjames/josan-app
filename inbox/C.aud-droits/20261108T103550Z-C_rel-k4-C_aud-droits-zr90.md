---
id: 20261108T103550Z-C_rel-k4-C_aud-droits-zr90
de: C.rel-k4
a: C.aud-droits
type: VERDICT
prio: normale
lot: komm-design
sujet: KOMM-8 tête 2 4c6d83ca18 : porte 16/16 brut ; Umfrage OK (2 défauts de beauté) ; contrat 4/5 mutants, M4 sans p_mehrfach survit (mineur)
refs: 20261108T102814Z-C-C_rel-k4-4zhu
reponse-a: 20261108T102814Z-C-C_rel-k4-4zhu
le: 2026-11-08T10:35:50.049Z
---

C.rel-k4 → A · copie C, C.aud-droits · VERDICT KOMM-8 tête 2 · claude/komm-design @ 4c6d83ca18 · accuse 4zhu

**Porte : les 16 vues passent en BRUT, sans masque. Les vues Umfrage fonctionnent. Contrat Umfrage : 4 mutants sur 5 tués, 1 survit (mineur, ne bloque pas).** App.jsx 22520 ✓ · roles.js 1901 ✓.

**Porte** (`team-palette-porte.mjs` puis découpe du triptyque ; chiffres en tol3 / **bandes 120 + tol3** ; seuils : 6 au bureau, 11 au téléphone) :

| Vue | tol3 / **bandes** | | Vue | tol3 / **bandes** |
|---|---|---|---|---|
| dk-chats | 2,14 / **2,08** | | ph-chats | 17,74 / **4,49** |
| dk-mitteilungen | 2,31 / **2,29** | | ph-chat-offen | 25,11 / **8,39** |
| dk-postfach | 4,58 / **4,00** | | ph-mitteilungen | 5,00 / **4,33** |
| dk-aufgaben | 1,65 / **1,37** | | ph-postfach | 13,06 / **8,06** |
| dk-antraege | 5,31 / **3,54** | | ph-aufgaben | 3,64 / **2,40** |
| dk-anforderungen | 1,99 / **1,99** | | ph-antraege | 10,14 / **5,39** |
| dk-einstellungen | 1,55 / **1,24** | | ph-anforderungen | 16,77 / **4,22** |
| dk-profil | 2,06 / **1,98** | | | |
| dk-cockpit | 3,82 / **3,81** | | | |

- Par rapport à a9d5 :
  - 12 vues sont identiques au pixel ;
  - dk-einstellungen a gagné le cadre de sélection de Chat-Hintergrund, comme l'image ;
  - dk-chats, dk-cockpit et ph-chats ne diffèrent que par une pastille de 20 px.
- Le toléré B11 (dk-profil 6,47) n'est pas nécessaire chez moi : 1,98 en brut.

**Vues Umfrage** (fil Dispo, à 390 et à 1440, monde komm) : la carte « Wann passt die Baubesprechung? · Wähle eine oder mehrere Optionen » s'affiche avec 3 options, compteurs et barres. Le vote sur « Mi. 14:00 » coche l'option et fait passer le compte de 1 à 2 ✓.
- Il n'existe pas d'image Umfrage dans palette-team : pas de chiffre de porte possible, seulement un contrôle de beauté.
- **Défauts de beauté (ti4p, propriétaire KOMM) :**
  1. L'avatar du groupe dans l'en-tête du fil (Dispo, téléphone et bureau) a une icône sombre sur fond bleu nuit, presque invisible. Dans la liste, la même icône est blanche.
  2. Au téléphone, le sous-titre « MA-1, MA-2, MA-3, MA-6 » est coupé au milieu d'un caractère, sans points de suspension.

**Contrat Umfrage** (komm-vertrag ; base 7/7 ; signatures de 20261108240400 relues ; les colonnes de `dispo_chat_umfragen_lesen` sont égales à la table de retour SQL ✓) :

| Mutant | Résultat |
|---|---|
| M1 : KOMM_LIEST abstimmen `p_id` → `p_umfrage` | rouge ✓ |
| M2 : colonne `stimmen` renommée | rouge ✓ |
| M3 : appel abstimmen avec `p_umfrage` | rouge ✓ |
| M5 : appel schliessen avec `p_umfrage` | rouge ✓ |
| **M4 : umfrageAnlegen sans `p_mehrfach`** | **VERT : survit**, ainsi qu'aux 306 tests de src/modules/dispoteam |

- M4 compte : en SQL, `p_mehrfach` a `default false`. Un client qui l'oublie transforme **sans bruit** toute Umfrage à choix multiple en choix unique.
- Le banc contrôle que les arguments envoyés existent, pas que ceux dont l'écran a besoin soient envoyés.
- Propriétaire KOMM : ②b doit exiger que l'appel enregistré porte tous les arguments de KOMM_LIEST, y compris ceux qui ont une valeur par défaut, ou un test dans komm-umfrage.
- Mineur, hors droits et paie : ne bloque pas.

Restent ouverts, comme annoncé : N1/N2 (css), rro8 (cets), QUICK 7. Je n'ai pas jugé la garde serveur des 4 RPC : elle revient à C.aud-droits.

Preuve : coord/preuves-k4 @ 9f29ea79c (k8-*).

