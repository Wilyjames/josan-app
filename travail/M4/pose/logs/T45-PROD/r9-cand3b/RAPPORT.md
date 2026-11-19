# R9 cand3 / cand3b — staging seulement

Paquet vu par le navigateur après 18:50Z : index-CyImPxx5.js (cand3b). Avant : cand3 (index-DZIhRAk3.js).
Comptes : Administrator = r9-m6-1117 (profils Administrator, Einsatzleitung, Teamleiter). Mitarbeiter = r9-buero-1118 (« R9 Testperson », vue Mitarbeiter, 390).
Semaine de test : KW48 (23.11-29.11.26). Cas D : KW47 (aujourd'hui jeudi 19.11).
Partout : console d'erreurs vide, aucune réponse HTTP ≥400 (sauf 4×403, voir « Remarques »), scrollWidth = largeur (1280 et 390).
Captures : shots/.

## A — planung:bestaetigte_schicht_schutz_1119 : PASS (avec remarques)
- AN, 1280 : boîte « Bestätigte Schicht ändern? — R9 Testperson hat diese Schicht bestätigt. Trotzdem ändern? Die Person wird benachrichtigt. Montag 23.11. · 08:00-12:00 · R9-C3 Schutztest » (a3an-dialog-1280.png).
- « Abbrechen » : champ et base gardent le nom (a3an-abbrechen-1280.png).
- « Trotzdem ändern » : case vide en base ; cloche « Bestätigte Schicht geändert » (typ schicht_entfernt, kritisch) chez le MA (a5an-ma-glocke-390.png).
- Ligne grise « Schicht am Montag 23.11. geändert – nicht mehr für dich eingeplant · 08:00-12:00 · R9-C3 Schutztest » : visible APRÈS le renvoi du plan (a5an-ma-plan-390.png). Avant le renvoi, le MA voit encore l'ancienne Schicht « offen » (a4an-ma-plan-390.png).
- AN, 390 : même boîte, Abbrechen, Trotzdem (a3an-dialog-390.png, a3an-danach-390.png).
- AUS : pas de boîte, retrait immédiat (a3aus-danach-1280.png) ; après renvoi, la Schicht disparaît sans ligne grise (a8aus-ma-plan-390.png).
- Rejoué sur cand3b (R9-C3 Kontingent, lundi) : boîte, Abbrechen, Trotzdem, cloche : PASS (r2an-*.png).

## B — planung:vertrag_kontingent_1119
- B1 Minijob : PASS (rejoué sur cand3b). Contrat « Geringfügig 40 h » → « ⚠ 13,0 h / 9,2 h Vertrag (+41,3 %) — über dem Toleranzbereich 15 % » (b1-minijob-1280.png, b1-minijob-390.png). Le contrat passe avant le quota saisi (10 h).
- B2 sans contrat : PASS. Toast + pastille « Kein Vertrag hinterlegt — Wochenkontingent in den Stammdaten festlegen » (b2-1280.png). Section Stammdaten « Wochenkontingent ohne Vertrag », saisie 10 → enregistrée (b2-stamm-1280.png).
- B3 pile +15 % : PASS. « 11,5 h / 10,0 h Wochenkontingent (+15 %), im Toleranzbereich 15 % », pastille ambre sans ⚠ (b3-1280.png).
- B4 au-delà : PASS. Toast warn + pastille rouge « ⚠ 12,5 h / 10,0 h Wochenkontingent (+25 %) — über dem Toleranzbereich 15 % » (b4-1280.png).

## C — planung:vertrag_kontingent_sperre_1119
- Blocage : PASS. Boîte « Wochenkontingent überschreiten? … Einplanung gesperrt — Freigabe durch die Einsatzleitung nötig » ; Abbrechen → rien écrit (c2-el-abbr-dialog-1280.png).
- Déblocage par Einsatzleitung : PASS. « Für diese Woche freigeben » → posé ; 2e affectation même semaine sans question, toast « · von der Einsatzleitung für diese Woche freigegeben » (c3-el-frei-*.png). Administrator 390 : même chose (c4-admin-frei-dialog-390.png).
- Verlauf : ÉCHEC / non vérifiable. read_from["verlauf:ganz"] = "aus" en staging : rien n'est écrit. Écran Verlauf : « Keine Einträge für diese Auswahl. » (c5-verlauf-1280.png). Je n'ai pas touché cette clé.
- Compte sans le droit : non vérifiable. Seuls administrator, geschaeftsfuehrung, einsatzleiter ont schreiben.plan, et ce sont les trois qui ont le droit de déblocage. Teamleiter : « 🔒 Nur Lesen », champ désactivé (c1-teamleiter-1280.png).

## D — planung:tag_mit_personen_sichtbar_1119 (cand3b)
- Montage : Kasten « R9-C3 OhneZeit » KW47 ; jeudi rendu « personnes seules » par UPDATE SQL (heure et marque geplant retirées), vendredi normal. Remis ensuite.
- AUS : pas de carte jeudi ; Lage 14 Leute / 6 Baustellen ; Cockpit sans la Schicht (d-aus-*.png). PASS.
- AN grille : carte « ohne Uhrzeit · 7 fehlt · R9 Testperson », 31 → 32 cartes, 1280 et 390 (d-an-grille-*.png). Mais le texte est foncé et gras (rgb(28,32,39), normal), PAS gris italique.
- AN Lage : 15 Leute / 7 Baustellen (compte OK), mais la Baustelle est cachée sous « +1 weitere Baustelle » (6 max) : « ohne Uhrzeit » gris italique non vu.
- AN Cockpit : « R9-C3 OhneZeit » avec pastille rouge « ohne Uhrzeit » (d-an-cockpit-1280.png).
- Verdict : visible PASS ; « gris italique » ÉCHEC dans la grille, non vu dans Lage.

## Remarques
1. Après « Bestätigen » (toast « Schicht bestätigt ✓ », base : st=bestaetigt sous la clé 23.11-29.11.26_g1lkhu2), la carte du MA reste « offen », même après reconnexion (a6s-ma-plan-390.png).
2. Sous AUS, aucune cloche « Aus Schicht entfernt » n'est partie (la fiche dit le contraire). Sans doute la même cause que 1.
3. Texte de la cloche : « … Jemand anderes ist als „abgerechnet als“ eingetragen. » alors que la case a été vidée.
4. Dans la cellule, la longue pastille du quota écrase la colonne « Gemeldet als » (b3-1280.png).
5. 4×403 sur rpc/app_state_eigen_schreiben : causés par mes clics sur « Später einrichten » (accueil du compte MA). Ensuite j'ai seulement masqué cet accueil dans mon navigateur.

## Données de test
- KW48 : Kästen « R9-C3 Schutztest », « R9-C3 Minijob » (vide), « R9-C3 Kontingent » (R9 Testperson Di, Do, Fr, Sa, So 08:00-09:00), plus une ligne vide « (ohne Namen) » (fausse manœuvre).
- KW47 : « R9-C3 OhneZeit » (Do 22:00-23:00 R9 Testperson, Fr vide). schichten bed1279e… remise comme avant.
- Plan KW48 envoyé à 15 personnes de test VT2609 (P-VT2609-*) + R9 Testperson ; push_subscriptions staging = 0.
- Confirmations de R9 Testperson ; 3 cloches « Bestätigte Schicht geändert ».
- Contrats : R9-Testfiche et R9 Testperson → Minijob → « kein Vertrag ». Reste : weitere.vertragVerlauf.
- planKontingentH de R9 Testperson : 10, puis vidé ("").
- Mots de passe de r9-m6-1117 et r9-buero-1118 remplacés (en mémoire seulement).

## Clés
Avant : les 4 clés absentes. Après, relu : absentes (a=false, b=false, c=false, d=false). verlauf:ganz pas touché ("aus").

## Garde-fou
Un petit serveur local pour piloter Playwright a été refusé. Je ne l'ai pas contourné : j'ai écrit un script par étape.
