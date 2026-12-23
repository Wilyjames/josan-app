# netz:wieder_lesen_1223 — après une coupure, l'écran relit ce qui a changé (MA-TELEFON, 23.12.2026)

**Clé** : `read_from["netz:wieder_lesen_1223"] = "an"` — **livrée AUS** (absente). Client seulement ; aucune migration, aucune écriture.
Module : `src/lib/netzWiederLesen.js`.
**Empfehlung: an.**

**Retour / Rückweg** : « aus » ou absente → l'app d'hier.

## Le défaut

Le réseau tombe, un autre poste change le Wochenplan, le réseau revient. L'écran garde l'ancien plan jusqu'à deux minutes et ne le dit pas : les annonces manquées ne sont pas rejouées.

## Clé AN

Au retour du réseau (ou du canal temps réel après un trou), l'app demande les versions, puis relit seulement ce qui a changé. C'est le chemin déjà pris quand on revient à l'onglet. Départ entre 1,5 et 3 secondes après le retour.

## Ce que la clé ne change pas

Les droits, l'envoi des saisies en attente, la saisie en cours (jamais écrasée), l'onglet caché, le filet de deux minutes.
