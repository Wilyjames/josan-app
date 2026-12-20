# planung:arbzg_ausnahme_gf — die ArbZG-Ausnahme der Geschäftsführung, gespeichert und von der Tür gelesen (HOTFIX ArbZG GF, 13.11.2026)

**Clé** : `read_from["planung:arbzg_ausnahme_gf"] = "an"` — AUS par défaut (absente). Clé client ; les fonctions serveur qu'elle appelle existent déjà (migrations `20261113432610_hotfix_arbzg_ausnahme_gf_ref_und_tage.sql`, `20261113432650_hotfix_arbzg_ausnahme_4_tage_je_baustelle.sql`).
Lue par `src/lib/arbzgSchreiben.js` (`ARBZG_AUSNAHME_GF`, dans la porte `arbzgSchreibTor`) et par `src/modules/assistent/arbzgZelle.js` (contrôle des 4 jours à la cellule). Elle n'agit que si la porte ArbZG est allumée : `planung:arbzg_streng` (fiche `planung-arbzg-streng.md`).
Commit d'origine : fd3af4b46a (13.11.2026) — « hotfix ArbZG GF : la porte lit les exceptions enregistrées (arbzg_ausnahmen_tage) et enregistre celle que la GF pose à l'écran (arbzg_ausnahme_setzen_ref), sous planung:arbzg_ausnahme_gf AUS ». Fiche écrite le 19.12.2026 par C2-FICHES-POSE-N (compte 2) : la clé était lue par le code sans fiche (C2-MANIFESTE-V2).

**Profil** : die Geschäftsführung setzt die Ausnahme (Recht `sonder.arbzg_ausnahme`, Standard nur `chefin`, `src/lib/rechteKatalog.js`) ; jedes Profil, das den Wochenplan schreibt (Recht `schreiben.plan`), wird von der gespeicherten Ausnahme gedeckt. Die Tür liest nur Referenz und Tag, keinen Grund, keine Rechtsgrundlage, keinen Urheber.

## Ce que la clé ouvre
Phrases du code et des bancs :
- `arbzgSchreiben.js` : « HOTFIX GF : l'exception enregistrée par la GF couvre l'écriture de qui écrit le plan » ; « l'exception posée par la GF à l'écran est aussi ENREGISTRÉE (arbzg_ausnahme_setzen_ref), pour les écritures suivantes de tout Dispo » ; « au plus 4 jours de suite (enregistrés + ceux de ce geste), sinon rien n'est écrit ni enregistré ».
- Banc `src/__tests__/hotfix-arbzg-gf-1113/porte-liest-erfasste-ausnahme.test.js` : « ① GF EIN + exception enregistrée (ref = maId de la cellule, jour daté) : un Dispo SANS le droit écrit la journée de 12 h ; la trace arbzg_ausnahme (quelle « arbzg_ausnahmen ») est écrite. ② GF AUS : la même écriture est refusée (l'app d'aujourd'hui). ③ GF EIN mais autre jour, autre ref, cellule sans maId, lecture en erreur : refusée, rien n'est tracé. »
- Autres bancs : `ausnahme-ref-und-tage-pglite.test.js`, `ausnahme-4-tage-je-baustelle-pglite.test.js` (même dossier).

**Rückweg** : clé absente ou ≠ "an" → la porte ignore les exceptions enregistrées et n'enregistre rien : « GF AUS : la même écriture est refusée (l'app d'aujourd'hui) » — app identique à celle d'avant. En base : les exceptions déjà enregistrées (`arbzg_ausnahme_setzen_ref`) et leurs traces de Verlauf restent, en lecture seule, comme le dit `planung-arbzg-streng.md` (« Les traces d'exception restent en lecture seule : elles ne sont jamais retirées ») ; aucune migration n'est à défaire.

## Valeurs par défaut posées (sources)
- Durée maximale d'une exception : `ARBZG_AUSNAHME_MAX_TAGE = 4` jours de suite, par personne ET par Baustelle (`arbzgSchreiben.js`, « règle du propriétaire 13.11 17:11Z » ; même texte que le serveur 20261113432650 : « Eine ArbZG-Ausnahme gilt höchstens 4 Tage am Stück auf derselben Baustelle. »).
- Qui pose l'exception : le droit `sonder.arbzg_ausnahme`, standard `["chefin"]` (`ARBZG_AUSNAHME_ROLLEN`, `rechteKatalog.js`).
- Lecture des jours couverts : 90 jours au plus par appel (migration 20261113432610 ②).
- Jour d'une exception : le jour local Europe/Berlin (banc ⑤).
- Aucun signal de `src/modules/signale1216/signalPlan.js` n'est créé : le refus s'affiche à l'écriture (`ARBZG_SCHREIB_TEXT`), la trace va au Verlauf (aktion « arbzg_ausnahme »).

**Lohn/Projekte : manuell, auf Wunsch des Chefs** — la clé ne lit ni n'écrit rien de la paie ni des projets : elle juge seulement l'écriture du Wochenplan.

**Empfehlung: an** — à allumer en même temps que `planung:arbzg_streng`, jamais avant lui (seule, elle ne change rien) : sans elle, une exception que la Geschäftsführung a posée ne couvre pas la semaine écrite par un Dispo, qui est refusée. Planung, ni paie ni projets.
