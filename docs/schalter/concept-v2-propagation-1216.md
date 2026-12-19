# concept:v2_propagation_1216 — V2 · propagation, notifications, droits (R-C, vague 2)

**Profil** : kein Bildschirm — reiner Motor, von keinem Profil direkt sichtbar (nur über die V2-Bildschirme, die ihn rufen).

**Clé** : `read_from["concept:v2_propagation_1216"]` = "an" (AUS par défaut). Rückweg : voir plus bas ; inventaire 16.6 `v2/__tests__/rueckweg-16-6-1219.test.js`.

**Livrée : AUS.** Concept §12.1–12.3 et §16.5 (rapport docs/v2-1216/rapports/R-C.md, vague 2).

## Ce que la clé couvre

Logique PURE, aucune écriture, aucun envoi :

- `src/modules/v2/propagation/ereignisse.js` — les 17 événements du §12.1, sur le code réel : `art` du serveur (`zwilling_ereignis_profile`), émetteur cité, profils qui réagissent, critère de fin ; événements nés des verdicts V2 là où l'app n'émet rien ;
- `src/modules/v2/propagation/dossier.js` — un dossier par incident, doublons de canal fusionnés, rapprochement par texte seulement proposé, propagation avec objets visités, heures sur l'union ;
- `src/modules/v2/propagation/benachrichtigung.js` — les signaux pour SIGNALE (`concept:signale_v2_1216`) : destinataire = profil, lieu = Mein Zwilling, escalade à l'échéance seulement ; SIGNALE distribue ;
- `src/modules/v2/propagation/sichtbarkeit.js` — qui voit quel verdict ; santé et paie invisibles ; agrégats ≥ 3 ; suppléance expirée ; audit sans nom ;
- `src/modules/v2/recette/katalog.js` — le banc de recette commun (§3.3, §3.4, §18.1–18.5).

## AUS

Aucun écran n'importe ces fichiers. Clé AUS, absente, autre valeur ou carte illisible : `v2PropagationAn()` rend `false` ; l'app est identique à l'octet.

## Rückweg

Retour : laisser ou remettre la clé à « aus » (`read_from["concept:v2_propagation_1216"] = "aus"`) ; rien n'a été écrit, rien n'est à défaire. Retrait complet : supprimer `src/modules/v2/propagation/` et `src/modules/v2/recette/`.
