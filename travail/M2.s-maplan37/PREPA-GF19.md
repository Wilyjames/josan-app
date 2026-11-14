# GF-19 (K23.9, train 41) — prêt à écrire, en attente du RENDU de GF-07
M2.s-maplan37, 14.11.2026 12:2xZ. Lecture SEULE : rien n'est écrit dans koordination/**
tant que M2.a2-durch n'a pas rendu GF-07 (ordre …usx9).
Source : `feat/qcm-g1` @d2702ad865 (WIP « ungeprüft », mêlé à K20.15 = ST-02 de C2a : je ne
prends QUE la part koordination). Base de comparaison : origin/m4/train39-gel-1114 @cad00277cf.

## Ce que la tête du jour a déjà réglé — GF-19 rétrécit de moitié
La branche source ajoutait `wirksameAufgabe(t, bisher)`, un second argument à `todoFehler`
et une lecture du magasin dans `koordination/repository.js`, pour que la règle juge la tâche
TELLE QU'ELLE SERA (une édition partielle ne nomme pas `deadline`).
**C'est déjà fait autrement sur la tête du gel** : `koordination/repository.js:248` ne juge plus
une édition à l'entrée, et `:257` lit le magasin puis appelle `todoFehler({ ...bisher, ...t })`
(« rev-koordination 3 : une ÉDITION se juge sur la tâche qui en RÉSULTE »).
→ **Je ne reprends donc PAS** : `wirksameAufgabe`, le 2e argument de `todoFehler`, ni aucune
ligne de `koordination/repository.js`. Un fichier partagé de moins à toucher.

## Ce qu'il reste à écrire (~45 lignes hors bancs, au lieu de ~120)
1. `koordination/logic.js` — `fristPflichtFuerAuftrag(t)` (neuve, exportée) :
   `quelle === "zugewiesen"` ET `zugewiesenVon` non vide ET `besitzerRolle !== zugewiesenVon`.
   Un destinataire nommé sans service (`besitzerId` seul) → la Frist est exigée (côté prudent).
   Les `auto_vorschlag` ne sont pas visés : ils naissent sans porteur (K26.8).
2. `koordination/logic.js` — dans `todoFehler` (l.149 sur la tête du gel), le refus :
   `"Ein zugewiesener Auftrag braucht einen Termin (K23.9)"`.
3. `koordination/index.js` — un export de plus.
4. `components/TeamleiterBereich.jsx` — l'étoile du champ Deadline lit la MÊME fonction
   que la porte (`AufgabeFormular`, ~l.527 et ~l.561 sur la source).
5. `components/BerichtLeser.jsx` — champ « Termin der Aufgabe (Pflicht) » (DatumFeld),
   état `aufgabeFrist`, remis à "" après la pose ; `berichtAufgabeVorlage(b, { frist })`
   passe `deadline` quand la date est SAISIE — jamais déduite de la période du rapport.
6. Bancs koordination à recaler (la source en touche 9) + le banc neuf de l'interrupteur.

## INTERRUPTEUR AUS — `koordination:frist_pflicht_auftrag` (verdict …23tl)
La branche source n'en a pas (règle 5 : il en faut un). Même forme que GF-25, qui vient de
passer : lecteur PUR `src/lib/schalterKarte.js` (aucun import lourd), bloc EN FIN DE FICHIER,
fiche `docs/schalter/koordination-frist-pflicht-auftrag.md`, ligne d'ETAT-CIBLE.json laissée
à M2.t-serveur (son écrivain).
- **AUS (défaut)** : `fristPflichtFuerAuftrag` rend toujours `false` → `todoFehler` ne refuse
  rien de neuf, l'étoile ne s'affiche pas, le champ du BerichtLeser reste facultatif.
  La prod d'aujourd'hui, octet pour octet.
- **EIN** : la règle K23.9 s'applique.
Un seul point de lecture : la fonction elle-même. Les trois écrans la lisent, personne ne
recopie la condition — « une seule autorité : la porte l'exige, l'écran marque le champ,
le banc la lit ».

## Frontières respectées
- `GfCockpit.jsx` (l.73/376/413 sur la source) : **à C1a**, je n'y touche pas.
- Fichiers RAPPELS de M4 (`todo/erinnerungsWaechter.js`, `todo/repository.js`,
  `koordination/components/KoordinationWaechter.jsx`, `push-dispatch`) : non touchés.
  Le banc `todo/__tests__/repository.test.js` est cité par la source : s'il faut le recaler,
  je le DEMANDE à M4, je ne l'écris pas.
- `koordination/repository.js` : plus besoin (voir plus haut).
- Aucun jeton (App.jsx, styles.js, roles.js, backup.js intacts), aucune migration.

## Ce que j'attends pour commencer
Le RENDU de GF-07 par M2.a2-durch sur le bus (M5 en copie). Dès qu'il est là, j'écris sur
`m5/t41-c1b-1114`, un commit, puis RENDU — et je rends la main pour GF-20.
