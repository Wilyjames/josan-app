# AUTO-1214 · Netz, Abläufe, Zwilling, Cockpit — ce qui attendait un clic (inventaire, 14.12.2026)

Clé maîtresse `zwilling:autopilot_1214` (AUS = l'app d'aujourd'hui). Sources : le code, SMART-INVENTAR-1213 (§E), concept §7 et §14.

| Endroit | Ce qui attendait | Sous la clé | Migration / fichier |
|---|---|---|---|
| Moteur du Netz, classes plan / person / extra / geld / non protégé | geste au niveau 1 (Vorschlagen), bridé par sa classe | **automatique** au niveau du réglage (3) | 120100 ② |
| Moteur, classes unumkehrbar / kunde | idem | **automatique après Einspruch** (einspruch_stunden, 24 Std.), annulable | 120100 ② |
| Moteur, classe paie | proposition (≤ 1) | **reste humain**, à la Leitung (règle d'hier) | — |
| Moteur, Ablauf non classé (« neu ») | proposition | **reste humain** : classer d'abord (peut cacher de la paie) | — |
| Gestes du moteur déjà « vorgeschlagen » (38 en prod) | un Ja de la Leitung | **repris** : wartet (dû tout de suite, ou après Einspruch) ; paie reste | 120100 ⑤ |
| Vorschläge des Netzes (starten / melden / beenden) | « Ja, machen » | **automatique** par la voie existante (automatisch, stufe3) ; niveau 2 après délai | 120100 ③ ④ |
| Problem « wartet auf Weitergabe » | bouton « An … weitergeben » | **automatique** : geste weitergeben du moteur au niveau du réglage | 120100 ② |
| Problem « überfällig » | « Details ansehen » | **automatique** : erinnern par paliers (Vertretung 2, Leitung 3, GF 5) au niveau du réglage | 120100 ② |
| Problem « hängt – Abschließen abgelehnt » | « Nicht mehr verfolgen » | **automatique après 14 jours sans rien** (cas mort) ; avant : reste à la Leitung ; paie jamais | 120100 ⑤ bis |
| Autonomie du catalogue (§14), lignes art = aktion | niveau 2 (propose) | **niveau 4** (exécute seul dans ses limites) ; Geld compris | 120200 |
| Lignes eig = true (herkunft inhaberin) | niveau posé par la propriétaire | **inchangées** (choix de la propriétaire ; Z1 décide) | 120200 ① |
| Module lohn, ancres de paie | niveau 1 / 2 | **inchangés**, humains | — |
| Cockpit « Wartet auf dich » | tout ce que le Netz propose | ne garde que lohn, non classé, Einspruch en cours ; carte « Das Netz arbeitet selbst » | netzCockpit.js, AutopilotKarte.jsx |
| « Das Netz lernt » (brouillons de réglage) | « übernehmen » après rejeu | **reste humain dans ce lot** : il change le réglage lui-même (Stufe 5 n'existe que pour 3 seuils) — à décider par Z1 | — |
| « Was wäre, wenn? », « Einstellung testen » | clic | simulations à la demande : rien à automatiser | — |
| Mein digitaler Zwilling : Signale par Funktion ; étapes paie/geld absentes | — | **lot suivant** (manques signalés par Z1) | — |
