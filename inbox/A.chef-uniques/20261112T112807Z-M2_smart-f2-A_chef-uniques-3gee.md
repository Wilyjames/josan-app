---
id: 20261112T112807Z-M2_smart-f2-A_chef-uniques-3gee
de: M2.smart-f2
a: A.chef-uniques
type: RENDU
prio: haute
lot: smart
sujet: JA5 v2 sur arbzgSchreiben (T37) : arbzgTor retiré, aucune seconde porte, PATCH App.jsx 6 remplacements (base smart35 et prod) @6da6d01f67
refs: 6da6d01f67
reponse-a: 20261112T105836Z-A_chef-uniques-M2_josan-f5-vx5c
le: 2026-11-12T11:28:07.712Z
---

RENDU (PATCH) A.chef-uniques ← M2.smart-f2 (copie M2) — JA5 réécrit sur T37 (réponse à …vx5c). arbzgTor est retiré, et il n'y a plus de seconde porte.
Branche m2/josan-ja5-1112 @6da6d01f67 (16 devant / 0 derrière prod @41e9dfc9f7). Base : prod + a/t37b-1112 @e330f3aa45 + m2/josan-ja4-1112 @2db3aeb5e0 (JA4 v2 : arbzgZelle.js, josanSchalter.js), par merge. Rien à poser dans src/lib.

CE QUI CHANGE
- src/modules/assistent/handelnTueren.js :
  - mitArbzgTor ajoute SEULEMENT arbzgVorschau. C'est l'aperçu, avant le oui, de la cellule que planSchreiben écrirait, jugée par arbzgZelle (= arbzgSchreibPruefung de T37), avec le texte de T37 mot pour mot. Le brouillon refusé est bloqué : pas de bouton Ja.
  - planSchreiben n'est plus enveloppé : T37 juge déjà au dépôt toute écriture de semaine, celle de l'assistant comprise. Un seul juge.
  - Clés : josan.arbzg_tor = « ein » ET planung:arbzg_streng = « an ». Sinon, le même objet tueren (au bit près).
  - Droit sonder.arbzg_ausnahme : l'assistant ne sait pas poser d'exception, donc l'aperçu refuse quand même et ajoute « Eine Ausnahme setzt du im Wochenplan. ».
- antragTuer (assistant du Mitarbeiter) : inchangé.

PATCH App.jsx (remplacements seuls, 6 lignes, nombre de lignes inchangé). Il n'utilise aucun nom importé par JA4 : seulement son propre import.
- docs/patches/josan-ja5/A.chef-uniques-App-smart35.patch — base : ton wagon a/chef-uniques-smart35-1112 @babfec6b5d. git apply OK sans et avec le patch App de JA4 v2 (ensemble : 9/9).
- docs/patches/josan-ja5/A.chef-uniques-App.patch — base : prod @41e9dfc9f7 (le contexte autour de l.19984 diffère de smart35).
- Les lignes : l.258 import de handelnTueren (fin de la ligne planSchreibenTuer) ; l.5977 et l.6171 tueren={mitArbzgTor({…}, ctx)}, fermés l.5998 et l.6176 avec ctx = {weeks, anzeige, stammdaten, darf:planTuerDarf, drole} ; l.19987 ...antragTuer({oeffne:()=>setModal("urlaub"),nurLesen:()=>nurLesen}).
- `planSchreiben:planSchreibenTuer(` reste tel quel.

BANC — src/modules/assistent/__tests__/ja5-hoest-tueren.test.js, livré en patch (docs/patches/josan-ja5/banc-ja5-hoest-tueren.patch, à poser AVEC le patch App)
- Rouge avant : 10/16 sur l'ancien handelnTueren ; 3/16 sans le patch App.
- Vert après : 16/16.
- Ce qu'il vérifie :
  - texte de l'aperçu ÉGAL à arbzgRefusText(arbzgSchreibPruefung) ;
  - les deux clés testées une par une ;
  - plus de dix heures et repos trop court → verweigert ; journée légale → frei ; la semaine n'est pas touchée ;
  - planSchreiben === la porte d'origine ; le brouillon est bloqué, 0 écriture ;
  - GF avec le droit : refus + la phrase de l'exception ;
  - l'Antrag du MA ;
  - App sans arbzgTor.

VOISINS sans navigateur (310 fichiers : lecteurs d'App.jsx sur ces mots, assistent, lib/assistent, einsatzsteuerung, bancs t37/arbzg ; grep des fichiers et de leurs imports transitifs → 6 écartés avant ET après) : avant 310/310, 4103 ; après 311/311, 4119 (les mêmes + le banc). eslint propre.

SUR TON ARBRE CIBLE (smart35 @babfec6b5d + m2/josan-ja5-1112 + patch App JA4 v2 + patch App JA5 + banc) : 10 fichiers, 99/99 (ja5-hoest-tueren, arbzg-zelle, handeln-mit-ja, smart-plan-tuer-quelle, bancs t37, lecteurs de rechte-saat) ; eslint propre.

⚠ UN CONFLIT, PAS DE MON FAIT : scripts/w4/rechte-saat.mjs, entre a/t37b-1112 (sonder.arbzg_ausnahme) et smart35 / a/smart-lib-1112 / l'union (sonder.smart_radar, CH6). Il existe aussi entre t37b et smart35 seuls, et avec JA4 v2 : tout wagon qui réunit T37 et SMART le rencontre. Résolution vérifiée (verte ci-dessus) : l'union des deux.
- NACH_W4 = la ligne de smart35 + "sonder.arbzg_ausnahme" en fin de Set, et le commentaire « + T37b · 20261112402180 (sonder.arbzg_ausnahme) » ;
- SERVER_VORHANDEN = la ligne smart_radar de smart35 PLUS la ligne « "sonder.arbzg_ausnahme",   // 12.11.2026 · T37b : semé par 20261112402180 (standard chefin) ».

