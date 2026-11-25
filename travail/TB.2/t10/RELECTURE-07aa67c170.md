# T10 · Relecture courte `34f37f969b..07aa67c170`

Couverture : A+1c (clé `tagesbericht:aufbewahrung_loeschen`), A+2 (Datenschutz côté client), le jeton A10/A12 posé, A10e, A-ersatz.
Tête : `07aa67c170`, dans le worktree détaché `/home/user/tb-wt-07a`. 43 fichiers.

Lecture seule. Je n'ai rien posé, rien appelé en réseau et lu aucune valeur d'accès.

## Bancs

| Commande (`TZ=Europe/Berlin npx vitest run …`) | exit | Résultat |
|---|---|---|
| `src/modules/tagesbericht` | 0 | 23 fichiers, 649 tests |
| `src/modules/todo src/modules/koordination src/modules/gemeinsam src/modules/diagnose` | 0 | 161 fichiers, 1658 tests |

Les journaux sont dans `t10/vitest-07a.log` et `t10/vitest-07a-autres.log`.

La migration de base `20261124210000` est inchangée (md5 2ac20162…, posée en prod).

## Verdict par lot

### A+1c — `20261125110000_tagesbericht_aufbewahrung.sql` : CONFORME

Ce qui change :
- **Clé propre.** L'appel réel exige `read_from["tagesbericht:aufbewahrung_loeschen"]` (sinon 42501). Il ne lit plus `tagesbericht:datenschutz`. Le point « clé partagée » de 34f est **levé**.
- **Borne basse.** `p_stichtag < 2026-01-01` donne 22023.
- **Verrou.** `lock … share row exclusive` ne s'applique qu'à l'appel réel. Le dry-run ne verrouille plus et renvoie `nachher := vorher`.
- **Inverse.** Une ligne de commentaire seulement (`supabase/rollback/20261125110000_tagesbericht_aufbewahrung_inverse.sql`).

Le fichier de migration est réécrit en place. C'est licite, car `20261125110000` n'est posée nulle part : les docs `docs/schalter/tagesbericht-aufbewahrung-loeschen.md` l.14/47 disent « à poser par M8, staging d'abord », et `ETAT-CIBLE` marque prod/staging à `null`.

**Condition pour M8 :** si ce fichier a été posé entre-temps sur staging dans sa forme 34f, il ne faut pas le reposer tel quel. Il faut une migration neuve.

### A+2 — Datenschutz côté client : CONFORME, sous réserve des questions M3 / GF ci-dessous

- **RPC.** Les appels du repository (`hinweis_lesen`, `hinweis_bestaetigen(p_fassung)`, `auskunft(p_jahr)`, `text_schwaerzen(p_profil, p_datum, p_thema_id, p_feld, p_version)`) correspondent un à un aux fonctions de `20261125100000`.
- **Démo.** Les mêmes refus sont reproduits mot pour mot dans `demo.js`.
- **Clé `tagesbericht:datenschutz` (`schalter.js`).** Elle n'agit qu'avec `tagesbericht:modul`. Si elle est AUS :
  - `useHinweis` et `useAuskunft` ne font aucune requête (`enabled:false`) ;
  - le rendu de MeinTagesbericht et de PersonLeser est celui d'hier (l.234 / l.66).
- **Schwärzen.** Il n'existe qu'en lecture leitung (`TagEditor.jsx` l.238, `nurLesenProp && onSchwaerzen`), passe par la confirmation `frage` (l.434), et envoie la version lue. Un 40001 déclenche une relecture (`hooks.js` useSchwaerzen).
- **Brouillons.** `entwurfSchluessel` sans profil renvoie `null`, donc plus de repli « ich » (`entwurfAblage.js`). Le préfixe est ajouté à `sammler.js` l.73, ce qui ferme le relevé A10e.

### Jeton A10/A12 dans `App.jsx` / `AuthGate.jsx` / `enteteModell.js` : CONFORME

Points vérifiés :
- `App.jsx` : l.717 (imports et carte DEV), l.4037 (menu `darfStand`), l.6126 (vues).
- `AuthGate.jsx` : l.921, purge des brouillons au `signOut` volontaire.
- `enteteModell.js` : les 3 vues sont dans ALLE.
- A10e : les bancs `_patchStand.js` et app-kopplung sont verts.

### A-ersatz : CONFORME

