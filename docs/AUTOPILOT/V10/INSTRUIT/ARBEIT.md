# DOSSIER INSTRUIT · KONSTAT K-0067 — compile le 2026-08-28 09:08

L'entree du registre, verbatim :

    {"id":"K-0067","am":"2026-08-28T07:36:09.560Z","art":"wiederaufnahme","defekt":"n370","schluessel":"n370|les-taux-horaires-vivent-hors-de-la-serrure-de-la-paie","was":"REPRIS DANS LA FILE (28.08, Claude, audit du pool). La mise de cote etait JUSTE dans son constat — le mesureur R11 avait adopte l arbre sale d un tick mort, mesure que le GESTE 1 etait fait et prouve (state:lohnsaetze, migration 20260828070000, additive), et reconnu qu il n avait pas mandat de juger la suite. Mais sa condition de levee etait CIRCULAIRE : « un tick de jugement reprend au geste 2 » ne peut pas arriver, puisqu un fait mis de cote sort justement de la file ou les juges puisent. Personne ne serait jamais venu.","was_weiter":"DEFAUT DE DOCTRINE A CORRIGER (nomme ici pour ne pas etre oublie) : un mesureur ne doit pas METTRE DE COTE un dossier qui demande simplement une autre main — la mise de cote est faite pour ce que RIEN ne peut faire avancer, pas pour « pas moi ». Un tick de mesure qui adopte un travail de jugement doit le LAISSER dans la file, avec son etat ecrit, et passer a son propre Revier."}

(aucune clause citee par l'entree)

CE QUE LES CAMPAGNES ANTERIEURES DISENT DEJA DE CE FAIT (n372) :

    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:62 — …","am":"2026-08-28T05:30:32.504Z","art":"konstat","defekt":"n370","schluessel":"n370|les-taux-horaires-vivent-hors-de-la-serrure-de-la-paie","revier":"R01","was":"A JOUER PAR LE MOTEUR — Wilfrid a rendu la main le 28.08 (verbatim : « fais aussi le n370 maintenant », puis « non laisse le moteur le fa…
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:66 — …2026-08-28T07:21:10.956Z","art":"zurueckgestellt","defekt":"n370","schluessel":"n370|les-taux-horaires-vivent-hors-de-la-serrure-de-la-paie","revier":"R01","grund":"Tick R11 (MESURE, sonnet) a trouve larbre sale au geste ADOPTER : un tick JUGEMENT anterieur (mort sans committer ni clore) avait deja…
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:20 — …","am":"2026-08-27T12:00:46.645Z","art":"konstat","defekt":"n370","schluessel":"n370|la-serrure-de-la-paie-nomme-huit-cles-le-taux-vit-dans-une-neuvieme","revier":"R01","was":"LA SERRURE DE LA PAIE NOMME HUIT CLES, ET LE TAUX HORAIRE VIT DANS UNE NEUVIEME. La migration du 13.08 (20260813120000_app_s…

Un fait deja constate ne se re-declare pas : il se CITE, et le tick
juge ce qui a CHANGE depuis. Ces lignes sont servies, jamais jugees ;
va les lire a la source avant d'ecrire qu'un fait est neuf.

Le contrat du worker : docs/AUTOPILOT/V10/PROMPT-MOTEUR.md.
A la cloture : une entree de cloture (art clot) au registre qui a
porte ce fait, citant le schluessel "n370|les-taux-horaires-vivent-hors-de-la-serrure-de-la-paie".
