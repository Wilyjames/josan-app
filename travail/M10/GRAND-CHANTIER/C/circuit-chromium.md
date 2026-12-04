# C2 circuit-chromium — rapport final (M10-C2, reprise, 04.12)

Branche `m10/c-circuit-chromium-1204` @93f88b1588 (poussée, propre). Base prod ecb654f141.
- Aucun code applicatif, aucune migration, aucune clé, aucune edge.
- 4 fichiers de banc seulement, dans `src/__tests__/offenbach-circuit-1204/` : `offenbach-circuit-1204-browser-{welt,edge,lauf}.mjs` et `offenbach-circuit-1204-browser.test.js`.
- Le lot n'a aucun écran à lui.

## Bancs (sous le verrou, `rapports/banc.sh`, `--maxWorkers=1`)
- **UTC : 28 verts, 14 « expected fail » (42 au total).**
- **Europe/Berlin : 28 verts, 14 « expected fail » (42 au total).**
- Les deux passages ont démarré sur 32fd8f584a. Le seul commit suivant (93f88b1588) ne touche que le chemin `--dunkel`, que le banc n'emprunte pas.
- Convention de C1 : chaque défaut prouvé est un cas `defaut` (`it.fails`).
  - La suite reste verte.
  - `C2_ROUGE=1` joue ces cas en `it` normal. Fait en UTC sur 75e192464c : **14 rouges** (7 défauts × 2 largeurs), chacun sur son assertion.
  - Quand C5 corrige un défaut, son cas devient rouge : il faut alors le passer en `it`.
- Lancement : `OFFENBACH_DIST=<dist> OFFENBACH_BILDER=<dossier> /home/user/rapports/banc.sh env TZ=UTC npx vitest run src/__tests__/offenbach-circuit-1204/offenbach-circuit-1204-browser.test.js --maxWorkers=1`. Sans `OFFENBACH_DIST`, l'app est construite d'abord (140 assets).

## Le circuit à l'écran
Chromium, 390 et 1280 px, données inventées, réseau bloqué hors 127.0.0.1 (0 requête sortie), Graph simulé. Toutes les étapes ont été jouées aux deux largeurs.

1. La Leitung pose les lettres F, K, L. Absender et Testmail : OK.
   - **Les réglages du projet (zuständig, An, CC, aktiv) sont refusés : « Keine Berechtigung. » (D-C2-4).**
2. Le plan KW48 s'affiche. Les LN naissent au modèle InfraGO Büro.
   - F-2026-0001 et L-2026-0001 reçoivent leur numéro.
   - **Le LN K, né sur l'appareil de l'Einsatzleitung, reste sans numéro (D-C2-1).**
3. Le LN-Manager ouvre le LN F par LN › Woche › LNW-Vorbereitung › Öffnen.
   - La correction est enregistrée et le numéro est gardé.
   - **La Freigabe passe avant la signature du bureau (D-C2-5).**
   - La signature au pad est enregistrée. Le LN est libéré et son PDF est figé.
4. Envoi.
   - **Le LN-Manager n'a pas accès à l'écran LN-Versand (D-C2-3).**
   - La Leitung voit la Vorschau « [LN F-2026-0001] ».
   - UN mail part : An et CC corrects, pièce `F-2026-0001.pdf`.
   - Un second envoi n'envoie rien.
   - L'écran affiche « versendet », et le badge du LN aussi.
5. **Aucune trace de l'envoi au Verlauf (D-C2-6 = D-C3-10).**
6. Le Nachtrag-Modell et toutes ses vues fonctionnent. **Le LN envoyé n'apparaît pas dans le Los (D-C2-7 = D1).**
7. Scénario B : la lettre est posée après la naissance du LN. **Le LN M n'est jamais numéroté (D-C2-2 = C1-D3).**

Pour juger la suite malgré D-C2-4, le banc pose la ligne de réglage en SQL sous l'identité de la Leitung. C'est un contournement du banc, pas de l'app. L'étape ① reste jugée sur ce que l'écran a fait.

## Défauts (section C2 ajoutée à la fin de `rapports/C/DEFAUTS.md`)
- **D-C2-1 (haut)** : `ln_nummer_ziehen` renvoie 42501 pour l'Einsatzleitung. Le numéro n'est tiré qu'à la naissance du LN (`ablage.js:682`).
- **D-C2-2 (= C1-D3)** : lettre posée tard, LN jamais numéroté.
- **D-C2-3 (haut)** : le rôle lnb n'a pas « projekte » (`roles.js:356`, fichier interdit aux agents).
- **D-C2-4 (haut)** : l'écran fait un upsert (`lnVersandDaten.js:58`). PostgREST met `projekt_key` dans le SET, mais la migration `20261203001200_ln_mail.sql:241-242` n'accorde pas `update (projekt_key)`, d'où 42501.
  - Preuve en SQL sous la Leitung : avec `projekt_key` dans le SET, refus ; sans, ça passe.
  - À confirmer par M3 sur la vraie PostgREST.
