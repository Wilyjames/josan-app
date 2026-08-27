# DOSSIER INSTRUIT · KONSTAT K-0042 — compile le 2026-08-27 23:33

L'entree du registre, verbatim :

    {"id":"K-0042","am":"2026-08-27T22:08:53.144Z","couloir":"A","schluessel":"schirm|netzwerk-ohne-sitzung","was":"la sonde netzwerk-ohne-sitzung est ROUGE en production","origine":"R01 · A1 (les droits du lieu), branche anonyme élargie · n°366 (clos), n°367 (clos), n°369 (ouvert)","fehl":[]}

(aucune clause citee par l'entree)

CE QUE LES CAMPAGNES ANTERIEURES DISENT DEJA DE CE FAIT (n372) :

    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:9 — …re ment sur le monde.","quelle":"tick du 27.08 (R01), sonde netzwerk-ohne-sitzung jouee sur josan-cockpit.de, bundle index-B3A6mjuF.js","beweis":"SCHIRM --produktion, sonde netzwerk-ohne-sitzung, 9/9 assertions vertes et 7 refus attendus absorbes ; mesures au rapport : app_state_lecture 401/42501, n…
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:10 — …i manquait est posee.","quelle":"tick du 27.08 (R01), sonde netzwerk-ohne-sitzung jouee sur josan-cockpit.de, bundle index-B3A6mjuF.js, projet uvtruhrykxkvjutbzkup","beweis":"SCHIRM --produktion, 15/15 assertions vertes, 160 refus attendus absorbes ; mesures au rapport : n366_etat = CLOS, n366_table…
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:11 — …moteur a ecrit hier.","quelle":"tick du 27.08 (R01), sonde netzwerk-ohne-sitzung, passe la porte des fonctions, jouee sur josan-cockpit.de","beweis":"SCHIRM --produktion, 15/15 assertions vertes ; mesures n367_etat = OUVERT (anon execute encore 6 fonctions sur 6 eprouvees, dont une qui ecrit), n367…
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:16 — …-n367-apres-lohn-lien-profond.jpeg). RE-MESURE DE CE TICK : SCHIRM --produktion joue par la Porte a 11h33Z, quatre sondes vertes, netzwerk-ohne-sitzung 15/15, n367_etat = CLOS. Porte VERTE huit marches, deploiement compris.","portee":"La serrure manquante est reposee, et l'une des trois portes reell…
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:19 — …up que le service repond bien a la sonde. Rejouable : sonde SCHIRM netzwerk-ohne-sitzung, 19 assertions vertes, 167 refus attendus absorbes, en PRODUKTION ; sa mesure `n369_etat` dira d'elle-meme le jour ou la porte se ferme.","portee":"CE QUE L'ON SAIT : un inconnu qui possede une boite aux lettres…
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:28 — ….08 a 12:03:13Z, verdict VERTE : la queue de la marche « P7 SCHIRM (verdict production) » ne nomme que anmeldung-sprachen, lohn-ohne-sitzung et netzwerk-ohne-sitzung — aucune sonde d'ecran authentifie. (c) BANC ROUGE PUIS VERT (marches ⑳㉑㉒ de v10.moteur.test.js). (d) PREUVE APRES CORRECTIF, a la cou…
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:35 — …le lien profond rend le formulaire de connexion >>. Cause : schirm.mjs lance UN SEUL navigateur pour toute la course, userDataDir = le profil fourni ; chaque sonde, qu elle soit braucht=\"oeffentlich\" ou \"sitzung\", ouvrait un newPage() dans CE MEME navigateur — donc heritait les cookies de la ses…
    docs/AUTOPILOT/V10/BAUJOURNAL.md:1060 — écrite la veille a été appliquée. La sonde `netzwerk-ohne-sitzung`, jouée
    docs/AUTOPILOT/V10/BAUJOURNAL.md:1393 — `netzwerk-ohne-sitzung` restent vertes, comme avant. RETENUE POUR LA
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:5 — …e","revier":"R01","art":"konstat","defekt":"n365","was":"Le SCHIRM rougissait toute sonde qui portait une erreur de console, sans exception. Or la rubrique A1 du R01 exige de mesurer un REFUS : la table app_state doit repondre 401 a un appelant anonyme. Le navigateur inscrit alors une ligne rouge pa…

Un fait deja constate ne se re-declare pas : il se CITE, et le tick
juge ce qui a CHANGE depuis. Ces lignes sont servies, jamais jugees ;
va les lire a la source avant d'ecrire qu'un fait est neuf.

Le contrat du worker : docs/AUTOPILOT/V10/PROMPT-MOTEUR.md.
A la cloture : une entree de cloture (art clot) au registre qui a
porte ce fait, citant le schluessel "schirm|netzwerk-ohne-sitzung".
