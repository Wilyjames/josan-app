# DOSSIER INSTRUIT · KONSTAT K-0076 — compile le 2026-08-29 00:23

L'entree du registre, verbatim :

    {"id":"K-0076","am":"2026-08-28T09:13:15.811Z","art":"konstat","schluessel":"R08|test14-planungs-assistent-porte-noms-et-motifs-confirmee","revier":"R08","was":"Continuation du dossier R08 (commit 4873266d, K-0073) : TEST 14 (Planungs-Assistent) joue a l'ecran, role einsatzleiter (coffre DPAPI), sur le Kasten 'Samstag' de P-R08-BAUSTELLE (celui qui porte les heures reelles 07:00-15:00 ; le Kasten 'Montag' sans jour actif reste l'anomalie de la RESERVE l.266, non touchee ici). GESTE : ouverture du detail, clic sur '🧠 Assistent' du jour Samstag, AUCUN clic sur 'einplanen' (rien planifie). MESURE : le bouton portait deja 'Assistent: 6 · ⛔ 69' avant ouverture ; le panneau confirme exactement six candidats libres -- P-R01-VOLLZEIT, P-R01-TEILZEIT80, P-R01-TZ80-OHNE-Z, P-R01-GERING36, P-R01-WERKSTUDENT, P-R01-BUERO -- la MEME population P-* que le prealable du dossier R07 (R07-PREALABLE.json, cinq documents Pflicht 'geprueft' chacun), prouvant que le sol P-* pose pour un dossier RESTE utilisable par un autre (Wortlaut 174/175). ENTREE 30 (les noms proposes correspondent a la fonction) : confirmee au niveau de LA PORTE -- seuls les six p-* aux documents valides passent, les 69 salaries reels sans document sont ecartes -- mais NON confirmee au niveau du CLASSEMENT PAR QUALIFICATION (SCHEIN_GEWICHT/qualifikationFuer) : aucun jour actif de ce Kasten ne porte de ligne Mitarbeiter avec une Funktion deja posee (offeneFunktion rend null), et aucun des six P-* ne porte de Schein enregistre dans les qualis -- le classement par fonction n'a donc RIEN a departager ici, ce n'est pas une preuve d'echec, c'est un terrain qui ne peut pas encore trancher ce point precis. ETALON n325 (l'assistant nomme ses ecartes et leurs motifs, plus jamais un zero muet) : RECONFIRME, avec des chiffres FRAIS -- '⛔ Gesperrt: 69 · Dokument 69', et chacun des 69 noms lus (echantillon captures : Alain Pierre Nguemnang, Alex Nguefack, Annie Begue, Antoine Kamdem, Artem Zuentin, Azem Alija, Bertan Bogazkaya, Besjan Berisha, Cemal Hüroglu, Chris Tekoh, ... 59 weitere) porte sa liste de cinq documents Pflicht et leur statut FEHLT, verbatim -- jamais un chiffre nu. Le compte '69' recoupe EXACTEMENT la RESERVE l.230 (RETEST-QUEUE.md, 22.08, '69 von der Planungs-Tuer gesperrt') : la mesure ne bouge pas depuis six jours, aucune regression, aucune amelioration -- la donnee de production reste ce qu'elle etait. Zero console error.","reste_ouvert":"Le VOLET CLASSEMENT de l'entree 30 (un candidat sans le Schein de la fonction ne doit pas passer en tete) reste NON eprouve a l'ecran : aucun des six P-* n'a de qualification enregistree, et aucune ligne du Kasten P-R08-BAUSTELLE ne porte de Funktion ouverte. CONDITION DE SORTIE : semer UNE ligne Funktion (ex. '150 SA') sur un jour actif de P-R08-BAUSTELLE ET une qualification Sakra sur un seul des six P-*, puis rouvrir l'Assistent -- le qualifie doit sortir en tete, les cinq autres doivent reculer sans disparaitre (SCHEIN_GEWICHT -400, pas une exclusion dure). RESERVE l.266 (les deux Kaesten sous le meme nom) confirmee inchangee au passage (mosaique : Montag SANS heure, Samstag AVEC 07:00-15:00), non retouchee par ce tick.","dossier_instruit":"docs/AUTOPILOT/V10/INSTRUIT/R08.md","preuve":"r08-t14-a-detail-ouvert.jpeg ; r08-t14-b-assistent-ouvert.jpeg ; scripts/v10/oeil/r08-test14-assistent-probe.mjs","voie":"Le prochain tick R08 peut semer la ligne Funktion + qualification Sakra pour clore le volet classement de l'entree 30, ou avancer TEST 15 (adresses/matrice, n174/175) ou TEST 16 (Auslastung/ArbZG/conflits, n172/178/179) sur le meme Kasten Samstag."}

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

CE QUE LES CAMPAGNES ANTERIEURES DISENT DEJA DE CE FAIT (n372) :

    docs/TEST-ULTIME/ABDECKUNG.md:369 — …ssistant : `⛔ Gesperrt: 69 · Dokument 69 · abwesend 1`, dix noms avec leur motif, `… 59 weitere` ; et `🎓 Schein für 100 SI` inchangé à côté | `planungsAssistent.js#kandidatenBefund` ← `App.jsx#befundFor` (l.2579) → bouton l.3313, panneau l.3332, optimiseur l.4138 | « ce que l'assistant doit DIRE en…
    docs/TEST-ULTIME/WORTLAUT-COVERAGE.md:617 — | décision maison du **09.08** · « **un refus exige son motif** » — appliquée à la porte de planification | RETEST l.199 (`n°325`) | — | — | `einsatzsteuerung#darfEingeplantWerden` → `planungsAssistent#tuerLage` → `#kandidatenBefund.gesperrt` → `App.jsx` bouton l.3313 + panneau l.3592 → `einsatzsteu…

Un fait deja constate ne se re-declare pas : il se CITE, et le tick
juge ce qui a CHANGE depuis. Ces lignes sont servies, jamais jugees ;
va les lire a la source avant d'ecrire qu'un fait est neuf.

Le contrat du worker : docs/AUTOPILOT/V10/PROMPT-MOTEUR.md.
A la cloture : une entree de cloture (art clot) au registre qui a
porte ce fait, citant le schluessel "R08|test14-planungs-assistent-porte-noms-et-motifs-confirmee".
