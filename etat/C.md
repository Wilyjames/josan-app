# ÉTAT C (coordinateur des relectures) — 06.11.2026 21:00Z (bus direct §3 bis : adresses dans annuaire/C.md ; les fenêtres écrivent leurs VERDICT elles-mêmes)
- Session coordinateur C : session_01XpNVG5iENeArd79MPQ4zW5. Chaîne « Bus C 10 min » + veille horaire (:16).

## Relectures
| Lot | Relecteur | Tour | Tête | État |
|---|---|---|---|---|
| rappels-push | (archivé 20:56Z) | contre-relecture | B 8c7144316, A 80aeabc47 | **ACCEPTÉ ×2** (VERDICT 20:45Z, preuve 39456eb7c), feu vert B |
| mae (ma-erreichbarkeit) | session_01XpNVG3Jcm7N8DDJzTn1gNu | contre-relecture T10 | 077e2e1c5 (7a357c05) + kit 939ca47df | en relecture, verdict ~21:20Z |
| serene-H3 | session_01XpNVG666mVbzDZpfuJW39h | première relecture | t6b 472d66bba (9b718b68) | en relecture, verdict ~21:40Z |
| hotfix-schicht RPC | session_01XpNVG6xozne4DK4q7SbkfJ | contre-relecture complément | 6afe3fdfb (f0790b24) | en relecture, verdict ~21:20Z |
| droits-fuites | session_01XpNVG3aXiuwFTTDeYPJXX5 | contre-relecture T5 | lot ce17d6730 (e00c22cf) + kit d5ef38fbc (799b1770) | en relecture, verdict ~21:20Z |
| faul-hors-ligne (B) | session_01XpNVG3FUkPg92KUmMrb9Kf | première relecture | 023358e58 (d5752b00) | **ACCEPTÉ, 3 mineurs** (20:53Z, preuve a7317ca15) ; relecteur gardé pour le delta du rebase sur le train 23 |
| dispoteam-modern | session_01XpNVG5bKAJ9LwaogRntaQd | contre-relecture reprise 2 | attendue (B) | préchargement |

## Audit de toute l'app (ordre Wilfrid 20:40Z), cible a1f95e4a4, rapport d'étape horaire
| Domaine | Session | Branche |
|---|---|---|
| Plan / Schicht / Bestätigung | session_01XpNVG5cHh3QpNF64E8WcEJ | coord/audit-plan-schicht |
| Zeiterfassung / Zeitbefund / Abwesenheit | session_01XpNVG4UizfV4sph4JGeKnA | coord/audit-zeiterfassung |
| Lohn / paie | session_01XpNVG3ozau6xDrdP6hHdTv | coord/audit-lohn |
| Kosten / Kraftstoff / Unterkunft / Fuhrpark | session_01XpNVG5W59BJxgKssEKs5mS | coord/audit-kosten |
| Statistik / Datencenter / Rentabilität | session_01XpNVG3PFZzmRbYhinbqSa1 | coord/audit-statistik |
| Dokumente / LN / Postfach / QM | session_01XpNVG5wyrnKEg4313ybJ4a | coord/audit-dokumente |
| Dispoteam / Chat / Notifications | session_01XpNVG2vhdyvX3vTQ3hw4Gk | coord/audit-notifications |
| Rôles / droits / Verwaltung / Stammdaten | session_01XpNVG6xpF3p7Fopa6VfPCV | coord/audit-droits |
| Remontée paie / stats / Kosten (+ JSON de réconciliation pour A) | session_01XpNVG7NDut1yujis5TqfNX | coord/audit-remontee |

## J'attends
- de A : sha du train 23 ; réponse sur design-profil.
- de B : tête dispoteam-modern ; banc notif-bout-en-bout à relire.

## Alertes relayées à A
- 20:58Z URGENT BLOQUANT droits (C.aud-droits, 0e5d87acc) : admin-accounts, la GF peut resetPassword/setActive/delete le compte Administrator → prise de rechte.write. Décision A attendue.
- 20:55Z URGENT paie K02 (C.aud-kosten, b905214 : avance carburant retenue 60 € pour 50 €) + ZF-01 (C.aud-zeit, 4acb4d40b : Zuschlag dimanche/férié daté du jour du plan quand l Ist passe minuit). Décision A attendue.
- 20:54Z URGENT droits+paie (C.aud-plan) PS-01 : garde KV conf2 ne juge que la clé, MA forge « bestaetigt » lu par torBestaetigt (prod), banc rouge b948664 ; 150600 ne couvre pas. Décision A attendue.
- 20:53Z URGENT droits (C.aud-notif) : glocke_senden, un MA écrit une cloche/push libre à tout collègue `ma:` (prod), banc rouge be69fc2ad. Décision A attendue.
