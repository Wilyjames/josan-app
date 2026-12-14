# concept:zeitbefund_ln_1214

**Clé** : `read_from["concept:zeitbefund_ln_1214"] = "an"` (AUS par défaut). Lue côté client seulement
(`src/modules/ln/zeitbefundLnRegel1214.js`, `zeitbefundLnAn()`). Concept, MANQUE en sous-partie #282 (audit AUTO-LN,
14.12.2026) : « Zeitbefund non lu par la boucle LN ».

**AUS** : la règle n'entre pas dans la file (`regelnMitSchalter`), sa source n'est pas lue (`useC2Quellen` : même objet
gelé vide, aucune requête), l'objectif « LN der Woche spätestens 3 Werktage danach versendet » garde ses deux règles
(le même objet).

**AN** :
- règle `ln_zeitbefund_offen` (lnb, écran LN, orange, `pastille: false` : aucune pastille neuve au menu) —
  « Zeitbefund offen — LN erst nach Freigabe versenden » ;
- le fait : une Schicht d'une semaine écoulée (4 semaines au plus), planifiée et bestätigt, dont le LN du jour n'est pas
  encore belegt (akzeptiert / unterschrieben / abgeleitet) et dont le Zeitbefund porte des Ist-Zeiten erfasst à la
  marque ≠ « ok » (la marque du maillon 6). Un fait par Baustelle et par semaine ;
- la boucle LN (profil lnb, Lage › Mein Regelkreis) : l'objectif `ln_3t` lit aussi cette règle ;
- de `state:ist`, la lecture ne garde QUE « erfasst » et « ok » par Schicht — aucune heure, aucun montant (paie
  intouchée). Lue seulement pour un profil qui ouvre l'écran LN ; pas encore lue : la règle se tait ; lecture refusée ou tombée :
  « nicht gemessen » (jamais un silence). À vérifier sur le staging que le profil LN-Management lit bien `state:ist` :
  sinon son objectif `ln_3t` dira « nicht gemessen ».

**Retour** : clé absente ou ≠ « an » → la file et la boucle d'hier ; rien n'est écrit, rien à défaire.

**Banc** : `src/__tests__/manque-1214/manque-312-282.test.jsx` (⑥ à ⑩).
