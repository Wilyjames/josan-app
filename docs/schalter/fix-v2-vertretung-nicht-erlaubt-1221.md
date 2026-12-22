# fix:v2_vertretung_nicht_erlaubt_1221

**Clé** : `read_from["fix:v2_vertretung_nicht_erlaubt_1221"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js. Client seulement : aucune migration, aucune écriture en base, aucune lecture de plus (la V2 garde la réponse que la lecture du Vertretungsplan reçoit déjà).
**Profil** : tout profil qui voit les sources V2 sans être la leitung — en pratique Einsatzleitung et Verwaltung (Wochenplan V2, Mein Zwilling, bandeau des sources).
**Rückweg** : clé absente, illisible ou ≠ "an" → chaque écran rend exactement ce qu'il rendait (« Vertretungsplan: nicht gelesen », « Büro: Vertretungsplan nicht gelesen », compte d'hier). SQL : `update public.app_config set value = value - 'fix:v2_vertretung_nicht_erlaubt_1221' where key = 'read_from';`

**Pourquoi** : recensement C2-NICHT-GELESEN (22.12, app montée, monde PGlite inventé et complet, clés de prod AN) : pour Einsatzleitung et Verwaltung, 48 mentions « nicht gelesen » viennent du Vertretungsplan (« Vertretungsplan: nicht gelesen », « Büro: Vertretungsplan nicht gelesen », « 2 Quellen nicht gelesen », « Quellen: 13 gelesen · 2 nicht gelesen »). Le serveur a pourtant RÉPONDU : la RPC `tagesbericht_vertretungsplan` est réservée à la leitung (raise 42501 « Keine Berechtigung », migration 20261125200000) ; `src/lib/v2Zufuhr.js#v2VertretungLaden` jetait cette réponse (null, inchangé). La donnée existe, elle n'est pas pour ce profil : le mot juste est « nicht erlaubt », comme pour les autres sources sans droit.

**Ce que la clé fait** :
- `src/modules/v2/anschluss/vertretungErlaubt1221.js` (nouveau) garde la DERNIÈRE réponse : refus 42501 → refusé ; plan lu → non ; toute autre panne (réseau, 22023, autre code, rien) → non. `src/modules/tagesbericht/repository.js#vertretungRepository.planLesen` (une ligne complétée : un `.then` qui rend la réponse telle quelle) la lui dépose, quel que soit l'appelant (V2, Planspiel, écran Vertretung).
- Clé AN et refus :
  - `quellenZeit.js` : le Vertretungsplan passe « nicht erlaubt » (sans heure), comme une source sans droit ; compté « nicht erlaubt » ;
  - `QuellenBand.jsx` (bandeau simple) : la puce dit « Vertretungsplan: nicht erlaubt » (`data-zustand="nicht erlaubt"`) ; le bandeau se redessine quand la réponse arrive (abonnement ; `QuellenZeit`/`QuellenZeitVoll` remontés par `key` : leurs lignes épinglées restent intactes) ;
  - `EchtAnsicht.jsx` : « Büro: Vertretungsplan nicht erlaubt (nur für die Leitung) » au lieu de « Büro: Vertretungsplan nicht gelesen » (ce texte exact seulement) ;
  - `ansicht/quellenUnten1221*.js*` : une puce « nicht erlaubt » ne compte plus dans « N Quellen nicht gelesen » ; le résumé dit « · N nicht erlaubt ».
- Jamais un faux « gelesen » ni un faux 0 : aucun plan n'est deviné, aucun verdict Büro n'est calculé, rien n'est élargi (un profil déjà sans le droit reste « nicht erlaubt »). Toute lecture qui échoue autrement reste « nicht gelesen ».
- Limite : la ligne « Mitarbeiter-Dokumente » de l'Einsatzleitung (masque des pièces médicales) et les lignes par domaine (`concept:v2_domaenen_alle_1219`) ne changent pas.

**Fichiers** : `src/modules/v2/anschluss/vertretungErlaubt1221.js` (nouveau) ; lignes changées EN PLACE dans `src/modules/tagesbericht/repository.js` (2), `anschluss/quellenZeit.js` (2), `anschluss/QuellenBand.jsx` (4), `anschluss/EchtAnsicht.jsx` (3), `ansicht/quellenUnten1221.jsx` (2), `ansicht/quellenUnten1221Schalter.js` (2) — aucune ligne ajoutée ni retirée. Générés : `fichenIndex.json`, `schalterManifest.json`, `src/modules/v2/ansicht/__tests__/_montagesFremd.js`.
**Bancs** : `src/modules/v2/anschluss/__tests__/vertretung-nicht-erlaubt-1221.test.jsx` (UTC et Europe/Berlin, 19 tests) : mémoire de la réponse (42501 seul, clé AN seule) ; quellenZeit AUS identique, AN seul le Vertretungsplan change ; texte du Büro exact ; compte du bandeau AUS identique ; planLesen : refus → réponse telle quelle ET refusé, plan ou panne réseau → non ; hôtes (lignes changées en place).
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an**.
