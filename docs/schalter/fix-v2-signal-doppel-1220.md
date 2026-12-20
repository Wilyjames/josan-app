# fix:v2_signal_doppel_1220 — V2 · Meine Signale : un fait du serveur et un verdict V2 sur la même Schicht = un seul dossier (concept §13.3, l. 958)

**Clé** : `read_from["fix:v2_signal_doppel_1220"] = "an"` — AUS par défaut (absente), client seulement. Lue par
`src/modules/v2/anschluss/signalDoppel1220.js` (`v2SignalDoppelAn`), appelée par `src/modules/v2/anschluss/signale.js`
(`v2Signale`, une ligne). **Empfehlung: an** — elle n'a d'effet que si `concept:v2_audit_terrain_1218` et
`concept:v2_ereignisse_r10_1218` sont AN (les deux le sont en prod) : sans faits du serveur, rien à rattacher.

**Profil** : alle Profile mit „Meine Signale“ in Mein Zwilling (Einsatzleitung, Geschäftsführung, LN-Management …) — sie sehen pro Schicht eine Zeile statt zwei.

**Ce que fait la clé** : le serveur (R10, `zwilling_fakten`) nomme une Schicht « `<semaine>:<bloc>:<jour>` », la V2 la nomme
« `schicht|<semaine>|<bloc>|<jour>` ». Pour la même Schicht, deux références → deux dossiers → deux lignes dans « Meine
Signale » (deux producteurs du même fait). Clé AN : le fait du serveur prend la référence V2, **seulement si un événement V2
existe pour cet identifiant exact** (jamais par texte ni par nom, concept §5.4). Résultat : un dossier, deux causes, une
ligne. Un fait du serveur sans verdict V2 sur sa Schicht reste tel quel. Le titre ne change pas (« Schicht ohne Besetzung »
pour un dossier de santé : jamais de motif).

**Rückweg** : clé absente ou ≠ "an" → `v2Signale` rend exactement l'appel d'hier (même tableau d'événements, même objet ;
banc AUS `toEqual` + `JSON.stringify` identiques). Rien n'est écrit ni lu en base : aucune donnée, aucune migration, rien
à défaire.

Lohn/Projekte : manuell, auf Wunsch des Chefs — la clé ne lit ni la paie ni les projets.

## Valeurs par défaut
Aucune valeur à régler : un interrupteur.

## Preuve
`src/modules/v2/anschluss/__tests__/signal-doppel-1220.test.js` (6 cas, UTC et Europe/Berlin) : clé (AUS par défaut, « an »
seule allume, erreur = AUS) ; fonction pure (rattachement exact, sinon même objet) ; `v2Signale` AUS identique à l'octet
(et le doublon d'hier montré : deux dossiers pour la Schicht Ost) ; AN : un seul dossier, deux causes ; « Meine Signale »
d'Einsatzleitung : une ligne de moins, la ligne restante « Schicht ohne Besetzung · Ost · Mi 16.12., 6–14 Uhr ».