- **D-C2-5 (haut)** : `DokumentAnsicht.jsx:822` ne passe pas `bueroProjekt`. La `variante` n'est posée qu'à la signature (`unterschrift.js:628`), donc `bueroFreigabeRefus` (`ablage.js:1028`) reste inerte. Le PDF envoyé est celui de la Freigabe, sans la signature du bureau. Lié à C1-D2.
- **D-C2-6 (= D-C3-10)** et **D-C2-7 (= D1)** : déjà connus, constatés ici à l'écran.

## Porte visuelle
Le lot n'a pas d'écran. J'ai donc relevé les défauts des écrans du circuit, avec captures, dans la section « C2 — porte visuelle » de DEFAUTS.md.
- 54 captures dans `rapports/C/captures/` : 13 écrans × (1280, 390) × (clair, `-dunkel` = thème sombre de l'app `data-theme=dark`), plus 2 `-os-dunkel`.
- Chaque écran est mesuré (graisses, tailles, contraste AA, texte coupé, boutons-emoji). Débordement horizontal en 390 : vert partout, en clair et en sombre.

| défaut | capture | poste |
|---|---|---|
| V-C2-1 LN-Versand : contenu collé au bord ; en 390, onglet « Absender » hors champ et placeholder coupé ; bouton « Erneut senden » pâle ; deux aperçus empilés | c2-10-versendet-390(-dunkel), c2-02-versand-einstellungen-1280, c2-09-vorschau-1280-dunkel | M12 |
| V-C2-2 système en sombre et app en clair : contraste 2,3 (« Keine Berechtigung. », tuiles Projekte) | c2-02-versand-einstellungen-1280-os-dunkel | M12/M11 |
| V-C2-3 document LN : 8–9 boutons-emoji, 3 boutons primaires dorés | c2-04-ln-vorbereitet-390, c2-06-*, c2-14-ln-nach-versand-390-dunkel | M13 |
| V-C2-4 Bearbeiten en sombre : « Zeile 2…6 » contraste 2,4–3,0 | c2-05-korrektur-*-dunkel | M13 |
| V-C2-5 Wochenplan en sombre : compteurs contraste 2,4–2,8 | c2-03-plan-390-dunkel | M9 |
| V-C2-6 5–7 graisses et 4–15 tailles par écran (règle « ≤ 2 graisses par carte » à mesurer carte par carte) | toutes | M11/M12/M13 |

Aucune colonne « corrigé » : le lot ne touche pas aux écrans. Les captures ne sont pas sur le bus, car le brief m'interdit d'y travailler. M10 peut les copier.

## Repris de l'agent précédent / corrigé / retiré
- **Repris** :
  - le harnais `welt` ;
  - l'edge simulée, inchangée ;
  - l'app construite et l'exploration.
- **Corrigé dans le harnais** :
  - `plan_woche_schreiben` reçoit maintenant les empreintes `gelesen`, et non plus la semaine entière ;
  - ajout de `--disable-dev-shm-usage` ;
  - lectures en base sérialisées ;
  - ajout de `sqlAls` (SQL sous l'identité d'un compte) ;
  - les colonnes `date` sortent en texte, comme avec PostgREST. Sans ce correctif, le Verlauf affichait « 23T00:00:00.000Z.11.2026 » : un artefact du banc, pas un défaut de l'app.
- **Corrigé dans mon passage** : l'ordre de l'app est « Zur Unterschrift freigeben » + « Jetzt freigeben », puis la signature. Le banc essaie la Freigabe avant la signature, puis libère après le pad.
- **Attentes inventées retirées** :
  - « nouvelle version à la correction » ;
  - « numéro dans le texte du PDF » : le texte du PDF n'est pas cherchable. Le numéro est jugé par l'écran LN-Versand et le nom de la pièce.
- **Retiré** :
  - `rapports/C/relais-c2/` ;
  - les temporaires du scratchpad ;
  - `.explo2.mjs`, déjà absent.

## Questions (propriétaire / M3)
1. Le numéro F/K/L/M doit-il paraître dans l'en-tête du document LN ?
2. Qui envoie : le LN-Manager ou la Leitung seule ? (D-C2-3)
3. Le PDF envoyé doit-il porter la signature du bureau ? (D-C2-5)
4. Avant le 14.12 : faut-il poser F/K/L/M sur les 4 projets prod avant toute planification (D-C2-2) ? Et qui fait naître les LN (D-C2-1) ?
5. M3 peut-il confirmer D-C2-4 sur la vraie PostgREST ? Le lot n'a pas le droit d'accéder à staging.
