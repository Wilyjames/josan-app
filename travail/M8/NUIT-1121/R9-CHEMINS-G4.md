# R9-CHEMINS-G4 — chemins dans l'app pour les R9 « avec effet » au staging (4 clés G4)

M8.ma, 21.11 15:10Z, pour M6 (f2ux), via F3. LECTURE SEULE : code lu sur m6/pile-v8c-1121 @cb8ad7cb82, fiches docs/schalter, bancs.
- Aucun SQL, aucun DELETE. Les deux seules lignes SQL sont l'allumage et l'extinction de la clé (read_from), qui restent le geste de M6.
- Comptes : « compte test MA », « compte test MA 2 (Sakra) », « compte test Dispo/Einsatzleitung », « compte test Kraftstoff-Manager ». Aucun nom réel.
- Ce qui n'a pas été lu jusqu'au bout est marqué « À VÉRIFIER ».

---

## 1. `ln:entfernen_reihenfolge_1121` — effacer un LN : la ligne d'abord, puis le fichier

Code : `maDesign2/plan/planGesten.js` `lnEntfernen` (l.124). Bouton : `maDesign2/plan/Plan.jsx` l.723.
Banc : `src/__tests__/nuit-1121-ma/ln-entfernen-reihenfolge.test.js`.

### Pourquoi « R9 Testperson » au jeudi 19.11 n'a pas la section LN
La carte n'affiche « Nach der Schicht › Leistungsnachweis » que si trois conditions tiennent (Plan.jsx l.702 et l.711) :
- `dd <= heute` ;
- `e.wirk.zaehlt` ;
- `darfLn && geplant`.

Une Schicht PASSÉE et NON CONFIRMÉE ne « compte » pas (lib/woche.js `torBestaetigt` → `NICHT_BESTAETIGT`, zaehlt:false). La « Freigabe » qui manque est donc la CONFIRMATION de la Schicht (conf2, st « bestaetigt », à la version courante).
Le MA ne peut plus la donner lui-même après la fin de la Schicht (bestaetigung/logic.js `RUECKWIRKEND_TEXT` : « Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung. »).

### Obtenir la confirmation par l'app (compte test Dispo/Einsatzleitung, avec le droit d'écriture « bestaetigung »)
1. Bestätigungen › Unbestätigt-Board, KW47.
2. Ligne de la personne test → « 💬 Rückmeldung erfassen » (data-anker `einsatzleiter-unbest-rueckmeldung-erfassen`).
3. Quelle : Telefon (ou autre). Grund : obligatoire, car la Schicht est passée, par exemple « R9 staging ».
4. ✓ sur la seule Schicht du jeudi 19.11 (ou « ✓ Ganze Woche bestätigt »).

La carte porte ensuite « 🖊 … · in Vertretung ».

Attention :
- `darfLn = !sak || binSakra` (Plan.jsx l.551) : si la Schicht a un Sakra, seul le Sakra téléverse (« macht der Sakra »). Prendre une Schicht SANS Sakra, ou faire de la personne test le Sakra.
- Un changement de la Schicht après la confirmation (Baustelle, Tag, Funktion) périme la confirmation.

### Chemin de l'effet (compte test MA, clé « an »)
1. Plan, KW47, carte du jeudi 19.11 → section « Nach der Schicht » → Leistungsnachweis « fehlt » → bouton « hochladen » (data-anker `mitarbeiter-ln`). Formulaire von/bis = 19.11, choisir un PDF ou une image de test, envoyer. La carte dit « hochgeladen ✓ ».
2. Même carte → « entfernen ». Dialogue « Leistungsnachweis entfernen? », taper le mot « LÖSCHEN », puis « Ja, löschen ».
3. Effet AN (chemin heureux) :
   - toast « LN entfernt » tout de suite ;
   - carte « fehlt » ;
   - le fichier est effacé APRÈS, en tâche de fond.
4. Effet AN qui distingue vraiment l'ordre : DevTools › Network › Offline, puis refaire 1 et 2 (le téléversement se fait en ligne, l'entfernen hors ligne).
   - AN : toast « Noch nicht gesendet — wird übertragen, sobald wieder Netz da ist. ». Le fichier n'est PAS touché.
   - Remettre le réseau : la ligne part. Le fichier RESTE en dépôt, sans ligne : orphelin accepté par M6 à 03:41Z, aucun ménage automatique.
   - Ne faire 4 que si un fichier orphelin au staging est acceptable.

### Témoin AUS (clé absente)
- Chemin heureux : même écran et même toast. L'ordre interne est fichier puis ligne, invisible à l'écran.
- Hors ligne (étape 4) : l'effacement du fichier échoue d'abord → toast d'erreur d'écriture, la ligne ne bouge pas, la carte reste « hochgeladen ✓ ».
- Ne doit PAS arriver sous AUS : un toast « wartet » avec le fichier intact.

