# DOSSIER INSTRUIT · KONSTAT K-0093 — compile le 2026-08-29 10:24

L'entree du registre, verbatim :

    {"id":"K-0093","am":"2026-08-28T10:53:49.891Z","couloir":"A","schluessel":"schirm|anmeldung-formular","was":"la sonde anmeldung-formular est ROUGE en production","origine":"P0 du lot L209 (22.08) re-mesuré le 27.08 · n°364","fehl":["un seul formulaire de connexion, non ambigu (lu: 0)","un champ E-Mail et un champ Passwort","le formulaire porte son bouton de soumission (lu: null)","le bouton de soumission n'est pas désactivé à l'arrivée","les onglets Mitarbeiter/Disposition sont là (lu: 0)"]}

(aucune clause citee par l'entree)

CE QUE LES CAMPAGNES ANTERIEURES DISENT DEJA DE CE FAIT (n372) :

    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:2 — …ja son mot depuis n338/n339.","beweis":"v10-r01-A-frappe-le-formulaire-part-mot-de-passe-faux.jpeg, v10-r01-B-collage-le-formulaire-part-aussi.jpeg, v10-r01-C-la-valeur-collee-survit-au-rerendu.jpeg ; sonde SCHIRM anmeldung-formular 10/10 en PRODUKTION"}
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:43 — …ves, toutes dans le moteur, aucune dans l'application. (1) `schirmLesen` / `schirmDeutung` / `schirmUrteil` / `sitzungAmSchirm` (scripts/v10/gemeinsam.mjs) : la lecture BRUTE de la page, la DEUTUNG pure qui nomme l'ecran (angemeldet, profilwahl, anmeldeformular, neues_passwort, kein_zugang, kein_net…

Un fait deja constate ne se re-declare pas : il se CITE, et le tick
juge ce qui a CHANGE depuis. Ces lignes sont servies, jamais jugees ;
va les lire a la source avant d'ecrire qu'un fait est neuf.

Le contrat du worker : docs/AUTOPILOT/V10/PROMPT-MOTEUR.md.
A la cloture : une entree de cloture (art clot) au registre qui a
porte ce fait, citant le schluessel "schirm|anmeldung-formular".
