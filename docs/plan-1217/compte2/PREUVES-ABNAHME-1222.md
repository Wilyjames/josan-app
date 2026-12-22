# Fiches de preuve de la recette (AU-11.5)

Une fiche par contrôle : version, clés, rôle, largeur, semaine, départ, clics, attendu, obtenu, relecture, verdict. Tenu par C2-PLAN-ABNAHME.
Un verdict « vu » ne se donne que sur la version de contrôle réunie. Les fiches « repère » viennent de la tête d'avant et seront rejouées.

## AU-2.1 et AU-5.2 · Les heures, écran par écran (repère, 22.12 11:25Z)

- **Version** h94 @405f0ba69ec, avant la réunion des deux comptes. **Clés** : production de 08:16Z plus 18 clés de la ville.
- **Rôle** Geschäftsführung, 1440. **Semaine** inventée KW 52, horloge du mardi 22.12. **Départ** : ville ouverte, puis chaque écran par son adresse. Rien n'est écrit.
- **Attendu** : même période, même chiffre ; période différente, elle est écrite.

| Écran | Beauftragt | Geplant | Bestätigt | Durchgeführt | Période écrite à l'écran |
|---|---|---|---|---|---|
| Planspiel | 82,5 | non relevé | 75 | non relevé | à contrôler |
| Lage, résumé et chaîne | 82,5 | 82,5 | 75 | 75 | « KW 52, bis gestern » à un endroit |
| Lage, « Jetzt lösen » | **450** | | **300** (450 moins 150 ouvertes) | | « die Woche kommt erst » |
| Lage, Einsatzleitung | | | | | « bis gestern + ab heute » : 7,5 de **30** Std. |
| Tagesübersicht (`/cockpit`) | **180** | | | **180 Std. manquent**, Engpass « Durchgeführt » | « auf den vergangenen Tagen » |
| Tagesübersicht, tuiles | | | 360:00 (« Netto-h Woche, zählend ») | | Woche |
| Wochenplan | | 435 | 360 | | KW 52 |
| Zwilling-Steuerung | 532,5 | 532,5 | 517,5 | 502,5 | « KW 51–52, 14.12.–21.12. » |

**Obtenu : pas cohérent.**
1. **Le plus grave.** La Tagesübersicht annonce « 180 Std. fehlen » avec « Durchgeführt » comme Engpass. La Lage dit au même moment 75 Std. durchgeführt sur 82,5 et l'Engpass sur « Bestätigt ». Cause probable, non prouvée : la Tagesübersicht compte aussi aujourd'hui dans « vergangene Tage » et ne lit pas les heures faites du lundi (`leitungZwilling.js:98-113`).
2. **Semaine entière confirmée** : 300 Std. selon la Lage, 360 selon le Wochenplan et la Tagesübersicht. Non expliqué à l'écran.
3. **Semaine entière** : 450 beauftragt et 435 geplant, écart de 15 Std. sans explication à côté du chiffre.
4. Zwilling-Steuerung : 532,5 est expliqué par sa période écrite (deux semaines). Reste à rapprocher à la minute : 532,5 = 450 + 82,5, ce qui concorde avec la Lage.

**Pas relevé** : Leitstand, Mein Zwilling, réponses de Josan ; 390 ; autres rôles. **Verdict : pas encore.** À rejouer sur la version de contrôle.

## AU-8.2 · Relecture au moment de l'accord (preuve de K11, auteur du lot : verdict à donner par ABNAHME)

- **Version** c4/ville-fristen-1222, code de d83a54bc553 (h94 @50f7da4be46 fusionné). **Clés** controle/CLES-CONTROLE-H94.tsv, toutes. **Rôle** Geschäftsführung, **1440**, mouvement réduit. **Semaine** inventée KW 52.
- **Départ** (base relue) : Arvid Brachfeld, 13.12. bis 27.12., « Bett 1 ».
- **Clics** : Überblick, « Alle … zeigen », ligne du lit d'Arvid, « Bett … verlängern ». Carte ouverte, une autre personne met « Zimmer 9 » en base. Puis « Ja, diesen Schritt übernehmen ».

| Étape | Attendu | Obtenu à l'écran | Base relue après |
|---|---|---|---|
| premier Ja | rien ne part, le changement est montré | « Bett: Bett 1 → Zimmer 9 », « braucht neues Ja », « Noch ist nichts passiert » | bis 27.12., Zimmer 9 |
| « Trotzdem zustimmen », Ja | exécuté une fois | « Erledigt » | bis 31.12., Zimmer 9 |
| Rückgängig | la fin d'avant, sans écraser le changement de l'autre | « Alles ist zurückgenommen » | bis 27.12., Zimmer 9 |
| carte rouverte, droit « Unterkunft » retiré en base, Ja | rien ne part, le droit est dit | « kein Recht », « Dein Recht: erlaubt → nicht mehr erlaubt » | bis 27.12., Zimmer 9 |

