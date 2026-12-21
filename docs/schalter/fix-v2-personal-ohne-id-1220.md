# fix:v2_personal_ohne_id_1220 — V2 · Dossier « Zwei Baustellen » und Gründe : kein technischer Schlüssel in den Texten des Personal-Motors (compte 3, ordre C3 10:22Z, 20.12.2026)

**Clé** : `read_from["fix:v2_personal_ohne_id_1220"] = "an"` (`schalterAn`, `src/lib/schalterKarte.js`) — **livrée AUS** (absente).
Clé client, sans lecture serveur, sans migration, sans écriture. Lue par `src/modules/v2/anschluss/personalKeineId1220.js` (`personalOhneIdAn()`).
Le module ne s'appelle pas « personalOhneId » : ce nom contient « lOhn » et la garde de paie (/lohn/i) le prendrait pour de la paie.

**Profil** : jedes Profil, das das V2-Dossier und die V2-Verdikte mit Gründen sieht (Dossier, Lage « Warum? », Wochenplan, Krise, Vergleich), also wie `concept:v2_echte_daten_1217`. Die Clé ändert nicht, wer was sieht.

**Retour** : la clé absente (ou « aus », ou toute autre valeur, ou une lecture qui lève) rend le texte du moteur, tel quel (même chaîne, rendu identique à l'octet).

## Pourquoi

Lot frère de `fix:v2_dossier_ohne_id_1220`, même règle I de `concept:v2_ohne_id_null_1219` : aucun identifiant technique visible ;
là où l'engagementId servait de nom, on écrit la Baustelle et la Schicht. Le lot 2 avait signalé d'autres textes du moteur personnel
qui écrivent des engagementIds bruts (forme « KW51-2026|0|0 »). Ce lot les reprend un par un.

## Ce que fait la clé AN

- `anschluss/echt.js` `doppeltFall` : la phrase de `personal/fragen.js` `koennenTeilen` (Dossier, carte « Zwei Baustellen, ein
  Mitarbeiter ») passe par `textOhneIds`. Lignes concernées :
  - l. 50 (« auf <id> bleibt … unbesetzt ») et l. 57 (« zu bestätigen (<id>) »), quand une Baustelle n'a pas de nom ;
  - l. 59, cas « Ja » : « MA-01 arbeitet bei KW51-2026|0|0. » devient « MA-01 arbeitet bei Baustelle Nord · Mo 14.12., 22–6 Uhr. ».
- `anschluss/datenFehlen.js` `mitDatenstand` : le grund `BEDARF_DOPPELT` de `personal/motor.js` l. 127
  (« Bedarf <id> wurde doppelt gemeldet … ») devient « Bedarf Baustelle Nord · Mo 14.12., 22–6 Uhr wurde doppelt gemeldet … ».
  Ce code seulement : `DOPPELT_EINGEPLANT` et `RESSOURCE_GETEILT` relèvent de `fix:v2_dossier_ohne_id_1220`.
- Le nom vient des bedarfe de la saisie : « Baustelle X · Schicht », ou la Schicht seule sans Baustelle. L'horaire est écrit comme
  `segmentText`. Un id que la saisie ne connaît pas reste tel quel ; le texte n'est jamais réécrit au-delà des ids connus.
- Aucun nom ajouté, aucun montant. Le moteur n'est pas touché. Les ids restent dans les attributs `data-*`, qui ne s'affichent pas.

## Vu, et non visible dans l'app réelle (pas de crochet)

- `personal/fragen.js` l. 91, 93, 94 (`mitVerstaerkung`, « Gelöst: <id> … », « Weiterhin offen: <id> … ») : ce texte ne sert que
  dans les chemins Kopie (tranche 17.2, `warum/dossier.js` nachweis172 sur welt172). `V2Nachweis` réel n'affiche pas `alternative.text`.
- `personal/antwortWirkung.js` l. 64 (« <id> wird … ») : `antwortEcht.js` reconstruit son texte à partir des compteurs de wechsel ;
  la phrase du moteur ne va pas à l'écran.
- `personal/motor.js` l. 127 : le plan réel ne produit pas ce grund (un engagementId est unique par Kasten et par jour). Le crochet
  est quand même posé, parce que le grund passe par les gruende du verdict et s'afficherait.
- Dans le monde de la scène (lot A), les sources Mitarbeiter-Dokumente et Schulungen ne sont pas lues : le cas « Ja » ne s'y produit
  pas et la phrase affichée (« … (Nord, Süd). ») n'a pas d'id. Le banc ③ prend donc la saisie RÉELLE de ce monde, sources personnel
  marquées lues, sur la vraie fonction `doppeltFall`.

## Hors de cette clé (signalé, non corrigé)

Le Vergleich montre « KW51-2026|0|1 und KW51-2026|3|3 bleiben geschützt. » (`szenario/krise.js` l. 192 ou `ziel/varianten.js`
l. 430–435). Ce texte ne vient pas du moteur personnel ; un autre lot devra le traiter.

## Bancs

`src/__tests__/personal-ohne-id-1220/personal-ohne-id-1220.test.jsx`, sur la scène VRAIES DONNÉES de c2-vsk-1219, monde du lot A :

- ① AUS = octet sur Dossier, Lage, Wochenplan, Krise et Vergleich. La référence est le rendu clé absente, dans le même processus.
  On compare « aus », « ein », « AN », « » et « true », puis une clé CASSÉE (sa lecture lève).
- ② AN à l'écran : aucun id de ces textes dans le texte, ni dans title, aria-label, alt ou placeholder.
- ③ La vraie chaîne `doppeltFall`, cas « Ja » : AUS = le texte du moteur (même chaîne, avec l'id) ; AN = la phrase exacte, sans id.
- ④ `BEDARF_DOPPELT` produit par le vrai moteur (un bedarf déclaré deux fois), puis `mitDatenstand` : AUS = la même chaîne ;
  AN = sans id ; les autres grunds inchangés.
- ⑤ Fonctions pures : les formes exactes de fragen.js l. 50, 57, 59 et motor.js l. 127 ; `schichtZeit` = `segmentText`.
- Contre-épreuve : sans les deux crochets (echt.js, datenFehlen.js), ③ AN et ④ AN sont rouges.

`src/__tests__/c2-aus-octet-global-1219/_lotsBloecke.json` : 4 blocs (echt.js : import et `satz` ; datenFehlen.js : import et `map`).

**Empfehlung: an** (avec `concept:v2_ohne_id_null_1219` et `fix:v2_dossier_ohne_id_1220`). Lohn/Projekte : manuell, auf Wunsch des Chefs (ce lot n'y touche pas).
