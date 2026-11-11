# LOT C — rapport d'avancement (branche a/lot-c-sid-1111)

Invariants : `src/legacy/App.jsx` 22520 lignes · `src/styles.js` 21440 · `src/lib/roles.js` 1901. Aucune migration écrite. Aucun déploiement.
Bancs des fautes d'App.jsx : `src/__tests__/lot-c-app-1111/` (ils exécutent les vraies lignes d'App.jsx ; `LOTC_APP=<ancienne version>` = preuve rouge).

## 1. Mission d'origine — clé stable `sid`
Livrée (tête d'alors 379f768585) : `src/lib/elementSid.js`, fusion par `sid` dans `lib/storage.js`, modèle `docs/MUSTER-ELEMENT-SID.md`, bancs `src/__tests__/lot-c-sid-1111/`.

## 2. Fautes d'App.jsx relayées — état

| Faute | État |
|---|---|
| F6 (storage.js eslint) | CORRIGÉE 459c750eb4 |
| C1 comptes vidés après relecture ratée | CORRIGÉE edb0579412 + 0492604c1b |
| C2 Stammdaten hors ligne | CORRIGÉE 876a72e0be |
| C3 jour de Berlin | CORRIGÉE 259968a960 |
| C4 mutation en place | REFUSÉE — aucune mutation trouvée (updateWeek copie `d.weeks.slice()`, App.jsx:1525 pousse dans une liste locale) |
| groupe 3 n°1 (ketten H-2) | CORRIGÉE 0926737919 |
| groupe 3 n°2 (ketten H-3) | CORRIGÉE c1ddeae3a5 |
| groupe 3 n°3 (LN `dateien`) | REFUSÉE pour l'instant — préalable hors périmètre, voir §3 |
| groupe 3 n°4 (navigation H1) | CORRIGÉE dcad5b6565 (+635987f8ba) |
| groupe 3 n°5 | CORRIGÉE e2eadb58df |
| groupe 3 n°6 | CORRIGÉE 7cdbc3deb1 |
| groupe 3 n°7 | CORRIGÉE 6e6cd803be |
| groupe 3 n°8 | CORRIGÉE 09bc83c8f8 |
| groupe 3 n°9 (MaC2Antrag retour) | REFUSÉE — hors périmètre, voir §3 |
| groupe 3 n°10 | CORRIGÉE en partie e98709e1e6 + 5ca065a926 : le message se traduit. « Dit deux fois » REFUSÉ : le toast dans la mise à jour est une décision épinglée par 6 bancs. |
| P011-2 / P071-1 | CORRIGÉE d335c6b8e4 |
| P011-3 / P071-4 | CORRIGÉE 5f187e8ae6 (libellé « Leute bestätigt » : à confirmer) |
| P011-4 | CORRIGÉE 7877aa4bcc |
| P011-1 (= P031-F4, P082-2) | CORRIGÉE 76939c4b0e |
| P008-1 (compte) | CORRIGÉE 01475f8811 (+8387ae5d5c) |
| P008-2 (= P001-3) | CORRIGÉE 8e3b613d8a |
| F10a (rev-erfahrung H1) | CORRIGÉE a09e98441c |
| F10b | CORRIGÉE 4ffc49cf3b |
| F10c | CORRIGÉE 019df82165 |
| F10d | CORRIGÉE ae2a592786 (part App ; reste hors périmètre §3) |
| F10e | CORRIGÉE 3cc02a81f6 |
| F10f | REFUSÉE — la mémoire `seit` n'est pas persistée et le non-affichage est délibéré (App.jsx:11607) ; il faut un magasin = décision |
| F10g | CORRIGÉE 8fa5aaafa6 |
| P071-3 | CORRIGÉE 103f4a6a71 (part App ; reste §3) |
| P005-01 (part App) | CORRIGÉE 7620a12836 |
| P005-02 | CORRIGÉE b3190bf470 (+d2a4ee2d95) |
| P007-4 | CORRIGÉE 7d2d9266b9 |
| F1 (lot K, App.jsx:16438 `ausgleichFuer`) | NON FAITE — touche un montant de paie : pour Wilfrid (§4) |
| F2 (lot K) | CORRIGÉE 0d40fd1c94 |
| F3 (lot G) | CORRIGÉE c62d0430d7 |
| F4 (lot E) | CORRIGÉE 610fed736c |
| F5 (lot D) | CORRIGÉE a6e93ad66f |

(La suite — relais reçus le 11.11 à partir de 00:17Z — est ajoutée ci-dessous au fil des commits.)

## 3. Hors périmètre (fichier:ligne, obtenu → attendu, correction)
- `src/modules/ln/speicherFreigabe.js:34` : les binaires de `dateien[]` d'un LN libéré ne sont pas dans `kandidaten` → ils resteraient orphelins ; ajouter leurs `fileId`. Ensuite seulement App.jsx:14892/14914 `dateien:undefined` (groupe 3 n°3).
- `MaC2Antrag.jsx:28` : ✕, retour et fond appellent tous `onClose` → l'hôte ne distingue pas le retour ; ajouter une prop `onZurueck` (groupe 3 n°9).
- `src/modules/einsatzsteuerung/logic.js:1134` (`planungsKontext`) : ajouter `ukRegeln: r.ukRegeln || null,` (F10d).
- `src/modules/smart/startTag.js:110-133` (`dispoErledigen`) : lire le paramètre `handeln` que l'App passe (P071-3).
- `src/modules/ma-design/Plan.jsx:159` : même règle de compte que l'App (P008-1).

## 4. Décisions pour Wilfrid
- F1 (paie) : App.jsx:16438 devrait passer `ausgleichFuer` — change un montant affiché ; non fait.
- P011-3 : libellé « Leute bestätigt ».
- P005-02 : la cloche Krank sonne maintenant chez tous ceux que la règle nomme ; l'Einsatzleiter reçoit la cloche « sonstige / Gespräch » mais `siehtAltAntrag` ne lui montre pas ces demandes.
- P007-4 : texte « Gespeichert … wird gesendet, sobald wieder Netz da ist » (allemand seul).
- F5 : texte « Gleichzeitig geändert — beide Eingaben wurden zusammengeführt. »
- Fusion lot G + lot K (`klaerung.js`) : le numéro d'un cas neuf passe par les DEUX gardes (serveur lot G, puis RPC paie E3 si sûre) — f29135982c.

## 5. Bancs existants réécrits aussi stricts (épingles de texte)
n5-tasten, k4-einladung-doppelname, w3-bestaetigung ④, design-0311/lage-real, agenten-konf2-s37, agenten-szenario-s37 ⑨, smart-s6-ersatz-kette-host, n2-faden, t2a-e3-antragmodal ⑤ (signature), s6-kette-erfahrung (import de la Lage : deux noms, usage unique vérifié). `src/lib/echtzeitKarte.js` régénéré.
