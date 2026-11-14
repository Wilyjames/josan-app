# Captures interrupteurs du 38 — paquet 2 (M2.nav37, 14.11 10:30Z)
Même cadre que le paquet 1 : LOCAL sur la PROD @86cba9abef, piège v2 @497c453ffc, **tentatives sortantes : 0**, AUS puis EIN, 390/1440, clair/sombre (thème vérifié).
Mesures sur les 40 captures : erreurs console 0, REST en erreur 0, débordement horizontal 0, boutons nus 0.

| n° | interrupteur | défauts vus | captures |
|---|---|---|---|
| 4 | app_state.ma_schreiben_nur_regel | 0 | p2/*-maregel-{heute,plan,team,tank,profil}-*.png (40) + p2-inverse/ (8) |
| 5 | app_state.datei_waise_eng | aucun écran | — |
| 6 | app_state.fileindex_dispo_eng | aucun écran | — |

n°4 (MA : Heute, Plan, Team, Tank, Profil) : texte rendu IDENTIQUE AUS / EIN sur Plan, Tank, Profil (12 paires). Deux écarts sur Heute 1440 et Team 390 (« Neu in Team : 1 ungelesen / Noch keine Nachrichten » contre le message d'anniversaire) : passe REJOUÉE dans l'ordre inverse (EIN d'abord, p2-inverse/) : l'écart change de côté → effet d'ordre (le message du jour naît au premier passage), PAS l'interrupteur.
- Vu au passage, sans lien avec la clé, sous AUS comme sous EIN au premier passage : la carte « Neu in Team » dit « 1 ungelesen » et « Noch keine Nachrichten. » en même temps (Heute 1440). Ancien ; à signaler au couloir MA, ne bloque pas l'allumage.
- Relevé « texte au bord » sur b.mx-neu-titel : titre coupé par « … », faux positif de la mesure (vu à l'œil : propre).
n°5 et n°6 : aucun écran. Aucun code client ne cite ces clés (grep src/ scripts/ à 86cba9abef : 0) ; gardes de lecture serveur seulement.
