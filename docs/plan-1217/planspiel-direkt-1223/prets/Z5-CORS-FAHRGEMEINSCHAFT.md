# Z5 : l'erreur CORS au menu de l'Einsatzleitung (entrée 54)

**Page : Fahrgemeinschaften.** Rejoué dans l'app montée (base inventée, a969fa5e268), toutes les entrées ouvertes : c'est la seule page qui appelle une adresse étrangère.
Le numéro 54 dépend de la façon de compter ; je n'ai pas vu la console de COORD2. À confirmer avec l'adresse qu'elle affiche.

**Adresses appelées :** `nominatim.openstreetmap.org`, puis `photon.komoot.io` : l'écran cherche les points des adresses pour calculer les détours. Ce n'est ni Supabase, ni une fonction Edge.
**Pourquoi « CORS » (déduit, ces services ne sont pas joignables d'ici) :** quand ils refusent (trop de demandes, délai), leur réponse n'a pas l'en-tête CORS et le navigateur écrit ce mot. Rien à changer sur notre serveur.

**Le vrai défaut derrière, réparé :** `c4/fix-karte-stumm-1224` @ 39e3c34ad7e, base a969fa5e268, sans clé, sans migration.
- L'écran prenait ce refus pour « Adresse nicht auffindbar — Adresse prüfen », le notait comme problème et préparait une cloche à la Verwaltung, alors que l'adresse est bonne. Banc, carte coupée : 2 personnes accusées avant, 0 après.
- Il dit maintenant « Die Karte antwortet gerade nicht: Entfernungen fehlen. Die Adressen sind nicht falsch. » et s'arrête après trois refus d'affilée.
- Même défaut dans le calcul des distances (Einsatzsteuerung, Unterkunft, Stammdaten) : un refus était noté « nicht gefunden » pour toujours. L'essai qui l'attendait depuis novembre est vert.

Essais : 6 375 verts en UTC et à Berlin ; 6 rouges, les mêmes sur la base (code-anker-register 2, liens 4). Pas essayé : les vrais services de cartes ; la cloche elle-même n'est pas arrivée au banc, ni avant ni après.
La ligne rouge peut encore paraître dans la console : le navigateur l'écrit lui-même.
Les distances déjà notées « nicht gefunden » à tort ne reviennent pas toutes seules.

**À décider par le Chef :** pour ces calculs, les adresses des personnes (domicile) partent du navigateur vers ces deux services étrangers, dès l'ouverture de la page. C'est ainsi depuis longtemps, je n'y ai rien changé. Autre voie possible : passer par notre serveur, ou seulement sur un clic.
