# LAUF 4 · K6A : les jours 03.12 et 04.12 repris du lot K6 (réquisition du 12.10)

Clause 548 : la session était ouverte sur claude-fable-5 ; Wilfrid l'a basculée sur claude-sonnet-5 au menu (confirmé par `get_session`, `user_switched_model`) avant ce complément — réglé, rien à reprendre pour le modèle.
Branche `lauf4-k6a-tage`, partie de `origin/v2-socle` (9ca2f1ef2) ; deux fichiers touchés, et eux seuls : `drehbuch/2026-12-03.v3.json` (87e0ffa7e) et `2026-12-04.v3.json` (52ebc99c0). La passe est celle du 09.12 de K6 (c9d659a29), jugée au code d'aujourd'hui (clause 546).

1. **Erwartet (liste K11)** : les 219 renvois retirés — 03.12 : 126 WRONG ACTOR + 29 STALE V/CAS sur des « ok » ; 04.12 : 51 + 11 + 2 CLOSED MONTH, et DOUBLE CLICK/IDEMPOTENCE dégagés du refus `lohn-freigeben-doppelt` (R2 : l'attendu juste). Les 4 WRONG ACTOR des refus d'un autre motif (TÜV, document, Klärung, 30 minutes) dégagés plutôt qu'une base inventée, comme au gabarit.
2. **Recettes** : 185 gestes à porte reçoivent `rezept.schirm` + `rezept.schritte` (126 + 59), ancres lues dans le code (`wochenplan.karte`/`.btn-addp`, `bestaetigung.ja`, `.checkin-btn`, `df.durchgefuehrt`, `kraftstoff.anfrage.annehmen`, `buero-erfassung-tag`, `verwaltung.dokument-speichern`…) ; les 10 refus portent leur ancre d'action, deux motifs recopiés de la porte (`lohnDokumentSperrText`, `lohnKlaerungSperrText`).
3. **Schirm** : 60 hors inventaire ramenés aux vues réelles — cloche vers l'accueil du profil (gabarit), radar → fzliste, akte → dokumente, P5 `datencenter-*` → « datencenter › volet », ma-dokument/ma-tutorial sous `ma-tab:heute`.
4. **Konto** : 93 lecteurs mitarbeiter nommés par `eingabe.maId` ; le Sakra est m01 (datensatz.json#sakra), les Nachweise « homme par homme » lisent m01. **Renommages signés** : aucun ancien nom dans ces deux fichiers, aucun maId hors m01-m15.
5. **Le juge** : 03.12 → 191/198 jouables, 04.12 → 117/124, `geste-schema` 0 faute. Les 7 non jouables de chaque jour vivent dans `<jour>.deckung.json` (K10/K11) et `.stoerung.json` (K7) — hors de ce lot, à signaler à leurs écrivains : essais interdits sans ancre ni `eingabe.basis`.

Réserve : les pas des familles sans ancre posée (klaerung, zuordnung, kfz-kosten) s'appuient sur des sélecteurs CSS réels mais grossiers ; à affiner quand K9/M3 joue à blanc.
