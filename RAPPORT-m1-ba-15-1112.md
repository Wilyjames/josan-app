# RAPPORT M1.ba-15 · T48 Bautagebuch de chantier (12.11.2026)

Branche `m1/ba-15-t48-1112`, tirée de la prod @ed6b4c7ad0 (express 33b). Concept : `coord/bus-1111:travail/concepts/T48.md`.
Base : le constat et la proposition de M1.ba-04 (`m1/ba-04-terrain-tl-tag-1112` @48ae503bd0, KONZEPT-BAUTAGEBUCH-EINTRAG.md).
Aucun navigateur (bancs vitest + rendu statique + PGlite). Rien dans App.jsx, src/styles.js, src/lib/roles.js, src/lib/**.

## Ce qui est livré

| Demande (concept T48) | Où | Pourquoi ainsi |
|---|---|---|
| Une entrée par jour et par Baustelle : Wetter, Leistung, Behinderungen, Mängel, Fotos, Personal (repris du plan, modifiable) | table `bautagebuch_eintraege` (index unique Baustelle+jour) ; feuille `bautagebuch/components/BautagebuchEintrag.jsx` ; Personal = la Schicht et son équipe (`personalAusSchicht`) | Le Sakra et l'Einsatzleitung écrivent LA MÊME entrée (décision ①) : un second id du même jour est rabattu sur l'entrée existante |
| Écrit par le Sakra, hors ligne compris ; l'Einsatzleitung complète | bouton « 📓 Bautagebuch » dans `maHeute/components/HeuteHeld.jsx` (Sakra de la Schicht seul, absent sous viewAs) ; brouillon `bautagebuch/repository.js` | Modèle K1-OFFLINE (Krankmeldung 02-H3, Nachweis ba-04) : la saisie reste sur l'appareil, part à `online` ; la photo n'attend pas (n°416) → « Fotos nachreichen » ; un refus au rejeu se dit (« abgelehnt » + motif), jamais avalé |
| Écran du bureau : liste par Baustelle et par jour | `bautagebuch/components/BautagebuchBuero.jsx`, monté dans Dokumentation › Einsatzleitung (`DokumentationBereich.jsx`, une ligne) | La période est celle de l'écran Dokumentation déjà choisi |
| Case « an Auftraggeber freigeben » par élément, puis le PDF client existant avec les seuls éléments libérés | RPC `bautagebuch_freigeben` ; livre `dokumentation/buecher/einsatzleitung.js` (table « Bautagebuch der Baustelle », variante kunde = `fuerAuftraggeber`) ; photos libérées dans les images du client (`buch.bautagebuchFotos` → `repository.js`) | Un élément dont le contenu change PERD sa libération (le bureau a libéré l'ancien texte). Les photos du Bautagebuch ne passent JAMAIS par `buch.anlagen`, que la variante client reçoit aussi en images (décision ⑭) |
| Une Behinderung part d'office comme Meldung à l'Einsatzleitung (décision d'A) | `behinderungMeldung` → `notificationsRepository.sende` à `dispo:einsatzleiter`, après l'accord du serveur | Le serveur dit quelles Behinderungen sont NOUVELLES (`neue_behinderungen`) ; id fixe : un rejeu ne sonne pas deux fois |
| Droits existants, aucun retiré ; contrôle serveur | Sakra : `app_state_ma_sakra_der_schicht` (règle EXT-20 des Ist-Zeiten) ; bureau : `baustellen.write` (existant) | La Baustelle est LUE PAR LE SERVEUR dans `plan:week:<tag>` (titre du jour) : un Sakra ne peut pas écrire le chantier d'un autre en changeant un nom |

Écart avec la proposition de ba-04 : table + RPC (comme son T01) au lieu d'une clé `state:bautagebuch`, parce que « un autre Sakra ne lit pas cette Baustelle » exige un contrôle serveur à la ligne, qu'une clé app_state lue en entier ne donne pas.

## Interrupteur
`read_from["doku:bautagebuch"] = "an"` — fiche `docs/schalter/doku-bautagebuch.md`. ABSENT = AUS : toute RPC refuse (42501), le bouton et l'écran du bureau ne rendent rien, le lecteur de la Dokumentation ne requête pas, le livre est identique à aujourd'hui (banc client ①).

## Migration
`supabase/migrations/20261112418440_t48_bautagebuch_eintrag.sql` — fichier NEUF. Numéro : premier libre de la réserve M1 (NUMEROS.md), DEMANDÉ à A (bus …ry2d), en attente de confirmation. Relecture à demander à A.mig.
Table RLS sans policy, tout révoqué, classe `betrieb` dans la même migration, jamais de DELETE (`archiviert_am`). RPC : `bautagebuch_schreiben`, `bautagebuch_schicht_lesen`, `bautagebuch_liste`, `bautagebuch_freigeben` (+ aides internes réservées au service_role).

## Bancs
| Banc | Rouge | Vert |
|---|---|---|
| `src/modules/bautagebuch/__tests__/t48-bautagebuch-pglite.test.js` (serveur, 7) : AUS ; Sakra écrit SA journée (Baustelle du plan) ; **un autre Sakra ne lit pas cette Baustelle** ; l'EL complète la même entrée, correction gardée, rejeu sans doublon ; libération par élément, perdue si modifié ; Behinderung nouvelle rendue une fois ; forme, classe, aucun droit retiré, aucune policy | 7/7 sans la migration | 7/7 |
| `src/modules/bautagebuch/__tests__/t48-bautagebuch-client.test.jsx` (client, 7) : AUS inchangé ; **saisie hors ligne puis envoi** ; photo sans réseau hors file ; refus au rejeu dit ; **une Behinderung fait partir 1 Meldung** ; **un élément non libéré est absent du PDF client** ; mots écran = serveur | module absent ; ⑤ rouge avec le livre de la prod | 7/7 |

Non-régression : voir la section ci-dessous (mise à jour au RENDU).

## POINT D'ARRÊT
- Fait : serveur, client, montages, fiche, bancs verts.
- Reste : confirmation du numéro par A ; manifeste `ausstehend` ; RENDU WAGON à A ; relecture A.mig.
