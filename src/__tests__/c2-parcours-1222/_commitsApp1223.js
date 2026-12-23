// Réunion c4/app-gesamt-1223 (23.12.2026). Huit fenêtres ont écrit dans App.jsx le même jour, chacune sur sa branche : une révision du milieu porte une
// partie seulement des listes fermées, et l'aide ne peut pas la ramener à la base. Ces commits et ces fusions sont donc NOMMÉS un par un. Pour chacun,
// la garde vérifie que MaHeute.jsx est intact ; l'état FINAL d'App.jsx, lui, est prouvé à l'octet contre la production h90 et h88 par les listes fermées
// (titel-normal-ma-1222, reiter-ohne-emoji-1222, komplemente-1222). Un commit absent d'ici reste rouge.
export const COMMITS_APP_1223 = Object.freeze([
  "0088a27aaafbd26d71124a43422986cae9ec566b",   // A4 : Material, les positions en fiches (ressourcen:platz_1223, AUS)
  "f70e26ae636a3bd65f23316cbdf8cbc680bcfe78",   // A4 : Material, les Baustellen de la semaine en lignes (ressourcen:platz_1223, AUS), permis par COORD4
  "305a18bc77a4e0945c2baa2e325104108949d6d9",   // Lage : la situation en une phrase (S5) ; dans App.jsx, un seul mot de plus : `plan` donné à la Lage si le profil a le Wochenplan
  "d750272663e95a538ad19c50db409d8ad4d9b793",   // Papier: Plan als PDF nennt auf jeder Seite die Baustelle und zerschneidet keinen Tag; eine Tabelle sagt auf de
  "79637f60b28294749cb62bbfa21ff6f6d10c3b92",   // fix(deux postes): la relecture après un refus est entière, la porte connaissait déjà la dernière version
  "fb5c3124a89980a0e4d177b58413200bc1893ac7",   // feat(deux postes): déjà changé par quelqu'un d'autre, l'écran se relit seul (clé fix:ueberholt_neu_lesen_1223,
  "23e630b22f5a9d239aab4b3f86d3422473d791d3",   // fix(hors ligne): « Keine Verbindung zum Server » part au retour du réseau, avec les semaines relues
  "2b3475f661e215d58f94b3ba64d4dff18c89b411",   // Monat, Eingegangen, Kosten-Zuordnung : chaque nombre avec son total, ce qui manque avec sa liste (clé controll
  "1dda2986cdddeb1219464471412e736a91644c3c",   // MA-3 : qui décide, depuis quand le Beleg manque, pourquoi pas de montant, quoi faire sur une liste vide
  "99ecc0dce496c4b122bb401ba0b747d0aca443ae",   // A2 Lot 20: Leistungsnachweise, die Baustelle steht unter den Augen; eine Datei, die nicht aufgeht, gilt nicht 
  "bab2773641396cf9375b588771a64135d01bdd3c",   // Lohn-Grundlage : l'écran dit avant l'export qui n'est pas freigegeben, la CSV le porte
  "437c82053b049a76851235b6bf11ace089950a6e",   // Lohnabrechnung bleibt Buchstabe für Buchstabe wie gestern: Druckfarbe nur im Einsatzplan
  "ae4fe4fc16572131b47c25b471632331b36bae0d",   // A5 lot 13 : une cloche dit la Schicht, la suite et le geste ; le plus pressé d'abord (INFO-STANDARD, clé glock
  "6f2d6daaf438bff61ffa5487850b4fcee2d5ab00",   // MA-3 · Après « Erneut laden », le plan s'ouvre sur la semaine du jour ; gardes de source respectées
  "01c36446730e7a7b1eda44bd6b3be4d91b9c0a91",   // A5 lot 12 : une cloche se ferme quand son affaire est réglée, chez tout le monde (sept sortes, clé glocke:erle
  "2a6e49d6d59367a469b42940a9f8ea6b1e3a9563",   // Papier: Einsatzplan und Lohnabrechnung behalten ihr dunkles Kopfband, das Fahrzeugprotokoll seine Namen und la
  "711de9ae90ab41d8486a4957b3aa0172c69f5841",   // MA-3 · Bureau : un plan non chargé n'est plus « Noch keine Woche angelegt »
  "7da4dc0f4c409cbd1b0893e5486579249a2cd21a",   // Finanzen: die CSV Kosten/Erlöse schreibt deutsche Zahlen
  "26edf5c1cdec538a9c1e6e6d5c56fa98a67416f6",   // A2-TERRAIN lot 12 : un onglet du LN-Management s'ouvre sans Leistungsnachweis précis, depuis l'app et depuis l
  "654f9addb7daf040da7eadfcb5e739ff0789ce52",   // C4-ABNAHME-3 : la photo hebdomadaire du bilan attend elle aussi les réglages
  "3d8cdf8866024fe09e89d820da9556e97bf8c17b",   // Porte des automates : la garde vient après celles d'hier ; bancs voisins complétés, aucun affaibli
  "83d8378b48477606a1167bb2bca975e4b12e49b7",   // app_config pas lue : aucun automate n'écrit, et il repart seul dès que la carte arrive (C4-ABNAHME-3)
]);
/** Les fusions où App.jsx était en conflit, résolues à la main. */
export const FUSIONEN_APP_1223 = Object.freeze([
  "0f92953fd457ba605c2cb39dbbd99005393f4b57",   // Réunion : A1 lot 5 (c4/app-a1-union-1223) dans la grande version
  "f0edea4983475c2570ac452ec415da6cbc145cc2",   // Réunion : c4/app-gesamt-1223 @ c638ec8f1d7 (grande version du compte 4) dans h98 ; 14 conflits, les deux côtés
  "19f6ddeb0af0579272a4d406fa66627c8514666d",   // Réunion : h98 @ c22b3c0af98 (h97d, vitesse de Z4) dans la grande version
  "3697a800bd048efb27094d410b9ca7f5a725674e",   // Réunion : Z3 lots 24 et 25 ; sans conflit, une déclaration double (SZ) retirée à la main
  "b1f31215172e2493703bf2484c53573028781d4c",   // Réunion : app-ma @ 84a467b1b72 (MA-TELEFON lot 4)
  "5a307a898c13de469f5b1e2598ed6958de76373c",   // Réunion : a1-wochenplan @ fd2d9af97e0 (lot 5)
  "6e865f8669b0f7bca5d144658232d3669f2e20fd",   // Réunion : a6-lot-7 @ 6f08ced6477
  "785ddde9f1cfbc07a8406e0088c22f3e197409b9",   // Réunion : l'app entière (4032b698559) et la tête Zwilling, Smart et Josan (6c4556c28b4, gardes 5 et sperre-wor
  "3def845e4f27a12d8486852fc9727e96de077f49",   // h97a : réunie avec c4/ma-tete-1223b @ 128bb9fb1a7 (app du Mitarbeiter, BON de MA-RECETTE)
  "cf1f05fe74f36840852a80ce8c24d996926d1e30",   // Réunion : a5-mitteilungen @ 9ec620a1ce5
  "a649d35658a51f88ce680bf7f3c42a4055803017",   // Réunion : ma-tete-1223b @ 128bb9fb1a7 (Mitarbeiter)
  "b41e29191f72cd4a516dd3c9277b312d0f4ba04c",   // Réunion : app-a1-wochenplan @ 3c14b340e21
  "0889cb951f4030b9c2ac8ce8849c2155006d90cd",   // Réunion : a5-mitteilungen @ 01c36446730
  "0f92953fd457ba605c2cb39dbbd99005393f4b57",   // Réunion : A1 lot 5 dans la grande version ; relue : deux conflits, le côté a6-lot10 pris entier (l'appel d'A1 y était déjà)
  "f0edea4983475c2570ac452ec415da6cbc145cc2",   // Réunion : c4/app-gesamt-1223 @ c638ec8f1d7 dans h98 ; relue : le même conflit que 19f6ddeb0af, résolu pareil
  "19f6ddeb0af0579272a4d406fa66627c8514666d",   // Réunion : h98 @ c22b3c0af98 ; relue : un conflit, la ligne d'A1 (useVorausNachholen) et celle de Z4 (useSpaeter), une de chaque côté
]);
