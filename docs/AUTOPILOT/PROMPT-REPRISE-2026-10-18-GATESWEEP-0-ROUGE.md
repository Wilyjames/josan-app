# PROMPT DE REPRISE — Gate-Sweep à 0 rouge (campagne BUGS-947, train 4)

Colle ce qui suit tel quel dans la nouvelle session (checkout `C:\Users\wilfr\josan-pose`, branche `bugs947/integration`).

---

## ORDRE EN COURS (le propriétaire, 17.10.2026)

**« il doit avoir 0 rouges »** au Gate-Sweep, et **« ne t'arrête que quand tout est terminé »**. Le registre est `src/diagnose/gate-sweep.json`, régénéré par `TZ=Europe/Berlin npx vitest run src/__tests__/gate-sweep.test.js` (38 clauses, toutes vertes). Zéro vert perdu, jamais : `verlusteDieserMessung` doit rester `[]`.

⛔ **GEL DE PROD du 16.10 au soir** : on committe et on pousse (`git push origin bugs947/integration`), on ne déploie RIEN sans le mot de le propriétaire.

## OÙ ON EN EST (18.10, ~00h)

Parcours du jour : **44 → 6 rouges**, en quatre vagues poussées + une vague sur le disque.

- Vague 2 (`0f962fdbd`) : forme « schon » à l'instrument, 8 portes reconnues.
- Vague 3 (`3b208bf29`) : **IDEMPOTENCE à 0** — 5 portes corrigées (anschlaege.erstellen et kanal.senden : garde de contenu sans clef forme buero ; barem.wechseln : fenêtre de la minute + ts sur l'eintrag ; checkinBuchen : garde canonique ; konditionenSetzen : adresse stable visible), 3 lectures d'instrument (ohne I3, tableau-rapport local, garde de vacuité), didem-19 ① et banc-doublon ① retournés, M4 : 9 causes Aushang INFIRMÉES.
- Vague 4 (`06da6d2d4` + `a2ab70d51`) : **WRONG ACTOR à 0** — backup.js ×3 (`nurMaster(rolle)`, banc neuf `train4-w1-backup-drei-tore-fragen-das-recht`), problemMelden (`maAnsichtSchreibrecht(viewAs)`), sakraAnschreiben (`darfSchreiben("ln", rolle, schreibRechte)` exigé de l'écran).
- **Vague 5, SUR LE DISQUE, NON COMMITÉE (35 fichiers)** : **DOUBLE CLICK à 0** — la passe « schon » sur les 20 corps réels (urlaubSpeichern : la saisie déjà appliquée ne se ré-applique plus, c'était +2 jours de congé mesurés ; dokumentPruefen, urlaubVorlageEntfernen, zeitbefund ×6, fg.geklaert, fuhrpark.erledigen, koordination ×2, notation, projekte.aendern, qmFreigabe, dateien, lnPostfach ×2 avec sortie qui NOMME l'état posé, dokumentAblage.exportieren : le magasin ne se réécrit plus pour une pièce partie). Bancs retournés par la mesure, datés : R07 A6 ④ (verwaltung), d2-sakra-anschreiben (2 clauses), banc-spielen 28→29. Générateur kontrollen : forme `recht.art: "tatsache"` (le droit suit un FAIT de l'appel — problemMelden/viewAs), fiche problemMelden récrite. ~500 refs `fichier:ligne` de kontrollen.mjs recalées depuis le diff git (script scratchpad `recale-refs.mjs`, à refaire après toute édition de porte : insertions → décalages).

**Au moment de la coupure, la suite `src/__tests__/lauf4` tournait en série** (`--no-file-parallelism`) pour valider la vague 5. Si elle n'a pas rendu son verdict : la rejouer, corriger ce qui rougit (probablement des refs de lignes ou des compteurs épinglés à retourner par la mesure), puis **commit + push vague 5**.

## ✅ 18.10, ~01h30 : **ROT 0 ATTEINT** (vague 6, commitée avec ce fichier)

Le registre dit : **673 portes · 4114 gruen · 0 rot · pertes []**. Les six dernières sont tombées comme prévu ci-dessous (la sœur `antwortZuruecknehmen` est NÉE : porte + fiche de faits dans kontrollen.mjs + bloc `rueckweg` sur les fiches d'antworten et de globalDemoAktivieren — règle apprise : TOUTE porte nouvelle du registre exige sa fiche, sinon le générateur rend « 0 gestes sur 0 jours »). Suite lauf4 133/133. RESTE pour clore la campagne : le sceau complet (en cours ou à relancer), les fixtures BLOCKED du banc (familles A/B/C/G de la coordinatrice), la Seitenabdeckung (course de nuit), le rapport de clôture, et le déploiement SEULEMENT quand le propriétaire lève le gel.

## LES 6 DERNIERS ROUGES, DÉJÀ ANALYSÉS (fermés le 18.10 — gardé pour mémoire)

1. **global.globalDemoAktivieren · RÜCKWEG R1** — la sœur EXISTE (`globalDemoDeaktivieren`, même fichier). Poser `// @rueckweg globalDemoDeaktivieren` dans les lignes au-dessus de la porte (`src/modules/demo/global.js:~68`) ; la marque est VÉRIFIÉE par l'instrument (sœur existante).
2. **baustelleCascade.verwaisteBaustellendatenBereinigen · RÜCKWEG R1** — une Bereinigung SUIT un événement (R3, nachlaufend). Étendre l'idiome `nachlaufend` de gate-sweep.mjs (`scripts/v10/gardes/gate-sweep.mjs:286`) avec `bereinig` — UNE seule porte du registre matche /bereinig/, vérifié. Témoin + piège au banc épinglé + mot dans REGEL_GEAENDERT (le banc exige un mot déclaré par règle changée).
3. **faelleRepository.antworten · RÜCKWEG R1 (banc FAIL, réel)** — une réponse au fil d'un cas ne se reprend pas. Écrire la sœur `antwortZuruecknehmen({schluessel, wer, am, text, grund}, akteur)` dans `src/modules/einsatzsteuerung/repository.js` (~l.150) : motif Pflicht, marque `zurueckgezogen:{von,am,grund}` sur l'entrée (identité = wer+am+text, la forme du garde du doublon juste au-dessus), logEreignis `fall_antwort_zurueckgenommen`. L'appariement ⑪ : racine « antwor » partagée + champ écrit commun. Lecteurs du fil : App.jsx ~11711 (tooltip) et le compteur 💬 — étiqueter/décompter les retirées (App.jsx : REMPLACER, jamais insérer). Banc à écrire.
4. **rueckRepository.zuruecknehmen · MISSING REASON G2** — `src/modules/bestaetigung/repository.js:~705` ne demande aucun grund. Exiger `grund` (throw "Grund ist Pflicht"), le ranger (`zurueckgenommen_grund`) + spure ; le passer par `befehle.js` (`rueckmeldungZuruecknehmen`, ~l.330) ; l'écran `UnbestaetigtBoard.jsx:~484` : la `frage()` reçoit `eingabe:{label,pflicht:true,mehrzeilig:true}` et passe `grund: a.text`. Bancs appelants à ajuster.
5. **materialRepository.ausgabeStornieren · NOTIFICATION N1** — la décision ne prévient personne. Cloche vers l'homme qui portait la sortie : `if (storniert.empfaengerId) await materialMelden({ id: "mat-storno:"+id, an: "ma:"+storniert.empfaengerId, typ: "material_storno", prioritaet: "normal", titel: "Ausgabe storniert", text: ..., ziel: {...} })` — la clef i18n « Ausgabe storniert » EXISTE déjà en 5 langues. `materialMelden` = repository.js:142.
6. **dossierRepository.wiederOeffnen · NOTIFICATION N1** — rouvrir un dossier ne prévient pas celui qui l'avait clos. Cloche sur le modèle de `weitergeben` (même fichier, ~l.244) : id déterministe `dossier-wieder:${id}:v${version}`, `an: "dispo:"+(d.abschluss && d.abschluss.rolle || "master")`, sauter quand c'est son propre rôle (précédent qmFreigabe : `if (an === rolle) continue`). « Dossier wieder geöffnet » existe en i18n.

Après chaque porte : rejouer gate-sweep.test (régénère le json), vérifier `pertes: []`, rejouer les bancs du module touché, **recaler kontrollen.mjs** (script scratchpad ou à la main : les refs `fichier:ligne` suivent les insertions), régénérer la chaîne lauf4 (`node scripts/v10/lauf4/kontrollen.mjs && joubar && liens && liens --plan && leser-anker-poser && ecran/leseplan.mjs && profil-tage.mjs`), rejouer `src/__tests__/lauf4` EN SÉRIE.

## APRÈS 0 ROUGE (pour clore la campagne BUGS-947)

1. Il restera des cellules **banc BLOCKED** (fixtures, pas des gardes) : gabarits au lieu d'ids (zeitbefund ×2), gestes refusés en amont, parc sans logement (problemMelden), déclaration `kontrollParameter`. La coordinatrice cloud a la liste par famille (A/B/C/D/E/F/G).
2. **Seitenabdeckung** à régénérer (machinerie pupitre, course de nuit — à coordonner avec le propriétaire).
3. **Rapport de clôture BUGS-947** (1007 défauts, 16 lots).
4. Sceau final : `TZ=Europe/Berlin npx vitest run` complet en arrière-plan, arbre AU REPOS pendant le sceau (plancher : 2724 verts ; i18n.coverage réparé au passage de la vague 4), sortie `grep -E "^ (FAIL|Test Files|Tests)"` vers `docs/AUTOPILOT/SUITE-<tete>.txt`.
5. Déploiement `npm run deploy:beide` SEULEMENT quand le propriétaire lève le gel.

## RÈGLES QUI ONT COÛTÉ CHER (ne pas réapprendre)

- **L'arbre REPOSE pendant une suite/un sceau** : aucune édition pendant qu'un banc tourne, sinon verdict jeté et on rejoue.
- **Heredoc bash mange les antislashs sur cette machine, même quoté** : tout contenu à antislashs passe par Edit/Write ou un script python/node en fichier.
- **Écritures prod** : wrapper .mjs au scratchpad, DEUX commandes (à blanc + `--anwenden`), lancées par le propriétaire dans le Terminal, lues via read_terminal. Jamais depuis ma fenêtre.
- **Zéro vert perdu** : chaque assouplissement d'instrument porte témoin + piège au banc épinglé (38 clauses aujourd'hui) et son mot dans REGEL_GEAENDERT.
- **Un banc retourné se retourne PAR LA MESURE, daté** (modèle : didem-13 ①, banc-doublon ①, R07 A6 ④) — jamais rafistolé.
- **Les façades d'une ligne** : le registre nomme parfois la façade (`async x(a){return kv.x(a);}`) ; la garde se pose au CORPS réel.
- **La coordinatrice cloud** (session « BUGS-947 · Coordinatrice cloud des seize lots », joignable par SendMessage) recoupe chaque poussée : lui annoncer chaque commit poussé, elle rend « tombés · restent · APPARUS ». APPARUS doit rester 0.
- Dire à le propriétaire, dans le rapport final, la distinction qu'elle a nommée : sur les 44, une partie **réparée** (gardes écrites), une partie **requalifiée** (lectures d'instrument plus justes, rot→ohne) — le registre les distingue (`gruen` vs `ohne`).

## COMMANDES DE MESURE

```bash
cd C:/Users/wilfr/josan-pose
TZ=Europe/Berlin npx vitest run src/__tests__/gate-sweep.test.js
node -e "const d=require('./src/diagnose/gate-sweep.json');console.log(d.summe, d.verlusteDieserMessung);for(const t of d.tore)for(const[k,v]of Object.entries(t.kontrollen||{}))if(v&&v.stand==='rot')console.log(t.porte,k,v.grund)"
```
