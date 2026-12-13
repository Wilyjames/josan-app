# Rapport J2 — Josan lit tout (13.12.2026)

Branche `z1/j2-josan-1213` (partie de `z1/zwilling-fusion-1213`, 43fec33572). Commits : f1eb6e1f21, 6dd44fb750, ed0b303533, plus celui de ce rapport.
Rien n'a été touché dans les parties de josan-voll2 (Aufträge, gestes, « Was wäre wenn », prévisions). Paie, App.jsx et AssistentFrage.jsx : aucune ligne changée. Aucune clé allumée, aucune migration.

## 1. Ce qui était faux (trouvé en exécutant)

Le banc exécute chacun des 66 domaines sur des sources réalistes. Il vérifie trois choses :
- ① la réponse est lue ;
- ② une source vide change la réponse (preuve qu'il n'y a pas de texte fixe) ;
- ③ sans source, la réponse dit « nicht gelesen ».

Il vérifie aussi les droits avec les vrais menus. Sur 66 domaines, **2 ne lisaient pas vraiment** :

| domaine | faute | correction |
|---|---|---|
| `kf_lohn_pruefung` | Sans la file lue : « nichts offen, soweit gelesen » (faux « rien ») et la liste des 17 Anomaliearten donnée comme lue (texte fixe, `gemessen: true`). | Sans file : « noch nicht gelesen ». Le catalogue reste (savoir fixe), marqué non lu. `gruppe-kaufmaennisch.js`, fonction `leserLohnPruefung`, f1eb6e1f21. |
| `postfach` | Avec le plan seul : « 2 Baustellen-Akten im Postfach » ; les Pflichtangaben et les statuts non lus étaient tus. | La limite dit ce qui n'est pas lu. `gruppe-ressourcen.js`, fonction `lesePostfach`, f1eb6e1f21. |

Ces deux corrections sont sous la clé déjà allumée `josan:wissen_voll_1213`. Elles sont sûres : elles remplacent un faux « rien » par « nicht gelesen », sans autre changement. Les bancs les prouvent (`j2-domaenen-abdeckung.test.js`, bloc « corrections ») et les bancs des groupes restent verts.

## 2. Les 66 domaines vérifiés un par un

Banc : `src/lib/assistent/wissen/__tests__/j2-domaenen-abdeckung.test.js` (monde : `j2-welten.js`). Pour chaque ligne, ①, ② et ③ sont verts dans les deux fuseaux. La colonne « source vidée / retirée » indique ce que le banc change.

| groupe | domaines (source vidée / retirée) | résultat |
|---|---|---|
| zwilling (9) | `zwilling_stundenkette` (lnState / zwillingSoll), `zwilling_vorausblick` (Ablauf-Kontrolle / + plan), `zwilling_mein_offen` (file, Mein Zwilling, Abläufe), `zwilling_regler`, `zwilling_erfahrung`, `zwilling_ketten`, `zwilling_netz`, `zwilling_bilanz`, `zwilling_diagnose` | tous lisent. Le diagnostic dit « 0 gelesen » et « Wochenplan: nicht gelesen » partie par partie : c'est voulu. |
| betrieb (19) | `meine_schicht`, `meine_antraege`, `schichten_unbesetzt`, `schichten_problem`, `bestaetigung`, `zeitbefund`, `zeitmeldung`, `durchfuehrung`, `bautagebuch`, `mein_tagesbericht`, `abteilungsberichte`, `abwesenheit`, `antraege_sonstige`, `aufgaben`, `entscheidungsliste`, `einsatzsteuerung`, `nachrichten`, `benachrichtigungen`, `wochenplan` | tous lisent |
| ressourcen (23) | `fuhrpark_fahrzeuge`, `fuhrpark_zuordnung`, `fuhrpark_tuev`, `fuhrpark_anfragen`, `fuhrpark_fuehrerschein`, `kraftstoff_anfragen`, `kraftstoff_belege`, `kraftstoff_plausibel`, `unterkunft_betten`, `unterkunft_fehlt`, `fahrgemeinschaft`, `material_bestand`, `material_nachbestellung`, `material_ausgabe`, `dokumente_ablauf`, `dokument_auffaelligkeiten`, `postfach`, `pflicht_vor_einsatz`, `qualifikationen`, `stamm_mitarbeiter`, `stamm_funktionen`, `stamm_baustellen`, `stamm_kunden` | tous lisent. `postfach` est corrigé (§1). `qualifikationen` répond en partie avec `maNichtPlanbar` et dit déjà « Die einzelnen Scheine … noch nicht gelesen ». |
| kaufmännisch (15) | `kf_projekte`, `kf_nachtraege`, `kf_projektierung`, `kf_anforderungen`, `kf_ln`, `kf_ln_postfach`, `kf_ln_pruefscore`, `kf_monatsabschluss`, `kf_lohn_pruefung`, `kf_kennzahlen`, `kf_notation`, `kf_audit_probe`, `kf_qm`, `kf_verlauf`, `kf_rechnungen` | tous lisent. `kf_lohn_pruefung` est corrigé (§1). |

