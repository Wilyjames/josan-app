# planspiel:baustelle_weg_1222 — Planspiel « Was wäre, wenn? » : « Eine Baustelle fällt weg » (C2-KONZEPT, 22.12.2026, trou T7)

**Clé** : `read_from["planspiel:baustelle_weg_1222"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspiel1215/host/baustelleWeg1222.js` (`baustelleWegAn`, calcul `baustelleWeg`, liste `baustellenDerWoche`),
utilisée par `host/WennSimulation1221.jsx` (troisième question du bloc « Probe auf der echten Woche ») et
`host/wennSimulation1221.js` (`stadtMarken`, art « baustelle »).

**Base** : prod h88 dbfa2a166c + `c2/planspiel-wenn-mb-fix-1222` (86877845bb, PRÊT, pas encore en prod).

**Retour / Rückweg** : « aus » ou absente → le bloc garde ses deux questions d'hier, à l'octet (banc ②) ; aucun calcul. Retrait
complet : supprimer `host/baustelleWeg1222.js`, et les lignes commentées « T7 » de `WennSimulation1221.jsx` (import, `fragen`,
`baustellen`, branche du `useMemo`, `BaustelleErgebnis`, la liste « Welche Baustelle fällt weg? ») et de `wennSimulation1221.js`.

**Pourquoi** : carte `docs/plan-1217/compte2/PLANSPIEL-KONZEPT-ABDECKUNG-1221.md`, trou T7 : « Baustelle fällt weg » n'existait
nulle part (ni dans l'app ni dans le Planspiel). Ordre du Chef (22.12) : « lance tout ce qui manque pour que le concept soit complet ».

## Ce que fait la clé AN

Dans Planspiel › « Was wäre, wenn? » › « Probe auf der echten Woche », une troisième question « Eine Baustelle fällt weg », puis
la liste des Baustellen qui ont une Schicht dans la semaine lue. Pour la Baustelle choisie :

- **ce qui disparaît** : ses Schichten de la semaine, jour (TT.MM.JJJJ) et postes (« 1 × 100 SI, 1 × 150 SA »), et les
  Personenstunden (durée × postes) ;
- **qui devient libre** : les personnes qui y étaient affectées, avec leurs jours (règle des noms de la V2, `namenSicht`) ;
- **ce qui devient couvrable ailleurs** : les Schichten de la semaine que la lecture juge aujourd'hui « nicht möglich »
  (`l.r.verdikte`) et que le moteur couvre une fois la Baustelle retirée — avec qui ; celles qui restent ouvertes sont dites.
- Le calcul est **celui du moteur des Szenarien** (`v2/resilienz/ersatz.js#besteZuteilung`, le même que « Jemand fällt aus ») :
  la Baustelle retirée (besoins et affectations), les autres affectations FIXES, les Schichten ouvertes cherchées. Aucune règle neuve.
- Le moteur refuse quand le plan porte déjà une double affectation : c'est **dit**, avec la personne, comme pour « Jemand fällt
  aus » ; rien n'est calculé à sa place.
- La ville : la Baustelle qui tombe en rouge « Probe: Baustelle fällt weg », celles qui deviennent couvrables « Probe: wird
  deckbar », l'Einsatzleitung « Lücken werden deckbar / bleiben offen / Leute werden frei » — en mots, sans chiffre.
- **Rien n'est écrit** : c'est une copie lue ; « Nur durchgespielt: im Einsatzplan wird nichts geändert. »

**Profil** : les profils qui voient le bloc (`planspiel:wenn_simulation_1221`). Aucun montant.

**Dépend de** : `planspiel:wenn_simulation_1221` (le bloc), `concept:v2_echte_daten_1217` (la semaine lue).

## Empfehlung

**Empfehlung: an** — c'est la question du concept qui manquait ; lecture seule, même moteur que « Jemand fällt aus ».

## Bancs

`src/modules/planspiel1215/host/__tests__/baustelle-weg-1222.test.jsx` (UTC et Europe/Berlin) ; preuve dans l'app : capture
Chromium (`docs/plan-1217/compte2/outils/p1p2-cap-1222.mjs`, monde de banc, clés de prod AN).
