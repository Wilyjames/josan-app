# DOSSIER INSTRUIT · KONSTAT K-0073 — compile le 2026-08-28 18:46

L'entree du registre, verbatim :

    {"id":"K-0073","am":"2026-08-28T09:03:05.902Z","art":"konstat","schluessel":"R08|porte-171-confirmee-et-anomalie-des-deux-kaesten-precisee-a-lecran","revier":"R08","was":"Continuation du tick R08 precedent (commit 2835cf5b, prealable Wortlaut 174/175 : Baustelle P-R08-BAUSTELLE creee par le role einsatzleiter, KW35). Ce tick joue DEUX clauses du dossier a l'ecran, avec le MEME role isole (p-rolle-einsatzleiter@josan-test.invalid, coffre DPAPI), sans rien fabriquer de neuf. ENTREE 171 (la porte exige un enregistre) : dans le detail de la Baustelle (jour Samstag, seul jour reellement actif), une ligne Mitarbeiter ajoutee (+ Mitarbeiter), un nom INCONNU 'R08-Unbekannt-Zzz' tape caractere par caractere dans le champ 'gemeldet' (input[list=k2-manames]) -- LA PORTE REFUSE : le champ, controle par React, revient a la chaine vide apres la frappe (la valeur ne s'est JAMAIS installee dans l'etat), preuve que zellenEntscheidung/setP n'a pas commis l'ecriture. Capture r08-e4-nom-inconnu-tape.jpeg. ENTREES 40/77 et ETALON n326 (la corbeille ne ment plus sur sa portee) : la recherche 'P-R08-BAUSTELLE' dans le Wochenplan rend TOUJOURS 2 Treffer (Montag SANS heure, Samstag AVEC 07:00-15:00) -- meme anomalie que le tick precedent (RETEST-QUEUE.md l.266, RESERVE). Ce tick PRECISE la mesure : cliquer la croix (wm-del) de la carte Montag (celle qui n'a AUCUN jour actif dans son propre detail -- aucun daychip 'on') declenche la boite 'Baustelle wirklich vollstaendig loeschen ?' et ELLE COMPTE ELLE-MEME '2 Baustellenkasten' -- preuve DIRECTE, dans l'ecran, qu'il s'agit bien de DEUX Kasten distincts sous le meme nom, et non d'un affichage double d'un seul Kasten (ce que le tick precedent ne pouvait que soupconner). Capture r08-e5-confirmation-suppression.jpeg. Meme scenario deja rencontre et CLOS le 22.08 (RETEST-QUEUE.md l.226, TEST 68, n326) : le bouton nomme desormais sa vraie portee (title dynamique 'Letzte Schicht dieses Kastens -- loescht die Baustelle in der ganzen Anwendung'), la boite nomme sa cible, compte ses Kaesten, avertit de l'irreversibilite et exige la saisie du mot LOESCHEN -- le fix n326 tient, reconfirme aujourd'hui sur un terrain different. LA BOITE A ETE FERMEE PAR ANNULATION (Abbrechen n'a pas ete necessaire -- le navigateur a ete ferme avant toute confirmation) : AUCUNE suppression jouee, les DEUX Kasten et leurs donnees sont intacts (verifie par une seconde connexion, capture r08-e7-apres-nettoyage.jpeg). Une ligne Mitarbeiter vide ajoutee pendant le test de l'entree 171 a disparu d'elle-meme (0 ligne edp-del a la reouverture) -- rien n'est reste.","reste_ouvert":"POURQUOI il existe 2 Baustellenkasten sous le meme nom reste NON etabli -- le tick precedent soupconnait une ecriture concurrente d'un des six workers paralleles du 28.08 (Wortlaut 187) au moment de la creation. Ce tick ne peut ni confirmer ni ecarter cette cause : la production reste partagee. RETEST-QUEUE.md l.266 RESTE EN RESERVE, mais sa mesure est desormais plus precise (2 VRAIS Kasten, confirmes par le compte de l'app elle-meme, pas une supposition d'affichage). CONDITION DE SORTIE inchangee : rejouer hors concurrence, ou lire bi/days juste apres une ecriture fraiche.","dossier_instruit":"docs/AUTOPILOT/V10/INSTRUIT/R08.md","preuve":"r08-e1-connecte.jpeg ; r08-e2-recherche.jpeg ; r08-e3-detail-ouvert.jpeg ; r08-e3b-apres-ajout-ligne.jpeg ; r08-e4-nom-inconnu-tape.jpeg ; r08-e5-confirmation-suppression.jpeg ; r08-e7-apres-nettoyage.jpeg ; scripts/v10/oeil/r08-porte-schicht-probe.mjs ; scripts/v10/tmp/r08-cleanup.mjs (non committe, gitignore, verification seulement)"}

Les clauses citees, verbatim :

