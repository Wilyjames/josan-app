# DOSSIER INSTRUIT · KONSTAT K-0091 — compile le 2026-08-29 10:15

## ⚠ CE DOSSIER A DEJA TUE 1 TICK(S) AU TIMEOUT DE 75 MIN.

Ne le rejoue pas en entier : il est TROP GROS pour un tick, c'est
MESURE, pas suppose. Applique le Wortlaut 188 des maintenant —
joue et PROUVE une part entiere, DEPOSE LE RESTE en konstat
autonome (register.mjs), et sors OK. Le pool reprendra le reste
comme un dossier neuf. Un troisieme tick mort sur ce dossier ne
prouverait rien de plus que les deux premiers.

L'entree du registre, verbatim :

    {"id":"K-0091","am":"2026-08-28T11:59:51.149Z","art":"konstat","revier":"R01","schluessel":"R01|transversal-du-lieu-concurrence-konditionen-jouee-verte-optimistic-concurrency-tient","was":"ADOPTION D UN TICK R01 MORT, PUIS IV. LE TRANSVERSAL DU LIEU (CONCURRENCE, n307) JOUE ET VERT. La sonde scripts/v10/schirm/proben/lohn-transversal-konkurrenz.schirm.mjs (214 lignes, complete, se restaurant elle-meme) avait ete ECRITE par un tick precedent (fichier trouve non committe, non joue, non registre -- horodate 13:01, arbre autrement propre a l adoption : aucun autre worker vivant ne referencait ce fichier ni le couloir profil-R01 au moment de la reprise) : ce tick l a REPRISE, JOUEE en PRODUCTION avec le couloir dedie C:/Users/wilfr/JosanV10/couloirs/profil-R01 (session vivante confirmee, jeton valide jusqu au 2026-08-28T12:54:45.000Z), et ECRIT ici. LE GESTE : deux vrais onglets du MEME navigateur/session, chacun editant le Grundlohn d un Mitarbeiter-test DIFFERENT (P-R01-GERING36 et P-R01-TZ80-OHNE-Z) dans state:lohnsaetze, les DEUX ecritures parties EN MEME TEMPS (Promise.all) a partir d une lecture faite AVANT que l autre n ait rien ecrit -- exactement le pas de deux du n307. RESULTAT, 15/15 VERT : la premiere ecriture reglee par le serveur (page B, P-R01-TZ80-OHNE-Z: 17->18) a TENU sans annoncer de collision ; la seconde (page A, P-R01-GERING36: 18->19) a ete REFUSEE par le CAS de version cote base, et la page A a recu DEUX toasts nommant le refus (« Ein anderes Geraet war schneller -- deine Aenderung wurde NICHT gespeichert », « Lohnsaetze nicht gespeichert -- Stammdaten unveraendert gelassen »), jamais une perte silencieuse. Aucune page n a menti (aucune n annonce une collision sur sa PROPRE ecriture quand celle-ci a en realite tenu). AUCUN DEFAUT NEUF : le mecanisme deja ecrit dans le code (stammdatenSchreiben + CAS .eq(key).eq(version), spiegelSchreiben->toast) TIENT a l ecran, avec deux vrais onglets, en production. SOL RENDU : les deux Mitarbeiter-test reprennent leur Grundlohn d avant la sonde (18 et 17), verifie par une troisieme lecture apres restauration.","reste_a_jouer":"Pour R01 : A1 (branche authentifiee -- N EST PLUS BLOQUEE depuis rollen_konten/28.08, cinq comptes de role prouves a l ecran ; reste a jouer la matrice complete qui/lit/ecrit/cloture, ecran ET reseau, plus la Lohn-Freigabe verrouillee et qui peut la lever), le sous-bord 401 de A7 (piste : corrompre le refresh_token stocke dans une copie jetable du profil avant le premier rendu), l autre moitie d A8 (bascule de langue, bloquee : ecrire app:ui, global a toute la production, hors mandat d un tick de mesure), la Schicht a cheval sur minuit au bord du mois et la cloture retroactive reelle (non semees, hors mandat d un tick de mesure), puis deux passages sans defaut neuf avant que R01 puisse pretendre a SEC.","preuve":"docs/AUTOPILOT/V10/SCHIRM-LETZTER-LAUF.json (sonde lohn-transversal-konkurrenz, 15/15), rejouable : node scripts/v10/schirm/schirm.mjs --produktion --profil <couloir R01> --filtre lohn-transversal-konkurrenz","lecon":"Le Bash tool de ce worker STRIPPE les antislashs des chemins Windows passes en argument de commande -- un premier essai avec un chemin  a construit une session vide dans un dossier local bidon (UserswilfrJosanV10couloirsprofil-R01, cree puis efface par ce meme tick) au lieu du vrai couloir. Chemins Windows : toujours en slashes (C:/Users/...) dans les commandes shell de ce worker, jamais en antislash. Un dossier plus ancien du meme defaut, UserswilfrJosanV10profil/ (cree 06:54 par un tick anterieur), reste sur le disque, non touche par ce tick (hors perimetre de son propre geste, a signaler)."}

(aucune clause citee par l'entree)

CE QUE LES CAMPAGNES ANTERIEURES DISENT DEJA DE CE FAIT (n372) :

    (rien retrouve par la clef metier — ce qui n'est pas une preuve
     d'absence : la clef peut nommer le fait autrement qu'eux.)

Le contrat du worker : docs/AUTOPILOT/V10/PROMPT-MOTEUR.md.
A la cloture : une entree de cloture (art clot) au registre qui a
porte ce fait, citant le schluessel "R01|transversal-du-lieu-concurrence-konditionen-jouee-verte-optimistic-concurrency-tient".