- **`TodoEcke.jsx` l.90.** `useBerichtErsatz` n'est candidat qu'au profil principal (`istHauptprofil`) avec la clé `tagesbericht:modul`. Une lecture `lesen(heute)` + `inZuordnung` décide. Le Tag reste proposé dans trois cas : pas d'affectation, lecture en cours, ou erreur.
  - Banc à 390/1500 : clé AN → puce « Wochenbericht » seule, plus l'indication « Deinen Tagesbericht schreibst du jetzt in „Mein Tagesbericht“ » et son lien. Clé AUS → Tag/Woche comme hier.
- **`GfCockpit.jsx` l.1214.** Le lien vers « Tagesberichte Team » n'apparaît que si `tagesberichtAn() && istErreichbar(TEAM_ANSICHT) === true` (vu au banc).

## Constats

| # | Fichier:ligne | Gravité | Constat |
|---|---|---|---|
| 1 | `src/modules/tagesbericht/konstanten.js:91-121` (HINWEIS_TEXT) | **Condition d'allumage** (pas un bloquant de code) | Le texte Art. 13 porte des TROUS visibles `[…]` (responsable, prestataire IA et contrat Art. 28, bases légales, signature). La clé `tagesbericht:datenschutz` ne doit pas passer « an » avant que la GF les ait remplis (décision propriétaire du 25.11, déjà écrite). Le banc les montre tels quels. |
| 2 | `konstanten.js:106` vs `src/AuthGate.jsx:966-978` | Mineur (texte ↔ code) | Le Hinweis promet « beim Abmelden werden sie [Entwürfe] sofort gelöscht ». La sortie par `setNewPassword` ne purge pas : c'est le résiduel N2, déjà noté. Il faut soit ajouter la purge sur cette sortie, soit nuancer le texte. |
| 3 | `konstanten.js:106,122` (`AUFBEWAHRUNG.vorschlagTage: 90`) | Mineur / question GF | Le Hinweis annonce « Vorschläge, die du nicht übernimmst, 90 Tage » et l'usage de Josan/IA pour le Tagesbericht. Or, à 07a, aucun stockage de propositions IA n'existe dans le module, et aucune purge à 90 jours n'existe dans les migrations. La promesse est vraie par vacuité aujourd'hui, mais devient une obligation dès Stufe B. À tracer. |
| 4 | `src/modules/todo/components/TodoEcke.jsx:90` (`heute = isoDay(new Date())`) | Nit | La date est celle de l'appareil, pas `heuteIso()` de Berlin (le module utilise `dates.heuteIso`). Cela ne compte qu'autour de minuit sur un appareil hors fuseau DE. |
| 5 | `src/modules/tagesbericht/components/PersonLeser.jsx:36,66` | Question M3 (inchangée depuis 34f) | Ce sont la leitung (`sonder.vollzugriff`) / la GF qui schwärzent le texte d'autrui. Le serveur juge le droit. Le texte du Hinweis le dit (« dass die Geschäftsführung geschwärzt hat »). Il manque le OUI M3 sur ce droit. L'inverse A12 conserve ce droit. |
| 6 | Démo `tb_fehler=offline` (`demo.js` DEMO_STOERUNGEN) | Nit (déjà à 34f) | Hors ligne, l'écran reste sur « Tagesbericht wird geladen … » sans message « hors ligne ». C'est conforme à la démo (« aucune réponse »), mais l'état n'est pas dit à l'utilisateur tant que la requête n'échoue pas. |

| 7 | `components/MeinTagesbericht.jsx:234` (DatenschutzHinweis avant la navigation du jour) | Nit | À 390, la carte Art. 13 (≈ 1 330 px) pousse le jour sous le pli tant qu'on n'a pas cliqué « Verstanden ». C'est voulu (une seule fois par Fassung), mais un repli « Weiterlesen » pourrait suffire. |
| 8 | `src/__tests__/audit-schirm-rendu.test.js` | Info (préexistant) | 6 échecs Tagesbericht (montage sans props : JahrAnsicht, MonatKalender « Invalid time value » ; PersonLeser, PersonenKarten « key » ; ThemaKarte « undefined »). Ils existent déjà, à l'identique, à fbe, 34f, de9 et 78c. Ce n'est pas le diff de cette relecture. |

Banc visuel : `css/stufe-a-07a/VERDICT.md`, 114 captures. Module : 0 écart à 390 et 1500. Écrans A+2, A-ersatz (clé AN et AUS) et Stand vus conformes. Les faux positifs du banc sont nommés dans la synthèse.

**Bloquants : aucun.**

À ne pas oublier avant les allumages :
- le constat 1 conditionne l'allumage de `tagesbericht:datenschutz` ;
- les constats 2 et 3 demandent un arbitrage texte ou code, sans urgence.
