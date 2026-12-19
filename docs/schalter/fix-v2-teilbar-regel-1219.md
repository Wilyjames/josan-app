# `fix:v2_teilbar_regel_1219` — V2 · Teilbarkeit „zu prüfen“ statt stillschweigend „unteilbar“ (concept §19.1 l. 1483 ; étude-2 E2-514 ; LISTE-RESTE §1 point 5 ; compte 3, lot K-TEILBAR-REGEL)

**Clé** : `read_from["fix:v2_teilbar_regel_1219"] = "an"` — AUS par défaut (absente). Livrée AUS (clé neuve, 19.12.2026, branche `c3/teilbar-regel-1219`). Aucune migration. Pas de ligne dans `pilot/plan.js` (fix, aucun écran neuf).
**Profil** : alle Profile, die heute die V2-Verdikte der echten Woche sehen (Lage, Wochenplan, Dossier, Szenarien) — keine neue Sicht, kein neues Recht. Der Text ändert sich nur bei einem teilweise besetzten Team.
**Rückweg** : clé absente, illisible ou ≠ "an" → `szenario/gesamt.js` et `personal/motor.js` rendent la sortie d'avant, à l'octet (banc ②).

## Pourquoi
Concept §19.1 : « Quels services sont indivisibles ? Définition par type de prestation et version du besoin. Toute règle inconnue reste à vérifier. » Le code disait « indivisible sauf `teilbar: true` explicite » (`zeit/glossar.js` ARBITRAGE.unteilbar) : une règle INCONNUE devenait « indivisible » sans le dire, et le motif affirmait « Ohne diese Funktion kann das ganze Team nicht arbeiten » comme un fait.

## AUS (défaut)
L'app d'hier.

## AN
- `personal/teilbarRegel.js teilbarkeit(Bedarf)` : `teilbar` explicite → tel quel ; équipes nommées dans les postes → structure donnée ; sinon la règle de la Leistungsart (et de la version du besoin) dans `TEILBAR_REGELN` ; sinon **« zu prüfen »**.
- La table `TEILBAR_REGELN` est **VIDE** : son contenu est une décision (DECISIONS D5 ; la source de la Leistungsart : D13). Aucune règle n'est inventée. Le plan réel ne porte aucune Leistungsart (`personal/lesen/wocheLesen.js`) : sur le réel, chaque Schicht est « zu prüfen ».
- Le CALCUL reste prudent et inchangé : une règle inconnue est calculée indivisible (mêmes états, mêmes heures, mêmes compteurs).
- Le TEXTE ne change que là où la règle change le résultat : une équipe **partiellement** couverte. Le motif devient : « Team nicht vollständig: 1 × 150 fehlt. Teilbarkeit zu prüfen (keine Regel für diese Leistung): als unteilbar gerechnet kann das ganze Team nicht arbeiten (16 Std. betroffen); falls teilbar, sind 8 Std. von 16 Std. besetzbar. » Équipe complète, équipe sans aucun poste couvert, règle connue (explicite, équipes nommées) : aucun mot de plus.

## Standardwerte (valeurs par défaut)
Table vide. Règle inconnue = calculée indivisible, dite « zu prüfen » seulement là où elle change le résultat.

## Ce que la clé ne fait PAS
Aucune règle de Teilbarkeit n'est décidée ici. Aucun état de verdict, aucune heure, aucun compteur ne change. Rien n'est écrit. Aucun droit ajouté. Aucun fichier épinglé touché. Aucune paie, aucun projet.

## Preuve
`src/__tests__/c3-teilbar-regel-1219/teilbar-regel-1219.test.jsx` — UTC et Europe/Berlin sous le surveillant de paie STRICT (règles 13:08Z, 13:18Z, journal 13:22Z), sans attrape (13:13Z).

## Empfehlung: an
Le motif cesse d'affirmer comme un fait une règle que personne n'a décidée ; il ne change qu'aux Schichten où la réponse compte.
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Ne lit ni paie ni montant ; ni projet.
**Rückweg** : `update public.app_config set value = value - 'fix:v2_teilbar_regel_1219' where key = 'read_from';`
