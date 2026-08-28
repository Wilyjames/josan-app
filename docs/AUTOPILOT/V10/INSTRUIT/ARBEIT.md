# DOSSIER INSTRUIT · KONSTAT K-0071 — compile le 2026-08-28 13:26

L'entree du registre, verbatim :

    {"id":"K-0071","am":"2026-08-28T07:55:02.563Z","couloir":"A","schluessel":"schirm|lohn-wortlaut35-psa-code","was":"la sonde lohn-wortlaut35-psa-code est ROUGE en production","origine":"R01 · A15 (Wortlaut 35 — aucune fonction sans code, nulle part)","fehl":["erreur console jamais declaree : [realtime] app_state_rt : Kanal abgewiesen (CHANNEL_ERROR) — Echtzeit tot, Daten laufen nur noch über das 15-s-Netz socket closed: 1000 @ https://josan-cockpit.de/assets/kanalstatus-DnI9P-sA.js"]}

Les clauses citees, verbatim :

[→ (35) AUCUNE FONCTION SANS CODE, NULLE PART.
   Le catalogue codé (100 SI … 425 WS HFE) n'est pas seulement la liste des
   menus : c'est la SEULE écriture admise dans les données. Les anciennes
   graphies (« 100 SiPO », « ATWS-BED », « HFE », « SA-UV », « Helfer FA »,
   « Koordinator ») sont EFFACÉES : toute semaine lue est réécrite en écriture
   officielle (unpackWeek / weekEinsaetze), les barèmes Lohn et les fiches PSA
   sont re-clés par code, et une chaîne qui ne désigne aucune fonction codée
   est effacée — rien sans code ne remonte au Lohn. La reconnaissance des
   vieilles graphies ne survit qu'en interne, comme moteur de migration.]

« meme le baustelle postfach doit etre optimser par raport a sa structure est etre mieuxen osmose avec l reste de l app..ajoute tout dans le cahier de charge »

CE QUE LES CAMPAGNES ANTERIEURES DISENT DEJA DE CE FAIT (n372) :

    docs/AUTOPILOT/V10/BAUJOURNAL.md:2934 — worker précédent avait corrigé `lohn-wortlaut35-psa-code.schirm.mjs`
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:64 — …e rendu, 2,2 s a 8,1 s, l ecart meme qui faisait le hasard. lohn-verlauf-temoin : VERT 18/18. lohn-wortlaut35-psa-code : 1/2 ROUGE (navigation), puis 4/5 ROUGE (le SOLL recopie tombe enfin a decouvert), puis VERT 5/5 une fois le SOLL lu a la source. La Porte, huit marches, en DEPLOY : VERTE le 28.08…
    docs/AUTOPILOT/V10/BAUJOURNAL.md:2397 — UNE FRONTIÈRE SE TRAVERSE (Wortlaut 176). Ce correctif ne touche pas le Lohn : il touche le chrome de TOUTE l'app. Prouvé sur deux écrans du Lohn, il ne serait pas prouvé. D'où une sonde neuve et permanente, chrome-handy-daumen.schirm.mjs, qui rejoue 375 px sur QUATRE modules étrangers : Wochenplan,…
    docs/AUTOPILOT/V10/BAUJOURNAL.md:2728 — `lohn-wortlaut35-psa-code` (une sonde jamais committée, orpheline d'un
    docs/AUTOPILOT/V10/BAUJOURNAL.md:2750 — rouge) ; `lohn-verlauf-temoin` VERT 18/18 ; `lohn-wortlaut35-psa-code`
    docs/AUTOPILOT/V10/BAUJOURNAL.md:2943 — · `lohn-wortlaut35-psa-code` — VERT, VERT (5/5 les deux fois). Le
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:35 — …":"konstat","revier":"R01","was":"BRANCHER --profil SUR P7 (Wortlaut 180, Q20b) A FAIT MENTIR UNE SONDE ANONYME EN PRODUCTION. Mesure au premier lauf reel de la Porte apres le cablage du 27.08 soir : node scripts/v10/porte/porte.mjs --deploy rend P7 ROUGE sur lohn-ohne-sitzung (14/15 assertions), mo…
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:50 — …ministrator). ROUGE-AVANT rejoue DEUX fois : 44 fautifs sur lohn-monat-module_handy, 34 sur lohn-nachweis_handy (SCHIRM-N382-ROUGE.json). VERT-APRES dans la Porte elle-meme : P7, sonde lohn-ecran-oeil 36/36 assertions, ZERO fautif aux deux ecrans, 15 hors_cible comptes (SCHIRM-N382-VERT.json). TRAVE…
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:53 — …uessel":"n384|la-marche-P7-rougit-pour-le-cache-pas-pour-le-code","was":"La marche P7 de la Porte (SCHIRM --produktion, le verdict de production) rougit sur la sonde lohn-panne pour une cause etrangere au code qu'elle juge. lohn-panne coupe elle-meme le reseau et DECLARE jusqu'a 20 lignes de refus (…
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:56 — …de 20, auraient ete deux ROUGES de plus cette nuit, sur un code que personne n'avait touche. (5) VERT-APRES : PORTE VERTE huit marches, P7 24 sondes de production jouees, AUCUNE sautee, zero erreur console non declaree, lohn-panne 15/15 dont la garde neuve (PORTE-N384-VERTE.json, SCHIRM-N384-P7-VER…

Un fait deja constate ne se re-declare pas : il se CITE, et le tick
juge ce qui a CHANGE depuis. Ces lignes sont servies, jamais jugees ;
va les lire a la source avant d'ecrire qu'un fait est neuf.

Le contrat du worker : docs/AUTOPILOT/V10/PROMPT-MOTEUR.md.
A la cloture : une entree de cloture (art clot) au registre qui a
porte ce fait, citant le schluessel "schirm|lohn-wortlaut35-psa-code".
