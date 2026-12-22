# fix:v2_zeit_liste_versand_1221

**Clé** : `read_from["fix:v2_zeit_liste_versand_1221"]` = "an". Livrée AUS. Agit seulement avec `concept:v2_echte_daten_1217` AN. Clé `fix:` : aucune ligne dans plan.js. Client seulement : aucune migration, aucune écriture. AN : deux lectures de plus (`state:wa`, `state:wa_ohne`) quand l'écran Zeit est ouvert.
**Profil** : profils de la V2 qui ont le droit « plan » et voient l'écran Zeit du Wochenplan V2 (GF, Einsatzleitung, Verwaltung). Sans ce droit : rien n'est lu.
**Rückweg** : clé absente, illisible ou ≠ "an" → l'écran d'hier à l'octet (« Liste: nicht gelesen »). SQL : `update public.app_config set value = value - 'fix:v2_zeit_liste_versand_1221' where key = 'read_from';`

**Pourquoi** : recensement C2-NICHT-GELESEN (22.12), n° 64 : « Liste: nicht gelesen » sur /plan. La liste « Plan, Entwurf und Annahme getrennt » de l'écran Zeit n'avait qu'une source de COPIE. Les Schichten réelles sont lues, et l'état d'envoi existe dans l'app (« Plan senden »), mais il n'était pas donné à la V2.

**Ce que la clé fait** (règle validée par COORD2, 22.12 06:38Z) :
- Schicht envoyée à chacune de ses personnes et inchangée depuis → « veröffentlichter Plan » ;
- pas envoyée, changée après l'envoi, une personne sans Akte, ou aucune personne → « Planentwurf » ;
- « Annahme » : aucune source ne la porte → jamais affirmée.
La règle d'envoi est celle de l'app (`waZelleGesendet` et `nichtGesendeteSchichten` de planSenden.js), non recopiée.

**Reste « nicht gelesen »** : lecture refusée, en échec ou venue du cache ; Rückblick (« ce que Josan savait ») : l'heure de réception n'est pas lue.
Aussi : Bezugszeit dans une semaine non lue (par exemple « 30 Tage ») : jamais « 0 Zeilen » à tort.
**N'entrent pas dans la liste** : Schicht storniert, Schicht sans heures lisibles, semaine non jugée.

**Limites connues** : la grille met de côté les personnes malades ou absentes, ce lecteur non : une Schicht dont une personne absente n'a pas reçu le plan se lit « Planentwurf ». Seules les semaines ouvertes par l'app sont jugées (horizon : paquet P7).

**Fichiers** : `src/lib/v2Zufuhr.js` (`v2PlanVersandLaden`, ajouté en fin de fichier) ; `src/modules/v2/ansicht/zeit/listeVersand1221.js` (nouveau) ; `src/modules/v2/ansicht/zeit/V2ZeitBand.jsx` : 3 lignes complétées en place, 0 ajoutée. Générés : `fichenIndex.json`, `schalterManifest.json`.
**Bancs** : `src/modules/v2/ansicht/zeit/__tests__/zeit-liste-versand-1221.test.jsx` (UTC et Europe/Berlin), avec le vrai planSenden.js.
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an**.
