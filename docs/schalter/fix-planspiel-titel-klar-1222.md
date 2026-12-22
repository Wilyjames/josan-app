# `fix:planspiel_titel_klar_1222`

**Clé** : `read_from["fix:planspiel_titel_klar_1222"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js. Affichage seul : aucune migration, aucune écriture, aucun droit élargi.
**Profil** : tout profil qui ouvre le Planspiel.
**Rückweg** : clé absente ou ≠ "an", puis rouvrir l'app : les mots d'hier. SQL : `update public.app_config set value = value - 'fix:planspiel_titel_klar_1222' where key = 'read_from';`

**Pourquoi** : environ 75 pas des Abläufe montraient le nom de leur fonction (« Tüv glocke », « Fs60glocke », « Kw fehlt alle »). Trouvés par `scripts/c2-plan-heute/abweichung.mjs`.

**AN** (`host/plan1222/heute/titel.js`) :
- ces pas portent une phrase simple, tirée du geste lu dans le code (« Glocke: TÜV läuft ab ») ;
- cinq Abläufe différents qui portaient le même nom se distinguent (« Demo-Start (Fuhrpark) ») ;
- deux signaux sans Ablauf nomment le leur : « Kette der Woche nicht festgehalten », « Träger ohne Recht ».

**À allumer avec** : `fix:planspiel_stand_heute_1222` (sans elle, rien ne change).
**Standardwerte** : aucun.
**Bancs** : `host/plan1222/heute/__tests__/abweichung.test.js`.

## Pose — Empfehlung

**Empfehlung: an.**
