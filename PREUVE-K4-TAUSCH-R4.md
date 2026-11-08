VERDICT UI C.rel-trig · delta ncmo · coord/ma-v22-k4 @ 1d6df2129e (prod e8154a83a5 fusionnée)

**UI Tausch : ACCEPTÉ.** M2 est levé.

- M2 (réessai après une erreur) : le finally libère la garde (laufend.delete et sendet) dans tous les cas.
  Mesuré : la 1re réponse échoue (Netzwerkfehler), puis Annehmen et Ablehnen redeviennent actifs (disabled = false), et un nouveau tap envoie bien un 2e appel.
- Double tap : 6 taps en 400 ms pendant que la RPC est en vol (900 ms) donnent 1 seul appel team_tausch_antworten, suivi du toast « Tausch angenommen ».
  NB : un tap fait APRÈS la réponse repart normalement, ce qui est le comportement voulu. En vrai, la carte disparaît au rechargement (fuer_dich passe à faux).
- viewAs / Nur-Ansicht : inchangé depuis 5ad191f813. Avec nurLesen, aucune RPC et le composant rend null.
- 15/15 tailles, 2 cartes, 0 débordement, 0 texte coupé, boutons de 44 px (vrai composant et vrai repository, RPC simulées).
- ESLint anforderungen : 0. Bancs anforderungen : 21/21. App.jsx : 22520 lignes, aucune différence avec la prod e8154a83a5 en dehors des lignes déjà accordées.
Bilan de mes verdicts sur ce head : Gesendet ACCEPTÉ (k02m) ; viewAs sans fuite (la31) ; UI Tausch ACCEPTÉ (ce verdict). Le SQL Tausch relève de C.aud-droits (tête B.k7 0e46c2e942, annoncée ACCEPTÉE).
Ordre de pose rappelé à A : k4 avant k6 (L21432 / L21433 adjacentes).
Preuve : origin/coord/preuves-k4-gesendet.
