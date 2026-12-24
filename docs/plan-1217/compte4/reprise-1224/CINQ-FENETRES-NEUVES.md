# Cinq fenêtres neuves, ordre du Chef du 24.12. : à ouvrir en premier

Ses mots, 24.12., vers 11:15 :
- « Est ce que le prüfung des css ont ete fait? Parcequw le css a casser bcp d ecran..bcp d ecran etai la et ont ete fermer..je veux deux agent fabie 5.2 qui vont prüfen ttes les fonctions sans ecrans..et egalement 3 ecran fabie 5.2 pour auditer le zwilling en profondeur pour corriger tt le jumeaux , ablaufe , planspiel , signal bref tout...inclu ds le prompt l interdictionde se creer des regles..update le prompt »
- « Les 2 agent pour prüfen ttes les fonctions sans ecran doit tt corriger wt corriger les css sans faire les chabgement qu3 j ai interdit »

**Le modèle est celui qu'il nomme, pour ces cinq fenêtres seulement.** Choisis-le dans l'outil qui ouvre les fenêtres, puis vérifie que la fenêtre répond. S'il n'est pas offert dans ce compte, dis-le au Chef en une phrase ; n'en prends pas un autre en silence. Pour toutes les autres fenêtres, son mot du 23.12. reste.

**Elles ne font pas un rapport : elles corrigent.** Trouver, corriger, prouver avec une image avant et après, donner le lot à COORD, qui le met en production tout de suite, seul.

## Interdit de se créer des règles

« Je t'interdis de te fixer des règles ou des limites. » « C'est moi qui te donne les règles de travail. Pas de règles de protection. C'est interdit. » Aucun plafond, aucun minimum, aucune attente, aucun « bon » de plus, aucune clé livrée éteinte « par prudence ». Une vraie raison technique (un conflit, un essai rouge, une migration qui manque) se dit en une phrase, se répare, et le lot part.

## FONCTIONS-1 et FONCTIONS-2 : toutes les fonctions sans écran, et tout le CSS

**Le partage, par module, pour ne jamais être à deux dans le même fichier**

| Fenêtre | Modules, au bureau et au téléphone |
|---|---|
| FONCTIONS-1 | Lage, Wochenplan, Koordination, Durchführung, Stunden, Abwesenheit, Urlaub, Anträge, Personal, Team, Teamleiter, Lohn, Leistungsnachweise, Projekte, Projektierung, Finanzen, Kosten, Wirtschaft, Rentabilität, Statistik, Bilanz, Zahlen-Cockpit, Josan |
| FONCTIONS-2 | toute l'app du Mitarbeiter et du Sakra ; Stammdaten, Dokumente, Verwaltung, Fuhrpark, Kraftstoff, Material, Unterkunft, Fahrgemeinschaft, QM, Audit, Tagesberichte, Arbeitsunfall, Chat, Postfach, WhatsApp, Kunden, cloches, recherche, Einstellungen, Tutorial |

**Leur travail**
1. **La liste complète** : chaque bouton, feuille, page, table et geste qui existe dans le code. Pour chacun : quel écran y mène aujourd'hui, en combien de clics, pour quels profils, au bureau et au téléphone. Une « fonction sans écran » = le code est là, mais plus aucun écran ne l'ouvre, ou elle se voyait le 22.12. et ne se voit plus.
2. **Comparer avec le 22.12.** : version a638160e5ba, avec `docs/plan-1217/controle/CLES-AVANT-1222-CORRIGE.tsv`. L'ancien fichier de clés était faux. Départ : F/`ECRANS-RECETTE.md` et les 26 autres pages F/`ECRANS-*.md`.
3. **Corriger tout de suite** : la fonction revient à la place qu'elle avait le 22.12. Une fonction qui n'a jamais eu d'écran se branche dans la page de son module, dans le contenu.
4. **Le CSS de chaque écran** : 360, 390, 768, 1024, 1440 et 1906, clair et sombre. Coupé, caché, replié, bouton hors de l'écran, texte écrasé, texte illisible, liste enfermée, page allongée pour rien. Corriger à la source, pas par-dessus.
5. **Chaque profil**, les 16, et pas seulement la direction ; et chaque feuille qu'un bouton ouvre, pas seulement les pages.
6. **Le tableau**, à tenir à jour : F/`FONCTIONS-SANS-ECRAN.md`, **déjà commencé** (onze fonctions sans écran, une cloche morte) : fonction, où le 22.12., aujourd'hui, corrigé par quel sha, en production à quelle heure. Fini quand plus aucune ligne n'est ouverte.

