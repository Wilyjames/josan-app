# fix:v2_beziehung_wort_1220 — V2 · Beziehung: ein einziges Wort für die Bindung (concept 5.3, l. 338)

**Profil** : kein eigenes Profil und kein eigenes Recht — Regel des Rechenkerns (Dossier und Zeit-Verträge), für jedes Büro-Profil, das die V2 sieht (Geschäftsführung, Büro, Disposition). Kein Mitarbeiter-Profil, kein Planspiel.

**Clé** : `read_from["fix:v2_beziehung_wort_1220"] = "an"` — livrée **AUS**. Lue par `src/modules/v2/dossier/beziehungWortTor.js` (`beziehungWortAn`).
Seul « an » allume ; carte absente, illisible ou toute autre valeur = AUS.

**Retour** : clé absente ou ≠ « an » → les trois portes (`beziehungPruefer`, `relationPruefer`, `beziehungBauer`) rendent la fonction d'origine ELLE-MÊME (`toBe`) ; les deux moteurs ne sont PAS modifiés (aucune ligne de `dossier/beziehung.js` ni de `zeit/vertraege.js` : un banc épingle l'empreinte de `vertraege.js`).

## Pourquoi
Le concept 5.3 (l. 338) dit : « Une relation peut être obligatoire, alternative, facultative ou provisoire », avec début, fin, source, version, lecture, vérification et visibilité — UN SEUL vocabulaire. La prod en avait deux (ERREUR ouverte depuis AUDIT-04-05) :
| Moteur | Mots |
|---|---|
| `dossier/beziehung.js` (BINDUNGEN) — celui du concept | pflicht · alternativ · fakultativ · provisorisch |
| `zeit/vertraege.js` (RELATION_ARTEN) | pflicht · alternative · optional · vorlaeufig |

## Ce que fait la clé
- **Mot unique** = celui du concept et du dossier. La table de correspondance vient de `src/modules/v2/modell/audit54.js` (`bindungEinheitlich`, `NACH_VERTRAEGE`, tirées de `BINDUNGEN` et `RELATION_ARTEN`, jamais recopiées ; les fonctions PURES, pas `audit54Tor.js` dont la clé est une autre) ; la porte rapporte le mot reçu au mot que CHAQUE moteur attend avant de l'appeler.
- **AN** : la porte fait que `dossier/beziehung.js` comprend aussi alternative / optional / vorlaeufig (rapportés à alternativ / fakultativ / provisorisch) ; `zeit/vertraege.js` comprend aussi alternativ / fakultativ / provisorisch. `beziehungBauer` construit la relation avec le mot unique. Un mot inconnu reste une erreur (« bindung unbekannt », « art unbekannt »), jamais deviné.
- **Aucune valeur stockée ne change** : la table n'est lue que pour COMPRENDRE un mot. Rien n'est écrit, aucune migration.
- **Sans hôte** : la porte n'a AUCUN appelant aujourd'hui (l'hôte naturel, `anschluss/audit16.js`, reste AUS par décision) ; aucun écran ne lit ce mot ; le moteur seul est livré et prouvé par ses bancs. Un futur hôte prend sa fonction dans `beziehungWortTor.js`.

**Empfehlung: an** — rien n'est lu en base, rien n'est écrit : un mot de plus est compris, aucune valeur n'est réécrite.
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant, aucun motif d'absence, aucune ville, aucun id à l'écran.

## À allumer avec
Rien : la clé est indépendante (aucun écran). Elle n'a d'effet que chez un hôte qui appelle `beziehungWortTor.js`.

## Rückweg
Remettre la clé à « aus » (ou la retirer) : les portes rendent `pruefeBeziehung`, `pruefeRelation`, `beziehung` eux-mêmes ; sortie identique à l'octet. Retrait complet : supprimer `dossier/beziehungWortTor.js`, le banc et la ligne ajoutée à `audit54.test.js` ; rien d'autre n'a été touché. Rien en base.

## Fichiers
- `src/modules/v2/dossier/beziehungWortTor.js` (neuf, la clé ; importe `modell/audit54.js`) · `src/modules/v2/modell/__tests__/audit54.test.js` (liste exacte des appelants : + `beziehungWortTor.js`)
- Aucun moteur modifié : `dossier/beziehung.js` et `zeit/vertraege.js` restent à l'octet.

## Bancs
- `src/modules/v2/dossier/__tests__/beziehung-wort-1220.test.js` : AN = un seul vocabulaire lu des deux côtés, mot inconnu refusé, valeurs inchangées ; AUS = même résultat que la prod (référence calculée à l'exécution : le moteur appelé directement) et identité `toBe`.

## Standardwerte
Aucune valeur à régler : un interrupteur. Clé absente = AUS.
