# Rapport du lot F5b — les comportements du chapitre 6 (13.12.2026)

Branche : `z1/f5b-module-1213`, partie de `z1/zwilling-fusion-1213` (4d17486fcb). Clé : `zwilling:modul_verhalten_1213`
(éteinte par défaut, je ne l'ai pas allumée). Clé éteinte, chaque écran est celui d'hier : aucun panneau, aucune lecture.
Fiche : `docs/schalter/zwilling-modul-verhalten-1213.md`. Liste engendrée : `docs/zwilling/MODULE-ETAPE5-1213.md`.

## Ce qui est fait (un commit par module)

| Module | Commit | Ce que fait le Zwilling |
|---|---|---|
| ① Bestätigung, écran wa | a362acda53 | relance à l'heure habituelle de réponse de chacun |
| ② Zeitbefund | d8bbebc087 | le check-in du téléphone et le LN entrent dans le rapprochement |
| ③ LN | 6e74f2e795 | contrôle avant envoi, Rücklauf prévu, LN attendus au Postfach |
| ④ Fuhrpark | 79b65813a5 | véhicule proposé d'après le plan, TÜV / Führerschein / Versicherung, Schaden |
| ⑤ Unterkunft | 51d957a251 | lit payé vide, capacité, réservation sans Schicht |
| ⑥ Fahrgemeinschaft | 2e30c9a367 | groupe refait après une Absage, les autres nommés, km |
| ⑦ Material | 305bbd1f09 | Mindestbestand prévu d'après le plan, retours dus |
| ⑧ Projekte, Projektierung | a637ce9d18 | enveloppe LV, Nachtrag à temps, besoin du Sicherungsplan |
| ⑨ Kraftstoff | 5cc00ebf83 | voir plus bas |
| ⑩a Monat, Quartal | 9142a1a004 | heures mesurées et prévues, aucun montant |
| ⑩b QM | 314184a49d | abweichungen, auditmappe, qmcockpit, ueberwachung, koord, todosall |
| ⑩c Gedächtnis, Leitung | 6aaeec31e0 | gfcockpit fait ; verlauf, speicher, diagnose, msgs, berichte en partie |
| ⑩d+e Personal, Geld | 6eff5746c1 | Personal : bestaetigungen, urlaubverw, stamm, dokumente, schulungen, psakleidung, medizinisch (date seule, rôles autorisés) — Geld : statzuord, statkosten, kosten, rentab, defizit, fzpostfach, fzfahrten, fzkosten |

Kraftstoff : le montant du trajet planifié ne se voit qu'à deux endroits :
- dans le Leitstand, pour le profil principal « kraftstoff » seulement ;
- dans la propre demande du Mitarbeiter.

Il n'apparaît ni dans la bande, ni dans la file, ni dans Josan, ni chez un autre profil, et n'a aucun lien avec la paie. Le Mitarbeiter ne justifie que l'écart au-dessus du seuil. Je n'ai pas touché « Dein Stand ».

Autres commits :
- 05688a5292 : moniteur 21:9. Au-delà de 1800 px, les lignes passent sur deux colonnes.
- 1a2b4d4c17 : tailles de texte sur l'échelle.
- e1fda7010b et eeaa962eb4 : correctifs de garde, détaillés plus bas.
- 16d44ba8fe : la fiche.

## Règles tenues

- **App.jsx** : 22520 lignes, aucune ligne ajoutée ni retirée. Les lignes 79, 5723, 5731, 5732 et 13065 sont modifiées, en couche F5B : `docs/tagesbericht/F5B-APP-PATCH.md` et `_patchStand.js`.
- **Écrans hôtes** : seulement des ajouts sur des lignes existantes. Chaque hôte garde le nombre de lignes de la base, et le banc le vérifie.
- **Fichiers non touchés** : `src/modules/lohn/**`, `AbwesenheitenView.jsx`, `styles.js`, `roles.js`, AuthGate, AssistentFrage. Aucun calcul de paie n'est changé, aucune clé n'est allumée, aucune migration.
- **Destinataires** : seulement le profil principal. Pas de file, pas de cloche.
- **Captures** : 2560, 1920, 1440 et 390, en clair et en sombre, relues. Débordement 0.

## Ce qui était rouge et que j'ai réparé

1. **b6bis-wa-leser-garde**, rouge à cause de mon module ① : WaErinnerung passe waState sans le lire. Je l'ai classé avec sa raison et j'ai recompté App.jsx (32 lignes). Commit e1fda7010b.
2. **QUESTIONS-COORDINATION-16-10**, des accents dans des commentaires JSX de GfCockpit : passés en ASCII. Commit e1fda7010b.
3. **r17-monat-ist**, ma ligne 5723 cassait l'épingle « {view==="monat"&&<MonatView » : le panneau devient une expression posée devant. Commit eeaa962eb4.
4. **w2-datenschicht**, carte engendrée en retard : relevée par `node scripts/echtzeit-karte.mjs`. Elle était déjà en retard à la base. Commit eeaa962eb4.
5. **design.schrift-einheitlich** : mes deux tailles hors échelle remplacées par des jetons. Commit 1a2b4d4c17.
6. **Bancs à épingles**, qui retirent déjà les ajouts étrangers. Chacun ne retire maintenant que mon ajout, et la garde reste intacte :
   - entete-alle-1058-c, lexoffice-tab-1212 ;
   - _1208-speicher, e1-msgs-gleicher-text, _design-stamm-5 ;
   - diagnose-register-projektion-lecteurs (chemin épinglé avec sa raison).
7. **modul-verhalten-1213 (fix 5)** : il attend maintenant que App.jsx contienne la couche F5B une fois, et que seule abwesenheiten reste à faire, au lieu de toutes les vues. Justifié dans le commit du module ①.

## Résultats du passage final

Bancs lancés : les 1706 fichiers qui citent App.jsx, plus le Zwilling, plus le design.

| Fuseau | Tests en échec | Tests verts |
|---|---|---|
| UTC | 7 | 17 889 |
| Europe/Berlin | 7 | 18 054 |

Deux de ces échecs étaient à moi (r17, w2) et sont réparés depuis (eeaa962eb4). Leurs bancs, relancés : 141 verts, et 103 verts dans les deux fuseaux.

## Ce qui reste rouge, et pourquoi

Ils sont tous rouges de la même façon sur la base 4d17486fcb (vérifié dans un worktree de la base) :
- design.klassen-existieren
- design.schrift-einheitlich : plus aucune entrée de plus qu'à la base
- s6-kette-erfahrung
- audit2-f2-kein-nacktes-lazy
- banc-spielen et tl-antraege-schirm (le fichier entier tombe)
- interaktion.invalidation-clefs

Pour interaction.invalidation-clefs, la racine de requête « zwilling » n'a pas d'invalidation ciblée. C'était déjà signalé à la base (fix 5) ; mes panneaux ajoutent des lecteurs à la même entrée. À trancher par Z1 : une invalidation ciblée de « zwilling », ou les clés des modules.

## Ce qui reste « geplant », et pourquoi

C'est dit honnêtement dans le registre, avec la part manquante en `codiert: false` :
- **plan, antr, finanzen, bilanz, cockpit** : hôtes dans App.jsx, pas faits dans ce lot.
- **abwesenheiten** : sous la garde de la paie, consigne respectée.
- **todos** : règle prête, pas montée.
- **ziele** : il n'y a aucun Ist mesuré.
- **dokumentation, datencenter** : pas de lien lisible entre un document et son objet.
- **notation** : c'est une évaluation de personnes, je n'y ai rien ajouté.
- **verlauf, speicher** : « rückgängig » n'est pas codé.
- **diagnose** : aucune prévision n'est enregistrée, donc on ne peut pas la comparer.
- **msgs** : aucune porte de l'écran ne crée de tâche.
- **berichte** : le Tagesbericht pré-rempli dépend du module tagesbericht, hors lot.