Pour chaque domaine, la réponse ne contient ni montant, ni « € », ni motif de santé, ni nom de paie, ni `undefined`.

**Droits.** Le banc utilise les vrais menus (`roles.js`, 15 profils de `DISPO_ALLOW`) et le Mitarbeiter (drole null + sa personne). Pour chaque profil et chaque domaine :
- vue au menu : le domaine répond ;
- vue absente : refus `kein_recht`, aucun lecteur appelé.

Le Mitarbeiter n'a que les domaines « soi-même » (`ansicht: null`). Sans profil ni personne : rien. **Aucune fuite trouvée.**

## 3. Nouveau : Josan lit la chaîne de l'heure — clé neuve `josan:wissen_kette_1213` (AUS)

J'ai choisi une clé neuve, car la reconnaissance change des réponses d'aujourd'hui. Par exemple, « Welche Bedingungen blockieren Stunden? » allait à `zeitbefund`, à tort. Fiche : `docs/schalter/josan-wissen-kette-1213.md`. Code : `src/lib/assistent/wissen/gruppe-zwilling-kette.js`. Branchement : `stellen.js` (`aktiveDomaenen`) et deux lignes remplacées dans `faktenraum.js` (import, Relais).

**AUS = exactement hier.** Ce sont les 66 domaines d'hier. Le banc ① de `j2-kette.test.js` le prouve : « Wie steht mein Regelkreis? » répond toujours « nicht erkannt ».

