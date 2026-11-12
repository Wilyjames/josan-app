---
name: test-final-chaines
description: "Test final = chaînes d'usage U-001..U-021, plus jamais un découpage par module ; avancement au 10.08 = S-085 clos, 44 défauts"
metadata:
  node_type: memory
  type: project
  originSessionId: 4894f0d9-748a-413d-bac8-81462ae48de4
  modified: 2026-08-10T00:57:58.691Z
---

Cahier du 09.08.2026 (§1–§28, dans `docs/ANFORDERUNGEN-WORTLAUT.md`) : le test
final s'exécute **sur la production**, en chaînes de travail réelles.

**L'unité de test est la chaîne, pas le module.** Un plan découpé en « Phase H —
Kraftstoff », « Phase M — Lohn » a été écrit puis condamné par le §1 le jour
même. Une chaîne `U-xxx` part d'une personne dans son vrai profil et ne
s'arrête qu'à la conséquence métier ; les contrôles techniques sont
**embarqués** dedans (ratio 80–90 / 10–20 du §2), jamais joués seuls.

Plan : `docs/TEST-FINAL/00-INDEX.md` (21 chaînes) · Résultats :
`docs/TEST-FINAL/RESULTATS.md`, scénario par scénario, mesure avant/après.

**L'accès navigateur, à chaque reprise :** l'app exige e-mail + mot de passe,
que je ne saisis pas. le propriétaire ouvre la session **Disposition** dans le panneau
Browser ; de là, **🔑 → « Profil wechseln »** donne les 14 profils Dispo sans
mot de passe, et la liste « MITARBEITER-ANSICHT » de la barre latérale donne
tous les Mitarbeiter. Une session fraîche repart sur l'écran de connexion : le
lui demander tout de suite, et travailler le code en attendant.

**Avancement au 10.08 (03 h) :** dernier scénario joué = **S-085**.
- S-076→S-080 (cascade d'une Schicht annulée) : **clos**, PASS.
- S-081→S-085 (dépôt LN, notification, refus, 2ᵉ contrôle, escalade) : **clos**,
  PASS après correction.
- **44 défauts en 50 scénarios.** Le suivant est **S-086** — vraie photo,
  acceptation, coche posée à cet instant, alertes éteintes ; puis S-087/S-088
  (LN couvrant 5 jours travaillés + 1 storniert + 1 Ausfall).

**Univers de test en production :** `FINALTEST-MA-01…05`, `FINALTEST-BAU-001`
(KW33 lundi nuit + mardi), `-002` (KW33 lundi matin), `-003` (KW32), `-006`
(dimanche 09.08, en Problem), `-007` (mercredi 12.08, monté entier puis annulé).
États en cours à reprendre :
- **BAU-007** : Schicht `Storniert`, une demande carburant **acceptée**
  (28,48 €, en attente de Rückzahlung) et une **eingereicht** (11,23 €,
  signalée « ohne Schicht »), une Fahrt 05:30 signalée.
- **BAU-001 lundi 10.08** : LN du Sakra `FINALTEST-MA-02` au 3ᵉ dépôt,
  **abgelehnt**, `anzahlAblehnungen = 2`, escalade Teamleiter émise.
  `FINALTEST-MA-02` est réglé en **roumain** (`sprache: "ro"`) — c'est ce qui a
  fait sortir les défauts de langue ; le remettre en `de` fausserait S-083.

**Un test structurel est flaky et je ne l'ai pas reproduit :**
`src/__tests__/interaktion.backup-portee.test.js` › « toute clé state: écrite
par un module est dans BACKUP_KEYS » a échoué **1 fois sur ~19** suites
complètes, jamais isolément (5 essais), jamais en 12 boucles consécutives.
Il lit les sources sur disque pendant que les autres workers tournent. À
surveiller : si la suite rougit là-dessus, relancer AVANT de conclure à une
régression — mais ne pas s'en servir comme excuse sans avoir relu le message.

Voir [[format-execution-500]], [[deploiement-toujours-moi]],
[[verification-navigateur-piege]], [[declencheur-manquant]].
