# fix:planspiel_innen_liens_kasten_1220

**Clé** : `read_from["fix:planspiel_innen_liens_kasten_1220"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js.
**Profil** : jedes Profil mit Planspiel, das das Innere „Wochenplan“ (Ansicht `plan`) oder „Berichte“ (Ansichten `berichte`, `ln`) öffnet. Wirkt nur mit `planspiel:innen_ansicht_1218` und der Clé des Inneren (`planspiel:innen_wochenplan_1218`, `planspiel:innen_berichte_1218`) ; das Innere „Baustelle“ öffnet sich nur mit `planspiel:innen_baustelle_1218`.
**Rückweg** : clé absente, illisible ou différente de "an" → `src/lib/fixPlanspielInnenLiensKasten1220.js#kastenLinks1220` rend le tableau reçu lui-même : HTML des vues Wochenplan et Berichte identique à l'octet à la prod af681c95c5 (banc ①, empreintes `src/lib/__tests__/fixtures/liens-kasten-1220-aus.json` calculées sur af681c95c5). SQL : `update public.app_config set value = value - 'fix:planspiel_innen_liens_kasten_1220' where key = 'read_from';`

**Pourquoi** : ordre n°102 (« Pourquoi les intérieurs ne sont pas bien branchés ? »), lot L1 du relevé `docs/plan-1217/compte3/INNEN-BRANCHEMENT-1220.md` (branche c3/innen-releve-1220). Dans Wochenplan (Schicht → son Kasten) et Berichte (LN → son Kasten), la pastille « kasten:<n> » n'ouvrait rien : la vue ne connaît pas la sorte « kasten » (`InnenAnsicht.jsx#ZIEL_DOMAENE`), le pont `host/innenMotor.jsx#lesen` rend null → pastille grise « Kein eigenes Inneres ».

**Ce que fait la clé AN** (dans la VUE seulement ; le modèle du lecteur ne change pas, car `_spezial.js` lit les liens « im_kasten » pour la grille du Wochenplan) :
- un lien vers « kasten:X » dont le modèle connaît la Baustelle (lien `{ von: "kasten:X", nach: "baustelle:<id Stammdaten>" }` posé par le lecteur `lesen/innen/wochenplan.js`) → bouton au nom du Kasten qui ouvre l'intérieur de CETTE Baustelle ;
- sinon, si l'objet a déjà un lien vers sa Baustelle (Berichte : la LN pointe vers son Kasten ET vers sa Baustelle) → la pastille morte est retirée ;
- sinon → inchangé (pastille non cliquable) : aucun intérieur n'est inventé.

**Ce que la clé ne fait PAS** : aucune lecture de plus, aucune écriture, aucune minuterie, aucune paie, aucun nom de salarié, aucun motif d'absence. Le lien « innen:baustelle » (l'aperçu des Baustellen de la KW) reste tel quel.

**Fichiers** : `src/lib/fixPlanspielInnenLiensKasten1220.js` (`LIENS_KASTEN_1220_SCHALTER`, `liensKastenAn`, `kastenLinks1220`) ; `src/modules/planspiel1215/lesen/innen/ansicht/InnenAnsicht.jsx` (`linksVon`, 2 lignes) ; `src/modules/planspiel1215/lesen/innen/ansicht/univers/UniversAnsicht.jsx` (`Fiche`, 2 lignes).
**Bancs** : `src/lib/__tests__/fix-planspiel-innen-liens-kasten-1220.test.jsx` — ① AUS = octet (empreintes de af681c95c5) ; ② AN : 0 pastille morte vers un Kasten, chaque Baustelle ouverte par le vrai pont est l'intérieur de son id ; ③ Baustelle inconnue → inchangé ; ④ le modèle garde ses liens Kasten ; ⑤ clé illisible = AUS.
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an** — nach Relecture. Indépendante des autres clés 1220.
**Paie/Projekte : non concernées.**
