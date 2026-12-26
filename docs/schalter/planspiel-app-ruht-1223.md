# planspiel:app_ruht_1223 — Planspiel : l'app derrière la ville ne se redessine pas (C2-PLAN-BILD, 23.12.2026)

**Clé** : `read_from["planspiel:app_ruht_1223"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspielFassung/host/Host.jsx`. Le travail : `src/lib/appRuht.js`, `host/ruhe.js`.

**AUS** : rien ne change, l'app se redessine derrière la ville à chaque lecture et à chaque sonnette, sur le même fil que les clics.

**AN** : tant que la ville couvre tout l'écran, le dessin ordinaire de l'app attend. Ses données arrivent comme toujours, rien n'est perdu.
Elle rattrape en une seule fois :

1. à la fermeture de la ville ;
2. tout de suite quand la ville demande quelque chose à l'app (« In der App übernehmen », Stopp, réglages, « Frage an Josan »), tant qu'une fenêtre de l'app est ouverte, ou quand le réseau part ou revient ;
3. tout de suite quand une cloche rouge arrive : kritisch et pas encore quittiert, Absage, Notfall, Unfall, Krank, Stopp ;
4. sinon après 15 secondes si personne ne clique, et au plus tard après 30 secondes même si l'on clique sans arrêt.

La lecture de la ville, ses sonnettes et sa pastille « Direkt » ne passent pas par là. Un clic dans l'app est servi tout de suite, toujours.

**Depuis le 26.12.2026 (JUMEAU-1)** : « Mein Überblick », l'écran juste derrière la ville, dort pour de vrai (`src/modules/planspielFassung/host/hinterStadt.jsx`) :
il ne se redessine plus et ses lectures s'arrêtent tant que la ville est ouverte. À la fermeture il est au même endroit, avec ce qui était ouvert ou écrit, et ses données sont à jour en 0,3 s.
Le rattrapage toutes les 15 à 30 secondes coûtait quatre arrêts de 0,3 s au téléphone lent.

**Retour** : retirer la clé, la prochaine ouverture de la ville est comme avant.

**Migration** : aucune. **Droits** : aucun. **Écrit** : rien. **Épreuve** : `src/lib/__tests__/app-ruht-1223.test.js`, `src/modules/planspielFassung/host/__tests__/hinter-stadt-browser.test.jsx`.

## Empfehlung

**Empfehlung: an** — seule la cadence du dessin change, jamais une donnée.
