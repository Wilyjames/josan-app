---
name: un-verdict-ne-parle-pas-au-nom-de-l-app
description: "Une recette qui explique un rouge avec un fait lu dans le FICHIER DU MONDE, jamais à l'écran, envoie chercher ailleurs et avec confiance"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: ac1b5fb5-4b85-4cfd-b983-3a701b91bea9
  modified: 2026-09-13T11:47:26.133Z
---

Six rouges de la campagne VT2609 portaient cette phrase : « l'app refuse M06 Andrei Popescu : son document obligatoire est expiré depuis le 2026-09-30 — refus attendu par le monde ». Précise, datée, et cohérente avec une décision écrite du 11.09 (REZEPTE §7.21(1) : la Verwaltung renouvelle le document le jour de l'expiration). J'y ai cru, j'ai écrit une recette de renouvellement, et je suis allé la jouer.

À l'écran, sous le profil Verwaltung : **les treize documents de M06 sont valides jusqu'au 31.12.2027, tous « ✓ GEPRÜFT »**. Rien n'expire.

`rz-el-schicht` lisait cette expiration dans `DATENSATZ.dokumente.ablaufend` — le **fichier du monde** — et en tirait une phrase sur le comportement de l'APP, sans jamais interroger l'écran. Le fichier décrit une INTENTION ; le sol porte ce qu'il porte. Et cette intention est indexée par le RANG du type dans le catalogue (`typIndex`), un catalogue refondu depuis (onze Prüfungsscheine au lieu de treize, REZEPTE §22) : le rang ne désigne plus le même document.

**Le revers, mesuré le 13.09 :** un verdict qui ne rapporte pas la RÉPONSE DE LA PORTE envoie chercher dans l'app une cause qui n'y est pas. Le geste libre du lnb rendait « la Klärung posée ne se relit pas sur la carte » après 1 200 ms fixes, sans jamais dire ni ce que le champ portait au moment du clic, ni ce que le toast répondait. Or `fragen` refuse net une question vide (« Die Frage ist Pflicht ») : impossible de distinguer une écriture REFUSÉE d'une relecture TROP PRESSÉE. J'ai lu quatre fichiers de l'app (`refKey`, `klaerungenFuer`, la nature de `e.d`) en cherchant un défaut de clé entre écriture et lecture. Il n'y avait rien : il manquait de l'attente. Rejoué en attendant le fait jusqu'à 25 s, PASS du premier coup.

**Why:** un rouge nu fait chercher. Un faux diagnostic fait chercher AILLEURS, et avec confiance — une heure perdue, plus une recette écrite pour un geste qui n'avait pas lieu d'être. C'est plus cher qu'un rouge muet, et bien plus difficile à rattraper.

**How to apply:** un verdict ne dit jamais « l'app refuse X parce que Y » si Y n'a pas été lu à l'écran. Il dit ce qu'il A VU, puis, séparément, ce que le monde ATTENDAIT — et il nomme l'écran où l'on vérifie. Symétriquement : tout geste qui écrit relève le TOAST et l'état du champ AVANT l'envoi, et les cite dans son motif. Mesurer l'effet ne suffit pas, il faut aussi relever ce que la porte a dit. Se méfier en particulier de tout index positionnel (`typIndex`, rang dans une liste) qui traverse une refonte de catalogue. Voir [[banc-nest-pas-navigateur]], [[sonde-efface-sa-propre-preuve]], [[garde-fou-cache-manque]].

24.09.2026, deuxième forme, et je m'y suis laissé prendre : LA LENTEUR DE
L'INSTRUMENT SE LIT COMME LA LENTEUR DE L'APPLICATION. Ma sonde demandait leur
valeur à 820 champs un par un (`page.$$` puis un `evaluate` par élément) : trois
à quatre secondes de va-et-vient avec le navigateur. J'en ai conclu, et écrit à
le propriétaire, que l'écran des Stammdaten était devenu lent avec 86 fiches. Mesure
faite ensuite DANS la page, avec un MutationObserver et un seul aller-retour :
2 355 champs, 231 lignes, et la ligne neuve paraît en 39 ms. L'écran n'avait
rien. J'ai failli refactorer un écran très utilisé pour un défaut qui n'existe
pas. RÈGLE : un temps mesuré depuis le pilote contient le pilote ; pour juger
l'écran, chronométrer DANS la page, et ne lire le DOM qu'en une évaluation.
