# C2 circuit-chromium — rapport (M10-C2, reprise, 04.12)

Branche `m10/c-circuit-chromium-1204` @aa6fd349e0 (poussée). Base prod ecb654f141. Aucun code applicatif, aucune migration, aucune clé, aucune edge : quatre fichiers de banc seulement, sous `src/__tests__/offenbach-circuit-1204/` (`offenbach-circuit-1204-browser-{welt,edge,lauf}.mjs`, `offenbach-circuit-1204-browser.test.js`).

## Le circuit à l'écran (Chromium, 390 et 1280 px, données inventées, réseau bloqué hors 127.0.0.1, Graph simulé)
Toutes les étapes sont jouées et relevées aux deux largeurs (aucune étape du passage ne casse ; 0 requête hors 127.0.0.1 ; aucun débordement horizontal sur les 8 écrans mesurés) :
1. ① La Leitung pose les lettres F, K, L (proposées par l'app, enregistrées) ; elle règle le LN-Versand : Absender + Testmail OK ; **zuständig / An / CC / Versand aktiv refusés « Keine Berechtigung. » (D-C2-4)**.
2. ② Plan KW48 à l'écran ; planFolger fait naître les LN au modèle InfraGO Büro (`LNW-INFRAGO`, `lnProjekt`) : F-2026-0001 et L-2026-0001 chez la Leitung ; **K sans numéro quand c'est l'Einsatzleitung qui ouvre (D-C2-1)**.
3. ③ Le LN-Manager ouvre le LN F (LN › Woche › LNW-Vorbereitung › KW48 › Baustelle › Öffnen) : zones LN-Management, Auftraggeber, papier ; correction (Bearbeiten, « Bemerkungen · Zeile 1 ») enregistrée, numéro gardé ; **Freigabe acceptée AVANT la signature du bureau (D-C2-5)** ; signature au pad (zone LN-Management « digital unterschrieben ») ; LN libéré pour l'envoi, PDF figé.
4. ④ (Leitung — le LN-Manager n'atteint pas l'écran, **D-C2-3**) Vorschau avec le vrai LN : « Leistungsnachweise BS TEST Frankfurt-Probe · 23.11.2026 – 29.11.2026 [LN F-2026-0001] », message standard ; « Jetzt versenden » : UN mail, Absender, An + CC saisis, pièce `F-2026-0001.pdf` (%PDF-) ; second clic : rien ne repart ; liste « Versendet » à l'écran ; badge du LN « versendet · wartet auf Unterschrift Bauüberwacher ».
5. ⑤ Verlauf : **aucune trace de l'envoi au Verlauf de l'app ni du document (D-C2-6 = D-C3-10)**.
6. ⑥ Nachtrag-Modell coché et enregistré ; vues Cockpit, Alarm-Zentrale, Nachträge, NT-Antrag, Los 010, LV (3 positions témoins), Parameter ; **le LN envoyé n'arrive pas dans le Los (D-C2-7 = D1)**.
7. Scénario B : lettre M posée après la naissance du LN M → **jamais numéroté (D-C2-2 = C1-D3)**.

Pour juger la suite malgré D-C2-4, le banc pose la ligne de réglage du projet en SQL sous l'identité de la Leitung, sans `projekt_key` dans le SET (contournement du banc, dit dans l'étape `1-versand-einstellungen-ursache`) ; l'étape ① reste jugée sur ce que l'écran a fait.

## Défauts (ajoutés en fin de rapports/C/DEFAUTS.md, section C2)
- D-C2-1 (haut) LN né sur l'appareil de l'EL : `ln_nummer_ziehen` 42501, sans numéro pour toujours.
- D-C2-2 (moyen, = C1-D3) lettre posée tard : LN jamais numéroté — constaté à l'écran.
- D-C2-3 (haut) le lnb n'a pas l'écran LN-Versand (`roles.js:356`, fichier interdit aux agents).
- D-C2-4 (haut) réglages de projet du LN-Versand impossibles à l'écran : l'upsert PostgREST met `projekt_key` dans le SET, la migration n'accorde pas `update (projekt_key)` → 42501. Prouvé en SQL sous la Leitung. À confirmer sur la vraie PostgREST par M3 (le banc imite sa forme d'upsert).
- D-C2-5 (haut) règle d'or cassée à l'écran : la Freigabe d'un LN Büro passe sans signature du bureau ; le PDF envoyé est celui de la Freigabe, sans la signature.
- D-C2-6 (= D-C3-10 / C1-D6) pas de trace Verlauf de l'envoi — constaté à l'écran.
- D-C2-7 (= D1 / C1-D1) LN libéré → Los : rien — constaté à l'écran.

## Bancs
- Convention de C1 : les 7 défauts sont des cas `defaut` (`it.fails`) ; la suite est verte ; `C2_ROUGE=1` les rend ROUGES.
- Preuve rouge (UTC, 04.12, tête 75e192464c, défauts en `it`) : 14 rouges = 7 défauts × 2 largeurs, 28 verts.
- Final UTC et Berlin sur @aa6fd349e0 : voir « Résultat final » ci-dessous.

## Repris de l'agent précédent / corrigé / retiré
- Repris : `…-browser-welt.mjs` (harnais) et `…-browser-edge.mjs` (edge simulée, inchangée), `c2-dist` (app construite), l'exploration.
- Corrigé dans le harnais : `plan_woche_schreiben` recevait la semaine au lieu des empreintes `gelesen` (→ `struktur_geaendert`) ; ajoutés `--disable-dev-shm-usage` (crash de cible), `kvLesen`/`sqlLesen` sérialisés, `sqlAls` (SQL sous un compte, RLS active), colonnes `date` rendues en texte comme PostgREST (sinon « 23T00:00:00.000Z.11.2026 » au Verlauf : artefact du banc, pas un défaut).
- Corrigé dans mon propre passage : l'ordre de l'app est « Zur Unterschrift freigeben » (dialogue « Jetzt freigeben ») puis signature ; le banc essaie la Freigabe avant de signer (règle d'or) puis libère après le pad. Les attentes inventées ont été retirées : « nouvelle version à la correction » (l'app édite le brouillon), « numéro lisible dans le texte du PDF » (polices en glyphes, non cherchable) → jugé par l'écran LN-Versand et le nom de la pièce.
- Retiré : `.explo2.mjs` (temporaire, déjà absent) ; `rapports/C/relais-c2/` (scripts d'exploration temporaires, une fois le banc final là).

## Questions (propriétaire / M3)
1. Le numéro F/K/L/M doit-il paraître dans l'en-tête du document LN ? Aujourd'hui il n'y est pas (il est au LN-Versand, dans l'objet et le nom du PDF).
2. Qui envoie : le LN-Manager (spéc. OF-2) ou la Leitung seule (état de `roles.js`) ? (D-C2-3)
3. Le PDF envoyé doit-il porter la signature du bureau (Freigabe après signature, ou nouveau PDF figé à la signature) ? (D-C2-5)
4. Pour le 14.12 : poser F/K/L/M sur les 4 projets prod AVANT toute planification (D-C2-2), et décider qui fait naître les LN (D-C2-1).
