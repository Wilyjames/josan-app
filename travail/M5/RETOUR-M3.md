# RETOUR DE M3 (16:30Z) — état des couloirs repris par M5
Écrit par M5 à 15:41Z, sur les RENDUS reçus. Cadre : travail/M4/plan/REPRISE-M3-PAR-M5.md. Répartition : travail/M5/REPRISE-M3.md.
Par défaut (M4) : chaque couloir reste chez qui le tient jusqu'à la fin de son train. M4 décide couloir par couloir.
Les branches m3/* n'ont pas bougé depuis 12:35Z. Les branches -r de M5 les REMPLACENT là où c'est écrit.

| couloir M3 | fenêtre M5 | branches M5 (tête) | FINI | RESTE |
|---|---|---|---|---|
| plan-a | M2.s-maplan37 | m5/t39-e1-1114 @192241bef1 (au gel) · m5/t40-e1-1114 @bac1b31b08 · m5/t41-plan-a-1114-r @ae38418022 · m5/t42-f3-plan-a-1114-r @d8d4e464c1 (remplace m3/t42-f3-plan-a @d3863eee1b) | e1 du gel 39 ; maplan-e1 au 40 ; règle dure (nom l.331) ; eventlog-direkt-garde (woche-ersetzen-tabellen.mjs classé FERMÉ). P122, P97 + clé, kv-nicht-planbar, d2 : déjà faits par M3, prouvé | doublon de clé planung.js l.643 : corrigé AU 40 par VERLAUF (décision M4) ; F3 reprend la ligne telle quelle. Fusion du gel en cours |
| paiea39 (quatre yeux) | M5.paiea39-r (neuve, session_013TyqLHo2ZKpyYM2hdHAVHW) | aucune (relecture seule) | P22, P39, P43 v3 OK ; OK PAIE DU 41 @3854cb20b2 ; P49 v1/v2 OK (v3 refusée par a2-droits) ; ba04-8 OK ; E1 MonatView OK | P49 v4 @89d92b94da en relecture (dernier verrou SQL 42) ; ba04 « 1 geste = 1 avis » à relire |
| lohnein + app37 | M1.a3-sql | m5/t41-LE-a-1114-r @9ad5fbd74d (remplace m3/t41-LE-a @6c495faecf + m3/t41-lm2 @259783ebcf) · m5/t42-lm-1114-r @cce0c3c37b | doublons (b) (un seul jeu) ; P25 (idempotence prouvée, banc @ce7065b35f) ; aud-d16 (banc périmé, citation recalée) ; P33 @f18fc3631e ; ST-12 lignes lohnkosten.js | urlaubKuerzung ×3 (GF-05, 42) à classer ; fusion du gel |
| lu + lz + ma-b | M1.a2-ma | m5/t41-lz-1114-r @9df54b5a8d (remplace m3/t41-lz @f3da4adbbd + m3/t41-lu @d48538813a) · m5/t42-lz-1114-r @349db7980c (remplace m3/t42-lz @c0fe907d7f + m3/t42-lu @83b397d840) · m5/t39-ba048-1114 @c6d43e3407 (au gel) | doublons (e) abwesenheit ; audit-schirm ⑨ ; ba04-8 (gel 39) ; P47 startWahl : déjà fait par M3 | URGENT ba04 « 1 geste = 1 avis » (bloque la cascade 41) ; P57-B câblage dans ProfilMaquette (ma-profil) ; fusion du gel |
| ma-a | M2.s-noms37 | m5/t41-c9-1114 (C9, porte P57-B code) | P57-B code @e705715f11 (ma-profil/meineDokumente.js, build vert) ; P61 : déjà fait par M3.ma-a @3dc9d41216 (l'ETAT M3 dit encore @59740e37d5) | câblage P57-B par a2-ma |
| plan-b + lnp3 | M1.allumage | m5/t41-plan-b-1114-r @98714b4671 (remplace m3/t41-plan-b @16a6a4fced) | P18 lignes vérifiées sur @a53ce1cbb1 ; A22 client = greffe @c1353b6902 + banc de preuve @98714b4671 (aucune ligne d'appelant : elle élargissait la garde de droits, M4 d'accord) ; P75 D9 déjà fait par M3 @7013baf7d0 ; SM-11-ln non posé (doublon de P40) | rechnungRepository.zuruecksetzen ⑤ (ln:rechnung_rueckweg, 41) à classer ; fusion du gel |
| rech | M1.liaison-m3 | m5/t41-rech-schirm-1114 @77956ae7c8 (témoin seul ; la version prise est celle de a2-ma) | t05 vert sur lz-r ; P55 styles déposé en T41 | rollenlisten ⑥ (P68) à recaler, preuve AUS ; fusion du gel |
| C2a firmenkosten (pour P33) | M4.r-paie-39 | m5/t41-c2a-1114 | firmenkosten.js dans GF-10 @d89e517654 ; GF-06 aligné sur gf:cockpit_periode @003d10135a | — |

Points ouverts, à garder en tête au retour de M3 :
- La cascade du 41 attend ba04 (a2-ma), puis les quatre yeux de paiea39-r.
- P49 v4 : verdict de paiea39-r attendu (a2-droits a accepté).
- Leçon : une ligne numérotée sur le gel n'est pas sûre si une branche en vol réécrit le même fichier (A22, befehle.js). Il faut vérifier l'ANCIENNE ligne sur la branche cible.

## Mise à jour 16:08Z
- DÉCIDÉ M4 (15:42Z) : les 8 couloirs restent chez M5 jusqu'à la fin de leur train. M3 a des lots neufs.
- Ordre du propriétaire : M3 reprend P3 P89, P90, P91, P92, P98 (plan-b) et P3 P93, P94, P76 (lnp3), au 42. Aucun début de code chez M5 (vérifié + confirmé par allumage).
- plan-b + lnp3 (allumage) : zuruecksetzen ⑤ = défaut, corrigé @651d575644 ; fiche FAKTEN en cours.
- rech (liaison-m3) : rollenlisten ⑥ + r33 = un correctif, m5/t41-rollen-r33-1114 @c82b8cc5c0 (28/28).
- lu + lz + ma-b (a2-ma) : ba04 (réappliquer ba04-8 au 41 + 1 geste = 1 avis) EN COURS, bloquant pour la cascade du 41.
- paiea39 (paiea39-r) : P49 v4 OK → feu SQL 42 donné par M4.
- lohnein + app37 (a3-sql) : GF-05 ⑦ D1 faux rouge prouvé @c950878d9b ; 2 fiches FAKTEN urlaubKuerzung en cours.
- ma-a (s-noms37) : P40 part Verwaltung (F-PLAN-01) lancée au 41.
