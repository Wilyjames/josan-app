# Interrupteur · `read_from["kraftstoff:offline_wartet_netz"]` — demande Tank envoyée hors ligne (KS-10)

> M2.chef-serveur-2, 14.11.2026, branche `m5/t41-c5-1114` (couloir C5, train 41). Source : `m1/ba-05-material-1111`, commit 1e9e00682b (BA-05 E2E Tank hors ligne).
> **Standard AUS. Ce document ne bascule rien.** Seul le propriétaire bascule, staging d'abord. Pas de migration, pas de règle serveur.

## Clé
`app_config.read_from["kraftstoff:offline_wartet_netz"]` — `"ein"` = EIN ; absente ou toute autre valeur = AUS.
Lue par `src/modules/kraftstoff/offlineWartend.js` (`offlineWartendAn`), via `src/lib/schalterKarte.js`. Une lecture tombée = AUS.

## AUS (défaut) = l'app d'aujourd'hui
- Après l'envoi, la quittance dit « Anfrage gesendet — die Disposition prüft », en ligne comme hors ligne.
- Aucune demande mise en file n'est gardée ni montrée dans « Meine Anfragen » : pas de marque « ⏳ wartet auf Netz ».

## EIN
- Hors ligne, la quittance dit vrai : « Offline gespeichert — wird gesendet, sobald Netz da ist ».
- La demande mise en file reste visible dans « Meine Anfragen » avec « ⏳ wartet auf Netz », jusqu'à ce que le serveur la rende
  (même `clientRequestId`) ; elle disparaît alors d'elle-même. Seul le MA qui l'a envoyée la voit. Rien n'est écrit en plus.

## Bancs
`src/modules/kraftstoff/__tests__/ba05-offline-wartend.test.js` (AUS, EIN, lecture tombée).

- 24.12.2026 : la dernière valeur lue au serveur est gardée sur le téléphone (`v2:schalter_gemerkt`). App rouverte sans réseau, la clé répond donc comme avant la coupure ; éteinte au serveur, elle s'efface à la première lecture.