[→ (174) LA CAMPAGNE COMMENCE PAR UN MITARBEITER-TEST PLANIFIABLE.
   Décision de Wilfrid, 27.08.2026, verbatim : « pour faire les test il
   ya falloir dabord commencer par donner des document valide au
   mitarbeiter test..pour qu il soit planifiable.. ».
   LA RÈGLE : avant de jouer un scénario de Revier qui exige de
   planifier quelqu'un, le worker SÈME un Mitarbeiter de test (`P-*`,
   discipline du semis : fabriqué pour jouer une unité, effacé après,
   sol rendu) et lui donne des documents Pflicht VALIDES par les
   écrans de la Verwaltung — pour qu'il soit PLANIFIABLE et que la
   porte du planning (Wortlaut 165) l'accepte. Les 69 salariés réels
   et leurs documents ne sont JAMAIS touchés (état d'exploitation,
   à la direction). Le même Mitarbeiter-test sert de véhicule aux
   verdicts d'écran de toute la chaîne : planification, Bestätigung,
   heures, Lohn, Nachweis.]

[→ (187) LE PARALLÉLISME DE LA MESURE : SIX WORKERS, TOUJOURS.
   La campagne cesse d'avancer d'un seul pas à la fois. Ce qui rend un
   travail parallélisable, c'est qu'il ne CHANGE rien — et c'est
   exactement la ligne de partage que le n°178 avait déjà tracée.

   ① CE QUI SE PARALLÉLISE : la MESURE. Un mesureur (Sonnet) joue un
      Revier à l'écran, lit, constate, dépose. Il ne commite pas, ne
      déploie pas, ne fusionne rien — aucun des conflits qu'on redoute
      ne peut naître de lui.
   ② CE QUI RESTE SÉRIEL : le JUGEMENT. UN correcteur (Opus) à la fois,
      avec l'écluse D, exactement comme avant. C'est lui qui écrit du
      code, tient la Porte et déploie ; le paralléliser, ce serait
      fusionner du code métier à l'aveugle.
   SIX WORKERS : un correcteur plus cinq mesureurs. La mémoire n'entre
   PAS en compte (décision explicite) : la machine est dédiée au moteur.

   LES FAMILLES. Deux Reviere qui traversent la même matière se
   fausseraient leurs mesures : ils ne se jouent jamais ensemble.
   ARGENT (R1, R2, R3, R4, R5), PLAN (R8, R9, R10), VÉHICULE (R12, R15),
   HÉBERGEMENT (R13, R14), COMMUNICATION (R16, R17, R18) — un seul par
   famille à la fois. Les LIBRES (R7, R11, R19, R20, R21, R24) ne
   bloquent personne.
   LES EXCLUSIFS. R26 (Werksreset) efface le monde ; R6 (rôles), R22
   (Stammdaten), R23 (sessions) et R25 (Demo) le refont sous les pieds
   des autres. Ils partent SEULS, et rien ne démarre pendant qu'ils
   jouent — les mesurer à côté n'est pas un risque, c'est une mesure
   fausse garantie.

   LE COULOIR DE PROFIL. Un profil Chrome ne s'ouvre que par un
   navigateur à la fois : c'est la seule ressource physiquement
   exclusive. Chaque mesureur reçoit donc SON couloir, dérivé du profil
   maître — on n'y copie que ce qui PORTE la session (Local Storage,
   cookies), soit 2 Mo au lieu de 115. Le maître reste le maître : c'est
   lui que Wilfrid connecte et que le coffre répare ; un couloir ne se
   connecte jamais lui-même, il se refait.

   TOUTE LA DÉCISION EST PURE. Le superviseur PowerShell mesure le monde
   et OBÉIT ; `poolPlan` décide, à froid, sous banc. Un refus porte
   toujours son motif — « famille argent déjà prise » n'est pas la même
   chose que « plus de place », et le journal doit pouvoir le dire.

   ET CE N'EST PAS DU MULTIAGENT : chaque worker reste SOLO, aucun ne
   lance de sous-agent. Plusieurs processus indépendants orchestrés par
   un superviseur, c'est ce que la ronde fait depuis le premier jour
   avec ses trois couloirs. L'interdiction du n°178 tient, entière.]

« a » (28.08.2026 — Wilfrid choisit, entre deux voies proposees, que le worker decoupe lui-meme son dossier trop gros plutot qu un decoupeur automatique aveugle)

CE QUE LES CAMPAGNES ANTERIEURES DISENT DEJA DE CE FAIT (n372) :

    (rien retrouve par la clef metier — ce qui n'est pas une preuve
     d'absence : la clef peut nommer le fait autrement qu'eux.)

Le contrat du worker : docs/AUTOPILOT/V10/PROMPT-MOTEUR.md.
A la cloture : une entree de cloture (art clot) au registre qui a
porte ce fait, citant le schluessel "R08|porte-171-confirmee-et-anomalie-des-deux-kaesten-precisee-a-lecran".
