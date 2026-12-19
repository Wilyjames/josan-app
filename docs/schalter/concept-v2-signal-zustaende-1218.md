# concept:v2_signal_zustaende_1218 — V2 · Signale vollständig: vier Zustände, Link zum Dossier, keine Doppelmeldung (plan 1217, fenêtre V2-RACCORD, R4)

**Clé** : `read_from["concept:v2_signal_zustaende_1218"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/anschluss/schalter.js` (`v2SignalZustaendeAn`). Effet seulement avec `concept:v2_signale_1218` AN
(les signaux V2 dans « Meine Signale ») et `concept:v2_echte_daten_1217` AN (l'état réel).

**Migration** : `supabase/migrations/20261218170000_v2_signal_marken.sql` (inverse : `supabase/rollback/20261218170000_v2_signal_marken_inverse.sql`,
liste NACH de vertretung-pglite). Table `public.v2_signal_marken` (dossier_id, profil, gelesen_am, uebernommen_am, ausgefuehrt_am,
ergebnis_geprueft_am, version, geaendert_von, geaendert_am). Droits : lire et poser seulement avec `hat_recht('ansicht.plan')` ET
le profil marqué porté par le compte (`rolle_aus_drole(profil)` ∈ `rollen_von(auth.uid())`, Vertretung comprise). Aucune
suppression. Une marque ne recule jamais (déclencheur). Aucune donnée de personne, aucun motif, aucune paie.

**Profil** : jedes Profil mit der Ansicht „plan“, das ein V2-Signal bekommt; es setzt nur die Marken seines eigenen Profils (`src/modules/v2/anschluss/marken.js`).

**AN** (concept V2 §12.3 et §12.2) :
- quatre états distincts : « Gelesen », « Übernommen », « Ausgeführt », « Ergebnis geprüft » (12.3 r. 3). Le moteur
  (`propagation/benachrichtigung.js`) les lisait déjà ; ils sont désormais gardés, par dossier et par PROFIL (un signal V2
  s'adresse à un profil, jamais à une personne). « Ergebnis geprüft » ferme le signal et coupe l'escalade.
- « Meine Signale » dit l'état et « Dossier im Wochenplan V2 » ; la ligne porte `ziel` (vue plan, ancre
  `v2.wochenplan.band`, la Schicht) — seulement au profil qui a la vue « plan » (12.3 r. 1 : « le dossier autorisé »).
  `MeinZwilling.jsx` est épinglé : la ligne y reste un texte ; les gestes sont dans le dossier.
- le dossier = le verdict de la Schicht dans le Wochenplan V2 (`EchtAnsicht.jsx`, bloc ouvert) : l'état et les quatre
  boutons (`SignalMarken.jsx`). La base est chargée à la demande ; une erreur dit « nicht gespeichert ».
- une réponse sur une version dépassée est montrée sans fermer la demande actuelle (12.3 r. 4, règle du moteur).
- pas de doublon V1/V2 (12.2) : une ligne par dossier et par profil ; aucune ligne V2 dans la Glocke (canal « still »).
  Rattachement à une cloche V1 SEULEMENT si les identifiants concordent, jamais par texte (décision COORD 18.12) :
  · sous cette clé, la cloche V1 à l'Einsatzleitung (`bestaetigung/absenz.js` `abwesenheitNotif`, ligne existante complétée)
    porte l'identifiant de la Schicht `abwesenheit-konflikt:<Woche>:b<Block>:t<Tag>:p<n>` (même forme que la cloche MA ;
    aucun motif dans l'identifiant ; texte inchangé). AUS : la cloche d'hier, à l'octet. Avec un identifiant, une réémission
    pour la même Schicht remplace au lieu d'empiler (règle du dépôt des cloches, comme pour la cloche MA) ;
  · la couche SIGNALE (`signale1216/anbindung.js` `glockeKanalAnbringen`, ligne existante complétée) passe la dernière liste
    de la Glocke à la V2 (`signaleTor.js` `v2GlockeMelden`, gardée seulement sous la clé) ;
  · « Meine Signale » dit « dieselbe Meldung wie in der Glocke » et le dossier le redit ; les anciennes cloches du même type
    SANS identifiant ne sont pas rattachées et le dossier les compte : « … ohne Schicht-Kennung — nicht zugeordnet » ;
    Glocke non lue : rien n'est affirmé.

**Rückweg** : clé absente ou ≠ "an" → rien n'est lu ni écrit, « Meine Signale » identique à l'octet, aucun bouton.
Migration : l'inverse retire table, déclencheur et fonctions (les marques sont perdues ; les signaux redeviennent « neu »).

**Banc** : `src/modules/v2/anschluss/__tests__/signal-zustaende-1218.test.jsx`, `signal-marken-1218-pglite.test.js`.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: an** — Am 18.12 21:59Z schon « an »; wirkt erst mit concept:v2_signale_1218 und concept:v2_echte_daten_1217 (Liste Nr. 26, 27).
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
