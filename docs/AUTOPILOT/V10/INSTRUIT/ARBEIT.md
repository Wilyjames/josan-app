# DOSSIER INSTRUIT · KONSTAT K-0085 — compile le 2026-08-29 06:17

L'entree du registre, verbatim :

    {"id":"K-0085","am":"2026-08-28T09:55:06.308Z","couloir":"B","schluessel":"oeil|anmeldung.arbeitsplatz.hell|pixels","was":"l'Oeil voit pixels rouge sur anmeldung.arbeitsplatz.hell (build cMMAAAa4)"}

(aucune clause citee par l'entree)

CE QUE LES CAMPAGNES ANTERIEURES DISENT DEJA DE CE FAIT (n372) :

    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:105 — …ROUGE au rejeu de cadence","queue":"DENTIQUES\n  |   vert  anmeldung.arbeitsplatz.hell  L1:ok L2:ok L3:ok L4:ok L5:ok L6:ok pixels:IDENTIQUES\n  |   vert  anmeldung.arbeitsplatz.dunkel  L1:ok L2:ok L3:ok L4:ok L5:ok L6:ok pixels:IDENTIQUES\n  | OEIL: ROUGE. Rapport: docs/AUTOPILOT/V10/OEIL-LETZTER-…
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:165 — …"am":"2026-08-28T19:54:27.216Z","couloir":"C","schluessel":"oeil|ecart-de-pixels-flottant-jamais-la-meme-cellule","was":"L ECART DE PIXELS DE L OEIL SE DEPLACE D UN LAUF A L AUTRE — donc il ne mesure pas une regression, il mesure du bruit. Mesure du 28.08 : les constats deja ouverts visent anmeldung…
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:86 — …"am":"2026-08-28T09:55:06.308Z","couloir":"B","schluessel":"oeil|anmeldung.arbeitsplatz.dunkel|pixels","was":"l'Oeil voit pixels rouge sur anmeldung.arbeitsplatz.dunkel (build cMMAAAa4)"}
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:43 — …type=email] et un input[type=password] — l'ecran PIN des Mitarbeiter porte un mot de passe SANS e-mail et ne compte donc pas. LE FORMULAIRE DOIT TENIR (haltenMs, 8 s par defaut) : c'est la deuxieme moitie du constat, l'app rend le formulaire pendant que le relevement du jeton est en vol, et un ecran…
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:84 — …"am":"2026-08-28T09:55:06.306Z","couloir":"B","schluessel":"oeil|anmeldung.tablette.dunkel|pixels","was":"l'Oeil voit pixels rouge sur anmeldung.tablette.dunkel (build cMMAAAa4)"}
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:271 — …texte blanc. CE QUE CE DEFAUT A COUTE AU REGISTRE : K-0084 (anmeldung.tablette.dunkel) et son voisin (anmeldung.arbeitsplatz.dunkel, depose a deux secondes d intervalle) n etaient pas deux faits mais UN ; et le constat du 28.08 sur \"l ecart qui se deplace d un lauf a l autre\" observait en verite d…
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:272 — …6-08-29T06:15:00.257Z","art":"clot","couloir":"B","revier":"OEIL","schluessel":"oeil|anmeldung.tablette.dunkel|pixels","was":"K-0084 CLOS. Le fait declare le 28.08 (build cMMAAAa4) etait \"l Oeil voit pixels rouge sur anmeldung.tablette.dunkel\". Ce tick l a juge sur les deux plans que le fait melan…
    docs/TEST-ULTIME/RETEST-QUEUE.md:8 — | **P3** | **NEUVE — L'ŒIL (V10), premier regard : l'Anmeldung au téléphone porte CINQ cibles sous la loi du pouce, et un 404 fantôme** | **MESURÉ le 27.08 par `scripts/v10/oeil/oeil.mjs` (build local, viewport 375×812, les deux thèmes identiques) — rapport `docs/AUTOPILOT/V10/OEIL-LETZTER-LAUF.json…

Un fait deja constate ne se re-declare pas : il se CITE, et le tick
juge ce qui a CHANGE depuis. Ces lignes sont servies, jamais jugees ;
va les lire a la source avant d'ecrire qu'un fait est neuf.

Le contrat du worker : docs/AUTOPILOT/V10/PROMPT-MOTEUR.md.
A la cloture : une entree de cloture (art clot) au registre qui a
porte ce fait, citant le schluessel "oeil|anmeldung.arbeitsplatz.hell|pixels".
