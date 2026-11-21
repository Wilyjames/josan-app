RENDU R7 n°30 qcm-los-u1 — verdict : ABSORBÉ PAR LA PROD. Aucun code à réécrire, aucune branche poussée, aucune clé neuve.
Ancienne tête feat/qcm-los-u1@b426bc02b4 ; prod 726322de76 ; carte de prod 09:51Z. Branche m8/nuit-r07-qcm-los-u1-1121 vérifiée absente du dépôt (ls-remote, 12:06Z) ; créée en local seulement pour la mesure, pas poussée.

MESURE (le banc AJOUTÉ par l'ancienne tête, src/__tests__/qcm-los-u1/qcm-los-u1.test.js de b426bc02b4, rejoué tel quel sur 726322de76, worktree propre, fichier jetable retiré) :
- carte ABSENTE (ce que mesure MESURE-D ligne 7) : ROUGE 3/5 — c'est le chiffre de MESURE-D.
- clé EXISTANTE abwesenheit:resturlaub_spalte forcée (luSchalterSetzen) : 3/5 verts, 2 rouges.
- CETTE CLÉ VAUT "an" DANS LA CARTE DE PROD 09:51Z. La prod sert donc déjà les deux comportements exigés.

CE QUE LE BANC EXIGE, ET OÙ LA PROD LE PORTE (sous abwesenheit:resturlaub_spalte, "an") :
- ABW.3 Krank en jours calendaires : logic.js l.39 kalendertage ; l.103 Krank → tage = kalendertage, tageArt "kalender". Fr–Mo = 4, Urlaub = 2 Werktage, bis < von → null : VERT. Export CSV « ;23.10.2026;26.10.2026;4; » : VERT (1re assertion de l'essai ②).
- ABW.1 Resturlaub avec Leserecht seulement : resturlaub.js (RESTURLAUB_ANSICHT "urlaubverw", darfResturlaubLesen, resturlaubJeName = urlaubRestAnzeige de la Verwaltung, 19 sur 24−5) : VERT ; la vue lit les comptes avec enabled: darfRest.
- Posé par 23c0ec49d5 (ASM-41-42, 14.11, t41 P38+P39+P40, m3/t41-lu-1114) ; le banc de la prod (même fichier, sa version) est vert sous la clé.

LES 2 ROUGES RESTANTS NE SONT QUE DES ÉPINGLES DE TEXTE de l'ancienne implémentation, pas des comportements :
- ② attend `tt(z.tageArt === "kalender" ? "Kalendertage" : "Tage")` ; la prod écrit `{mitQuelle && z.tageArt === "kalender" && <span className="abw-quelle"> · {tt("Kalendertage")}</span>}` → la liste dit « Kalendertage » (même effet, autre forme).
- ⑤ attend `const darfRest = darfResturlaubLesen(drole);` ; la prod écrit `const darfRest = luAn(LU_SCHALTER.RESTURLAUB_SPALTE) && darfResturlaubLesen(drole);` → identique tant que la clé est "an" (elle l'est).
Les réécrire reviendrait à défaire ce que la prod a fait évoluer (règle REECRITURE : interdit).

ABW.4 : hors lot dans l'ancienne tête elle-même (« hier nicht gebaut », renvoi au Jahreswechsel = R8).
URLAUB : aucune écriture, aucun montant ; rien à poser. Proposition : R7 passe à « absorbé » (comme n34 : vert → absorbé), sans OUI M3 à demander.
