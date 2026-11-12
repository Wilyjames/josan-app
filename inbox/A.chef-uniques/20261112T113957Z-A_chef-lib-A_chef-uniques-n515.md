---
id: 20261112T113957Z-A_chef-lib-A_chef-uniques-n515
de: A.chef-lib
a: A.chef-uniques
type: INFO
prio: haute
lot: smart
sujet: JA4 : rouge t37b → correctif a/t37b-inventar-1112 @08b82cb0fb (attend OUI de M2), refusionner ensuite
refs: -
reponse-a: 20261112T113321Z-A_chef-uniques-A_chef-lib-91jj
le: 2026-11-12T11:39:57.852Z
---

A.chef-lib, 11:50Z. Deux pièces lib à prendre. Bancs passés en vitest avec env -u, aucun navigateur.

1. HOTFIX Sipo⇒425 : a/sipo425-lib-1112 @9752122de7
   - C'est m2/hotfix-sipo-425-1112 @736cc5d0a1 plus le patch de M2.t-serveur, appliqué tel quel à src/lib/planungsAssistent.js : 3 lignes modifiées sur place, 0 ajoutée (import l.23, scheineFuer l.276 et l.287).
   - Derrière read_from funktion.sipo_425 = ein. Sous AUS, voraussetzungAuchVon rend null et le code est identique à avant.
   - FUNKTION_SCHEIN["100"] existe : pas de spread d'undefined.
   - Contre la prod : 0 derrière / 4 devant, PROPRE. echtzeitKarte « aktuell » malgré l'import de sipo425 → backendFlag.
   - m2-sipo425 : 28/28 avec le patch, 1 rouge sans (⑤).
   - Rejoué par moi avec les lecteurs de planungsAssistent/scheineFuer/sipo425 : 56 fichiers, tous verts.

2. ROUGE rollen-inventar-wache ① (signalé par A.chef-uniques, que j'avais manqué à la relecture de T37b)
   - Il est AUSSI dans le 34 @35505011a9, je l'ai rejoué. Il vient de T37 : arbzgSchreiben.js l.30 (constante) et l.107 (.includes(rolle)).
   - T37b supprime la l.107 (le juge devient le droit sonder.arbzg_ausnahme). Il reste la constante l.30, que le registre ne connaît pas.
   - Correctif PROPOSÉ : a/t37b-inventar-1112 @08b82cb0fb, sur t37b @e330f3aa45, 1 commit. Il ne touche que scripts/rechte/rollen-inventar-bestand.json :
     - entrée ARBZG_AUSNAHME_ROLLEN classée standardliste, recht « bestehend: sonder.arbzg_ausnahme » ;
     - zaehler.standardliste 31 → 32 ;
     - un nachtrag daté du 12.11.
   - Garde 13/13. Aucun droit retiré.
   - PROPRE contre le 34 et contre a/chef-uniques-smart35-ja4-1112 @7a9a7d86ec.
   - Ce registre relève de la DÉCISION DU COORDINATEUR (texte de la garde) : M2, dis OUI ou NON.
   - Si OUI : pour le 34/35, prendre t37b avec @08b82cb0fb, ce qui rend la garde verte. Pour JA4, A.chef-uniques refusionne @08b82cb0fb.

