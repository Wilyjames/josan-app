# concept:v2_dossier_phasen_1220 — V2 · Entscheidungen: Lebenszyklus je Dossier (14 Stationen) (n°105, lot 13, compte 3, 20.12.2026)

**Clé** : `read_from["concept:v2_dossier_phasen_1220"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_dossier_1218` (le dossier
stocké) ; affichée dans l'écran d'exécution (`concept:v2_ausfuehrung_1218`). Lue par le client (`src/modules/v2/dossier/speicher.js`,
`phasenAn`) ET par le serveur (RPC du journal, migration écrite).

**Retour** : concept §14.2 « Cycle de vie » : Exercice → Variante enregistrée → Décision proposée → Autorisation obtenue (ou Refusée /
expirée) → Revalidation → Changement détecté → Nouvelle décision → En exécution → Partielle / À reprendre / Exécutée → Résultat vérifié
→ Clôture ou correction. Le serveur ne stockait que 3 phases (gespeichert, entschieden, verworfen).

**Ce que fait la clé** : chaque dossier de l'écran « Ausführung der Entscheidungen » gagne la ligne
« Lebenszyklus: <Station> · als Nächstes möglich: … ». La station vient des données stockées (phase du dossier, statut de l'ordre de la
Vernetzung lu par jointure, mesures G3) et, si la migration est posée, du **journal des passages** (append-only) : une note ne l'emporte
que si elle prolonge ce que disent les données ; sinon « Journal passt nicht zu den gespeicherten Daten: Stand aus den Daten ».
Une note (`phaseNotieren`) ne suit qu'une flèche du schéma, sans texte libre ; le serveur pose qui (auth.uid) et quand.
Journal absent (migration non posée) : « Journal: nicht gespeichert » — le cycle déduit reste juste.
Performance : clé AUS = aucune lecture ; AN = UNE lecture du journal au chargement de l'écran (avec la liste), pas une par ligne.

**Profil** : celui de l'écran d'exécution (Geschäftsführung, Einsatzleitung ; garde Büro au serveur).

**Empfehlung: aus** tant que la migration n'est pas posée (BESOIN COORD2) ; ensuite **an**.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant, aucun nom, aucun motif d'absence, aucun texte libre dans le journal.

## À allumer avec
`concept:v2_dossier_1218`, `concept:v2_ausfuehrung_1218`.

## Migration (écrite, jamais posée par le lot) — BESOIN COORD2
`docs/plan-1217/compte3/besoins/concept-v2-dossier-phasen-1220.sql` et `…_inverse.sql` : table `public.zwilling_entscheidung_phasen`
(entscheidung_id, von, nach, wer, am ; RLS, aucun droit client), RPC `zwilling_entscheidung_phase_notieren(text, text, text)` et
`zwilling_entscheidung_phasen_lesen(text[])`. La table des dossiers et ses RPC ne changent pas.

## Standardwerte
Correspondance statut de l'ordre → station : vorschlag, wartet_ja → Entscheidung vorgeschlagen ; einspruch_frist → Genehmigung erteilt
(niveau 4 : part seul sauf opposition) ; faellig → In Ausführung ; ausgefuehrt → Ausgeführt (avec une mesure G3 : Ergebnis geprüft) ;
fehler → Wiederaufnehmen ; abgelehnt, einspruch, verworfen → Abgelehnt oder abgelaufen ; rueckgaengig → Abgeschlossen oder korrigiert.
Dossier « verworfen » → Abgelehnt oder abgelaufen ; effet « nichts » / « signal » → Ausgeführt. Ce sont des lectures du concept, pas des seuils.

## Rückweg
Clé « aus » : aucune lecture du journal, `phasenZeile` rend "" — l'écran d'exécution identique **à l'octet** (arbre, texte, appels ; banc).
Serveur : clé « aus » → 55000. En base : l'inverse ci-dessus. Retrait complet : l'ajout en fin de `dossier/speicher.js`,
`ansicht/ausfuehrung/phasen1220.js`, les 4 lignes marquées `/*phasen1220*/` de `V2Ausfuehrung.jsx`, la ligne de `pilot/plan.js`,
la ligne de l'inventaire `ausfuehrung/einAusfuehrer.js`.

## Écarts
Le schéma du concept a 14 nœuds (l'inventaire disait 13) : les 14 sont codés. Aucun bouton de note dans ce lot (l'API `phaseNotieren`
existe, bancs compris) : les gestes « Erneut prüfen », « Änderung erkannt », « Abschließen » demandent un écran → lot suivant.

## Fichiers
`src/modules/v2/dossier/speicher.js` (ajout), `src/modules/v2/ansicht/ausfuehrung/{phasen1220.js,V2Ausfuehrung.jsx}`,
`src/modules/v2/ausfuehrung/einAusfuehrer.js` (1 ligne d'inventaire), `src/modules/v2/pilot/plan.js` (1 ligne), cette fiche, la migration écrite.

## Bancs
`src/modules/v2/dossier/__tests__/dossier-phasen-1220.test.jsx` (UTC + Europe/Berlin) ; `src/modules/v2/dossier/__tests__/dossier-phasen-1220-pglite.test.js`
(PGlite, NON PROUVÉ sous la garde n°46 : à jouer par COORD2 en mode autorisé).
