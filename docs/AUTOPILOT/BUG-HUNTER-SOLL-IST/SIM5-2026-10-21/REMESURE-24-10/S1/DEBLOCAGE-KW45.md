# Déblocage KW45 (demande de d2, 24.10 ~23h50 UTC) — réponse de S1 (bureau)

Demande reçue : S1B mesure 0 Einsatz à KW45 (02-08.11, semaine FIN) pour
M01, M02, M03 ; `origin/sim5/kap-06-planung` arrêtée sur « précondition T3
non remplie, j'attends » (5c2a31f63). Mission confiée à S1 (comptes
bureau, profil Einsatzleitung) : vérifier T3, puis tenter un geste réel
d'affectation KW45 selon la fixture, puis nommer précisément toute
précondition hors de portée.

## ① La précondition T3 est déjà levée (pas le blocage actuel)

`origin/sim5/kap-06-planung` (5c2a31f63, 23.10 08h54 UTC) attendait un
commit « Lohn : créneau rendu T3 » sur `sim5/kap-lohn` avant de se
connecter (règle « un compte à la fois », anti-collision de jeton). Ce
commit existe bel et bien : `418b2e6344` (23.10 09h03 UTC, titre « Lohn :
créneau rendu T3 — ÜZ/AZK sans instance, A17 DONNEE_ABSENTE »), posté 9
minutes après l'arrêt. La branche `kap-06-planung` est restée arrêtée
sans jamais reprendre après ce rendu — elle est périmée, pas bloquante.
**T3 n'est donc pas la cause du 0 Einsatz mesuré par S1B.**

## ② Geste réel tenté, sous p-rolle-einsatzleiter, staging (build index-Biw7pYda.js → index-BmqQyz9R.js)

Mécanisme d'ouverture du Kasten utilisé (trouvé cette passe pour S028,
voir `ist/kapitel-06.json`) : clic sur la carte résumée
(`data-anker="wochenplan.karte"`) → `openKasten` → formulaire réel avec
champs `k2-gemeldet-feld`.

| Sujet | Site/fonction (fixture) | Résultat |
|---|---|---|
| **M01 Alice Muster** | A · 150 SA | ⛔ Refusée — Psychologische Untersuchung, Bahnarzt-Untersuchung, Aufenthaltstitel/Arbeitserlaubnis, Prüfungsschein (dont 100 SI) tous **fehlt**. Capture : `evidence/remesure-24-10-chap6-s027-s028/s028-apres-choix.png` |
| **M02 Benoit Muster** | A · 100 SI | ⛔ Refusée — alerte quasi-identique mais encore plus large : Psychologische Untersuchung, Bahnarzt-Untersuchung, Aufenthaltstitel/Arbeitserlaubnis **fehlt**, PUIS la totalité du catalogue de Prüfungsscheine listée comme manquante (100 SI, 150 SA, 200 ARB, 250 BAE, 275 MO Lf, 300 SAS, 325 BÜP, 350 HBÜP, 375 HIB, 400 ATWS BED, 425 WS HFE — **tous** fehlt, pas seulement ceux de sa fonction). Capture : `evidence/deblocage-kw45-m02-m03/m02-apres-choix.png` |
| **M03 Cem Muster** | B · 150 SA | Non concluant — mon script n'a pas réussi à rouvrir correctement la carte du chantier B après navigation (timeout sur le champ). Pas une nouvelle donnée : juste un script pas assez robuste cette fois pour cibler la bonne carte (repérage géométrique par position Y, à raffiner). Pas rejoué dans le budget de cette passe, vu que M01+M02 suffisent déjà à établir le motif. |

Aucune affectation n'a été fabriquée ni persistée dans aucun des deux cas
(refus visible à l'écran, rien forcé). Conforme à l'instance_policy du
Soll : « pour un rôle personnel non éligible, vérifier le refus, sans lui
inventer le droit ».

## ③ Cause précise, et qui peut la lever

**Ce n'est pas un geste de planning manquant côté Einsatzleitung** : le
geste existe, fonctionne, et est correctement bloqué par la validation.
**La cause est en amont, côté Verwaltung**, et déjà documentée :

- La fixture (`paket/03-FIXTURE-5-MA.json`) déclare pour CHAQUE salarié
  (M01-M05) : `"qualification_state_after_step_15": "documents typés
  requis valides pour la fonction et la date ; contrôle effectué"` — à ce
  stade de la campagne, leurs documents sont censés être déjà valides.
- S015 (chapitre 3, « Nous réclamons puis contrôlons réellement un
  document ») est exactement l'étape qui doit poser ce contrôle, et elle
  dépend du même pipeline d'écriture Verwaltung
  (`dokumentSpeichern`→`sSet`→`storage.js:711 seriellSchreiben`) déjà
  prouvé cassé cette passe par **ABW-S013-S017-S019-S020-PERSISTANCE-RECONFIRME-24-10**
  (`ist/kapitel-03-04.json`) : Speichern cliqué, aucun toast, **zéro
  requête réseau** vers la ressource métier.
- L'alerte de M02 listant la quasi-totalité du catalogue de Prüfungsscheine
  comme manquante (pas seulement sa fonction) est cohérente avec une
  table de qualifications restée **entièrement vide** pour tous les
  salariés — exactement ce qu'on attend si aucune écriture Verwaltung n'a
  jamais abouti, plutôt qu'une lacune propre à un seul salarié.

**Conclusion** : aucun geste côté Einsatzleitung (bureau) ne peut lever ce
blocage — la validation a raison de refuser tant que les documents
n'existent pas réellement en base. **Qui peut la lever** : une ligne de
correction (Opus) doit d'abord fermer l'écart de persistance Verwaltung
(`storage.js:711`, piste déjà donnée dans `kapitel-03-04.json`) ; ensuite
Verwaltung (ou une ligne de mesure avec ce compte) doit rejouer
S013/S015/S017/S019/S020 pour que les documents de qualification
s'enregistrent réellement. Ce n'est qu'à ce moment que KW45 pourra
accueillir une affectation M01-M05 qui tienne, et que S1B retrouvera des
Einsätze non nuls.

## Preuves

- `evidence/remesure-24-10-chap6-s027-s028/s028-apres-choix.png` (M01)
- `evidence/deblocage-kw45-m02-m03/m02-apres-choix.png` (M02)
- `scripts/sim5/deblocage-kw45-m02-m03.mjs` (script de cette vérification)
- `ist/kapitel-03-04.json`, `ist/kapitel-06.json` (écart et geste
  d'ouverture déjà documentés)
- `paket/03-FIXTURE-5-MA.json` (qualification_state_after_step_15)
- Historique git : `origin/sim5/kap-06-planung@5c2a31f63` (arrêt),
  `origin/sim5/kap-lohn@418b2e6344` (T3 rendu, 9 min après)
