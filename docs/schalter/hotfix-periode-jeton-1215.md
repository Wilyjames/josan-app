# hotfix:periode_jeton_1215 — une réponse d'une autre période n'est jamais affichée (REPRISE, correction 14, 15.12.2026)

**Clé** : `read_from["hotfix:periode_jeton_1215"] = "an"` — AUS par défaut. Clé client, sans migration.
Module pur : `src/lib/hotfixPeriode1215.js` (`PERIODE_JETON_SCHALTER`, `periodeJetonAn`, `jetonKasse`, `periodeStand`,
`periodeWert`, `periodeSpeicher`, `wocheVon`).

**Pourquoi.** Repère R28 du concept V2 (ch. 18) : on change de période pendant une lecture ; la réponse de l'ancienne
période ne doit jamais s'afficher sous la nouvelle date. Constat : les crochets du jumeau ignoraient déjà la réponse
tardive (garde `lebt`), mais (a) l'ancienne valeur restait affichée sous la nouvelle date pendant la lecture
(`useLeitstandDaten`, `useStundenKetteDaten`) ; (b) le plan de semaine (`conceptReste/laden.js`) partageait une lecture
en vol sans période : une demande pour une autre semaine recevait la réponse de la première.

## AN
- Chaque lecture tire un jeton lié à sa période (le jour pour le Leitstand et la Kette, la semaine pour le plan) ; seule
  la réponse du DERNIER jeton, de la période affichée, est gardée. Banc : deux requêtes, la première résolue après la
  seconde → la valeur de la seconde.
- Pendant la lecture d'une nouvelle période, l'ancienne valeur n'est plus rendue : l'écran montre son état « wird
  gelesen » d'aujourd'hui.
- Plan de semaine : une lecture en vol n'est partagée qu'avec la même semaine ; le cache n'est rendu que pour la semaine
  courante.
Lecteurs couverts (fichiers complétés, aucune ligne ajoutée) : `zwillingRegler/leitstand/laden.js` (Leitstand, Lage,
Ziele, Regler), `zwillingRegler/stundenKetteLaden.js` (Kette, Ziele du Regler), `zwillingRegler/conceptReste/laden.js`
(Drill, Faden, Kette-Reste, matrice du Regler, « Warum zuerst »). Abdeckung, Mein Zwilling, Machbarkeit : pas de lecture
par période en course (lecture synchrone, ou clé de requête par période) — inchangés.

## AUS
Clé absente, « aus », autre valeur ou carte illisible : le comportement d'aujourd'hui (relevé tel quel dans le banc).

## Rückweg
Éteindre la clé : retour immédiat au comportement d'hier. La clé n'écrit rien (aucune donnée, aucun stockage).

## Accès
Inchangé (mêmes lectures, mêmes droits). Paie non touchée.

## Bancs
`src/modules/zwillingRegler/__tests__/hotfix-periode-jeton-1215.test.jsx` (deux requêtes inversées pour les trois
lecteurs, AN et AUS ; règle pure).
