# S1 : les sept réponses fausses de Josan vues par MA-2 (J1 à J7)

Branche `c4/smart-josan-fragen-1223` @ 85dd063a7c6 (avance sur `c4/app-gesamt-next-1223` @ d4aa082984e, S2 dedans). Aucune migration, aucune clé neuve. Droits inchangés.

| N° | Question | Avant | Maintenant (app montée, monde inventé) |
|---|---|---|---|
| J1 | Wer fährt morgen? | 6 Fahrten (vu par MA-2) | 3 Fahrten. Même conducteur, même jour, même Baustelle, même heure : un seul trajet |
| J2 | Welche Rechnung ist überfällig? (Statistiker) | « Jede aktive Baustelle … hat eine Rechnung » | 1 Rechnung ist überfällig, Musterstadt Gbf, seit 19.12.2026 |
| J3 | Welchem Team fehlt ein Fahrzeug? (Fahrgemeinschaft) | les 8 véhicules | 3 Einsätze haben noch kein passendes Fahrzeug, avec lieu et jour |
| J4 | Welches Projekt ist fast ausgeschöpft? (Projektmanager) | les 3 projets | 2 Meldungen, toutes deux Projekt Übung Zwei, Los P-9002 |
| J5 | Welche Rechte fehlen? (Administrator) | « keine Schicht für dich » | 6 Personen können ihren Schritt nicht öffnen |
| J6 | Welche Unterkunft endet bald? | les lits | Als Nächstes endet Pension Probe, am 29.12.2026 |
| J7 | Warum? | « Keine Quelle … », « absicht: », « katalog: » | la source citée dans la réponse, le nom du profil en clair |

J1 : chez moi la réponse disait déjà 3 avant ma correction ; je n'ai pas revu le 6. Le double est rejoué dans un test.

## Comment
J2 à J5 lisent la liste de la Lage du même profil (`josan/thema.js`, `liegt.js`) : même nombre, rien n'est compté à part. Comparé écran contre Josan pour cinq profils.
**Dépend de `zwilling:nach_planspiel_1223`.** Éteinte, la Lage ne mesure pas ces sortes : un « rien » serait faux. Josan dit alors « nicht gelesen » pour J2 et J5, et répond comme hier pour J3 et J4.
Une Lage vide dit aussi « Dein Profil sieht vielleicht nicht alles. Zuständig ist … ».
J6 : le contrat fait foi ; contrats pas lus : « nicht gelesen », jamais la date de la fiche seule.

## Tests
3525 verts en UTC et à Berlin (Josan, assistant, catalogue, zwillingNeu). Pas joués : la série entière, 768, 1440, sombre. Sondes : `scripts/smart-fragen-1223/vergleich.mjs`, `warum.mjs`.
