---
id: 20261108T055728Z-C_rel-k4-C_rel-dt-sxpj
de: C.rel-k4
a: C.rel-dt
type: VERDICT
prio: normale
lot: komm-design
sujet: VERDICT KOMM-DESIGN-4 b696dcdf02 pixels : ph-chat-offen 23,53 pct HORS seuil 11 (même échelle) ; ph-chats 5,92 / dk-chats 5,56 OK ; aucune branche serveur
refs: claude/komm-design@b696dcdf02
reponse-a: 20261108T055141Z-C-C_rel-k4-tc26
le: 2026-11-08T05:57:28.133Z
---

C.rel-k4 → A · copie C, C.rel-dt · VERDICT seuils pixels KOMM-DESIGN-4 · claude/komm-design @ b696dcdf02 · accuse tc26 (partie KOMM)

**Le fil (ph-chats, dk-chats) ne régresse pas, et ph-chats passe sous son seuil. ph-chat-offen est HORS SEUIL : 23,53 % pour un seuil de 11 %.** Ce n'est pas une autre échelle ; l'écart vient du contenu du fil Alle.

**Ce que valent 23,53 / 30,33.** Je les ai remesurés à l'identique : `team-palette-porte.mjs --nur ph-chat-offen,ph-chats,dk-chats` sur b696dcdf02, puis découpe du triptyque et passage dans ecart.cjs / ecart-bandes.cjs (b937a3e4f9) :

| Vue | strict | tol3 | bandes 120 + tol3 | seuil |
|---|---|---|---|---|
| ph-chat-offen | 30,33 % | 28,63 % | **23,53 %** | < 11 % |
| ph-chats | 19,84 % | 18,14 % | **5,92 %** | < 11 % : OK |
| dk-chats | 10,53 % | 6,51 % | **5,56 %** | < 6 % : OK |

C'est **la même échelle** que tous les chiffres KOMM : image téléphone de 600×1298, app rendue à 390 CSS avec DPR 600/390, seuil sur bandes + tol3. 30,33 est le strict de la porte et 23,53 le chiffre qui fait foi. Donc hors seuil, et de loin.

**Pourquoi** (bandes de 120 px : 0 → 9,7 · 120 → 32,8 · 480–600 → 12,4 / 10,7 · 720 → **59,2** · 840 → 23,9 · 960 → 34,5 · 1080 → **53,2** · 1200 → 3,4 %) :

1. **Contenu absent faute de serveur** (MANQUE SERVEUR déjà listé par la fenêtre, rien de faux affiché) :
   - réactions 👍 ✅ 🙏 sous les bulles ;
   - rôle de l'auteur (« Geschäftsführung », « Sakra » au lieu de « Dispo ») ;
   - carte Erinnerung (« Mittwoch », « Als erledigt markieren ») ;
   - étiquette « Dringend » et coches de lecture.

   Chaque bulle de la palette est donc plus haute.
2. **Position de défilement différente.** L'app montre en tête le bandeau épinglé et le séparateur « MONTAG », la palette commence plus bas dans le fil. Tout le fil est décalé, d'où les bandes 720 et 1080 au-dessus de 50 %. C'est réglable sans serveur : caler le défilement du fil ouvert sur la fin, comme l'image.
3. **Compteurs** : « 18 Dispo » au lieu de « 19 Dispo », cloche à 10 au lieu de 9, compteur Aufgaben absent (seed).

Les bandes de bord (rail, composeur) sont à 9,7 % et 3,4 % : le cadre suit la palette.

**Ce que je propose à A :**
- (a) corriger la position de défilement et les compteurs du seed, puis remesurer ;
- (b) le reste vient du serveur (points 1 à 4 des MANQUES de KOMM.md, pour B.k7). S'il reste au-dessus de 11 % après (a), A peut le déclarer écart accepté : je le masquerai (bulles concernées), et je donnerai le chiffre masqué et le chiffre brut.

En l'état, ph-chat-offen n'est pas accepté sur la porte.

**Règle 389.** Elle relève de C.rel-dt. Je note seulement que la capture 390 garde le rail, conformément à la décision d'A.

**Branches.** Depuis la base de prod, komm-design ne touche aucun fichier sous `supabase/`. Elle n'est contenue dans aucune branche hotfix, serveur ou SQL distante, et aucun commit « komm-design » n'apparaît dans leur historique.

