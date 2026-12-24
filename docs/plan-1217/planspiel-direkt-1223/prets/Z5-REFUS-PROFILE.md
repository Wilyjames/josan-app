# Z5-SERVER · demandes refusées, profil par profil

**`c4/h98-refus-1224` @ 6d988c809bf**, base c4/h98-essai-1224 @ b57a84fab94. Rien posé, aucun droit changé, aucune clé neuve (sous `fix:refus_vorab_1218`, allumée).

## Vu dans l'app montée (base inventée, clés de production, tête 9ed1a0987f6)
Chaque entrée du menu, 14 profils du bureau et un Mitarbeiter ; puis le Planspiel pour 15 profils.

| Demande refusée | Qui | Maintenant |
|---|---|---|
| team_unterweisung_offen_buero | Teamleiter, Verwaltung, Lohn, Quality Manager | ne part plus sans schreiben.plan |
| netz_automatik_heute (et zwilling_automatik_alle_heute) | Quality Manager, Zahlen-Cockpit | ne part plus sans la Leitung |

Après : Planspiel 0 refus pour 15 profils ; Mitarbeiter 0. Le tour complet du menu n'a pas été rejoué après la correction.

## La liste comptée en production
| Demande | Dans le code | Reste possible |
|---|---|---|
| arbeitsunfaelle_eigene (20) | gardée depuis 15930535216 (23.12., 09:21) | un compte Mitarbeiter sans fiche liée : l'app ne peut pas le savoir, une demande par ouverture |
| verbandbuch_lesen (11) | gardée, même sha ; l'avance du Planspiel aussi | droits pas lus après 10 s : le serveur juge |
| zwilling_messung_lesen (4) | gardée (zwilling:freigabe_vorab_1216) ; le serveur l'ouvre depuis 149100 pour les lecteurs du Planspiel, sauf « lohn » | profil porté sans en être le Träger, liste pas encore lue : une fois par session |
| josan_rueckmeldung_lesen (1) | gardée depuis 0c981298f4a (23.12., 17:41) | rien de connu |

Le compteur additionne le 22 et le 23 : il contient les heures d'avant ces gardes. **À COORD2** : le même compte pour le 24.12. seulement. S'il reste plus de quelques cas, c'est un autre chemin et je le cherche.

## Réseau : l'ordre est-il refait ?
Oui, une seule fois. Banc `src/lib/vernetzung/__tests__/netz-weg-1224.test.js` : demande jamais arrivée → redemandée au passage suivant ; ordre créé, réponse perdue → pas redemandé (une clé = un ordre, tenu en base). zwilling_verteilung_stempel : lecture sautée, le changement est vu 30 s après. smart_konto_lesen : lecture relue au passage suivant, la copie de l'appareil reste (lu dans le code, pas joué).
Pourquoi 101 : quand le réseau tombe au milieu d'un passage, chaque ordre restant essaie encore, un par un. Proposition pour COORD2 (lauf.js est à lui) : arrêter le passage après trois échecs réseau de suite, le suivant reprend.

## Preuves
Chat, Zwilling, Tagesbericht : 5 260 verts UTC et Berlin sur 9ed1a0987f6 ; sur la base neuve 1 391 verts UTC et Berlin. Rouges de la base, pas de ce lot : app-kopplung, erfassungs-stand, modul-verhalten-f5b-app ; trois essais « browser » n'ont pas leur navigateur ici. band-handeln était rouge sur 9ed1a0987f6 (compte de migrations), vert sur b57a84fab94.

# Krank heute, les deux points de MA-RECETTE
**`c4/h98-krank-rest-1224` @ a520d0be899**, même base. Jour d'absence : plus de « Ich komme? » ni d'Einweisung dans « Für dich », plus la Schicht dans « Weitere Schichten ». 442 verts UTC et Berlin. Pas rejoué dans l'app montée.
