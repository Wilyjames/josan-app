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

## Tour 2 (13.12.2026, base origin/z1/zwilling-fusion-1213)

Un commit par point, bancs UTC + Berlin verts à chaque sha, poussés sur z1/f5b-module-1213 :
- **9246482606** — invalidation ciblée : plus aucune lecture sous la racine « zwilling » ; les lectures vivent sous les racines que leurs écrivains invalident déjà (bestaetigung, ln, antraege).
- **464bf5f7ca** — todos (règle montée), msgs (porte message → tâche), berichte (Tagesbericht prérempli).
- **a0ddd2440b** — verlauf : rückgängig là où l'acte a un inverse sûr ; diagnose : la prévision est enregistrée (la première ne change jamais) ; ziele : Ist mesuré (MESURE ne publie pas d'Ist par Koordination-Ziel, rien n'est doublé).
- **9752217967** — dokumentation/datencenter : lien document → objet ; Krankmeldung → remplacement (sans contenu de santé) ; Arbeitsunfall → alarme à la GF.
- **aae91a88f6** — KettenZwillingPanel retiré de GfCockpit : une seule chaîne, le GfKette de HF3 ; gfcockpit rendu à HF3 dans le registre.
- **16f992bc92** — couche App F5B (App.jsx 22520 lignes, lignes modifiées seulement, `_patchStand` + `F5B-APP-PATCH.md`, aucune mention de `verhalten/` : relais `src/modules/zwillingRegler/f5bAppHosts.js`) ; pièces HF3 (Ersatz nach Wirkung dans plan et cockpit, WaErinnerung en tête de WhatsAppExport) ; antr, finanzen, bilanz, cockpit faits.
- **(ce commit)** — `state:zwilling-vorhersage` fermée au serveur : migration additive `20261213710000` (écriture sonder.vollzugriff, lecture ansicht.diagnose ou sonder.vollzugriff, trigger trg_19v : une semaine figée n'est jamais réécrite, même par la Leitung) ; inverse sans DELETE (`supabase/rollback/…_inverse.sql`) ; vertretung-pglite à jour ; banc `vorhersage-schliessen-1213`.

Limites du tour 2 :
- La migration serveur Ersatz de HF3 (640300) n'est pas sur cette branche : d'ici sa fusion le panneau Ersatz affiche le refus en allemand, jamais un faux classement.
- wa : mon entrée `bestaetigung_erinnerung` et `wa_erinnerung` de HF3 font doublon à la fusion — n'en garder qu'une.
- L'inverse SQL laisse la ligne d'écriture (la retirer demanderait un DELETE dans la config de droits) ; la fenêtre des 52 semaines du client laisse sortir la plus ancienne semaine.
- Le banc d'hygiène qui compte les triggers d'app_state passe de 129 à 130, commentaire daté et assertion sur trg_19v.

## Ce qui reste « geplant », et pourquoi

C'est dit honnêtement dans le registre, avec la part manquante en `codiert: false` :
- **plan** : « Wirkung jeder Änderung vor dem Speichern » (le Wochenplan enregistre cellule par cellule, sans aperçu).
- **abwesenheiten** : sous la garde de la paie, consigne respectée (entrée tenue par t2, ligne 202).
- **berichte** : ~~le Ist du check-in n'est pas codé~~ — codé au tour 3 (b6ee6950ed).
- **dokumentation** : les Leitfäden ne sont pas codés.
- **notation**, **speicher**, **gfcockpit**, **plan_wirkung_vor_speichern** : tenus par t2 (ligne 202) — je n'y touche pas.

## Tour 3 (13.12.2026) — lignes du tableau final de C

Un sha par ligne, bancs UTC + Berlin verts, captures 390/1440/1920/2560 regardées :
- **e533ffd3be** — ligne 120 : `leerstaende()` (lit vide, réservation sans poste) exportée de unterkunftZwilling.js, signature transmise à N4 et HF4.
- **b6ee6950ed** — ligne 108 : Tagesbericht prérempli avec les Ist-Zeiten et le check-in (tagesberichtQuellen.js).
- **4cc6cf1313** puis **a0e4da709f** — ligne 104 : Aushang vor Schicht, puis les Unterweisungen du team-chat mesurées par la RPC additive `team_unterweisung_offen_buero()` (migration 20261213730800, inverse qui n'efface rien ; t6 : conforme).
- **22df5ce740**, **4b9b86aadb** — ligne 85 : listes rangées par heures en jeu (UnbestaetigtBoard, LnPostfach).
- **9396c64ec9** — ligne 373 : l'effet d'une absence (heures, LN, Fahrt, Bett) dans l'Ersatz, sans contenu d'absence ; grille 2 colonnes pour 4 tuiles et plus sous 640 px.
- Lignes 172 et 376 : faites par observation, acceptées par Z1 et C.
- **fa274cb771**, **f59883f630**, **e06d4f65a4**, **cdc541b996** — ligne 7 : la matrice des douze capacités vérifiée (docs/zwilling/FAEHIGKEITEN-1213.md, `--check` au banc). Antworten = ½ sur les écrans à bande. Le plan passe à 10 capacités (Ablauf ①–④, Auffälligkeiten sur la médiane de 8 semaines). La capacité 9 « Handeln » a son mécanisme (clé zwilling:band_handeln_1213, AUS) mais 0 écran tant qu'aucune action n'est reliée.
- **3d8eff70b4** — ligne 201 : « Was wäre wenn? » sur 56 des 63 écrans à bande, par le simulateur partagé leitstand/simulator.js (clé zwilling:was_waere_ueberall_1213, AUS). 7 écrans ne sont pas concernés : lohn×4, notation, verlauf, speicher.

## Tour 4 (13.12.2026) — vraies actions de bande sous la seule main

Règles de Z1 : écriture de module existante, inverse sûr, sans effet sur une personne, niveau ≥ 3 de la ligne du catalogue telle qu'elle est, jamais une ligne eig=true, ni paie ni absence ni santé.
- **08ce3de9e6**, **3c82422c01** (message erroné, rectifié dans **bd0eef5544**), **bd0eef5544** — ① ln_unterschrift_fehlt → ebf8ef5cfe, migration 20261213740400 (renumérotée depuis 740200, pris par HF2). Pas d'envoi si une Glocke de même id existe. La trace Rückgängig dit à l'écran qu'un push déjà affiché ne se rappelle pas.
- **77c775af5d** — ② ln_fehlt → ba5bb34441, migration 20261213740500 (inverse sans suppression). Première demande seulement, Mahnung exclue. Relais dans useLnManagement, parce que LnManagementView est gelé octet pour octet.
- **71d80c4b74** — porte vorhersageRepository.festhalten inscrite au Gate Sweep, chaîne LAUF 4 régénérée.
- **498f3407a6** — lecteurs state:wa AppZwilling.jsx et planZwilling.js classés au banc b6bis.
- **0d56792331** — fusion de la tête z1/zwilling-fusion-1213, sans rebase.

Rouges préexistants, identiques à la tête de fusion :
- 11 tests zwillingRegler dans 8 fichiers, dont modul-band ⑧ : gfcockpit passé « fait » par t2 ;
- lauf4 kontrollen ⑦ (bestaetigungRepository.zeileEntfernt) ;
- la fiche FAKTEN de notationRepository.faktVorschlagen (lot Q2) manque. J'ai demandé à Z1 qui l'écrit.
