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
