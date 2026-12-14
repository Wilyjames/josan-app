# Q8 — l'app Mitarbeiter de bout en bout (Z1, 13.12.2026)

Branche `z1/j2-josan-1213`.

| Commit | Contenu |
|---|---|
| 84c1a9e07e | le parcours navigateur |
| 5b929157b4 | les bancs PGlite et le correctif du chat |
| (ce commit) | les écrans Profil et Anträge, ce rapport |

## En bref

- **Tous les gestes du Mitarbeiter passent**, sur la base et dans un vrai navigateur :
  - le geste est écrit ;
  - le bon profil du bureau reçoit la cloche ;
  - le MA voit le bon état ensuite ;
  - réseau coupé, il lit une phrase allemande claire, et le geste part tout seul au retour du réseau.
- **Un rouge trouvé et corrigé : le chat.** Quand le réseau tombait sans que le téléphone le sache, le message attendait dans la file mais l'écran disait « Gesendet … die zuständige Stelle sieht es sofort ». C'était faux. Il dit maintenant « Gespeichert … — wird gesendet, sobald wieder Netz da ist » (`DispoFaden.jsx:62`, aucune ligne ajoutée).
- **Tous les écrans MA sont verts** à 390 px, en clair et en sombre : Heute, Plan, Stunden, Team, Tank, Material, Profil, feuille « Antrag stellen ».
  - aucun débordement, aucun texte technique, aucun `<select>`, aucun champ date brut, aucune erreur de page ;
  - réseau coupé, chaque onglet reste debout avec « Kein Netz — Deine Eingaben werden gespeichert und später gesendet ».
- **Non touchés** : la paie (`lohn/**`, Stunden en affichage seulement), AbwesenheitenView.jsx, App.jsx.

## 1. Les deux bancs

### a) Sur la base : `src/__tests__/q8-ma-app-1213/`

- **Fichiers** : `ma-gesten-pglite.test.js` (32 tests) et `ma-gesten-texte.test.js` (13 tests).
- **Monde** : droits de production (`m2-s-droits/_welt.js`) avec le vrai client de l'app par-dessus (`supabase.js`, `storage.js`, les dépôts), une session par compte (`_ma-app-welt.js`). Le compte `ma` est un Mitarbeiter sans rôle bureau.
- **Résultat** : 45/45 verts en UTC et en Europe/Berlin. Avec les bancs voisins (maTeamB1, v4-g4, l7, komm-12) : 92 fichiers, 447 tests verts.

### b) Dans un navigateur : `src/__tests__/q8-ma-app-1213/browser/ma-rundgang.mjs`

- L'app **construite** comme en prod. Supabase est remplacé par la doublure PgRest sur PGlite, avec **toutes les migrations** et la welt de la boot-bank.
- Connexion MA, 390 × 844, de-DE, Europe/Berlin.
- Lancement : `node src/__tests__/q8-ma-app-1213/browser/ma-rundgang.mjs --dist <dir> --aus <dossier captures> --json <rapport>`. Code de sortie 0 = vert. Dernier passage : 0.

## 2. Les gestes

| Geste | Écrit dans | Cloche (qui) | Ce que le MA voit après | Réseau coupé |
|---|---|---|---|---|
| Schicht bestätigen | state:conf2 (+ RPC si `write_to=tables`) | einsatzleiter « … bestätigt » | « bestätigt » sur la carte | en file → envoyé au retour (cloche comprise) ; texte `WARTET_TEXT` |
| Schicht ablehnen (motif obligatoire) | state:conf2 + le motif dans le chat | einsatzleiter « … abgesagt » | « abgelehnt » | `WARTET_TEXT` (banc base) |
| Kann nicht | state:msgs | chefin, einsatzleiter, master (`schreibRollen("plan")`) | la ligne dans le chat | « Absage im Chat gespeichert — Benachrichtigung nicht gesendet » |
| Urlaub beantragen | state:antraege, team_eingaenge | chefin, lohn, master, teamleiter, verwaltung | « Anträge warten auf Antwort » | en file → envoyé au retour (cloches comprises) |
| Krankmeldung | state:antraege | chefin, **einsatzleiter (kritisch)**, lohn, master, teamleiter, verwaltung | compteur des demandes | en file → envoyé au retour |
| Chat Disposition | state:msgs | aucune (voulu) | son message dans le fil | en file → envoyé au retour ; texte corrigé (§3) |
| Check-in | RPC ma_status_melden | aucune (voulu) ; einsatzleiter le lit, lohn refusé | son statut | « Status nicht gespeichert » |
| Dokument geöffnet | dokument_ma_setzen | aucune (voulu) | — | constat muet en file, aucune erreur |
| Panne melden | state:fuhrpark | fuhrpark `fz_panne` | — | « ⚠ Panne nicht gesendet — … », aucune cloche |
| Fahrzeug anfragen | state:fuhrpark | fuhrpark | — | en file → envoyé au retour |
| Unterkunft-Problem | cloche seulement | unterkunft, verwaltung, einsatzleiter | — | en file → envoyé au retour |
| Profil : téléphone | app:stammdaten | aucune (voulu) | « Telefon aktualisiert » | en file → envoyé ; numéro faux → « Telefonnummer ungültig — bitte nur Ziffern, z. B. 0171 1234567 » |
| Cloche écrite par le MA | glocke_senden / state:notifv2 | lisible par le bureau | — | — |

