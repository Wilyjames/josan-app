# fix:planspiel_einstellen_lesbar_1219 — Planspiel · Einstellen : „Zuständige Funktion“ eines Signals lesbar, Probe ehrlich

**Clé** : `read_from["fix:planspiel_einstellen_lesbar_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an**. HOTFIX (prod, clé planspiel_1215 AN).
Lue par `src/modules/planspiel1215/host/einstellen/lesbar1219.js`, appelée par `host/appDaten.jsx` (5 lignes complétées : import, lecture
du Stamm, porte, valeur, élément) et `host/einstellen/steuerung.js` (`probeMachen`, 1 ligne complétée + import). Nombre de lignes inchangé.
Clé client : aucune migration, aucune écriture (la Probe n'écrit rien, « Ja » reste fermé sur ces lignes), aucune paie lue.

**Relevé** (ROUGES 19.12, monde réel : boot-bank R33, prod 5ad3b1a410, carte prod 05:58, Chefin, 1280) sur les lignes
`netz.signal.<regel>.zuordnung` de l'onglet « Einstellen » (org.sinne, prof.verwaltung, prof.material, prof.einsatzleiter) :
(1) titre et « Heute in der App » = « nicht gelesen » ; (2) choix = code brut de la fonction (« buchhaltung », « einsatzleitung »…) ou
« nicht gelesen » ; (3) toute Probe d'un autre choix = « Keine Änderung im Entwurf. » (16/16) : la ligne était lue comme une Stufe du
Netz (gestenBruecke.a3Eingabe : Number("buchhaltung")), le choix n'atteignait aucun brouillon.

**AN** :
- titre : « Zuständige Funktion · <texte officiel de la règle> » (src/lib/entscheidungen.js, avant « — ») ;
- choix : les fonctions du Stamm du Tagesbericht, sous leur nom (tagesbericht_funktionen.name, tenu par la Geschäftsführung ; lu par
  `tagesbericht_stamm_lesen`, Leitung seulement ; seuls { id, name } et { typ, funktion_id } sont gardés) ; une fonction absente ou
  archivée (drapeau « archiviert » du RPC, règle aktiveFunktionen de l’écran Signale) n’est pas proposée ; sans Stamm lu, ou avec un Stamm
  sans aucune fonction active (boot-bank : Stamm vide), UN seul choix fermé dit « Name nicht gelesen » ;
- « Heute in der App » : la ligne de la Geschäftsführung (Stamm « signale »), sinon la table standard (VORRAT_STANDARD = migration
  20261126250000), comme `tagesbericht_vorrat_lesen` ;
- Probe : « „<Regel>“ ginge an „B“ statt an „A“. Übernehmen ist hier nicht möglich: die Zuordnung stellt die Geschäftsführung im
  Tagesbericht unter „Signale“ ein. » ; même choix → « keine Änderung ». Rien n'est écrit ; « Ja » fermé.

**Profil** : Büro-Leitung mit Planspiel (Geschäftsführung, Administrator) — lesbare Funktionen statt Code, eine Probe mit dem echten Unterschied.

**Rückweg** : clé absente ou ≠ "an" → rien n'est lu, l'élément, la valeur et la Probe d'avant, à l'octet.

**Banc** : `src/modules/planspiel1215/host/einstellen/__tests__/einstellen-lesbar-1219.test.jsx`.
