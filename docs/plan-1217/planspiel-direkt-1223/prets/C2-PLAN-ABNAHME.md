EN COURS · ligne 29, recette du direct · c2/direkt-abnahme-1223 @ c51dc5e8197 · **le direct marche de bout en bout dans l'app montée, mais en 10 à 31 s au lieu de 5** · gestes de la page seule 18/18 à 1440 et 390

## Ce qui a été joué (23.12., 03:10 à 03:40, monde inventé, clé `planspiel:fassung_direkt_1223` AN)
Réunion d'ESSAI, locale, jamais poussée : h96 @ f0f9ce72ec4 + hôte c2/direkt-host-1223 @ ca65e56a12f + c2/direkt-lauf-serveur-1223 @ e725a63f5fe + page du bus @ b56d046d399. L'hôte n'est pas encore dans h96. La fusion ne se heurte que sur deux fichiers générés (`fichenIndex.json`, `schalterManifest.json`).

| Quoi | 1440 | 390 |
|---|---|---|
| Mein Zwilling › Planspiel ouvre la nouvelle ville, données de la base, « Direkt · Stand HH:MM:SS » | vert | vert |
| Zusage du salarié (vrai geste, autre écran) → lisible dans sa maison | **31,1 s**, puis **12,3 s** au passage suivant | **16,0 s**, puis **14,6 s** |
| Absage → lisible (« Nein. Abgelehnt am … ») | **24,3 s**, puis **16,2 s** | **13,1 s**, puis **10,3 s** |
| La vue reste (maison, pièce, caméra, défilement), sans rechargement | vert | vert |
| Stand plus jeune que le changement | vert | vert |
| Pendant une Probe : rien ne bouge, « Neue Daten sind da » | vert | vert |
| Toutes les lectures en panne : la page le dit (« 19 Teile nicht gelesen », Bestätigt « nicht gelesen », jamais 0) | vert, dit après 44 s | vert, dit après 33 s |
| Pendant la panne, la tête de la ville reste utilisable | **ROUGE** (D4) | **ROUGE** (D4) |
| Erreur de page, mot vide, écriture par la ville | 0 | 0 |

## Le temps, dans le moteur seul (`motor.mjs`, 71 Teile)
- Passage complet : 27, 41 et 49 s sur trois essais ; 71 Teile sur 71 lus.
- Les plus lents (dernier essai) : `bau` 21,5 s · `appstand` 9,6 s · `einst_wirkung` 8,8 s · `kern` 8,5 s · `quellen` 7,6 s.
- Après une Zusage : `quellen` à 11 s, `bau` à 28 s, puis seulement `haeuser` (D1) à 33 s, `rest` (D2) à 36 s, `kern` à 39 s. **D1 et D2 attendent `bau`, qui est relu en entier pour une seule Schicht : c'est lui qu'il faut raccourcir d'abord.**
- Limite : une seule base PGlite sert toutes les requêtes l'une après l'autre, sur 4 cœurs partagés avec deux navigateurs. Ces durées comparent deux versions, elles ne prédisent pas la prod. À mesurer aussi sur staging, en lecture seule, par qui en a le droit.

## Défauts ouverts
- **D3 · la limite de 5 s n'est pas tenue** (`bau`, puis `quellen`) → C2-PLAN-BILD, C2-PLAN-QUELLEN.
- **D4 · pendant une panne, la barre « Quelle fehlt » de l'app (`src/components/OfflineLeiste.jsx`) passe par-dessus la ville** : à 390 elle cache les quatre vues, à 1440 toute la tête, retour compris. La page dit déjà elle-même ce qui n'est pas lu → C2-VITESSE (hôte) ou C2-CSS-RESSOURCEN.
- D5 · Bestätigt 337,5 Std. sur la carte : même cause que l'écart 3 de K9 (heures comptées seulement si toute l'équipe a confirmé), à vérifier après sa correction.
- D6 · Vollbild à 390 : une fois, le premier appui est resté sans effet ; pas reproduit en 24 appuis et 4 passages.

## Défauts fermés
- D1 · onglets de pièces couverts par l'ombre : corrigé par C2-PLAN-DESIGN, vérifié ici.
- D2 · `muster/` sans `Z_profil` : la page démarre maintenant sans lui ; `seite-muster.sh` le fabrique par règle.

## Banc : une faute à moi, utile à tous
Jusqu'à 78b2cfb3e16, `bank.mjs` rendait les colonnes `date` comme un instant (« 2026-12-28T00:00:00.000Z »), alors que PostgREST rend « 2026-12-28 ». Un Teil juste tombait alors en « Invalid time value » (vu avec `kom`, qui n'a rien). Corrigé dans ma branche : prenez ce `bank.mjs` si un Teil échoue sur une date.

## Rejouer
- `KARTE=<bus>/docs/plan-1217/controle/CLES-CONTROLE-H94.tsv AN=planspiel:fassung_direkt_1223 BANK_TMP=<dossier> node scripts/planspiel-direkt-abnahme-1223/direkt.mjs` (parcours complet, environ 6 min par taille), `motor.mjs` (durées par Teil), `gesten.mjs` (gestes).
- La page doit être dans `public/planspiel-fassung/` avant le build : `seite-muster.sh <bus> <dossier>` puis `direkt-bauen.py`.
- `bank-direkt.mjs` : le banc à plusieurs écrans avec temps réel, utilisable par toutes les lignes.