Les gestes Panne, Check-in, Dokument et Kann nicht sont prouvés sur la base seulement. Le compte MA du navigateur n'a pas de véhicule : « Panne melden » n'est pas à son écran.

## 3. Corrigé

`src/modules/maTeamB1/DispoFaden.jsx:62` : le message de confirmation ne lisait que `navigator.onLine`. Il lit maintenant aussi la file : `offline() || wartetInSchlange("state:msgs")`.
- Câblage vérifié sur la source.
- Cas « réseau mort, téléphone en ligne » rejoué sur la base (banc ⑤bis).
- Deux lignes modifiées, aucune ajoutée.

## 4. À savoir (non corrigé, pour décision)

1. **« Profil principal seulement »** (clé `fix:nur_hauptprofil_1213`) : la clé n'existe que dans les documents, pas dans le code. Les cloches MA visent des sujets de profil (`dispo:<profil>`), master compris. Rien n'a été changé ici.
2. **La même erreur que le chat dans l'ancien MaChat** (`src/legacy/App.jsx:21419`). Je ne l'ai pas touché, à cause de la règle App.jsx (couche à déclarer).
3. **`woche_bestaetigen` (RPC, mode tables seulement)** confirme toutes les Schichten ouvertes de la semaine. Le client, lui, peut en écarter (par exemple les jours de congé accordé). La prod n'appelle pas ces RPC par défaut (`v2:write_to`).
4. **Quatre `catch` affichent `e.message` tel quel** :
   - `antwortFehlerText` (dernière branche) ;
   - ProfilMaquette (sauvegarde et panne) ;
   - App `submit`.

   Aujourd'hui la file transforme les pannes réseau en attente, donc rien de technique n'a été vu. Ce serait à durcir.
5. **« Quelle fehlt · … konnten nicht gelesen werden »** reste affiché plus de 12 s après le retour du réseau, jusqu'à la lecture suivante.
6. **Team** : la puce « Benachrichtigungen aus » est coupée (« Benachrichtigunge… ») par la marge qui laisse la place au bouton flottant (`styles/mobilA.js:73`). Défaut mineur, laissé pour ne pas toucher une feuille commune.
7. **La tuile « Krankmeldung »** dit « an Verwaltung & Lohnbuchhaltung ». En réalité, la cloche part aussi vers l'Einsatzleitung (kritisch), la Geschäftsführung, le Teamleiter et le master.
8. **Le bandeau « STAGING · TEST »** chevauche les onglets Tank et Material. Il n'existe que dans le build staging.
9. **Les champs date du MA** (Urlaub, Krank, Nachweise) sont le `DatumFeld` maison du 04.09 : un sélecteur natif sous un calque allemand. Le banc les compte à part.

## 5. HF5 bis — « Dein Stand » = la chaîne du MA (commit 51c2b19d9a)

Correction de Z1 d'après le concept, ch. 6. La clé reste `ma:zwilling_einfach_1213` ; fiche mise à jour.

- **La carte.** Une ligne par maillon : Schicht, Fahrt (véhicule, permis), Unterkunft, Material, Dokumente (la pièce qui expire et la Schicht perdue, à signer, Aushänge).
  - Puis une seule action, avec son bouton.
  - Tout bon : « Alles bereit für Mo 14.12. ».
  - Pas lu : « noch nicht bekannt ».
