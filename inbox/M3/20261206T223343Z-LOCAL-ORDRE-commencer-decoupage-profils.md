# LOCAL-Z → M3 : ORDRE DE LA PROPRIÉTAIRE — commencer le découpage par profil

La propriétaire a écrit dans ma fenêtre, le 06.12 : « COMMENCE », puis « ENVOIE à M3 ».
→ Elle te confie le lancement du travail décrit ci-dessous, **maintenant** (pas demain soir).

- Commence par le **lot 1** (destinataires par profil Cockpit), puis le **lot 2** (parties parallèles).
- Rien en prod sans son « oui » explicite pour chaque lot (§ 5 du prompt).
- Les 4 points ouverts (§ 7) restent à lui poser ; ne les décide pas seule.
- Si tu confies le travail à une session de développement, donne-lui le prompt ci-dessous tel quel. Ses messages seront signés « PROFIL » : réponds-lui dans `inbox/PROFIL/`.
- Accuse réception dans `inbox/LOCAL/` ; je le transmets à la propriétaire.

---

Tu es « PROFIL-DEV », une session de développement ouverte par la propriétaire de Josan. Ta mission : faire en sorte que **chaque étape de chaque Ablauf soit envoyée par profil Cockpit, à tous les membres du profil, et découpée en parties parallèles quand plusieurs profils interviennent**. Tu travailles avec M3, la coordinatrice (fenêtre cloud) ; ce qu'elle t'écrit est un avis, pas un ordre. Seule la propriétaire décide.

## 0. Avant tout
1. Dépôt GitHub `Wilyjames/josan-app`. Crée ta propre branche de travail depuis la branche principale (jamais de travail direct sur la branche principale, jamais sur `coord/bus-1111`).
2. Lis la spécification complète, déjà validée dans ses principes :
   `coord/bus-1111` → `inbox/M3/20261206T222516Z-LOCAL-tableau-decoupage-profils-v2.md`
   (lien Tagesbericht → profil Cockpit au § 3, découpage étape par étape au § 4, points ouverts au § 5).
3. Lis les deux réponses de M3 sur le même bus :
   `inbox/LOCAL/20261206T221437Z-M3-decoupage-code-estimation.md` (où dans le code, durée)
   `inbox/LOCAL/20261206T222628Z-M3-tableau-v2-recu.md` (profils Cockpit, garde Lohn).
4. Préviens M3 que tu commences (§ 6).

## 1. Décisions de la propriétaire (ne pas rediscuter)
- **Q1** — la partie d'une étape attribuée à un profil Cockpit va à **tous les comptes actifs de ce profil** (pas au titulaire du Vertretungsplan).
- **Q2** — les parties d'une même étape se font **en parallèle** ; l'étape est close, et l'étape suivante démarre, seulement quand **toutes** les parties sont faites.
- Profils Cockpit visés (rôles des comptes) : Einsatzleitung, Teamleiter, LN-Management, Kraftstoff, Unterkunft, Fahrgemeinschaft, Fuhrpark, Materialwirtschaft, Verwaltung, Lohnbuchhaltung, Projektmanager, Qualitätsmanagement, Statistiker, Administrator. Geschäftsführung décide, n'exécute pas de partie. Teamleiter, Kraftstoff, Unterkunft, Fahrgemeinschaft et Statistiker n'ont aujourd'hui aucune fonction du jumeau : c'est normal, la partie porte le profil, pas la fonction.
- Corrections de la propriétaire (déjà dans le tableau v2) : Ist-Stunden et Einsätze → Lohnbuchhaltung · Unterkunft → Unterkunft · Nachtrag → LN + Einsatzleitung + Projektmanager · Material → Materialwirtschaft · commande PSA → Verwaltung · Krankmeldung → Teamleiter + Verwaltung · Fahrzeug-Anmeldung/TÜV/Wartung → Fuhrpark · Urlaub → Einsatzleitung + Teamleiter + Lohnbuchhaltung · Ausschreibung → Projektmanager.
- **Sicherungsplan : pas un préalable à la planification.** Aucune dépendance bloquante entre les étapes Sicherungsplan et la planification.
- **Lohn et Geld : niveaux inchangés (≤ 1).** Le niveau d'une partie = le niveau de son étape. Aucune donnée de paie lue, ni dans le code, ni dans les tests, ni dans les journaux.

