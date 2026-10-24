# Compte-rendu de mesure — SIM5, josan-app (24.10.2026)

Branche source de la mesure : `train-8-fonte` @ `31b1c260d` (tête PROD confirmée).
Mesure seule : aucune correction, aucun commit sur le code, aucun push de code.
Ce fichier est le seul livré sur `rendu-ecrans-lohn` (canal de secours, `send_message`
vers `session_0191VVw41w8MN1WPX7jXawsh` refusé deux fois : `elevated_session_untrusted_device`).

════════════════════════════════════
## ① #17 — MESURES D'ÉCRAN DU TRAIN 3 RESTANTES
════════════════════════════════════

Registre lu : `src/diagnose/seiten-abdeckung.json` — `erzeugtAm` 2026-10-23T10:50:10Z,
dernière régénération au commit `bd56ec5e` (« Train 4 »), donc ANTÉRIEUR à la tête
actuelle (`train-8-fonte`). ⚠️ Les colonnes banc/ecran LAUF-4 peuvent être périmées
pour les trains 5 à 8 ; je ne les ai pas trouvées régénérées depuis.

Le fichier porte DEUX grilles distinctes sur les mêmes 767 lignes :

**(a) Colonne historique `result`** (campagne de septembre / bloc BE, wortlaut 541) :
694 PASS · 42 « braucht Staging (500) » exemptés · 11 « ausgelassen (497) » exemptés ·
8 BLOCKED · 7 FAIL · 5 nicht gespielt
→ **12 lignes réellement « restantes »** sous cette grille.

**(b) Colonnes neuves LAUF-4 `banc`/`ecran`** :
`ecran.stand` = nicht gespielt sur 765/767 (seulement 2 déjà jouées à l'écran, aucune
côté QM) ; `banc.stand` = FAIL 313 / PASS 255 / nicht gespielt 199.

**Signal QM** : sous (a), les 8 lignes `rolle:qm` sont TOUTES PASS — aucune dans les 12
restantes. Sous (b), les 8 QM sont toutes `ecran: nicht gespielt` (comme presque tout
le registre) et une seule (`qm-ue-r2`) est `banc: FAIL`. Donc « QM + 2 autres » ne
correspond proprement NI à (a) NI à (b) telles que je les lis. J'ai cherché un registre
« train 3 » séparé : `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/TRAIN-3/`
existe mais ne contient qu'un manifeste de migrations et une suite complète (pas un
registre d'écran). **À clarifier** : si « QM + 2 autres » vise une autre source, merci
de me la pointer.

### Les 12 lignes de (a), classées (fiches prêtes à devenir des lots)

1. **be-r1** (chefin) — Bericht-Eingang : filtre+compte. banc/ecran nicht gespielt,
   tore:[]. → **Jouable en staging** (jamais tenté).
2. **be-r2** (chefin) — Bericht-Eingang : état par bouton. Idem. → **Jouable en staging**.
3. **bl-r2** (teamleiter) — Bericht-Leser, pièce jointe. banc FAIL : « Bericht nicht
   gefunden » (garde `src/modules/koordination/repository.js:1561`, tore
   `koordinationRepository.berichtAnlageNachreichen`). → **Probablement bloqué par une
   donnée** (id de Bericht absent du monde test) ; à confirmer.