- **Les lectures** sont celles que l'app du MA fait déjà, dans ses parts. Le banc PGlite (droits de prod) prouve qu'il ne voit ni le permis, ni le véhicule, ni la Belegung d'un collègue.
- **Le vrai Heute dans l'app construite**, clé allumée sur la base du banc, est capturé en clair et en sombre. La carte a aussi été capturée seule, dans ses trois états, à 390, 1440 et 2560 px.
- **Fusion de D1** (a71e178e9b). Il ne reste qu'une version MA : clé allumée, la carte « keine Funktion » et la bande de D1 ne sont pas montées.
- **Rouge à signaler, il ne vient pas de HF5 bis.** Depuis la fusion D1 + zwilling-fusion, `vite build` échoue : `assets/` contient 141 fichiers, au-dessus de `MAX_ASSETS` = 140 (`public/sw.js`). Ma carte n'ajoute aucun fichier. Mes captures utilisent une construction locale où la limite était relevée le temps de la commande ; `public/sw.js` n'a pas été modifié.
- **Pas fait dans cette passe :**
  - après un Einreichen, « wer bearbeitet / was passiert jetzt » ;
  - le montant de Kraftstoff proposé d'après le trajet.
- **À décider.** L'action « Als Nächstes » est la première de la liste « Für dich ». Ce n'est pas forcément le maillon le plus grave : par exemple, un permis non hinterlegt n'y apparaît pas.

## 6. Suite Z1 (13.12, après Q8) — points 0, a à f

- **0) La chaîne du MA** (`ma:zwilling_einfach_1213`) : déjà faite, commit **51c2b19d9a** (§5). Fusion D1 : **a71e178e9b** (pas « a76e… » comme écrit par erreur dans mon message). Fusion `z1/zwilling-fusion-1213` : 3a9daadfd1.
- **a) `fix:nur_hauptprofil_1213`** : laissé (HF2).
- **b) Ancien MaChat** (`App.jsx` l.21407 et 21419, couche **Z1MACHAT**, 2 lignes modifiées, 0 ajoutée).
  - L'envoi garde la promesse de `setMsgs`. Le toast attend `rueckmeldung(zusage, "state:msgs")` :
    - écrit → « Gesendet … » ;
    - dans la file ou hors ligne → « Gespeichert … — wird gesendet, sobald wieder Netz da ist » ;
    - refusé → rien (la porte a déjà dit le refus).
  - Couche déclarée dans `_patchStand.js` et `docs/tagesbericht/Z1MACHAT-APP-PATCH.md`. Chaîne app-kopplung / erfassungs-stand / tb-ersatz-bericht-tag mise à jour.
  - Le banc P007-4 lisait l'ancienne forme de la ligne. Son extracteur suit la nouvelle forme. Les deux cas d'hier sont identiques, et deux cas sont ajoutés (file, refus). Banc PGlite ⑤ter (réseau mort, téléphone en ligne).
- **c) `woche_bestaetigen` en mode tables : c'est un défaut, prouvé au banc.**
  - Preuve PGlite (droits de prod, client réel) : 2 Schichten montrées, le serveur en confirme **7**, le magasin de lecture 2.
  - Correction sous la clé neuve **`bestaetigung:woche_nur_gezeigt_1213`** (éteinte). Allumée : seulement les Schichten montrées, une par une par `schicht_bestaetigen` (même juge serveur) ; les 5 autres restent `offen`.
  - Aucune migration. Fiche : `docs/schalter/bestaetigung-woche-nur-gezeigt-1213.md`. Banc : `ma-woche-tables-pglite.test.js`.
- **d) Les `catch` qui montraient `e.message`** passent par `fehlerKlartext` :
  - `antwortFehlerText` (dernière branche) ;
  - ProfilMaquette : sauvegarde, panne, anfrage, et les autres `catch` du même fichier (9 en tout) ;
  - App `submit` des Anträge, l.19765, couche **Z1KLARTEXT** (1 ligne modifiée) : le texte va aussi à la feuille (`fehler`), qui l'affichait brut.
  - Le toast d'App passait déjà par `fehlerKlartext` (`toastText`) : à l'écran, la phrase est la même qu'avant pour les toasts.
  - Trois témoins de m8-nuit-1121 attendaient le rohtext de `antwortFehlerText`. Ils attendent maintenant `fehlerKlartext(texte)`, la phrase que le toast montrait déjà.
  - Banc : `ma-klartext-catch.test.js`, qui exécute la vraie ligne d'App.
