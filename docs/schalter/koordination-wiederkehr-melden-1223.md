# `koordination:wiederkehr_melden_1223` : un problème qui revient est enfin noté

**Clé** : `read_from["koordination:wiederkehr_melden_1223"] = "an"`, AUS par défaut (absente). Client seulement, aucune migration.
Agit seulement avec `koordination:befund_wiederkehr` (déjà allumée en production).

**Pourquoi** : la règle GF-21 (K23.7) existe et sa clé est allumée, mais aucun écran n'appelait sa porte `faktenGesehen` : rien n'était noté,
aucune Aufgabe ne naissait. Son déclencheur était resté sur l'ancienne branche `feat/qcm-g1` @48a53638f61.

**AN** : quand la Geschäftsführung ouvre son cockpit et fait un geste, l'app note les SORTES de problèmes du Morgen-Digest (« LN fehlt »,
« Tankbeleg fehlt »). Une sorte vue trois jours distincts en quatre semaines entre dans **UNE seule Aufgabe** du Teamleiter
(corrigé le 24.12 : avant, une Aufgabe par sorte, 22 d'un coup dans la base inventée) :
- une nouvelle Aufgabe au plus par jour et par destinataire ; tant qu'elle est ouverte, une sorte neuve entre dans la même ;
- le titre dit combien (« 22 organisatorische Probleme klären: LN fehlt, … und 19 weitere »), le texte nomme chaque sorte et son nombre ;
- une sorte qui n'est plus là en sort ; quand il n'en reste aucune, l'Aufgabe se ferme d'elle-même (« erledigt », Verlauf « Automatisch ») ;
- ce qui n'est pas lu (source en route, file du serveur absente, « nicht gemessen ») n'est jamais tenu pour réglé ;
- aucune cloche. Le texte ne porte jamais un projet, un nom ou un fait médical : le nom de la règle seulement.

**À savoir avant d'allumer** : l'Aufgabe naît, change et se ferme quand la Geschäftsführung ouvre son cockpit, pas la nuit. Fermée à la main,
une sorte ne revient qu'après trois jours de plus, et jamais dans une seconde Aufgabe le même jour.

**AUS / Rückweg** : plus aucun appel. L'Aufgabe déjà née reste et se ferme à la main ; le journal déjà écrit n'est plus lu.

**Banc** : `src/modules/koordination/__tests__/anciens-1223-wiederkehr-melden.test.js`.
