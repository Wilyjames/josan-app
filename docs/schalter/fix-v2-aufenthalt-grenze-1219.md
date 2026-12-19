# `fix:v2_aufenthalt_grenze_1219` — H2 / R07 : la limite d'un séjour plus long que la semaine lue, dite à l'écran (I166e, compte 2, 19.12.2026)

**Clé** : `read_from["fix:v2_aufenthalt_grenze_1219"] = "an"` — AUS par défaut. Lue par `src/modules/v2/ressourcen/aufenthalt1219/schalter.js` (`aufenthaltGrenzeAn`).
Seul « an » allume ; carte absente, illisible ou toute autre valeur = AUS : `lauf` et l'écran rendent exactement ce qu'ils rendaient hier (empreinte du banc).
**Empfehlung: an** — lecture seule : aucune Belegung écrite, aucun prix lu ni calculé, aucun envoi.

**Profil** : Einsatzleitung, Unterkunft, Teamleitung (Wochenplan V2, Verdikt Unterkunft, Zeile „Geprüft: …“). Angezeigt wird nur
„Aufenthalt über die gelesene Woche hinaus — N Personennächte erfasst, K in der gelesenen Woche TT.MM.JJJJ–TT.MM.JJJJ geprüft, M nicht geprüft.
Kein Preis berechnet.“ — nie ein Name, ein Haus, ein Ort, ein Preis oder ein Abwesenheitsgrund. Ein MA sieht die V2-Verdikte nicht
(Rechte unverändert, `sicht.js`). **Lohn/Projekte : manuell, auf Wunsch des Chefs** — la paie n'est pas lue (le loyer retenu sur la paie,
`unterkunft:miete_anteilig`, n'est ni lu ni montré ; le prix du lit, R07/R60, reste une décision C1).

**Ce que fait la clé** (après le patch C1 `docs/plan-1217/compte2/besoins/I166e/aufenthalt/01-gesamtEcht-aufenthalt-grenze.patch`) :
1. `echt.js` passe la semaine lue `{ von, bis }` à `weltAusLesung` (option `aufenthalt`) et met la clé dans la clé du cache de `lauf` ;
2. `gesamtEcht.js`, pour chaque Schicht dont le lit est jugé : `aufenthaltGrenze` (pur) cherche les Belegungen des membres de l'équipe
   dans les maisons actives de la Baustelle qui couvrent la nuit de la Schicht ; si l'une dépasse la semaine lue → `pruef.bett.grenze` ;
3. `pruefText` ajoute cette phrase après « Geprüft: … ». Le moteur des lits, les verdicts et les états ne changent pas.

**Standardwerte** : AUS (clé absente = AUS ; source : `aufenthalt1219/schalter.js`). Semaine lue = celle de `wocheWaehlen` (lundi–dimanche).
Une Belegung couvre chaque nuit de `von` à `bis` inclus (règle de `ressourcen/betten.js`) ; sans `bis` : « ohne Abreisedatum », rien n'est estimé.

**Rückweg** : remettre la clé à « aus » (ou l'enlever ; toute valeur ≠ "an") → `weltAusLesung` ne reçoit plus la semaine, aucune limite
calculée : `lauf` et l'écran identiques à l'octet (empreinte AUS du banc `besoins/I166e/aufenthalt/banc/01`). Retirer le patch = `git revert`
du commit de pose. En base : rien n'est écrit, aucune migration, rien à défaire.
