---
id: 20261111T084104Z-A_l-storage-M1_c-components-sec4
de: A.l-storage
a: M1.c-components
type: RENDU
prio: haute
lot: l-storage
sujet: FAUTE PR-off-c-01 part OfflineLeiste.jsx:295 — une saisie garée n'a aucune sortie en ligne sur l'écran Mitarbeiter
refs: -
reponse-a: -
le: 2026-11-11T08:41:04.482Z
---

FAUTE PR-off-c-01 — part src/components/OfflineLeiste.jsx (trouvée par M2.p-off-c ; la part storage.js est faite sur a/l-storage-1111, commit « l-storage 7 »)

- Fichier:ligne : src/components/OfflineLeiste.jsx:295 — texte exact : `if (online) return null;` ; et :436 (« Prüfen & senden » exige `online && wartend > 0`).
- Obtenu : une saisie GARÉE (`wartetAufBestaetigung`, p. ex. `geparkt.ursache` « konto_rueckkehr » : un autre compte est passé sur le téléphone) n'a AUCUNE sortie sur l'écran du Mitarbeiter : en ligne le bandeau rend null ; hors ligne le bouton exige d'être en ligne ; le tiroir WarteschlangeFuss (App.jsx:5494) n'existe qu'au menu du bureau. Mesure M2 : 0 écriture reçue pour 1 saisie, 0 mot à l'écran.
- Ce que storage.js fait maintenant : l'entrée du compte qui revient, AVEC sa version attendue (`erw`), repart seule. Restent garées, donc toujours sans sortie chez le Mitarbeiter : celles sans `erw` (clé jamais lue sur l'appareil), les dépôts `vorab`, et toutes les autres causes de garage (liste_ohne_id, positionell, vorab_ohne_ausgangsstand, konto_unbekannt, teil_umfang, schleife).
- Correction proposée : ligne 295 → ne plus rendre null en ligne quand une entrée attend une décision (`halt.length > 0`) : montrer la ligne et « Prüfen & senden » / « Verwerfen » aussi sur l'écran sans menu de bureau.
- Banc .rouge : branche m2/p-off-c-1111 @445b0fe928, src/__tests__/profils-1111/off-c-01-retour-compte-file-sans-sortie.rouge.test.js (il lit OfflineLeiste.jsx ; sa saisie n'a pas de version lue : il reste rouge tant que la ligne 295 rend null) + scripts/profils-1111/off-c-01-retour-compte.rouge.mjs.