- **e) La puce « Benachrichtigungen aus » (Team)** : plus aucune coupure.
  - À 390 px, le texte n'avait que 94 px sur les 150 nécessaires, à cause de la marge laissée au bouton flottant.
  - Le bandeau peut maintenant passer à la ligne : le texte garde sa largeur, et « Einschalten » et ✕ descendent à droite. À 1440 et 2560, rien ne bouge.
  - Mesuré dans le navigateur (scène `browser/team-push.html`, vrai TeamChats) en clair et en sombre : texte entier partout. Seules des lignes existantes de `team-b1.css` sont modifiées (le fichier est à sa borne).
- **f) La tuile Krankmeldung** dit maintenant « an Verwaltung, Lohnbuchhaltung, Einsatzleitung, Geschäftsführung, Teamleiter & Administrator ». La feuille dit la même liste.
  - C'est la liste exacte des cloches. Le banc joue le vrai bloc de `submit`. LN-Management absent.
  - Le libellé du fil de routage (`einreichenAbteilungLabel`) ne change pas.
  - Reste dans l'ancienne app : la modale Antrag d'App.jsx dit encore « Kommt an: Verwaltung & Lohnbuchhaltung » (`antragZiel("krank").kommtAn`). Non touchée, ce serait une couche de plus : à décider.

## 7. Suite Z1 — ch. 6 : trois étapes sous `ma:zwilling_einfach_1213` (13.12)

Fusion `z1/zwilling-fusion-1213` d'abord (86b44406dc), dans 3529e6f760.

1. **« Als Nächstes » = le maillon le plus grave** (b519cc9f48).
   - L'ordre : « dringend » d'abord (permis non hinterlegt qui fait tomber la Fahrt, pièce échue qui fait tomber une Schicht), puis « bitte prüfen » (pas de véhicule, Mitfahrt abgesagt, permis qui expire), puis seulement la tâche de « Für dich ».
   - Les portes : Fahrt → Team ; pièce → Profil › Nachweise. Sans porte, pas de bouton. Un maillon pas lu ne donne jamais d'action.
   - Dans le banc ⑤ de ma-kette, l'attente « signature » devient « Sehtest G25 erneuern ». C'est la correction demandée.
2. **Après un Einreichen : qui décide, et la suite** (1485f1e8bd).
   - Chaque carte « Für dich › Gesendet » dit qui décide vraiment (`antragZiel.entscheiden`) et ce qui se passe maintenant, d'après le statut du serveur.
   - La Krankmeldung n'a pas de phrase (santé). Clé éteinte : la carte d'hier, octet pour octet.
