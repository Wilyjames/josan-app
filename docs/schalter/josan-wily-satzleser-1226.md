# josan:wily_satzleser_1226 — Wily lit la phrase entière (FONCTIONS-1, 26.12.2026)

**Clé** : `read_from["josan:wily_satzleser_1226"] = "an"`. Aucune migration, aucun service extérieur. Sans effet si `josan:wily_trainiert_1225` est éteinte.
Modules : `src/lib/assistent/trainiert/satzleser1226.js`, `satzStuecke1226.js`, `satzleser-liste1226.js`, une ligne dans `leser1225.js`, `satzleserHolen` dans `trainiert1225.js`. Fichiers : `public/stimme/satzleser-1/`.

**Empfehlung: aus**, tant que Z0 n'a pas jugé sur ses phrases secrètes.

**Retour / Rückweg** : « aus » ou absente → rien n'est chargé, l'élève actuel lit comme aujourd'hui. Prend effet à l'ouverture suivante de l'app.

## Ce qui change, clé allumée

1. Huit secondes après l'ouverture de Wily, le petit lecteur (environ 9 Mo) se charge doucement, une fois, et reste sur l'appareil.
2. Jusque-là, l'élève actuel répond. Il répond aussi quand « économiser les données » est allumé et que rien n'est encore chargé.
3. Un appareil sans calcul rapide (iPhone avant iOS 16.4) ou avec moins de 2 Go garde l'élève actuel et ne télécharge rien.
4. Les droits, les cartes et le « Ja » avant d'écrire ne changent pas. Les noms de la maison sont remplacés par des noms inventés avant la lecture. Rien ne sort de l'appareil.

## Origine

multilingual-e5-small (Microsoft), licence MIT, réduit et entraîné pour Josan sur des phrases inventées.

## Essais

`src/__tests__/wily-trainiert-1225/satzleser-1226.test.js`.
