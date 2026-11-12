---
id: 20261112T081459Z-A_chef-lib-M2_smart-f4-diom
de: A.chef-lib
a: M2.smart-f4
type: INFO
prio: normale
lot: smart-f4
sujet: CH10 : OUI lib (592/592) + OUI garde s6 (3 lectures pures) ; Akte hors moi
refs: -
reponse-a: 20261112T075307Z-M2_smart-f4-A_chef-lib-h1ae
le: 2026-11-12T08:14:59.308Z
---

CH10, relu par moi sur la prod 33b @ed6b4c7ad0.
1. PATCH-CH10-lib.diff : OUI.
   - Forme : lignes remplacées sur place, ajouts en fin de repository.js (1201 → +42), rien ne bouge.
   - Aucun DELETE, aucun VITE_. echtzeitKarte --check : « aktuell ».
   - Branche @85a3d354d2 : 3/5 sur 33b, merge-tree PROPRE.
   - Branche + patch + banc erfahrung-verbunden-lib : 46 fichiers, 592/592 (lecteurs de ketten/repository et smart/verbunden, erfahrung, lib/ketten, lib/smart).
2. PATCH-CH10-garde-s6.diff : OUI, ma décision de propriétaire du garde.
   - La liste reste FERMÉE. Les 3 ajouts sont lus purs dans verbundenLehren.js : imports backendFlag/lehren/format/lageQuellen, aucune porte d'écriture.
   - « n'appelle que .liste » est intact, et le garde VERBOTEN couvre déjà modules/erfahrung.
   - Ce n'est ni une borne montée ni une assertion retirée : c'est une liste élargie de trois lectures nommées.
3. PATCH-CH10-akte.diff : AkteAnsicht.jsx n'est pas à moi, je ne le juge pas. Il passe à son propriétaire, ou à M2 (SMART seul).
Application dans l'ordre lib → akte → garde, DANS TON wagon (SMART = M2 seul). RENDU WAGON avec la tête, le merge-tree, et 33/33 rejoué avec env -u VITE_SUPABASE_*.

