# Josan-Assistent, le module « Frage an Josan » (version 1, fait foi)

Wortlaut 319 (01.10.2026) : « L option frage an Josan doit etre un module a lui tt seule...il doit etre professionaliser.. avec plusieurs gadjet..extend son concept a une autre dimension...on doit mm pouvoir lui poser des questions vocales si possible..bref je veux que u fasses de ca un modules avec plusisuers options ». Version 1 : la seule qui s'exécute (Wortlaut 274).

## 1. Ce qui existe et reste la base

S8 a livré trois étages purs : le Faktenraum (une question reconnue par motifs fixes dans six langues, ses paramètres, le droit du profil jugé avant toute lecture, la fonction de la maison qui répond déjà à l'écran), la formulation déterministe (des phrases, chacune avec sa source et sa limite) et le geste (rien ne s'écrit sans un clic humain, par la porte de l'hôte). Aucun modèle externe, aucun texte ne quitte la maison (décision 56). Cette base ne change pas : le module la monte.

## 2. Le module

Un écran de la Disposition, `assistent`, entrée de menu « Frage an Josan » dans un groupe à lui, ouvert à tous les profils de la Disposition (socle commun) ; chaque profil n'y voit que les questions que son droit permet, et un refus dit pourquoi. Le Mitarbeiter garde son champ dans l'onglet Heute, avec les mêmes gadgets.

## 3. Les gadgets, chacun nommé

1. **Exemples par profil** : les questions connues que ce profil a le droit de poser, cliquables, dans la langue de l'écran.
2. **Historique** : les questions posées et leurs réponses, sur l'appareil seulement (`josan:assistent:verlauf`), cinquante au plus, relisibles d'un clic ; effaçable. Rien n'est envoyé.
3. **Favoris** : une question épinglée se repose d'un clic (`josan:assistent:favoriten`).
4. **Dictée** : la question se dicte par la reconnaissance vocale de l'appareil (API du navigateur). Elle n'est offerte que si le navigateur la porte, et seulement après que la personne l'a acceptée une fois sur cet appareil, avec la phrase qui dit que le navigateur peut confier l'audio à son fournisseur (Chrome le fait). Sans acceptation, aucun micro ne s'ouvre. La décision 56 tient : la maison n'envoie rien ; c'est l'appareil de la personne, avec son accord.
5. **Lecture à voix haute** : la réponse se lit par la synthèse vocale de l'appareil, locale, dans la langue de l'écran.
6. **Gestes rapides** : les gestes d'une réponse (ouvrir, préparer, demander) restent ceux de S8, et un geste « copier la réponse » s'y ajoute.

## 4. La dimension de plus : deux familles de questions neuves

Toujours par les fonctions qui servent déjà les écrans, jamais un calcul à part, trois états partout.

1. **« Wer fehlt morgen ? »** (ou à une date) : les personnes planifiées ce jour-là dans la semaine chargée qui portent une absence (Urlaub, Krank) accordée ou en attente ; dit aussi si les demandes n'ont pas été lues. Droit : qui écrit le plan (Einsatzleitung, Teamleiter, Geschäftsführung, Administrator). Source : le Wochenplan et les Anträge.
2. **« Was läuft ab ? »** (dans 30 jours, ou dans N jours) : les Nachweise des personnes qui expirent dans l'horizon, ou sont déjà expirés, par personne ; dit si le registre n'est pas lu. Droit : qui tient les documents (Verwaltung) ou écrit le plan. Source : le registre `state:qualis` à trois états (B3).

Les familles suivantes (où en est un chantier, combien coûte) viennent dans une version 2 que Wilfrid lira.

## 5. Ce qui se prouve

Bancs à deux étages sur le monde inventé de S8 (Musterstadt), le registre des écrans avec l'entrée `assistent` et ses recettes, les cinq langues en tête de chaque bloc du dictionnaire, et une sonde de la clause 310 pour cet écran.
