# concept:v2_krise_echt_1219

**Profil** : Disposition, Einsatzleitung, Bauleitung, Geschäftsführung (Büroprofile) — im V2-Krisenbildschirm unter der heutigen Ansicht die Lage „16:40“ auf einem **echten, gespeicherten Entscheidungsdossier**: was schon erreicht ist, was offen ist, was der Rückzug jetzt bedeutet, die Chronik dieser Entscheidung und die Belastungsprobe auf den gespeicherten Annahmen. Nur lesen: nichts wird gebucht, angefragt oder gesendet. Mitarbeiter sehen nichts davon (kein Büroprofil → kein Aufruf).

**Clé** : `read_from["concept:v2_krise_echt_1219"]` = "an" (AUS par défaut), client seulement. Lit les dossiers par `zwilling_entscheidungen_lesen` (R6) : n'affiche un dossier qu'avec `concept:v2_dossier_1218` AN (sinon « Entscheidungsdossiers sind aus: nicht gelesen »). **Indépendante des clés d'exercice** (`concept:v2_krise_voll_1218`, finition…) : elles restent éteintes ; AN ici ne charge ni `kriseWelt` ni un prix d'exemple.
**Empfehlung: an** — dès que `concept:v2_dossier_1218` est AN et qu'un premier dossier réel a été relu par la direction (ordre COORD) ; les montants restent « Preis nicht festgelegt » tant que la décision prix (D3) n'est pas prise.

**Rückweg** : clé absente, illisible ou ≠ "an" → `kriseEchtDazu(el)` rend `el` lui-même (même objet) ; `kriseVollDazu(el)` rend donc l'élément d'hier (exercice éteint) ou, exercice AN, exactement l'écran d'exercice d'hier ; `KriseEcht1640.jsx` n'est jamais chargé (import à la demande). Aucune écriture, aucune migration : rien à défaire.

**Ce que fait la clé AN** (K-KRISE-ECHT, inventaire compte 3 l.51 ; concept §9.4-9.6, §14.4) :
- ① **16:40 sur le réel (§9.6)** : un titre selon la phase du dossier et l'ordre de la Vernetzung lu par jointure (« Entscheidung offen: 3 Optionen … », « Entschieden: … — Auftrag wartet auf ein Ja », « … Ausführung gescheitert ») ; trois colonnes **Schon erreicht** (gespeichert am …, entschieden, ausgeführt am …), **Offen** (entscheiden, Ja geben, Einspruchsfrist bis …, hypothèses de l'option à confirmer, sources non lues à la création), **Rückzug jetzt** (verwerfen sans rien reprendre ; Nein/Einspruch avant l'exécution ; après exécution : seulement une nouvelle opération).
- ② **double coût** : « Seit der ersten Entscheidung » et « Jetzt noch vermeidbar » — tous deux **« Preis nicht festgelegt »** ; jamais un montant, jamais « 0 € », jamais le 470 € du mandat ni un prix d'exemple.
- ③ **chronologie (§9.5)** : les horaires réels (création, décision et son effet, ordre, fin de l'Einspruchsfrist, exécution, retour) en **TT.MM.JJJJ HH:MM**, heure de Berlin, du plus ancien au plus récent ; jamais qui (aucun compte).
- ④ **épreuve (§9.4)** : chaque hypothèse enregistrée d'une option → « Fällt weg: … → „Option“ gilt nicht mehr » (option choisie : « Rückzug prüfen oder neu entscheiden ») ; sans hypothèse : « Keine Annahmen im Dossier gespeichert: Belastungsprobe nicht möglich. »
- ⑤ **reprise partielle (§14.4)** : un ordre en échec ne se rejoue pas (« ein neues Dossier, kein zweiter Versuch desselben Auftrags ») ; ordre absent de la lecture → « Stand des Auftrags nicht gelesen », jamais un état deviné.
- ⑥ **aucun id technique** : ni id de dossier, d'option, de compte ou d'ordre ; une option sans nom lisible = « Option n » ; jusqu'à 5 dossiers choisissables par leur date (« Dossier vom TT.MM.JJJJ HH:MM »).
- ⑦ **garde** : la lecture passe TOUJOURS la garde du bureau (`zwillingBuero`) — sans profil du bureau, aucun appel (« nicht freigegeben ») ; échec → « Dossiers nicht gelesen ».

Banc : `src/modules/v2/ansicht/kriseEcht/__tests__/krise-echt-1219.test.jsx` (15 cas, UTC et Europe/Berlin, sous la garde de paie).

**Fichiers** : `src/modules/v2/ansicht/kriseEcht/kriseEcht1219.js` (brique pure, nouveau), `KriseEcht1640.jsx` (écran, nouveau), `kriseEchtHost.jsx` (relais faul, nouveau) ; dans `krise/Krise1640.jsx`, trois lignes complétées (l'import sur la ligne de `kriseVollAn`, les deux retours de `kriseVollDazu`), aucune ligne ajoutée ; `V2Krise.jsx` intouché.

**Valeurs par défaut posées (eingestellt)** :
| Valeur | Défaut | Source |
|---|---|---|
| Montants (coût initial, coût évitable, repli) | « Preis nicht festgelegt » | décision prix D3 non prise (inventaire compte 3 l.51) |
| Dossier montré | le plus récent qui n'est pas verworfen, parmi les 5 derniers | `zwilling_entscheidungen_lesen` (ordre `erstellt_am desc`) |
| Heure affichée | Europe/Berlin, TT.MM.JJJJ HH:MM | `ausfuehrung/stand.js zeitBerlin(…, true)` |

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne touche la paie ni un projet (une option de paie n'est jamais stockée : `speicher.js istLohn`).