4. **dcz-r1** (master) — Datencenter Zu-klären, confirmer une proposition. `result`=FAIL
   (ancien) mais **`banc.stand` = PASS** maintenant, tore:[]. → **Jouable en staging**
   (le banc est déjà vert, juste à rejouer l'écran).
5. **dcz-r2** (master) — Datencenter, écarter avec motif. Même cas que 4. →
   **Jouable en staging**.
6. **dokument-ansicht-r19** (einsatzleiter) — ouvrir unterschrift-oeffnen sur LN
   InfraGO. banc nicht gespielt (jamais mesuré), tore `dokumentAblage.unterschreiben`.
   → **Jouable** (rejouer au banc avant l'écran).
7. **dokument-ansicht-r20** (einsatzleiter) — bouton zurueck-an-manager grisé avant
   signature. Idem, tore `dokumentAblage.anManagerZurueck`. → **Jouable** (rejouer au
   banc avant l'écran).
8. **lnp-r7** (lnb) — Leistungsnachweis-Postfach, confirmer sans motif. banc FAIL :
   refus obtenu « Ohne Schicht wird keine Erwartung bestätigt »
   (`src/lib/dokument/objekt.js:264`) alors que la scène voulait tester « sans motif »
   sur une semaine planifiée SANS Durchführung. → **Bloqué par une donnée** : la
   semaine du monde test n'a apparemment aucune Schicht du tout (mauvaise précondition),
   pas celle demandée par le scénario. Tore : `lnPostfachRepository.erwartungBestaetigen`.
9. **sm-r1** (mitarbeiter) — Sakra-Mappe, jour avec vacation. banc FAIL (n=2) :
   « Dieses Dokument gibt es nicht · unbekanntes_dokument », tore
   `dokumentAblage.unterschreiben`. → **Bloqué par une donnée** (document absent du
   monde test).
10. **sm-r2** (mitarbeiter) — Sakra-Mappe, champ « nicht mesuré ». banc PASS, tore:[].
    → **Jouable en staging**.
11. **sm-r3** (mitarbeiter) — Sakra-Mappe, jour sans vacation. banc PASS, tore:[]. →
    **Jouable en staging**.
12. **U-ZE-02** (einsatzleiter) — Zeiterfassung, passer offen→abwesend. banc FAIL :
    « Unbekannter Präsenzstatus » (geste simulé 2026-11-30,
    `BEWEIS-BANC-2026-11-30.jsonl:148`), tore `zeitbefundRepository.qualifizieren`.
    Code actuel vérifié : `src/modules/zeitbefund/logic.js:68` —
    `PRAESENZ_STATUS = ["anwesend","abwesend","offen"]` — accepte déjà « abwesend ».
    → **Le refus semble périmé/déjà corrigé.** Recommandation : REJOUER au banc
    d'abord ; si ça persiste, défaut d'app présumé entre l'UI et
    `src/modules/zeitbefund/repository.js:400-403` (`qualifizieren`), valeur transmise
    à vérifier.

**Récapitulatif** : 6 jouables tout de suite (1,2,4,5,10,11) · 2 probablement bloquées
par donnée à confirmer, possiblement bloquées par défaut d'app (3, 9) · 1 bloquée par
donnée assez sûre (8) · 2 jamais mesurées au banc, à y repasser d'abord (6,7) · 1 à
rejouer car le code semble déjà correct (12).

════════════════════════════════════
## ② #18 + LOHN — INVENTAIRE DU RESTE
════════════════════════════════════

### Origine du « #18 » et des « 18 points »

**INTROUVABLE.** J'ai fouillé :
- `docs/AUTOPILOT/VT2609/KAMPAGNE.md`, `LAUF-4/F-DIRIGENT.md`,
  `LAUF-4/HERITAGE-LAUF-4.json` (le seul « #17 »/« #18 » qui y existe sont des ids
  `DEF:VT2609#17/#18` dans `BEFUNDE.jsonl` — des défauts d'INSTRUMENT de test écartés
  le 22.10, sans rapport avec le Lohn ni avec un écran).
- `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/{CONSIGNES-SIM5,COORDINATION,
  PLAN-DE-JEU,ATTENDUS-PAR-INSTANCE,PERIMETRES-SIM5}.md` — aucune liste numérotée 1→18.
- Recherche plein texte de « tu ajoutes le lohn » / « ajoute le lohn » dans tout le
  dépôt : zéro résultat (deux faux positifs sans rapport, écartés).

→ Je n'ai pas le Wortlaut exact du #18. Je continue sans ce document, comme demandé.

### Côté `src/modules/lohn/` — reste concret trouvé

Balayage TODO / non câblé / sans lecteur / tests skip effectué ; aucun test
`.skip`/`.todo` dans `__tests__/`.

- **Miroir « tables » (app_config) de la config Lohn, écrit mais jamais lu.**
  `src/modules/lohn/repository.js:16-17` (commentaire : « miroir best-effort
  (app_config) non consommé tant que la bascule tables n'est pas câblée »),
  fonction `tUpsertConfig` à `:97-106`, seul point d'appel à `:651` (derrière
  `dualSchreiben()`). Vérifié : aucun lecteur de ce miroir nulle part dans `src/`
  (grep `tUpsertConfig`/`app_config` côté lecture : rien).
  **Taille S.** Mesure avant correction : confirmer avec Wilfrid si une bascule
  KV→tables est encore prévue ; sinon c'est une écriture morte à retirer ou à
  documenter comme intentionnelle, pas un défaut actif.
- Pas d'autre reste trouvé dans `logic.js`, `klaerung.js`, `nachweis.js`,
  `nachweisPdf.js`, `konditionen.js`, `sonderfall.js`, `rechte.js`, `buero.js`,
  `bueroKalender.js`, `einheit.js`, `pruefassistent.js`, `azk.js`, `export.js`,
  `farben.js`, `hooks.js` — les autres occurrences de « jamais lu » / « aucun
  lecteur » trouvées sont des commentaires au passé (leçons de bugs déjà corrigés),
  pas des TODO vivants. `geldNichtGelesen` confirmé déjà pris, non recompté.

### Couverture écran Lohn (même registre que ①, `rolle:lohn`, 44 lignes)

- Colonne historique (a) : 39 PASS + 5 exemptés staging, **0 FAIL, 0 nicht gespielt**
  → déjà clos sous cet angle.
- Colonnes LAUF-4 (b) : banc 27 FAIL / 13 nicht gespielt / 4 PASS ; **ecran 44/44
  nicht gespielt** — comme le reste de la maison, l'écran Lohn n'a pas encore été
  joué sous LAUF-4 (cohérent avec le constat général ①-b, pas spécifique au Lohn).

════════════════════════════════════
## Points à trancher par la coordination
════════════════════════════════════

1. Le registre `seiten-abdeckung.json` date du Train 4 (23.10) — faut-il le faire
   régénérer avant de bâtir des lots sur les colonnes banc/ecran LAUF-4 (765/767
   « nicht gespielt » semble énorme pour un seul ticket) ?
2. « QM + 2 autres » pour #17 ne colle à aucune des deux grilles que j'ai lues —
   autre registre « train 3 » à me pointer ?
3. Wortlaut exact de #18 introuvable — si vous l'avez sous la main, je peux
   reprendre la mesure Lohn dessus précisément.

Économie : lu par extraits/grep/python ciblés, jamais le JSON entier chargé en brut.