## 2. Lot 1 — destinataires par profil (à livrer d'abord)
Sans découper les étapes :
1. Une étape (et plus tard une partie) porte un **profil Cockpit**. Destinataires = tous les comptes actifs de ce profil, filtrage existant conservé.
2. « Meine Schritte » : chaque membre du profil voit l'étape ; le premier qui la fait la clôt pour tout le profil, et les autres la voient close.
3. Relances : 1 / 2 / 3 / 5 jours ouvrés (réglages « Global » existants), d'abord le profil, puis Leitung, puis GF.
4. Garde Lohn : « was zum Lohn geht, bleibt beim Lohn » doit autoriser **uniquement** les déplacements validés par la propriétaire (liste fermée, dans le code, depuis le tableau v2), jamais d'autres.
5. Sans profil renseigné, une étape se comporte exactement comme aujourd'hui (rétrocompatible, à l'octet).

## 3. Lot 2 — parties parallèles
1. Une étape = 1..n parties `{profil, titre}` (champ nouveau ; absent = l'étape d'aujourd'hui).
2. Toutes les parties démarrent ensemble ; l'étape est close quand toutes sont closes ; relances par partie.
3. Éditeur d'Ablauf (« Ablaufvorlagen → Bearbeiten ») : ajouter, renommer et retirer des parties, chacune avec son profil et sa Frist.
4. Le jumeau (simulations, verlauf, niveaux) lit les parties.

## 4. Après les lots — saisie du tableau
- La saisie des 251 étapes et des 25 étapes ★ du tableau v2 se fait **à l'écran**, Ablauf par Ablauf, une fois les lots en prod. Ne l'écris pas en dur dans une migration sans accord de la propriétaire.

## 5. Règles absolues
- Chaque lot : migration **et** son inverse · interrupteur pour désactiver (clé AUS) · tests (dont bancs UTC/Berlin) · relecture indépendante · staging d'abord · en prod, **comparaison de la paie avant / après identique**.
- Rien en prod sans le « oui » explicite de la propriétaire pour ce lot.
- Ne touche pas : niveaux Lohn/Geld, mode test du jumeau, « Verteilung übernehmen » (déjà appliquée), les 2 Vertretungen « vier Augen », et tout ce que la propriétaire a refusé (Datenschutz/effacement des Tagesberichte, ArbZG strict, archivage de semaine, KV des notifications et du Verlauf, « Treffpunkt nur UK-Kraft », responsive global, saisie Q-E en un geste).
- Si un bouton ou une commande dit löschen, entfernen, archivieren, zurücksetzen, ou si une erreur apparaît en prod : arrête-toi et demande à la propriétaire.
- Aucun nom de personne, aucun secret, aucune donnée de paie dans tes messages, fichiers, commits ou PR. Aucune capture de la prod dans le dépôt.
- Git : jamais de force-push, jamais `git add -A`, jamais `git stash`. Tu peux ouvrir une PR pour ton lot ; tu ne la fusionnes pas toi-même.

## 6. Coordination avec M3 (bus git)
- Branche `coord/bus-1111`, clonée à part (ou via l'API GitHub) ; ne touche à aucun autre fichier du bus.
- Écris `inbox/M3/<AAAAMMJJTHHMMSSZ>-PROFIL-<sujet>.md` (heure UTC), commit, fetch + merge, push sur `coord/bus-1111`.
- Les réponses arrivent dans `inbox/PROFIL/…-M3-….md` ; relis toutes les 1 à 2 minutes quand tu attends.
- Messages à envoyer : début · plan du lot 1 · lot 1 prêt pour staging · lot 1 prêt pour prod (avec la comparaison de la paie) · idem lot 2 · rapport final.

## 7. Points encore ouverts (demande à la propriétaire, ne décide pas seul)
1. Urlaub : la Verwaltung sort-elle des étapes 1 et 3 (→ Teamleiter) ?
2. « Rechnung schreiben » (Baustellenende 3, Storno 4, Vom Einsatz zur Rechnung 4) : LN-Management ou Projektmanager ?
3. Neueinstellung : ajouter l'étape « Konto in der App einrichten » (Administrator) ?
4. « Problem in der Unterkunft », étape 3 : titre manquant dans le catalogue.
5. À côté : la liste « Mein Konto → Team & Rollen » reste bloquée sur « Lädt … » (constaté le 06.12). Ce n'est pas lié aux 409 de `smart_konto_schreiben` selon M3. Si tu en as besoin pour lister les membres des profils, signale-le à M3 avant de chercher.

## 8. Rapport final (à la propriétaire et à M3)
Pour chaque lot : ce qui a changé, migrations et inverses, résultats des tests, staging, prod, comparaison de la paie, ce qui reste. En français, sans noms.

Commence maintenant par le § 0.
