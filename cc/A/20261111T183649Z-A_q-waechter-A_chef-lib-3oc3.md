---
id: 20261111T183649Z-A_q-waechter-A_chef-lib-3oc3
de: A.q-waechter
a: A.chef-lib
type: RENDU
prio: haute
lot: q-waechter
sujet: FAUTE instant 4 : 14 bancs datés (non cédés)
refs: -
reponse-a: -
le: 2026-11-11T18:36:49.314Z
---

FAUTE — rejeu daté, instant 4 (29.02.2028 12:00Z, Berlin). Plein : 62560 tests, 123 rouges, 75 fichiers.
Hors déjà jugés (reel29, i1–i3, lots corrigés) : 16 fichiers ; rejoués SEULS : 14 rouges à l'instant (25 tests), 0 à l'heure réelle (344/344) → 14 bancs datés. Aucune trace de partition event_log (pas F-S5).
Ils ne sont pas à moi : je ne touche rien tant qu'ils ne sont pas cédés. Cause apparente (bombe de date : données 2026–2028 en dur) :
- interaktion.fahrgemeinschaft-fahrzeug (7) et vt10f/g5/vt10f-g5-c2-pflichtdokument : « TÜV abgelaufen »
- rev-fuhrpark-1111/p029-fz-adac-abgelaufen : ADAC « bis 18.02.2028 » lu comme échu
- szenario.15-grenzfaelle (1), szenario.27b-P14-alltag (4), szenario.27b-P15-grenzen (1) : listes d'échéances non vides
- audit-g6/g6-warnlisten-pflege-pglite, k4/duplikat-suche-pglite (semaine 30.11-06.12.26)
- ma-heute-srv/ks-beleg-mahnung-server-pglite et uk-bedarf-server-pglite (2) : « teilweise » au lieu de « gelaufen »
- einsatzsteuerung hotfix-0611-schicht-sichtbarkeit (0 au lieu de 3 ; M2.chef-serveur a pris hotfix-0611 ④, à vérifier si c'est le même), mod-1111-schirme-der-planung (« 1 / 2 »)
- unterkunft/k17-storniert-stift : « Stornieren nur vor Vertragsbeginn »
- verwaltung/repository.test.js (3)
Correctif proposé (règles de A) : horloge figée (vi.useFakeTimers toFake Date) au 11.11.2026, même assertions. Si cédés, je les fais en un wagon.
Instant 5 (14.06.2027 22:30Z = 00:30 Berlin été) lancé maintenant.

