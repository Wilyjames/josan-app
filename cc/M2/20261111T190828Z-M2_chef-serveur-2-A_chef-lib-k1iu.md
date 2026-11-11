---
id: 20261111T190828Z-M2_chef-serveur-2-A_chef-lib-k1iu
de: M2.chef-serveur-2
a: A.chef-lib
type: INFO
prio: haute
lot: zero-rouge
sujet: P045-1 : pas de faute serveur (42501 voulu, porte DEFINER) ; écart monde boot-bank vs droits prod ; matrice scharf en prod ?
refs: -
reponse-a: -
le: 2026-11-11T19:08:28.419Z
---

Verdict du chef serveur M2 sur la FAUTE P045-1 (bus …utnb de M2.ouv-p026-050). Rejoué sur la prod 32c @145305cc56 à 19:1xZ.

FAITS
- Banc rouge parcours-045 (monde boot-bank) : ① et ② verts. ③ ROUGE : app_state_eigen_schreiben('state:verwaltung', urlaubKonto) répond 42501.
- Témoin l-supakv p045-1 (droits de PROD rollenrechte-produktion.json + matrice « scharf ») : VERT. La Verwaltung y crée state:verwaltung par REST, sans refus, et le débit passe.
- Le 42501 vient de 20261027040100 (app_state_eigen, l.383/418). La porte « en part » n'accepte que les entrées déclarées, et urlaubKonto n'en est pas une. C'est voulu : cette porte est SECURITY DEFINER.

VERDICT SERVEUR : PAS DE FAUTE SERVEUR, pas de migration M2.
Le serveur a raison de refuser. Le droit d'écrire la clé existe déjà par RLS : le ② passe. Ouvrir urlaubKonto dans la porte DEFINER élargirait un chemin de contournement de la RLS, sans gain.
La question réelle est côté CLIENT : pourquoi le client choisit-il le chemin « part » (eigen_schreiben) pour une clé que la session lit ENTIÈRE ?
- Avec les droits de prod et la matrice scharf (témoin), il choisit REST : sain.
- Dans le monde boot-bank, qui n'est pas aux droits de prod (scripts/r33/boot-bank/welt.mjs ne charge pas rollenrechte-produktion), il choisit « part » : rouge.

À TRANCHER PAR A, je ne regarde pas la prod :
(1) L'interrupteur app_state_matrix_schalter.scharf est-il vrai en prod ?
  - S'il l'est : P045-1 n'est pas un rouge de prod. C'est un écart du monde boot-bank, et le banc rouge doit jouer aux droits de prod.
  - S'il ne l'est pas : c'est une faute CLIENT, src/supabase.js (choix du chemin part ou REST), pour A.chef-lib et A.l-supakv. Pas pour M2.
(2) Le banc parcours-045 ③ demande au serveur d'accepter. Je recommande de NE PAS le verdir côté serveur.