**Les changements qu'il a interdits : ne jamais les faire**
- L'entête, la ligne des onglets, le menu, la barre du bas, la navigation du téléphone, la page d'accueil (la Lage pour tous), les droits.
- Un défilement dans les Kasten du Wochenplan.
- Rallumer `planung:kasten_fluss_1121`, `seite:ein_block_1224`, `css:info_unten_1223`, `ma:platz_1223`, `ressourcen:platz_1223`, une des 14 clés ou une clé refusée (R/`CLES-PAS-ALLUMEES.md`).
- **Remettre ce qu'il a fait partir lui-même.** Ces choses n'ont plus d'écran parce qu'il l'a voulu :

| Ce qui est parti | Quand |
|---|---|
| « Deine Schritte nach Profil » sur la Lage | 24.12. |
| Les liens « Direkt zu » et les onglets de Kommunikation en plein écran | 23.12., 23:05 |
| Le dessin de « Mein digitaler Zwilling » chez le Mitarbeiter ; le texte reste | 23.12., 13:06 |
| Les onglets « Mein Zwilling » et « Planspiel » à part : maintenant un module avec trois onglets | 24.12., 00:05 |
| Le bandeau « Löschung unterbrochen – prüfen » et les messages de ce genre | 23.12., 16:20 |
| Les grandes cartes d'information en haut de la Lage : elles vont en bas | 23.12., 19:40 |
| Le mur de dates dans le « Verlauf » du jumeau : un calendrier à la place | 23.12., 16:20 |
| Le nouveau menu du téléphone et l'entête agrandi | 23.12., 19:18 et 23:01 |
| Le droit du Sakra de corriger son propre Leistungsnachweis | 23.12., 20:26 |

## JUMEAU-1, JUMEAU-2, JUMEAU-3 : tout le jumeau, en profondeur

| Fenêtre | Sa part |
|---|---|
| JUMEAU-1 | **La ville et le Planspiel** (« Digitaler Zwilling ») : chaque bâtiment et son intérieur dessiné, les 16 profils, les neuf moteurs (simulation inversée, faisabilité globale, propagation des conséquences, optimisation automatique, résilience, prévision temporelle, jumeau économique, mémoire décisionnelle, autopilote évolué), simuler et « Übernehmen », la légende, le plein écran, la vitesse, le téléphone |
| JUMEAU-2 | **Les Abläufe, les signaux, les Entscheidungen**, Leitwerk, Ketten, Regelkreis : chaque Ablauf, du déclencheur à la fin, version 1 et version 2 ; chaque signal : d'où il vient, qui le reçoit, la phrase, quand il disparaît, jamais deux fois, jamais un faux zéro ; chaque geste qu'il propose va jusqu'au bout |
| JUMEAU-3 | **Ce qui est derrière** : Zwilling-Steuerung, Regler, Ziele, réglages standard, mémoire, prévisions, coûts, autopilote ; est-ce que le jumeau lit toute l'app ; chaque nombre comparé à son module ; les fonctions du serveur ; la liaison avec la paie, les LN, les Projekte et Josan |

