---
name: google-play-paquet
description: ⭐ POINT DE REPRISE Google Play — paquet API 36 prêt et validé sur téléphone, en attente de la vérification du compte perso
metadata:
  type: project
---

L'app va sur Android en **TWA** (le PWA de josan-cockpit.de emballé), pas en natif.

**Décisions arrêtées le 18.08.2026** — après que le propriétaire ait dit craindre de perdre le contrôle en mettant le nom de la société :
- **Compte personnel**, pas organisation. Le D-U-N-S de Josan GmbH existe pourtant (fiche « Parent/Headquarters », Werner-von-Siemens-Str. 2, 64319 Pfungstadt, HRB 101236 Darmstadt) — écarté volontairement.
- **Piste « Test interne » seulement** : jusqu'à 100 employés, aucun contrôle Google, **dispensé du formulaire Data safety**, pas de fiche publique, pas de classification, pas de règle des 12 testeurs (elle ne verrouille que la production).
- Réversible plus tard par conversion du compte **ou** par transfert de l'app (installs, notes et avis suivent).

**État au 18.08.2026 :**
- `.aab` et `.apk` compilés — targetSdk **36**, `de.josan_cockpit.twa`, versionCode 1, `POST_NOTIFICATIONS`, dans `C:\Users\wilfr\josan-twa\`.
- **APK testé sur téléphone : propre, sans barre d'adresse.** Toute la chaîne est donc validée avant Google.
- Le compte Play Console perso est créé et payé, **en attente de vérification d'identité**.

**Ce qui reste, dans l'ordre :** créer l'app → accepter la signature Play → déposer le `.aab` en test interne → liste de testeurs → déploiement → **relever l'empreinte SHA-256 dans Configuration › Intégrité de l'application et l'AJOUTER** (sans remplacer) à `public/.well-known/assetlinks.json`, puis redéployer — sinon l'app installée depuis le Play Store affiche la barre d'adresse.

Clé de signature : `Documents\JOSAN-Signaturschluessel\` (+ copie d'origine dans Downloads). La perdre = ne plus jamais mettre l'app à jour. Recompilation : [[google-play-build]].
