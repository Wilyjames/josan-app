# n°449 · tri des groupes C et B (50 oubliées 96 h, M8 hxs7) — M6, 02:58Z
Méthode : agent M6, lecture seule. Pour chaque branche : ses commits et fichiers src, son histoire dans le bus (DECISIONS, SUIVI, FILE, plans, inbox), puis son équivalent en prod v8h 563ba21285 (git grep, docs/schalter).
Cause commune des points 1 et 2 : l'essai cand5 (nuit du 19 au 20.11) a été refait le 20.11 à 14:32Z SANS ses lots, sans décision écrite (SUIVI.md:3278). C'est le même trou qu'entzogen-karte (SUIVI.md:4639).

## OUBLIS PROBABLES, à recaler
1. homonym-lesen-2 + homonym-server-2 (24aa0e2c25 + 108ed0915a, migration 20261119200000). Lecture par maId des semaines conf/conf2, pour lohn, doku, notifications et zeitbefund ; clé ma:homonym_kein_namensrueckfall.
   - OUI paie M3 (wbms). L'ordre du propriétaire du 20.11 06:47:57Z dit d'allumer après cand5 (DECISIONS:1485).
   - En prod : la clé et la porte d'écriture existent, mais wochenEintrag.js et la migration 200000 MANQUENT.
   - Latent, puisque la clé est AUS (DECISIONS-36-M3:24). Mais on ne pourra jamais l'allumer sans ce lot. Lien avec HOMONYME : 1 groupe réel en prod.
2. hf-p17-festsatz (4aa3ff5e16). Exception « inerte » de M3 (rm3a) : à recaler AVANT tout allumage de lohn_nachweis_festsatz_zeile.
3. oublis-41-42-2 : six points. Trois agissent SANS clé et manquent en prod :
   - le contraste du bouton or ma-gold (ma-app.js:738 garde opacity:.75) ;
   - P75 MaPlan.upLn par lnPapier ;
   - l'ancre K7 krank-df.
   Les trois autres attendent une clé : P101 klartext (chat:teamchat_id_drossel), G4 fgZahlReiter (ui:bereich_pastille_ziel), cloche P36 (urlaub_kuerzung est à NON).
4. ob01-appjsx-2, partie u-app3-c (PAIE) :
   - la garde « abgerechnet » en mois clos (lohn:toggleab_garde_1119) ;
   - l'id de la bonne fiche (App.jsx:16451 a encore maByName(sd,name)?.id||name) ;
   - les lignes Material par article (ui:material_woche_verbrauch_1119).
   La partie T05 est REMPLACÉE par zeit:ist_bestreiten_1121.
5. hf-lenteur-2-7-b : les lots de vitesse 2 à 7. Clés perf:sichtbar_ruhe, ma_katalog_marke_sofort, smart_ruhe_lesen_1119, koepfe_ganz_geraet, stamm_ma_zeilen ; CONFORME retiré (rf9b). C'est un gain de vitesse, pas un défaut.
6. Les bancs de garde absents : t44-p90-umbenennen (it.fails d'un défaut serveur, entrée au train 44 décidée) et t45-projektierung-rechte (droits PGlite, 7/7).

## REMPLACÉES ou ABANDONNÉES : exception à écrire (M3)
- istH-monatview -1 à -4 → statistik:monat_ist_1121 (en prod, allumée ce soir).
- lohn-ist-schritte-recht → ABANDON ÉCRIT (DECISIONS:1466), refait sous lohn:ist_durchfuehrung_schreiben_1118.
- rollen-inventar-proj → b24e5f8226.
- eslint-central-1119 → laissée HORS sur ordre M6 du 19.11 18:03Z (p3uq). Repris par n°163.
- hf-r9-reserven-1119 → 7bab6ec820 (ancêtre de la prod).
- B : rouge-derniere-tranche et rouge-postfach-kw (e8f2f65460, 3ba300fdff, 55be741195) ; rouge-t36-maplan (delta nommé _noms1-maplan.js) ; stamm-oeffnen-seuil (a96cae9952).
- B : r9-paie-cles-1119 et projektierung-r9-docs : des outils et des docs de R9, pas de garde de prod.
