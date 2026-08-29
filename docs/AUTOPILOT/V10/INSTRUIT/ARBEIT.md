# DOSSIER INSTRUIT · KONSTAT K-0079 — compile le 2026-08-29 04:41

## ⚠ CE DOSSIER A DEJA TUE 1 TICK(S) AU TIMEOUT DE 75 MIN.

Ne le rejoue pas en entier : il est TROP GROS pour un tick, c'est
MESURE, pas suppose. Applique le Wortlaut 188 des maintenant —
joue et PROUVE une part entiere, DEPOSE LE RESTE en konstat
autonome (register.mjs), et sors OK. Le pool reprendra le reste
comme un dossier neuf. Un troisieme tick mort sur ce dossier ne
prouverait rien de plus que les deux premiers.

L'entree du registre, verbatim :

    {"id":"K-0079","am":"2026-08-28T09:17:29.356Z","art":"konstat","schluessel":"R07|la-schulung-verrouille-reellement-le-planning-refus-de-zuweisung-confirme-a-lecran","revier":"R07","was":"FRONTIERE NOMMEE PAR LE TICK PRECEDENT (KAMPAGNE-STAND R07, commit c988f2c0) FRANCHIE CE TICK (MESURE, sonnet), Wortlaut 72 point 2 + entree 165, TEST 39 A12. Geste, entierement joue en PRODUCTION avec le pilote officiel fahrer.mjs (session Administrator) : (1) retrouve P-R08-BAUSTELLE (Baustelle persistante creee par R08 le 28.08, commit 2835cf5b, confirmee stable par K-0073 ce matin) au Wochenplan, calcule sa date EXACTE (2026-08-29, Samstag, colonne 5, a partir de .wm-range + .wm-n, verifiee par coherence avec le numero de jour affiche) ; (2) cree une Schulung 'R07 — TEST verrou planning Schulung' pour P-R01-VOLLZEIT (fixture permanente de R01) avec von=bis=2026-08-29, exactement le jour de la Baustelle ; (3) rouvre le Kasten Samstag de P-R08-BAUSTELLE et ECRIT 'P-R01-VOLLZEIT' dans le champ gemeldet (k2-manames) — REFUSE : toast rendu a l'ecran = « ⛔ P-R01-VOLLZEIT kann nicht eingeplant werden — in Schulung (R07 — TEST verrou planning Schulung) · 29.08.26 », le champ revient a vide (l'ecriture n'a JAMAIS ete appliquee au state, verifie par re-lecture immediate — le motif et l'ecriture sont d'accord, l'etalon n334). CONTRE-EPREUVE (loi anti-simplification) : la Schulung supprimee (cycle complet cree->refus->supprimee, meme discipline que le tick precedent), et la carte P-R08-BAUSTELLE relue depuis le mosaique EST REVENUE A L'IDENTIQUE DE SON ETAT D'AVANT LE TICK (2 cartes, memes textes) — R08 recupere son terrain intact.","residu_et_lecon":"UN RESIDU A ETE PRODUIT PUIS NETTOYE PENDANT CE TICK, PAS LAISSE : cliquer '+ Mitarbeiter' sur le Kasten Samstag (pour faire apparaitre le champ k2-manames avant d'y ecrire) a cree une ligne PERSISTEE avec Funktion pre-choisie ('100 SI', le premier de la liste — addP, App.jsx l.3015-3016, commentaire du 06.08 : 'la ligne nait VIDE ; seule la fonction est pre-choisie (inerte tant qu'aucun nom n'est saisi)'). MESURE CONTRAIRE A L'INTENTION DECLAREE DU COMMENTAIRE : cette ligne n'est PAS restee inerte a l'ecran — elle est immediatement apparue sur la carte du MOSAIQUE Wochenplan (wm-card) comme un poste ouvert visible '(offen) · 100 SI', AVANT tout nom saisi et AVANT tout Speichern explicite (screenshot tmp-r07-residu-detail.jpeg, non committe — verification locale). Ce tick a supprime la ligne (bouton .edp-del, App.jsx l.3791, delP) et reverifie la carte identique a l'avant (screenshot tmp-r07-mosaique-apres-nettoyage.jpeg). LA QUESTION RESTE OUVERTE, HORS TERRITOIRE DE R07 (Wochenplan/Einsatzsteuerung, pas Documents Pflicht) : est-ce le comportement voulu (ajouter une ligne EST ajouter un poste ouvert, visible tout de suite pour qu'on le staffe) ou une derive de l'intention du 06.08 (rester inerte tant qu'aucun nom n'est saisi) ? Ce tick ne tranche pas — il RAPPORTE, avec preuve, et route la question vers le Revier qui porte Wochenplan/Einsatzsteuerung (pas encore identifie dans la table de repartition actuelle). LECON POUR LES PROCHAINS TICKS QUI TOUCHENT UN OBJET PARTAGE (R08, R12, etc.) : '+ Mitarbeiter' n'est PAS une navigation neutre — elle ECRIT immediatement une ligne visible par tous ; tout tick qui l'utilise pour atteindre un champ DOIT explicitement supprimer la ligne ajoutee (.edp-del) si aucun nom n'a ete pose, et RE-VERIFIER la carte au mosaique avant de conclure — ne jamais supposer, comme une note anterieure (K-0073/R08) l'avait fait, qu'une ligne vide 'disparait d'elle-meme'.","reverification":"RE-VERIFICATION D'UN HERITAGE DU DOSSIER (loi anti-simplification) : l'entree 165 du Wortlaut, verbatim a la source, dit encore au 28.08 (releve du 22.08) qu'« un nom libre qui ne designe aucun salarie enregistre PASSE la porte entierement (unbekannt: true) ». LA LECTURE DU CODE ACTUEL (src/modules/einsatzsteuerung/logic.js l.326-355, commentaire n343 · Wortlaut 171 · Wilfrid Q17 branche (c)) MONTRE QUE CE N'EST PLUS VRAI : un nom inconnu est desormais REFUSE (erlaubt:false, code SPERRE.UNBEKANNT) — deja RECONFIRME A L'ECRAN aujourd'hui par R08 (K-0073, nom 'R08-Unbekannt-Zzz' refuse, champ revenu vide). Le texte du dossier R07 cite une mesure du 22.08 comme point de depart, pas comme verdict (le dossier le dit lui-meme) : ce tick note que le monde a change depuis, et que l'entree 165 devrait etre relue avec ce correctif en tete au prochain jugement du Wortlaut — aucune ecriture au Wortlaut faite ici (lecture seule, comme le contrat l'exige).","aucun_defaut_nouveau":"Aucun defekt nouveau ouvert ce tick : le residu produit par la sonde a ete cause PAR LA SONDE (le geste de test lui-meme), pas par un geste metier normal isole de tout contexte de test — et il a ete nettoye et reverifie avant la cloture. Ce n'est pas classe comme n<NNN> ; c'est rapporte comme observation + lecon de sonde.","dossier_instruit":"docs/AUTOPILOT/V10/INSTRUIT/R07.md","preuve":"docs/AUTOPILOT/V10/R07-SCHULUNG-VERROUILLE-ZUWEISUNG.json (rapport complet, toast verbatim) ; captures committees r07-Z-*.jpeg (recherche, formulaire, creation, tentative de Zuweisung, nettoyage du champ, Schulung supprimee, Baustelle R08 intacte) ; scripts/v10/tmp/r07-schulung-verrouille-zuweisung.mjs (non committe, gitignore).","voie":"TEST 39 A12 (Schulung verrouille reellement une Zuweisung) est desormais VERT a l'ecran, en plus du cycle de vie A3/A4/A6 deja VERT (tick precedent). CE QUI RESTE, NOMMEMENT, POUR LE PROCHAIN TICK R07 (liste heritee, moins A12 qui vient de passer) : TEST 38 A1 (droits — qui cree/bascule un type, qui controle, matrice de roles), A2 (chiffre WER IST NICHT PLANBAR suivi de bout en bout depuis CE dossier), A3 documents (deposer/controler/expirer/remplacer/supprimer, etalon n180), A4 (declencheurs 60/30/7 jours), A5 (bords — type sans document, deux exemplaires, categorie hors catalogue : etalon n324 a rejouer), A6 (repetition documents), A7 (panne 401), A8 (six langues), A9 (Oeil/telephone), A11 (KostenTab Zuordnung/Verteilung a l'ecran — PSA entree 27), A13 (trace, n226), A14 (poids 69x5) ; TEST 39 reste de A5 (bords Schulung : sans MA choisi = groupe, bis avant von) et A11/A13 (Kosten Schulung a l'ecran KostenTab, trace de creation). Le medical loeschbar (entree 74) reste VU au code/ecran (tick anterieur) mais jamais CLIQUE (aucune suppression jouee) — a faire sous A10/A13."}