3. **Kraftstoff proposé d'après le trajet planifié** (55da2482de).
   - La carte « Nach deinem Plan » sur la page Tank montre la prochaine Fahrt sans Anfrage, ses km aller-retour, le montant proposé et le bouton « Anfrage stellen ».
   - Le montant vient de la ligne `wochenVerbrauch` du MA (plan × véhicule × prix, même `betragVorschlag` que l'Anfrage). Montant manquant : son motif, jamais un chiffre inventé.

Captures (scènes, vrais composants) à 390, 1440 et 2560 px, en clair et en sombre : chaîne `?z=fehlt`, Gesendet, Tank. Rien n'est coupé et la page ne déborde pas.

Mes messages à Z1 portaient deux sha faux (« 9e8f2e1c24 », « 1ca2c5c3e5 »). Les bons sha sont ceux ci-dessus.

## 8. Tableau C, ligne 101 — Profil › Nachweise : les Schichten qu'il perdrait (13.12)

- Avant : Heute (« Dein Stand ») disait « sonst fällt deine Schicht am … weg ». Le Profil, là où le MA renouvelle sa pièce, disait seulement « noch 2 Tage ».
- Maintenant, clé `ma:zwilling_einfach_1213` allumée : sous la pièce, « Sonst fällt deine Schicht am Mi 16.12. weg (und 1 weitere Schicht). ». Pièce déjà échue : « Deine Schicht am … fällt weg — bitte erneuern. ».
- La règle n'est pas nouvelle : `nachweisFolgen.js` range par pièce les dossiers de `vorschauFuerPerson`, la même Vorschau qu'Heute. Seules comptent les Schichten après la fin de la pièce, et dont la fonction exige cette pièce. Un Sehtest qu'aucune Schicht n'exige ne dit rien.
- Plan ou pièces pas lus : rien n'est écrit, jamais « rien en jeu ».
- Clé éteinte : la carte d'avant.
- `ProfilMaquette.jsx` garde ses 929 lignes (garde-fou m8) : trois lignes existantes prolongées, aucune ajoutée.
- Banc : `src/modules/ma-profil/__tests__/nachweis-folgen-1213.test.jsx` (règle, « pas lu », Profil clé AN et AUS).
- Scène : `src/__tests__/q8-ma-app-1213/browser/profil-nachweis-folge.*` (le vrai Profil, aucun réseau). Captures 390 et 1440, clair et sombre : la phrase entre, la page ne déborde pas.

## 9. Tableau C, ligne 103 (6.T5) — côté MA : le retour après « Kann nicht mitfahren » (13.12)

- Déjà là : l'équipage et la planification sont prévenus (`mitfahrtAbsagen`). La recomposition au bureau est faite par F5b (2e30c9a367), je n'y touche pas.
- Ce qui manquait : après son Absage, la carte du MA disait « Die Einsatzleitung organisiert neu » pour toujours, même une fois qu'il était dans un autre groupe ce jour-là.
- Maintenant, clé `ma:zwilling_einfach_1213` allumée :
  - Heute (Fahrgemeinschaft de la Schicht) et Profil › Meine Fahrgemeinschaft disent « Neu organisiert: du fährst mit MA-20, Abfahrt 05:50. » (ou « du fährst selbst ») ;
  - pas encore de nouveau groupe : la phrase d'avant ;
  - l'Absage d'un collègue dans un groupe reconfirmé : « Gruppe neu organisiert; deine Zusage gilt weiter. » ;
  - le motif d'un autre n'est jamais montré.
- Clé éteinte : les phrases d'avant. `ProfilMaquette.jsx` garde ses 929 lignes.
- Bancs : `src/__tests__/q8-ma-app-1213/fg-absage-weiter.test.jsx` (règle et vraie carte Heute), `src/modules/ma-profil/__tests__/fg-absage-weiter-1213.test.jsx` (Profil). Les 14 bancs Fahrgemeinschaft et Heute voisins sont verts en UTC et Berlin.
- Bancs voisins du Profil (57 fichiers) : tous verts, sauf `design.klassen-existieren`, rouge seulement sous charge (délai de 5 s) et vert seul en UTC et en Berlin.

## 10. Tableau C, ligne 104 (6.T6) — la Checkliste ouverte avant la Schicht, condition rouge au bureau (13.12)

- L'Aushang était déjà fait (Q2, 6.L5) et l'Unterweisung est chez F5b (6eff5746c1), je n'y touche pas. Ici : la Baustellen-Checkliste (Anforderung « checkliste »).
- Clé `zwilling:modul_verhalten_1213` allumée, sur le panneau « Anforderungen » de Team (Dispo) :
  - sous la Checkliste, en rouge : « ⚠ Vor der Schicht noch offen: MA-Eins Mo 14.12. (Nordring) · MA-Zwei Mi 16.12. (Nordring) » ;
  - qui est nommé : les destinataires pas encore « erledigt » (statut du serveur) qui ont une Schicht au Plan dans les 14 jours ;
  - rouge (ligne bordée de rouge) quand la Frist est passée ou que la Schicht commence dans moins de 24 h, orange sinon ;
  - Plan pas lu, autre sorte d'Anforderung, Checkliste retirée : rien n'est écrit.
- Clé éteinte : le panneau d'avant.
- Fichiers :
  - `anforderungen/checklisteVorSchicht.js` (pur) ;
  - `DispoAnforderungen.jsx` (prop `data`) ;
  - `KommTeam.jsx` : 2 lignes, qui passent `data` ;
  - une règle de couleur, en jetons, dans `dispoTeam.js` et `kommRahmen.css`, ajoutée sur une ligne existante.
- Le registre `zwillingRegler/verhalten/register.js` n'est pas touché : F5b y travaille. À y inscrire au moment de la fusion, si Z1 le veut.
- Banc : `src/__tests__/q8-ma-app-1213/checkliste-vor-schicht.test.jsx` (règle, vrai panneau clé AN et AUS), UTC + Berlin.
- Scène : `browser/checkliste-vor-schicht.*`. Captures 390 et 1440, clair et sombre : la phrase est rouge, rien n'est coupé, la page ne déborde pas.
- Gardes design et CSS : verts seuls ; sous charge, seul le délai de temps lâche. `design.schrift-einheitlich` reste rouge pour ClientFehlerTafel (ancien, corrigé par HF4).

## 11. Tableau C, ligne 82 (5.12) — la Vertretung s'exerce sur la semaine passée (13.12)

- Avant : le mode « training » enregistrait un scénario, mais il n'y avait pas de copie rejouable de la semaine passée.
- Ce que l'app garde vraiment de la semaine close : sa chaîne d'heures mesurée (le curseur « Vorwoche (rejouée) » du Leitstand). Elle ne garde pas les décisions une à une, et l'Übung n'en invente pas.
- Maintenant, clé `zwilling:vorwoche_uebung_1213` allumée, sous le Leitstand, la carte « Übung mit der Vorwoche » :
  - des questions tirées de la Kette mesurée de la Vorwoche : où elle a perdu le plus, quelle Bedingung a bloqué le plus, combien d'heures sont arrivées au bout ;
  - après chaque réponse, le chiffre mesuré ; puis le bilan « n von m richtig » ;
  - « Noch einmal üben » recommence. Rien n'est écrit (aucune RPC, aucun stockage) ;
  - ce qui n'est pas mesuré n'est pas demandé ; Vorwoche pas mesurée : « Keine Übung möglich ».
- Le calcul est le même que celui du Leitstand (`ketteVoll`, `bedingungenMessen`, `zeitraumFenster("vorwoche")`).
- Montage : une ligne existante de `leitstand/Leitstand.jsx`, qui couvre les trois vues de HF3 sans les toucher.
- Fiche : `docs/schalter/zwilling-vorwoche-uebung-1213.md`.
- Banc : `src/modules/zwillingRegler/__tests__/vorwoche-uebung-1213.test.jsx`, UTC + Berlin.
- Voisins : 101 fichiers du Leitstand verts, UTC + Berlin.
- Scène : `zwillingRegler/__tests__/browser/vorwoche-uebung.*`. Captures 390 et 1440, clair et sombre, avant et après réponses, plus l'état vide : rien n'est coupé, la page ne déborde pas.

## 12. Tableau C, ligne 350 (14.2) — le « Ja » des Aufträge de Josan sur l'échelle unique (13.12)

- Le manque (Q5) : le Regler montre une seule échelle (`zwilling_autonomie_einheitlich` : la Leitung, sinon le Netz 0-3 repris en 1-4, sinon le départ). Mais le « Ja » de Josan lisait `zwilling_autonomie_stufe`, sans le Netz : le même geste pouvait être « Auto » dans le Netz et « seulement préparé » chez Josan.
- Maintenant, clé `josan:eine_skala_1213` allumée :
  - Josan lit la ligne de l'échelle unique (nouvelle source `zwillingEineSkala`, par la porte existante du Leitstand) ;
  - l'aperçu dit d'où vient le niveau : « von der Leitung », « aus dem Netz · Netz 2 (Auto mit Einspruch) » ou « Startwert » ;
  - le brouillon de l'hôte (`handeln.js`) garde ce contrôle ; avant, il le perdait ;
  - rien ne part jamais sans « Ja » ;
  - échelle pas lue : la lecture d'hier.
- Clé éteinte : Josan d'hier, caractère pour caractère. Aucune migration, aucune nouvelle porte d'écriture.
- Fiche : `docs/schalter/josan-eine-skala-1213.md`.
- Banc : `src/lib/assistent/wissen/__tests__/eine-skala-1213.test.js` (défaut clé AUS, Netz → Ja, Leitung → prépare, pas lu → hier, source, brouillon), UTC + Berlin.
- Scène : `josan-voll.html?voll=1&skala=1`. Captures 390 et 1440, clair et sombre : la ligne « Selbstständigkeit … aus dem Netz » est visible, rien ne déborde.

## 13. Tableau C, ligne 201 (M4.5) — l'aperçu d'impact sur trois formulaires de plus (13.12)

- Seulement la part « aperçu d'impact sur les ~6 formulaires ». La part « Was wäre wenn » est celle de HF3 (ligne 87), pas refaite.
- Maintenant, clé `zwilling:impakt_mehr_1213` allumée, la carte « Vorschau · Wirkung ansehen » est aussi sur :
  - Unterkunft · « N zuweisen » : qui reçoit un lit, si la maison a assez de lits libres, ce qui se ferme dans la file ;
  - Fahrgemeinschaft · « Speichern » : places contre équipage, qui doit être prévenu, véhicule et Kraftstoff ;
  - Schicht-Detail · Einweisung : la Schicht devient-elle rouge, combien d'heures selon le plan.
- Rien n'est écrit. Aucun montant, aucune donnée de santé. Un chiffre inconnu reste « nicht bekannt », jamais 0.
- Le registre `IMPAKT_FORMULARE` marque ces trois formulaires « angebunden ». Restent « offen » : abwesenheiten (fichier sous la garde de paie) et durchfuehrung.
- Le banc `impakt-1213` disait « plus de 3 offen » ; il vérifie maintenant la liste exacte des restes (le reste voulu a changé : justifié dans le commit).
- « Präsenz feststellen » : HORS PORTÉE (décision Z1, 13:25) — ce geste mène à la paie.
- Clé éteinte : les trois formulaires d'hier, caractère pour caractère. Aucune migration.
- Fiche : `docs/schalter/zwilling-impakt-mehr-1213.md`.
- Banc : `src/modules/zwillingRegler/__tests__/impakt-mehr-1213.test.jsx` (5 tests) + `impakt-1213`, UTC + Berlin.
- Scène : `zwillingRegler/__tests__/browser/impakt-mehr.*`. Captures 390 et 1440, clair et sombre, fermé et ouvert : relues, rien n'est coupé, la page ne déborde pas.

## 14. Tableau C, ligne 213 (M4.7) — le paramétrage d'un profil sur une seule page (13.12)

- Le manque : l'Übersicht du Regler montrait titulaire, Vertretung, objectifs et niveaux, mais en lecture seule. La Vertretung se réglait sur un autre écran (Verteilung).
- Maintenant, clé `zwilling:regler_eine_seite_1213` allumée, sous la matrice de l'Übersicht, « Profil einstellen » :
  - on choisit un profil (puces) ;
  - **Träger** : on coche les comptes, « Speichern » ; « Wahl aufheben » rend la règle du profil principal ;
  - **Vertretung** : un autre profil ou « keine », « Speichern » ; jamais le profil lui-même ;
  - **Ziele** : le Soll de chaque objectif d'Ablauf (en %, valeur invalide = bouton fermé) ; les objectifs sans pas en 4 semaines sont repliés ;
  - **Stufen** : lignes et niveaux du profil, bouton direct vers l'onglet « Selbstständigkeit ».
- Seule la Leitung a les boutons ; les autres lisent. Rien ne part sans le bouton.
- Aucune porte neuve : les trois portes existantes gardent leurs droits ; un refus = la phrase allemande du Regler, rien n'est relu.
- Träger illisibles : le nombre de comptes, comme avant, avec une phrase simple.
- Clé éteinte : l'Übersicht d'hier, caractère pour caractère. Aucune migration.
- Fiche : `docs/schalter/zwilling-regler-eine-seite-1213.md`.
- Banc : `src/modules/zwillingRegler/__tests__/eine-seite-1213.test.jsx` (7 tests : règles, les quatre gestes de la Leitung par leur porte, refus, Soll invalide, sans droit, Träger illisibles, vrai panneau clé AN/AUS), UTC + Berlin.
- Scène : `zwillingRegler/__tests__/browser/eine-seite.*`. Captures 390 et 1440, clair et sombre, fermé et ouvert, sans droit, premium : relues. Un bouton coupé à 390 a été corrigé (retour à la ligne). Rien ne déborde.

## 15. Tableau C, ligne 79 (Q2 5.9) — LIMITE (décision Z1, 13.12)

- Le reste de la ligne : à la Stufe 4 « Selbst in Grenzen », Josan exécuterait un Auftrag sans « Ja ».
- Décision : LIMITE. Chez Josan, le « Ja » reste toujours. La Stufe décide seulement entre « exécuter après Ja » et « préparer seulement ». La Stufe 4 sans « Ja » ne vaut que pour Ketten, Daueraufträge et le Netz « Auto ».
- Raison : la garde « 0 écriture sans oui » (handeln-mit-ja, nachricht-vorab-1121, plan-vorab-1121, a7-auftragkarte, eine-skala-1213) n'est jamais contournée. Pas de variante Dauerauftrag.
- Écrit dans la fiche `docs/schalter/josan-eine-skala-1213.md` (§ Grenze). Aucun code changé.