### Nettoyage par l'app
- Le LN : son effacement EST le geste.
- La confirmation de test reste sur la personne test. Aucun geste ne la retire proprement : ✕ « abgelehnt » serait un REFUS, motif obligatoire, avec un effet sur le remplacement. La laisser (personne de test).
- Si l'étape 4 a été jouée : le fichier orphelin n'a aucun nettoyage par l'app (À VÉRIFIER : un écran Dateien côté admin ?). Il se signale, il ne s'efface pas en SQL.

---

## 2. `kraftstoff:chat_zuruecknehmen_knopf_1121` — bouton « Zurücknehmen » dans le fil d'un Tankbeleg

Code : `kraftstoff/components/ChatZuruecknehmenKnopf.jsx`, monté par `TransaktionsChat.jsx` l.118.
Bancs :
- `ks-chat-zuruecknehmen-knopf.test.jsx` (17) ;
- `ks-chat-zuruecknehmen-relit-pglite.test.js` : PGlite, toutes migrations, deux comptes Manager et MA.

Préalable : la porte `kraftstoff:chat_zuruecknehmen` = « an » au staging (elle l'est en prod ; À VÉRIFIER au staging). Sans elle, le bouton n'agit pas.

### Mettre en place une demande Tank de test
1. Compte test MA : Anträge › Kraftstoff → « Neue Anfrage » pour une Schicht de test → « Senden ».
2. Compte test Kraftstoff-Manager : Leitstand › Anfragen → la demande → « Anfrage freigeben? » → « Ja, freigeben ». Une Transaktion naît : c'est elle qui porte le fil.
3. Manager : Leitstand › Belege → carte de la Transaktion → ouvrir le fil (TransaktionsChat) → écrire « R9 Nachricht Manager » → Senden.
4. Compte test MA : Anträge › Kraftstoff (ou Tank-Blatt) → même fil → écrire « R9 Nachricht MA » → Senden. C'est le message de « l'autre rôle ».

### Chemin de l'effet (clé « an »)
5. Manager, Leitstand › Belege, moins de 30 minutes après son envoi : « Zurücknehmen » apparaît sur SON message SEULEMENT, jamais sur celui du MA, jamais dans la vue Nur-Lesen.
6. Clic → « Nachricht zurücknehmen — Grund ist Pflicht » → motif « R9 » → OK.
7. Effet :
   - chez les deux, « Nachricht zurückgenommen » remplace le texte ;
   - le message ne compte plus dans le point rouge ;
   - si c'était le DERNIER message du Manager, la cloche du fil côté MA (`ks-chat-ma:<tx>`) est retirée en tâche de fond.
   - Verlauf : `nachricht_zurueckgenommen`, avec le début du texte et le motif.
8. Contrôles négatifs, sous AN :
   - le MA n'a AUCUN bouton (limite connue : serveur en ajout seul) ;
   - après 30 minutes, le bouton disparaît au prochain rendu, et la porte refuse « Zurücknehmen geht nur in den ersten 30 Minuten ».

### Témoin AUS
- Le fil est identique octet pour octet : aucun bouton, le texte s'affiche, le message compte dans le point rouge, aucune cloche touchée.
- Ne doit PAS arriver sous AUS : un bouton « Zurücknehmen », un texte remplacé, une relecture serveur.

### Nettoyage par l'app
- Rien n'est effacé : le message reste dans `chats` avec la marque `zurueckgenommen`. Clé éteinte, il réaffiche son texte (la marque reste). C'est accepté par la fiche.
- La demande Tank de test : À VÉRIFIER. Je n'ai pas lu de geste d'annulation d'une Transaktion déjà libérée.
  - Piste la plus propre : jouer l'étape 2 sur une demande que le Manager ABLEHNT ensuite ? Non : le fil n'existe qu'après la Freigabe.
  - Donc laisser la Transaktion de test, ou demander à M3 le geste Leitstand qui la clôt (Betrag 0 / « Buchung zurückgenommen ») avant de jouer. Aucun montant réel ne doit partir.

---

## 3. `bestaetigung:erinnern_glocke_1121` — « Alle erinnern » fait sonner la cloche du MA

Code : `bestaetigung/erinnernGlocke.js` (`erinnerungenAblegenMitGlocke`), appel dans `UnbestaetigtBoard.jsx` (`alleErinnern`).
Bancs :
- `erinnern-glocke.test.js` ;
- `erinnern-eskalation.test.js` ;
- `erinnern-glocke-tabellen-pglite.test.js` (chemin TABELLEN, toutes migrations).

### Mettre en place
- Compte test MA avec un compte app (« erreichbar »).
- Une Schicht À VENIR, envoyée, NON confirmée : Wochenplan, KW48 → placer la personne test → envoyer le plan. Ne pas confirmer côté MA.

### Chemin de l'effet (compte test Dispo, clé « an »)
1. Bestätigungen › Unbestätigt-Board → « ⏰ Alle erinnern (n) » (l.582).
2. Effet :
   - chez le compte test MA, cloche « Neue Mitteilung · Allgemein », texte « Disposition: ⏰ … », cible le Reiter Mitteilungen ;
   - une cloche par destinataire ;
   - « Erinnerung gesendet » ne s'affiche que si l'écriture des Mitteilungen a été ACCEPTÉE ;
   - la Stufe (`state:erinner`) ne monte qu'ensuite (n°152).
3. Si le staging contient d'autres MA non confirmés, ils reçoivent AUSSI la cloche : « Alle » = tous ceux de la liste. Avant de cliquer, vérifier que la liste (n) ne contient que des personnes de test.

### Retirer la cloche
- Cette clé n'a AUCUN geste de retrait : le module n'appelle jamais zurueckziehen.
- La cloche s'éteint quand le compte test MA l'ouvre et la lit (Glocke → l'entrée → Mitteilungen). À VÉRIFIER : la lecture vaut retrait dans le panneau.
- Confirmer la Schicht ne retire PAS la cloche de rappel. Ce n'est pas dans le lot.

### Témoin AUS
- « Alle erinnern » écrit la Mitteilung et monte la Stufe comme aujourd'hui (la Stufe d'abord), SANS cloche.
- Ne doit PAS arriver sous AUS : une cloche « Neue Mitteilung · Allgemein » chez le MA après le clic.

### Nettoyage par l'app
- Le compte test MA lit la Mitteilung.
- La Schicht de test KW48 : le Dispo la retire du Wochenplan, ou le MA la confirme.
- La Stufe montée reste : c'est un compteur de rappel, sans effet sur la paie.

---

## 4. `zeitbefund:qualifiziert_glocke_1121` — la cloche « Anwesenheit gemeldet — bitte qualifizieren » tombe une fois le cas tranché

Code :
- `zeitbefund/qualifiziertGlocke.js` (`qualifiziertGlockeAus` → `zurueckziehenAlle`) ;
- émission : `zeitbefund/repository.js` l.403-411 (`an: "dispo:einsatzleiter"`, id `zeitbefund:<Fall>`).
Bancs :
- `zeitbefund-qualifiziert-glocke.test.js` ;
- `zeitbefund-qualifiziert-glocke-tabellen-pglite.test.js` (TABELLEN, RLS, deux comptes : Sakra et Einsatzleitung).

### Mettre en place
- Une Schicht du JOUR, au staging, avec deux personnes de test sur la même Baustelle. Le compte test MA 2 en est le Sakra.

### Faire partir la cloche (identique AN et AUS)
1. Compte test MA 2 (Sakra) : Plan → carte de la Schicht du jour → section de présence → pour le collègue de test : « 🔴 abwesend ».
2. Chez TOUS les comptes Einsatzleitung : cloche « Anwesenheit gemeldet — bitte qualifizieren », prio wichtig, texte « <personne test> · <jour> ».

### La retirer (clé « an ») — deux chemins, en jouer un, ou les deux sur deux cas
- A. Compte test Einsatzleitung : Zeiterfassung → la ligne du collègue → qualifier (motif obligatoire, `praesenzGrundFehler`) → enregistrer. La cloche `zeitbefund:<Fall>` tombe pour TOUT le bureau, en tâche de fond, et le badge baisse. Requalifier avec le même verdict la retire aussi.
- B. Le Sakra corrige : « 🟢 anwesend » (ou « offen »). La cloche qu'il a déclenchée tombe.

### Témoin AUS
- La cloche RESTE chez chaque Einsatzleiter après A ou B. La porte de retrait n'est même pas appelée.
- Ne doit PAS arriver sous AUS : la cloche disparaît, ou le badge baisse.

### Nettoyage par l'app
- Le Sakra remet « 🟢 anwesend » (le Zeitbefund redevient présent).
- Clé AUS : la cloche reste jusqu'à sa lecture par chaque Einsatzleiter.
- Un cas tranché AVANT l'allumage garde sa cloche (pas de passage de ménage dans ce lot).
- Un Push déjà envoyé ne se rappelle pas.

---

## Commun aux 4
- Ordre : allumer la clé au staging, jouer le chemin, l'éteindre, rejouer le témoin AUS sur un cas neuf.
- La cache de la carte read_from : recharger l'onglet après chaque bascule.
- Aucune des 4 clés ne change un montant, un Zeitbefund écrit, ou un droit.
- Seule la n°1 peut laisser un résidu sans nettoyage par l'app : le fichier orphelin de l'étape 4.
