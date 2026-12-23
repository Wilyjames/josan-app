PRÊT · Planungsassistent et Prüfassistent (V5 §7.4, §7.5) · branche `c4/smart-josan-planen-1223` · base c8df5beecde

**Mes dossiers** : `src/modules/planenSmart/planung/` et `src/modules/planenSmart/pruefung/` (une feuille CSS chacun, tests dans `__tests__`).
**Petites prises chez les autres** : `src/modules/planenSmart/gemeinsam/` (à moi aussi), `PlanungsPanel.jsx`, `PlanungsVergleich.jsx`, `AssistentPanel.jsx`, `PruefassistentPanel.jsx`, `LohnBereich.jsx`, `lib/planung/wochenVorschlag.js` et `wochenLots.js`, une ligne dans `legacy/App.jsx`.
**Clé** : `josan:zwilling_eins_1223`, livrée éteinte (fiche de S7). Éteinte : l'écran d'hier.
**Migrations** : aucune (tranche 20261223380000 à 20261223389999 non utilisée).

Tableau : `inventaire/S6-PLANEN.md`.

| Lot | État | Sha | Tests | Images |
|---|---|---|---|---|
| 1 · Le juge du moteur dans le brouillon, l'Ersatz, les variantes, « Was wäre wenn » et les candidats du jour | PRÊT | 44b82bd9464 | 120 fichiers, 2 202 verts, 0 rouge (tous ceux qui touchent ces écrans ou `lib/planung`) ; écrans dans Chromium 360, 768, 1440, clair et 360 sombre | `compte4/captures/zwilling-1223/s6-*` |
| 2 · §7.4 : cas groupés par donnée manquante, Plan / Ist avec les noms, « Ist-Zeiten anfordern » | PRÊT | 6cd3e6fb080 | unitaires et Chromium 360, 360 sombre, 1440 | `s6-luecken-*` |
| 3 · §7.4 : les phrases | PRÊT | d9a41ada51b | 35 unitaires, 9 dans Chromium | `s6-satz-*` |
| 4 et 5 · §7.5 : gestes, questions, Vorschau, mémoire, simulation | PRÊT | b416eb1c2cf | 12 unitaires, 6 dans Chromium | `s6-pruef-*` |
| 7 · Personne ne disparaît faute de lit ou de véhicule ; lecture en morceaux | PRÊT | 72c1741997e | 719 fichiers, 7 854 verts, 2 rouges déjà là sur la base (voir plus bas) | `s6-woche-*-nachher`, `s6-tag-*-nachher` |
| 6 · §7.4 : charge du mois, variantes gardées ; gardes de la maison | PRÊT | 28d6fdb0746 | 3 unitaires, 1 dans Chromium | `s6-satz-gemerkt-360` |

## Lot 1 : à savoir
- **Pas joué** : la suite entière, l'app servie avec une vraie connexion, la vitesse sur un vrai téléphone (mesurée sur Chromium freiné ×4). Mesuré au banc (200 personnes, 25 Baustellen, machine de test) : lecture de la semaine 110 à 155 ms d'un trait, puis 3,5 ms par personne en tranches de 40 ms. Réglé au lot 7.
- **Changé au lot 7** : un lit, un véhicule, un conducteur ou du matériel qui manquent ne font plus disparaître personne.
- **Limite** : les places se remplissent une à une. Tant qu'une place reste ouverte, un conducteur peut encore arriver ; à la dernière, l'équipe doit en avoir un.
- **Corrigé au lot 3** : si la personne remplacée travaillait encore ailleurs, le juge du lot 1 croyait cette autre place vide et pouvait refuser le remplaçant à tort. Et « Frei geworden » passe maintenant par le juge.

