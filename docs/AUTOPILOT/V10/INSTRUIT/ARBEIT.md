# DOSSIER INSTRUIT · KONSTAT K-0058 — compile le 2026-08-28 02:53

L'entree du registre, verbatim :

    {"id":"K-0058","am":"2026-08-28T02:39:48.043Z","art":"konstat","defekt":"n386","revier":"R01","schluessel":"n386|mille-sept-cent-cinquante-et-une-cibles-sous-44px-dans-les-stammdaten","was":"Les Stammdaten, rendues telles quelles a 375 px, portent 1751 cibles interactives sous 44 px (1755 avant le correctif du n385, qui en a fait tomber quatre au passage). Ce n'est plus une famille de boutons a grossir : c'est un TABLEAU DE SAISIE de soixante-neuf lignes affiche sur un telephone. L'echantillon consigne (les 60 premiers) se repartit ainsi : 24 cellules de texte .inp.cell a 211x33, 10 croix de suppression .edp-del a 25x21, 8 champs de date a 144x35, 8 champs d'adresse electronique a 211x33, 8 champs numeriques a 62x33, 2 boutons radio a 13x13. Les boutons radio de 13 px sont les plus petites cibles mesurees de toute l'app a ce jour, et .edp-del retire une ligne de Mitarbeiter.","beweis":"Sonde chrome-handy-daumen, ecran « Stammdaten » ajoute par le tick de jugement du n385, joue en PRODUCTION le 28.08 (profil V10, role Administrator, 375 px) : mesure stammdaten_handy.balayage_nb = 1755 au rouge-avant (SCHIRM-N385-ROUGE.json) puis 1751 au vert-apres (SCHIRM-N385-VERT.json, P7 de la Porte). Captures l209-avant-stammdaten-handy.jpeg et l209-vert-stammdaten-handy.jpeg. L1 est VRAI sur cet ecran : le tableau defile dans son propre cadre, ce n'est donc pas la page qui deborde, ce sont les cibles qui sont trop petites.","portee":"AFFICHAGE ET ERGONOMIE, mais sur l'ecran qui porte l'identite des soixante-neuf : noms, dates, adresses, et la croix qui retire une ligne. Aucun euro ni droit n'est en cause dans le fait lui-meme. Le nombre ne se lit pas comme 1751 defauts distincts : c'est un gabarit unique, repete par ligne et par colonne. Les six autres ecrans balayes par la meme sonde le meme jour sont a ZERO.","behoben":"AUCUN, et deliberement. Grossir 1751 cellules ne rendrait pas cet ecran utilisable au pouce, seulement plus long a faire defiler : la question posee n'est pas « quelle hauteur » mais « que montre-t-on d'un tableau de saisie de soixante-neuf lignes sur un telephone », et elle touche a la FORME d'un ecran metier, pas a une regle de style. Un worker ne tranche pas cela. L'ecran reste en MESURE SEULE dans la sonde (verdikt absent) : la Porte ne rougira pas pour un fait que personne n'a instruit, et le chiffre reste au rapport, entier, a chaque lauf."}

(aucune clause citee par l'entree)

CE QUE LES CAMPAGNES ANTERIEURES DISENT DEJA DE CE FAIT (n372) :

    (rien retrouve par la clef metier — ce qui n'est pas une preuve
     d'absence : la clef peut nommer le fait autrement qu'eux.)

Le contrat du worker : docs/AUTOPILOT/V10/PROMPT-MOTEUR.md.
A la cloture : une entree de cloture (art clot) au registre qui a
porte ce fait, citant le schluessel "n386|mille-sept-cent-cinquante-et-une-cibles-sous-44px-dans-les-stammdaten".