Les clauses citees, verbatim :

[→ (72) SCHULUNG = PÉRIODE VON–BIS, VERROU PLANNING, KOSTEN AVEC STATUT PAYÉ.
   1. Une Schulung/Ausbildung n'est PAS une Bescheinigung à Ablaufdatum :
      c'est une PÉRIODE von…bis pendant laquelle le Mitarbeiter part se
      former.
   2. Pendant cette période, le Mitarbeiter n'est PAS programmable
      (verrou à la planification, motif « in Schulung », avec les dates).
   3. Chaque Schulung porte ses KOSTEN et un STATUT de paiement
      (bezahlt / offen) vérifiable — suivi des coûts dans l'app.
   4. Les Kosten des Schulungen remontent au STATISTIKER, qui les
      utilise pour le calcul du Gewinn par Baustelle.]

« le urlaubsverwaltung est zu schwach..j ne vois pas de documentation..on doit pouvoir avoir un überscht pro mitarbeiter.. pour chaque mitarbeiter on doit pouvoir voir son anfrage , son formulire et la documentation si son urlaub a ete accepter ou refuser.. avant d avoir now le tableau general ci...et tout doit remonter dans tout l app » (04.08.2026, en cours de Bloc 16)

[→ (171) LA PORTE DU PLANNING EXIGE UN SALARIÉ ENREGISTRÉ.
   Réponse de Wilfrid à Q17 : branche (c).

   LA RÈGLE : un nom qui ne désigne aucun salarié enregistré NE PASSE
   PLUS la porte du planning — la cellule refuse, avec son motif, comme
   elle refuse déjà un document manquant. Le drapeau `unbekannt:true`
   que personne ne lisait devient un REFUS. Motif de fond : le Lohn,
   les Bestätigungen et les Nachweise travaillent tous par nom — un nom
   sans dossier est une paie sans personne.
   Mesure du 22.08 : le plan réel ne contient AUCUN nom libre
   (seulement l'objet de campagne `P-TEST13-MA`, KW 09-10/2027, à
   nettoyer par la campagne avant que la porte ne se ferme).]

« q10a  q13 )a » (27.08.2026 — Wilfrid tranche les deux dernières questions
ouvertes, après ré-explication.)

CE QUE LES CAMPAGNES ANTERIEURES DISENT DEJA DE CE FAIT (n372) :

    (rien retrouve par la clef metier — ce qui n'est pas une preuve
     d'absence : la clef peut nommer le fait autrement qu'eux.)

Le contrat du worker : docs/AUTOPILOT/V10/PROMPT-MOTEUR.md.
A la cloture : une entree de cloture (art clot) au registre qui a
porte ce fait, citant le schluessel "R07|la-schulung-verrouille-reellement-le-planning-refus-de-zuweisung-confirme-a-lecran".