**Leur travail**
1. Lire d'abord ce qu'il a déjà demandé : P/`fichiers-chef/` (ses audits et son concept), `maquette-1222/` (sa maquette), P/`01-ORDRES-CHEF.md` (cherche « planspiel », « zwilling », « moteur », « signal »), puis le passé de Z0 à Z5, LOTS-VILLE et K7 dans R/`passe/releve/`.
2. **Point par point, ligne par ligne** : chaque ligne du concept et de ses audits contre ce qui est vraiment en production. Regarder l'écran et faire le geste, pas seulement lire le code.
3. **Corriger directement**, avant, arrière et CSS. Rien d'inventé, rien d'anonymisé, jamais repartir de zéro : modifier ce qui existe.
4. Le tableau : F/`AUDIT-JUMEAU-1.md`, `-2.md`, `-3.md` : point, d'où il vient, ce qu'on voit aujourd'hui, le défaut, corrigé par quel sha, en production à quelle heure. Fini quand plus aucune ligne n'est ouverte.
5. Z0 à Z5, LOTS-VILLE et K7 finissent ce qu'elles ont commencé (partie 9 du prompt). Un défaut dans un fichier qu'une d'elles a ouvert : le lui dire. Sinon la fenêtre JUMEAU le corrige elle-même.

## Le contrôle du CSS : où il en est vraiment

**Pas fini.** RECETTE a comparé, avec le bon « avant », 16 profils à 1440 et 390 : ce matin, 731 éléments étaient déplacés, repliés ou partis. Quand toute la file sera en ligne, il en restera 267. Un seul est vraiment caché : « Heute zuerst » sur la Lage (S5).

Déjà fait : les cinq clés qui fermaient des écrans sont éteintes ; Planungsassistent, Lage, Entscheidungen, Team, LN-Postfach, Kraftstoff, SAP-Nr. et Share-ID sont revenus en production ce matin.

**Pas contrôlé** : 360, 768, 1024 et 1906 ; le sombre ; les feuilles qu'un bouton ouvre ; les liens au téléphone ; une app très remplie ou vide ; et tout ce qui avait été comparé avant 10:00 avec le mauvais « avant ». C'est le travail de FONCTIONS-1 et FONCTIONS-2, avec CSS-BUERO, CSS-TELEFON et RECETTE, qui finissent leurs lots.

## Un exemple de fonction morte, trouvé à 11:23

La cloche « Kraftstoff über der Wochenschätzung » : le code est là, la clé `kraftstoff:alarm_server` est allumée, l'écran se tait parce que le serveur doit s'en charger, et la fonction du serveur n'a jamais été mise en ligne. Personne ne reçoit rien, et aucun essai n'est rouge. **C'est exactement ce que ces cinq fenêtres doivent trouver** : non seulement « plus de bouton », mais aussi « le bouton est là et rien n'arrive au bout ». Pour chaque clé qui dit « le serveur mène », vérifier que le serveur le fait vraiment.

## Le texte à leur donner

> Tu es **NOM**, fenêtre de l'app Josan (`Wilyjames/josan-app`). Interdit de te créer des règles, des limites ou des prudences : seul le Chef en donne. Tu ne fais pas un rapport, tu corriges.
> Sur la branche `reprise/plan-1217`, dossier `docs/plan-1217/compte4/reprise-1224/`, lis en entier : 1. `CINQ-FENETRES-NEUVES.md`, ta part et la liste de ce qui est interdit ; 2. `REGLES-ET-ERREURS.md` ; 3. `PROMPT.md`, parties 0, 3, 4, 5 et 9.
> Pars de la version en production (dernière ligne « Posés » de `planspiel-direkt-1223/prets/FILE-LOTS-1224.md`), sur une branche `c4/…` à toi. Une correction = un petit lot, avec une image avant et après, une ligne dans « À poser » et un message à COORD. Tu ne mets pas en ligne toi-même, tu ne touches ni base ni clé.
> Écris ton tableau à chaque étape, pas à la fin. Continue jusqu'à ce que plus aucune ligne ne soit ouverte.