## Lot 7 : la règle corrigée (COORD4) et la vitesse
- **Réellement exclus** : absent, déjà pris, Nachweis exigé absent, repos et 60 Std. que l'app refuse déjà. Schicht finie : pas de proposition.
- **Reste proposé, après les autres, avec ce qu'il faut faire** : « Bett noch buchen (470 km) » et le bouton « Zur Unterkunft » ; « Fahrzeug noch organisieren » ; « Noch jemanden mit Führerschein einplanen » ; « Material noch organisieren » ; « Kommt erst nach dem Ende der Schicht an ».
- **Vitesse**, 200 personnes et 25 Baustellen, Chromium freiné ×4 : la lecture passe par morceaux de 110 à 145 ms au plus (160 à 233 ms d'un trait avant), le remplissage de la semaine par morceaux de 93 ms au plus. Clé éteinte, le remplissage d'hier bloque encore environ 1 s d'un trait : inchangé. Le résultat est identique à la lecture d'un trait (épreuve `welt-stuecke-1223`).

## Lots 2 à 6 : ce que l'usager gagne
- **Écrire une phrase** : « Plane Hanau Montag bis Freitag … », « Fülle … », « Such einen Ersatz für … », « Tausche … und … am … », « Dupliziere … », « Kopiere die Woche … », « Wie weit ist … von …? », « Wer wohnt am nächsten …? », « Warum … und nicht …? », « Was wäre, wenn … ausfällt? », changer l'ordre. Un nom ou un jour ambigu : Josan demande, il ne devine pas.
- **Un échange se fait en deux clics**, chacun par la porte du plan ; entre les deux, l'écran dit « erst halb ».
- **Prüfassistent** : une question sur le mois, un geste par cause (rappeler, demander l'Ist, « Schick das an … », Stundensatz personne après personne), l'annonce dès le 25, ce qui revient par Baustelle et par Kunde avec une proposition. Jamais « Monat schließen ». Aucune réponse ne donne le montant d'une personne ; aucun montant ne part dans un message.

## Reste, dit franchement
- **Leçon écrite dans l'Erfahrung** : la proposition se lit, il n'y a pas de bouton pour l'enregistrer.
- **« Ist unter Plan ohne Grund »** : la liste vient, mais le motif n'est pas lu dans la paie ; l'écran le dit.
- **Belege manquants** : pas lus dans la paie ; Josan renvoie au Kraftstoff, et demande le Beleg des personnes nommées.
- **« Bereite die Nachweise vor »** : la liste des points à régler vient, les Nachweise ne se fabriquent pas d'ici.
- **Coûts d'une variante** : non calculés, il faudrait lire les Löhne.
- **Variantes gardées** : jusqu'à la fermeture de l'app.
- **Échange entre deux maisons pleines** : le lit de celui qui part n'est pas compté libre ; l'écran dit « Bett noch buchen » par prudence.
- **Pas joué** : l'app servie avec une vraie connexion, un vrai envoi d'Anforderung ou de relais, la vitesse sur un vrai téléphone (mesurée sur Chromium freiné ×4).

## Tests sur l'ensemble
- Tous les fichiers qui lisent `App.jsx` ou touchent au Lohn : 1 669 fichiers, 18 503 tests verts, 25 rouges dans 24 fichiers. Des gardes de structure, que mes changements avaient fait tomber : 21 fichiers réparés et rejoués verts.
- **Rouges déjà là sur la base c8df5beecde, pas à moi** : `referenzen20.test.js` (document `REFERENZEN-20.md` périmé d'une ligne, se régénère par son script) et les deux `p057-lohn-kommunikation.test.js` (bandeau « Benachrichtigungen »).
- Tête 72c1741997e : tout Lohn, Abschluss, Planung et Einsatzsteuerung, avec les gardes : 719 fichiers, 7 854 verts, 2 rouges (les deux `p057` ci-dessus). Logique rejouée en `TZ=Europe/Berlin` : 296 verts.
- Build : `vite build` passe à cette tête (adresses factices). La suite entière n'a pas été jouée.

## Pour qui fusionne
- Tête à prendre : `72c1741997e`.
- La garde de `ma-optionen-1219.test.jsx` suit App.jsx commit par commit : mes cinq commits y sont nommés. **À fusionner sans réécrire l'historique** ; un rebase change les sha et la fait rougir.
- `App.jsx` garde ses 22 520 lignes. Mes neuf compléments sont dans `planenSmart/__tests__/_komplemente.js`, lus par `vorParcours`. Un conflit sur une de ces lignes se règle aux deux endroits.
- Migrations : aucune. La tranche réservée reste vide.
