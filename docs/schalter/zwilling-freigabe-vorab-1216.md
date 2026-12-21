# zwilling:freigabe_vorab_1216

**Clé** : `read_from["zwilling:freigabe_vorab_1216"] = "an"` (AUS par défaut). FIX-SERVEUR (16.12.2026), audit 3, point B1 :
**un écran du jumeau n'appelle plus une porte que le profil n'a pas**. Clé lue côté client seulement
(`src/modules/zwillingRegler/freigabe1216.js`, `freigabeVorabAn()`). Aucune migration → pas d’entrée dans `ETAT-CIBLE.json` (le banc T12 n’y admet que les gardes lues par une migration).

**AUS** (absente, ≠ « an », carte illisible) : chaque appel passe tel quel (`freigabeTor` rend `ruf()`, `vorabGesperrt`
rend false, `refusMerken` ne retient rien) ; l'écran est identique. Prouvé par `freigabe-vorab-1216.test.js` ① et les
bancs existants `zwillingRegler/**`, `zwillingZustand/**`, `tagesbericht/**` (mêmes échecs qu'à la base, aucun neuf).

**AN** : avant l'appel, les règles DU SERVEUR sont rejouées sur ce que le client sait déjà (aucune lecture de plus) :

| Porte (RPC) | Règle côté client | Écran |
|---|---|---|
| `zwilling_fakten_lesen` (zustandLesen), `zwilling_verteilung_lesen`, `zwilling_meine_ablaeufe_lesen`, `zwilling_regler_lesen`, `zwilling_autonomie_lesen` | session du bureau (sans maId) ET un profil (principal ou secondaire) ∈ `BUERO_PROFILE` | « Nicht freigegeben. » |
| `zwilling_messung_lesen` | profil ∈ liste `ich` rendue par la dernière lecture de la file ; sinon profils du bureau du compte | `nichtFreigegeben` |
| `mein_zwilling_lesen` (Tagesbericht) | session du bureau (sans maId) | hinweis `mein-zwilling.nicht-freigegeben` |

Acteur inconnu → on appelle, le serveur juge (comme hier). Filet : un refus 42501 d'une porte (même nom, mêmes
arguments) est retenu pour la session et la porte n'est plus rappelée.

**Effet attendu** : 42501 lus en prod (14 jours, lecture seule) sur les portes couvertes : messung_lesen 30,
mein_zwilling_lesen 28, regler/autonomie/fakten/katalog_stand/meine_ablaeufe 7 chacune → ≈ 100 sur ≈ 160. Restent hors
de cette clé (pas du jumeau) : bautagebuch_liste 29, stamm_lesen 28, app_state_eigen_schreiben 6, glocke_senden 6,
fristen_wirksam 3. À remesurer après la bascule (même requête, `scripts/fix-1216/messung-serveur.mjs`).

**Paie** : aucun fichier de paie ouvert ni importé.

**Rollback** : clé AUS (aucun état serveur).