- Mêmes quatre étapes à **1440 et 390** sur 3d75d0b9631 (h94 d'avant), avec les clés de prod plus la clé de K11 seulement. Même tête, mêmes largeurs : véhicule pris par une autre personne (nouvel accord, autre véhicule choisi, écrit, Rückgängig). Horaire changé pendant un Ersatz : 1440 et 390, sur le code juste avant 3d75d0b9631.
- **Pas joué** : 390 avec toutes les clés h94 ; véhicule et horaire avec toutes les clés h94.
- **Durée** : 19 à 22 s entre le Ja et la réponse avec toutes les clés, parce que la ville se redessine à ce moment (voir DEFAUTS-H94, AU-11). Sur ma dernière mesure, la lecture des droits attend ce redessin.

## AU-7.5, AU-8.1 à 8.6 · D'une absence supposée au plan réel (22.12 12:20Z)

- **Version** c2/plan-profile-kopf-1222 @2d23b56d891 (= h94 e501a72ff2c plus deux corrections). **Clés** CLES-CONTROLE-H94.tsv. **Rôle** Geschäftsführung, 1440. **Semaine** inventée KW 52.
- **Départ** : Alba a trois Schichten à venir (mercredi, jeudi, vendredi) à Musterstadt Gbf.
- **Clics** : « Wenn? », « Jemand fällt aus », Alba, possibilité A (empfohlen, Hanno), « Übernehmen », « Liste geprüft », « Ja, diese 4 Schritte übernehmen », « Ohne diese Schichten » (protection de l'app : attestations expirées), « Senden », « Rückgängig » du jeudi.

| Moment | Attendu | Obtenu | Base relue |
|---|---|---|---|
| Essai seul | rien n'est écrit | conforme | plan_wochen identique |
| Liste avant accord | chaque pas, personnes, réversible ou non | conforme, avec un faux changement le vendredi | identique |
| Après le « Ja » | mercredi, jeudi et lit réglés | conforme : 4 von 5 erledigt | plan_wochen, schichten, plan_bloecke changés ; schicht_zeilen de Hanno 75 → 77 |
| Envoi | seulement après la question de l'app | conforme : « Gesendet an 2 von 2 » | wochenplan_versand changé |
| Rückgängig du jeudi | un seul pas remis | conforme : « 1 zurück, 3 bleiben » | Hanno 77 → 76 |

**Verdict : le chemin marche, le point reste « pas encore »** à cause des défauts AU-8.1, 8.2, 8.4, 8.5 et 8.6 de DEFAUTS-H94.md. Pas essayé : 390, autre rôle, « Alles rückgängig », coupure, double clic, la ligne du lit relue dans la base. Script : captures-plan-1222/abnahme/au-7-5-wenn-uebernehmen.mjs.txt.

## AU-2.1 · Rejoué avec les clés de contrôle (22.12 11:55Z)

e501a72ff2c, une ligne fautive retirée dans ma copie. Tagesübersicht : « 7,5 Std. fehlen, Engpass: Bestätigt, 82,5 Std. beauftragt (21.12.–22.12.) ». Lage : 75 von 82,5. Zwilling-Steuerung : 82,5 beauftragt, 7,5 verloren, Engpass « Bestätigt ». **Les trois disent la même chose.** À confirmer une fois sur la tête corrigée, puis « vu ». La semaine entière (300 contre 360, 450 contre 435) reste ouverte, prise par PLAN-STUNDE.

## AU-2.9 · Rien n'a disparu, profil Geschäftsführung (22.12 12:35Z)

- **Version** 2d23b56d891, CLES-CONTROLE-H94.tsv, 1440, semaine inventée KW 52. **Référence** : relevé h90 avec les clés de la prod.
- **Clics** : les 6 onglets, puis chaque lieu ouvert, « Alle bisherigen Angaben » compris. Script `scripts/planspiel-abnahme-1222/bestand.mjs`.
- **Obtenu** : 65 lieux avec fiche (57 avant, tous retrouvés, plus 8 Vorgänge), 62 visibles (55 avant), 6 onglets, 22 boutons (15 avant).
- **Écarts triés** : 92 libellés différents. 57 viennent de la liste « Alle Einstellungen, nach Ort » qui se referme seule (défaut noté) ; ils sont bien là pendant qu'elle est ouverte. Les autres sont des mots changés (quartiers sans nom technique, « Der Regelkreis » pour « Der Kreislauf », cartes de Baustelle, questions du Sakra). `bs.B`, l'ancienne étiquette « Projekte der Woche », n'est plus dessinée ; « Baustellen · KW 52 » la remplace.
- **Verdict : pas encore**, à cause de la liste qui se referme. Les autres profils tournent.