**AN**, avec les calculs des modules du Zwilling (aucun n'est refait) et aucune source neuve (`zwillingSoll`, `zwillingRegler`, plan, LN, file) :

- **`kette_engpass`** (gfcockpit) — « Was ist der Engpass? » répond avec le maillon, ses heures perdues, l'Ist en heures et en %, le Soll et sa source, les Baustellen, les conditions et le profil titulaire.
- **`kette_glieder`** (gfcockpit) — « Soll und Ist der Kette? » répond pour les 7 maillons : mesurés, ou « nicht gemessen ».
- **`kette_bedingungen`** (gfcockpit) — les 8 conditions, en heures planifiées bloquées (chaque heure comptée une fois) ou en Fälle.
- **`mein_regelkreis`** (lage, 15 profils) — reprend l'étape 4 (`profilRegelkreis` sur `kompassFuerProfil`) :
  - les objectifs du ch. 11 : « Im Soll », « Rot », « Nicht gemessen » ou « Noch nicht messbar » ;
  - la file, les 3 actions triées par heures libérées, le poids (`profilGewicht`) ;
  - pour la Leitung, « Sind alle Regelkreise grün? » répond pour les 15 profils, sans fait protégé.
- **`kette_warum`** — « Warum ist X rot? », où X peut être :
  - un maillon : réponse en heures, perdues au passage ;
  - un maillon tenu par le profil qui demande (Einsatzleitung → Bestätigt) : sa boucle répond ;
  - une condition ;
  - un objectif du profil ;
  - un objectif du Regler : Ist %, Soll %.
- **Objectifs reconnus par leurs mots** (`ZIEL_WORTE`, 15 profils) — une question sans domaine, ou avec un domaine refusé à ce profil, va à sa boucle. Exemples : « Hat jeder eine Fahrt? », « Welche Belege sind nicht an Lexoffice gesendet? », « Gibt es Stunden außerhalb des LV? ».

**Garde-fous :**
- Chaîne sans Soll lu, sans plan, ou clé `zwilling:stundenkette_1213` éteinte : « noch nicht gelesen ».
- Regelkreis sans `zwilling:profil_regelkreis_1213` ni `zwilling:raccord_7_1213` : « noch nicht eingeschaltet ».
- File non lue : jamais « im Soll ».
- Fait protégé : son texte ne sort jamais ; il n'est pas compté dans la vue de tous les profils.
- Droits : la chaîne pour la vue gfcockpit seulement (Geschäftsführung, Administrator, QM) ; aucun domaine de la chaîne pour le Mitarbeiter.

## 4. Questions courantes couvertes (ch. 11)

Sonde exécutée par `frageStellen` sur environ 75 questions des 15 profils. Avant J2, 34 répondaient « nicht erkannt », dont 14 « Wie steht mein Regelkreis? ». Clé AN : **0 « nicht erkannt »** (banc ⑥ de `j2-kette.test.js`).

Exemples :
- « Was ist der Engpass? », « Warum ist Nachgewiesen rot? », « Sind alle Regelkreise grün? », « Was soll ich zuerst tun? », « Wie werden die LV-Hüllen verbraucht? » ;
- « Welche Ablaufschritte sind verspätet? », « Gibt es Konten ohne Personalakte? », « Hat jeder Schalter eine Fiche? » ;
- « Welche Belege sind nicht an Lexoffice gesendet? », « Welche Anfragen sind blockiert? », « Welche Schäden sind offen? », « Welches Mietmaterial ist verspätet? » ;
- « Sind die Buchungen angepasst? », « Hat jeder eine Fahrt? », « Welche Gruppe hat keinen Fahrer? », « Welche Wirksamkeit ist zu prüfen? », « Wie ist die Wirtschaftlichkeit der Baustellen? », « Welche Befunde sind offen? ».

Mal orientées hier et désormais justes :
- « Welche Bedingungen blockieren Stunden? » et « Wie viele Stunden sind blockiert? » allaient à `zeitbefund` ;
- « Soll und Ist der Kette? » allait à `zwilling_ketten` ;
- « Warum ist Bestätigt rot? » allait à `bestaetigung` ;
- « Gibt es Stunden außerhalb des LV? » était refusée au Projektmanager.

## 5. Bancs et résultats

- `src/lib/assistent/wissen/__tests__/j2-domaenen-abdeckung.test.js` : 66 domaines × 3, 15 profils + Mitarbeiter, corrections.
- `src/lib/assistent/wissen/__tests__/j2-kette.test.js` : AUS, forme, chiffres exacts de la chaîne, Warum, Regelkreis, nicht gelesen, droits, questions courantes.
- `src/lib/assistent/wissen/__tests__/j2-welten.js` : le monde inventé, partagé par les bancs.
- `src/modules/assistent/__tests__/j2-kette-formulierung.test.js` : mise en page « wissen », aucune source neuve, AssistentFrage sans trace de la clé, scène.
- **Suite entière de l'assistant** (`src/lib/assistent` + `src/modules/assistent`, hors navigateur) : **84 fichiers, 1684/1684 en UTC, 1684/1684 en Europe/Berlin.** Avant J2 : 1587/1587 dans les deux fuseaux (assistant + zwilling).
- **Captures.** Scène `src/modules/assistent/__tests__/browser/josan-voll.html?kette=1`, vrai `AssistentFrage` sous la vraie feuille. 8 questions (Engpass, Glieder, Bedingungen, Warum, Regelkreis, alle Regelkreise, Fahrgemeinschaft, Einsatzleitung-Warum) :
  - 390 px clair et sombre, 1440 px clair et sombre ;
  - 28 captures relues ;
  - aucun débordement (`scrollWidth` = largeur), aucune erreur de console ;
  - deux retouches vues et faites (« Baustelle Baustelle Muster », « dein Regelkreis: Mein Regelkreis »).

## 6. Exigence « ultra premium » (message de Z1, 13.12)

J'ai repris les textes des réponses de la chaîne contre la règle mise à jour (`REGLES-SESSIONS.md`) :
- **Têtes** : le chiffre clé d'abord, une phrase courte. Exemples : « Engpass: 5. Nachgewiesen — 30 Std. von 30 Std. Lücke », « Mein Regelkreis: 0 von 3 Zielen rot; deine Liste: 5 Fälle, ≈ 32 Std. (geschätzt) blockiert ». Le profil et son maillon passent en première ligne.
- **Plus de répétitions creuses** :
  - les conditions vertes tiennent en une ligne (« Grün: Kraftstoff, System ») au lieu de six lignes « Grün · … nichts offen » ;
  - les profils verts, en une ligne au lieu de sept ;
  - les maillons non mesurés, en une ligne (« Nicht gemessen: 4. Durchgeführt, 6. Freigegeben, 7. Bilanz ») ;
  - « nicht in Stunden messbar » et « (geschätzt) » sont dits une seule fois, dans la limite ; le « ≈ » marque l'estimation sur chaque ligne ;
  - « zuständig » n'apparaît plus deux fois dans l'Engpass.
- **Action principale** : le bouton « … öffnen » mène à l'écran qui porte la réponse (Kette der Stunde, Mein Regelkreis).
- **États vide et échec** : « noch nicht gelesen », « noch nicht eingeschaltet », « nicht gemessen ». Aucun zéro inventé.
- **Captures** : 28 captures refaites et relues après chaque retouche (390 et 1440 px, clair et sombre). Aucun débordement, aucune erreur de console.

La mise en page elle-même (bloc « Fakten », taille des lignes, boutons) est celle d'`AssistentFrage.jsx`, commune à tous les domaines. Ce fichier est interdit d'ajout pour J2 : je ne l'ai pas touché. Un vrai rendu « carte à chiffres » des réponses de Josan demanderait un lot qui a le droit de modifier cet écran.

## 7. Ce qui reste

- `josan:wissen_kette_1213` est **éteinte** : à allumer par Z1 avec `zwilling:stundenkette_1213` et `zwilling:profil_regelkreis_1213` (ou `zwilling:raccord_7_1213`). Sans elles, Josan dit honnêtement « nicht gelesen » ou « nicht eingeschaltet ».
- La chaîne est réservée à la vue `gfcockpit`, comme l'écran « Kette der Stunde ». Les autres profils voient leur maillon par « Mein Regelkreis » (heures de leur file), pas en heures du plan. Élargir ce droit serait une décision de la propriétaire.
- Les maillons 4 (Durchgeführt, sans Durchführung chargée), 6 (Freigegeben) et 7 (Bilanz) restent « nicht gemessen » : `stundenKette.wocheMessen` ne les mesure pas. Ce n'est pas du ressort de Josan.
- Trois objectifs du ch. 11 restent « noch nicht messbar », par exemple « Schaden », « Wirtschaftlichkeit », « Schalter mit Fiche » : aucune règle de la file ne les mesure.
- Restent hors du « nicht erkannt » mais pas encore au bon domaine :
  - « Gibt es Fehler im Diagnose? » (Administrator) va à la famille `was_fehlt` ;
  - « Welche Schichten haben keine Einweisung? » (Einsatzleitung) va à `wochenplan`.
