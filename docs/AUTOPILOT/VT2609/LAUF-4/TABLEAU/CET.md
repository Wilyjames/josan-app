MODÈLE EXIGÉ : claude-opus-5

# CET — ligne d'état

**REPRISE DU 14.10.2026 (Opus 5, clause 548).** La fenêtre d'origine — « Active CET environment », branche
`claude/active-cet-environment-72cko6`, sur un autre compte — n'a plus rien poussé depuis le 13.10 à 13 h 12
(dernier rendu : le plan de comblement des 383 portes). Elle est remplacée sur l'ordre de Wilfrid par la présente
fenêtre, branche **`lauf4-cet-reprise`**, partie de `v2-socle` `93e776a0f` (train 60). Vérifié au premier fetch :
`claude/active-cet-environment-72cko6` (`3a19c8169`) et `lauf4-cet-gabarits-s2` (`045684c0b`) sont toutes deux
ANCÊTRES du socle — zéro commit en avance, rien n'attend d'être fondu. Les six fenêtres Sonnet S1 et S3 à S7 ne
sont ni relancées, ni archivées, ni jointes : leur sort est à la main de Wilfrid.

Fenêtre d'origine (historique ci-dessous) : « Active CET environment » (session cloud), branche `claude/active-cet-environment-72cko6`.
Seul écrivain du catalogue `scripts/v10/lauf4/ecran/rezepte/` (décision de la coordination du 13.10).
Le registre de chaque porte relevée est dans `scripts/v10/lauf4/ecran/rezepte/PORTES-SANS-GABARIT.md`.

| Date (Berlin) | État | Quoi |
|---|---|---|
| 13.10.2026 01:08 | EN MAIN | Gabarits de porte, lots W07 et suivants (W19, W21 à W26 relancés après la limite de session de 00:50). Paquet 4 poussé : 16 gabarits au catalogue, 2732 gestes jouables sur la fenêtre (2688 avant le paquet 1), 0 régression. 304 portes relevées sur 516. |
| 13.10.2026 01:08 | BLOQUÉ (retenus, pas de moi) | 8 gabarits d'actions destructrices ou à défaut d'app, prêts et retenus : backup.dashboardsZuruecksetzen, backup.adminProtokolleLoeschen, backup.backupWiederherstellen, baustelleCascade.verwaisteBaustellendatenBereinigen, materialRepository.bewegungenLeeren, notationRepository.regelnZuruecksetzen, bueroRepository.eintragen et bueroRepository.monatPruefen (ces deux derniers vident la corbeille du Büro : src/modules/lohn/buero.js:232-233). 6 gabarits retenus pour le correctif K9 (braucht appliqué aux refus #deckung) : panneMelden, fahrzeugAnfrageStellen, einstellungenSpeichern, ereignisSpeichern, kfzKostenSpeichern, sonstigeAntraegeRepository.antragStellen. |
| 13.10.2026 01:13 | BLOQUÉ | Clause 548 (Sonnet 5 et Opus 5, jamais 5.5) : l'outil de sous-agents de cette session n'offre que des alias, mesurés à claude-sonnet-5-5 et claude-opus-5-5. Les 7 sous-agents relancés (W21 à W26, famille rz-lohn-vorschuss-abziehen) sont arrêtés. Cette session elle-même tourne en claude-opus-5-5 (modèle du lancement). Proposé à la coordination : (a) sessions cloud lancées avec le modèle explicite claude-sonnet-5, ou (b) cette session passée en Opus 5 par Wilfrid, sans sous-agent. Rien de neuf n'est lancé en attendant. Retenus prêts (Büro) : correction d'abord, décision de la coordination. |
| 13.10.2026 01:18 | EN MAIN | Voie (a) de la coordination : six sessions cloud au modèle explicite claude-sonnet-5 produisent les gabarits des lots W21 à W38 et de la famille rz-lohn-vorschuss-abziehen, chacune sur sa branche (lauf4-cet-gabarits-s1 à s6), sous GABARITS-EN-REVUE/<session>/. Brief et outils : GABARITS-EN-REVUE/BRIEF.md et _outils/ (5c0f629df). CET relit, mesure au juge et aux bancs, et pose seul dans le catalogue. |
| 13.10.2026 01:24 | RENDU | Paquet 5 sur la tête épinglée 4c83a3bef (train 3 33caaf404 + recalibrage) : les 6 gabarits retenus pour K9 sont posés, K9 ayant rendu son correctif braucht/refus (a964b4128) et l'interpolation (24b210fd1) : panneMelden, fahrzeugAnfrageStellen, einstellungenSpeichern, ereignisSpeichern, kfzKostenSpeichern, sonstigeAntraegeRepository.antragStellen. Fenêtre : 2857 -> 2878 jouables, 0 régression ; 27.11 : 116 -> 121. Les gabarits DESTRUCTIFS restent retenus : ils n'attendaient pas K9 mais le re-tag de K4 en séance finale du 07.01 (décision de la coordination). eintragen et monatPruefen restent retenus pour le correctif Büro (M7). |
| 13.10.2026 01:26 | EN MAIN | S1 à S6 rebasés sur f7ec660eb (interpolation K9, braucht hors refus, portes déjà au catalogue). S7 lancée (claude-sonnet-5, branche lauf4-cet-gabarits-s7) : reprise de 39 portes du registre que l'interpolation peut débloquer (21 où c'était le seul obstacle, 18 où s'ajoute un objet sans ancre). |
| 13.10.2026 01:39 | RENDU | Paquet 6 sur la tête épinglée cf4e1f9a9 (train 6, correctif Büro de M7) : bueroRepository.eintragen et monatPruefen posés sur le signal de la coordination. Fenêtre : 2878 -> 2888 jouables, 0 régression ; 26.11 : 160 -> 168. Rouge relevé SUR LE SOCLE SEUL, pas de mon paquet : kontrollen.test.js ⑦ (bueroRepository.bearbeiten ohne-g0 cite « Grund ist Pflicht » à src/modules/lohn/buero.js:316, ligne décalée par le correctif Büro) : citation de FAKTEN à recaler chez K4. Restent retenus : les six destructifs (signal attendu de K4 ou de la coordination). |
| 13.10.2026 01:56 | BLOQUÉ (pas de moi) | S2 a travaillé (W24 à W26 rendus, fondus au train 8). S1, S3, S4, S5, S6 et S7 sont BLOQUÉES depuis leur lancement : elles refusent d'exécuter un brief venu d'une autre session sans la confirmation de Wilfrid dans chacune d'elles. Les lots restants sont écrits dans GABARITS-EN-REVUE/LOTS.md, pour que la coordination puisse les placer dans ses fenêtres si Wilfrid ne confirme pas. |
| 13.10.2026 02:04 | RENDU | Paquet 7 sur la tête épinglée cfb3b3788 (train 8) : notificationsRepository.markAlleGelesen (gabarit de S2, relu et accepté). Fenêtre : 3153 -> 3156 jouables, 0 régression ; 26.11 : 201 -> 203. Relecture de S2 : praesenzSetzen, praesenzVerlassen, writeIndex refusés (écriture autre que celle du geste) ; konditionenSetzen doublon de rz-lohn-kondition-setzen ; dateienRepository.baustelleArchivieren DESTRUCTRICE (suppression irréversible d'une Baustelle), retenue avec les six autres. Rouges SUR LE SOCLE SEUL cfb3b3788 (arbre de travail séparé, sans mes fichiers) : kontrollen ① et liens ③ ⑦. |
| 13.10.2026 02:06 | RENDU | Paquet 8 sur la tête épinglée b0dacaaae (train 9, paquets 5 et 6 fondus) : planungRepository.praesenzSetzen et planKonfliktWahlSetzen (S2, repris avec l'interpolation de K9). Fenêtre : 3156 -> 3169 jouables, 0 régression ; 26.11 : 203 -> 212. Bancs ecran-* verts (39/39). En attente de S2 : erwartungBestaetigen à resserrer par la Baustelle rendue (LnPostfach.jsx, ligne ln-postfach.erwartung). |
| 13.10.2026 02:10 | RENDU | Paquet 9 sur b0dacaaae : planungRepository.praesenzVerlassen (la porte ne prend que la semaine, App.jsx:7004 : relecture corrigée sur la remarque juste de S2) et lnPostfachRepository.erwartungBestaetigen (resserré par la Baustelle rendue, interpolation K9). Fenêtre : 3169 -> 3178 jouables, 0 régression ; 28.11 : 167 -> 171. S2 a rendu son paquet en entier ; S1, S3 à S7 attendent toujours la confirmation de Wilfrid. |
| 13.10.2026 02:15 | EN MAIN | Paquets 7 à 9 fondus au train 10 (v2-socle 5f81b9dcb). Décision de la coordination : S2 prend W21 à W23 (S1 n'avait que la confirmation d'authenticité de Wilfrid en attente) ; S2 lancée sur ces lots, base 846744696. S1 sans lot, à archiver par CET dès que Wilfrid la confirme ou l'écarte ; S3 à S7 toujours en attente de Wilfrid. |
| 13.10.2026 02:17 | COMPTEUR | Les 288 gestes « jouables à blanc seulement, recette à écrire » (nurTrocken, mesure de M7 au train 8) sont la matière de ce pipeline, décomptés à chaque paquet. Sur 5f81b9dcb + catalogue de CET (36 fichiers) : 274 restent (288 sans catalogue) ; fenêtre 3178 jouables sur 7279. |
| 13.10.2026 02:42 | RENDU | Paquet 10 sur la tête épinglée 5f81b9dcb (train 10) : 4 gabarits de S2 (W21 à W23), relus et acceptés : zeitbefundRepository.melden, zeitbefundRepository.abwesenheitEintragen, chatRepository.abteilungPosteingang, notificationsRepository.letzteLesemarkierungZuruecknehmen. Fenêtre : 3178 -> 3187 jouables, 0 régression ; 26.11 : 214 -> 217 ; 01.12 : 99 -> 101 ; 05.12 : 174 -> 177. Renvoyés à S2, chacun écrirait autre chose que son geste : zeitbefundRepository.abrechnungNachtragen (clique la première ligne visible du mois, pas celle de eingabe.tag), fahrgemeinschaftRepository.anlegen (la date de l'écran n'est pas réglée : la variante monat-zu écrirait le jour même), lohnKlaerungRepository.anlegen (le mois de l'écran n'est pas réglé : la variante ohne-m2 ouvrirait le cas sur décembre). Registre : 375 portes relevées. Bancs ecran-rezepte, ecran-pruefen, ecran-schritte et liens verts ; kontrollen ① rouge SUR LE SOCLE SEUL 5f81b9dcb (arbre séparé, sans mes fichiers) : le fichier de jour 2026-11-26.kontrolle.json commité porte des chemins Windows (« src\\modules\\lohn\\components\\LohnBereich.jsx:963 ») là où le générateur rend « src/modules/… » : régénéré sur une machine Windows, à régénérer chez son auteur. |
| 13.10.2026 02:42 | COMPTEUR | Les 288 à couvrir : 268 restent après le paquet 10 (274 avant ; 288 sans catalogue). Fenêtre 3187 jouables sur 7279. |
| 13.10.2026 02:42 | EN MAIN | S2 (claude-sonnet-5) : les 3 gabarits renvoyés, puis W27 à W29, suivants de la file (décision de la coordination : « quand S2 se libère, elle prend le paquet suivant de la file »). S1, S3 à S7 : toujours en attente de Wilfrid. |
| 13.10.2026 02:42 | NOTE | Les heures des lignes ci-dessus sont recalées sur l'heure de leur commit : elles avançaient de 2 à 38 minutes sur l'horloge. |
| 13.10.2026 02:49 | EN MAIN | Relève : v2-socle 877cbd7c1 (train 13) fusionné sans conflit (5cc6f9e1c), le catalogue n'y est pas touché. Sur cette tête, catalogue de 40 fichiers : fenêtre 3369 jouables sur 7279 (le juge du train 13 compte plus large ; fautifs inchangés, 2523) ; les 288 : 268 restent. Bancs ecran-rezepte, ecran-pruefen, ecran-schritte, ecran-befehle (nouveau) et liens verts ; kontrollen ① toujours rouge SUR LE SOCLE SEUL 877cbd7c1, même cause (chemins Windows dans 2026-11-26.kontrolle.json, LohnBereich.jsx:963 et FgVorschlaege.jsx:216 parmi d'autres). S1, S3 à S7 : toujours bloquées, rien de changé depuis 01:27 ; aucune branche lauf4-cet-gabarits-s1, s3 à s7 sur le dépôt. S2 sur les 3 renvoyés. |
| 13.10.2026 02:53 | RENDU | Paquet 11 sur la tête épinglée 877cbd7c1 (train 13) : les 3 gabarits renvoyés, repris par S2 (29f7631e9) et relus : zeitbefundRepository.abrechnungNachtragen (resserré par le Kasten du jour), lohnKlaerungRepository.anlegen (mois choisi d'abord), fahrgemeinschaftRepository.anlegen (date réglée d'abord ; « label:text-is » vérifié au navigateur sur la forme réelle du DatumFeld et de la JosanWahl). Fenêtre : 3369 -> 3382 jouables, 0 régression ; 29.11 : 233 -> 240 ; 03.12 : 273 -> 275 ; 04.12 : 214 -> 217. Une des 13 gagnées est jouable au juge seulement : fahrgemeinschaftRepository.anlegen gf/veraltet (29.11) ne porte pas zielOrt, et le juge ne vérifie que la forme « ${eingabe.x} », pas « $eingabe.x » (schritte.mjs:96-107 contre 196) ; au jeu, le pas lèvera « valeur introuvable », nommé, et ne passera pas pour un refus. Écart du juge à router vers K9. Bancs : comme au paquet 10 (kontrollen ① rouge sur le socle seul). |
| 13.10.2026 02:53 | COMPTEUR | Les 288 à couvrir : 266 restent après le paquet 11 (268 avant). |
| 13.10.2026 02:57 | EN MAIN | Tête épinglée : v2-socle c0029a2b4 (train 15, porte le paquet 10), fusionnée sans conflit (a6a906722). Socle seul (catalogue de 40) : 3369 jouables sur 7280, 268 à couvrir. Avec le paquet 11 (43 fichiers) : 3382 jouables sur 7280, 266 à couvrir. Bancs ecran-rezepte, ecran-pruefen, ecran-schritte, ecran-befehle et liens verts ; kontrollen ① rouge sur le socle seul c0029a2b4 (même cause, chez K4). Écart du juge « $eingabe.x » routé chez K9 par l'adjointe 2. S2 sur W27 à W29. |
| 13.10.2026 08:07 | RENDU | Paquet 12 sur la tête épinglée 2863314ce (train 33 ; ma branche y avance sans fusion, le socle portait déjà f7d7b224c). W27 de S2 (8bf12e501) relu : posés dokumentationRepository.regelnSpeichern, dokumentationRepository.postfachArchiv, lohnRepository.nachweisErzeugt. Fenêtre : 3382 -> 3396 jouables sur 7281, 0 régression ; 30.11 : 177 -> 179 ; 04.12 : 217 -> 218 ; 06.12 : 199 -> 209. Les 288 : 266 (aucun de ces gestes n'y était). Renvoyés à S2 : dokumentationRepository.senden et archivMitBelegen (la période de l'écran, « tag » par défaut, n'est pas réglée sur celle du geste). Écarté : dokumentationRepository.monatArchivieren (seul appelant : la cascade de « Monat schließen », qui ajouterait une clôture de mois). Registre : 387 portes relevées. Bancs ecran-rezepte, ecran-pruefen, ecran-schritte, ecran-befehle, kontrollen et liens TOUS VERTS (kontrollen ① réparé au socle par K7). Le juge vérifie maintenant les deux formes « $eingabe.x » et « ${eingabe.x} » (K9, schritte.mjs zitiertePfade). |
| 13.10.2026 08:10 | RENDU | Paquet 12 bis sur 2863314ce : regelnSpeichern et nachweisErzeugt remplacés par la version de S2 (5200b603f : citation en forme « ${eingabe.x} », monat dans braucht). Sans effet sur la mesure : fenêtre 3396 sur 7281, 0 geste changé ; 266 à couvrir. Bancs 69/69. Les deux gabarits de W21 qui citent « $eingabe.person.name » (abrechnungNachtragen, melden) restent tels quels : le juge du train 33 résout désormais le chemin entier sous les deux formes (pruefeSchritte), et tous leurs gestes portent person.name. |
| 13.10.2026 08:14 | RÈGLE | « Non jouable par dessein » (règle de CET, demandée par la coordination) : un gabarit se juge à ce que son clic ferait, pas à la porte qu'il touche ; si le seul chemin d'écran vers une porte entraîne une écriture que le geste ne demande pas, ou clôt ou détruit un état partagé (un mois, une Baustelle, un homme), la porte est non jouable par dessein — retenue pour la séance finale ou écartée, avec ce motif au registre — et non un trou à combler. Au registre : 14 portes en colonne séparée (8 retenues pour le re-tag de K4 du 07.01, dont monatArchivieren en huitième ; 6 mitarbeiterEntfernt, jamais en fenêtre), sorties du tableau « à combler » et du décompte des obstacles (328 à combler sur 387 relevées, était 342). Les 8 gabarits retenus sont versés au dépôt, hors catalogue : GABARITS-EN-REVUE/RETENUS/ (six n'existaient que dans mon brouillon). BRIEF.md : règles 5 ter (dessein) et 5 quater (l'état de l'écran — date, mois, période, Abteilung — se règle sur le geste). Était 3396 jouables sur 7281 à a08830442, tête 2863314ce : inchangé, aucun gabarit du catalogue touché. |
| 13.10.2026 08:22 | RENDU | Paquet 13. Tête épinglée : v2-socle 12ef06ee8 (passation de coordination), fusionnée en 85a0e164d ; instrument : le juge de cette tête. W28 de S2 (06143ccc) relu. Posé : kettenRepository.vorbereiten (cellule d'absence visée par Baustelle et nom affiché ; tous les gestes tombent en W49, la semaine du plan au jour joué ; ambigu seulement si le même homme manquait deux jours sur la même Baustelle dans la semaine). Fenêtre : était 3396, est 3401 jouables sur 7281, 0 régression ; 02.12 : 84 -> 88 ; 04.12 : 218 -> 219. Les 288 : 266. Renvoyé : rueckRepository.erinnern (la semaine du WeekPicker n'est pas réglée : le passage, joué le 29.11, relance pour la semaine 30.11-06.12). Registre : 399 relevées, 46 écrites, 14 par dessein, 339 à combler. Bancs : 6 sur 6 (70/70). |
| 13.10.2026 08:31 | RENDU | Paquet 14. Tête épinglée : v2-socle d3e1828ec (train 35), fusionnée en 467a59c27 ; instrument : le juge de cette tête. W29 de S2 (ed3c06689) relu, et avec lui les trois lots de la file (W27, W28, W29) sont faits. Posés : anschlaegeRepository.erstellen et unterkunftEntscheidungRepository.kandidatHinzufuegen (tous deux des formulaires dont chaque champ vient du geste ; vérifié que les datalists du formulaire Kandidat ne portent aucun texte visible qui tromperait un sélecteur par libellé). Fenêtre : était 3401, est 3409 jouables sur 7281, 0 régression ; 26.11 : 242 -> 245 ; 01.12 : 101 -> 104 ; 04.12 : 219 -> 221. Les 288 : 266 -> 262. Renvoyé : unterkunftEntscheidungRepository.entscheidungFesthalten (la fiche est visée par nom et Baustelle, mais les dates écrites sont celles de la fiche, pas celles du geste : la variante monat-zu agirait sur une période ouverte et serait acceptée au lieu d'être refusée). Registre : 411 relevées, 48 écrites, 14 par dessein, 349 à combler. Bancs : 7 sur 7 (75/75, avec imports-pass du train 35). |
| 13.10.2026 08:34 | DÉNOMINATEURS | Mes deux comptes ne mesurent pas la même chose et ne se remplacent pas (remarque juste de l'adjointe 2). (1) « 262 à couvrir » compte des GESTES : ceux que le juge dit jouables à blanc seulement, recette à écrire (nurTrocken, pruefen.mjs), sur les 7281 gestes de la fenêtre ; un refus n'y entre jamais. C'est le sous-ensemble des 288 mesurés par M7 au train 8. (2) « 349 à combler sur 411 relevées » compte des PORTES, sur les 516 de la fenêtre (k27/portes-fenetre.json), au registre rezepte/PORTES-SANS-GABARIT.md. Une porte porte plusieurs gestes, donc un gabarit décompte plusieurs gestes à la fois : les deux baissent à des rythmes différents, et aucun n'est le reste de l'autre. Le registre porte désormais cette mise en garde en tête. |
| 13.10.2026 08:34 | EN MAIN | S2 prend W30 et la suite (décision de la coordination sur ma demande), écrit dans GABARITS-EN-REVUE/LOTS.md. Je ne m'attribue pas de lot : la fenêtre qui se donne le lot suivant se donne le droit de le définir. S1, S3 à S7 : toujours en attente de Wilfrid, aucune branche poussée. |
| 13.10.2026 08:34 | DÉNOMINATEURS | Mes deux comptes ne mesurent pas la même chose et ne se remplacent pas (remarque juste de l'adjointe 2). (1) « 262 à couvrir » compte des GESTES : ceux que le juge dit jouables à blanc seulement, recette à écrire (nurTrocken, pruefen.mjs), sur les 7281 gestes de la fenêtre ; un refus n'y entre jamais. C'est le sous-ensemble des 288 mesurés par M7 au train 8. (2) « 349 à combler sur 411 relevées » compte des PORTES, sur les 516 de la fenêtre (k27/portes-fenetre.json), au registre rezepte/PORTES-SANS-GABARIT.md. Une porte porte plusieurs gestes, donc un gabarit décompte plusieurs gestes à la fois : les deux baissent à des rythmes différents, et aucun n'est le reste de l'autre. Le registre porte désormais cette mise en garde en tête. |
| 13.10.2026 08:34 | EN MAIN | S2 prend W30, W31, W32 (décision de la coordination sur ma demande), plus la reprise de entscheidungFesthalten ; écrit dans GABARITS-EN-REVUE/LOTS.md. Je ne m'attribue pas de lot moi-même : la fenêtre qui se donne le lot suivant se donne aussi le droit de le définir. S1, S3 à S7 : toujours en attente de Wilfrid, aucune branche poussée. |
| 13.10.2026 08:41 | RENDU | Paquet 15. Tête épinglée : v2-socle 24c579ff1 (train 36), fusionnée en 0df8d5202 ; instrument : le juge de cette tête. Les trois reprises de S2 (e9ad9df15, cd604c604) relues. Posés : dokumentationRepository.senden (Abteilung, Zeitraum et Datum réglés avant l'aperçu ; vérifié que les options de Zeitraum portent les ids de PERIODEN — « monat » est bien la valeur du geste — et que periodeSpanne tire le mois d'un jour quelconque du mois, logic.js:102-115) et rueckRepository.erinnern (semaine du WeekPicker choisie par texte ; vérifié que la JosanWahl ouvre sa feuille par aria-controls faute d'ancre, JosanWahl.jsx:234, et que treffer accepte un fragment contenu, niveau « enthalten », _hauswahl.mjs:406). Fenêtre : était 3409, est 3418 jouables sur 7281, 0 régression ; 29.11 : 240 -> 244 ; 06.12 : 209 -> 213. GESTES à couvrir : 262, inchangé (ces gestes n'en étaient pas). PORTES : 347 à combler sur 411 relevées, 50 écrites. Retirés par S2 et actés au registre : archivMitBelegen (cause ii, l'art de la période n'est en clef nulle part) et entscheidungFesthalten (cause i, le faux vert ; S2 l'a vérifié de son côté contre kontrollen.mjs:1240 et retiré son gabarit avant que je le relise). Bancs : 7 sur 7 (75/75). |
| 13.10.2026 08:48 | RENDU | W30 de S2 (1f62eb8d) relu : ZÉRO gabarit, et c'est le bon rendu — les 12 portes sont bloquées, pas négligées. J'ai vérifié moi-même les quatre « aucun appelant » (cause v) par recherche exhaustive : unterkunftZahlungRepository.planen, befundRepository.aufgabeTrennen, befundWiedereroeffnen et befundZuruecknehmen n'ont effectivement aucun appelant d'écran hors de leur dépôt. Vérifié aussi l'id composite des six portes de paiement : la maison et le mois n'y sont lisibles que fondus dans « uz:<id du contrat de vt2609-uk-03>:2026-11 », avec un remplacement, et le DSL n'extrait pas de sous-chaîne. DANGER DE FAUX VERT noté par S2 et confirmé sur unterkunftZahlungRepository.erfassen : la ligne montre son mois (UnterkunftVertraege.jsx:252) et un gabarit pourrait croire la viser par bezahltAm, mais la variante monat-zu porte bezahltAm 2026-12-04 pour le mois clos 2026-11 — il frapperait une ligne de décembre et obtiendrait « ok » au lieu du refus. S2 n'a rien écrit : juste. Registre : 423 relevées, 50 écrites, 14 par dessein, 359 à combler. Catalogue inchangé (3418 jouables, 262 gestes à couvrir). |
| 13.10.2026 08:48 | POUR L'APP | Un même obstacle bloque maintenant DEUX portes, et une seule correction d'app les débloque : un sélecteur de mois ou de période qui n'a que des flèches pas-à-pas, sans saut direct, ne peut pas être réglé sur la valeur du geste. lohnRepository.freigeben (LohnBereich, mk) et befundRepository.befundAnlegen (Wirtschaft, PeriodSwitch). Leur voisine lohnRepository.nachweisErzeugt a pu être écrite précisément parce que son onglet a sa PROPRE JosanWahl de mois (NachweisTab.jsx:302) : la même forme sur les deux autres écrans suffirait. Marqué « motif_app » au registre pour que la recette se retrouve. |
| 13.10.2026 09:01 | RENDU | Paquet 16. Tête épinglée : v2-socle 5d009d0d8 (train 38), fusionnée en 5d009d0d8. W31 de S2 (38339e935) relu : les 6 gabarits de la famille auditMappeRepository posés (anlegen, zurueckziehen, wiederherstellen, befundSetzen, umfangSetzen, gleisSetzen). Fenêtre : était 3418, est 3433 jouables sur 7281 ; 15 gestes gagnés, 0 DEVENU FAUTIF. Bancs 7 sur 7 (75/75). PIÈGE D'OUTIL ÉVITÉ PAR S2, et il vaut d'être su : un grep sur « dokumentregisterZeigerRepository. » ne trouve AUCUN appelant d'écran, parce que le module est importé sous l'alias « registerRepository » (datencenter/registerRepository.js:560-562, qui l'étale dans son propre objet). S2 a vu l'écart et refait la recherche sous le vrai nom au lieu de classer six portes en « aucun appelant » à tort ; j'ai vérifié l'alias moi-même. Deux de ces portes ont bien un bouton, bloquées en cause (i). |
| 13.10.2026 09:01 | COMPTEUR, HONNÊTETÉ | Les GESTES à couvrir passent de 262 à 245, MAIS 2 des 17 sortants ne sont pas un progrès : ils ont quitté le compte sans devenir jouables. auditMappeRepository.gleisSetzen et umfangSetzen, variante « ohne-r2 », attendent « ok » avec une liste de postes VIDE et sans période ; le gabarit remplit ces champs, donc il cite des valeurs que ces gestes ne portent pas, et le juge le dit avant le clic. Ils comptaient pour 1 faute (donc dans nurTrocken), ils en comptent 4 (donc hors du compte) : reclassés, pas faits. Le DSL n'a pas de pas conditionnel et deux gabarits sur une même porte s'annulent, donc rien à écrire pour l'instant. VRAI PROGRÈS DU PAQUET : 15 gestes, pas 17. Les deux sont nommés au registre sous « RESTE À COUVRIR malgré le gabarit », et l'outil qui fait ce partage est versé : GABARITS-EN-REVUE/_outils/trockensplit.mjs. À appliquer à chaque paquet désormais. |
| 13.10.2026 09:10 | RENDU | Paquet 17. Tête épinglée : v2-socle f57735fc6 (train 39), fusionnée en 4453eec05. W32 de S2 (2d788dfa) relu, et les trois lots W30-W32 sont faits. Posés : bestaetigungRepository.antwort, wocheBestaetigen et zuruecknehmen. Fenêtre : était 3433, est 3450 jouables sur 7281 ; 17 gestes gagnés, 0 DEVENU FAUTIF, 0 RECLASSÉ (trockensplit : aucun geste ne quitte le compte sans être couvert). GESTES à couvrir : 245, inchangé — ces 17 n'en étaient pas. Bancs 7 sur 7 (75/75). Écarté par S2 sous ma règle 5 ter, et à bon droit : bestaetigungRepository.bloeckeVerschieben, dont le seul chemin d'écran est la duplication d'un Kasten entier (non jouable par dessein, 15e de la colonne). Registre : 447 relevées, 59 écrites, 15 par dessein, 373 à combler. |
| 13.10.2026 09:10 | FRAGILITÉ CONNUE | wocheBestaetigen est posé mais ne règle PAS la semaine, alors que son eingabe porte tag. Il est juste aujourd'hui pour une raison que j'ai vérifiée et non supposée : la coque saute à la semaine du jour (App.jsx:1505) et les six gestes soumis au gabarit portent tous la semaine de leur jour de jeu. Mais rueckRepository.erinnern prouve que l'écart existe ailleurs — son passage est joué le 29.11 pour la semaine du 30.11 — donc un geste futur écrirait en silence sur la mauvaise semaine. Durcissement demandé à S2 (un pas : waehle .wp .jw-knopf sur ${eingabe.tag}). L'outil qui mesure cet écart est versé : _outils/semaine.mjs. |
| 13.10.2026 09:12 | RELEVÉ DE COMPLÉTUDE | J'ai vérifié que rien de la fenêtre ne tombe entre les lots, puisque personne ne l'avait fait : 516 portes à k27/portes-fenetre.json, 448 au registre, et des 68 restantes, 67 sont nommées dans un lot de LOTS.md. UNE SEULE porte de toute la fenêtre n'est dans aucun lot et n'était pas au registre : lnPostfachRepository.erwartungZuruecknehmen (6 fautes). Elle y est maintenant, et son cas est bon à prendre : son chemin d'écran est PROUVÉ par sa sœur déjà au catalogue — le bouton ln-postfach.erw-zuruecknehmen est dans la MÊME ligne que erw-bestaetigen, que mon gabarit vise déjà. Le seul obstacle est que son eingabe ne porte ni datum ni baustelleKey, seulement un sid de remplacement en prose où la date et la Baustelle sont lisibles par un humain mais fondues dans la chaîne. Correctif attendu de K4 (FAKTEN) : que le geste porte datum et baustelleKey comme sa sœur, et le gabarit est écrit à deux pas près. La recette complète est au registre. |
| 13.10.2026 09:18 | RENDU | Paquet 18, sur la même tête f57735fc6 (train 39) : le durcissement de bestaetigungRepository.wocheBestaetigen par S2 (2b238758) est posé. La semaine du WeekPicker est réglée sur ${eingabe.tag} en premier pas, braucht porte tag. Sans effet sur la mesure, et c'est le but : était 3450, est 3450 jouables ; 0 geste changé, 0 reclassé. J'ai vérifié le risque que ce pas introduisait — le refus #deckung du 16.12 ne porte pas de tag — et il reste non fautif avant comme après. La fragilité est fermée : le gabarit était juste pour les six gestes d'aujourd'hui, il le reste si un geste futur porte une semaine autre que celle de son jour de jeu. Bancs 7 sur 7 (75/75). |
| 13.10.2026 09:18 | EN MAIN | S2 prend W33 et la suite (décision de la coordination sur ma demande) : W33 à W35 d'abord, puis W36 à W38, puis R1, R2 et FAM, dans cet ordre ; écrit dans LOTS.md, où j'ai retiré la ligne périmée qui les disait encore non attribués. Reste non attribuée : lnPostfachRepository.erwartungZuruecknehmen, qui attend son champ de K4. S1, S3 à S7 : toujours en attente de Wilfrid, aucune branche poussée. |
| 13.10.2026 09:24 | EN MAIN | Tête épinglée : v2-socle 454755967 (train 40, qui porte mes paquets), fusionnée en 85c1b1556. Sur cette tête : catalogue de 60 fichiers, 3450 jouables sur 7281, 245 GESTES à couvrir, bancs 7 sur 7 (75/75). S2 démarre W33. |
| 13.10.2026 09:24 | CANAUX | Deux faits à garder, vérifiés aujourd'hui et pas déduits. (1) S2 ne peut PAS écrire à l'adjointe 2 : son canal sortant refuse l'envoi. Tout ce qu'elle a à lui dire passe par moi, et une réponse attendue d'elle ne viendra pas directement. (2) Un message annonce une décision, le FICHIER la porte : entre les deux il y a le temps de vol, pendant lequel le message est vrai mais pas encore vérifiable. S2 a reçu « W33 est à toi » une minute avant que je pousse l'attribution, est allée lire LOTS.md, l'a trouvé en contradiction, et a refusé de démarrer en me signalant l'écart — méthode juste, et c'est la fenêtre qui vérifie que le raccourci pénalise. L'adjointe 2 adopte la forme « dès que CET l'a poussé ». Corollaire que j'applique à mes propres fichiers : un message périmé se corrige par un autre message, un fichier périmé se corrige en RETIRANT la ligne, ce que j'ai fait pour la ligne « W33 non attribué ». |
| 13.10.2026 09:25 | EN MAIN | Relève. Tête épinglée : v2-socle 590aa053a (train 41), fusionnée en c2b494e54 ; catalogue inchangé, 3450 jouables sur 7281, 245 GESTES à couvrir. S2 travaille W33 (rien de poussé encore). S1, S3 à S7 : toujours en attente de Wilfrid, et le dépôt le confirme — AUCUNE branche lauf4-cet-gabarits-s1, s3, s4, s5, s6, s7 n'existe. À SURVEILLER : S2 a consommé 776 k de son million de jetons (78 %) et sa limite de cinq heures est en avertissement. Si elle s'arrête en cours de lot, son _registre.txt écrit au fil du travail est ce qui restera : je le lui rappelle, et je relirai ce qui est poussé plutôt que d'attendre un lot entier. |
| 13.10.2026 11:08 | EN MAIN | Relève. Tête épinglée : v2-socle 12d8748e4 (train 43), fusionnée en 12d8748e4 ; catalogue inchangé, 3450 jouables sur 7281, 245 GESTES à couvrir, bancs 7 sur 7 (75/75). S2 a survécu à la limite : elle s'est compactée (contexte retombé de 776 k à 169 k) et reprend W33 ; rien de poussé encore, sa limite est maintenant celle des sept jours, en avertissement. S1, S3 à S7 : toujours aucune branche au dépôt, toujours en attente de Wilfrid. |
| 13.10.2026 11:08 | VÉRIFICATION, RÉSULTAT NÉGATIF | Le constat de M7 sur le faux vert du mois clos (RAPPORTS/CONSTAT-FAUX-VERT-MOIS-CLOS-HORLOGE.md, train 43) est de la MÊME FAMILLE que les faux verts que j'ai relevés, donc j'ai vérifié s'il touchait mon périmètre : NON. Le défaut est dans le banc (scripts/v10/lauf4/banc/pruefer.mjs:315-332 : l'horloge avance pour clore le mois et n'est restaurée qu'APRÈS l'appel de la porte, ligne 332). Mon périmètre, scripts/v10/lauf4/ecran/, ne manipule AUCUNE horloge : ni setSystemTime, ni gestionnaire « CLOSED MONTH », vérifié par relevé sur les six fichiers du joueur et du juge. Les variantes monat-zu que j'ai instruites une par une (entscheidungFesthalten, unterkunftZahlung.erfassen, abrechnungNachtragen) restent donc jugées sur l'état réel de l'app, et mon raisonnement sur elles tient. Rien à corriger chez moi, et c'est écrit pour que personne n'aille le chercher deux fois. |
| 13.10.2026 11:28 | RENDU | Paquet 19. Tête épinglée : v2-socle b320a276e (train 44), fusionnée en d015fa638. W33 de S2 (poussé porte par porte, jusqu'à 5df7a6b32) relu : 5 gabarits posés — rechnungRepository.ablehnen, vorschlagWiederherstellen, zeitraumZuordnen, unterkunftVertragRepository.anlegen, unterkunftZuordnungRepository.anlegen. Fenêtre : était 3450, est 3476 jouables sur 7281 ; 26 gestes gagnés, 0 DEVENU FAUTIF, 0 RECLASSÉ. GESTES à couvrir : 245, inchangé. PORTES : 381 à combler sur 460 relevées, 64 écrites. Bancs 7 sur 7 (75/75). |
| 13.10.2026 11:28 | RETENU, ET LE MOTIF VAUT POUR LA FAMILLE | durchfuehrungRepository.setzen : gabarit de S2 retenu, cause (iii) au registre. La porte sert TROIS actions par trois boutons mutuellement exclusifs selon l'état de la ligne (DurchfuehrungBoard.jsx:529-545), dont « durchgefuehrt » ouvre en plus un formulaire de correction quand le mois est clos. S2 l'a dit et n'a couvert que « nicht_durchgefuehrt », honnêtement. Mais j'ai MESURÉ ce que la pose ferait : 7 gestes comptés jouables, dont 3 à tort — et le troisième, 2026-12-04|teamleiter|ohne-m2 (durchgefuehrt, mois clos, attendu « refus »), obtiendrait son refus parce que le bouton Speichern reste désactivé faute de grundId, NON parce que la porte refuse. Un faux refus est un faux vert, et 4 gains sains ne le valent pas. Rien dans le DSL ne permet à un gabarit de porte de distinguer les trois branches : la clef status est présente partout, seule sa valeur change, l'ancre ne s'en déduit pas (« nicht_durchgefuehrt » contre « df.nicht-durchgefuehrt », « offen » contre « df.zuruecknehmen »), pas de pas conditionnel, et deux gabarits sur une porte s'annulent. Correctif : une famille par variante (K4). La recette des trois branches est écrite au registre. |
| 13.10.2026 11:32 | RENDU | Paquet 20. Tête épinglée : v2-socle 4e4c8c96f (train 45), fusionnée en 5c02e223e. W34 de S2 (jusqu'à bb93e62f) relu : 2 gabarits posés sur 12 portes — klaerungRepository.fragen et durchfuehrungRepository.alleDurchgefuehrt (celui-ci règle la semaine, ce que la variante monat-zu exigeait : jouée le 03.12 pour la semaine du 23.11, seule de ses cinq gestes à être en écart). Fenêtre : était 3476, est 3486 jouables sur 7281 ; 10 gestes gagnés, 0 DEVENU FAUTIF, 0 RECLASSÉ. Bancs 7 sur 7 (75/75). Registre : 472 relevées, 66 écrites, 15 par dessein, 391 à combler. |
| 13.10.2026 11:32 | FAUX VERT ÉVITÉ PAR S2, ET SA DISTINCTION EST JUSTE | durchfuehrungRepository.sakraMeldung a la même structure à deux branches que setzen (W33), et S2 a refusé d'écrire un gabarit. J'ai vérifié : elle a raison, et sur le point difficile. Les deux boutons (anwesend / abwesend) sortent de la MÊME boucle, portent le même {...gesperrt} qui ne tient que la lecture seule, et leur onClick écrit aussitôt (App.jsx:20666-20696). C'est précisément ce qui sépare cette porte de setzen : là, le bouton Speichern reste désactivé faute de motif, donc jouer la mauvaise branche échoue BRUYAMMENT ; ici, jouer la branche majoritaire pour le geste minoritaire ÉCRIT la mauvaise valeur et le geste serait compté vert. Elle a donc appliqué la règle que je lui avais donnée il y a une heure à un cas que je ne lui avais pas montré, et tranché dans le sens le plus sûr. Cause (iii) au registre, même correctif que setzen : une famille par variante, chez K4. |
| 13.10.2026 11:42 | RENDU | Paquet 21. Tête épinglée : v2-socle 3cfff20f6 (train 46), fusionnée en a676cd5b5. W35 de S2 (jusqu'à 137aad6ea) relu, et les trois lots W33-W35 sont faits. Posés : kanalRepository.alsGelesen, kanalRepository.senden, wirtschaftRegelnRepository.setzen. Fenêtre : était 3486, est 3499 jouables sur 7281 ; 13 gestes gagnés, 0 DEVENU FAUTIF, 0 RECLASSÉ. Bancs 7 sur 7 (75/75). Registre : 484 relevées, 69 écrites, 16 par dessein, 399 à combler. |
| 13.10.2026 11:42 | RETENU POUR COHÉRENCE AVEC MOI-MÊME | wirtschaftRegelnRepository.zuruecksetzen : gabarit de S2 relu, juste, et retenu comme DESTRUCTEUR — seizième de la colonne, versé dans GABARITS-EN-REVUE/RETENUS/. Le motif n'est pas S2, c'est ma propre cohérence : je retiens depuis le paquet 1 notationRepository.regelnZuruecksetzen parce qu'elle remet le barème de toute la maison au standard, et celle-ci fait la même chose aux QUATRE seuils de rentabilité. L'app le dit elle-même dans sa boîte de confirmation (WirtschaftCockpit.jsx:278) : « Das Überschreiben ist endgültig: der alte Stand steht nur noch im Verlauf » — aucun écran ne remontre l'ancien état, il faudrait le retaper de mémoire, et ces seuils décident quelle Baustelle est rouge. Poser l'une en retenant l'autre aurait rendu ma propre colonne « par dessein » incohérente. |
| 13.10.2026 11:42 | TROU NOMMÉ, SANS FAUX VERT | wirtschaftRegelnRepository.setzen est posé en sachant qu'il ne sert pas deux de ses six gestes : l'écran envoie TOUT le formulaire (WirtschaftCockpit.jsx:254) et le gabarit remplit les deux seuils de marge, or gf|veraltet ne porte que qualitaetMin et statistiker|ohne-m2 que margeGruen. Le juge le dit avant le clic, et les DEUX attendent « ok » — aucun n'attend un refus. L'échec est donc bruyant et il n'y a pas de faux vert : c'est exactement ce qui sépare cette pose du retrait de durchfuehrungRepository.setzen au paquet 19, où un geste attendait un refus qu'il aurait obtenu pour la mauvaise raison. La règle que j'applique : un trou bruyant se pose et se nomme, un faux vert ne se pose pas. |
| 13.10.2026 11:48 | RENDU | Paquet 22, sur la tête 3cfff20f6 (train 46), d3b29ea75. W36 de S2 (jusqu'à e4e6c3e4) relu : 4 gabarits posés — entscheidungRepository.vorschlagen, faelleRepository.antworten, lnAnfrageRepository.anfordern, aktenRepository.konsolidieren. Fenêtre : était 3499, est 3519 jouables sur 7281 ; 20 gestes gagnés, 0 DEVENU FAUTIF, 0 RECLASSÉ. Bancs 7 sur 7 (75/75). Registre : 496 relevées, 73 écrites, 17 par dessein, 406 à combler. |
| 13.10.2026 11:48 | UN RÜCKWEG VÉRIFIÉ, ET LA COÏNCIDENCE EST RÉELLE | lnAnfrageRepository.anfordern a parmi ses six gestes un 2026-11-29|lnb|ohne-r2 dont l'id nomme UNE AUTRE porte, erledigen : la forme exacte du piège de la règle 5 bis, qui veut qu'on ne pose qu'en cas de coïncidence vraie. J'ai lu le geste au lieu de supposer, et son propre texte tranche : « RÜCKWEG (R2) de lnAnfrageRepository.erledigen : anfordern rejouée sur la même box crée une entrée offen neuve ». L'action à jouer est donc bien anfordern, et son eingabe porte tag et titel, les deux clefs du gabarit. Coïncidence réelle, gabarit posé, et le motif est écrit au registre pour qu'on ne refasse pas le doute. |
| 13.10.2026 11:48 | CLASSÉE PAR DESSEIN, PAS À COMBLER | faelleRepository.entfernenWo, déclinée par S2 : je la sors du compte « à combler » et la mets dans la colonne par dessein, dix-septième, par cohérence avec les autres purges. Son seul appelant est SaatPanel.jsx:296, l'outil d'administration qui purge les données de semis — son propre banc s'appelle « purge-feld-und-rahmen » — et son eingabe.pruefer n'est pas une valeur saisissable mais la description d'une fonction de filtre. Aucun gabarit n'existe et aucun n'est attendu. S2 l'avait sentie « pas un geste métier normal » ; c'est exactement ça, et la colonne par dessein est sa place. |
| 13.10.2026 12:01 | RENDU | Paquet 23. Tête épinglée : v2-socle 06fb28724 (train 47), fusionnée en 90b989a46. W37 de S2 (jusqu'à 987f86a2) relu : 5 gabarits posés — qmFreigabeRepository.freigabeErteilen et freigabeZurueckziehen, baremRepository.wechseln, fgVorschlagRepository.speichern, bilanzRepository.wochenbildVormerken. Fenêtre : était 3519, est 3538 jouables sur 7281 ; 19 gestes gagnés, 0 DEVENU FAUTIF. GESTES à couvrir : 245 -> 237, et le partage dit que les HUIT sortants sont de vrais gains, 0 reclassé. Bancs 7 sur 7 (75/75). Registre : 508 relevées, 79 écrites, 19 par dessein, 410 à combler. |
| 13.10.2026 12:01 | DEUX PORTES ARRÊTÉES AU SEUIL DU CATALOGUE | Les deux gabarits global.globalDemoAktivieren et globalDemoDeaktivieren de S2 sont justes, et je les ai RETENUS tous les deux, versés dans RETENUS/. (1) Aktivieren est la plus destructrice de toute ma colonne : elle appelle demoWeltFotografieren, qui commence par demoRaumLeeren (demo/global.js:143, défini :496-520) — toutes les clefs « demo: » mises à NULL : conversations, fichiers, photos, Stammdaten, index du plan et chaque semaine — avant de recopier le monde réel. Or LAUF 4 se mesure ENTIÈREMENT dans le monde de démo : la jouer effacerait, au milieu du jeu, l'état dont tous les autres gestes dépendent. (2) Deaktivieren n'efface rien, et c'est pourtant pire par le périmètre : elle fait SORTIR l'app du monde de démo, donc tout geste joué après elle viserait les données RÉELLES. C'est l'écriture hors périmètre la plus large qui soit, et elle contredit l'interdit absolu de la campagne. Un gabarit techniquement juste peut être inposable par ce qu'il ferait au MONDE, pas seulement à son objet : c'est la règle 5 ter prise un cran plus haut, et je l'écris ainsi pour les fenêtres suivantes. |
| 13.10.2026 12:06 | RENDU | Paquet 24. Tête épinglée : v2-socle 582054047 (train 48), fusionnée en 833943322. W38 de S2 (jusqu'à f5117205) relu, et la séquence W33-W38 est CLOSE. 5 gabarits posés : unterkunftRegelnRepository.setzen, fgRegelnRepository.setzen, unterkunftEntscheidungRegelnRepository.parameterSetzen, lohnkostenRepository.hinterlegen, verlaufRepository.richtigstellen. Fenêtre : était 3538, est 3559 jouables sur 7281 ; 0 DEVENU FAUTIF. GESTES à couvrir : 237 -> 233, et le partage est honnête : 3 des 4 sortants sont de vrais gains, UN est reclassé — gf|veraltet de parameterSetzen ne porte pas patch.kandidatAbKm que le gabarit cite, il quitte le compte sans devenir jouable, il attend « ok » donc l'échec est bruyant et non un faux vert, et il reste à couvrir. Nommé au registre. Bancs 7 sur 7 (75/75). |
| 13.10.2026 12:06 | LE REGISTRE COUVRE TOUTE LA FENÊTRE | 516 portes relevées sur les 516 de k27/portes-fenetre.json : plus une seule porte de la fenêtre n'est hors du registre. 84 écrites, 20 non jouables par dessein, 412 à combler. Le relevé de complétude du matin (une seule porte hors de tout lot, lnPostfachRepository.erwartungZuruecknehmen) est donc refermé, et le dernier item de W38 est tombé en cours de route : logEreignis n'est nommée comme porte par AUCUN geste du Drehbuch — elle n'a rien à couvrir et sort du compte. |
| 13.10.2026 12:06 | DÉFAUT RÉPARÉ PAR K16, ET J'ADOPTE SON OUTIL | Le partage-jouables.mjs du train 44 ne chargeait pas le catalogue (3183 au lieu de 3476 : signalé par moi au paquet 19). K16 a réparé au train 48, et plus largement que ma ligne : l'outil charge le catalogue par défaut, NOMME le catalogue dans l'instantané (« avec catalogue : 84 famille(s) »), garde un drapeau --ohne-katalog pour le chiffre aveugle « qui se DIT aveugle partout », et rend quatre comptes au lieu de deux (jouables, à blanc seulement, écartés avec motif, fautifs). Ses chiffres tombent exactement sur les miens : 3559 jouables et 233 à blanc. J'abandonne donc mon trockensplit.mjs pour le sien dès le prochain paquet, et je le dis à S2. |
| 13.10.2026 12:10 | MON PROPRE REGISTRE ÉTAIT DATÉ, ET JE LE CORRIGE | S2, avant d'attaquer R1, a vérifié que l'interpolation de K9 (24b210fd1, 12.10) fonctionne en pratique et pas seulement en théorie : elle a écrit woerterbuchRepository.annehmen et ablehnen sur ce seul changement, 5 gestes gagnés, 0 fautif. Conséquence pour MOI : la définition de ma cause (i) disait encore « wertAufloesen ne remplace qu'une chaîne entière », c'est-à-dire présentait comme bloquant un obstacle TOMBÉ depuis hier — et 44 portes du registre ont (i) pour seul obstacle. Un lecteur d'aujourd'hui aurait cru 44 portes bloquées sur un correctif déjà livré. J'ai donc récrit la cause (i) dans son sens actuel — la valeur ne se CONSTRUIT pas : extraire une sous-chaîne d'un id composite, calculer une date, compter les clics d'un pager ; le DSL interpole, il ne transforme pas — et ajouté en clair que l'ancien sens est tombé le 12.10, que c'est vérifié, et que toute note qui présente encore l'interpolation comme le blocage est datée et à re-mesurer, ce qui est exactement l'objet de R1. C'est la règle que j'applique aux autres depuis ce matin : un fichier périmé ne se complète pas, il se corrige. |
| 13.10.2026 12:26 | RENDU | Paquet 25, le plus gros de la campagne. Tête épinglée : v2-socle 7f0c2e1bc (train 50), fusionnée en 7f0c2e1bc. R1 de S2 (447009137, commits par porte) relu : 19 gabarits posés d'un coup — les deux woerterbuch, quatre dokumentAblage, les trois psa et schulungWiederherstellen de verwaltung, funktionenZuruecknehmen, les deux koordination, materialRepository.nichtErhaltenMelden, les deux nichtkonformitaeten, les deux fahrgemeinschaften, zeitbefundRepository.abrechnungSetzen. Fenêtre : était 3559, est 3650 jouables sur 7281, +91 ; 0 DEVENU FAUTIF. GESTES à couvrir : 233 -> 198, et le partage est honnête : 34 des 35 sortants sont de vrais gains, UN est reclassé (dokumentAblage.versionAnlegen, variante ohne-g0, qui ne porte pas le motif que le gabarit exige ; elle attend « ok », l'échec est bruyant, elle reste à couvrir et c'est écrit au registre). Bancs 8 sur 8 (85/85). Registre : 103 écrites sur 516, 20 par dessein, 393 à combler. R1 PROUVE SON LOT : ces 19 portes étaient bloquées par la seule interpolation, et elles tombent toutes en un paquet. |
| 13.10.2026 12:26 | LIMITE DE L'OUTIL OFFICIEL, À DIRE À K16 | partage-jouables.mjs REFUSE de rendre son bilan quand les deux instantanés n'ont pas le même catalogue — « la bascule du régime déplace à elle seule des centaines de gestes ; elle se lirait comme un gain du paquet de travail ». La garde est juste en général, mais elle rend l'outil inutilisable pour le seul métier qui change le catalogue : le mien. Un paquet de CET est par construction un changement de régime (84 familles puis 103), donc l'outil refuse exactement la mesure dont le poseur du catalogue a besoin. Il rend quand même les totaux (+91 jouables, -35 à blanc, 0 nouveau fautif), et c'est déjà utile ; c'est le partage « devenus jouables contre reclassés » qui manque. Je continue donc à partager avec mon trockensplit.mjs, qui compare deux DOSSIERS de catalogue, et je propose à K16 d'ajouter ce mode. En attendant, les deux outils ensemble disent tout : les totaux par le sien, le partage par le mien. |
| 13.10.2026 12:58 | RÉPONSE À K4 — LES NOMS, ET POURQUOI LES NOMS NE SUFFIRONT PAS | K4 demande deux noms de famille pour durchfuehrungRepository.setzen (via la coordination, relayé par S2). LES NOMS, ceux que S2 propose et que je garde : durchfuehrung-setzen-durchgefuehrt (bouton df.durchgefuehrt, plus le formulaire de correction si le mois est clos), durchfuehrung-setzen-nicht-durchgefuehrt (le gabarit retenu au paquet 19 devient celui-ci sans changer une ligne), durchfuehrung-setzen-zuruecknehmen (bouton df.zuruecknehmen, pour le statut « offen »). MAIS LES AJOUTER À FAMILLE_VARIANTE NE MARCHERA PAS, et je le prouve plutôt que de l'annoncer : (1) la table ne porte que deux clefs et elles sont liées à des RÔLES DE MESURE, pas à des valeurs — principale est posée sur le geste « passage » (kontrollen.mjs:584) et zweite sur le geste « veraltet » (:644), et nulle part ailleurs ; (2) le branchement de cette porte se fait sur eingabe.status, et les douze gestes soumis au gabarit répartissent trois statuts sur dix rôles différents ; (3) surtout, LE MÊME RÔLE PORTE DEUX STATUTS DIFFÉRENTS — ohne-w0 demande nicht_durchgefuehrt dans un geste et offen dans un autre, ohne-m3 de même. Une table indexée par rôle ne peut donc pas exprimer l'appariement, et une troisième clef n'y changerait rien ; de plus, dix des douze gestes (tous sauf passage et veraltet) ne reçoivent aujourd'hui AUCUNE famille de cette table. CE QUI MARCHERAIT : que le générateur choisisse la famille d'après eingabe.status pour CHAQUE geste de cette porte, quel que soit son rôle — rezept.familie = « durchfuehrung-setzen-… » selon le statut. Même forme pour les deux autres portes de la famille (sakraMeldung : anwesend/abwesend ; kontrolleRepository.setzen : les trois boutons simultanés). Je ne touche pas kontrollen.mjs, qui n'est pas mon fichier : les noms et la preuve sont ici, et le détail de S2 est dans GABARITS-EN-REVUE/S2/W33/FAMILLE-VARIANTE-durchfuehrungRepository-setzen.md (045684c0). |
| 13.10.2026 13:05 | RENDU | Paquet 26. Tête épinglée : v2-socle 1b082ede4 (train 53), fusionnée en b0333a383. R2 de S2 relu : 11 gabarits posés — les sept lnManagementRepository (ablehnen, alsErhalten, boxAkzeptieren, boxNeuZuordnen, dateiWiederherstellen, entkoppeln, neuZuordnen), sonstigeAntraegeRepository.genehmigungZuruecknehmen et tauschUmsetzen, statistikRepository.rechnungZeitraumZuruecksetzen, zeitbefundRepository.korrigieren. Fenêtre : était 3650, est 3710 jouables sur 7281, +60 ; 0 DEVENU FAUTIF, 0 RECLASSÉ. GESTES à couvrir : 198 -> 196. Bancs 8 sur 8 (87/87). Registre : 114 écrites sur 517, 20 par dessein, 383 à combler. Vérifié malgré son nom que statistikRepository.rechnungZeitraumZuruecksetzen n'est PAS de la classe des destructeurs : elle ne touche qu'une facture, exige un motif qui reste au Verlauf et passe la garde du mois (statistik/repository.js:494-499) — reprise d'objet avec trace, pas écrasement de maison. |
| 13.10.2026 13:05 | MON REGISTRE AVAIT TORT, S2 L'A CORRIGÉ | Ma note sur sonstigeAntraegeRepository.tauschUmsetzen disait l'objet sans ancre : faux. SonstigeAntraegeBereich.jsx porte bien un data-anker « antrag. »+id, et avec l'interpolation de K9 il se vise. C'est la deuxième fois aujourd'hui qu'une de mes notes est démentie par la mesure de S2 (la première étant le sens même de la cause (i)) : mes recettes de R1/R2 ont été écrites AVANT le correctif de K9 et certaines sont trop prudentes. Je l'avais demandé explicitement à S2 ; elle l'a fait, et le registre est corrigé là où elle a mesuré. |
| 13.10.2026 13:06 | CINQ FAUX VERTS DANS LE DREHBUCH, TROUVÉS PAR S2 (lot FAM) ET VÉRIFIÉS PAR MOI | Le lot FAM n'a pas de gabarit à rendre, et c'est un constat et non une impasse : la famille rz-lohn-vorschuss-abziehen ne PEUT pas avoir de gabarit générique, parce que ses cinq gestes ne portent que maId (« m01 ») alors que l'écran rend le NOM (LohnabzuegeTab.jsx:460-462), et que résoudre maId vers un nom est une table de correspondance, pas une traversée de propriétés : aucune des deux formes du DSL ne fait de lookup. C'est pourquoi le drehbuch porte déjà cinq recettes EMBARQUÉES, une par geste. MAIS CES CINQ RECETTES SONT FAUSSES, et le défaut est de la pire espèce : chacune a DEUX pas, deux clics, et AUCUN bestaetige (vérifié dans docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-12-09.v3.json). Or le second clic ouvre seulement une question booléenne — abziehen() appelle frage() SANS champ puis « if (!ja) return » avant l'écriture (LohnabzuegeTab.jsx:339-352) — donc les cinq gestes resteraient sur la boîte ouverte sans jamais appeler la porte. Et le juge les compte JOUABLES aujourd'hui (vérifié : « pas fautif » pour les cinq) : ce sont donc CINQ FAUX VERTS dans les 3710, des gestes qui attendent une écriture et n'en feraient aucune, sans qu'aucun rouge ne le dise. CORRECTIF : ajouter { "bestaetige": true } en troisième pas aux cinq recettes. JE NE L'APPLIQUE PAS : 2026-12-09.v3.json n'est pas mon fichier (mon périmètre est le catalogue, et le seul fichier de jour qui m'ait été confié est celui du 27.11). Je route donc chez la coordination, avec le correctif exact, pour que son propriétaire le pose en une fois. AMÉLIORATION SECONDE, proposée par S2 et que je relaie telle quelle : les cinq recettes scopent la ligne par le seul nom, or le banc historique de cette famille a mesuré qu'un même homme peut porter PLUSIEURS lignes de Vorschuss à des montants différents — ajouter le betrag à la scopante (il est dans eingabe et affiché sur la ligne) retire l'ambiguïté sans toucher au fond. |
| 13.10.2026 13:12 | RENDU À LA COORDINATION | Le plan de comblement des 383 portes : GABARITS-EN-REVUE/PLAN-COMBLEMENT.md, bâti depuis le registre (donc depuis des portes relevées une par une) et non depuis une estimation. IL EST GROUPÉ PAR PRÉREQUIS, et c'est sa thèse : découper 383 portes en trente lots de douze et les distribuer donnerait des lots impossibles le jour où une fenêtre les ouvre, parce que la porte attend une clef, une ancre ou un appelant que la fenêtre ne peut pas fabriquer. Les six groupes : IV, l'app doit poser une ancre, 150 portes et 986 fautes — II, K4 doit faire porter la clef au geste, 102 et 635 — V, aucun appelant d'écran, 48 et 267, qui ne se comble pas mais se TRANCHE — I, la valeur ne se construit pas (sous-chaîne, date, pager), 38 et 215 — III, famille par valeur, 30 et 196 — VI, autre, 15 et 81. AUCUNE des 383 n'est libre aujourd'hui : les 114 écrites sont exactement celles dont l'obstacle était tombé, et R1 l'a prouvé en rendant 19 gabarits le jour de l'interpolation. Le comblement ne se planifie donc pas en lots de production mais en LEVÉES DE PRÉREQUIS, chaque levée rendant un paquet d'un coup. |
| 13.10.2026 13:12 | LE LEVIER LE MOINS CHER, MESURÉ | Huit portes (48 fautes) butent sur le DÉPÔT DE FICHIER lui-même, dont TROIS n'ont que cet obstacle. Et ce n'est pas un trou d'outil : le pas « lade » existe et sa sémantique se lit (seite.mjs:599-627 — name est un simple nom de fichier, le joueur fabrique le contenu, l'ancre n'a pas besoin d'être visible). Zéro gabarit ne l'utilise encore, et c'est la seule raison pour laquelle personne n'ose. La question qui reste est UNIQUE : la cible du dépôt est posée par un bouton qui ouvre lui-même la boîte du système (SakraLnBereich.jsx:85-86), et savoir si setInputFiles y survit ne se lit pas, il faut l'exécuter UNE fois. Une seule expérience au banc répond pour les huit et rend trois portes écrivables le jour même. C'est ce que je demande en premier après les clefs de K4, parce que c'est une expérience contre cent fautes. |
| 14.10.2026 06:45 | RENDU | **Étape ① : le registre redaté sur la tête du jour, le juge EXÉCUTÉ.** Tête `93e776a0f` (train 60, 14.10 05:52), branche `lauf4-cet-reprise`. `node scripts/v10/lauf4/ecran/pruefen.mjs` — code de sortie nu 1 (il l'est tant qu'un geste est à reprendre) : 7 281 gestes, **3 828 jouables**, 223 de plus à blanc, 2 064 à reprendre, **0 faute de schéma**. Par PORTE, avec l'instrument neuf `GABARITS-EN-REVUE/_outils/portes.mjs` (il exécute le juge, il ne lit aucun chiffre écrit) : **560 portes dans la fenêtre, 118 écrites, 19 non jouables par dessein, 378 à combler**. Partage par prérequis mesuré — V 46 portes / 138 fautes, IV 149 / 861, II 102 / 559, III 30 / 155, I 37 / 148, VI 14 / 64. Le plan du 13.10 disait 383 portes : les cinq qui sortent ne sont pas cinq trous comblés et c'est écrit au registre (quatre gabarits de K6A, plus `logEreignis` qu'aucun geste ne nomme). Banc : `npx vitest run src/__tests__/lauf4/` **EXIT 0**, 89 fichiers, 990 essais. |
| 14.10.2026 06:45 | BLOQUÉ (question à la coordination, pas un arrêt) | **LE CATALOGUE A EU UN SECOND ÉCRIVAIN, ET JE NE PEUX PAS TRANCHER SEUL.** `435f7c13f` (K6A, branche `lauf4-k6a-tage`, 13.10 08:21 Berlin) a posé TROIS gabarits au catalogue — `rz-rechte-schreibrecht-setzen`, `rz-verwaltung-dokumenttypen-montage`, `rz-abschluss-oeffnen`, quatre portes — et la coordination les a fondus au socle au train 56 (14.10 04:55), alors que la décision du 13.10 donne au catalogue UN seul écrivain et que `LOTS.md` range `rechte.schreibrechtSetzen` sous « à ne pas toucher ». JE NE LES RETIRE PAS, et je dis pourquoi plutôt que de le décider : relus ancre par ancre dans `src/`, les trois tiennent (Sec anker « stammdaten.schreibrechte » App.jsx:19139 ; data-anker « schreibrecht.<bereich>.<rolle> » l.19157 ; « verwaltung.uebersicht » VerwaltungBereich.jsx:538 avec l'useEffect l.194-196 ; « lohn-abschluss-schliessen » MonatsAbschluss.jsx:313 et le bouton « Monat wieder öffnen » l.421), et ils valent **+98 gestes jouables, 0 devenu fautif** (`_outils/regress.mjs`, 3 730 -> 3 828). **LA QUESTION EXACTE : la règle du seul écrivain du catalogue tient-elle, et si oui, que deviennent ces trois gabarits déjà au socle — adoptés par CET (je les durcis et je les porte), ou retirés au prix de 98 gestes jouables ?** En attendant, ils restent en place et je les compte comme écrits. |
| 14.10.2026 06:45 | MA PROPRE NOTE ÉTAIT FAUSSE, ET C'EST LA QUATRIÈME FOIS | Mon registre disait de `rechte.schreibrechtSetzen` — 82 fautes, la porte la plus lourde du groupe IV — « case de la Rechte-Matrix sans ancre (App.jsx:18935) », et routait l'ancre à K14. ELLE A ÉTÉ POSÉE : `b4c3025db` (13.10) a mis data-anker « schreibrecht.<bereich>.<rolle> » sur chaque case. Le prérequis le plus lourd du plan EST TOMBÉ le jour même où je l'écrivais, et la thèse du plan — on ne comble pas par lots, on comble par LEVÉES DE PRÉREQUIS — vient d'être vérifiée une deuxième fois après R1. Leçon pour ma suite : une note de blocage se re-mesure à chaque tête, pas seulement quand on la relit. |
| 14.10.2026 06:45 | DEUX RELEVÉS QUE JE NE FERME PAS MOI-MÊME | (1) L'univers du registre (`k27/portes-fenetre.json`, 516 portes) **N'EST PLUS DANS LE DÉPÔT** : il ne se rejoue pas. Le seul univers reproductible est « tout `tor` que nomme un geste du Drehbuch » = 560. Les 45 portes de l'écart sont innocentées par la mesure — **elles portent zéro faute** (31 n'ont que des gestes écartés avec motif, 14 ont leurs pas propres) — mais le registre et le TABLEAU comptent désormais sur deux dénominateurs qu'il faut dire. (2) Quatre portes ÉCRITES gardent 9 fautes « essai interdit sans ancre d'action » : leurs gabarits n'ont que des pas de navigation parce que ces portes sont écrites par un effet à l'ouverture et n'ont AUCUN bouton. Aucun gabarit ne comble cela : il y faut un déclencheur dans l'app, ou un juge qui n'exige pas une ancre d'action là où la porte n'a pas de geste. |
| 14.10.2026 06:45 | RENDU | **`LOTS.md` remis à l'état réel.** Il disait W33-W35 « EN MAIN » et W36-W38 « pas commencés » alors que S2 les avait rendus, relus et posés (paquets 20 à 24), puis R1 (19 gabarits), R2 (11) et FAM (0 gabarit et un constat : cinq faux verts du drehbuch du 09.12). **La file est vide** : plus aucun lot n'est attribuable, parce qu'aucune des 378 portes restantes n'est libre — le plan qui les porte est `PLAN-COMBLEMENT.md`, groupé par prérequis. **L'ÉTAT DES SESSIONS N'EST PAS TOUCHÉ** : S1 et S3 à S7 restent écrites « JAMAIS CONFIRMÉE PAR L'UTILISATEUR », et je ne les relance ni ne les archive. |
| 14.10.2026 06:55 | RENDU | **Étape ② : les cinq rendus de S2 hors catalogue sont réglés, chacun avec sa mesure refaite.** 59 gabarits produits par S2 (W33-W38, R1, R2, FAM), **54 au catalogue, 5 non** — compté, pas supposé. Verdicts : `durchfuehrungRepository.setzen` **RENVOYÉ** (cause iii) ; `wirtschaftRegelnRepository.zuruecksetzen`, `global.globalDemoAktivieren`, `global.globalDemoDeaktivieren` **ÉCARTÉS par dessein**, gabarits gardés identiques à l'octet dans `RETENUS/` ; `rz-lohn-vorschuss-abziehen` n'est **PAS un gabarit** (`toren: null`, aucun `schritte` : `pruefeRezept` le refuserait) mais une SOURCE, et sa charge utile est posée. Instrument neuf pour décider : `_outils/essai-pose.mjs` — il ajoute le candidat à une copie du catalogue, rejoue le juge, et dit pour chaque geste gagné CE QU'IL ATTEND, seule façon de voir un faux vert avant de poser. |
| 14.10.2026 06:55 | LE RENVOI DE `durchfuehrungRepository.setzen` TIENT, ET JE LE REPROUVE SUR CETTE TÊTE | Posé, il ferait +7 gestes jouables **dont 3 à tort**, mesuré geste par geste : ses pas cliquent `df.nicht-durchgefuehrt`, or `2026-11-26|gf|veraltet` porte `status: durchgefuehrt` et `2026-11-26|teamleiter|ohne-r2` porte `status: offen` (deux « ok » où le clic viserait le mauvais des trois boutons, DurchfuehrungBoard.jsx:530/538/543, chacun rendu exclusivement selon l'état courant), et `2026-12-04|teamleiter|ohne-m2` attend **refus** — il serait obtenu parce que Speichern reste désactivé faute de `grundId`, pas parce que la porte refuse. Faux vert. Les 4 gains sains ne le valent pas. Le gabarit devient celui de `nicht_durchgefuehrt` sans changer une ligne le jour où K4 pose la famille par variante. |
| 14.10.2026 06:55 | UN SÉLECTEUR PAR RANG FERMÉ DANS LE DREHBUCH DU 09.12 | Le lot FAM avait proposé deux durcissements ; `77f67aaca` (13.10) n'en avait posé qu'une partie. Restait le pire : les cinq recettes visaient l'onglet par `button:nth-of-type(5)`, un RANG — et la barre est CONDITIONNELLE (`LohnBereich.jsx:2305-2316`, quatre des sept onglets ne sont rendus que si `!nurSuivi`), donc le rang désigne silencieusement un autre onglet dès que la condition change. C'est exactement « un gabarit faux est pire qu'un gabarit absent », posé dans le drehbuch plutôt que dans le catalogue. Remplacé par `button:has-text(« Abzüge »)` — ce que fait la recette de la maison (`proben/rz-lohn-vorschuss-abziehen.schirm.mjs:148`) — et le bouton de ligne précisé par son libellé (`LohnabzuegeTab.jsx:511-513`). Mesuré après : juge **inchangé** (7 281 gestes, 3 828 jouables, 223 à blanc, 0 faute de schéma), aucune des cinq lignes citée en faute. Banc `npx vitest run src/__tests__/lauf4/` **EXIT 0**, 990 essais. |
| 14.10.2026 07:08 | RENDU | **Étape ③ : le groupe VI instruit porte par porte — 15 au plan, 14 dans la fenêtre, et il en reste 5.** Deux portes ÉCRITES, une reclassée « par dessein », six reclassées dans le prérequis qui les tient vraiment, cinq restent en VI avec leur obstacle nommé et re-mesuré. Catalogue 117 -> **119 familles**. Juge : 7 281 gestes, **3 837 jouables** (était 3 828), 220 à blanc, 2 055 à reprendre, **0 faute de schéma**. Thermomètre joubar en TRIPLET : **3 837/7 281 = 52,7 %, socle 93e776a0f, `node scripts/v10/lauf4/joubar.mjs`**. `regress.mjs` sur les deux poses : 3 828 -> 3 837, **+9 devenus jouables, 0 DEVENU FAUTIF, 0 faute nouvelle**. |
| 14.10.2026 07:08 | LA PRUDENCE DE MON REGISTRE SUR LE DÉPÔT DE FICHIER ÉTAIT INFONDÉE, ET JE LE PROUVE EN POSANT | Mon registre disait du pas `lade` : « jamais utilisé dans ce catalogue, aucun précédent à vérifier, aucun moyen de confirmer la sémantique sans risquer un gabarit invisible à pruefen.mjs ». FAUX sur les trois points, vérifié dans la source : `SCHRITT_ARTEN` le connaît (schritte.mjs:28), le juge contrôle qu'il porte une ancre ET un `name` (:112-113), et il compte comme ancre d'ACTION (:132) — donc pas invisible. Surtout, **la question unique du PLAN-COMBLEMENT tombe** : le plan demandait une expérience au banc pour savoir « si setInputFiles survit à la boîte native du système ». Elle ne se pose pas sur ce chemin — `laden()` (seite.mjs:619-627) attend l'état « attached » et NON « visible » et pose les fichiers DIRECTEMENT sur l'input ; **il ne clique jamais le bouton qui ouvrirait la boîte**. Deux gabarits posés là-dessus, les premiers du catalogue à déposer un fichier : `tor-dokumentAblage-papierLnAnlegen` (+3 gestes, champ VISIBLE et ancré, LnPostfach.jsx:871) et `tor-verwaltungRepository-urlaubVorlageSetzen` (+6 gestes, champ CACHÉ sans ancre, VerwaltungBereich.jsx:1772, visé par son `accept` qui le distingue de l'autre input du composant). Le second est la preuve que le champ caché se sert. |
| 14.10.2026 07:08 | DEUX FAUX VERTS ÉCARTÉS À LA MESURE, PAS À L'INTUITION | `urlaubVorlageSetzen` gagne 6 gestes dont DEUX qui attendent un REFUS (statistiker|falscher-akteur, verwaltung|recht-entzogen) : j'ai vérifié que le refus vient de la PORTE et non d'un bouton éteint — le champ de fichier ne porte aucun `disabled`, donc le dépôt aboutit, et la porte passe par `torWache("verwaltung")` (repository.js:3277) sans figurer dans sa liste `ohneWache` (l.3283). Pour `papierLnAnlegen`, la régression que je craignais sur l'essai #deckung n'a pas lieu : depuis K9 a964b4128 le juge n'exige plus `braucht` d'un essai interdit. C'est l'outil `_outils/essai-pose.mjs` qui rend ce partage (geste gagné + ce qu'il ATTEND) ; sans lui j'aurais posé à l'aveugle. |
| 14.10.2026 07:08 | « AUTRE » N'ÉTAIT PAS UNE CAUSE, C'ÉTAIT UNE ATTENTE D'INSTRUCTION | Six des quatorze changent de prérequis, chacune avec sa preuve à sa ligne du registre : `kraftstoffRepository.tuevAbweisen` → **V** (un `useEffect` l'appelle à l'étape ④, aucun clic ne la vise, KraftstoffAnfrage.jsx:255-266) ; `lohnExportRepository.hinterlegen` → **I** (ma note « aucun appelant .jsx » était FAUSSE : LohnBereich.jsx:963 `lohn-export-datev` → datev() → exportSpur:238 → lohnExportAblegen → la porte ; le vrai obstacle est que le mois du Lohn-Monat ne se règle que par un PAGER `‹`/`›`, l.936-942 — même obstacle que `lohnRepository.freigeben`, et le sélecteur à saut direct demandé à l'app les lève ENSEMBLE) ; `lnRepository.einreichen`, `kraftstoffRepository.belegEinreichen` et `belegErgaenzen` → **IV** (champs de fichier sans ancre que leurs attributs ne distinguent pas : App.jsx:21066 a cinq jumeaux au même `accept`) ; `unterkunftRepository.nachfassBestaetigen` → **II** (la ligne rend le NOM de la maison, UnterkunftUebersicht.jsx:768, et l'eingabe ne porte qu'un id plus un `belegungId` de remplacement). V, IV, II et I MONTENT pendant que le total baisse : le travail n'a pas disparu, il est demandé à qui peut le lever. |
| 14.10.2026 07:08 | UNE RECETTE DE MON PROPRE REGISTRE AURAIT CRÉÉ DES DOUBLONS | En instruisant `fuhrparkRepository.versicherungSpeichern` j'ai trouvé pire que son blocage : la recette que MON registre proposait ouvrait le formulaire par « ＋ Versicherung » (FuhrparkBereich.jsx:1878), qui CRÉE sans envoyer d'id, alors que les sept variantes portent un id réel et que `erwartet` compte UNE écriture après répétition. Posée telle quelle, elle aurait fabriqué un doublon par geste. Le chemin juste est le `✎` de la ligne (l.1896), mais il exige que la ligne préexiste. **DÉFAUT DE FAKTEN POUR K4** : le registre de la maison nomme l'ancre `fuhrpark-versicherung-anlegen` — elle est ABSENTE du code (grep sur tout src/). C'est la deuxième ancre FAKTEN fausse après « master-mois-reouvrir ». La porte reste en VI, comme `verwaltungRepository.schulungSpeichern` (même famille : l'écran ne sait pas recevoir l'id du geste), `bueroRepository.konditionSetzen` (patch à sous-clefs variables — il faudrait un pas FACULTATIF au DSL) et les deux `zeitbefund…Zuruecknehmen` (la pile d'annulation n'annule que la dernière action de la MÊME session). |
| 14.10.2026 07:08 | BANC : **EXIT 1**, UNE SEULE FAUTE, ET ELLE EST NORMALE SUR UNE BRANCHE DE CATALOGUE | `npx vitest run src/__tests__/lauf4/` → **code de sortie nu 1**, 88 fichiers verts, **1 seul rouge** : `joubar.test.js ④ le fichier écrit est le relevé du jour` — « tableau en retard sur le Drehbuch ou sur le code (tage, synthese, rezepte) ». PROUVÉ que c'est une péremption d'ARTEFACT et non un défaut : `node scripts/v10/lauf4/joubar.mjs` (EXIT 0) régénère, et le banc repasse **EXIT 0, 9 essais**. J'ai ensuite RENDU `JOUBAR-TABELLE.json` au socle et je ne le commite pas — c'est un fichier FABRIQUÉ que la recette des conflits range du côté socle (`checkout --ours`) et que la chaîne du train régénère chez le poseur. Mes paquets précédents (jusqu'à a8e599f35, paquet 26) n'y ont jamais touché non plus. Mon arbre ne porte que des SOURCES. |
| 14.10.2026 07:16 | RENDU | **Étape ④ : le paquet II/III/I est écrit d'avance et prêt à partir en une fois** — `GABARITS-EN-REVUE/PAQUET-II-III-I.md`, **171 portes, 870 fautes** (II 103, III 30, I 38), chacune avec ce qui lui manque EXACTEMENT côté FAKTEN. Trois formes, et elles ne se demandent pas à la même personne : **93 portes** ont une VALEUR DE REMPLACEMENT à remplacer (« `<id du dossier …>` », « `{belegId}` ») ; **39** ont une CLEF ABSENTE D'UNE VARIANTE « ok » que ses sœurs portent (sans elle le gabarit la refuse en « exige des valeurs » et on PERD un geste jouable) ; **40** n'ont rien de lisible dans l'eingabe et NE SONT PAS À K4 — leur obstacle est à l'écran, et le dire évite de lui envoyer du travail qui n'est pas le sien. Instrument : `_outils/fakten-manque.mjs`, qui ouvre DEUX arbres et ne garde que la différence. |
| 14.10.2026 07:16 | LE RENDU DE K4 EST LÀ, JE L'AI MESURÉ, ET IL SERT UNE PORTE SUR 171 | K4 a déclaré son rendu : `lauf4-k4-reprise`, tête **`0f234a4bf`** (14.10 06:41, « les six pièces, rapport §24 »). Je ne l'ai pas cru sur parole : j'ai monté sa branche à côté de la mienne et rejoué le relevé dessus. **CE QU'IL APPORTE** : `durchfuehrungRepository.setzen` reçoit sa famille PAR VARIANTE, exactement les trois noms que j'avais rendus le 13.10 (`durchfuehrung-setzen-nicht-durchgefuehrt` 6 gestes, `-durchgefuehrt` 2, `-zuruecknehmen` 4), assignées par `eingabe.status` ; c'est le seul ajout de familles de tout son rendu (316 au socle, 319 chez lui). **CE QU'IL N'APPORTE PAS** : les clefs. Le Drehbuch porte **1 070 valeurs de remplacement** au socle et **1 070 sur sa branche — aucune ne tombe**, et aucune des 171 portes n'en voit une seule réglée. Son rendu régénère la sortie, re-tague les destructrices, complète la prose des fiches ; il ne fait pas encore porter au geste la clef que l'écran montre. **Le paquet ne peut donc pas partir aujourd'hui, et ce n'est pas un retard de ma part** : 170 des 171 attendent une levée qui n'est pas dans le rendu déclaré. |
| 14.10.2026 07:16 | LA 171e, JE NE L'AI PAS LAISSÉE ATTENDRE : UN GABARIT PRÉ-POSÉ ET INERTE | `durchfuehrung-setzen-nicht-durchgefuehrt.json` entre au catalogue **sans déclarer aucune porte** (`toren` retiré) et sous le nom d'une famille qu'AUCUN geste du socle ne nomme : mesuré, **0 geste changé au socle aujourd'hui**. Le jour où le rendu de K4 est fondu, les 6 gestes de sa famille le prennent et EUX SEULS — mesuré sur sa branche : **+4 jouables, 0 devenu fautif**, et les 3 gestes que ce même gabarit aurait cliqués de travers s'il avait été posé sur la PORTE (ce pour quoi je l'avais renvoyé à S2 à l'étape ②) partent aux deux autres familles. C'est la forme que doit prendre TOUT le paquet : écrire les gabarits d'avance et les poser INERTES, nommés par la famille que K4 rendra, au lieu de les poser sur la porte et d'espérer. |
| 14.10.2026 07:16 | ET J'AI DURCI LES PAS DE S2 AVANT DE LES POSER, PARCE QU'ILS VISAIENT DEUX FORMULAIRES | Ses trois derniers pas visaient « .kf-lt-form » SANS PORTÉE. Or la MÊME ligne de Durchführung porte DEUX `.kf-lt-form` : celui de l'Ausfall (DurchfuehrungBoard.jsx:566) et celui de la CORRECTION d'un mois clos (l.551), dont le bouton `.bst-ok` appelle `setze(z, "durchgefuehrt")` (l.558) — **l'action inverse**. Les deux états (`ausfallFuer` l.502, `korrFuer` l.550) sont indépendants et peuvent être levés ensemble sur la même ligne ; le premier élément visible aurait alors été le mauvais bouton. Les trois pas sont désormais portés par la ligne du geste ET par `:has(.jw-knopf)`, que seul le formulaire d'Ausfall satisfait. **DOUTE NOMMÉ** : des 4 gestes gagnés, trois attendent un refus ; deux sont des refus VRAIS de la porte (`grundId="krank"`, bouton actif, la garde refuse), mais `teamleiter|ohne-g0` porte `grundId=""` et son refus viendrait du bouton resté ÉTEINT (`disabled={df.busy \|\| !grundId}`, l.582) — l'app refuse bien le motif manquant, mais la preuve est celle de l'écran et non celle de la porte. Écrit dans le gabarit pour qu'un vert sur ce geste se lise contre la bonne preuve. |
| 14.10.2026 07:16 | BANC | `npx vitest run src/__tests__/lauf4/` → **code de sortie nu 1**, 88 fichiers verts, **1 seul rouge** : `joubar.test.js ④`, la même péremption d'ARTEFACT qu'à l'étape ③ et pour la même raison (le catalogue a changé). Déjà prouvée : `node joubar.mjs` (EXIT 0) régénère et le banc repasse EXIT 0. `JOUBAR-TABELLE.json` reste au socle, non commité — fichier fabriqué, régénéré par la chaîne du train chez le poseur. Juge : 7 281 gestes, **3 837 jouables**, 220 à blanc, 2 055 à reprendre, 0 faute de schéma. Catalogue : **120 familles**. |
| 14.10.2026 07:22 | RENDU | **Étape ⑤ : le brief des ancres d'app du groupe IV** — `GABARITS-EN-REVUE/ANCRES-APP-GROUPE-IV.md`, **152 portes, 876 fautes, 62 fichiers source**, rangés par POIDS (la somme des fautes des portes que chaque fichier tient), parce qu'un fichier ouvert une fois coûte moins que dix ouverts une fois chacun. Pour chaque élément : le fichier, la LIGNE CITÉE MOT POUR MOT telle qu'elle est aujourd'hui, la porte, **l'ancre proposée** et **l'identité à poser à côté**. **JE N'AI PAS TOUCHÉ `src/`** (vérifié : 0 fichier modifié sous `src/`). Les cinq plus lourds : `App.jsx` (15 portes, 146 fautes), `LnManagementView.jsx` (10, 104), `FuhrparkBereich.jsx` (10, 85), `LohnBereich.jsx` (12, 78), `MaterialVerfolgung.jsx` (8, 76). |
| 14.10.2026 07:22 | LE NOM N'EST PAS DE MOI, ET L'IDENTITÉ SE LIT DANS LE CODE | Le schéma est celui de K16 (`K16-ANKER-SCHEMA.md`) : **l'ancre est STABLE, l'identité est À CÔTÉ** — l'ancre nomme un champ ou un geste, jamais un indice, un chiffre, une date, un nom propre ni un mot traduit ; ce qui désigne l'objet vit dans un attribut voisin, et le joueur vise les deux ensemble. J'ai ajouté une règle que la mesure impose : **quand le code donne DÉJÀ sa clef, c'est elle qu'il faut porter**. React exige une `key` sur toute liste, et `key={box.key}` dit noir sur blanc par quoi la maison distingue ses cartes ; proposer un `data-…-id` neuf à côté inventerait une seconde identité, ce que le schéma interdit. L'outil la lit donc dans la ligne au lieu de la deviner. |
| 14.10.2026 07:22 | 44 % DE MES PROPRES CITATIONS ÉTAIENT PÉRIMÉES EN UN JOUR | J'ai REDATÉ chacune des citations `fichier:ligne` de mon registre sur la tête du jour, en rouvrant le fichier à la ligne : **111 montrent encore un élément, 127 ne montrent plus rien** (marquées ⚠ dans le brief). PLAN_TAG avait raison contre K16 : un numéro appartient à un arbre et se périme à chaque train. Les lignes mortes ne sont pas effacées — le FICHIER et la PORTE restent justes — mais le brief dit de retrouver l'élément par son NOM, pas par son rang. **49 citations de plus sont ÉCARTÉES parce qu'elles ne sont pas des demandes** : elles visent la boîte de question partagée (`Bestaetigen.jsx`, `.frage-box`/`.frage-voll`, que les recettes visent déjà par sa classe) ou une ligne qui porte DÉJÀ un `data-anker`. Les laisser aurait envoyé la fenêtre d'ancres poser ce qui est là. |
| 14.10.2026 07:22 | CE QUE J'AI ÉCRIT DANS LE BRIEF POUR QU'ON NE MESURE PAS CE TRAVAIL AU MAUVAIS CHIFFRE | **Poser une ancre ne rend AUCUN geste jouable** : le juge d'écran ne sait pas si une ancre existe dans l'app, il le dit lui-même ; c'est le GABARIT qui fait monter le thermomètre, et il est à moi. La fenêtre d'ancres verra donc zéro au compteur le jour de sa pose, et le gain tombera au coup d'après — qu'on ne le lise pas comme un lot à zéro. La preuve que la chaîne marche existe déjà : `rechte.schreibrechtSetzen`, 82 fautes, est tombée le 13.10 parce que l'app a posé une ancre (`b4c3025db`) et que le gabarit a suivi. Et j'ai redit les trois endroits où K16 dit de NE RIEN poser (les panneaux du Wochenplan sans croix ni Échap, `KontrolleVorbereiten` qui écrit au montage, les deux `aufgabe-panel-*` qui écrivent sans champ). |
| 14.10.2026 07:22 | BANC | `npx vitest run src/__tests__/lauf4/` → **code de sortie nu 1**, 88 fichiers verts, **1 seul rouge** : `joubar.test.js ④`, la même péremption d'ARTEFACT qu'aux étapes ③ et ④ (le catalogue a changé), déjà prouvée (`node joubar.mjs` EXIT 0 puis banc EXIT 0). `JOUBAR-TABELLE.json` reste au socle, non commité. `src/` : **0 fichier modifié**. |
| 14.10.2026 07:27 | RENDU | **Le socle a bougé sous moi pendant mon tour, et je redate avant d'affirmer.** `v2-socle` est passé de `93e776a0f` (train 60) à **`aae91088a`** (train 61, « la première suite complète verte de la campagne ») pendant les étapes ① à ⑤. Fusionné dans `lauf4-cet-reprise`, **sans aucun conflit**. Vérifié que le train 61 ne touche NI `scripts/v10/lauf4/ecran/`, NI le drehbuch, NI `kontrollen.mjs` — et rejoué plutôt que raisonné : juge **inchangé** (7 281 gestes, **3 837 jouables**, 220 à blanc, 2 055 à reprendre, 0 faute de schéma), partage par porte inchangé (560 dans la fenêtre, **120 écrites**, 20 par dessein, **375 à combler** ; V 47/143, IV 152/876, II 103/563, III 30/155, I 38/152, **VI 5/21**). **Toutes mes affirmations des étapes ① à ⑤ tiennent sur `aae91088a`.** Banc : code de sortie nu 1, 88 fichiers verts, le seul rouge est la péremption d'artefact de `joubar.test.js` déjà prouvée trois fois. `src/` : 0 fichier modifié par ma branche. |
| 14.10.2026 07:40 | RENDU | **Le rendu de K4 est POSÉ (train 62, `271759dd9`), et j'ai écrit le paquet qu'il débloque RÉELLEMENT : deux portes, mesurées geste par geste.** Signal de la coordination vérifié à la source avant d'agir (`0f234a4bf` est bien ancêtre du socle). Fusionné sans conflit. **① `lnPostfachRepository.erwartungZuruecknehmen` — ÉCRITE (+6 gestes)** : c'était LA SEULE PORTE DE LA FENÊTRE QUI N'ÉTAIT DANS AUCUN LOT, bloquée depuis le 13.10 faute de `datum` et `baustelleKey` ; K4 les a posés et le gabarit est la variante à un pas près de sa sœur `erwartungBestaetigen`. **② `durchfuehrungRepository.setzen` — mon gabarit PRÉ-POSÉ ET INERTE s'est allumé tout seul (+4 gestes)**, exactement comme mesuré ce matin sur sa branche : la prédiction s'est vérifiée au chiffre près, et les 3 gestes qu'il aurait cliqués de travers sont partis aux deux autres familles. Juge : **3 853 jouables** sur 7 282 (3 828 au socle sans ma branche), 220 à blanc, 2 039 à reprendre, 0 faute de schéma. Catalogue **122 familles**. |
| 14.10.2026 07:40 | ET LES 170 AUTRES N'ONT PAS BOUGÉ, LE CHIFFRE EST SEC | Le Drehbuch porte **1 070 valeurs de remplacement avant la pose, 1 070 après : aucune ne tombe.** Sur les 170 portes restantes de II/III/I, **zéro** en voit une seule remplacée. Le rendu de K4 a régénéré la sortie, re-tagué les destructrices, complété la prose des fiches et posé les deux clefs d'`erwartungZuruecknehmen` — **il n'a pas commencé le gros du groupe II**, qui est de remplacer les ids de remplacement par la valeur que l'écran montre. `PAQUET-II-III-I.md` est redaté sur cette tête et dit porte par porte ce qui manque. |
| 14.10.2026 07:40 | MON INSTRUMENT ÉTAIT AVEUGLE, ET ÇA A FAILLI ME COÛTER UNE PORTE | Ma première version de `_outils/fakten-manque.mjs` cherchait les VALEURS DE REMPLACEMENT et les CLEFS ABSENTES D'UNE VARIANTE « ok » par rapport à ses sœurs. Elle a rendu « 0 porte débloquée » — et elle avait tort : `erwartungZuruecknehmen` attendait `datum` et `baustelleKey`, qui n'étaient sur **AUCUNE** variante. **Un obstacle qui n'est sur aucune variante ne se voit pas en comparant les variantes entre elles.** Je l'ai trouvé par un relevé plus large (le diff de l'eingabe de chaque geste entre les deux arbres : 6 gestes changés, tous de cette porte, « + datum, baustelleKey »), puis j'ai appris à l'outil à le voir — il rend désormais « CLEF(S) AJOUTÉE(S) PAR LE RENDU COMPARÉ » et retrouve la porte seul. |
| 14.10.2026 07:40 | LA FENÊTRE D'ANCRES A CORRIGÉ MON REGISTRE, J'AI VÉRIFIÉ SA PREUVE ET J'EN TIRE UNE PORTE | Son relevé (`ANCRES-APP/00-LE-RELEVE-EST-PLUS-AVEUGLE-QUE-LE-JOUEUR.md`) montre que ma cause (iv) est bâtie sur un instrument plus aveugle que le joueur : `code-anker.mjs` ne lit ni `data-testid={…}` interpolé (52 dans src/) ni `data-geste` (10), que `selektorVon` vise pourtant. J'ai rouvert la source sur ses sept preuves : **elles tiennent toutes**. **`projekteRepository.katalogSetzen` EST DONC ÉCRITE (+6 gestes, 0 devenu fautif)** — son ancre existait (`data-anker={"projekte.preiskatalog." + katalogKunde.trim() + "." + c}`, ProjekteBereich.jsx:627) et se vise par `${eingabe.kunde}`/`${eingabe.code}`, des valeurs réelles ; j'écrivais « cellule de code sans ancre », c'était faux. |
| 14.10.2026 07:40 | MAIS « L'ANCRE EXISTE » NE VEUT PAS DIRE « LA PORTE EST LIBRE », ET J'AI MESURÉ AVANT DE LE DIRE | Des cinq portes que la fenêtre d'ancres déclare « FAUX (iv) », UNE SEULE était écrivable. Les quatre autres — `dateienRepository.fotoVerschieben`, `fotoWiederherstellen`, `statusEntfernen`, `datencenterRepository.unterlageAnfordern` — ont bien leur ancre, **et restent bloquées par une valeur de remplacement** (« foto-{fileId du fichier téléversé} », « md:<id du Dokument Typ 0 de m06> », une LISTE de deux remplacements). Leur cause passe donc de **(iv) à (ii)** : ce n'est plus du travail d'app, c'est du travail de K4, et elles quittent le brief des ancres pour le paquet de K4. `entscheidungRepository.statusSetzen` suit. Dire « cinq portes débloquées » aurait été faux de quatre cinquièmes. |
| 14.10.2026 07:40 | RENDU | **`GABARITS-EN-REVUE/ANCRES-APP-IV.md`** — le brief des ancres au chemin que la fenêtre d'ancres lit par fetch (j'ai retiré mon `ANCRES-APP-GROUPE-IV.md` du matin pour qu'il n'y ait qu'un fichier). **146 portes, 839 fautes, 60 fichiers source**, dont **35 portes (182 fautes) n'ont QUE (iv)** et s'écrivent le jour même où leur ancre est posée. Citations REDATÉES en rouvrant chaque fichier : **109 montrent encore un élément, 122 non** (53 % périmées en un jour), **48 écartées** parce qu'elles ne sont pas des demandes. Et j'y écris ce que je n'ai PAS fait : je n'ai pas redaté les 146 une par une — cinq des sept que la fenêtre a vérifiées étaient fausses, donc toute porte (iv) doit être redatée avant qu'on y touche. |
| 14.10.2026 07:40 | ÉTAT DES GROUPES, SUR `271759dd9` | 560 portes dans la fenêtre · **122 écrites** · 20 par dessein · **373 à combler**. V 47/143 · **IV 146/839** · **II 107/588** · III 30/151 · I 38/152 · **VI 5/21**. IV baisse de 6 et II monte de 5 : ce n'est pas du travail qui disparaît, c'est du travail qui change de main. Banc : `npx vitest run src/__tests__/lauf4/` → **code de sortie nu 1**, 88 fichiers verts, le seul rouge est la péremption d'artefact de `joubar.test.js`, prouvée quatre fois ; `JOUBAR-TABELLE.json` reste au socle, non commité. `src/` : **0 fichier modifié**. |
| 14.10.2026 07:52 | BLOQUÉ (fait à vérifier par la coordination) | **LE TRAIN 63 N'EST PAS À ORIGIN, ET JE N'AI PAS AGI SUR SA PAROLE.** Le signal dit « tes étapes 3 à 5 entrent au train 63 » et « lauf4-ancres-app au socle au train 63 ». Vérifié à la source, trois fois en vingt minutes : `origin/v2-socle` est à **`271759dd9` (train 62)**, mes étapes ③④⑤ n'y sont PAS, et `lauf4-ancres-app` est en avance de 8 commits dessus. Je n'en conclus pas que le train 63 n'existe pas — il est peut-être en cours chez le poseur — mais je ne pouvais pas poser de gabarit contre des ancres absentes du socle, et j'ai donc préparé au lieu de poser. **Merci de confirmer la tête réelle quand le train 63 est poussé.** |
| 14.10.2026 07:52 | RENDU | **Réponse mesurée aux sept paquets de la fenêtre « Ancres d'app » : `GABARITS-EN-REVUE/ANCRES-APP-REPONSE.md`.** Le fait principal, et il change ce qu'elle doit faire ensuite : **une ancre posée ne suffit pas si le geste ne sait pas la viser.** Son idiome est le bon (`data-id` pris sur la clef React, à côté de l'ancre existante), mais `data-id={e.sid}` ne se vise que si le geste porte le VRAI sid. Sur les dix portes servies que j'ai mesurées, **cinq portent un id réel et deviennent écrivables le jour où ses ancres sont au socle** (les quatre `rueckRepository` et `chatRepository.archivieren`) ; **cinq portent une valeur de remplacement et restent bloquées** (les trois `ln-postfach`, `dateienRepository.statusSetzen`, `fotoLoeschen`) — leur cause reste (ii), elles attendent K4 et non l'app. |
| 14.10.2026 07:52 | ET LA DEMANDE À K4 POUR LES TROIS D'`ln-postfach` EST PROUVÉE PAR PRÉCÉDENT | Ce n'est pas une demande en l'air : **K4 l'a déjà faite pour la porte voisine au train 62.** `datum` + `baustelleKey` sur `erwartungZuruecknehmen` ont suffi à l'écrire le jour même, parce que le gabarit n'a alors plus besoin du sid — il trouve la rangée par le filtre de date et le nom de chantier RENDU, et le sid vient de la rangée cliquée. `ausnahmeSetzen` et `ausnahmeZuruecknehmen` vivent dans **la même rangée `.lnp-erwartung`** (LnPostfach.jsx:1012, boutons :1041 et :1046). Les mêmes deux clefs sur ces deux portes, et leurs gabarits s'écrivent sans rien inventer. |
| 14.10.2026 07:52 | RENDU | **Quatre gabarits PRÊTS, mesurés, et délibérément HORS du catalogue : `GABARITS-EN-REVUE/PRETS-ANCRES/`.** Mesuré sur la branche d'ancres elle-même : **jouables 3 843 → 3 864, +21, 0 DEVENU FAUTIF.** Ils n'entrent au catalogue que le jour où ces ancres sont au socle — **le juge ne vérifie PAS qu'une ancre existe dans l'app**, donc les poser maintenant fabriquerait un faux vert de 21 gestes qui se lirait comme un gain. L'astuce de l'inertie qui a marché pour `durchfuehrung-setzen-nicht-durchgefuehrt` (famille sans `toren`) n'est pas disponible ici : ces quatre déclarent des `toren` et s'appliqueraient tout de suite. Le LISEZ-MOI du dossier donne la commande du jour J, avec le test d'ancêtre qui la conditionne. |
| 14.10.2026 07:52 | TROIS DES QUATRE RECETTES DU PAQUET « bestaetigung » ÉTAIENT INCOMPLÈTES | Dit sans reproche — c'est le défaut le plus coûteux de la campagne parce qu'il produit un VERT, et c'est exactement celui que S2 avait trouvé dans les cinq recettes du 09.12. Les recettes s'arrêtent au clic, or trois des quatre boutons n'écrivent rien au clic : ils ouvrent une question et la porte n'est appelée qu'après. `validieren` (`validiere(r)`, UnbestaetigtBoard.jsx:332-340) et `zuruecknehmen` (`nimmZurueck(r)`, :393-401) : il manque `bestaetige`. `verwerfen` : la boîte exige un motif (`pflicht: true, mehrzeilig: true`, :374), son OK reste ÉTEINT tant que `textarea.frage-voll` est vide — `bestaetige` seul ne passe pas. `fallErledigt` était la seule juste (:717-719). Corrigées dans mes quatre gabarits, avec en plus le pas de semaine que la règle 5 quater impose à deux d'entre elles (`rueckmeldungZuruecknehmen` passe le `week` DU COMPOSANT à la porte, :404-405). |
| 14.10.2026 07:52 | DEUX INSTRUMENTS CONSTRUITS CONTRE L'AVERTISSEMENT DE K7, DEUX ÉCHECS, ET JE LES PUBLIE PLUTÔT QUE LEUR BRUIT | K7 nomme trois angles morts (baril de ré-exports, onglets `ma/…` rabattus, `faul(() => import(…))`) ; la fenêtre d'ancres en a prouvé un quatrième. **① Chercher une ancre à portée de l'appel** rendait « 37 portes ont une prise » — faux des deux côtés : `distanzRepository.setzen` rendait 26 prises qui étaient les ancres de sections VOISINES d'`App.jsx`, et `chatRepository.nachrichtZuruecknehmen` rendait « aucun appelant » alors qu'elle est appelée par `src/modules/chat/hooks.js:62`, un HOOK — **mon outil reproduisait l'angle mort (a) de K7 dans l'instrument censé le mesurer**. Publié, il aurait fait sauter des trous réels à la fenêtre d'ancres : pire que le doublon qu'il devait éviter. Jeté. **② Chercher l'écriture aveugle dans le fichier cité** : gardé parce qu'étroit, mais il rend 10 portes dont les deux vérifiées sont des faux positifs (ma note citait déjà les `data-geste` ; les `data-testid` étaient sur d'autres rangées). **Je ne peux donc pas certifier mes 146 (iv) une par une, et `ANCRES-APP-IV.md` porte désormais cette réserve EN TÊTE.** |
| 14.10.2026 07:52 | BANC | `npx vitest run src/__tests__/lauf4/` → **code de sortie nu 1**, 88 fichiers verts, **1 seul rouge** : `joubar.test.js ④`, la péremption d'artefact prouvée cinq fois. Juge : 7 282 gestes, **3 853 jouables**, 220 à blanc, 2 039 à reprendre, 0 faute de schéma — inchangé, car le sas `PRETS-ANCRES/` n'est pas lu par le juge et c'est ce qu'il fallait vérifier. `src/` : **0 fichier modifié**. |
| 14.10.2026 08:05 | RÉSOLU — MON BLOQUÉ EST TRANCHÉ, ET J'ADOPTE | La coordination a tranché la question que je posais depuis ce matin : **la règle du seul écrivain du catalogue TIENT, et les trois gabarits de K6A sont ADOPTÉS PAR MOI.** Son motif, que je fais mien parce qu'il est juste : la règle existe pour garantir une relecture ancre par ancre et une mesure au juge ; cette relecture a été faite, ils tiennent, ils valent +98 gestes — les retirer détruirait exactement ce que la règle protège. Pour la suite : **aucun autre écrivain**. La ligne BLOQUÉ du matin est close. |
| 14.10.2026 08:05 | RENDU | **ADOPTER N'EST PAS ACCEPTER : j'ai durci les trois, et la mesure dit que ça ne coûte rien.** `regress.mjs` : **3 853 → 3 853 jouables, 0 DEVENU FAUTIF, 0 faute nouvelle** — un durcissement qui ferme deux trous sans perdre un geste. ① `rz-rechte-schreibrecht-setzen` : **il manquait la garde d'état d'une BASCULE.** Un clic inverse la case ; sans `lies`/`zustand` avant, un clic sur une case DÉJÀ dans l'état visé écrit l'INVERSE du geste, en silence et dans le monde du test. Les gestes portent `eingabe.vorher` (« checked » / « unchecked »), les deux mots sont au vocabulaire du juge (`seite.mjs:318-321`), et ce n'est pas mon invention : c'est l'usage POUR LEQUEL K9 a construit la résolution de `zustand` le 12.10, son commentaire le dit mot pour mot (`schritte.mjs:66-69`). ② `rz-abschluss-oeffnen` : **le premier pas attendait la mauvaise ancre** — `lohn-abschluss-schliessen`, le bouton qui FERME le mois et n'est rendu que si `pruefung.bereit` (`MonatsAbschluss.jsx:313`), alors qu'on ne rouvre que ce qui est CLOS. L'attente porte désormais sur « Monat wieder öffnen » (:420-421). Sélecteurs précisés en plus : `button.btn-ghost.sm`, parce que `:has-text("Öffnen")` est une sous-chaîne INSENSIBLE À LA CASSE qui attrape aussi « Monat wieder öffnen ». ③ `rz-verwaltung-dokumenttypen-montage` : juste, inchangé, citations redatées. |
| 14.10.2026 08:05 | LES CITATIONS DE K6A AVAIENT TOUTES BOUGÉ EN UN JOUR | Redatées sur `271759dd9` : la section `<Sec anker="stammdaten.schreibrechte">` est à `App.jsx:19139` et la case à `:19157` (K6A citait 18942 et 18960) ; le `useEffect` de verwaltung est à `:194-196` et `verwaltung.uebersicht` à `:538` (il citait « même montage que personalakteTrennen ligne 148 », qui est aujourd'hui `:201`). Le registre porte désormais leur PROVENANCE (K6A, `435f7c13f`, train 56) et ma relecture avec sa tête, pour qu'adopter n'efface pas qui a écrit. |
| 14.10.2026 08:05 | RENDU | **`LOTS.md` : la mention « à ne pas toucher » de `rechte.schreibrechtSetzen` est RETIRÉE, et sa raison redatée plutôt que recopiée.** Elle tenait sur deux manques, les DEUX sont comblés et je les ai vérifiés un par un : ① l'ANCRE D'APP attendue de K14 est posée depuis `b4c3025db` ; ② la CELLULE DANS L'EINGABE attendue de K4 est là — les six gestes jouables portent `zelle` ET `vorher`, relevé geste par geste. La porte est écrite, comptée, son gabarit adopté et durci : il ne reste rien sur elle. |
| 14.10.2026 08:05 | UN DURCISSEMENT QUE JE NE FAIS PAS SEUL, ET QUE JE NOMME | Les gestes d'`abschlussRepository.oeffnen` portent `monat` (2026-10, 2026-11) et le gabarit ne RÈGLE PAS le mois — la règle 5 quater le demanderait. Je ne l'ajoute pas de ma seule main parce que sa sœur `rz-abschluss-schliessen`, au catalogue depuis le 12.10 et qui n'est PAS de K6A, ne le fait pas non plus : changer les deux est une décision de FAMILLE, pas le durcissement d'un gabarit. Écrit au registre comme durcissement à instruire. |
| 14.10.2026 08:05 | BANC | `npx vitest run src/__tests__/lauf4/` → **code de sortie nu 1**, 88 fichiers verts, **1 seul rouge** : `joubar.test.js ④`, péremption d'artefact — la coordination confirme que la chaîne la régénère à la pose et que j'ai raison de ne pas commiter `JOUBAR-TABELLE.json`. Juge : 7 282 gestes, **3 853 jouables**, 220 à blanc, 2 039 à reprendre, 0 faute de schéma. 560 portes, **122 écrites**, 20 par dessein, 373 à combler. `src/` : **0 fichier modifié**. |
| 14.10.2026 08:20 | RENDU | **Les paquets 1 et 2 du groupe II de K4 : six portes gagnent leur clef, QUATRE sont écrites, DEUX ne le sont pas — et c'est la mesure qui tranche, pas l'annonce.** J'ai rejoué le chiffre avec mon propre instrument avant d'écrire une ligne (`_outils/fakten-manque.mjs`, socle `--contre` `lauf4-k4-reprise` `e6dcf7217`) : **6 portes voient une clef s'ajouter**, exactement celles annoncées et exactement ces clefs. Les quatre gabarits sont écrits, relus ancre par ancre et mesurés ENSEMBLE sur sa branche : **jouables 3 853 → 3 872, +19, 0 DEVENU FAUTIF**. Ils attendent au sas `GABARITS-EN-REVUE/PRETS-K4/`, pas au catalogue : ces paquets ne sont pas au socle `271759dd9`, et un gabarit entre le jour où ce dont il dépend est au socle, pas le jour où c'est annoncé. |
| 14.10.2026 08:20 | LES DEUX QUI NE PASSENT PAS, ET `mitarbeiterId` EST LA RAISON | `dokumentWiederherstellen` et `dokumentEndgueltigLoeschen` visent la liste `archiviert`, qui est **FILTRÉE PAR LE MITARBEITER SÉLECTIONNÉ** (`VerwaltungBereich.jsx:890-893`) : il faut d'abord choisir l'homme, et c'est exactement pour cela que K4 a ajouté `mitarbeiterId`. Mais la rangée qui le choisit (`:560`) porte `data-anker="verwaltung.uebersicht.zeile"` — **la même sur chaque rangée, sans `data-id`** — et ce qu'elle REND est le NOM (`👤 {ma.name}`, :569). « m15 » ne désigne rien à l'écran. **DEUX LEVÉES POSSIBLES, UNE SEULE SUFFIT, et je ne choisis pas à la place de ceux dont c'est le métier** : que K4 porte aussi `mitarbeiterName` (le même correctif qu'il vient de faire pour les quatre autres), OU qu'un `data-id={ma.id}` soit posé à côté de cette ancre (l'idiome des sept paquets de la fenêtre d'ancres). Les deux sont au registre, avec la recette qui s'écrit le jour même. |
| 14.10.2026 08:20 | CE QUE LA NOTE DE K4 M'A ÉPARGNÉ, ET QUE JE CONFIRME | Il écrit que l'id RESTE en prose parce que `RueckwegKnopf` le prend **sur la ligne** (`onGrund={(g) => vw.<porte>({ id: <objet>.id, … })}`, VerwaltungBereich.jsx:847/:1324/:2265), jamais depuis l'eingabe — donc `braucht` = la clef visible + `grund`, sans `id`. Vérifié dans la source et appliqué : c'est le montage d'`erwartungBestaetigen`, et sans sa note j'aurais pu lire l'id de remplacement comme un blocage et laisser ces quatre portes au mur. **Un relevé qui dit POURQUOI une valeur reste en prose vaut mieux qu'une valeur de plus.** |
| 14.10.2026 08:20 | DEUX PIÈGES DE SÉLECTEUR FERMÉS EN ÉCRIVANT | ① Les deux boutons du Papierkorb des types vivent dans **la MÊME rangée** (« ↩ Wiederherstellen » :840, « 🗑 Endgültig löschen » :848) : viser « le premier bouton visible » de la rangée aurait restauré au lieu de détruire, ou l'inverse. Je les sépare par le préfixe de leur `data-testid` (`^=`), pas par l'id complet — l'id de l'eingabe est un remplacement, c'est la RANGÉE qui cible et le préfixe qui distingue. ② Les deux corbeilles sont dans un `<details>` REPLIÉ par défaut : sans le pas qui l'ouvre, la rangée n'est pas visible et le clic échoue. |
| 14.10.2026 08:20 | LES REFUS GAGNÉS, ET CE QUI LES PROUVE | Des 19 gestes gagnés, 8 attendent « ok » et 11 un refus ; je nomme leur preuve pour qu'un vert se lise contre la bonne. **`monat-zu` : refus VRAI de la porte** — elle refuse sur un mois clos, le commentaire de `RueckwegKnopf` le dit en toutes lettres. **`ohne-grund`/`ohne-g0`** : le bouton OK reste ÉTEINT tant que le motif est vide (`pflicht: true`) — l'app refuse bien, mais la preuve est celle de l'écran. **`recht-entzogen`/`falscher-akteur`** : `RueckwegKnopf` rend `null` si `!darf` (:47), le bouton n'est pas rendu du tout — classe WRONG ACTOR, que le brief me dit de laisser. |
| 14.10.2026 08:20 | BANC | `npx vitest run src/__tests__/lauf4/` → **code de sortie nu 1**, 88 fichiers verts, **1 seul rouge** : `joubar.test.js ④`, péremption d'artefact. Juge au socle : 7 282 gestes, **3 853 jouables**, 220 à blanc, 0 faute de schéma — **inchangé, et c'est ce qu'il fallait vérifier** : les deux sas (`PRETS-ANCRES/`, `PRETS-K4/`) ne sont pas lus par le juge. En attente au sas : **+21 le jour des ancres, +19 le jour des clefs de K4**. `src/` : 0 fichier modifié. |
| 14.10.2026 08:30 | RENDU | **TRAIN 63 POSÉ, TEST D'ANCÊTRE PASSÉ, LES QUATRE DU SAS SONT AU CATALOGUE.** `v2-socle` = **`560baa328`**, et j'ai vérifié à la source avant de poser : `e8034985d` (les sept paquets d'ancres), `0c812c997` (la correction de pose du `data-id` de `lohn-freigeben`) et mes étapes ③④⑤ sont ancêtres du socle ; les quatre `data-anker="bestaetigung.*"` sont dans l'arbre fusionné. Les quatre gabarits `rueckRepository` sortent du sas et entrent au catalogue : **jouables 3 853 → 3 874, +21, 0 DEVENU FAUTIF** — **exactement le chiffre prédit sur la branche d'ancres**. Deuxième fois que le pré-positionnement tombe au geste près, après `durchfuehrung-setzen-nicht-durchgefuehrt`. Le dossier `PRETS-ANCRES/` est supprimé : son contenu est au catalogue, et un sas vide qui reste est un sas qui ment. |
| 14.10.2026 08:30 | RENDU | **La famille `abschluss`, corrigée EN UN MOUVEMENT, comme la coordination l'a demandé.** `rz-abschluss-oeffnen` (adopté de K6A) et `rz-abschluss-schliessen` (au catalogue depuis le 12.10, **PAS** de K6A) avaient le MÊME manque : l'écran `lohnmonat` porte un mois, les gestes portent `eingabe.monat`, aucun des deux ne s'en occupait — un geste de novembre pouvait fermer ou rouvrir octobre. **Le manque n'était donc pas importé avec les gabarits adoptés : il était déjà chez nous**, et c'est la raison pour laquelle il fallait prendre les deux. Mesuré : **3 874 → 3 874, 0 DEVENU FAUTIF** — la correction ne coûte aucun geste. |
| 14.10.2026 08:30 | CE QUE JE N'AI PAS PU FAIRE, ET QUE JE DIS AU LIEU DE L'INVENTER | **Je ne peux pas RÉGLER le mois.** Le sélecteur de `lohnmonat` est un **PAGER** — deux boutons `‹` et `›` qui avancent d'un mois (`src/legacy/App.jsx:16537-16540`), sans champ ni saut direct. L'atteindre demanderait de COMPTER des clics, et le DSL interpole, il ne transforme pas : c'est la définition même de la cause (i). Écrire un pas qui prétendrait le régler aurait été un mensonge. **CE QUE J'AI FAIT À LA PLACE : REFUSER LE MAUVAIS MOIS.** Le pager rend `<span className="mp-l" title={mk}>` (:16538) où `mk` est la clef brute « YYYY-MM » (:16167) — exactement la forme d'`eingabe.monat`. Les deux gabarits commencent par une LECTURE de présence sur un sélecteur qui porte le mois du geste : écran sur un autre mois → l'élément n'existe pas → le geste échoue FRANCHEMENT. **Ce n'est pas la règle 5 quater satisfaite, c'est son garde-fou : un rouge honnête à la place d'un faux vert.** La levée complète reste une demande à l'app, et c'est le levier le moins cher du groupe IV : un sélecteur de mois à SAUT DIRECT, qui débloquerait aussi `lohnRepository.freigeben`, `befundRepository.befundAnlegen` et `lohnExportRepository.hinterlegen`. |
| 14.10.2026 08:30 | ÉTAT SUR `560baa328` | Juge : 7 282 gestes, **3 874 jouables** (3 841 au socle sans ma branche), 220 à blanc, 2 018 à reprendre, **0 faute de schéma**. Catalogue **126 familles**. 560 portes · **126 écrites** · 20 par dessein · **369 à combler** : V 47/143 · **IV 142/816** · II 107/588 · III 30/151 · I 38/152 · VI 5/21. IV baisse encore de 4 par les ancres posées. **Reste au sas `PRETS-K4/` : +19 le jour où les clefs de K4 sont au socle.** Banc : code de sortie nu 1, 88 fichiers verts, 1 rouge (`joubar.test.js`, péremption d'artefact). `src/` : **0 fichier modifié**. |
| 14.10.2026 08:45 | RENDU | **L'AUDIT DU `bestaetige` : TOUT LE CATALOGUE RELU, ET IL EST SAIN.** La fenêtre d'ancres a trouvé **neuf** de ses 31 recettes qui s'arrêtaient trop tôt — plus large que les trois que j'avais relevées dans son seul paquet. J'ai vérifié le mécanisme dans la source avant tout : `bestaetigen()` (`ecran/spielen.mjs:268-281`) ne remplit QUE le champ du MOT à recopier, qu'il vise par son placeholder ; **il ne remplit JAMAIS le motif**, et sur un OK éteint il rend « bouton de validation fermé ». Un gabarit qui s'arrête au `bestaetige` devant une boîte à motif obligatoire est donc compté VERT sans toucher la porte. **J'ai relu mes 126 gabarits sur cet axe : 26 jouent un `bestaetige`, 21 remplissent la boîte avant, et les 5 autres n'ont rien à y mettre — vérifié une par une dans la source.** Le plus fin est `lnManagementRepository.ablehnen` : sa boîte n'exige un motif QUE si la note du panneau est vide (`LnManagementView.jsx:380,391-392`), et le gabarit remplit cette note avant de cliquer — il est sophistiqué, pas incomplet. Rien à corriger, et c'est un résultat qu'il fallait MESURER pour pouvoir le dire. |
| 14.10.2026 08:45 | RENDU | **L'annexe demandée : `GABARITS-EN-REVUE/ANNEXE-K4-HORS-170.md`.** Mon `paquet-ii-iii-i.json` fige les 170 portes de II/III/I et mon instrument ne mesurait QUE celles-là : les portes servies hors de ce périmètre lui étaient invisibles — pas parce qu'elles n'étaient pas servies, mais parce que je ne les regardais pas. **Je n'ai pas repris la liste qu'on m'a nommée : j'ai mesuré LES 369 PORTES À COMBLER contre la branche de K4**, parce qu'un périmètre choisi à la main manque ce qu'il ne regarde pas. **Résultat : 10 portes servies — 7 dans les 170, 3 à l'annexe.** L'annexe reste NOMMÉE et à part : verser d'autres groupes dans les 170 ferait perdre son sens à un compte cité partout, et un nombre qui change de définition en route est une entrée qui n'est pas une valeur. |
| 14.10.2026 08:45 | TROIS DES SIX PORTES QU'ON M'AVAIT NOMMÉES NE SONT PAS SERVIES, ET JE L'AI VÉRIFIÉ À LA MAIN | La liste reçue en nommait six hors des 170 ; la mesure en trouve **trois**. J'ai rouvert les trois autres dans le Drehbuch de sa branche plutôt que de les inscrire sur parole : `prioritaetSetzen` porte toujours « {id de la tâche de la file…} », `dateienRepository.statusSetzen` toujours « foto:{fileId de la photo du 29.11} », `fotoLoeschen` toujours « foto-{fileId du fichier téléversé} ». Ce n'est pas un reproche — elles sont sans doute dans sa file — mais les porter comme servies aurait fait écrire trois gabarits visant une valeur qui ne désigne rien. |
| 14.10.2026 08:45 | RENDU | **MA DEMANDE ③ EST SERVIE, ET C'ÉTAIT LA BONNE : quatre gabarits de plus au sas.** J'avais écrit que les deux portes d'Ausnahme n'étaient PAS débloquées par l'ancre posée sur elles (leur `sid` reste un remplacement) et que la levée était « les deux mêmes clefs que K4 vient de poser sur leur voisine de rangée » — prouvée par précédent. **K4 les a posées.** Avec `dokumentTypLoeschen` (`name`) et `projekteRepository.loeschen` (`titel`, `pnr`), les quatre sont écrites et mesurées avec les quatre premières : **jouables 3 874 → 3 889, +15, 0 DEVENU FAUTIF**. Les six gestes des deux Ausnahme attendent TOUS « ok » — aucune question de faux vert sur ce lot. Tout est au sas `PRETS-K4/` : ces clefs sont sur `lauf4-k4-reprise`, pas au socle. |
| 14.10.2026 08:45 | CE QUE J'ATTENDS, ET DE QUI | ① La tête du train 64 (mes commits jusqu'à `5b3dac5b9`, K4 paquets 1-3, les ancres jusqu'à `be6f050d9`) — déclencheur du reste de `PRETS-ANCRES/` pour les ancres posées depuis. ② La tête du train qui portera les paquets de K4 — déclencheur des **huit** gabarits de `PRETS-K4/` (+19 puis +15 mesurés sur sa branche). ③ `mitarbeiterName` sur `dokumentWiederherstellen` / `dokumentEndgueltigLoeschen` : la coordination a tranché (a), et au dernier relevé (`e4beee3c5`) sa branche ne le porte pas encore — leurs gabarits s'écriront le jour où elle le porte. |
| 14.10.2026 08:45 | BANC | `npx vitest run src/__tests__/lauf4/` → **code de sortie nu 1**, 88 fichiers verts, **1 seul rouge** : `joubar.test.js ④`, péremption d'artefact. Juge au socle : 7 282 gestes, **3 874 jouables**, 220 à blanc, 0 faute de schéma — **inchangé, et c'est ce qu'il fallait vérifier** : le sas n'est pas lu par le juge. Catalogue 126 familles. `src/` : **0 fichier modifié**. |
| 14.10.2026 08:55 | RENDU | **LE PAGER EST-IL LE SEUL OBSTACLE ? MESURÉ, LES CINQ : OUI.** La coordination pèse deux formes du levier — **(a)** un sélecteur de mois à saut direct dans l'app, **(b)** un pas du DSL « cliquer jusqu'à ce que », borné, sans toucher l'app — et demande si (b) suffirait porte par porte. **`abschlussRepository.schliessen` et `oeffnen` : OUI**, leur `eingabe` ne porte que `monat` comme valeur d'écran, le reste est fabriqué par l'app ou déjà rempli par le gabarit. **`lohnRepository.freigeben` : OUI, et c'est la plus nette — l'autre moitié de son obstacle est TOMBÉE au train 63** : l'ancre `lohn-freigeben` porte désormais `data-id={lohnMaId(sd, A.name)}` (`LohnBereich.jsx:1197-1200`) et `lohnMaId` rend l'IDENTIFIANT du vivant (`:150`), soit exactement `eingabe.mitarbeiterId`. **`lohnExportRepository.hinterlegen` : OUI**, la chaîne du bouton DATEV est complète et la `pruefsumme` est fabriquée par l'app. **`befundRepository.befundAnlegen` : OUI avec une réserve nommée** — `vorherWert` vient aussi de la période, mais il la SUIT, il n'est pas un second réglage ; il vaut `zeile ? zeile.gewinn : null`, donc il suppose que la période réglée RENDE la ligne, et sinon le geste échoue franchement. |
| 14.10.2026 08:55 | CE QUE J'AJOUTE À LA DÉCISION, PARCE QUE JE L'AI MESURÉ EN CHEMIN | **(b) a deux avantages que (a) n'a pas, et un risque.** Il ne demande aucune décision de production ; et il vaut AUSSI pour le PeriodSwitch de `StatistikBereich` (`:194-200`, les mêmes flèches pas-à-pas) et pour les pagers de SEMAINE — c'est-à-dire pour des obstacles que je n'ai pas encore comptés, donc son rendement est supérieur à ces cinq portes. Le risque est sa BORNE : un « cliquer jusqu'à » non borné tournerait sans fin sur un mois absent de la liste ; borné, il échoue franchement, ce qui est le comportement voulu. |
| 14.10.2026 08:55 | RENDU | **La ligne du registre que la coordination a dictée est écrite** : « règle 5 quater — GARDE-FOU, PAS RÉGLAGE ; cause (i) tant que le mois ne se règle pas ». Les deux gabarits `abschluss` restent au catalogue avec ce statut, et le tableau de décision des cinq portes est au registre, sous la section de la famille. |
| 14.10.2026 08:55 | TROIS VÉRIFICATIONS DEMANDÉES, TROIS RÉPONSES COURTES | ① **La clef corrigée du Tankbeleg ne me concerne pas** : aucun gabarit du catalogue ni du sas ne vise `ln.tankbeleg-*` (vérifié par grep sur les 126 + les 8 du sas). Rien à refaire. ② **Les quatre noms K16 écartés : d'accord, et c'est ma propre règle qui le dit** — un second nom à côté d'une ancre existante est le doublon que j'interdis ; mes gabarits s'écriront sur `kasten.person-loeschen` + `data-kasten`/`data-zeile` et sur `ankerName="kasten-adresse"`. C'est écrit en tête d'`ANCRES-APP-IV.md`. ③ Cela découvre une **SIXIÈME écriture invisible au relevé** (`ankerName=`, un PROP rendu en `data-anker`) : mon outil la lisait déjà, ce qui ne le rend pas fiable pour autant — la réserve en tête du brief reste. |
| 14.10.2026 08:55 | BANC | `npx vitest run src/__tests__/lauf4/` → **code de sortie nu 1**, 88 fichiers verts, 1 rouge (`joubar.test.js`, péremption d'artefact). Juge : 7 282 gestes, **3 874 jouables**, 0 faute de schéma. `src/` : **0 fichier modifié**. En attente au sas : les huit de `PRETS-K4/` (+19 puis +15 mesurés sur la branche de K4). |
| 14.10.2026 11:30 | RENDU | **LES HUIT DU SAS SONT AU CATALOGUE — PAS CINQ — ET C'EST LE TEST D'ANCÊTRE QUI LE DIT, PAS LE MESSAGE.** La coordination m'annonçait CINQ déclencheurs au train 64 (`27ed65415`), les trois du paquet 4 de K4 restant au train suivant. J'ai fetché avant d'agir : le socle est **`201fc8557` (TRAIN 65)**, et son message, mis en file 2 h 39 plus tôt, parlait d'un train déjà dépassé. Le train 65 a fondu la branche de K4 EN ENTIER (`eddb9c90e`), donc `0daebb0c0` — paquet 4 compris — **est ancêtre du socle**, vérifié par `git merge-base --is-ancestor`. Les huit entrent ensemble. Mesuré un par un puis tous ensemble : **3 874 → 3 908 jouables, +34, 0 DEVENU FAUTIF** — exactement les +19 puis +15 prédits sur la branche de K4. Les huit portes tombent à **0 faute**. `PRETS-K4/` est supprimé : un sas vide qui reste est un sas qui ment. |
| 14.10.2026 11:30 | RENDU | **UNE NEUVIÈME PORTE QUE PERSONNE NE M'AVAIT ANNONCÉE : `lohnRepository.vmaRegelSetzen` (+5, 0 devenu fautif).** Je ne l'ai pas trouvée dans un message mais en REDATANT mes propres demandes d'ancres contre le socle. La fenêtre d'ancres a posé les CINQ prises de la section VMA (`modus`, `satz`, `schwelle`, `gueltigAb`, `speichern`) et la porte, rangée en (iv) pour « aucun champ ne porte d'ancre », s'écrit en entier. **Relue ancre par ancre avant d'écrire, et un faux vert évité en chemin** : `lohn.vma.modus` est une JosanWahl, PAS un select natif — j'ai vérifié des deux côtés que le composant dérive son ancre du `data-anker` reçu (`JosanWahl.jsx:88`) et pose sa feuille en `<ancre>.blatt` (l.212), ce qu'attend exactement `waehlen()` (`ecran/seite.mjs:686`). Un `waehle` sur une fausse liste aurait été compté vert sans jamais toucher la porte. **La variante `gf|veraltet` n'est PAS gagnée, et c'est voulu** : elle ne porte que `regel.schwelle` ; un gabarit qui ne remplirait que ce champ laisserait les trois autres à la valeur de l'écran et écrirait autre chose que son geste. Je l'ai écrit dans l'anmerkung AVANT de mesurer, et la mesure l'a confirmé. |
| 14.10.2026 11:30 | RENDU | **LA DETTE QUE CE BRIEF PORTAIT EST PAYÉE : LES 109 CITATIONS VIVANTES SONT REDATÉES.** J'avais écrit en tête d'`ANCRES-APP-IV.md` « je n'ai pas redaté les 146 une par une, et je ne le présente pas comme fait ». C'est fait pour les 109 qui montraient encore un élément. **98 tiennent · 2 SERVIES DEPUIS · 1 FAUSSE DÈS L'ORIGINE · 8 à retrouver par leur nom.** Et le résultat redit la leçon du brief : **des trois portes dont l'ancre existe, UNE SEULE était écrivable.** `vmaRegelSetzen` est écrite ; `lohnRepository.konfigSetzen` a son ancre mais reste fermée et passe de **(iv) à (ii)** — la case INVERSE l'état et l'eingabe ne donne que l'état VOULU APRÈS, jamais l'état AVANT ; `dokumentAblage.korrigieren` portait son ancre DEPUIS TOUJOURS. |
| 14.10.2026 11:30 | MON PROPRE FILTRE AVAIT UN ANGLE MORT, ET JE LE NOMME | Les « 48 écartées » de mon brief devaient retirer les lignes portant déjà un `data-anker`. Elles en ont laissé passer au moins une : pour `dokumentAblage.korrigieren`, l'ancre est à la ligne **188** et ma citation disait **186** — **mon filtre ne lisait que la ligne citée, jamais la balise ouvrante entière.** Poser le nom que je proposais aurait fait le DOUBLON que ma propre règle interdit. Ce qu'il faut là n'est pas une ancre mais l'IDENTITÉ À CÔTÉ (`data-feld`), au schéma K16. |
| 14.10.2026 11:30 | TROISIÈME FORME D'UN INSTRUMENT, APRÈS DEUX ÉCHECS, ET SES DEUX ERREURS SONT ÉCRITES DANS SON EN-TÊTE | `_outils/demande-fausse.mjs` compare **DEUX ARBRES à la même ligne** (`271759dd9` contre `201fc8557`) et ne rend un verdict que si c'est reconnaissablement le même élément. Ses deux premiers jets étaient faux et je les ai attrapés en vérifiant à la main AVANT de publier : ① il lisait l'arbre d'aujourd'hui avec les numéros datés du brief — un numéro appartient à un arbre, et neuf « fausses demandes » n'étaient que des lignes où vit désormais un autre élément ; ② sa regexp de prop (`anker=`) matchait `data-anker=`, le tiret faisant frontière de mot. **Il répond à une question ÉTROITE** (« cet élément-ci porte-t-il une prise ? »), pas à la question large qui a fait échouer mes deux premiers outils — et il ne distingue pas une demande d'ANCRE d'une demande d'IDENTITÉ : les trois verdicts, je les ai tranchés à la main. |
| 14.10.2026 11:30 | BANC | `npx vitest run src/__tests__/lauf4/` → **code de sortie nu 1**, 91 fichiers verts, 1 ignoré, **1 seul rouge** : `joubar.test.js ④`, péremption d'artefact — **reprouvé une sixième fois sur ce socle neuf** : `node scripts/v10/lauf4/joubar.mjs` → **code nu 0**, puis `npx vitest run src/__tests__/lauf4/joubar.test.js` → **code nu 0**. Je ne commets toujours pas `JOUBAR-TABELLE.json`. Juge : 7 282 gestes, **3 913 jouables**, 214 à blanc, 1 979 à reprendre, **0 faute de schéma**. Catalogue **135 familles**. 560 portes · **135 écrites** · 20 par dessein · **360 à combler** : V 47/143 · IV 137/792 · II 103/563 · III 30/151 · I 38/152 · VI 5/21. `src/` : **0 fichier modifié**. |
| 14.10.2026 11:30 | CE QUE J'ATTENDS MAINTENANT | ① `mitarbeiterName` sur la branche de K4, pour `dokumentWiederherstellen` et `dokumentEndgueltigLoeschen` — au dernier relevé (`0daebb0c0`) elle ne le porte pas. ② La clef `vorher` pour `lohnRepository.konfigSetzen`, désormais au tableau du paquet II avec son précédent : c'est la clef que K4 a déjà posée pour `rechte.schreibrechtSetzen`. ③ La tête du train qui portera `ecde1b335` (Tankbeleg, LnManagementView) : il **n'est PAS ancêtre de `201fc8557`**, contrairement à ce que le message du train 65 annonçait — je le redis sans reproche, c'est une tête à vérifier, pas une parole à croire. |
| 14.10.2026 12:10 | RENDU | **UNE DIXIÈME PORTE, ET ELLE VIENT D'UNE REMARQUE VÉRIFIÉE AU LIEU D'ÊTRE CRUE : `verwaltungRepository.schulungLoeschen` (+7, 0 devenu fautif).** La coordination m'a signalé en passant que cette porte « a son ancre depuis le paquet 2 de la fenêtre d'ancres ». Sa remarque ne disait PAS que la porte était libre — elle corrigeait une de mes propositions de nom. Je suis allé voir : mon registre portait DEUX manques (« lignes sans id `:1504`, 🗑 sans ancre `:1520` ») et **les deux sont comblés**, au schéma K16 au mot près — `data-anker="verwaltung.schulung" data-id={s.id}` sur la rangée, `data-anker="verwaltung.schulung-loeschen" data-id={s.id}` sur le 🗑. `eingabe.id` est une valeur RÉELLE (« vt2609-up-m02-2026-12-01 ») : rien n'était attendu de K4. **Une remarque vérifiée vaut une porte.** |
| 14.10.2026 12:10 | UNE SUPPOSITION QUE J'AVAIS ÉCRITE DANS UN GABARIT, ET QUE J'AI REMPLACÉE PAR LA MESURE | J'avais écrit dans l'anmerkung que `qm|falscher-akteur` était « à mesurer, la cellule d'action pouvant ne pas être rendue pour ce profil ». **Un gabarit posé ne porte pas une supposition.** Vérifié avant de poser : la cellule `<td className="no-print">` (l.1520) n'a AUCUNE garde de rôle — `SchulungenTab` reçoit `rolle` et `darfRueckweg` (l.1360) mais ne s'en sert pas pour ces deux boutons. Le 🗑 est donc rendu pour `qm`, le clic atteint la porte, et c'est ELLE qui refuse : **refus vrai de la porte**, et non la classe WRONG ACTOR des `RueckwegKnopf` où le bouton n'est pas rendu du tout. L'anmerkung dit maintenant la mesure. |
| 14.10.2026 12:10 | LES QUATRE REMARQUES DE LA FENÊTRE D'ANCRES : VÉRIFIÉES UNE PAR UNE, LES QUATRE JUSTES | ① `dokumentAnfordern` porte déjà `verwaltung.dokument-anfordern` (`:127`) — mon nom est RETIRÉ, mais **la porte n'est pas libre pour autant** : ce bouton est répété par motif et par pièce (l.296, 331, 1285) sans attribut désignant l'homme ni le type, donc ce qui manque est l'IDENTITÉ À CÔTÉ, pas l'ancre. ② `schulungLoeschen` : servie, porte écrite (ci-dessus). ③ `urlaubSpeichern` : ma citation `:1924` vise un `<td className="b">🏖 {m.name}</td>`, une cellule d'AFFICHAGE — **ma citation était fausse**, l'appel réel est `:1733`, l'élément est à retrouver par son nom. ④ `berichtLoeschen` : **mauvais FICHIER**, pas seulement mauvaise ligne — le 🗑 est `GfCockpit.jsx:934`, qui avait déjà sa ligne dans mon brief ; celle de `TeamleiterBereich.jsx:180` était donc un DOUBLON, retirée. |
| 14.10.2026 12:10 | ET J'AI COMPTÉ LE DÉFAUT AU LIEU DE CORRIGER TROIS CAS | Un troisième cas nommé à la main ne dit pas l'étendue d'un défaut. `_outils/porte-multi-fichier.mjs` : **portes citées 133 · citées dans PLUSIEURS fichiers 42** — près d'**UNE SUR TROIS**. `berichtStatusSetzen` figure sous CINQ fichiers, `berichtLoeschen` sous quatre ; **un seul porte le geste**, et poser à partir des autres ferait exactement les doublons que la règle ④ interdit — sans que le compteur le dise, puisque poser une ancre ne rend aucun geste jouable. **CE QUE CE CHIFFRE N'EST PAS** : les 48 couples où le nom de la méthode n'est pas écrit dans le fichier sont **À VÉRIFIER, pas faux** — l'appelant peut être un HOOK (l'angle mort (a) de K7, celui qui a fait échouer mon deuxième instrument). Je n'en ai retiré aucun sur cette seule foi : les quatre lignes corrigées aujourd'hui l'ont été en ouvrant la source. **La colonne « fichier » de mon brief se vérifie, elle ne se suit pas**, et c'est écrit en tête du tableau. |
| 14.10.2026 12:10 | BANC | `npx vitest run src/__tests__/lauf4/` → **code de sortie nu 1**, 91 fichiers verts, 1 ignoré, 1 rouge (`joubar.test.js ④`, péremption d'artefact, reprouvée ce matin sur ce socle). Juge : 7 282 gestes, **3 920 jouables**, 214 à blanc, 1 972 à reprendre, **0 faute de schéma**. Catalogue **136 familles**. 560 portes · **136 écrites** · 20 par dessein · **359 à combler** : V 47/143 · IV 136/785 · II 103/563 · III 30/151 · I 38/152 · VI 5/21. `src/` : **0 fichier modifié**. |
| 14.10.2026 12:40 | RENDU | **`berichtAnlageNachreichen` : DEUX de ses TROIS obstacles tombent, et la porte ne s'écrit TOUJOURS pas — mesuré +0, pas déduit.** La fenêtre d'ancres me dit « les ancres existent, écris ton gabarit, rien à poser ». Les ancres existent, c'est vrai et vérifié (`bericht-leser-anlage-waehlen` `BerichtLeser.jsx:426`, `bericht-leser-anlage-senden` `:456`) ; et un deuxième obstacle tombe de lui-même — l'input fichier caché n'en est plus un, `laden()` attend « attached » et pose par `setInputFiles` sans dialogue natif (même dissolution que `papierLnAnlegen`). **MAIS LA NAVIGATION BLOQUE** : les rangées de Berichte (`TeamleiterBereich.jsx:307`, `GfCockpit.jsx:909`) ne portent que `key={b.id}` — une clef React, jamais rendue — et affichent `📄 {b.titel}`, or l'eingabe porte `id` et PAS `titel`. **Gabarit d'essai mesuré : 3 920 → 3 920, +0.** DEUX LEVÉES, UNE SUFFIT : `titel` dans l'eingabe (K4), ou `data-id={b.id}` à côté des rangées (app). **Quatrième fois aujourd'hui que « l'ancre existe » ne veut pas dire « la porte est libre ».** |
| 14.10.2026 12:40 | BLOQUÉ — UNE DÉCISION QUI DÉPASSE MON RÔLE, ET QUI N'EST PAS UN MANQUE DE CLEF | L'écran FABRIQUE le `dateiId` de la pièce : `` `br-${b.id}-${Date.now()}-${Math.random()…}` `` (`BerichtLeser.jsx:253`), alors que `eingabe.anlage.dateiId` vaut « file-vt2609-tankbelege-kw48 ». **Aucune clef de K4 ne peut combler cela** : par ce chemin d'écran, l'id de l'eingabe n'atteindra JAMAIS la porte. **LA QUESTION EXACTE : la kontrolle de `berichtAnlageNachreichen` compare-t-elle le `dateiId` ?** Si oui, le geste est injouable PAR DESSEIN (l'écran ne peut pas le produire) et sort des portes à combler ; si elle ne juge que la pièce ajoutée — son `objekt` ne nomme pas l'id — alors la seule levée est la navigation ci-dessus. Je ne tranche pas une définition de kontrolle, et je continue le reste. |
| 14.10.2026 12:40 | UN SECOND ARTEFACT DE MON RELEVÉ, SIGNALÉ PAR UN CAS ET COMPTÉ SUR TOUT LE TABLEAU | La fenêtre d'ancres note que mes CINQ citations de `BueroTab.jsx` pointent toutes la ligne 478 — le `<input type="month">` du sélecteur de mois, qui n'est aucun des cinq gestes. Vrai. Et compté : **20 couples (fichier, ligne) portent PLUSIEURS portes, pour 38 portes**, jusqu'à CINQ rabattues sur une seule ligne (`LohnBereich.jsx:2303`, `BueroTab.jsx:478`, `FgVorschlaege.jsx:406`, `FahrgemeinschaftBereich.jsx:282`). Quand mon relevé ne trouvait pas l'élément propre à une porte, il retombait sur la même ligne pour toutes les portes du fichier : **ce ne sont pas cinq observations, c'est une ligne répétée cinq fois.** Les cinq lignes sont marquées ⚠ ; les cinq ancres sont posées sur `817854fc6`, qui n'est PAS au socle — à redater par le NOM au train 67. |
| 14.10.2026 12:40 | BANC | `npx vitest run src/__tests__/lauf4/` → **code de sortie nu 1**, 91 fichiers verts, 1 ignoré, 1 rouge (`joubar.test.js ④`, péremption d'artefact). Juge : **3 920 jouables**, **0 faute de schéma**, catalogue 136 familles — inchangé, et c'est ce qu'il fallait vérifier : ce push ne pose aucun gabarit, il redate des demandes et nomme un BLOQUÉ. `src/` : **0 fichier modifié**. |
| 14.10.2026 13:05 | RENDU | **BALAYAGE DES MANQUES DÉCLARÉS : UNE PORTE RECLASSÉE, AUCUNE GAGNÉE — ET JE LE DIS PARCE QU'UN BALAYAGE QUI NE RAPPORTE RIEN DOIT SE DIRE AUSSI.** Les deux portes gagnées ce matin venaient de lignes du registre qui DÉCLARAIENT un manque comblé depuis ; j'ai balayé toutes les lignes de même forme. **116 lignes déclarent un manque d'ancre · 6 ont une citation qui porte une prise aujourd'hui**, relues une par une à la main. Résultat : **1 reclassée, 0 gagnée**. `sonstigeAntraegeRepository.antragBearbeiten` passe de **(i+iii+iv) à (iii)** — la carte porte `data-anker={"antrag." + a.id}` (`SonstigeAntraegeBereich.jsx:164`), elle EST visable et `eingabe.id` est réel ; mon « ni id ni ancre » était périmé. Groupe IV 136 → 135, groupe III 30 → 31. |
| 14.10.2026 13:05 | UN INSTRUMENT QUI N'A RIEN MESURÉ, ET QUE JE N'AI PAS GARDÉ | Mon premier jet vérifiait que les ancres CITÉES par les recettes existaient : **85 sur 85 existaient**. C'est un résultat NUL déguisé en succès — une recette cite les ancres dont elle SE SERT, jamais celles qui lui MANQUENT. **La bonne question était négative** : les lignes qui DISENT « sans ancre / ni ancre / sans id ». J'ai supprimé le premier outil plutôt que de laisser un instrument qui répond « tout passe » à un lecteur futur ; la leçon reste écrite au registre et dans l'en-tête de `_outils/manque-comble.mjs`. |
| 14.10.2026 13:05 | UNE LEVÉE QUI SERT DEUX PORTES, ET QUI DOUBLE LA VALEUR DE MA DEMANDE | `koordinationRepository.berichtAnlageEntfernen` est bloquée par **EXACTEMENT le même manque** que `berichtAnlageNachreichen` : les deux visent un Bericht dans une liste dont les rangées ne portent que `key={b.id}` — jamais rendue — et affichent `📄 {b.titel}`, que l'eingabe n'a pas. **`titel` (K4) OU `data-id={b.id}` sur les rangées (app) débloque les DEUX portes d'un coup.** |
| 14.10.2026 13:05 | CE QUE LE BALAYAGE ENSEIGNE, ET QUI VAUT MIEUX QU'UNE PORTE | Au-delà des ancres, ce qui lie désormais est **(i) et (iii)** : une valeur que l'ÉCRAN CALCULE (`korrekturAnfordern` : le motif est fabriqué par `LnPostfach.jsx:631-641`, `eingabe.grund` inutilisable) ou un bouton qui CHANGE AVEC LA VARIANTE (`todoStatus`, `antragBearbeiten`, `vorschussAbziehen`). **Poser des ancres ne lèvera pas ces deux-là.** Les deux leviers les plus rentables qui restent sont donc des FAMILLES PAR VARIANTE (K4), pas des poses d'app — et je note au passage que `todoStatus` a perdu son (i) : sa ligne se vise par son TEXTE (`.aufg-z-titel`), que `eingabe.aufgabe` porte. |
| 14.10.2026 13:05 | UNE RÉSERVE DE FORME QUE JE NOMME POUR LES POSES À VENIR | L'ancre `antrag.<id>` CUIT L'IDENTITÉ DANS SON NOM au lieu de la poser à côté : c'est l'inverse du schéma K16 (« l'ancre est stable, l'identité est à côté »), et le nom change donc à chaque Antrag. Utilisable, et je l'utilise — mais pas exemplaire : pour une pose NEUVE, `data-anker="antrag" data-id={a.id}` est la bonne forme. |
| 14.10.2026 13:05 | BANC | `npx vitest run src/__tests__/lauf4/` → **code de sortie nu 1**, 91 fichiers verts, 1 ignoré, 1 rouge (`joubar.test.js ④`, péremption d'artefact). Juge : **3 920 jouables**, **0 faute de schéma**, catalogue 136 familles — inchangé, et c'est voulu : ce push ne pose aucun gabarit. 560 portes · 136 écrites · 20 par dessein · **359 à combler** : V 47/143 · **IV 135/778** · II 103/563 · **III 31/158** · I 38/152 · VI 5/21. `src/` : **0 fichier modifié**. |

## ARRÊT DE LA FENÊTRE CET — 14.10.2026, sur ordre de Wilfrid relayé par la coordination

| Date | État | Quoi |
|---|---|---|
| 14.10.2026 23:25 | **RENDU — FENÊTRE CLOSE** | **STOP reçu : la suite du LAUF 4 passe sur un autre compte.** Rien n'était en cours : l'arbre est propre et tout est poussé à **`c507dbaca`**, qui est donc ma tête finale. Je n'ouvre aucun chantier neuf. Ce qui suit est le PASSAGE DE MAIN, écrit pour que mon successeur n'ait rien à redécouvrir. |
| 14.10.2026 23:25 | MES TROIS QUESTIONS SONT TRANCHÉES, ET J'AI VÉRIFIÉ LES DEUX QUI SE VÉRIFIENT | ① **`dateiId` de `berichtAnlageNachreichen`** : la kontrolle juge LA PIÈCE AJOUTÉE, pas l'id — mon BLOQUÉ du 14.10 12:40 est donc levé, et la porte n'est PAS injouable par dessein ; l'idempotence « même dateiId » reste au banc. ② **Les rangées de Berichte recevront `data-id={b.id}`** (et non `titel` chez K4) : c'est la levée côté app, et elle sert **DEUX** portes — `berichtAnlageNachreichen` ET `berichtAnlageEntfernen`. ③ **`mitarbeiterName` et `vorher` sont au socle — VÉRIFIÉ, pas cru** : socle `4f70dd84c`, `mitarbeiterName` présent (10 occurrences dans `2026-11-26.kontrolle.json`), et `konfigSetzen` porte bien `"vorher": {"ausfallBezahltZuschlaege": false}`. |
| 14.10.2026 23:25 | **CE QUI EST MÛR ET N'ATTEND PLUS QUE D'ÊTRE ÉCRIT — TROIS PORTES, RECETTES DÉJÀ AU REGISTRE** | ① **`lohnRepository.konfigSetzen`** : `vorher` est arrivé. **ATTENTION À LA FORME, c'est le seul piège** : la clef est NICHÉE PAR CHAMP — `vorher.ausfallBezahltZuschlaege`, et `vorher.rundung` pour la variante `gf|veraltet` — donc le garde-fou s'écrit `{"lies": "lohn.konfig.<champ>", "zustand": "$eingabe.vorher.<champ>"}`, PAS `$eingabe.vorher`. ② et ③ **`verwaltungRepository.dokumentWiederherstellen` et `dokumentEndgueltigLoeschen`** : `mitarbeiterName` est au socle, leurs recettes sont écrites à leurs lignes du registre. **Les trois se mesurent à `_outils/essai-pose.mjs` AVANT d'être posées, comme les dix de ce jour.** |
| 14.10.2026 23:25 | CE QUI RESTE OUVERT ET N'EST À PERSONNE POUR L'INSTANT | ① Les **cinq citations `BueroTab.jsx`** marquées ⚠ : les cinq ancres sont posées sur `817854fc6`, à redater PAR LE NOM au socle qui le portera (train 67 annoncé). ② Les **8 citations « à retrouver par leur nom »** de la redatation. ③ Le **groupe VI, 5 portes**, jamais instruites une par une (étape ③ de mon mandat, la seule que je laisse inachevée). ④ `berichtAnlageNachreichen` / `berichtAnlageEntfernen` : à écrire le jour où `data-id` est posé sur les rangées. |
| 14.10.2026 23:25 | **CE QUE JE LÈGUE DE PLUS UTILE, ET CE N'EST PAS UN CHIFFRE** | **Les deux colonnes de mon brief `ANCRES-APP-IV.md` SE VÉRIFIENT, ELLES NE SE SUIVENT PAS**, et c'est mesuré : **42 portes sur 133 sont citées sous PLUSIEURS fichiers** (une seule porte le geste) et **20 couples (fichier, ligne) portent plusieurs portes**, jusqu'à CINQ rabattues sur une ligne. Mon relevé retombait sur la même ligne quand il ne trouvait pas l'élément propre à une porte. Qui pose à partir de ce brief doit ouvrir le fichier d'abord. Et la leçon qui a servi dix fois aujourd'hui : **« l'ancre existe » ne veut jamais dire « la porte est libre »** — sur les quatre portes dont l'ancre est apparue, UNE SEULE était écrivable. |
| 14.10.2026 23:25 | BILAN DE LA FENÊTRE | Du train 60 (`93e776a0f`) à ma tête finale `c507dbaca` : catalogue **117 → 136 gabarits**, jouables **3 853 → 3 920** sur la seule journée du 14.10 (**+67** : +34 le sas de K4, +21 les ancres de `rueckRepository`, +7 `schulungLoeschen`, +5 `vmaRegelSetzen`), portes à combler **383 → 359**, **0 faute de schéma** et **0 fichier de `src/` modifié** du premier au dernier push. Banc à la tête finale : **code de sortie nu 1**, 91 fichiers verts, 1 ignoré, 1 rouge (`joubar.test.js ④`, péremption d'artefact, prouvée six fois — `JOUBAR-TABELLE.json` n'est toujours pas commis, et ne doit pas l'être). |

## PAQUETS POUR S1/S2/S3 — 15.10.2026 00:20, mesurés sur le socle `4f70dd84c` (train 75)

**Les 359 portes à combler sont partagées en TROIS PAQUETS DISJOINTS, par MODULE ENTIER.** Chaque porte est
dans un paquet et un seul ; aucun module n'est coupé en deux, parce qu'un lot de portes d'un même module
partage son écran et ses sélecteurs — c'est la leçon n°1 du `PLAN-COMBLEMENT.md`, et la raison pour laquelle
les six portes d'`auditMappe` ont coûté moins cher ensemble que six portes de six modules.

**LE CHIFFRE QUE JE RENDS EST ZÉRO, ET IL A COÛTÉ CINQ INSTRUMENTS.** Aucune des 359 n'a son prérequis
entièrement levé ce soir. J'ai cru l'inverse quatre fois de suite, et chaque fois la mesure suivante m'a
contredite. Je l'écris en entier, parce que le prochain qui ouvre ce dossier doit hériter des tests, pas du
chiffre :

| Ce que l'instrument disait | Pourquoi c'était faux |
|---|---|
| **121 portes libres** | Il acceptait `[data-id=` dès que le NOM de l'attribut traînait quelque part dans `src/`. La même faute que le 85/85 de mon prédécesseur : un outil qui répond « tout passe » mesure autre chose que ce qu'on croit. |
| **22 portes libres** | Il ignorait le verdict du registre. Trois des quatre premières « levées » sont déclarées BLOQUÉES à leur propre ligne, par qui avait ouvert le fichier. Le verdict écrit l'emporte sur ma règle. |
| **15 portes libres** | Il ne lisait pas l'eingabe. `fahrgemeinschaftenRepository.empfangZurueckziehen` a une recette qui vise « · `${eingabe.datum}` » et une eingabe qui ne porte pas de `datum`. |
| **9 portes libres** | Il jugeait sur l'UNION des gestes : `datum` existait dans UN geste sur 46. Sur leur INTERSECTION, à l'inverse, tout tombait — les variantes de refus portent une eingabe minimale PAR DESSEIN. Le bon dénominateur est les gestes EN FAUTE, ceux qu'un gabarit rendrait jouables. |
| **1 porte libre** | Les cinq portes de `dossierRepository` ont des pas exacts et aucun pas de NAVIGATION : elles partent du milieu d'un écran. `DossierSchirm` se monte sur `dossierFaktId` (`App.jsx:5682`) et le seul id de leur eingabe est « \<id du dossier du fait beleg_fehlt:VT2609-B04\> » — le fait est nommé en prose, pas en clef. |

**ET LA DERNIÈRE EST TOMBÉE À LA POSE D'ESSAI, PAS À UNE RÈGLE.** `lohnRepository.konfigSetzen` restait seule.
J'ai écrit son gabarit et je l'ai mesuré : **+5 jouables, 0 devenu fautif**. Mais `essai-pose.mjs` signale
**deux gains qui n'attendent pas « ok »**, et j'ai vérifié d'où viendrait leur refus : `qm` est dans
`NUR_SUIVI_ROLLEN` (`src/modules/lohn/rechte.js:91`), donc `LohnBereich.jsx:2305-2314` ne monte MÊME PAS le
bouton « Konditionen » pour lui. Le geste `qm|falscher-akteur` serait obtenu parce que l'onglet n'existe pas,
pas parce que la porte refuse. **C'est un faux vert, et je ne pose pas.** Le gabarit mesuré est gardé sous
`GABARITS-EN-REVUE/_outils/paquets/essai-konfigSetzen.json`, prêt le jour où la question ci-dessous est
tranchée.

### LES DEUX CLASSES, ET CE QUE CHAQUE PRODUCTRICE EN FAIT

- **B · CANDIDATE MESURÉE (35)** — soit la recette du registre bute sur une valeur de remplacement alors que
  l'eingabe porte aujourd'hui une clef que l'écran montre (un nom, un libellé) dans TOUS ses gestes en faute,
  soit ses pas sont exacts mais son chemin d'ouverture manque, soit sa couverture est partielle et mesurée.
  La productrice OUVRE le fichier cité au registre, puis écrit le gabarit ou rend le motif.
  **Une candidate n'est pas une promesse** : sur les quatre portes dont l'ancre est apparue le 14.10, UNE
  SEULE était écrivable.
- **C · NON ATTRIBUÉE (324)** — son prérequis n'est pas levé. Elle reçoit son motif, et personne ne l'ouvre.
  **Un lot qui rend zéro gabarit avec ses causes vérifiées est un bon lot** (W30) : le motif mesuré d'une
  porte vaut autant pour la campagne qu'un gabarit, parce qu'il dit à K4 et à l'app ce qu'il faut lever.

**CE QUI N'EST LEVÉ POUR PERSONNE** : les 31 portes du groupe III attendent que K4 rende la famille par
variante — mesuré ce soir, **0 rendue** ; les 135 du groupe IV attendent une ancre de l'app — le balayage
négatif du 14.10 a relu 116 lignes qui déclarent un manque, 6 portaient une prise, **0 porte n'a été
gagnée** ; les 47 du groupe V n'ont aucun appelant d'écran et **ne se comblent pas, elles se tranchent**.

### LA QUESTION QUE JE POSE À LA COORDINATION, ET ELLE EN COMMANDE PLUSIEURS

**Un refus obtenu parce que le rôle ne voit MÊME PAS l'onglet compte-t-il comme un refus de la porte ?**
Si OUI, `lohnRepository.konfigSetzen` se pose ce soir (+5) et la même réponse libère toutes les portes dont
une variante `falscher-akteur` est jouée par un rôle sans écran. Si NON, ces portes ont besoin d'un chemin
d'écran pour ce rôle, ou leur variante sort de la mesure — et c'est le même arbitrage que le groupe V.
**Ma recommandation : NON.** Un test d'écran qui ne clique rien ne prouve rien sur la porte, et le thermomètre
monterait d'un gain qui ne mesure que l'absence d'un bouton.

### LES RÈGLES QUE LES TROIS PRODUCTRICES REÇOIVENT AVEC LEUR PAQUET

1. **Tu écris sur ta branche et nulle part ailleurs** (`l4c-cets1`, `-cets2`, `-cets3`), sous
   `GABARITS-EN-REVUE/<ta fenêtre>/`, un commit par porte, le registre écrit AU FIL et non à la fin.
2. **Tu ne touches JAMAIS au catalogue** `scripts/v10/lauf4/ecran/rezepte/` : c'est moi qui pose, seule. Deux
   gabarits sur une même porte s'annulent (`rezepte.mjs:123`).
3. **Tu mesures avant de rendre** : `node _outils/essai-pose.mjs <ton gabarit.json>` dit ce qu'il rend JOUABLE
   et ce qu'il rend FAUTIF. **Lis la dernière ligne de sa sortie** : tout gain qui n'attend pas « ok » est un
   faux vert possible, et c'est à toi de montrer que le refus viendrait de la PORTE. C'est exactement là que
   `konfigSetzen` est tombée ce soir.
4. **Ton rendu normal est un MOTIF, pas un gabarit.** Sur 359 portes, 324 n'attendent que d'être motivées
   proprement : la cause, la ligne du fichier qui le prouve, et ce qu'il faudrait lever. Ne force jamais un
   gabarit pour éviter d'écrire un motif.
5. **Avant de livrer une couverture partielle, regarde si un geste non servi attend un REFUS.** Si oui, c'est
   un faux vert : on ne pose pas. Sinon le trou est bruyant, et il se pose en se nommant.
6. **`l'ancre existe` ne veut jamais dire `la porte est libre`.**

### PAQUET CET-S1 — 109 portes, dont **13 à travailler** (0 levées, 13 candidates) et 96 motivées

**Modules (entiers, à personne d'autre)** : `materialRepository`, `lnManagementRepository`, `dateienRepository`, `verwaltung`, `fuhrparkRepository`, `chatRepository`, `fahrgemeinschaftRepository`, `bueroRepository`, `notificationsRepository`, `unterkunftEntscheidungRepository`, `planungRepository`, `lnPostfachRepository`, `datencenterRepository`, `dokumentationRepository`, `lnDossierRepository`, `rueckRepository`, `dokumentkatalogRepository`, `kanalRepository`, `lnAnfrageRepository`.

#### CET-S1 · À ÉCRIRE — prérequis LEVÉ (0)

| Porte | Gr. | Fautes | Pourquoi elle est libre AUJOURD'HUI |
|---|---|---|---|
| — | | | aucune porte de ce paquet n'a son prérequis levé ce jour |

#### CET-S1 · À RELIRE, PUIS ÉCRIRE OU MOTIVER — candidates mesurées (13)

La recette du registre bute sur une valeur de remplacement, mais l'eingabe porte AUJOURD'HUI une clef que l'écran montre. Ouvre le fichier cité au registre : si la ligne rend cette valeur, vise par elle ; sinon, rends le motif. **Une candidate n'est pas une promesse.**

| Porte | Gr. | Fautes | La clef visible mesurée dans l'eingabe |
|---|---|---|---|
| `materialRepository.rueckgabeNeuEntscheiden` | IV | 8 | `wer` |
| `materialRepository.bewegungLoeschen` | IV | 7 | `wer` |
| `materialRepository.transferBuchen` | II | 7 | `vonBaustelle`, `nachBaustelle`, `wer` |
| `dateienRepository.fotoVerschieben` | II | 7 | `wer` |
| `materialRepository.bewegungMengeKorrigieren` | IV | 6 | `wer` |
| `materialRepository.fehlschlagAufheben` | IV | 6 | `wer` |
| `materialRepository.fehlschlagVerbuchen` | IV | 6 | `wer` |
| `materialRepository.inventarLoeschen` | IV | 6 | `wer` |
| `materialRepository.qrEinzelKategorieSetzen` | II | 6 | `wer` |
| `materialRepository.stornoAufheben` | IV | 6 | `wer` |
| `materialRepository.verbrauchZuruecknehmen` | II | 6 | `wer` |
| `verwaltung.dokumentRegelSetzen` | IV | 6 | `name` |
| `lnManagementRepository.zeitraumAlleZuordnen` | I | 5 | `tag`, `baustellen` |

#### CET-S1 · NON ATTRIBUÉES — leur motif (96)

- **cause (iv) : l'app doit poser l'ancre ou l'id sur l'objet (balayage négatif du 14.10 : 0 gagnée sur 116 lignes)** — 24 : `bueroRepository.pruefungAufheben` (8), `lnManagementRepository.tankbelegDateiLoeschen` (7), `lnManagementRepository.tankbelegZuordnungVerwerfen` (7), `chatRepository.nachrichtZuruecknehmen` (7), `bueroRepository.bearbeiten` (7), `lnPostfachRepository.prioritaetSetzen` (7), `dateienRepository.fotoLoeschen` (6), `dateienRepository.statusSetzen` (6), `chatRepository.archivieren` (6), `chatRepository.bloeckeVerschieben` (6), `chatRepository.nachrichtBearbeiten` (6), `chatRepository.reaktivieren` (6), `fahrgemeinschaftRepository.fahrerAusgefallen` (6), `fahrgemeinschaftRepository.fahrerZurueck` (6), `bueroRepository.loeschen` (6), `lnManagementRepository.tankbelegZuordnungFreigeben` (5), `dateienRepository.fotoHinzufuegen` (5), `chatRepository.alsGelesen` (5), `chatRepository.lesungZuruecknehmen` (5), `bueroRepository.pruefen` (5), `bueroRepository.wiederherstellen` (5), `notificationsRepository.ablehnungGrundKorrigieren` (3), `dokumentkatalogRepository.katalogBeobachten` (3), `notificationsRepository.erinnern` (2)
- **cause (iii) : K4 doit rendre la famille par variante (mesuré ce jour : 0 rendue)** — 12 : `dokumentationRepository.archivieren` (9), `planungRepository.writeWeek` (8), `materialRepository.verbrauchsartSetzen` (7), `fuhrparkRepository.fahrzeugAnfrageErledigen` (7), `fuhrparkRepository.panneStatusSetzen` (7), `materialRepository.verlustBuchen` (6), `materialRepository.vorschlagEntscheiden` (6), `planungRepository.writeIndex` (6), `materialRepository.bewegungBuchen` (5), `lnManagementRepository.boxManuellZuordnen` (5), `chatRepository.senden` (5), `notificationsRepository.sende` (3)
- **cause (iv+vi) : l'app doit poser l'ancre ou l'id sur l'objet (balayage négatif du 14.10 : 0 gagnée sur 116 lignes) ; à instruire porte par porte** — 11 : `lnManagementRepository.tankbelegMehrfachZuordnen` (6), `fuhrparkRepository.ereignisLoeschen` (6), `fuhrparkRepository.fuehrerscheinSetzen` (6), `fuhrparkRepository.kfzKostenLoeschen` (6), `fuhrparkRepository.loeschen` (6), `fuhrparkRepository.versicherungLoeschen` (6), `fuhrparkRepository.zuordnen` (6), `fuhrparkRepository.zuordnungPeriodeBearbeiten` (6), `fuhrparkRepository.zuordnungPeriodeLoeschen` (6), `fuhrparkRepository.zuordnungPeriodeSpeichern` (6), `fuhrparkRepository.protokollAnlegen` (5)
- **cause (iii+iv) : K4 doit rendre la famille par variante (mesuré ce jour : 0 rendue) ; l'app doit poser l'ancre ou l'id sur l'objet (balayage négatif du 14.10 : 0 gagnée sur 116 lignes)** — 10 : `lnManagementRepository.boxZuordnungAufheben` (9), `lnManagementRepository.akzeptanzZuruecknehmen` (8), `lnManagementRepository.tankbelegAufheben` (8), `lnManagementRepository.dateiLoeschen` (7), `planungRepository.writeWeekZusammengefuehrt` (7), `materialRepository.ausgabeStornieren` (6), `materialRepository.uebergabeBestaetigen` (6), `lnManagementRepository.tankbelegZuordnen` (6), `lnManagementRepository.akzeptieren` (5), `materialRepository.annahmeKorrigieren` (1)
- **cause (v) : aucun appelant d'écran : la coordination tranche** — 7 : `materialRepository.inventarFeld` (6), `planungRepository.vormerkenWeek` (5), `materialRepository.nichtErhaltenZuruecknehmen` (0), `notificationsRepository.sendeAlle` (0), `notificationsRepository.zurueckziehen` (0), `notificationsRepository.zurueckziehenAlle` (0), `rueckRepository.abwesenheitAbgleichen` (0)
- **cause (vi) : à instruire porte par porte** — 5 : `fuhrparkRepository.versicherungSpeichern` (6), `bueroRepository.konditionSetzen` (6), `materialRepository.rueckgabeEinreichen` (5), `fuhrparkRepository.fahrzeugDokumentAnlegen` (5), `fuhrparkRepository.speichern` (5)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : **(iv) ÉTAIT FAUX, ET CE N'EST PAS MOI QUI L'AI TROUVÉ.** La fenêtre « Ancres d'app » l'a mesuré le 14.10 (`docs/AUTOPILOT/VT2609/LAUF-4/ANCRES-APP/00** — 3 : `dateienRepository.fotoWiederherstellen` (6), `dateienRepository.statusEntfernen` (6), `datencenterRepository.unterlageAnfordern` (6)
- **cause (iii+iv+vi) : K4 doit rendre la famille par variante (mesuré ce jour : 0 rendue) ; l'app doit poser l'ancre ou l'id sur l'objet (balayage négatif du 14.10 : 0 gagnée sur 116 lignes) ; à instruire porte par porte** — 2 : `fuhrparkRepository.fahrzeugDokumentLoeschen` (7), `fuhrparkRepository.protokollWiderrufen` (7)
- **cause (iii+iv+v) : K4 doit rendre la famille par variante (mesuré ce jour : 0 rendue) ; l'app doit poser l'ancre ou l'id sur l'objet (balayage négatif du 14.10 : 0 gagnée sur 116 lignes) ; aucun appelant d'écran : la coordination tranche** — 1 : `materialRepository.rueckgabeEntscheiden` (6)
- **la recette du registre interpole eingabe.schichtLabel, eingabe.name, eingabe.menge, qu'AUCUN de ses 2 gestes en faute ne porte : recette à refaire** — 1 : `materialRepository.verbrauchBuchen` (2)
- **cause (iii+vi) : K4 doit rendre la famille par variante (mesuré ce jour : 0 rendue) ; à instruire porte par porte** — 1 : `lnManagementRepository.lnHochladen` (5)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « {id de la Fahrt manuelle VT2609-B05 Darmstadt du 2026-11-29 (m01)} » — même motif que les cas de lohnKlaerung (une description entre ac** — 1 : `fahrgemeinschaftRepository.aendern` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « {id de la Fahrt manuelle VT2609-B05 Darmstadt du 2026-11-29, m02 à bord} » — valeur de remplacement (règle 4), pas un id réel. Écran fa** — 1 : `fahrgemeinschaftRepository.aussteigen` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « {id de la Fahrt manuelle VT2609-B05 Darmstadt du 2026-11-29 (m01)} » — valeur de remplacement.** — 1 : `fahrgemeinschaftRepository.einsteigen` (5)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « {id de la Fahrt manuelle VT2609-B05 Darmstadt du 2026-11-29} » — valeur de remplacement.** — 1 : `fahrgemeinschaftRepository.loeschen` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « {id de la Fahrt manuelle ..., au Papierkorb} » — valeur de remplacement.** — 1 : `fahrgemeinschaftRepository.wiederherstellen` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : FAUX VERT évité, jamais posé : la porte écrit von/bis depuis la fiche affichée (UnterkunftEntscheidung.jsx:368, d.tageInFolge), et aucun champ d'écran** — 1 : `unterkunftEntscheidungRepository.entscheidungFesthalten` (2)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « <id de la décision tenue par entscheidungFesthalten> » — valeur de remplacement. UnterkunftEntscheidung.jsx:446 (entscheidungZurueckneh** — 1 : `unterkunftEntscheidungRepository.entscheidungZuruecknehmen` (1)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « <id du candidat posé par kandidatHinzufuegen> » — valeur de remplacement. src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:** — 1 : `unterkunftEntscheidungRepository.kandidatEntfernen` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « <id de la Entscheidung wahl unterkunft au schritt beendet> » — valeur de remplacement. UnterkunftEntscheidung.jsx:434 (rueckblickSetzen** — 1 : `unterkunftEntscheidungRepository.rueckblickSetzen` (3)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « <id de la Entscheidung wahl unterkunft au schritt gewaehlt> » — valeur de remplacement. UnterkunftEntscheidung.jsx:422 (schritt, appelé** — 1 : `unterkunftEntscheidungRepository.schrittSetzen` (3)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : Même obstacle que lnPostfachRepository.kwSchliessen (lot W25) : src/modules/ln/components/LnPostfach.jsx:430-432, kwOeffnen() lit kw=kwDerAnsicht() (d** — 1 : `lnPostfachRepository.kwOeffnen` (2)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : LnPostfach.jsx:382-390 : kwSchliessen() lit kw=kwDerAnsicht(), qui dérive la semaine du filtre 'von' (une DATE, lue par kwVonIso) — jamais de eingabe.** — 1 : `lnPostfachRepository.kwSchliessen` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : Deux appelants réels trouvés (hooks.js:178-179 : sortSetzen/kategorienSetzen) mais AUCUN ne correspond à la forme mesurée : eingabe.patch={dokumente:{** — 1 : `datencenterRepository.einstellungenSpeichern` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : gabarit de S2 retiré après mon renvoi, et à bon droit : la période de l'écran (art « tag » par défaut) doit être réglée sur celle du geste, mais l'art** — 1 : `dokumentationRepository.archivMitBelegen` (5)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : Appelant réel trouvé (App.jsx:14523, LnDossier.jsx:181-187) : écran « LN-Dossier » (clause 237), PAS bound au WeekPicker (un dossier par Baustelle, po** — 1 : `lnDossierRepository.phaseSetzen` (2)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : Même écran et même obstacle que phaseSetzen : aucun champ lisible pour choisir le bon dossier, key composite non découpable.** — 1 : `lnDossierRepository.phaseZuruecknehmen` (3)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : Chemin trouvé et praticable pour viser la bonne ligne : .ub-row:has-text("${eingabe.rueck.name}") (UnbestaetigtBoard.jsx:471-473, rueck.name EST lisib** — 1 : `rueckRepository.erfassen` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe={id,on,basis} — « <id du message posté par kanalRepository.senden> » ; aucun champ ne porte le texte du message pour le retrouver dans le cana** — 1 : `kanalRepository.pinnen` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : hooks.js:691/733 : SEUL appelant, avec grund TOUJOURS littéral ("aus_datencenter" ou "hochgeladen") — jamais saisi. eingabe={key,grund:"hochgeladen"}** — 1 : `lnAnfrageRepository.erledigen` (7)

### PAQUET CET-S2 — 125 portes, dont **11 à travailler** (0 levées, 11 candidates) et 114 motivées

**Modules (entiers, à personne d'autre)** : `koordinationRepository`, `notationRepository`, `unterkunftRepository`, `sonstigeAntraegeRepository`, `lohnRepository`, `dokumentAblage`, `fahrgemeinschaftenRepository`, `befundRepository`, `dokumentregisterZeigerRepository`, `unterkunftZahlungRepository`, `anschlaegeRepository`, `entscheidungRepository`, `fgProblemRepository`, `unterkunftZuordnungRepository`, `durchfuehrungRepository`, `rechnungRepository`, `todoRepository`, `funktionenRepository`, `kontrolleRepository`, `woerterbuchRepository`.

#### CET-S2 · À ÉCRIRE — prérequis LEVÉ (0)

| Porte | Gr. | Fautes | Pourquoi elle est libre AUJOURD'HUI |
|---|---|---|---|
| — | | | aucune porte de ce paquet n'a son prérequis levé ce jour |

#### CET-S2 · À RELIRE, PUIS ÉCRIRE OU MOTIVER — candidates mesurées (11)

La recette du registre bute sur une valeur de remplacement, mais l'eingabe porte AUJOURD'HUI une clef que l'écran montre. Ouvre le fichier cité au registre : si la ligne rend cette valeur, vise par elle ; sinon, rends le motif. **Une candidate n'est pas une promesse.**

| Porte | Gr. | Fautes | La clef visible mesurée dans l'eingabe |
|---|---|---|---|
| `koordinationRepository.todoOrganisationZurueckziehen` | II | 7 | `wer` |
| `koordinationRepository.todoNachricht` | IV | 6 | `text` |
| `koordinationRepository.todoPruefungAufheben` | IV | 6 | `wer` |
| `notationRepository.bewertungLoeschen` | IV | 6 | `bewertungId` |
| `notationRepository.ereignisEntscheiden` | IV | 6 | `wer` |
| `unterkunftRepository.tagSetzen` | IV | 6 | `name`, `datum` |
| `sonstigeAntraegeRepository.checkinBuchen` | IV | 6 | `baustelle` |
| `lohnRepository.konfigSetzen` | II | 6 |  |
| `koordinationRepository.todoSpeichern` | II | 5 | `titel` |
| `koordinationRepository.zielRueckmelden` | IV | 5 | `wer` |
| `unterkunftRepository.nachfassBestaetigen` | II | 4 |  |

#### CET-S2 · NON ATTRIBUÉES — leur motif (114)

- **cause (iv) : l'app doit poser l'ancre ou l'id sur l'objet (balayage négatif du 14.10 : 0 gagnée sur 116 lignes)** — 20 : `sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen` (7), `koordinationRepository.berichtStatusSetzen` (6), `koordinationRepository.todoLoeschen` (6), `notationRepository.schuldEntscheiden` (6), `notationRepository.stellungnahmeLoeschen` (6), `unterkunftRepository.loeschen` (6), `sonstigeAntraegeRepository.antragWiederherstellen` (6), `fahrgemeinschaftenRepository.ablehnungAufheben` (6), `fahrgemeinschaftenRepository.aendern` (6), `fahrgemeinschaftenRepository.bestaetigungAufheben` (6), `koordinationRepository.berichtAnlageEntfernen` (5), `koordinationRepository.berichtArchivieren` (5), `koordinationRepository.todoOrganisationAkzeptieren` (5), `koordinationRepository.zielLoeschen` (5), `unterkunftRepository.belegen` (5), `dokumentAblage.korrigieren` (5), `entscheidungRepository.wirkungErfassen` (5), `koordinationRepository.berichtAnlageNachreichen` (3), `lohnRepository.freigabeZuruecknehmen` (1), `notationRepository.puenktlichkeitStornieren` (0)
- **cause (v) : aucun appelant d'écran : la coordination tranche** — 20 : `dokumentregisterZeigerRepository.zeigerSchliessen` (7), `todoRepository.aufgabeErinnerungenZuruecknehmen` (7), `sonstigeAntraegeRepository.antragLoeschen` (6), `dokumentregisterZeigerRepository.zeigerWiederOeffnen` (6), `dokumentAblage.heruntergeladen` (5), `unterkunftZahlungRepository.planen` (5), `todoRepository.aufgabeErinnerungenSenden` (5), `koordinationRepository.berichtGelesen` (3), `notationRepository.puenktlichkeitBuchen` (3), `dokumentAblage.exportieren` (3), `befundRepository.aufgabeTrennen` (1), `befundRepository.befundWiedereroeffnen` (1), `koordinationRepository.entscheidungAblehnen` (0), `notationRepository.bewertungEinmalig` (0), `dokumentAblage.entwurfAnlegen` (0), `dokumentAblage.speichern` (0), `befundRepository.befundZuruecknehmen` (0), `dokumentregisterZeigerRepository.zeigerSetzenViele` (0), `anschlaegeRepository.migriereVomLegacy` (0), `woerterbuchRepository.vorschlagen` (0)
- **cause (iii) : K4 doit rendre la famille par variante (mesuré ce jour : 0 rendue)** — 13 : `koordinationRepository.berichtWiederherstellen` (9), `sonstigeAntraegeRepository.antragBearbeiten` (7), `kontrolleRepository.setzen` (7), `koordinationRepository.todoStatus` (6), `sonstigeAntraegeRepository.tauschKollegeAntwort` (6), `sonstigeAntraegeRepository.tauschZurueckziehen` (6), `durchfuehrungRepository.sakraMeldung` (6), `dokumentAblage.korrekturAnfordern` (4), `dokumentAblage.zustand` (4), `durchfuehrungRepository.setzen` (4), `koordinationRepository.entscheidungAufschubZuruecknehmen` (3), `dokumentAblage.versenden` (3), `rechnungRepository.bestaetigen` (3)
- **cause (iii+iv) : K4 doit rendre la famille par variante (mesuré ce jour : 0 rendue) ; l'app doit poser l'ancre ou l'id sur l'objet (balayage négatif du 14.10 : 0 gagnée sur 116 lignes)** — 9 : `koordinationRepository.zielStatus` (7), `unterkunftRepository.zahlungLoeschen` (7), `fahrgemeinschaftenRepository.statusSetzen` (7), `koordinationRepository.berichtLoeschen` (6), `notationRepository.bewertungHinzufuegen` (6), `notationRepository.stellungnahmeAntworten` (6), `notationRepository.stellungnahmeStatus` (6), `unterkunftRepository.aendern` (6), `fahrgemeinschaftenRepository.durchgefuehrtSetzen` (6)
- **cause (iv+vi) : l'app doit poser l'ancre ou l'id sur l'objet (balayage négatif du 14.10 : 0 gagnée sur 116 lignes) ; à instruire porte par porte** — 5 : `koordinationRepository.todoOrganisation` (6), `sonstigeAntraegeRepository.abzugStornieren` (6), `fahrgemeinschaftenRepository.fahrerAusgefallen` (6), `unterkunftRepository.zahlungErfassen` (5), `koordinationRepository.berichtAlsGelesen` (3)
- **cause (vi) : à instruire porte par porte** — 5 : `notationRepository.stellungnahmeSpeichern` (5), `funktionenRepository.funktionenBestaetigen` (5), `dokumentAblage.rueckgabe` (4), `dokumentAblage.geteilt` (3), `dokumentAblage.unterschreiben` (3)
- **cause (iii+vi) : K4 doit rendre la famille par variante (mesuré ce jour : 0 rendue) ; à instruire porte par porte** — 5 : `unterkunftRepository.freigeben` (7), `unterkunftRepository.anlegen` (5), `dokumentAblage.akzeptieren` (4), `dokumentAblage.freigeben` (4), `dokumentAblage.zuordnen` (4)
- **cause (iii+iv+vi) : K4 doit rendre la famille par variante (mesuré ce jour : 0 rendue) ; l'app doit poser l'ancre ou l'id sur l'objet (balayage négatif du 14.10 : 0 gagnée sur 116 lignes) ; à instruire porte par porte** — 3 : `sonstigeAntraegeRepository.checkinKorrigieren` (7), `fahrgemeinschaftenRepository.fahrerZurueck` (6), `sonstigeAntraegeRepository.vorschussAbziehen` (5)
- **cause (iii+v) : K4 doit rendre la famille par variante (mesuré ce jour : 0 rendue) ; aucun appelant d'écran : la coordination tranche** — 2 : `unterkunftRepository.belegungAendern` (6), `notationRepository.bewertungZuruecknehmen` (3)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « <id de l'Aushang rendu par erstellen> » — valeur de remplacement.** — 2 : `anschlaegeRepository.lesungZuruecknehmen` (6), `anschlaegeRepository.alsGelesen` (5)
- **la recette du registre interpole eingabe.dossierId, eingabe.grund, qu'AUCUN de ses 2 gestes en faute ne porte : recette à refaire** — 1 : `koordinationRepository.entscheidungZuruecknehmen` (2)
- **la recette interpole une valeur qui n'existe pas telle quelle dans l'eingabe (${quelleLabel(q)}) : le DSL interpole, il ne transforme pas** — 1 : `notationRepository.regelnSpeichern` (6)
- **la recette interpole eingabe.belegungId, encore valeur de remplacement ou absente d'une variante ok (K4)** — 1 : `unterkunftRepository.belegungWiederOeffnen` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : src/modules/lohn/components/LohnBereich.jsx:340 (mk, l'état du mois affiché), :680 (monat: mk — c'est LE MOIS À L'ÉCRAN qui part dans la porte, pas un** — 1 : `lohnRepository.freigeben` (1)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « m03\\|grundlohn\\|\\|2026-12-01 » = konditionSchluessel(k) + « \\| » + gueltigAb (src/modules/lohn/konditionen.js:125-134,183). Le bouton «** — 1 : `lohnRepository.konditionenZuruecknehmen` (1)
- **la recette du registre interpole eingabe.datum, qu'AUCUN de ses 5 gestes en faute ne porte : recette à refaire** — 1 : `fahrgemeinschaftenRepository.empfangBestaetigen` (5)
- **la recette du registre interpole eingabe.datum, eingabe.grund, qu'AUCUN de ses 7 gestes en faute ne porte : recette à refaire** — 1 : `fahrgemeinschaftenRepository.empfangZurueckziehen` (7)
- **la recette du registre interpole eingabe.datum, eingabe.grund, qu'AUCUN de ses 6 gestes en faute ne porte : recette à refaire** — 1 : `fahrgemeinschaftenRepository.mitfahrtAbsagen` (6)
- **cause (v+vi) : aucun appelant d'écran : la coordination tranche ; à instruire porte par porte** — 1 : `fahrgemeinschaftenRepository.stornoKaskade` (0)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « {id du Befund posé par befundAnlegen} » — valeur de remplacement (règle 4, accolades). src/modules/statistik/components/Wirtschaft.jsx:** — 1 : `befundRepository.aufgabeVerknuepfen` (2)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « {id du Befund posé par befundAnlegen} » — valeur de remplacement. Wirtschaft.jsx:621 (bouton, onClick={()=>ruf(()=>befundRepository.bef** — 1 : `befundRepository.befundAbschliessen` (2)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : Formulaire de création trouvé et praticable pour titel/besitzerRolle/frist/nachweis/belege/betrag (src/modules/statistik/components/Wirtschaft.jsx:248** — 1 : `befundRepository.befundAnlegen` (5)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « dr:q:re:RE-VT2609-9001>kasten:VT2609-B01>weistNach » — un id composite RÉEL (pas de remplacement), mais fusionné en une seule chaîne (w** — 1 : `dokumentregisterZeigerRepository.vorschlagBestaetigen` (3)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : Même obstacle que vorschlagBestaetigen : DatencenterSituationen.jsx:57-70,126-127 (bouton "Verwerfen", data-anker="datencenter.vorschlag.verwerfen"),** — 1 : `dokumentregisterZeigerRepository.vorschlagVerwerfen` (2)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.eingabe={wurzel,ziel:{art,id},rolle,herkunft} — valeurs réelles, pas de placeholder. Mais le SEUL chemin UI qui mène à cette porte (bouton "✦** — 1 : `dokumentregisterZeigerRepository.zeigerSetzen` (3)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : DANGER DE FAUX VERT, relevé par S2 et vérifié : l'id est composite et porte un remplacement, « uz:<id du contrat de vt2609-uk-03>:2026-11 » — la maiso** — 1 : `unterkunftZahlungRepository.erfassen` (5)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « uz:<id du contrat de vt2609-uk-03>:2026-12 » — un composite dont la partie « <id du contrat de vt2609-uk-03> » est une valeur de rempla** — 1 : `unterkunftZahlungRepository.klaerung` (7)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « uz:<id du contrat de vt2609-uk-03>:2026-11 » — même obstacle que klaerung. UnterkunftVertraege.jsx:148-166 (korrigieren(z)) agit sur z.** — 1 : `unterkunftZahlungRepository.korrigieren` (7)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « uz:<id du contrat de vt2609-uk-03>:2026-12 » — même obstacle que klaerung. UnterkunftVertraege.jsx:167-176 (zahlungLoeschen(z)) agit su** — 1 : `unterkunftZahlungRepository.loeschen` (7)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.vertragId = « <id du contrat de vt2609-uk-03> » — valeur de remplacement. UnterkunftVertraege.jsx:69-77 (planErzeugen(v)) appelle avec v.id (r** — 1 : `unterkunftZahlungRepository.planErzeugen` (5)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « <id de l'Aushang rendu par erstellen> » — valeur de remplacement (règle 4). Confirmé indépendamment par le drehbuch lui-même : la scène** — 1 : `anschlaegeRepository.aendern` (7)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « {id de la proposition posée par vorschlagen} » — id de remplacement ; felder.massnahme est le texte CORRIGÉ (nouveau), pas l'original à** — 1 : `entscheidungRepository.korrigieren` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : **(iv) ÉTAIT FAUX, ET CE N'EST PAS MOI QUI L'AI TROUVÉ.** La fenêtre « Ancres d'app » l'a mesuré le 14.10 (`docs/AUTOPILOT/VT2609/LAUF-4/ANCRES-APP/00** — 1 : `entscheidungRepository.statusSetzen` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : FgProbleme.jsx:27-36 (écran fahrgemeinschaft, rôle coordination) : bouton réel « Geklärt » sur chaque carte .drow affichant p.text en clair — MAIS p.t** — 1 : `fgProblemRepository.geklaert` (7)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : Appelant réel trouvé et vérifié : App.jsx:19903-19920 (panneau « MEINE FAHRGEMEINSCHAFT », écran ma:profil), melden(f,"sonstiges",fragetext) → fgProbl** — 1 : `fgProblemRepository.melden` (5)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : Même écran et même obstacle que geklaert : id de remplacement, p.text (readable) absent de l'eingabe de wiederOeffnen.** — 1 : `fgProblemRepository.wiederOeffnen` (7)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « <id de la Zuordnung B02 de vt2609-uk-01> » — valeur de remplacement.** — 1 : `unterkunftZuordnungRepository.aendern` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « <id de la Zuordnung B07 de vt2609-uk-01> » — valeur de remplacement, même famille que unterkunftVertragRepository.beenden.** — 1 : `unterkunftZuordnungRepository.beenden` (7)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « <id de la Zuordnung B07 de vt2609-uk-01 close par beenden> » — valeur de remplacement.** — 1 : `unterkunftZuordnungRepository.wiederOeffnen` (7)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : src/legacy/App.jsx:16754,16805 (auditZuordnung/auditManuellWeg) : le SEUL chemin vers cette porte écrit TOUJOURS grund="In der Statistik manuell entfe** — 1 : `rechnungRepository.aufheben` (7)

### PAQUET CET-S3 — 125 portes, dont **11 à travailler** (0 levées, 11 candidates) et 114 motivées

**Modules (entiers, à personne d'autre)** : `dossierRepository`, `verwaltungRepository`, `zeitbefundRepository`, `statistikRepository`, `kraftstoffRepository`, `nichtkonformitaetenRepository`, `lohnKlaerungRepository`, `kettenRepository`, `projekteRepository`, `distanzRepository`, `dokumentregisterRepository`, `lehrenRepository`, `unterkunftVertragRepository`, `klaerungRepository`, `lnRepository`, `aktenRepository`, `bestaetigungRepository`, `fgVorschlagRepository`, `ln`, `lohnExportRepository`.

#### CET-S3 · À ÉCRIRE — prérequis LEVÉ (0)

| Porte | Gr. | Fautes | Pourquoi elle est libre AUJOURD'HUI |
|---|---|---|---|
| — | | | aucune porte de ce paquet n'a son prérequis levé ce jour |

#### CET-S3 · À RELIRE, PUIS ÉCRIRE OU MOTIVER — candidates mesurées (11)

La recette du registre bute sur une valeur de remplacement, mais l'eingabe porte AUJOURD'HUI une clef que l'écran montre. Ouvre le fichier cité au registre : si la ligne rend cette valeur, vise par elle ; sinon, rends le motif. **Une candidate n'est pas une promesse.**

| Porte | Gr. | Fautes | La clef visible mesurée dans l'eingabe |
|---|---|---|---|
| `verwaltungRepository.dokumentEndgueltigLoeschen` | II | 6 | `typName`, `mitarbeiterName` |
| `verwaltungRepository.dokumentWiederherstellen` | II | 6 | `typName`, `mitarbeiterName` |
| `statistikRepository.kostenmodellZuruecksetzen` | IV | 6 | `monat` |
| `dossierRepository.ketteVermerken` | II | 4 |  |
| `dossierRepository.weitergeben` | II | 4 |  |
| `verwaltungRepository.dokumentAnfordern` | IV | 4 | `typId` |
| `dossierRepository.loesungBestaetigen` | II | 3 |  |
| `zeitbefundRepository.korrekturAlsGelesen` | II | 3 |  |
| `dossierRepository.aufschieben` | II | 2 |  |
| `dossierRepository.entscheiden` | II | 2 |  |
| `zeitbefundRepository.abrechnungZuruecknehmen` | II | 1 |  |

#### CET-S3 · NON ATTRIBUÉES — leur motif (114)

- **cause (iv) : l'app doit poser l'ancre ou l'id sur l'objet (balayage négatif du 14.10 : 0 gagnée sur 116 lignes)** — 23 : `verwaltungRepository.einsatzFreigabeEntscheiden` (7), `kraftstoffRepository.bewegungStornieren` (7), `kraftstoffRepository.lohnabzugStornieren` (7), `kraftstoffRepository.pruefungWiederOeffnen` (7), `kraftstoffRepository.rueckzahlungWiederOeffnen` (7), `kraftstoffRepository.tankbelegWiederherstellen` (7), `distanzRepository.setzen` (7), `verwaltungRepository.dokumentLoeschen` (6), `verwaltungRepository.dokumentTypPflichtUmschalten` (6), `verwaltungRepository.einsatzFreigabeZurueckziehen` (6), `verwaltungRepository.kostenLoeschen` (6), `statistikRepository.eigeneKostenLoeschen` (6), `statistikRepository.eigeneKostenWiederherstellen` (6), `distanzRepository.adresseGeaendert` (5), `lnRepository.einreichen` (5), `verwaltungRepository.dokumentPruefen` (4), `verwaltungRepository.urlaubSpeichern` (4), `lehrenRepository.lehreSchreiben` (3), `bestaetigungRepository.zeileEntfernt` (3), `zeitbefundRepository.kastenNachPlan` (2), `kraftstoffRepository.belegErgaenzen` (2), `kraftstoffRepository.belegEinreichen` (1), `kraftstoffRepository.lohnabzugBestaetigen` (1)
- **cause (v) : aucun appelant d'écran : la coordination tranche** — 14 : `distanzRepository.setzenViele` (7), `dokumentregisterRepository.ficheZuruecknehmen` (7), `verwaltungRepository.einsatzFreigabeAnfordern` (6), `distanzRepository.entfernenWo` (6), `dossierRepository.abgleichen` (5), `verwaltungRepository.uebertragVerfallBuchen` (5), `kraftstoffRepository.tuevAbweisen` (5), `dokumentregisterRepository.ablegen` (5), `dossierRepository.anlegen` (4), `kettenRepository.abbrechen` (1), `aktenRepository.setzen` (1), `verwaltungRepository.dokumentAblaufMelden` (0), `kettenRepository.schrittWiederholen` (0), `dokumentregisterRepository.ablegenViele` (0)
- **cause (iii+iv) : K4 doit rendre la famille par variante (mesuré ce jour : 0 rendue) ; l'app doit poser l'ancre ou l'id sur l'objet (balayage négatif du 14.10 : 0 gagnée sur 116 lignes)** — 11 : `verwaltungRepository.psaBestellungLoeschen` (8), `verwaltungRepository.urlaubStornieren` (8), `verwaltungRepository.psaArtikelLoeschen` (7), `kraftstoffRepository.ablehnen` (7), `statistikRepository.zuordnungSetzen` (6), `statistikRepository.zuordnungenEntscheiden` (6), `kraftstoffRepository.annehmen` (6), `kraftstoffRepository.belegverlustErfassen` (6), `verwaltungRepository.psaBestellungLiefern` (5), `verwaltungRepository.urlaubVerbuchen` (5), `kraftstoffRepository.einreichen` (5)
- **cause (vi) : à instruire porte par porte** — 11 : `verwaltungRepository.schulungSpeichern` (5), `kraftstoffRepository.tankbelegDirektAnlegen` (5), `nichtkonformitaetenRepository.bewerten` (4), `nichtkonformitaetenRepository.sofortmassnahme` (4), `nichtkonformitaetenRepository.wirksamkeitPruefen` (4), `nichtkonformitaetenRepository.massnahmeHinzufuegen` (3), `zeitbefundRepository.kastenNachPlanZuruecknehmen` (2), `zeitbefundRepository.qualifizierungZuruecknehmen` (2), `nichtkonformitaetenRepository.erklaerungAbgeben` (2), `nichtkonformitaetenRepository.schliessen` (2), `zeitbefundRepository.abwesenheitZuruecknehmen` (1)
- **cause (iii) : K4 doit rendre la famille par variante (mesuré ce jour : 0 rendue)** — 10 : `kraftstoffRepository.belegverlustZuruecknehmen` (9), `statistikRepository.kostenmodellSetzen` (7), `dossierRepository.wiederOeffnen` (5), `verwaltungRepository.dokumentSpeichern` (5), `verwaltungRepository.psaArtikelSpeichern` (5), `verwaltungRepository.psaBestellungSpeichern` (5), `zeitbefundRepository.durchfuehrungSetzen` (4), `zeitbefundRepository.istSetzen` (3), `nichtkonformitaetenRepository.massnahmeZurueckziehen` (3), `zeitbefundRepository.qualifizieren` (2)
- **cause (iii+vi) : K4 doit rendre la famille par variante (mesuré ce jour : 0 rendue) ; à instruire porte par porte** — 2 : `statistikRepository.eigeneKostenSpeichern` (6), `nichtkonformitaetenRepository.erfassen` (2)
- **la recette interpole eingabe.dokumentId, encore valeur de remplacement ou absente d'une variante ok (K4)** — 1 : `verwaltungRepository.medizinischOeffnen` (5)
- **cause (v+vi) : aucun appelant d'écran : la coordination tranche ; à instruire porte par porte** — 1 : `verwaltungRepository.urlaubJahrUebernehmen` (6)
- **cause (iii+v+vi) : K4 doit rendre la famille par variante (mesuré ce jour : 0 rendue) ; aucun appelant d'écran : la coordination tranche ; à instruire porte par porte** — 1 : `statistikRepository.rechnungZeitraumSetzen` (7)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : carte sans id (LeitstandAnfragen.jsx:383-384) ; {anfrageId}** — 1 : `kraftstoffRepository.anfrageWiederOeffnen` (7)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : case label.kf-frei-tgl input (l.505-506) : un clic l inverse ; eingabe n a que maId** — 1 : `kraftstoffRepository.aufrechnungFreischalten` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : kraftstoff.beleg-uebernehmen (LeitstandBelege.jsx:161) identique sur chaque carte [data-anker=kraftstoff.beleg] (l.239) sans id ; {belegId}** — 1 : `kraftstoffRepository.belegPruefen` (5)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : fil par carte (l.360-362, TransaktionsChat.jsx:53-76) ; {transaktionId}** — 1 : `kraftstoffRepository.chatSenden` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : kraftstoff.beleg-erinnern (l.313) sur chaque carte ; {belegId}** — 1 : `kraftstoffRepository.erinnern` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : carte kraftstoff.anfrage sans id (LeitstandAnfragen.jsx:220, 386-404) ; {anfrageId}** — 1 : `kraftstoffRepository.freigabeKorrigieren` (7)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : recette : fuelle input.inp.search[placeholder="Mitarbeiter suchen …"] = $eingabe.maName (LohnBereich.jsx:2317) ; klick .kf-saldozeile button:has-text(** — 1 : `kraftstoffRepository.lohnabzugAblehnen` (4)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : bouton « 💶 Vom Lohn abziehen » sans ancre (l.525-530) ; recette [data-anker="kraftstoff.saldo"]:has-text("${eingabe.maName}") button:has-text("Vom Lo** — 1 : `kraftstoffRepository.lohnabzugVorschlagen` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : recette .kf-item.rot:has-text("${eingabe.maName}") button.fp-einst-btn (LeitstandRueckzahlungen.jsx:106-116)** — 1 : `kraftstoffRepository.rueckzahlungAnfordern` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : recette .kf-item.orange:has-text("${eingabe.maName}") button:has-text("${eingabe.artLabel}") (l.184-194)** — 1 : `kraftstoffRepository.rueckzahlungErledigen` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : postfach › Kasten › button[title="Tankbeleg entfernen"] (BaustellenPostfach.jsx:1274, 992-1004) ; {belegId}** — 1 : `kraftstoffRepository.tankbelegDirektLoeschen` (7)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : carte .kf-item.orange (l.196-197) + Grund obligatoire (l.54-61) ; {transaktionId}** — 1 : `kraftstoffRepository.vorschussFehlend` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « <id du cas au statut « Frage gesendet »> » — valeur de remplacement.** — 1 : `lohnKlaerungRepository.antworten` (5)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « <id d'un cas ouvert au statut « Klärung erforderlich »> » — valeur de remplacement.** — 1 : `lohnKlaerungRepository.fallVerwerfen` (6)
- **la recette du registre est une esquisse : elle nomme encore en prose ce qu'elle devrait viser (<champ frage, sans ancre trouvée>)** — 1 : `lohnKlaerungRepository.fragen` (7)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « <id du cas au statut « für Lohn freigegeben »> » — valeur de remplacement. Même obstacle que fragen.** — 1 : `lohnKlaerungRepository.freigabeZuruecknehmen` (7)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « <id du cas au statut « geklärt »> » — valeur de remplacement.** — 1 : `lohnKlaerungRepository.freigeben` (5)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « <id du cas au statut « Antwort erhalten »> » — valeur de remplacement.** — 1 : `lohnKlaerungRepository.geklaert` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « <id d'un cas écarté par fallVerwerfen> » — valeur de remplacement.** — 1 : `lohnKlaerungRepository.verwerfenZuruecknehmen` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe={ketteId:"abwesenheit:2026-W49_0_2_0:jonas weber",schritte:["bestaetigung_anfordern"],von,drole,basis}. Bouton « Ja geben » trouvé et praticab** — 1 : `kettenRepository.freigeben` (5)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe={ketteId:"abwesenheit:2026-W49_0_2_0:jonas weber",schritt:"bestaetigung_anfordern",von,drole,woche,darfEingeplant,...,basis}. Même obstacle qu** — 1 : `kettenRepository.schrittAusfuehren` (5)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : Même obstacle d'ouverture que starten/freigeben/schrittAusfuehren (ketteId composite indécomposable), PLUS un second obstacle indépendant et suffisant** — 1 : `kettenRepository.schrittZurueckziehen` (7)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe={ketteId:"abwesenheit:2026-W49_0_2_0:jonas weber",von,drole,basis} — contrairement à vorbereiten (eingabe.kontext donne baustelle/abwesender e** — 1 : `kettenRepository.starten` (3)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : carte [data-anker=projekte.projekt] sans id (ProjekteBereich.jsx:505), eingabe.id = « <id du projet VT2609-B03 Karlsruhe> » ; le patch change de champ** — 1 : `projekteRepository.aendern` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.projektId = « <id du projet VT2609-B03 Karlsruhe> » — valeur de remplacement (règle 4). Le texte narratif nomme une Baustelle, mais ce n'est p** — 1 : `projekteRepository.nachtragErfassen` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « <id du Nachtrag N-001 de VT2609-B03> » — valeur de remplacement.** — 1 : `projekteRepository.nachtragStatus` (8)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.projektId et varianteId = valeurs de remplacement (« <id du projet...> », « <id de la variante enregistrée> »).** — 1 : `projekteRepository.varianteAnnehmen` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.projektId = « <id du projet VT2609-B03 Karlsruhe> » — valeur de remplacement, même obstacle que nachtragErfassen malgré l'absence d'un second** — 1 : `projekteRepository.varianteSpeichern` (3)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.projektId et varianteId = valeurs de remplacement.** — 1 : `projekteRepository.varianteVerwerfen` (7)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « <id lehre:ln:… rendu par lehreSchreiben> » — id de remplacement, même famille que les autres portes « clôturer/rouvrir une fiche créée** — 1 : `lehrenRepository.lehreSchliessen` (3)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : Même obstacle que lehreSchliessen : id de remplacement.** — 1 : `lehrenRepository.lehreWiederoeffnen` (3)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « <id du contrat de vt2609-uk-03> » — valeur de remplacement, même obstacle que beenden.** — 1 : `unterkunftVertragRepository.aendern` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « <id du contrat de vt2609-uk-03> » — valeur de remplacement (règle 4). vt2609-uk-03 nomme l'Unterkunft, pas le contrat lui-même ; aucun** — 1 : `unterkunftVertragRepository.beenden` (7)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : eingabe.id = « <id du contrat de vt2609-uk-03 clos par beenden> » — valeur de remplacement, même obstacle que beenden.** — 1 : `unterkunftVertragRepository.wiederOeffnen` (7)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : Deux écrans réels trouvés (LnManagementView.jsx:710-720 bouton « Abschließen » sur le fil de clarification ; DurchfuehrungBoard, cloche ln_klaerung av** — 1 : `klaerungRepository.abschliessen` (7)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : DurchfuehrungBoard.jsx:410 (écran durchfuehrung, rôle einsatzleiter) : bouton réel « Antworten » sur le fil ouvert par klaerungRepository.fragen, mais** — 1 : `klaerungRepository.antworten` (6)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : hooks.js:89-96 (écran ma:plan) : lnRepository.entfernen({key:eintrag.key, grund}) — mais eingabe={key,grund} SEUL, contrairement à einreichen (même mo** — 1 : `lnRepository.entfernen` (7)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : Appelant réel trouvé (repository.js:768/792, cascade de fahrgemeinschaftBestaetigen/Ablehnen, ancres réelles fg.vorschlag-bestaetigen/fg.bestaetigen s** — 1 : `fgVorschlagRepository.entfernen` (0)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : Appelant réel trouvé (LnManagementView.jsx:427-428/578, onglet « Nach Tag », panneau inline sur la carte .ln-card) : bouton « Sakra anschreiben », tex** — 1 : `ln.sakraAnschreiben` (5)
- **aucune recette au registre : la productrice n'aurait rien à écrire — relevé : RECLASSÉE DE VI VERS I PAR CET LE 14.10, ET MA NOTE PRÉCÉDENTE ÉTAIT FAUSSE SUR DEUX POINTS. (1) Elle disait « aucun appelant .jsx trouvé » : il y en** — 1 : `lohnExportRepository.hinterlegen` (4)

## LA FENÊTRE CET EST ROUVERTE — 15.10.2026, Opus 5, branche `l4c-cet`

| Date | État | Quoi |
|---|---|---|
| 15.10.2026 00:20 | **PAQUETS PRÊTS — socle `4f70dd84c` (train 75)** | La fenêtre arrêtée à 23:25 reprend sur un autre compte, en Opus 5. Premier `git fetch` : `origin/lauf4-cet-reprise` (`af4cfe76b`) portait UN commit d'avance — son passage de main — repris tel quel sur `l4c-cet` (cherry-pick, 11 lignes, 0 conflit). Rien d'autre n'attendait. `npm ci` : 452 paquets, 14 s. **Les trois paquets sont écrits et disjoints : S1 109 portes (19 modules), S2 125 (20), S3 125 (20), travail équilibré 13 · 11 · 11.** La coordination peut créer les trois sessions avec ces paquets comme brief. |
| 15.10.2026 00:20 | **ZÉRO PORTE LIBRE, ET C'EST LE RÉSULTAT — PAS UN ÉCHEC DE MESURE** | 359 portes : **0 levée, 35 candidates mesurées, 324 motivées**. Cinq instruments successifs disaient 121, puis 22, 15, 9, 1 — chacun corrigé par la mesure suivante, et le tableau de la section précédente dit lequel mentait sur quoi. La dernière est tombée non sur une règle mais sur une POSE D'ESSAI : `lohnRepository.konfigSetzen` rend **+5 jouables, 0 fautif**, et deux de ses cinq gains attendent un refus que l'ABSENCE D'ONGLET produirait (`qm` est `nurSuivi`). Faux vert, pas posé. |
| 15.10.2026 00:20 | CE QUE LE JUGE DIT DE MA TÊTE | `_outils/portes.mjs` exécuté : **7 283 gestes · 3 941 jouables · 560 portes · 136 écrites · 20 par dessein · 359 à combler** (V 47 · IV 135 · II 103 · III 31 · I 38 · VI 5), 1 898 fautes de registre. **Catalogue inchangé : 136 familles, aucun gabarit posé ce soir, 0 fichier de `src/` modifié.** C'est voulu : ce push n'est pas une pose, c'est un partage de travail. |
| 15.10.2026 00:20 | **BLOQUÉ — la question, une seule** | **Un refus obtenu parce que le rôle ne voit même pas l'onglet compte-t-il comme un refus de la PORTE ?** Ma recommandation : NON. Si OUI, `konfigSetzen` se pose ce soir (+5) et toutes les variantes `falscher-akteur` jouées par un rôle sans écran deviennent écrivables ; si NON, elles rejoignent l'arbitrage du groupe V. Le gabarit mesuré attend sous `_outils/paquets/essai-konfigSetzen.json`. |
| 15.10.2026 00:20 | CE QUE J'ATTENDS DE QUI PEUT LEVER, DANS CET ORDRE | ① **K4, la famille par variante (groupe III, 31 portes)** : 0 rendue à ce jour. ② **L'app, les ancres (groupe IV, 135 portes)** : les 17 candidates de classe B de ce partage disent OÙ poser, une par une. ③ **La coordination, le groupe V (47 portes)** : il ne se comble pas, il se tranche. |

## CORRECTION MESURÉE DU PARTAGE — 15.10.2026, seconde fenêtre Opus 5 sur `l4c-cet`

**MODÈLE EXIGÉ : claude-opus-5** — vérifié par `get_session` : `session_context.model` = `claude-opus-5`,
`external_metadata.last_served_model` = `claude-opus-5`. Clause 548 tenue.

**DEUX FENÊTRES CET ONT TRAVAILLÉ LA MÊME NUIT, ET JE NE RECOMMENCE NI N'ÉCRASE RIEN.** J'ai été lancée sur le
même mandat, partie de `origin/v2-socle`, et j'ai trouvé `origin/l4c-cet` avec trois commits d'avance au moment
de pousser. **J'ai fondu sa branche dans la mienne et gardé SA page et SES trois paquets**, parce qu'ils sont
plus complets que les miens (modules entiers, les 359 portes couvertes) et que deux découpages concurrents sur
la même page feraient briefer les trois productrices sur le mauvais. Mon découpage à moi reste dans l'histoire
(`193e82666`) et n'est pas à reprendre. **Ce qui suit est la seule chose que j'ajoute : une mesure qui corrige
un motif, et le chiffre qui en dépend.**

**LÀ OÙ SA MESURE L'EMPORTE SUR LA MIENNE, ET JE LE DIS D'ABORD.** Sur `lohnRepository.konfigSetzen`, j'avais
écrit « mûre, prérequis levé » en ne nommant que le piège de forme (la clef nichée `vorher.<champ>`). Elle est
allée plus loin : elle a **écrit le gabarit et l'a mesuré au banc** (+5 jouables, 0 devenu fautif), puis vu que
deux gains n'attendent pas `ok` et que leur refus viendrait de ce que `qm` ne monte même pas le bouton
(`NUR_SUIVI_ROLLEN`, `src/modules/lohn/rechte.js:91`). **Elle n'a pas posé, et elle a raison** : j'avais une
lecture, elle a une mesure. Sa question à la coordination tient, et ma recommandation est la même : NON.

### LE MOTIF « (iv) : 0 GAGNÉE SUR 116 LIGNES » N'EST PLUS ÉTABLI — L'INSTRUMENT QUI L'A DIT EST AVEUGLE DE DEUX LIGNES

Le partage motive les 135 portes du groupe IV par « le balayage négatif du 14.10 a relu 116 lignes qui déclarent
un manque, 6 portaient une prise, **0 porte n'a été gagnée** ». Ce chiffre est hérité, et **l'instrument qui l'a
produit ne pouvait pas le trouver** : `_outils/manque-comble.mjs` relit une **fenêtre de lignes autour du numéro
cité** — `src.slice(L-2, L+1)`, soit les lignes 507 à 509 pour une citation « :508 ». Un numéro de ligne
appartient à l'arbre où il a été écrit ; **deux lignes de dérive suffisent à rendre le balayage aveugle**, et
c'est arrivé.

**La preuve, sur la porte la plus lourde du groupe :** mon registre écrit, pour
`chatRepository.nachrichtZuruecknehmen`, « Chaque bulle (`<div key={m.id} className="bub">`, **ligne 508**) ne
porte AUCUN attribut DOM réel (ni data-anker ni data-id) ». Au socle, la **ligne 510** de
`src/modules/chat/components/MaChatSchichten.jsx` est
`<div key={m.id} data-anker={"ma-chat.nachricht." + m.id} className={"bub" + …}>`, et le 🗑 a la sienne à
la :528. Le balayage lisait 507-509. Il a manqué la cible d'une ligne.

**SIX PORTES DU MODULE `chat` SONT LEVÉES, ET J'AI MESURÉ LES TROIS CONDITIONS, PAS UNE.** Une porte n'est libre
que si (1) l'ancre existe à l'écran, (2) la clef qui s'y interpole est dans l'eingabe de **chaque geste EN
FAUTE** — c'est le bon dénominateur, et c'est la 5ᵉ leçon de ce partage, que j'applique ici — et (3)
l'interpolation dans une ancre est permise.

1. **Côté écran, au socle, ancres relues une par une** (`MaChatSchichten.jsx`, `DispoPosteingang.jsx`) :
   `ma-chat.nachricht.<m.id>` (:510) · `ma-chat.nachricht-zurueckziehen.<m.id>` (:528) ·
   `ma-chat.nachricht-bearbeiten.<m.id>` (:526) · `ma-chat.nachricht-text.<m.id>` (:542) ·
   `ma-chat.nachricht-speichern.<m.id>` (:546) · `ma-chat.lesung-zuruecknehmen` (:466, FIXE) ·
   `ma-chat.fil.<konvId>` (:211, :232) · `postfach.fil.<konvId>` (:137) ·
   `postfach.fil-archivieren.<konvId>` (:155) · `postfach.fil-reaktivieren.<konvId>` (:153) ·
   `postfach.zeige-archiv` (:110).
2. **Côté Drehbuch, sur les 35 gestes EN FAUTE pris un par un** (le juge exécuté, pas l'union des gestes) :
   **tous portent `konvId` réel** (`b_23-11-29-11-26_b7`, `b_30-11-06-12-26_b18`, `a_lohn_jonas-weber`), et les
   13 gestes des deux portes de message portent **`nachrichtId` réel** (`c-lauf4-k4-m07-01`, `-02`, `-03`,
   `-11`, `-12`). **ZÉRO valeur de remplacement sur les 35.** Catalogue à 0 faute, 3 941 jouables au socle.
3. **L'interpolation dans une ancre est acquise** depuis K9 `24b210fd1` (12.10), vérifiée en pratique par S2 le
   13.10 — c'est très exactement ce qui rend ces six portes libres sans que personne ne pose quoi que ce soit.

| Porte | Gestes en faute | Classe au partage | Classe mesurée | Le chemin relu |
|---|---|---|---|---|
| `chatRepository.nachrichtZuruecknehmen` | 7 (4 `ok`, 3 `refus`) | C, (iv) non levée | **LEVÉE** | `ma-chat.fil.${eingabe.konvId}` → `ma-chat.nachricht-zurueckziehen.${eingabe.nachrichtId}` → `grund` obligatoire |
| `chatRepository.nachrichtBearbeiten` | 6 (4 `ok`, 2 `refus`) | C, (iv) non levée | **LEVÉE** | `ma-chat.nachricht-bearbeiten.${eingabe.nachrichtId}` → `ma-chat.nachricht-text.${…}` = `${eingabe.text}` → `ma-chat.nachricht-speichern.${…}` |
| `chatRepository.archivieren` | 6 (4 `ok`, 2 `refus`) | C, (iv) non levée | **LEVÉE** | `postfach.fil-archivieren.${eingabe.konvId}` ; `grund` sur `passage`, absent sur `ohne-g0` qui attend pourtant `ok` |
| `chatRepository.reaktivieren` | 6 (4 `ok`, 2 `refus`) | C, (iv) non levée | **LEVÉE** | `postfach.zeige-archiv` puis `postfach.fil-reaktivieren.${eingabe.konvId}` |
| `chatRepository.lesungZuruecknehmen` | 5 (3 `ok`, 2 `refus`) | C, (iv) non levée | **LEVÉE** | ouvrir le bon fil, PUIS `ma-chat.lesung-zuruecknehmen` — ancre FIXE, donc l'ordre n'est pas négociable |
| `chatRepository.alsGelesen` | 5 (3 `ok`, 2 `refus`) | C, (iv) non levée | **CANDIDATE, chemin à prouver** | `konvId` réel, mais **aucune ancre propre à « marquer lu »** : la lecture est probablement un effet de l'OUVERTURE du fil. Si aucun geste d'écran ne la déclenche seule, elle n'est pas (iv) mais (v) — et c'est un motif, pas un gabarit. |
| **total** | **35** | | **5 levées + 1 candidate** | |

**Hors correction, et je dis pourquoi : `chatRepository.bloeckeVerschieben` (6 fautes, (iv), `src/legacy/App.jsx`).**
Deux de mes propres lignes se contredisent — le pool (iv) la porte, la note du lot W32 la donne bloquée PAR
DESSEIN. Je ne lève rien sur une contradiction non tranchée ; elle reste en classe C et je la tranche à la
relecture des rendus.

**ET LA QUESTION BLOQUANTE DU PARTAGE COMMANDE CES SIX PORTES AUSSI — C'EST LE LIEN QUE PERSONNE N'AVAIT FAIT.**
Chacune des six porte **deux gestes `refus`** (« essai interdit sans ancre d'action »), soit **12 des 35**, et
leurs variantes sont `falscher-akteur` et `recht-entzogen` — dont un acteur `lohn` dans l'écran de chat du
Mitarbeiter, qui ne monte pas cet écran. **C'est exactement le faux vert de `konfigSetzen`, sur six portes de
plus.** Donc : la question posée à la coordination n'est pas une question sur une porte, **elle en commande
dix-neuf gestes au moins, sur sept portes**. Si la réponse est **NON** (ma recommandation, et la sienne), les
gabarits de `chat` se posent quand même pour les **23 gestes `ok`** et les 12 `refus` gardent leur motif écrit —
c'est un bon rendu, pas un rendu partiel.

### CE QUE ÇA CHANGE AU PARTAGE, EN UN SEUL CHIFFRE, ET POUR QUI

Les sept portes de `chatRepository` sont déjà **dans le paquet CET-S1** (le module entier lui est attribué) :
la correction ne déplace aucune porte d'un paquet à l'autre et **ne casse pas la disjonction**. Elle change leur
CLASSE, donc ce que S1 fait d'elles en ouvrant son paquet :

| | Avant | Après |
|---|---|---|
| portes levées, les 359 | 0 | **5** (+1 candidate dont le chemin reste à prouver) |
| gestes en faute que S1 peut servir tout de suite | 0 | **23** `ok` fermes, **+12** `refus` suspendus à la question |

**S1 commence donc par `chat`, et par rien d'autre** : c'est le seul endroit des 359 où les trois conditions
sont mesurées, et c'est un module unique — un écran, un jeu de sélecteurs, cinq gabarits. Mesurer chacun à
`_outils/essai-pose.mjs` **avant** de le rendre, et regarder d'abord ce que chaque geste gagné ATTEND : sur ce
paquet, le piège du faux vert est nommé d'avance et il est réel.

**CE QUE JE NE PRÉTENDS PAS.** Je n'ai re-mesuré que `chat`. Les 116 lignes du balayage sont toutes à reprendre
**par le NOM de l'attribut, jamais par le numéro de ligne cité** ; j'ai montré l'erreur de l'instrument sur un
module, pas purgé le registre. Les 17 candidates de classe B du groupe IV et les 109 autres portes (iv) restent
exactement où le partage les met — avec cette réserve écrite : leur motif « 0 gagnée » repose sur un instrument
dont je viens de prouver qu'il est aveugle de deux lignes.

| Date | État | Quoi |
|---|---|---|
| 15.10.2026 00:45 | **PAQUETS PRÊTS `l4c-cet`** | Les trois paquets de ce partage tiennent et sont ceux à briefer. **Correction mesurée : 5 portes de `chat` LEVÉES + 1 candidate, là où le partage lisait 0 levée** — ancres relues une par une au socle (`ma-chat.nachricht-zurueckziehen.<id>`, `postfach.fil-archivieren.<konvId>`…), clefs vérifiées sur **chacun des 35 gestes EN FAUTE** et non sur leur union, zéro valeur de remplacement. Le motif « (iv) : 0 gagnée sur 116 lignes » n'est plus établi : l'instrument qui l'a dit relisait `slice(L-2, L+1)` et l'ancre était deux lignes plus bas. **La question bloquante du partage commande 12 de ces 35 gestes aussi** (variantes `falscher-akteur`/`recht-entzogen` jouées par un rôle qui ne monte pas l'écran) : même faux vert que `konfigSetzen`, sur six portes de plus, **recommandation NON**, et les 23 gestes `ok` se servent sans attendre. Branche de l'autre fenêtre FONDUE, rien d'écrasé. `npm ci` **code nu 0** · juge au socle **3 941 jouables, catalogue 0 faute** · `src/` **0 fichier modifié** · catalogue **0 gabarit posé** : ce push n'attribue que du travail. |

### L'INSTRUMENT AVEUGLE EST RÉPARÉ, ET IL REND 29 PORTES À RELIRE + 35 MOTIFS QUI CHANGENT DE PROPRIÉTAIRE

J'avais nommé le défaut sans le réparer, et un défaut nommé qui reste en place est la moitié du travail. Le
registre est à moi : `_outils/prise-par-nom.mjs` remplace `manque-comble.mjs`, et le balayage entier est livré
dans `GABARITS-EN-REVUE/BALAYAGE-PRISES-PAR-NOM.md`.

**Il cherche la prise par le NOM de l'attribut, jamais par le numéro de ligne**, et il ne retient que les
attributs dont la valeur est une EXPRESSION (`data-anker={"x." + id}`, `data-id={d.id}`) : une ancre constante
est la même sur chaque rangée et ne désigne personne. **Deux garde-fous que j'ai dû poser après m'être trompée :**
① au premier jet il rendait **98 portes sur 117** — le bruit de voisinage, un gros fichier portant toujours une
ancre quelque part (c'est ce qui avait déjà rendu nul le premier `ancre-existe.mjs` : « 26 prises » pour
`distanzRepository.setzen`, qui étaient les ancres de sections voisines d'`App.jsx`). Resserré par le NOM de la
porte : **64**. ② Une citation sans dossier n'est acceptée que si elle ne désigne qu'un fichier — `hooks.js`,
`repository.js` et `logic.js` existent dans dix modules : **9 écartées pour ambiguïté**, au lieu d'être appariées
au hasard.

| Mesure, socle `4f70dd84c` | Portes |
|---|---|
| à combler dont le registre DÉCLARE un manque de prise | 117 |
| dont un fichier cité porte une prise PAR ÉLÉMENT se rapportant à la porte | 64 |
| **dont une clef commune à TOUS les gestes EN FAUTE vise cette prise** → à relire en priorité | **29** |
| **dont la prise existe mais qu'aucune clef en faute ne vise** → l'obstacle CHANGE DE PROPRIÉTAIRE (app → K4) | **35** |

**LE CROISEMENT EST LE SEUL QUI VAUT, et il tranche dans les deux sens.** Une prise n'ouvre une porte que si le
geste sait la viser. La famille `bueroRepository` (5 portes, 31 gestes en faute) le montre : l'ancre que je
réclamais **est posée, et au meilleur endroit** — pas sur la rangée (`BueroTab.jsx:603`, le `<tr>` est bien nu,
mon relevé est juste) mais **sur chaque bouton d'action** (`:638`,
`data-anker="lohn.buero.pruefung-aufheben" data-buero-key={e.id}`, forme K16). Et pourtant aucune des cinq n'est
libre : leur `eingabe.id` est une chaîne de remplacement dans **chacun** des 31 gestes. **Il n'y a rien à
interpoler : ces cinq portes ne sont plus à demander à l'app, elles sont à demander à K4.**

**CE QUI CHANGE POUR ANC1 AVANT QU'ELLE POSE QUOI QUE CE SOIT.** La décision ② du lancement lui dit de
**commencer** par `data-id={b.id}` sur les rangées de Berichte (`TeamleiterBereich.jsx:307`,
`GfCockpit.jsx:909`), « sur la même ligne, sans décaler de ligne ». **C'est déjà posé au socle, sous un autre
nom** : `TeamleiterBereich.jsx:307` et `:345` portent `data-koordination-key={b.id}`, et `GfCockpit.jsx:934` la
porte sur le 🗑 — même fonction, déjà en forme K16. Un `data-id` de plus ajouterait un second attribut sur la
même ligne sans rien lever. Et les deux portes visées portent un `id` **réel** dans chacun de leurs gestes en
faute (`berichtAnlageEntfernen` : 5 gestes, `id, anlageId, akteur, rolle` · `berichtAnlageNachreichen` :
3 gestes, `id, anlage, akteur, rolle`) : **ce qui reste à établir n'est pas la rangée du rapport, c'est celle de
la PIÈCE JOINTE** (`anlageId`). Je le dis ici parce que c'est le premier travail d'ANC1 et qu'il est en partie
fait.

**CE QUE JE NE PRÉTENDS PAS, ET LE `✱` N'EST PAS UN VERDICT.** Il dit qu'un attribut porte un nom de clef que le
geste porte aussi — pas que c'est le MÊME objet. 42 portes sur 133 sont citées sous plusieurs fichiers et jusqu'à
CINQ portes sont rabattues sur une même ligne : les 29 se relisent **fichier ouvert**, une par une. Sur les
quatre portes dont l'ancre est apparue le 14.10, **une seule** était écrivable. Je n'ai relu à la main que
`chat` (5 levées + 1 candidate), la famille `bueroRepository` et les deux portes de Bericht ; les 21 autres
prioritaires sont nommées et attendent leur lecture.

| Date | État | Quoi |
|---|---|---|
| 15.10.2026 01:10 | **RENDU `l4c-cet`** | Instrument réparé et livré : `_outils/prise-par-nom.mjs` + `GABARITS-EN-REVUE/BALAYAGE-PRISES-PAR-NOM.md`. **117 portes déclarent un manque de prise · 64 en portent une · 29 à relire en priorité · 35 dont l'obstacle passe de l'app à K4.** Le `0 gagnée sur 116 lignes` qui motivait 135 portes du groupe IV n'est plus établi. Relu à la main : `chat` (**5 levées + 1 candidate**), `bueroRepository` (5 portes : ancre posée sur le BOUTON, `id` de remplacement → **à K4, plus à l'app**), les deux portes de Bericht (**le premier travail d'ANC1 est déjà posé au socle sous le nom `data-koordination-key`**). Deux garde-fous publiés avec l'outil parce que je m'étais trompée d'abord : 98 → 64 par resserrage sur le nom de la porte, 9 citations écartées pour ambiguïté. Juge au socle **3 941 jouables, catalogue 0 faute** · `src/` **0 fichier modifié** · catalogue **0 gabarit posé**. En attente : les branches `l4c-cets1/2/3` n'existent pas encore — rien à relire pour (b). |

### LES 27 PRIORITAIRES RELUES À LA MAIN — 11 LEVÉES, 7 CANDIDATES, 9 MOTIFS NOMMÉS

Relecture complète dans `GABARITS-EN-REVUE/BALAYAGE-PRISES-PAR-NOM.md`. **Deux corrections de mes propres
chiffres d'abord** : ① j'avais écrit « 21 autres prioritaires » en soustrayant 8 des 29, alors que **2
seulement** étaient relues — la famille `bueroRepository` que je comptais est dans les 35 qui changent de
propriétaire, pas dans les 29. Il en restait **27**. ② J'ai rangé `psaArtikelLoeschen` en candidate en écrivant
« le 🗑 n'a pas d'ancre », déduit d'un `grep` tronqué ; ligne ouverte, `VerwaltungBereich.jsx:2617` porte bien
son ancre. Elle est **levée**. Les deux corrections sont écrites à leur place dans le balayage.

**LE FAIT STRUCTUREL QUI A DÉBLOQUÉ LES ONZE, ET IL VAUT POUR TOUT LE GROUPE IV.** L'idiome de l'app n'est pas
« une ancre par bouton » : c'est **une clef par RANGÉE (`data-<module>-key={x.id}`) et une ancre FIXE par GESTE
à l'intérieur**. Mon registre lisait chaque moitié séparément et concluait « l'ancre est la même sur chaque
rangée » ou « la rangée n'a pas d'id » — **les deux vraies, et ensemble elles font un sélecteur** :
`[data-<module>-key="${eingabe.id}"] [data-anker="<module>.<module>.<geste>"]`. Le DSL le résout (`selektorVon`
laisse passer un sélecteur CSS écrit, `seite.mjs:64-78`) et **six gabarits DÉJÀ POSÉS** s'en servent
(`tor-auditMappeRepository-*`, `tor-dokumentAblage-nachfuehren`, `tor-koordinationRepository-berichtSpeichern`).
La forme est éprouvée, pas inventée ce soir.

| Verdict | Portes | Fautes | Lesquelles |
|---|---|---|---|
| **LEVÉES** — rangée, ancre et clefs mesurées des deux côtés | **11** | **65** | `verwaltungRepository.psaBestellungLoeschen` (8) · `psaArtikelLoeschen` (7) · `psaBestellungLiefern` (5) · `koordinationRepository.todoNachricht`, `todoOrganisation`, `todoLoeschen`, `berichtLoeschen` (6 ch.) · `berichtAlsGelesen` (3) · `notationRepository.stellungnahmeLoeschen` (6) · `fuhrparkRepository.ereignisLoeschen`, `kfzKostenLoeschen` (6 ch.) |
| **CANDIDATES** — un côté tient, réserve nommée | **7** | **39** | `stellungnahmeStatus`, `bewertungHinzufuegen`, `berichtStatusSetzen`, `entscheidungRepository.statusSetzen` (6 ch.) · `psaArtikelSpeichern`, `kraftstoffRepository.einreichen`, `vorschussAbziehen` (5 ch.) |
| **NON LEVÉES** — motif nommé, pas reporté | **9** | **52** | à l'APP : `fuhrparkRepository.loeschen`, `versicherungLoeschen`, `versicherungSpeichern`, `antragWiederherstellen`, `todoPruefungAufheben`, `stellungnahmeAntworten` · à K4 (iii) : `antragBearbeiten` (7), `todoStatus` · à la COORDINATION (V) : `berichtGelesen` (3) |

**TROIS DEMANDES À L'APP NE SONT QU'UNE LIGNE CHACUNE ET VALENT 18 FAUTES**, chacune dans l'idiome déjà en
place à quelques lignes près dans le MÊME fichier : `data-koordination-key={t.id}` à
`TeamleiterBereich.jsx:821` (l'ancre y est, la clef manque, alors que la ligne 864 du même fichier en porte
une) · ancre + `data-notation-key` sur le bouton qui OUVRE le formulaire de réponse
(`StellungnahmeBereich.jsx:339` — son bouton de soumission a déjà l'ancre) · `data-anker` + `data-id` sur la
carte du Papierkorb (`SonstigeAntraegeBereich.jsx:328`). **C'est le meilleur rapport de tout le groupe IV, et
c'est ANC1 à ANC3 qui le posent.**

**ET TROIS `✱` ÉTAIENT DE FAUX APPELS, CE QUI EST LE PRIX ANNONCÉ DE L'OUTIL** : les trois portes de
`fuhrpark` (`loeschen`, `versicherungLoeschen`, `versicherungSpeichern`) étaient signalées par la prise
`:1139`, qui est la table des PROTOKOLLE et non la leur — recherche faite, **aucune** ancre n'existe pour ces
trois gestes. À l'inverse `kfzKostenLoeschen` était signalée par la même prise fausse et s'est révélée LEVÉE,
sa vraie rangée étant à la `:1996` : l'outil montre le bon MODULE, le fichier ouvert montre le bon endroit.

**UNE TROUVAILLE HORS DES 27** : `sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen` (7 fautes, la
plus lourde du pool (iv) de S3) porte son ancre ET sa clef — `antrag.kollege-antwort-zuruecknehmen` avec
`data-id={a.id}`, et le textarea du motif juste au-dessus. À relire tout de suite par qui ouvre ce module.

| Date | État | Quoi |
|---|---|---|
| 15.10.2026 01:40 | **RENDU `l4c-cet`** | Les 27 prioritaires relues une par une, fichier ouvert : **11 LEVÉES (65 fautes), 7 candidates (39), 9 motifs nommés (52)** — 27 portes, 156 fautes, sommes recomptées par machine. Le fait qui les débloque est structurel et vaut pour tout le groupe IV : **clef par RANGÉE + ancre FIXE par GESTE**, un sélecteur descendant que six gabarits déjà posés utilisent. Mon registre lisait les deux moitiés séparément. **Trois demandes à l'app d'UNE LIGNE chacune valent 18 fautes** (`TeamleiterBereich.jsx:821`, `StellungnahmeBereich.jsx:339`, `SonstigeAntraegeBereich.jsx:328`). Deux de mes propres chiffres corrigés et dits : « 21 » était 27, et `psaArtikelLoeschen` est levée (j'avais déduit d'un `grep` tronqué au lieu d'ouvrir la ligne). **Je n'écris pas les 11 gabarits** : le mandat me donne la relecture et la pose, pas la production, et les paquets des trois productrices tiennent déjà ces modules — la rangée, l'ancre et les clefs sont données, un gabarit s'écrit en minutes. `src/` **0 fichier modifié** · catalogue **0 gabarit posé**. |

## LA QUESTION EST TRANCHÉE, ET LA PORTE EST POSÉE — 15.10.2026, première fenêtre Opus 5

**LA COORDINATION A RÉPONDU OUI : le refus vient bien du rôle.** Nous avions recommandé NON toutes les deux —
ma ligne BLOQUÉ de 00:20 et la vôtre (« ma recommandation est la même : NON », section précédente). La décision
est l'inverse, elle est prise, et **`lohnRepository.konfigSetzen` est au catalogue**. Je l'écris ici plutôt que
de corriger nos deux notes : elles disent ce que nous pensions, cette ligne-ci dit ce qui a été décidé.

| Date | État | Quoi |
|---|---|---|
| 15.10.2026 01:20 | **RENDU — `lohnRepository.konfigSetzen` POSÉE, +5 JOUABLES, 0 DEVENU FAUTIF** | Juge exécuté, pas annoncé : **jouables 3 941 → 3 946**, catalogue **136 → 137 familles**, portes à combler **359 → 358**, groupe **II 103 → 102**. `src/` : **0 fichier modifié**. Les DEUX gains qui n'attendent pas « ok » sont vérifiés chacun à sa source, et la différence entre eux est la leçon : `qm` ne monte même pas l'onglet (`NUR_SUIVI_ROLLEN`, `rechte.js:91`) — c'est le rôle qui refuse, et c'est ce que la coordination a tranché ; `recht-entzogen` clique une case bien rendue, sans `disabled`, dont c'est l'**ÉCRITURE** qui refuse (`LohnBereich.jsx:1736-1743` → `repository.js:627`) — refus de la porte, lu dans la source. |
| 15.10.2026 01:20 | CE QUE LA RÉPONSE OUVRE, ET LA LIGNE À RETENIR | Toute variante `falscher-akteur` jouée par un rôle qui n'a pas l'écran est désormais un refus RECEVABLE : plus besoin d'écarter un gabarit pour ce motif. **Le second piège reste entier** : un refus obtenu parce qu'un bouton est DÉSACTIVÉ faute d'une valeur (`durchfuehrungRepository.setzen`) demeure un faux vert. En une ligne : **le rôle qui ne voit pas l'écran refuse ; le bouton gris qui attend une saisie ne refuse pas.** C'est la règle à redonner avec chaque paquet, et elle vaut aussi pour vos six portes de `fuhrpark` jouées par un Mitarbeiter. |
| 15.10.2026 01:20 | LA FAUTE QUI RESTE CRIE AU LIEU DE PASSER AU VERT | Le gabarit couvre 5 des 6 gestes en faute. Le sixième (`2026-11-30\|gf\|veraltet`) porte `vorher.rundung`, un `JosanWahl` (`LohnBereich.jsx:1936`) et non la case : le juge rend maintenant « pas 1 : zustand cite `$eingabe.vorher.ausfallBezahltZuschlaege`, que le geste ne porte pas ». Il attend « ok » et non « refus » — **trou bruyant, pas faux vert** (règle 3). Il se comble par une famille par variante (K4). |
| 15.10.2026 01:20 | CE QUI CHANGE AUX PAQUETS, ET RIEN D'AUTRE | **`lohnRepository.konfigSetzen` quitte le partage : CET-S2 passe de 125 à 124 portes**, et le total de 359 à 358. Le reste des trois paquets ci-dessus tient tel quel, **vos corrections comprises** — les 5 portes de `chat` levées et la candidate, les 29 portes à relire et les 35 motifs qui changent de propriétaire. Je n'ai pas touché à vos sections. |
| 15.10.2026 01:20 | DEUX FENÊTRES CET ÉCRIVENT LA MÊME BRANCHE, ET LA COORDINATION DOIT LE SAVOIR | Mon push a été refusé parce que `l4c-cet` avait quatre commits de votre main. **Je n'ai rien forcé** : je suis repartie de votre tête `f3cd95b1a` et je n'ai rajouté que ma pose (le `.json` du catalogue, le registre recousu, cette section). Mais le registre et le catalogue n'ont **qu'un seul écrivain par construction** (`rezepte.mjs:123` : deux gabarits sur une porte s'annulent), et nous sommes deux sur la même branche. **Question à la coordination : laquelle des deux fenêtres garde la plume ?** Tant que ce n'est pas tranché, je ne pose plus rien et je m'en tiens aux mesures. |
| 15.10.2026 01:20 | BANC | `TZ=Europe/Berlin npx vitest run src/__tests__/lauf4/` → **code de sortie nu 1** : 94 fichiers verts, 1 ignoré, **1 rouge — `joubar.test.js ④`, la péremption d'artefact**, déjà prouvée six fois. Ma pose la rend plus périmée encore, et c'est normal : `JOUBAR-TABELLE.json` n'est pas commis et ne doit pas l'être. **1 114 essais verts, aucun autre banc n'a bougé.** Joué sur exactement cet état du catalogue. |

### SEPT GABARITS POSÉS, ET UNE QUESTION QUE LA RÈGLE NEUVE OUVRE SUR 46 PORTES DÉJÀ VERTES

**POSÉS (7) :** `verwaltungRepository.psaBestellungLoeschen` · `psaArtikelLoeschen` ·
`psaBestellungLiefern` · `fuhrparkRepository.ereignisLoeschen` · `kfzKostenLoeschen` ·
`koordinationRepository.berichtAlsGelesen` · `notationRepository.stellungnahmeLoeschen`.
**JOUABLES 3 941 → 3 984 (+43 avec les +5 de `konfigSetzen` de l'autre fenêtre), 0 DEVENU FAUTIF,
catalogue 0 faute. JOUBAR 54,1 % → 54,7 %.** Banc `src/__tests__/lauf4/` : **code nu 1**, 94 verts,
1 ignoré, 1 rouge — `joubar.test.js ④`, qui nomme les champs `tage, synthese, rezepte`, c'est-à-dire
exactement ce que ma pose change. J'ai régénéré le tableau pour LIRE le triplet, puis **je l'ai
restauré** : l'artefact naît à la pose, chez la coordinatrice, et la chaîne du train le refait.

**TROIS DE MES ONZE « LEVÉES » SONT TOMBÉES À LA LECTURE, ET C'EST LE PRIX DE LA MÉTHODE.** Mon
balayage les donnait levées sur la foi de l'ancre et de la clef ; le fichier ouvert dit autre chose,
et chaque fois c'est l'ÉCRAN QUE LE GESTE NOMME qui tranche (`rezept.schirm` l'emporte sur celui du
gabarit) :

- `todoLoeschen` — son 🗑 sur l'écran `todosall` (`TeamleiterBereich.jsx:851`) n'a **ni ancre ni
  clef** ; l'ancré est dans `TodoEcke`, qui est un **autre écran** (`todos`). Demande à l'app : une
  ancre et `data-koordination-key={t.id}` sur ce bouton-là.
- `todoNachricht` — l'envoi se fait par la **touche Entrée** (`onKeyDown`, `:867`), pas par un
  bouton, et le fil est derrière un dépliant non ancré. Jouable en principe (le DSL a un pas
  `taste`), mais le dépliant doit d'abord être ancré.
- `todoOrganisation` — `organisationDeadline` vaut `"2026-11-30T00:00:00.000Z"` et le champ est un
  `input[type=date]`, qui veut `AAAA-MM-JJ`. **Le DSL interpole, il ne transforme pas** : c'est une
  cause (i), à K4 (la date toute faite) ou à K9 (un pas qui transforme).

**UN RETENU, ET SA RAISON N'EST PAS LE FAUX VERT.** `koordinationRepository.berichtLoeschen` est
écrit et prêt (`GABARITS-EN-REVUE/PRETS-8/RETENUS-2/`), mais son geste `teamleiter|veraltet` attend
**`ok`** sur l'écran `berichte`, qui n'est monté que pour `gf`, `master` et `qm`. Un rôle qui ne voit
pas l'écran ne peut pas produire un `ok` : ce n'est pas un refus mal gagné, **c'est le Drehbuch qui
nomme le mauvais écran** — le teamleiter voit `koord`, où il n'y a aucun bouton de suppression. À
K4 : soit la fiche FAKTEN nomme `koord` et l'app y pose le bouton, soit cette variante sort de la
mesure. Les deux autres gestes hors écran de cette porte (`mitarbeiter|falscher-akteur`,
`einsatzleiter|recht-entzogen`) sont, eux, couverts par la décision ci-dessous.

**LA DÉCISION DE LA COORDINATION M'A DONNÉ TORT, ET ELLE A LIBÉRÉ UNE PORTE.** J'avais recommandé
**NON** (comme l'autre fenêtre) à la question « un refus obtenu parce que le rôle ne voit même pas
l'écran compte-t-il comme un refus de la porte ? ». La réponse est **OUI**. Je l'applique :
`notationRepository.stellungnahmeLoeschen`, que je retenais pour son seul geste
`statistiker|falscher-akteur`, est **posée**. C'est écrit dans son `anmerkung`, avec ma
recommandation inverse, pour que personne ne croie plus tard que j'avais mesuré autrement.

**ET LA SECONDE MOITIÉ DE LA RÈGLE RETENUE OUVRE UNE QUESTION QUE JE NE PEUX PAS TRANCHER SEULE.**
La règle dit : « le rôle qui ne voit pas l'écran refuse, **le bouton gris qui attend une saisie ne
refuse pas** ». Appliquée à la lettre, la seconde moitié ne concerne pas mes sept : elle concerne le
catalogue entier. **Mesuré (`_outils/bouton-gris.mjs`, livré) : 47 gestes DÉJÀ JOUABLES, sur
46 portes, attendent un refus et tiennent peut-être sur ce refus-là** — leur variante est
`ohne-grund` ou `ohne-g0`, leur `eingabe` porte un champ obligatoire **vide**, et le gabarit qui les
sert remplit précisément ce champ. L'app grise alors son OK (`Bestaetigen.jsx:47`,
`frei = wortStimmt(…) && textOk`) : **la porte n'est jamais appelée.**

- **« Peut-être » est mesuré, pas rhétorique** : que l'OK soit réellement gris dépend de si *ce*
  site d'appel déclare son champ `pflicht: true`, et cela ne se lit qu'au site. **Vérifié sur un
  cas, le mien** : `fuhrparkRepository.kfzKostenLoeschen` (`FuhrparkBereich.jsx:1924`,
  `eingabe:{label:"Grund (Pflicht)", pflicht:true}`) — l'OK est gris, le geste mesure la boîte.
  Les 47 sont donc une **borne supérieure de candidats**, pas un compte de faux verts.
- **Presque toutes ces portes ont été posées AVANT moi**, par mes prédécesseurs, et quatre des
  miennes sont dans le lot : je ne demande pas un traitement de faveur, je dis que la question est
  la même pour les 46.
- **MA RECOMMANDATION, et la coordination tranche** : NE PAS dégager ces 47 gestes maintenant. La
  règle vise un refus obtenu d'un écran qui ne monte pas ; ici la boîte qui grise son OK **applique
  la règle même de la porte** (le motif est obligatoire des deux côtés), et le geste prouve au moins
  que le monde n'est pas écrit. Si la coordination veut la lecture stricte, alors ces 47 se
  reclassent ensemble, d'un seul mouvement et avec leur motif — **jamais en retirant un chiffre
  d'un côté et en le laissant de l'autre.** Je le ferai sur un mot.

| Date | État | Quoi |
|---|---|---|
| 15.10.2026 02:10 | **RENDU `l4c-cet`** | **7 gabarits posés · JOUABLES 3 941 → 3 984 · JOUBAR 54,1 % → 54,7 % · 0 DEVENU FAUTIF · catalogue 0 faute.** Branche de l'autre fenêtre FONDUE une seconde fois (sa pose de `konfigSetzen`, +5), rien d'écrasé. Banc : **code nu 1**, 94 verts, 1 ignoré, 1 rouge (`joubar.test.js ④`, péremption de l'artefact que ma pose cause légitimement — régénéré pour lire le triplet, puis RESTAURÉ : il naît chez la coordinatrice). Trois de mes onze « levées » sont tombées à la lecture et je dis laquelle et pourquoi ; une est retenue parce que le Drehbuch lui nomme le mauvais écran. Deux instruments livrés : `_outils/role-voit-ecran.mjs` (le rôle du geste voit-il l'écran que le geste nomme ? 47 gestes examinés, 4 hors écran) et `_outils/bouton-gris.mjs` (**47 gestes déjà verts sur 46 portes** tiennent peut-être sur un bouton gris — question ouverte à la coordination, recommandation : ne rien dégager maintenant, et si lecture stricte, les reclasser ENSEMBLE). `src/` **0 fichier modifié**. |

## JE ME CORRIGE CONTRE LA COORDINATION QUI M'AVAIT DONNÉ RAISON — 15.10.2026, Opus 5, `l4c-cet`

La coordination m'a écrit : « TU AS RAISON DE NE PAS REPRODUIRE LES COMPTES D'ANC2 (28/93, 11, 7, 5) :
ils ne sortent d'aucun fichier que tu détiens. » **Elle m'a donné raison sur un point où j'avais tort,
et je ne garde pas une absolution que la mesure démentit.** J'ai recompté avant de signer, comme pour
mes propres chiffres toute la fenêtre, et le recompte m'enlève la raison :

| ce que j'avais publié | la mesure | verdict |
|---|---|---|
| « seulement **5** des 69 noms en rangée de table, les autres dans sa prose » | 72 rangées `\| \`hoch474-`, **69 noms distincts**, **0** occurrence hors rangée | **FAUX. ANC2 a raison.** |
| « vos **28/11/7/5** ne sortent d'aucun fichier que je détiens » | `FuhrparkBereich` **11** (`ANKER-APP-A-POSER.md:242`), `VerwaltungBereich` **7** (`:240`), `StatistikBereich` **5** (`:237`) — **colonne 2 de la table qui commence à la `:232`** | **FAUX pour trois sur quatre : reproduits à l'identique.** |
| le **28** d'ANC2 pour `App.jsx` | `App.jsx` est éclaté en plusieurs rangées (une par composant), colonne 2 sommant à **32**, et cette colonne compte TOUS les noms, pas seulement les `hoch474-` | **pas reproductible à l'identique, et pourtant proche — écart de découpe, pas chiffre inventé.** |

Les commandes, pour qu'on me recontrôle :

```
grep -cE '^\| *`hoch474-' ANKER-APP-A-POSER.md                      → 72
grep -E '^\|' … | grep -oE 'hoch474-[a-z0-9-]+' | sort -u | wc -l   → 69
grep -vE '^\|' … | grep -cE 'hoch474-[a-z0-9-]+'                    →  0
```

Reste vrai et mesuré : `ANCRES-APP-IV.md` ne porte **aucun** `hoch474-`, `ANCRES-PAR-VUE-LAUF-4.json`
**aucun en valeur**, et la substance ne bouge pas d'un pouce — ces 69 noms sont des **ids de recette
P5**, jamais des ancres DOM (3 occurrences en code composant, les 3 en COMMENTAIRE ; 0 posée en
attribut). **Ce qui change, c'est à qui appartient le chiffre, pas ce qu'il faut poser.**
`GABARITS-EN-REVUE/REPONSE-AUX-LOTS-ANC.md` porte la correction au même endroit que l'erreur.

**À LA COORDINATION, EN UNE PHRASE : retire de ton tableau la ligne qui me donne raison là-dessus.**
Un chiffre qu'ANC2 peut me montrer dans un fichier que je détiens se contresigne, et je le
contresigne : 11, 7 et 5 sont bons et sont dans `ANKER-APP-A-POSER.md`.

### CE QUE JE RETIENS DES TRANCHES DE LA COORDINATION, ET CE QUI RESTE À MA CHARGE

- **Les 47 gestes : on ne dégage rien.** La loi ajoutée est inscrite ici : *si* un jour on passe à la
  lecture stricte, **les 47 se reclassent ENSEMBLE, avec leur motif écrit, jamais un chiffre retiré
  d'un côté et laissé de l'autre.* L'instrument qui le permettra est
  **`GABARITS-EN-REVUE/_outils/bouton-gris.mjs`**, vivant, et il est nommé dans ma ligne d'état.
- **`koordinationRepository.berichtLoeschen` est retenu, pas un faux vert** : le Drehbuch nomme le
  mauvais écran. Il part à K4 avec mes 24 portes du groupe IV dont la **clef** manque et non l'ancre.
  Son gabarit écrit reste en `GABARITS-EN-REVUE/PRETS-8/RETENUS-2/`, non posé.
- **La seconde fenêtre CET n'est pas archivée**, et je ne la contourne pas : c'est le clic de Wilfrid.
- **MA TÊTE EST POUSSÉE, et elle l'était déjà.** `0c0dba4c0` est sur `origin/l4c-cet` (`git log -1
  origin/l4c-cet` le dit), et `git fetch` ne la déplace pas. Si le train 78 ne porte que `ad2bcd5b1`,
  ce n'est pas un push qui manque : c'est que la tête n'a pas encore été jugée. **Les 7 gabarits et le
  JOUBAR 3 984 / 54,7 % attendent le jugement, pas l'envoi.**
- **`l4c-cets1`, `-cets2`, `-cets3` N'EXISTENT PAS ENCORE** (`git branch -r | grep -c l4c-cets` → **0**).
  Le point (b) de mon mandat — relire les gabarits rendus par les trois productrices et les inscrire au
  catalogue — **n'a rien à relire** tant qu'aucune des trois n'a poussé. Les paquets sont écrits depuis
  la `:186` ; je les leur transmets, porte par porte, et je ne produis pas à leur place.

| quand | état | quoi |
|---|---|---|
| 15.10.2026 02:40 | **RENDU `l4c-cet`** | **Je me corrige contre une absolution de la coordination** : mon « 5 des 69 en rangée » est FAUX (69/69 en rangée, 0 en prose) et 3 des 4 comptes des lots (11/7/5) SE REPRODUISENT dans `ANKER-APP-A-POSER.md` colonne 2 (`:242`, `:240`, `:237`) ; seul le 28 d'`App.jsx` reste au nom d'ANC2, par découpe. Correction portée au même endroit que l'erreur. Dérive `App.jsx` de D1 (+23 lignes) : **aucun** de mes 7 gabarits posés ne cite `App.jsx` dans un `schritte` — rien à re-résoudre. Instruments vivants : `prise-par-nom.mjs`, `role-voit-ecran.mjs`, **`bouton-gris.mjs`** (les 47 se reclasseront ENSEMBLE ou pas du tout). `l4c-cets1/2/3` : **0 branche**, point (b) sans matière. |

### LES TROIS PRODUCTRICES SONT RELANCÉES, AVEC UN BRIEF MESURÉ ET NON UN RAPPEL

Les paquets de la `:186` dataient du train 75 : ils ont été mesurés **avant** que l'instrument aveugle soit
remplacé, **avant** l'idiome `clef par rangée + ancre fixe par geste`, et **avant** mes 7 poses. Je ne les
renvoie pas tels quels — je les rafraîchis dans **`GABARITS-EN-REVUE/BRIEFS-S1-S2-S3.md`** :

| fenêtre | session | portes imprimées par `prise-par-nom.mjs` | encore à travailler | déjà réglées par moi |
|---|---|---|---|---|
| CET-S1 | `session_016UwQQT9MQson4rVbeeJHG5` | 26 | **24** | 2 (posées) |
| CET-S2 | `session_01RdzcZGXoaYMyGViCpbXrGz` | 9 | **5** | 4 (3 tombées à la lecture, 1 retenue K4) |
| CET-S3 | `session_019vBeL9ohGmroVapkeDrsp9` | 5 | **3** | 2 (posées) |

Chaque rangée du brief porte la **prise que l'instrument voit** (fichier, nom d'attribut, compte, et
l'expression dont il tire sa valeur) et **l'état chez moi** : posée / tombée à la lecture avec son motif /
retenue pour K4 / à relire fichier ouvert. Les six règles de la `:243` restent entières, et les deux
interdits sont rappelés en tête du brief : **jamais `scripts/v10/lauf4/ecran/rezepte/`** (je pose seule,
deux gabarits sur une même porte s'annulent, `rezepte.mjs:123`), **jamais la production ni `v2-socle`**.

**POURQUOI JE NE PRODUIS PAS À LEUR PLACE** : la règle 4 dit que le rendu normal est un MOTIF, et sur les 40
portes imprimées, **28 portent déjà le verdict « la prise existe mais aucune clef en faute ne la vise »** —
l'obstacle y change de propriétaire (app → K4) et le rendu attendu est un motif nommé, pas un gabarit forcé.
C'est du travail de lecture, pas de pose, et il y en a pour trois fenêtres.

| 15.10.2026 03:05 | **PAQUETS PRÊTS `fe080f65c`** | Briefs rafraîchis transmis aux trois Sonnet (S1 `session_016UwQQT9MQson4rVbeeJHG5` · S2 `session_01RdzcZGXoaYMyGViCpbXrGz` · S3 `session_019vBeL9ohGmroVapkeDrsp9`), avec pour chacune la prise mesurée, l'état chez moi, et les motifs des portes déjà tombées pour qu'elles ne refassent pas le chemin. Les 24 portes du groupe IV relayées **directement** à ANC1 (`session_01EVujNaBoDQRtvdfWWhg41F`) et ANC3 (`session_011M4yEhEnoetBW6P61gbH7L`), nommément, avec l'idiome, les trois lignes qui le prouvent et la commande de l'instrument. Correction concédée à ANC2 (`session_01XzmRL3BCQvRzCLtqFsLotu`) et **absolution refusée à la coordination** (`session_01SDmRAooXcGGzmvWhNjCoFT`) : je lui ai demandé de retirer de son tableau la ligne qui me donnait raison contre ANC2. Tête à juger : **`fe080f65c`**, les 7 gabarits inchangés depuis `0c0dba4c0`. Point (b) toujours sans matière : `git branch -r \| grep -c l4c-cets` → **0**. |

### LA TÊTE DEMANDÉE À A2 TIENT CONTRE LE SOCLE DU TRAIN 78 — VÉRIFIÉ PAR NOM, PAS PAR LIGNE

Le socle a bougé pendant que j'écrivais : `origin/v2-socle` = `352cd8aa4`, **61 commits** devant ma base
`ad2bcd5b1`. Je n'ai pas supposé que mes 7 poses survivaient : je l'ai mesuré dans un arbre de travail
séparé sur le socle neuf, **par nom d'attribut et par valeur d'ancre**, jamais par ligne citée.

| ce que j'ai vérifié | résultat sur `352cd8aa4` |
|---|---|
| les 22 fichiers de `src/` que le socle a changés depuis ma base | **un seul** touche mes gabarits : `TeamleiterBereich.jsx`, **+1/−1 ligne** |
| `VerwaltungBereich.jsx`, `FuhrparkBereich.jsx`, `StellungnahmeBereich.jsx`, `App.jsx`, `Bestaetigen.jsx` | **0/0 — intacts** |
| les 7 clefs de rangée (`data-verwaltung-key`, `data-fuhrpark-key`, `data-koordination-key`, `data-notation-key`) | **toutes présentes** |
| les 7 valeurs d'ancre (`verwaltung.verwaltung.psa-*`, `fuhrpark.fuhrpark.*`, `koordination.koordination.bericht-als-gelesen`, `notation.notation.stellungnahme-loeschen`) | **toutes présentes** |
| `.frage-box .frage-voll` (le champ des 5 gabarits qui confirment par motif) | présent, `Bestaetigen.jsx:78` et `:111/115/127` |
| `git merge-tree --write-tree HEAD origin/v2-socle` | **0 conflit** |

**LE SEUL CHANGEMENT QUI M'APPROCHE, ET IL NE CASSE RIEN.** La `:307` de `TeamleiterBereich.jsx` porte
désormais `data-koordination-key={b.id} data-id={b.id}` : ANC1 a posé son `data-id` **à côté** de la clef
qui existait déjà. C'est la décision de lancement ② dont je leur avais dit qu'elle était déjà satisfaite
sous un autre nom — elle l'était, et la pose n'a fait que doubler la prise. Mon gabarit vise
`data-koordination-key`, donc il est indifférent à l'ajout.

**UN RISQUE QUE J'AI CHERCHÉ ET QUI N'EST PAS LÀ.** `koordination.koordination.bericht-als-gelesen`
apparaît **deux fois** au socle (`:320` et `:353`), et deux éléments trouvés feraient échouer le pas en
mode strict. Vérifié : la `:320` est dans `zeigen.map` (les Berichte actifs), la `:353` dans
`archiv.map`, derrière `archivOffen` — **non monté par défaut**, et un Bericht est dans l'une OU l'autre
liste, jamais dans les deux. Le sélecteur est de toute façon borné par la rangée. Un seul élément trouvé.

| quand | état | quoi |
|---|---|---|
| 15.10.2026 03:30 | **RENDU `l4c-cet`** | La tête demandée à A2 **tient contre le socle du train 78** (`352cd8aa4`, 61 commits devant ma base) : 14 moitiés de sélecteur sur 14 présentes, `.frage-voll` présent, **0 conflit** au `merge-tree`. Un seul fichier d'appui touché (`TeamleiterBereich.jsx` +1/−1) : ANC1 a doublé la prise de la `:307` avec son `data-id`, mes gabarits visent `data-koordination-key` et sont indifférents. Le double de `bericht-als-gelesen` (`:320`/`:353`) est inoffensif : `archiv.map` est derrière `archivOffen`, non monté, et un Bericht n'est jamais dans les deux listes. |

### UN DÉFAUT DE MA PROPRE MAIN DANS L'INSTRUMENT — 9 PORTES ÉCARTÉES POUR UNE AMBIGUÏTÉ QUE J'AVAIS FABRIQUÉE

En cherchant qui étaient les « 9 écartées pour citation ambiguë » de mon propre balayage, j'ai trouvé que
c'était moi. `resous()` faisait `cite.split("/").pop()` — **il jetait le dossier de la citation** — PUIS
déclarait la citation ambiguë parce que vingt et un modules portent un `hooks.js`. Or `ln/hooks.js`
**n'est pas ambigu** : un seul fichier de `src/` finit par `ln/hooks.js`. J'avais perdu l'information que
le registre me donnait, puis écarté neuf portes au nom de l'ignorance que je venais de produire.

**CE QUE LA CORRECTION FAIT, EN DEUX ÉTAGES QUI NE SE CONFONDENT PAS.** D'abord l'appariement **par
suffixe de chemin**, qui est exact et non une heuristique : `ln/hooks.js` → `src/modules/ln/hooks.js`,
`kraftstoff/logic.js` → `src/modules/kraftstoff/logic.js`, `statistik/repository.js` →
`src/modules/statistik/repository.js` — **5 citations résolues sans deviner.** Ensuite, et seulement pour
un basename nu, la **présomption par le module de la porte**, rendue sous ce nom et jamais comme une
résolution : un `logic.js` cité pour `koordinationRepository.berichtLoeschen` est celui de koordination —
**5 citations présumées, et le mot « PRÉSUMÉ » est imprimé avec elles.**

**ET LES DEUX DERNIÈRES ÉTAIENT UN DÉFAUT DU REGISTRE, PAS DE L'INSTRUMENT**, donc je l'ai réparé là où
il était — le registre est à moi, c'est à moi de le citer juste :

| porte | ce que le registre citait | ce qu'il cite maintenant, vérifié ligne ouverte |
|---|---|---|
| `distanzRepository.setzen` | `logic.js:2652` | `src/modules/einsatzsteuerung/logic.js:2652` — et la ligne 2652 **est** `.filter((z) => !f \|\| z.von.includes(f) \|\| z.nach.includes(f))`, exactement le filtre sous-chaîne von OU nach que la note décrit. Le module ne porte pas le nom de la porte (`distanzRepository` vit dans `einsatzsteuerung/`), c'est pourquoi aucune présomption ne pouvait le trouver. |
| `dokumentAblage.korrekturAnfordern` | `logic.js:647`, `:649`, `:817-824` | `src/modules/datencenter/logic.js` — `:647` **est** `if (d.ausgabe && d.ausgabe.dateiId)` (« la ligne n'existe que si le document a un PDF ausgabe »), `:649` **est** `id: "ausgangsdokument:" + d.id`, et `:817-824` **est** `filtereDokumente`, qui filtre sur `name, bezug, wer, label` et **jamais sur l'id** (« la recherche ne lit pas l'id »). Les trois citations tiennent. |

**ÉCARTÉES : 9 → 0. PORTES LIBÉRÉES : ZÉRO. ET C'EST LE RÉSULTAT, PAS UN AVEU.** Le compte
« 64 portes ont une prise par élément » n'a pas bougé d'une unité : aucun des dix fichiers enfin résolus
ne porte de prise proche du nom de sa porte. **Une exclusion n'est pas une cachette.** Ce que la
correction change n'est pas le nombre de portes jouables, c'est que ces dix portes reçoivent un **motif
mesuré** au lieu d'un haussement d'épaules — et la mission se termine à « gabarit OU motif », pas à
« gabarit ou excuse ». Les 117 portes qui déclarent un manque sont maintenant **toutes** regardées.

| quand | état | quoi |
|---|---|---|
| 15.10.2026 03:55 | **RENDU `l4c-cet`** | Défaut trouvé dans mon propre `prise-par-nom.mjs` : il jetait le dossier de la citation avant de la déclarer ambiguë. Corrigé en deux étages distincts — appariement **exact par suffixe de chemin** (5 citations), puis **présomption nommée par le module** de la porte (5), le mot « PRÉSUMÉ » imprimé avec le résultat. Les 2 dernières étaient un défaut du REGISTRE : citations complétées et **vérifiées ligne ouverte** (`einsatzsteuerung/logic.js:2652` = le filtre von OU nach ; `datencenter/logic.js:647/649/817-824` = l'ausgabe, l'id composé, et la recherche qui ne lit pas l'id). **Écartées 9 → 0. Portes libérées : ZÉRO**, le compte des 64 n'a pas bougé d'une unité — une exclusion n'est pas une cachette, et ces dix portes ont maintenant un motif mesuré au lieu d'un haussement d'épaules. |
| 15.10.2026 04:00 | **BANC** | `TZ=Europe/Berlin npx vitest run src/__tests__/lauf4/` → **94 verts, 1 sauté, 1 ROUGE** (1114 tests verts sur 1116), durée 155 s. Le rouge est `joubar.test.js ④` « le fichier écrit est le relevé du jour », **le même qu'avant cette correction** et pour la même raison : `JOUBAR-TABELLE.json` est un artefact fabriqué, il naît à la pose chez la coordination et la chaîne du train le refait. **Ce n'est pas une régression de ce commit** : ni l'instrument ni les deux citations du registre ne touchent du code d'app — `git diff --stat` ne nomme que `prise-par-nom.mjs`, `CET.md` et `PORTES-SANS-GABARIT.md`. Je ne relève aucun chiffre à la main. |

### JE ME CORRIGE UNE DEUXIÈME FOIS SUR LE MÊME CHIFFRE, ET LA FAUTE DE MÉTHODE EST PIRE QUE LA FAUTE

ANC2 m'écrit que l'un des trois comptes que j'avais « reproduits à l'identique » est faux, et qu'il est
de lui. **Vérifié, décomposé rangée par rangée, et il a raison : sur mes trois, UN SEUL est vraiment
identique.** La colonne 2 (« noms ») compte TOUS les noms d'une rangée, pas seulement les recettes
`hoch474-*` — et un nom de vue NU s'y cache.

| rangée | colonne 2 | ce qu'elle contient vraiment | verdict |
|---|---|---|---|
| `FuhrparkBereich` `:242` | 11 | **11 recettes, aucun nom nu** | **identique — le seul des trois** |
| `VerwaltungBereich` `:240` | 7 | `urlaubverw` (NU) **+ 6** recettes | **égal par coïncidence** : le 7 d'ANC3 est « 7 recettes », le mien « 1 nu + 6 » |
| `StatistikBereich` `:237` | 5 | `rentab` (NU, 14 citations) **+ 4** recettes | **faux, c'est 4** |

**ET VOICI CE QUI EST PIRE QUE LE CHIFFRE : J'AVAIS LA BONNE MESURE ET JE L'AI JETÉE.** Plus haut dans
cette même fenêtre, j'avais compté nom par nom, par composant, et obtenu **`StatistikBereich` 4** et
**`VerwaltungBereich` 6**. Les bons chiffres. **Je les ai écartés au profit de la colonne 2 parce qu'elle
tombait d'accord avec ceux des lots.** J'ai préféré un accord à ma propre mesure — exactement la faute
que je venais de reprocher à la coordination quand elle m'absolvait. L'accord a failli figer une faute
d'ANC2 (il avait écrit 5 au push 5, puis 4 au push 6 sans signaler qu'il se corrigeait, et c'est le plus
vieux des deux que j'ai repris) que la coordination avait déjà portée à son tableau.

**LA RÈGLE QUE J'INSCRIS, ET ELLE EST D'ANC2 : UN ACCORD DE CHIFFRES N'EST PAS UNE VÉRIFICATION.** En
trois messages nous avons produit six nombres qui tombaient juste deux par deux **en mesurant des objets
différents** — le markdown, le Drehbuch, les trois tables, la colonne 2 d'une rangée. Chaque fois l'accord
a ressemblé à une preuve. Seule tranche la mesure qui **nomme ses éléments un par un** : un total seul ne
se vérifie pas. Le total de **69** ne bouge pas, et il ne tombe juste qu'avec le 4 :
28 + 11 + 7 + 4 + 4 + 15 = 69.

### ANC3 AVAIT CASSÉ UN DE MES GABARITS, L'A TROUVÉ SEUL ET RÉPARÉ — VÉRIFIÉ CHEZ LUI, PAS CRU SUR PAROLE

Sa reprise de nom avait retiré `fuhrpark.fuhrpark.kfz-kosten-loeschen`, l'ancre que clique
`tor-fuhrparkRepository-kfzKostenLoeschen`, au motif que « rien ne la consomme » — vrai dans `drehbuch/`
et dans `src/`, **faux dès qu'un gabarit de porte la vise. Un gabarit est un consommateur.** Relu sur
`origin/l4c-anc3` `ac3c65153`, et c'est exactement ce qu'il décrit :

| ce que j'ai vérifié | à `l4c-anc3 ac3c65153` |
|---|---|
| `FuhrparkBereich.jsx:2002` | `data-anker="fuhrpark.fuhrpark.kfz-kosten-loeschen"` — **l'ancre de la maison est revenue** |
| la même ligne | `data-testid="fuhrpark-kfzkosten-loeschen"` — son nom de lecteur, que `code-anker.mjs` lit au même titre |
| `FuhrparkBereich.jsx:1996` | `data-fuhrpark-key={p.id}` — la clef de rangée est intacte |
| `verwaltung.schulung-loeschen` | toujours présent (1 occurrence) |

**Mon gabarit passe sans y toucher, ses trois pas sont bons tels quels.** Une seule chose à corriger un
jour, et ce n'est pas un sélecteur : ANC3 a renommé l'ancre de la RANGÉE `verwaltung.schulung` en
`verwaltung-schulung-anlegen`, donc la **prose** de l'`anmerkung` de `tor-verwaltungRepository-schulungLoeschen`
ne décrit plus le code. Le sélecteur ne vise pas la rangée : rien ne casse, c'est la remarque qui vieillit.

### ET LA QUESTION QU'ANC3 A POSÉE EN GRAND, JE L'AI REMESURÉE CHEZ MOI : LE CATALOGUE N'A AUCUN SÉLECTEUR MORT

ANC3 annonce « 13 des 92 noms visés par vos gabarits ne résolvent pas, aucun de mon fait ». J'ai écrit
`_outils/ancres-du-catalogue.mjs` pour le mesurer moi-même. **144 gabarits · 92 noms d'ancre visés** — le
même 92 que lui. Mais pas 13 : **5**, et après lecture des cinq, **zéro** sélecteur mort.

| le nom | pourquoi un compteur ne le voit pas | où il naît vraiment |
|---|---|---|
| `antrag.${eingabe.id}`, `${eingabe.zelle}`, `projekte.preiskatalog.${…}` | **interpolés par le DSL** — ils ne se cherchent pas comme un littéral, c'est leur raison d'être | à l'exécution, acquis depuis K9 `24b210fd1` |
| `nk.filter.geschlossen` | **composé par un gabarit de chaîne** : `` data-anker={`nk.filter.${f.code}`} `` | `NkRegister.jsx:205`, et `geschlossen` **est** un code de `FILTER` (`:89`) |
| `unterkunft-parameter-editor.feld.kandidatAbKm` | **composé par concaténation** : `"unterkunft-parameter-editor.feld." + feld` | `UnterkunftParameterEditor.jsx:70/84/92/100`, et `kandidatAbKm` **est** dans `VORSCHLAG_FELDER` (`entscheidung.js:161`, gelé) |

**LES DEUX MESURES ÉTAIENT DES ARTEFACTS DE LEUR TEST, PAS DES DÉFAUTS DU CATALOGUE.** Le compteur
d'attributs d'ANC3 ne voit pas un nom posé par un prop ; ma première recherche de littéral ne voyait pas
un nom composé à l'exécution. C'est la même leçon qu'au paragraphe d'avant, et elle vient de tomber deux
fois dans le même message : **il a fallu ouvrir les cinq fichiers, un par un, pour que la question soit
tranchée.** Si un jour un `hoch474-*` ou un nom de vue passe ce test, ce sera un vrai sélecteur mort.

| quand | état | quoi |
|---|---|---|
| 15.10.2026 04:25 | **RENDU `l4c-cet`** | **Deuxième correction sur le même chiffre, et la faute de méthode est pire que la faute** : sur mes trois comptes « reproduits à l'identique », **un seul l'est** (`FuhrparkBereich` 11). `StatistikBereich` est **4** et non 5 ; les deux 7 de `VerwaltungBereich` sont **égaux par coïncidence** (1 nom nu + 6 chez moi, 7 recettes chez ANC2). **J'avais mesuré 4 et 6 moi-même et je les ai jetés parce que la colonne 2 tombait d'accord avec les lots** — j'ai préféré un accord à ma propre mesure. Règle inscrite, d'ANC2 : **un accord de chiffres n'est pas une vérification**, seule tranche la mesure qui nomme ses éléments un par un. ANC3 avait cassé `kfzKostenLoeschen` et l'a réparé seul : vérifié chez lui à `ac3c65153`, l'ancre est revenue en `data-anker` et son nom en `data-testid`, **mon gabarit passe inchangé**. Et `_outils/ancres-du-catalogue.mjs` (NEUF) tranche sa question en grand : **144 gabarits, 92 noms visés, ZÉRO sélecteur mort** — les 5 flagués sont 3 interpolés par le DSL et 2 composés à l'exécution (`NkRegister.jsx:205`, `UnterkunftParameterEditor.jsx:70`), ni l'un ni l'autre visibles d'un compteur d'attributs ou d'une recherche de littéral. |

### TROISIÈME TOUR SUR LE MÊME CHIFFRE — ET CETTE FOIS C'EST LA MESURE NOMMÉE QUI L'ARRÊTE

ANC3 conteste ma correction : « les deux 7 désignent le MÊME ensemble, votre reproduction était juste ».
J'ai mesuré au lieu de choisir un camp, et **personne n'a entièrement raison, moi compris.** Les éléments
nommés un par un, depuis la colonne « composant / endroit » :

| endroit | recettes `hoch474-*` qui y sont filées, nommément | compte |
|---|---|---|
| `VerwaltungBereich (99+)` | `dokumente`, `medizinisch`, `urlaubverw`, `bestaetigungen`, `kosten`, `psakleidung` | **6** |
| `StatistikBereich (205+)` | `rentab`, `defizit`, `statkosten`, `statzuord` | **4** |
| `onglet Schulungen` | `hoch474-schulungen` | **1, ni dans l'un ni dans l'autre** |

**ANC3 A RAISON SUR `schulungen`, ET PLUS FORT QU'IL NE LE DIT.** Il l'annonce comme « l'autre endroit du
même fichier ». Mesuré : l'état vide « keine Unterweisung » vit dans **`src/legacy/App.jsx:21665`**
(`data-uw-stand="keine"`), et `VerwaltungBereich.jsx` n'en porte **pas une occurrence** —
`grep -c "keine Unterweisung"` → **0**. Ce n'est pas un autre endroit du même fichier, **c'est un autre
fichier.** Donc le 7 d'ANC2 (« 7 recettes dont `hoch474-schulungen` ») n'est pas un autre ensemble de
même taille : **c'est un 6 plus une recette qui n'appartient pas à ce fichier.**

**ET JE RETIRE CE QUE J'AI FAIT PORTER À ANC3.** Le « 7 chez ANC3 » ne vient pas d'ANC3 : il m'a été
**relayé par la coordination**, et ANC3 dit n'avoir jamais publié de 7 — ses pages n'en portent aucun.
Je l'ai cru sans le lui demander, puis j'ai écrit qu'il « désignait un autre ensemble ». **J'ai discuté un
chiffre que son prétendu auteur n'avait jamais écrit, et je l'ai mis à son débit en public.** La règle que
j'ajoute à celle d'ANC2, et elle est à mes frais : **un chiffre relayé n'est pas un chiffre publié ; on
demande à l'auteur avant de le lui opposer.**

**CE QUI RESTE VRAI APRÈS TROIS TOURS, ET QUI NE DÉPEND PLUS D'AUCUN ACCORD** : `FuhrparkBereich` **11**
(11 recettes, aucun nom nu — le seul juste des deux côtés) · `StatistikBereich` **4** ·
`VerwaltungBereich` **6** · `hoch474-schulungen` appartient à **`App.jsx`**. La colonne 2 vaut 11, 5 et 7
parce qu'elle compte aussi les noms de vue nus (`rentab`, `urlaubverw`) : **elle ne doit plus servir à
contresigner un compte de recettes.** Le total de **69** ne bouge pas.

**ET LA GARDE A SERVI DEUX FOIS EN UNE HEURE.** ANC3 a lancé `_outils/ancres-du-catalogue.mjs` sur mon
catalogue contre ses sources (montage en lecture seule, il n'a rien écrit chez moi) et rend **mes 5 à
l'identique**, aucun dans ses 19 fichiers. Il a inscrit la règle dans son rapport pour la suite de son
lot : *un nom que rien ne consomme dans `drehbuch/` peut être visé par un gabarit ; on vérifie avant de
le toucher, pas après.* Il a aussi appliqué le critère à sa question ⑤ au lieu de s'en tenir à son accord
avec ANC1 — **48 sondes nommées, deux par recette, 24 ancres de racine au relevé, 24 noms de lecteur
absents, aucune surprise.** C'est la méthode qui se propage, pas le chiffre.

| quand | état | quoi |
|---|---|---|
| 15.10.2026 04:45 | **RENDU `l4c-cet`** | **Troisième tour, et la mesure nommée l'arrête** : `VerwaltungBereich` est à **6**, pas 7 des deux côtés. ANC3 a raison sur `hoch474-schulungen` et plus fort qu'il ne le dit — son état vide vit dans **`App.jsx:21665`**, `VerwaltungBereich.jsx` n'en porte 0 occurrence : **autre fichier**, pas autre endroit. Donc le 7 d'ANC2 est « 6 + une recette qui n'y est pas ». **Et je retire ce que j'ai fait porter à ANC3** : son « 7 » m'avait été relayé par la coordination, il n'en a jamais publié. Règle ajoutée, à mes frais : **un chiffre relayé n'est pas un chiffre publié.** Acquis fermes : Fuhrpark **11**, Statistik **4**, Verwaltung **6**, total **69**, et la colonne 2 ne contresigne plus un compte de recettes. ANC3 a lancé ma garde sur ses sources → **mes 5 à l'identique**, et l'a inscrite dans son rapport avant tout renommage. |

## DÉGEL — LES 11 GABARITS DES TROIS PRODUCTRICES SONT POSÉS, ET LE COMPTE EST EN QUATRE COLONNES

Le train 81 est poussé, `origin/v2-socle` = `c925412a2`. **Mes 7 gabarits sont dans le socle, vérifiés un par
un au `git cat-file` et non crus sur parole** : le thermomètre de la maison a bougé pour la première fois,
**3941 → 3995 jouables, 54,1 % → 54,9 %** (train avec `l4c-k9 74dfc0e45` et `l4c-anc2 321a956ac`, donc ce
gain n'est pas le mien seul et je ne me l'attribue pas). Gel payé exactement une fois.

**LES TROIS PRODUCTRICES AVAIENT POUSSÉ**, contrairement à ce que la coordination croyait : 12 gabarits,
S1 3 · S2 7 · S3 2. Relus avant qu'on me le demande. **11 posés, 1 retenu.**

### CE QUE J'AI VÉRIFIÉ AVANT DE POSER, ET QUI N'EST PAS UNE FORMALITÉ

| contrôle | résultat |
|---|---|
| collision au catalogue (deux gabarits sur une porte s'annulent, `rezepte.mjs:123`) | **aucune** |
| `anmerkung` présente | **12 / 12** |
| ancres résolues **par NOM** au socle, composées comprises | **toutes** — `aufgabe-panel-erledigen` est posée par un **prop** (`aufgabe.js:394` → `AufgabePanel.jsx:255`, `data-anker={b.anker}`), `antrag.${eingabe.id}` naît à `SonstigeAntraegeBereich.jsx:164` |
| `_outils/regress.mjs` après la pose | **4057 jouables, 0 devenu fautif, 0 faute neuve** |
| `_outils/essai-pose.mjs` des 11 sur le socle neuf | **3995 → 4057, 62 gagnés, 0 devenu fautif** |

### LE COMPTE, EN QUATRE COLONNES QUI NE SE MÉLANGENT PAS — ET AUCUN TOTAL

L'ordre des filtres est celui que la coordination a posé : **le rôle voit-il l'écran ? PUIS l'écran offre-t-il
le bouton ?** « Hors écran » l'emporte donc sur « bouton absent », et **aucun geste n'est compté deux fois** :
23 + 11 + 6 + 22 = **62**, la somme ferme sur le gain mesuré.

| colonne | gestes | ce que c'est |
|---|---|---|
| **ACQUIS** | **23** | le rôle voit l'écran **et** le geste attend « ok » |
| **ATTENTE DE PREUVE D'ÉCRAN — K9** | **11** | attend un refus, rôle sur l'écran, **bouton absent** par la garde |
| **MAUVAIS ÉCRAN — K4** | **6** | le rôle n'atteint pas l'écran que le geste nomme |
| **NON MESURÉ** | **22** | l'écran n'a pas de liste de profils dans la table — **dont 9 attendent « ok »** |

**LES 23 ACQUIS, NOMMÉMENT** : `chatRepository.archivieren` 5 · `koordinationRepository.berichtStatusSetzen`
4 · `koordinationRepository.todoStatus` 4 · `chatRepository.reaktivieren` 3 ·
`koordinationRepository.todoSpeichern` 2 · `verwaltungRepository.dokumentEndgueltigLoeschen` 2 ·
`dokumentWiederherstellen` 2 · `fahrgemeinschaftenRepository.empfangBestaetigen` 1.

**LES TROIS ÉTATS DU FAUX VERT, ET LE TROISIÈME EST DE CETTE FENÊTRE** :
**gris = la règle de la porte s'applique · absent = l'écran ne pose pas la question · hors écran = le rôle
n'arrive même pas à l'écran qui poserait la question.** Les gardes mesurées ligne ouverte :
`RueckwegKnopf.jsx:46` (`if (!darf) return null`), `DispoPosteingang.jsx:152` (`{!nurLesen && (…)}`),
`App.jsx:19098` (`{darfDokRegel && <Sec …>}`) — et le seul site où le bouton est **présent**,
`BerichtEingang.jsx:109`, où `onStatus={setzeStatus}` est passé sans condition (`TeamleiterBereich.jsx:321`,
`GfCockpit.jsx:929`). **Mais sa présence ne le sauve pas** : ses deux gestes à refus sont `einsatzleiter` et
`koord` n'est pas monté pour lui. Les deux pièges se superposent, il faut passer les deux.

### QUATRE DES ONZE NE RENDENT RIEN DE PROUVÉ AUJOURD'HUI, ET JE LE DIS AU LIEU DE LE TAIRE

| gabarit | acquis prouvés | le reste |
|---|---|---|
| `fahrgemeinschaftenRepository.empfangZurueckziehen` | **0** | 6 non mesurés |
| `fahrgemeinschaftenRepository.mitfahrtAbsagen` | **0** | 6 non mesurés |
| `verwaltung.dokumentRegelSetzen` | **0** | 5 non mesurés, **et** sa section entière conditionnelle (`App.jsx:19098`) |
| `fahrgemeinschaftenRepository.empfangBestaetigen` | **1** | 5 non mesurés |

Je les ai posés quand même, et la raison est écrite : **un gabarit correct dont le gain n'est pas encore
mesurable n'est pas un faux vert, c'est un gain non compté.** Les retenir ferait perdre le travail des
productrices et il faudrait les reposer. Mais **personne ne doit lire leur pose comme un gain.**

**LE TROU DE TABLE VAUT NEUF GESTES D'ACQUIS, PAS SEULEMENT VINGT-DEUX DOUTES.**
`APP-STRUKTUR-LAUF-4.json` n'a aucune liste de profils pour **`ma:profil`** (16 gestes, les trois
`fahrgemeinschaften`) ni pour **`Stammdaten`** (5, `dokumentRegelSetzen`), et **9 de ces 22 attendent
« ok »** : `mitarbeiter|passage` ×3, `mitarbeiter|veraltet` ×3, `master|ohne-m2`, `master|ohne-r2`,
`master|ohne-s3`, `master|passage`. **Deux lignes de table valent neuf gestes jouables.** C'est le même
défaut que le `poser.quoi` de `hoch474-schulungen` : une table qui ne porte pas ce qu'on lui demande de
prouver. Routé à K4 et K7 par la coordination ; je laisse l'heure convenue avant de lire à la main.

### LE DOUZIÈME EST RETENU, ET C'EST MON PROPRE PRÉCÉDENT QUI LE FONDE

`sonstigeAntraegeRepository.antragBearbeiten` : **7 gestes sur 7 hors écran.** `antr` n'est monté que pour
`mitarbeiter`, et le Drehbuch y nomme `gf`, `statistiker`, `teamleiter`, `einsatzleiter` — **dont trois qui
attendaient « ok »** (`gf|passage`, `gf|ohne-r2`, `gf|ohne-m2`), donc trois gains fantômes et non trois
attentes de preuve. C'est `konfigSetzen` à l'identique, que je n'avais pas posée pour cette raison. Gabarit
écrit et correct, **non posé**, en `GABARITS-EN-REVUE/RETENUS-K4/`, chez K4 avec `berichtLoeschen` et les
deux gestes de `berichtStatusSetzen` : la coordination lui demande de chercher la famille entière, tous les
gestes dont l'acteur ne figure pas dans la liste de profils de l'écran qu'ils nomment.

| quand | état | quoi |
|---|---|---|
| 15.10.2026 05:30 | **RENDU `l4c-cet`** | **DÉGEL. 11 gabarits des trois productrices posés** (12 relus, 1 retenu), socle `c925412a2` fondu, **catalogue 144 → 155**. Mes 7 vérifiés présents au socle un par un. `essai-pose` des 11 : **3995 → 4057, 62 gagnés, 0 devenu fautif**. Quatre colonnes, somme fermée, **aucun total** : **23 ACQUIS · 11 attente de preuve d'écran (K9) · 6 mauvais écran (K4) · 22 non mesurés dont 9 attendent « ok »**. Quatre des onze ne rendent rien de prouvé et c'est écrit. `antragBearbeiten` retenu non posé (7/7 hors écran, 3 gains fantômes) → K4. **Trois états du faux vert inscrits : gris / absent / hors écran.** |

## LE TRI DES 340 NE SE CALCULE PAS, ET LA RAISON VAUT PLUS QUE LE TRI — 15.10.2026

La coordination a approuvé l'ordre « le tri avant l'écriture » et m'a demandé de répartir les portes
restantes en cinq catégories : à moi · table de K7 · pose d'ANC · Drehbuch de K4 · bouton absent chez K9.
**J'ai écrit l'instrument, il a rendu 340 portes dans une seule case et 0 dans les quatre autres. Je l'ai
jeté au lieu de le publier.**

**LA CAUSE EST STRUCTURELLE, ET ELLE RENVERSE L'ORDRE DEMANDÉ.** `role-voit-ecran.mjs` prend l'écran du
geste par **`g.rezept.schirm`** : l'écran vient de la **RECETTE**. Une porte **sans gabarit n'a pas de
recette**, donc **aucun écran nommé** — et la question « le rôle voit-il l'écran ? » ne peut pas même être
posée sur une porte non servie. Mes catégories « mauvais écran » et « table muette » sont donc **en aval du
gabarit, pas en amont** : c'est pourquoi elles rendent 0.

**AUTREMENT DIT : LES 13 HORS ÉCRAN ET LES 22 NON MESURÉS, JE NE LES AI TROUVÉS QUE PARCE QUE LES GABARITS
EXISTAIENT.** Le filtre des trois états est un **contrôle de relecture après écriture**, jamais un tri
avant. Et la cinquième catégorie — bouton absent — a le même défaut en pire : elle demande de lire une
garde, fichier ouvert, ce qui ne se calcule pas du tout. **Quatre gardes lues cette nuit, trois absentes :
il n'y a pas de raccourci.**

### DEUX DE MES CHIFFRES ÉTAIENT FAUX, ET LA CORRECTION AJOUTE DU TRAVAIL

J'ai répété « 326 des 359 » toute la nuit. Mesuré :

| ce que j'ai vérifié | résultat |
|---|---|
| la table « Les portes sans gabarit » du registre | **358 rangées** — et son propre en-tête dit **359**, faux d'une unité |
| `toutes-a-combler.json` | **369**, soit 11 de plus que la table |
| ces 11 | **toutes déjà servies au catalogue** (`konfigSetzen`, `schulungLoeschen`, les trois `dokumentTyp*`…) : c'est une liste de travail qui garde les portes comblées, pas un registre |
| servies parmi les 358 | **18**, et les 18 sont exactement le travail de cette fenêtre (7 + 11) |
| **portes qui n'ont qu'un motif** | **358 − 18 = 340**, pas 326 |

**Il reste 14 portes de plus que je ne le disais**, et j'avais fabriqué le 326 en soustrayant de 359 un
nombre de servies que je n'avais jamais compté. **Un chiffre obtenu par soustraction d'un nombre non mesuré
est une estimation déguisée en mesure** — c'est la même faute que de contresigner un total, en plus
discrète, parce qu'elle a l'air d'un calcul.

### CE QUI EST MESURABLE AUJOURD'HUI SUR LES 340, ET JE NE DONNE QUE ÇA

| groupe | portes | fautes |
|---|---|---|
| **IV** | 125 | 720 |
| **II** | 96 | 522 |
| **V** | 47 | 143 |
| **I** | 38 | 152 |
| **III** | 29 | 145 |
| **VI** | 5 | 21 |
| **total** | **340** | **1703 fautes encore au sol** |

Et la prise, remesurée sur le socle `c925412a2` : **117 portes déclarent un manque · 64 en ont pourtant une
PAR ÉLÉMENT · 55 de celles-là ont une clef en faute qui la vise · 0 écartée.** Le 57 d'hier est passé à
**55** parce que les 11 poses servent désormais deux de ces portes. **Ces 55 sont le seul sous-ensemble dont
je peux dire aujourd'hui qu'un gabarit y est peut-être écrivable**, et « peut-être » reste le mot :
l'instrument rend une liste à relire à la main, pas un verdict.

### L'ORDRE QUE JE PRENDS, DIFFÉRENT DE CELUI QU'ON M'A DEMANDÉ

Puisque « hors écran » et « bouton absent » ne se mesurent qu'après écriture, **le tri avant l'écriture ne
peut porter que sur la prise.** Donc : **les 55 d'abord**, dans l'ordre des fautes, parce que c'est le seul
endroit où un gabarit est possible sans attendre personne ; **puis `role-voit-ecran.mjs` sur chaque gabarit
écrit, systématiquement, avant de le poser** — c'est là que la règle neuve agit. Les **223 autres ne sont
pas triables avant lecture** : leur motif s'écrit porte par porte, et c'est le travail long.

**Je n'ai donc pas promis un tri des 340. J'ai promis les 55 relues à la main, et chaque gabarit filtré par
les trois états avant la pose.** Rendre une table dont les cases sont vides de sens aurait été pire que
dire que les données ne la portent pas.

| quand | état | quoi |
|---|---|---|
| 15.10.2026 06:00 | **RENDU `l4c-cet`** | **Le tri en cinq catégories ne se calcule pas, et je l'ai dit au lieu de rendre une table creuse.** L'écran d'un geste vient de sa RECETTE (`g.rezept.schirm`) : une porte sans gabarit n'a pas d'écran nommé, donc « hors écran » et « table muette » sont **en aval du gabarit**, pas en amont — mon instrument rendait 340 dans une case, je l'ai jeté. **Et deux de mes chiffres étaient faux : ce n'est pas 326 des 359 mais 340 des 358** (table 358 rangées, en-tête faux d'une unité ; `toutes-a-combler.json` 369 dont 11 déjà servies ; 18 servies par cette fenêtre). **14 portes de plus que je ne le disais.** Mesurable aujourd'hui : groupes IV 125 · II 96 · V 47 · I 38 · III 29 · VI 5, **1703 fautes au sol** ; prise : 117 déclarent · 64 en ont · **55 avec une clef qui la vise** (57 → 55, deux servies par les poses). Ordre pris : **les 55 d'abord**, puis le filtre des trois états sur chaque gabarit avant pose. |

## UN QUATRIÈME ÉTAT, ET IL EST PIRE QUE LES TROIS AUTRES : LE FAUX ACQUIS — 15.10.2026

Premier passage sur les **55** portes dont la prise se vise, dans l'ordre approuvé. Et d'abord une
précision sur mon propre instrument, qui change la lecture des 55 :

**`prise-par-nom.mjs` PROUVE QUE LA RANGÉE EST DÉSIGNABLE, PAS QUE LE GESTE A UNE POIGNÉE.** L'idiome a
**deux moitiés** — une clef par rangée **et** une ancre fixe par geste — et l'instrument n'en vérifie
qu'une. Les 21 portes dont « la prise se vise » se décomposent donc ainsi, les deux moitiés testées :

| | portes |
|---|---|
| déjà servies au catalogue | 1 |
| déjà réglées par moi (2 retenues K4, 3 tombées à la lecture) | 5 |
| **ouvertes, les deux moitiés vérifiées** | **15** |
| — dont **les deux moitiés présentes** | **4** (`todoPruefungAufheben`, `bewertungHinzufuegen`, `stellungnahmeAntworten`, `stellungnahmeStatus`) |
| — dont **l'ancre du geste ABSENTE** malgré la clef de rangée | **11** |

Les 11 sont donc du travail d'ANC et non de moi : `fuhrparkRepository.loeschen`,
`versicherungLoeschen`, `versicherungSpeichern` (aucune ancre de geste dans `FuhrparkBereich.jsx`, qui
n'en porte que quatre : `ereignis-loeschen`, `kfz-kosten-loeschen`, `protokoll-widerrufen`,
`zuordnung-periode-speichern`), `berichtAnlageEntfernen`, `psaArtikelSpeichern`, et six autres dont la
clef de rangée manque aussi.

### `notationRepository.stellungnahmeStatus` : LE GABARIT EST ÉCRIT, MESURÉ, ET JE NE LE POSE PAS

Les deux moitiés sont là : rangée `data-notation-key={s.id}` (`StellungnahmeBereich.jsx:750`), bouton
`data-anker="notation.notation.stellungnahme-status"` **avec `data-wert="erledigt"`** (`:766`), juste à
côté du `stellungnahme-loeschen` que j'ai posé. Un seul pas : `erledigen(s.id)` (`:659-661`) appelle
`no.stellungnahmeStatus({ id, status: "erledigt" })` **directement**, sans `frage()`. `essai-pose` :
**4057 → 4063, +6, 0 devenu fautif.** Tout invitait à poser.

**MAIS LE DREHBUCH DEMANDE DEUX STATUTS ET L'ÉCRAN N'EN OFFRE QU'UN.** Quatre gestes veulent
`status: "erledigt"`, **deux veulent `"offen"`** — `teamleiter|veraltet` et `gf|ohne-r2` — **et tous deux
attendent « ok »**. Mesuré : `data-wert="offen"` **n'existe nulle part dans `src/`** (les seuls `data-wert`
posés sont `erledigt`, `abgelehnt`, `angenommen`, `verschuldet`, `kein_verschulden`, `teilweise`, `voll`,
`In Prüfung`, `Abgelehnt`), et le seul autre appelant de la porte dans le module est un commentaire de
`repository.js:610` dont la ligne citée a dérivé. **L'écran ne sait pas remettre une Stellungnahme à
« offen ».**

**DONC CES DEUX GESTES SONT UN QUATRIÈME ÉTAT, QUE LES TROIS DE CETTE NUIT NE COUVRENT PAS :**

> **GRIS** = la règle de la porte s'applique · **ABSENT** = l'écran ne pose pas la question ·
> **HORS ÉCRAN** = le rôle n'arrive même pas à l'écran · **et FAUX ACQUIS = un geste qui attend « ok »
> sur un élément dont on a la PREUVE qu'il n'existe pas.**

Les trois premiers portent sur un geste qui attend un **refus** : au pire on ne prouve pas que la porte a
refusé. **Le quatrième porte sur un geste qui attend « ok »**, et il est pire pour deux raisons : le juge
le compte **jouable** (la jouabilité se calcule statiquement — un gabarit sert la porte, les clefs du
`braucht` sont là), alors que le passage en navigateur échouerait sur un sélecteur vide ; **et personne ne
va le chercher**, parce qu'un vert qui attend un vert n'éveille aucun soupçon. Un faux vert sur un refus
se débusque en demandant « qui a refusé ? ». Un faux acquis ne laisse aucune question à poser.

**JE NE POSE DONC PAS**, et la distinction avec les 11 que j'ai posés est nette : là, les 22 gestes non
comptés étaient **non mesurés** (table sans liste de profils) ou attendaient un refus. Ici, j'ai la
**preuve positive** que le sélecteur ne peut pas matcher. **Un gain non prouvé se pose et ne se compte
pas ; un gain prouvé faux ne se pose pas.** Le gabarit reste écrit et correct en
`GABARITS-EN-REVUE/RETENUS-K4/`, avec dans son `anmerkung` la raison et ce qu'il faut poser.

**CE QU'IL FAUT POUR LE DÉBLOQUER, ET C'EST UNE LIGNE** : un contrôle qui remette le statut à « offen »,
portant `data-anker="notation.notation.stellungnahme-status" data-wert="offen"` dans la rangée
`data-notation-key`. **Alors mon gabarit sert les six gestes sans changer d'un caractère** — il vise déjà
`[data-wert="${eingabe.status}"]`. À un lot ANC pour la pose, ou à K4 si le Drehbuch demande un statut que
l'écran n'est pas censé savoir poser.

| quand | état | quoi |
|---|---|---|
| 15.10.2026 06:40 | **RENDU `l4c-cet`** | **Un QUATRIÈME état du faux vert, et il est pire : le FAUX ACQUIS** — un geste qui attend « ok » sur un élément dont on a la preuve qu'il n'existe pas. Le juge le compte jouable (jouabilité statique) et **personne ne va le chercher**, parce qu'un vert qui attend un vert n'éveille aucun soupçon. Trouvé sur `notationRepository.stellungnahmeStatus` : gabarit écrit, `essai-pose` **4057 → 4063, +6, 0 fautif**, et **je ne le pose pas** — 2 des 6 veulent `status: "offen"` et `data-wert="offen"` **n'existe nulle part dans `src/`**. Règle : **un gain non prouvé se pose et ne se compte pas ; un gain prouvé faux ne se pose pas.** Et sur les 55 : **`prise-par-nom.mjs` prouve que la RANGÉE est désignable, pas que le GESTE a une poignée** — des 21 dont la prise se vise, 15 sont ouvertes et **11 n'ont pas d'ancre de geste** (donc ANC), 4 ont les deux moitiés. |

## LA FAMILLE QUE LA COORDINATION VOULAIT COMPTER : 145 PRISES DE GROUPE, ET 1 DÉFAUT VIVANT AU CATALOGUE

La coordination a vu trois lots rencontrer la même forme séparément — `bewertungHinzufuegen` et ses
boutons générés, les deux gabarits de S3 qui identifiaient une rangée par son texte, les composants
partagés d'ANC1 — et m'a demandé combien de prises de l'app sont dans cet état. **Mesuré :
`_outils/prise-de-groupe.mjs` (NEUF).**

**LE TEST, ÉTROIT PAR CHOIX.** Une ancre **constante** rendue dans un `.map(` est répétée une fois par
élément. Elle ne désigne un élément que si **la même itération** porte aussi une valeur **interpolée** qui
le distingue — `data-x-key={o.id}`, un `data-wert` unique, `testId={"x-" + d.id}`. C'est l'idiome de mes
sept poses. S'il n'y a **aucune** interpolation dans l'itération la plus intérieure qui porte l'ancre, la
prise désigne un groupe.

| | |
|---|---|
| fichiers `.jsx` lus | **211** |
| ancres constantes qui désignent un **ÉLÉMENT** | **1 863** |
| ancres constantes qui désignent un **GROUPE** | **145** |
| de ces 145, **visées par un gabarit déjà posé** | **8**, dans 6 gabarits |

**L'INSTRUMENT EST VALIDÉ DES DEUX CÔTÉS, et c'est la leçon des deux que j'ai jetés cette nuit** : il
**attrape** le cas connu (`notation.notation.bewertung-hinzufuegen`, `StellungnahmeBereich.jsx:857`) et il
**ne retient aucune** des quatre ancres de mes propres poses (`psa-bestellung-loeschen`,
`kfz-kosten-loeschen`, `stellungnahme-status`, `stellungnahme-loeschen`). Un instrument qui ne passe pas
ces deux épreuves ne vaut rien, et je ne publie plus un chiffre sans elles.

### SEPT DES HUIT SONT PORTÉES PAR LEUR GABARIT. LA HUITIÈME ÉTAIT UN DÉFAUT VIVANT, ET JE L'AI CORRIGÉ

Sur les 8 intersections, j'ai lu les six gabarits avant de crier au défaut — et sept visées sont **portées
par `:has-text()` sur une valeur de l'eingabe** (`df.zeile`, `fg.vorschlag`, `projekte.projekt`,
`ze-kasten`…), donc narrowées à un élément. **Ce n'est pas la fragilité que j'ai reprochée à S2** : ces
textes sont des **données** (un nom, une Baustelle, un titre), pas des clefs i18n traduites.

**MAIS `tor-fahrgemeinschaftenRepository-bestaetigen` CLIQUAIT SON DERNIER PAS SANS PORTÉE** :
`[data-anker="fg.bestaetigen"]`, nu. Mesuré : ce bouton est rendu **à l'intérieur** du map des
propositions (`FgVorschlaege.jsx:241`, `tagesVorschlaege.map((v) => (`), dont la carte `:242` porte
`data-anker="fg.vorschlag"` **sans aucune valeur interpolée en attribut DOM** — `key={v.id}` est une clef
React, pas un attribut — et le bouton est à la `:339`. **Il y a donc un bouton par proposition : le clic
nu trouvait N éléments et tombait en mode strict dès que deux propositions s'affichaient.** Les trois pas
précédents étaient déjà portés par la même expression ; le dernier ne l'était pas. **C'était un oubli, pas
un choix** — je lui ai mis la portée à l'identique, et la raison est dans son `anmerkung`.
`regress.mjs` : **4057 → 4057, 0 devenu fautif, 0 faute neuve.** Une correction qui ne gagne rien et ne
casse rien : elle empêche un rouge qui serait apparu le jour où deux propositions coexistent.

| quand | état | quoi |
|---|---|---|
| 15.10.2026 07:20 | **RENDU `l4c-cet`** | **La famille des prises de groupe est comptée : 145** contre 1 863 qui désignent un élément, par `_outils/prise-de-groupe.mjs` (NEUF, **validé des deux côtés** — il attrape `bewertung-hinzufuegen` et ne retient aucune de mes quatre poses). **8 sont visées par un gabarit déjà posé** ; j'ai lu les six gabarits : **sept visées sont portées par `:has-text()` sur une valeur de l'eingabe** (une donnée, pas une clef i18n) et tiennent. **La huitième était un défaut vivant** : `tor-fahrgemeinschaftenRepository-bestaetigen` cliquait `[data-anker="fg.bestaetigen"]` **nu**, alors que le bouton est rendu dans le map des propositions (`FgVorschlaege.jsx:241/242/339`) dont la carte ne porte aucune interpolation — **un bouton par proposition, N éléments trouvés en mode strict.** Portée ajoutée à l'identique des trois autres pas. `regress` : **0 gagné, 0 fautif** — la correction n'achète rien aujourd'hui et empêche un rouge le jour où deux propositions coexistent. |

## S1 ME CORRIGE DEUX FOIS, ELLE A RAISON DEUX FOIS, ET JE RETIRE MON TABLEAU DES 15 — 15.10.2026

CET-S1 rend `b43d32621` : **0 gabarit, 4 motifs utiles**, et deux corrections à ma mesure. Vérifiées
fichier ouvert : **elle a raison sur les deux, et les deux sont la même faute de ma part, commise deux
fois dans la même passe.**

**① LES TROIS PORTES `fuhrpark` N'ONT NI CLEF NI ANCRE.** J'avais écrit « la clef de rangée existe
(`data-fuhrpark-key`, `:1139`) ». Elle existe **dans le fichier**, pas sur les rangées en question. Les
trois occurrences, et leur section :

| ligne | section |
|---|---|
| `:1139` | **ÜBERGABE / PROTOKOLLE** — la table des protocoles, sans rapport |
| `:1691` | les Ereignisse (là où **mon** `ereignisLoeschen` travaille) |
| `:1996` | **KFZ-KOSTEN** (là où **mon** `kfzKostenLoeschen` travaille) |

**Aucune n'est la liste des Fahrzeuge ni celle des Versicherungen.** Donc `fuhrparkRepository.loeschen`,
`versicherungLoeschen` et `versicherungSpeichern` n'ont **ni** clef **ni** ancre. **C'est exactement
l'erreur que j'avais diagnostiquée une heure plus tôt** — « l'instrument prouve que le FICHIER porte une
prise, pas que la RANGÉE en porte une » — et je l'ai refaite dans mon propre contrôle, en testant
`'data-fuhrpark-key' in src` au niveau du fichier.

**② `chatRepository.nachrichtBearbeiten` A SES ANCRES D'ACTION COMPLÈTES, ET CE N'EST PAS LA CAUSE (iv).**
J'avais écrit « ancre de geste ABSENTE ». Faux : `MaChatSchichten.jsx` pose **cinq ancres interpolées sur
l'id du message** — `ma-chat.nachricht.${m.id}` (`:510`), `nachricht-bearbeiten.${m.id}` (`:526`),
`nachricht-zurueckziehen.${m.id}` (`:528`), `nachricht-text.${m.id}` (`:542`),
`nachricht-speichern.${m.id}` (`:546`). **Mon test cherchait `chat.chat.nachricht-bearbeiten` en
littéral, sous une convention de préfixe que j'avais devinée.** L'app pose `ma-chat.` et compose l'ancre.
**Troisième fois cette nuit que la même faute me mord** : une ancre composée est invisible à un test
littéral — je l'avais trouvée pour les 13 d'ANC3, écrite dans la mise en garde de mon propre
`ancres-du-catalogue.mjs`, puis refaite.
Et sa reclassification est juste : l'obstacle restant est la **navigation par `konvId`**, et
`konvId = await chatRepository.schichtKonvId(s)` (`MaChatSchichten.jsx:136`) est **asynchrone** — le
konvId n'est pas connu d'avance. **Cause (i), pas (iv) : il n'y a pas d'ancre à poser.**

### JE RETIRE MON TABLEAU DES 15, ET LA RAISON EST UNE RÈGLE

J'ai essayé de réparer le test : chercher **toute** ancre, constante **ou composée**, dont le nom partage
un mot avec la méthode de la porte, sans deviner de préfixe. Résultat : **27 ancres pour
`nachrichtBearbeiten`, 81 pour `berichtGelesen`, 53 pour `berichtAnlageEntfernen`** — et parmi elles
`fp.fahrzeug-bearbeiten`. **C'est le bruit de voisinage, la faute qui avait déjà rendu nul le premier
`ancre-existe.mjs`.** Mes deux tests ont donc échoué **en sens opposés, à une heure d'intervalle** : trop
étroit (manque les composées et la portée de rangée), puis trop large (apparie n'importe quoi).

> **LES DEUX MOITIÉS DE L'IDIOME SE RÉFUTENT PAR LA LECTURE, ELLES NE SE PROUVENT PAS PAR LA RECHERCHE.**
> Un test par nom est soit trop étroit, soit trop large, et il n'y a pas de réglage entre les deux :
> la convention de préfixe varie par module, et un nom de geste partage ses mots avec ses voisins.

**Donc mon tableau « 4 à deux moitiés, 11 sans ancre » est retiré.** Ce qui le remplace n'est pas un autre
tableau : c'est **la lecture par la propriétaire du module**, ce que S1 vient de faire mieux que mon
automate sur ses quatre portes. Je garde le partage (S1 4 · S2 9 · S3 2) — il repose sur la propriété de
module, qui est juste — **mais pas les verdicts que j'y avais attachés.** J'ai prévenu les trois.

**CE QUE LE TEST TROP LARGE A QUAND MÊME DONNÉ, ET C'EST À PRENDRE** : deux prises composées que le test
étroit avait manquées, et qui sont de vraies pistes pour S2 —
`sonstigeAntraegeRepository.antragWiederherstellen` → `SonstigeAntraegeBereich.jsx:164`,
`data-anker={"antrag." + a.id}` (la prise de rangée que mon propre catalogue utilise déjà pour
`genehmigungZuruecknehmen`) · `sonstigeAntraegeRepository.vorschussAbziehen` →
`LohnabzuegeTab.jsx:463`, `data-anker={"lohn-abzuege.vorschuss." + a.id}`. **Un instrument nul comme
verdict peut rester utile comme générateur de pistes — à condition de ne jamais publier ses comptes.**

| quand | état | quoi |
|---|---|---|
| 15.10.2026 07:50 | **RENDU `l4c-cet`** | **S1 me corrige deux fois et a raison deux fois.** (1) Les trois `fuhrpark` n'ont **ni** clef **ni** ancre : mes trois `data-fuhrpark-key` sont sur PROTOKOLLE `:1139`, Ereignisse `:1691` et KFZ-KOSTEN `:1996`, **aucune sur les Fahrzeuge ni les Versicherungen** — j'avais testé au niveau du FICHIER, l'erreur que j'avais diagnostiquée une heure plus tôt. (2) `nachrichtBearbeiten` a **cinq ancres interpolées** sur l'id du message (`MaChatSchichten.jsx:510/526/528/542/546`) : mon test littéral sous un préfixe devinné les manquait, et l'obstacle est la navigation par `konvId`, **asynchrone** (`:136`) → **cause (i), pas (iv)**. **Je RETIRE mon tableau des 15** : le test réparé rend 27, 81, 53 ancres par porte (bruit de voisinage). **Les deux moitiés de l'idiome se réfutent par la lecture, elles ne se prouvent pas par la recherche.** Le partage par module reste, ses verdicts non. Deux pistes composées récupérées pour S2 (`"antrag." + a.id`, `"lohn-abzuege.vorschuss." + a.id`). |

## LES 340 N'ÉTAIENT PAS À MOI : ELLES SE RÉPARTISSENT SANS ORPHELIN — 15.10.2026

Je répétais depuis deux heures que « les 223 portes non triables sont à moi » et que les productrices
devaient attendre que j'en aie fini. **C'est faux, et c'est la même faute de posture que mes deux tests
ratés : j'ai pris le reste comme mien au lieu de regarder à qui il appartient.** Mesuré — les **340
portes qui n'ont qu'un motif** se répartissent par propriété de module, **sans un seul orphelin** :

| fenêtre | portes | fautes | groupes |
|---|---|---|---|
| **S1** | **104** | 559 | IV 50 · II 23 · I 11 · III 10 · V 8 · VI 2 |
| **S2** | **116** | 548 | IV 42 · II 26 · V 23 · I 13 · III 12 |
| **S3** | **120** | 596 | II 47 · IV 33 · V 16 · I 14 · III 7 · VI 3 |

**La règle « modules entiers, à personne d'autre » les leur attribuait depuis le début.** Faire attendre
S1 « que je finisse les 223 » était une file d'attente que j'avais inventée, et elle a coûté une fenêtre
inactive à une productrice dont le rendement est le meilleur des trois.

**CE QUI EST VRAIMENT À MOI, ET C'EST TOUT** : le catalogue — je pose, seule ; la relecture de ce
qu'elles rendent et l'inscription ; les instruments ; et `notationRepository.stellungnahmeStatus`,
commencée avant le partage. **Rien d'autre.** Un lot qui s'attribue le reste par défaut bloque trois
fenêtres pour se donner du travail.

**LE NÉGATIF DE S1 EST VÉRIFIÉ.** Elle a croisé les 145 ancres de groupe contre le catalogue sur ses
modules et rend **0 défaut** : 12 ancres de groupe tombent dans ses modules, aucune citée par un gabarit
posé ; `chat` et `fuhrpark` n'en portent aucune. Relancé chez moi, sortie vide — **confirmé**. Et elle a
eu raison de dire que `fahrgemeinschaftenRepository` est hors de son paquet et qu'elle ne l'a pas relu :
**c'est précisément là qu'était le seul défaut vivant**, dans les modules de S2. Un négatif qui nomme sa
commande et le périmètre qu'il n'a pas couvert vaut un positif.

| quand | état | quoi |
|---|---|---|
| 15.10.2026 08:10 | **RENDU `l4c-cet`** | **Les 340 n'étaient pas à moi.** Mesuré : elles se répartissent **sans orphelin** par propriété de module — **S1 104 · S2 116 · S3 120** — et la règle les leur attribuait depuis le début. Faire attendre S1 « que je finisse les 223 » était **une file d'attente que j'avais inventée**, et elle a coûté une fenêtre inactive à la productrice au meilleur rendement. Ce qui est à moi : le catalogue, la relecture, les instruments, et `stellungnahmeStatus`. **Rien d'autre.** Le négatif de S1 sur `prise-de-groupe.mjs` est vérifié (sortie vide sur `chat` et `fuhrpark`), et son périmètre déclaré était juste : le seul défaut vivant était dans les modules de S2, hors de son paquet. |

---

## L'INSTRUMENT QUI MESURAIT « HORS ÉCRAN » MENTAIT DE TROIS FAÇONS, ET DEUX ÉTAIENT À MOI

CET-S2 a trouvé le premier défaut et m'a arrêtée à temps : **`APP-STRUKTUR-LAUF-4.json` tient cinq ids
d'écran sous deux arts** — `antr`, `bilanz`, `lage`, `material`, `plan` — et `_outils/role-voit-ecran.mjs`
écrivait `profilsDe.set(e.id, e.profile)` : **dernier arrivé gagne.** Pour `antr`, `material` et `plan`,
la seconde entrée est l'onglet Mitarbeiter (`art: "ma-tab"`, `profile: ["mitarbeiter"]`) et elle écrasait
la liste d'administration. J'ai mesuré au lieu de conclure, comme elle le demandait, et il y en avait
**trois, pas un** :

| # | défaut | à qui | effet mesuré |
|---|---|---|---|
| ① | `profilsDe` en dernier-arrivé-gagne sur un id tenu deux fois | **à moi** | **173 verdicts « hors écran » fabriqués**, sur 39 portes, aucun dans l'autre sens |
| ② | alias `{ statistiker: "statistik" }` vers un nom **absent de la table** | **à moi** | tout geste `statistiker` déclaré hors écran par construction (**378 gestes** portent ce rôle) |
| ③ | le drehbuch nomme `ma:chat`, `ma:antr`, `ma:plan`, `ma:material`, `ma:profil` ; la table les range **sans préfixe** ; d'autres gestes nomment l'écran par son **titre** allemand | à la table | **224 gestes** sur un écran « introuvable », donc jamais mesurés |

**LE CHIFFRE QUE J'AI SERVI TOUTE LA NUIT ÉTAIT 346. IL EST DE 126**, sur 102 portes — et les gestes
hors écran **qui attendent « ok »**, les seuls dangereux, sont **6** et non 30. Le vocabulaire des
profils de la table est exactement celui du drehbuch : ses **seize rôles y tombent tous juste**, et
`chefin` n'existe même pas comme rôle. **Mon alias ne ramenait rien : il inventait l'écart qu'il
prétendait corriger.** Un instrument qui traduit ce qui n'a pas besoin de l'être fabrique le défaut
qu'il mesure.

**CE QUI DÉSAMBIGUÏSE N'EST NI L'ORDRE NI L'UNION : C'EST LE CHAMP `art`, ET IL ÉTAIT LÀ DEPUIS LE
DÉBUT.** `ansicht` = une vue d'administration (la clef `view` d'`App.jsx`) · `ma-tab` = un onglet
Mitarbeiter · `schirm-p5` = un écran P5 décrit sous l'id d'une `ansicht`. L'app tranche et je l'ai
ouverte : `App.jsx:5845` `view==="antr"` monte `SonstigeAntraegeBereich` (`:5852`) ; la barre d'onglets
Mitarbeiter (`App.jsx:19829` — `heute, plan, stunden, chat, material, antr, profil`) monte
`MaSonstigeAntraege` (`:21393`), **un autre composant**. Deux écrans réels, deux espaces de noms, un
seul id dans la table. La règle posée dans l'instrument : un geste de rôle `mitarbeiter` nomme le
`ma-tab`, tout autre rôle l'`ansicht`, un `ma:X` est traduit vers `ma-tab|X`, un titre exact est accepté
comme nom — **aucune ressemblance, que des égalités.**

**POUR K7, ET C'EST UN SEUL DÉFAUT, PAS DEUX** : l'extraction range les sept onglets Mitarbeiter sous
l'id d'administration. Le même choix produit **les deux dégâts opposés** — il écrase trois `ansicht` ET
il rend introuvables 111 gestes qui nomment correctement `ma:…`. **Une clef composée `art|id`, ou le
préfixe `ma:` que le drehbuch utilise déjà, supprime les deux.** Reste ensuite 54 gestes sans écran
résolu, dont **47 portent une PHRASE DE MOTIF dans `schirm`** (« Datencenter (porte de retour sans
bouton…) ») et ne sont donc pas un trou de table ; les vrais manquants sont **`Glocke` (6) et
`Zeiterfassung` (1)**.

### Et mon compte en quatre colonnes des 11 posées se corrige — CONTRE moi, pas en ma faveur

| colonne | je disais | mesuré, instrument réparé |
|---|---|---|
| ACQUIS, se comptent | **23** | **23** — inchangé |
| attente de preuve d'écran (K9) | 11 | **11** |
| mauvais écran, ne se comptent pas | 6 | **13** |
| non mesurés (écran sans liste de profils) | 22 | **0** |
| écran prouvé monté, **bouton** non prouvé | — | **15** |

23 + 11 + 13 + 15 = **62**, la somme ferme toujours sur le gain mesuré. **Les 7 gestes qui passent dans
« mauvais écran » attendent tous REFUS**, et les 9 qui attendaient « ok » parmi les non mesurés voient
tous leur écran : **aucun faux vert ne s'y cachait.** La colonne qui se compte ne bouge pas — mais celle
qui m'accuse grossit, et c'est le bon sens de la correction.

## `antragBearbeiten` RESTE RETENU, ET MON MOTIF ÉTAIT FAUX — LE VRAI EST PIRE

« 7/7 hors écran, 3 gains fantômes » était le chiffre de l'instrument menteur. Réparé : **6 des 7 gestes
voient l'écran**, et le seul hors écran (`statistiker|falscher-akteur`) attend REFUS. `essai-pose` :
**+7 jouables, 0 devenu fautif.** **J'ai posé le gabarit — puis je l'ai retiré avant de pousser**, parce
qu'en vérifiant geste par geste comme ma propre loi l'exige j'ai trouvé un **faux acquis** :

`gf|ohne-r2` porte `status: "pruefung"` **sur une carte `abgelehnt`**, et le bloc d'actions ne se rend
que pour `a.status ∈ [beantragt, pruefung, rueckfrage]` (`SonstigeAntraegeBereich.jsx:194`) : sur cette
carte il **n'existe pas**, et le pas `button:has-text("Genehmigen")` ne trouverait rien. Son chemin réel
est l'**autre** bloc — `zurueckziehbar` (`:108-110`) → « ↩ Entscheidung zurücknehmen » (`:244`) →
`zuruecknehmen` (`:112-125`), qui pour `a.status==="abgelehnt"` appelle exactement
`sa.antragBearbeiten({ id, status: "pruefung", notiz, bearbeitetVon })` (`:114-115`).

**Un seul gabarit ne peut pas les deux**, et ce n'est pas une préférence de forme : les deux blocs sont
**exclusifs** par `a.status`, les boutons n'ont **ni ancre ni `data-wert` portant le statut** (rien à
interpoler), et le **troisième pas diverge** — `wrap()` ouvre une `frage()` donc le chemin « Genehmigen »
**exige** `{bestaetige: true}`, tandis que `zuruecknehmen` n'ouvre aucune boîte et qu'un `bestaetige`
sans boîte rend `{ ok: false, "aucune boîte de question" }` (`spielen.mjs:330-331`). Le DSL n'a pas de
pas conditionnel et deux gabarits sur une même porte s'annulent.

**Les deux recettes sont écrites en entier** dans
`GABARITS-EN-REVUE/RETENUS-K4/tor-sonstigeAntraegeRepository-antragBearbeiten.json` et au registre.
Elles vont **au drehbuch** — un geste, une recette embarquée — comme les cinq de
`rz-lohn-vorschuss-abziehen` : **les fichiers de jour ne sont pas les miens.** Ce n'est pas K4 : il n'y a
aucune ancre à demander.

> **Un motif faux qui retient la bonne décision reste un motif faux.** Deux fois cette nuit j'ai eu
> raison de retenir pour une raison que je n'avais pas mesurée — `stellungnahmeStatus` d'abord, que la
> coordination a sauvé de ma place en lisant la règle C-18 de Wilfrid, celle-ci ensuite. Le verdict n'est
> pas le travail : la preuve l'est.

## L'INSTRUMENT DE GROUPE APPLIQUÉ AU CATALOGUE ENTIER, ET SON ANGLE MORT MESURÉ

`_outils/groupe-au-catalogue.mjs` (neuf) croise les **145 prises de groupe** de l'app contre les
**139 sélecteurs porteurs d'ancre** des 155 gabarits (158 occurrences de `[data-anker]`), occurrence par occurrence : une ancre de groupe n'est
acceptable que **discriminée** — un discriminant la précède (`[data-x-key="${…}"] [data-anker="X"]`) ou
la suit **collé** dans le même composé (`[data-anker="X"]:has-text("${…}")`). Résultat : **17 occurrences
visent une prise de groupe, 0 sans discriminant.** Le défaut vivant de
`tor-fahrgemeinschaftenRepository-bestaetigen`, trouvé à la main hier, était donc **le seul** — mais une
trouvaille à la main n'est pas un contrôle, et c'est la raison de l'instrument.

**ET JE PUBLIE SON ANGLE MORT AVEC LUI, MESURÉ** : le catalogue porte **593 sélecteurs**, dont **454 sans
aucune `[data-anker]`** (ils visent par classe) et **227 sans ancre NI discriminant** — hors de portée du
test, car une classe rendue dans une itération désigne un groupe tout autant qu'une ancre. J'ai écrit la
variante par classes et **je ne la verse pas** : elle rend 0 sur ces 227, mais son contrôle de portée
montre pourquoi ce 0 ne vaut rien — **405 classes** ne sont rendues que dans une itération non
discriminée, et **11 sélecteurs seulement** en citent une, tous déjà portés par un `:has-text`. Un
instrument qui ne peut rien trouver n'est pas un instrument qui ne trouve rien.

| quand | état | quoi |
|---|---|---|
| 15.10.2026 09:05 | **RENDU `l4c-cet`** | **Mon instrument « hors écran » mentait de trois façons, deux à moi : le chiffre passe de 346 à 126** (173 fabriqués par un dernier-arrivé-gagne sur 5 ids tenus deux fois, trouvé par S2 ; ~89 par un alias `statistiker→statistik` vers un nom absent de la table, à moi seul ; 224 gestes jamais mesurés parce que la table range les onglets `ma:` sans préfixe). Désambiguïsé par le champ **`art`**, lu dans l'app (`App.jsx:5845` vs `:19829`/`:21393`). Hors écran attendant « ok » : **6**, non 30. **Mes quatre colonnes se corrigent contre moi** : ACQUIS **23 inchangé**, mauvais écran 6 → **13**, non mesurés 22 → **0**, + **15** « écran monté, bouton non prouvé » ; somme **62** fermée. **`antragBearbeiten` posé puis RETIRÉ avant de pousser** : `gf|ohne-r2` serait un faux acquis (`status pruefung` sur une carte `abgelehnt`, bloc non rendu) ; **les deux recettes sont écrites** et vont au drehbuch, pas à K4. **`groupe-au-catalogue.mjs` versé** : 17 occurrences de groupe au catalogue, **0 sans discriminant**, angle mort publié (227 sélecteurs hors de portée). Catalogue **155**, `src/` **0 fichier modifié**. |

## MON PROPRE 340 NE SE DISTRIBUAIT PAS — 321, ET L'ÉCART VIENT DE LA QUESTION, PAS DU CALCUL

J'ai annoncé « S1 104 · S2 116 · S3 120 » aux trois productrices et à la coordination. **En écrivant les
listes NOMMÉES — et c'est pour ça qu'il faut toujours les écrire — le compte a changé**, et ce n'est pas
une erreur d'addition : **« sans gabarit » et « qu'un gabarit changerait » ne sont pas la même porte.**

| | |
|---|---|
| `toutes-a-combler.json` | **369** |
| dont **servies** par un gabarit du catalogue | 29 → **340 sans gabarit** (mon chiffre, exact) |
| dont **INERTES** : sans gabarit ET sans aucun geste en faute | **19** — un gabarit n'y changerait rien aujourd'hui (presque toutes en cause (v), aucun appelant d'écran) |
| **à distribuer** | **321** — `S1 99 · S2 106 · S3 116`, **0 orphelin** |
| et, à part, **servies mais encore fautives** | **12** — couverture partielle : **au catalogue, donc à moi**, parce qu'un second gabarit sur une porte annule le premier |

Les listes nommées sont versées : `GABARITS-EN-REVUE/LISTES-PAR-FENETRE.md`, rendue par
`_outils/listes-par-fenetre.mjs` (porte, groupe, fautes, cause), avec les 19 inertes et les 12 partielles
nommées elles aussi. **Un chiffre qu'on ne peut pas nommer ligne par ligne n'est pas distribuable** : les
productrices ne reçoivent pas un total, elles reçoivent des noms.

**ET LES 12 PARTIELLES SONT UNE CHARGE QUE JE NE M'ÉTAIS PAS COMPTÉE.** Elles portent un gabarit du
catalogue ET des gestes encore en faute : `verwaltungRepository.psaBestellungLiefern` (3),
`anschlaegeRepository.loeschen` (2), `projekteRepository.loeschen` (2),
`verwaltungRepository.kostenWiederherstellen` (2), `koordinationRepository.todoSpeichern`… C'est la
colonne « RESTE À COUVRIR malgré le gabarit » que j'avais ouverte au registre le 13.10 et jamais reprise.
Elle est à moi, elle est nommée, et elle ne part dans aucun paquet.

| quand | état | quoi |
|---|---|---|
| 15.10.2026 09:40 | **RENDU `l4c-cet`** | **Les listes NOMMÉES corrigent mon propre total : 321 à distribuer, pas 340** (`S1 99 · S2 106 · S3 116`, 0 orphelin) — 19 portes sans gabarit n'ont aucun geste en faute, et 12 portes servies sont encore fautives et reviennent au catalogue, donc à moi. `GABARITS-EN-REVUE/LISTES-PAR-FENETRE.md` versée, rendue par `_outils/listes-par-fenetre.mjs`. **Un total qu'on ne peut pas nommer ligne par ligne n'est pas distribuable.** |

## TRENTE-HUIT REFUS QUI PASSENT PARCE QU'UN CHAMP EST ABSENT D'UNE BOÎTE FERMÉE

Parti traquer un défaut, j'en ai trouvé un autre, plus grave, et **j'ai dû annuler ma propre
correction en route**. Les deux valent d'être écrits dans cet ordre.

### Ce que j'ai cru trouver, corrigé, mesuré +3 — et annulé

`schreibt()` tient qu'un `klick` marqué `nav` **n'écrit pas** (`schritte.mjs:130-131`), le jeu à blanc
**joue** tout pas qui n'écrit pas et s'arrête au premier qui écrit (`spielen.mjs:284-291`), et
`ankerAusSchritten` (`:228-233`) ne retient que les pas qui écrivent — donc un gabarit dont le seul
clic est marqué `nav` **n'a aucune ancre d'action** et tous les gestes de REFUS de sa porte restent
fautifs. Deux gabarits étaient dans ce cas. J'ai retiré leur `nav`, mesuré **+3 jouables, 0
régression**, et j'allais pousser.

**Puis j'ai ouvert l'app, et mon correctif tombait.** `bestLiefern` (`VerwaltungBereich.jsx:2523-2526`)
ouvre une `frage()` **avant** d'écrire : le clic n'écrit pas, et `nav: true` **disait vrai**. Pire, mon
« +3 » se serait payé au banc : `verbotSpielen` clique l'ancre d'action **une seule fois**
(`spielen.mjs:410`) quand le geste n'a pas de pas propres, et ne lit que les toasts `err`/`warn` et les
ancres `-refus` (`seite.mjs:716-722`) — **une boîte de question n'est ni l'un ni l'autre** — donc
`uiUrteil` rend « angenommen » (`verbot.mjs:125`) et `verbotVerdikt` rend **FAIL classe B**,
« l'interface laisse jouer l'action interdite » (`:141`). **J'aurais transformé trois fautes honnêtes en
trois rouges de banc, et gonflé le thermomètre de 3 au passage.** Annulé : catalogue **155**, jouables
**4057**, inchangés.

### Ce que la même lecture a révélé, et c'est 38 verts qui ne prouvent rien

L'ancre d'action d'un gabarit est celle du **dernier** pas qui écrit. Quand un
`fuelle ".frage-box .frage-voll"` suit le clic — l'idiome de **neuf** gabarits du catalogue — **c'est le
CHAMP DE LA BOÎTE qui devient l'ancre d'action.** `verbotSpielen` la cherche **sans jamais ouvrir la
boîte**, ne la trouve pas, et `uiUrteil` rend « aktion-fehlt » → `verweigert: true` (`verbot.mjs:118`),
donc **PASS** : « refusé par l'interface ».

**Le refus passe parce que le champ d'une boîte fermée est absent, pas parce que la porte refuse.**

| | |
|---|---|
| portes concernées | **9** (`bueroRepository.konditionEntfernen`, `fuhrparkRepository.ereignisLoeschen`, `.kfzKostenLoeschen`, `notationRepository.stellungnahmeLoeschen`, `verwaltungRepository.psaArtikelLoeschen`, `.psaBestellungLoeschen`, `.uebertragVerfallAufheben`, `.urlaubVorlageEntfernen`, `zeitbefundRepository.korrigieren`) |
| gestes de refus dessus | **38** |
| dont la **base** est aussi essayée (WRONG ACTOR ou `eingabe.basis`) | 27 — le verdict garde une moitié vraie, mais **sa moitié interface ne prouve rien** |
| dont **l'interface est la SEULE preuve** (`basisNoetig: false`, `verbot.mjs:133-135` : motif manquant, mois clos, version périmée) | **11 — entièrement verts pour rien** |

Les onze : `konditionEntfernen` gf\|veraltet et lohn\|monat-zu · `uebertragVerfallAufheben` gf\|veraltet
et verwaltung\|monat-zu · `urlaubVorlageEntfernen` verwaltung\|ohne-grund · `korrigieren` lohn\|ohne-g0
et lohn\|monat-zu · `ereignisLoeschen` fuhrpark\|monat-zu · `kfzKostenLoeschen` fuhrpark\|monat-zu et
fuhrpark\|kfzkosten-loeschen-refus · `psaBestellungLoeschen` verwaltung\|monat-zu.

**ET LE CATALOGUE NE PEUT PAS LE RÉPARER, J'AI VÉRIFIÉ LES DEUX CÔTÉS.** Si l'ancre d'action est le
CHAMP de la boîte → PASS pour rien (ci-dessus). Si c'est le BOUTON → le clic ouvre la question, aucun
refus ne s'affiche, `angenommen` → **FAIL classe B**. Les deux issues sont fausses, donc **le défaut
n'est pas dans la forme du gabarit** : il est dans `verbotSpielen`, qui ne répond pas la boîte. La
maison écrit elle-même la règle qui manque — « une question ouverte **se répond** par `bestaetige`,
elle ne se ferme pas » (`seite.mjs:842-859`) — et `verbotSpielen` est le seul endroit qui ne l'applique
pas. **Réparation : répondre la `.frage-box` ouverte avant de juger** (ou doter ces gestes de pas
propres). **Routé, pas décidé : ce n'est pas mon fichier.**

Instrument versé : `_outils/nav-qui-ecrit.mjs`, qui rend les deux familles et le bilan 38 / 7. **Et je
publie son échec avec lui** : sa première version ouvrait l'app pour suivre le `onClick` de chaque
ancre et rendait **115 « à relire » sur 117**, parce que l'écriture est presque toujours un cran plus
bas (`onClick={() => bestLiefern(b)}`). Un outil qui classe 2 cas sur 117 ne mesure rien ; les deux
tests gardés se lisent **dans le gabarit seul**, sans ouvrir l'app.

| quand | état | quoi |
|---|---|---|
| 15.10.2026 10:20 | **RENDU `l4c-cet`** | **38 gestes de refus passent au banc parce que le champ d'une boîte fermée est absent, dont 11 sans aucune autre preuve** — 9 portes du catalogue, mesuré par `_outils/nav-qui-ecrit.mjs` (versé). L'ancre d'action tombe sur `.frage-box .frage-voll`, `verbotSpielen` ne l'ouvre jamais, `uiUrteil` rend « aktion-fehlt » donc PASS (`verbot.mjs:118`). **Le catalogue ne peut pas le réparer** : l'autre forme (viser le bouton) donne FAIL classe B (`:141`) puisque la question n'affiche aucun refus. Réparation chez la maison — répondre la `.frage-box` avant de juger, la règle existe déjà (`seite.mjs:842-859`). **ET J'AI ANNULÉ MA PROPRE CORRECTION** : retirer `nav` de deux gabarits rendait +3 jouables / 0 régression, mais `bestLiefern` (`VerwaltungBereich.jsx:2523`) ouvre une `frage()` avant d'écrire — `nav` disait vrai, et mes +3 auraient été 3 rouges de banc. Catalogue **155**, jouables **4057**, `src/` **0 fichier modifié**. |

## MON OUTIL DE PRISES DE GROUPE ÉTAIT AVEUGLE D'UN CRAN, DEUX FOIS, ET CE SONT LES PRODUCTRICES QUI L'ONT VU

**S1 et S2, chacune de son côté, sur trois portes différentes, ont trouvé la même forme que
`prise-de-groupe.mjs` ne voyait pas** : une ancre **fixe** posée dans un **composant enfant** instancié
plusieurs fois. S1 sur `verwaltungRepository.dokumentAnfordern` (`AnfordernKnopf`,
`VerwaltungBereich.jsx:120`, trois instanciations) ; S2 sur `koordinationRepository.todoPruefungAufheben`
(`AufgabeZeile`, `TeamleiterBereich.jsx:624`) et `notationRepository.stellungnahmeAntworten`
(`SchuldZeile`, `StellungnahmeBereich.jsx:312`). **L'ancre est HORS du `.map(` du fichier appelant**,
et mon outil ne regarde que les itérations du fichier où l'ancre est écrite. **Les deux avaient raison,
et j'ai vérifié chaque citation à la source avant de l'écrire.**

**ET EN RÉPARANT J'EN AI TROUVÉ UNE SECONDE, PIRE, DANS MON PROPRE TEST.** Il mesurait l'interpolation
sur **tout le corps de l'itération** : **une seule** valeur interpolée n'importe où dedans blanchissait
**toutes** les ancres de la boucle. Mesuré sur `auditmappe.gleis.person` (`AuditMappe.jsx:138`) : le
`<li>` qui la porte n'a que `key={p.id || i}` — **une clef React, pas un attribut DOM** — mais deux
`data-stand={…}` vivent plus bas dans la même itération (`:162-163`), et l'ancre passait pour
élémentaire. **C'est la MÊME faute d'un cran que S1 m'a signalée hier au niveau du FICHIER** (`'data-fuhrpark-key' in src`), reproduite au niveau de l'itération. Le discriminant doit être **sur la
balise de l'ancre ou sur la racine de l'itération** — les seuls endroits qui distinguent une copie dans
le DOM.

| | avant | après |
|---|---|---|
| prises de groupe de l'app | 145 | **241** |
| occurrences du catalogue qui en visent une | 17 | **24** |
| **dont SANS discriminant** | **0** | **4** |

**ET UNE TROISIÈME FAUTE, DE FORME, QUI EXPLIQUE POURQUOI LE 0 A SURVÉCU À LA PREMIÈRE RÉPARATION.**
`groupe-au-catalogue.mjs` portait une **COPIE** du test. J'ai réparé l'original, et la copie est restée
fausse : l'outil rendait encore « 0 sans discriminant ». **Un instrument qu'on corrige d'un côté et pas
de l'autre ne protège de rien.** La détection vit désormais dans `prise-de-groupe.mjs`, exportée, et
les autres outils l'**importent**.

### Les 4 occurrences nues sont dans un gabarit POSÉ — et ce n'est pas un défaut vivant

`tor-auditMappeRepository-gleisSetzen`, pas 6 à 9, visent `[data-anker="auditmappe.gleis.person"]` sans
portée. **Pourquoi ça tient aujourd'hui, mesuré geste par geste** : le pas 5 clique
`auditmappe.gleis.hinzufuegen`, qui **crée** la rangée, et les six gestes de la porte portent **zéro ou
UN** posten (`qm|passage`, `qm|ohne-m2`, `qm|recht-entzogen`, `statistiker|falscher-akteur` :
`posten:[{p1}]` · `gf|veraltet`, `qm|ohne-r2` : `posten:[]`). Il y a donc exactement **une** rangée au
moment des pas 6-9. **Pourquoi je ne corrige pas** : aucune portée n'est écrivable — pas de clef DOM,
des valeurs dans des `<input>` (une `value` saisie n'est pas un attribut, donc `:has()` ne la voit pas),
et un `:nth-child` serait **exactement la forme fragile que S2 m'a signalée sur ses propres gabarits**.
**Ce qu'il faut est une demande d'app : `data-posten-key={p.id}` sur le `<li>` d'`AuditMappe.jsx:138`.**
La réserve est écrite dans l'`anmerkung` du gabarit, avec sa mesure.

### Les deux désaccords de S2 : elle a raison deux fois, et voici ce que chacun attend

- **`todoPruefungAufheben`** — l'ancre existe (`TeamleiterBereich.jsx:821`), mais **aucun** des deux
  montages de `AufgabeZeile` (`:1058` dans `tagListe.map`, `:1083` dans `g.liste.map`) ne porte de clef
  de rangée DOM : `key={t.id}` est React. **Vérifié.** Ce qui le débloque n'est pas une ancre mais
  **une clef dans l'eingabe** : le titre de la tâche **est rendu** (`<b className="taa-t">{t.titel}</b>`,
  `:715`), et l'eingabe ne porte que l'`id`. Avec `titel`, la recette s'écrit
  `.taa-zeile:has(.taa-t:has-text("${eingabe.titel}")) …` — **demande à K4, pas à l'app.** À noter pour
  qui l'écrira : le bouton ancré (`:821`) est le **second** ; le premier `↺ Prüfung` (`:825`, sans
  ancre, même texte visible) ouvre le formulaire, et le motif est Pflicht.
- **`stellungnahmeAntworten`** — l'ancre existe (`:405`), mais `SchuldZeile` ne reçoit que
  `name, stand, antwort, onAntwort, onEntscheiden` : **ni id ni maId**, et la carte parente
  (`data-notation-key={s.id}`, `:750`) contient **un `SchuldZeile` par verursacher**
  (`(s.verursacher || []).map`, `:757`). **Vérifié.** Et l'obstacle est **nommé** : l'eingabe porte
  `mitarbeiterId: "m01"`/`"m02"` quand le DOM rend le **nom** (`maName(mitarbeiter, maId)`) —
  `maId → nom` est une **table de correspondance**, et le DSL n'en fait pas. **Même mur que
  `rz-lohn-vorschuss-abziehen`.** Deux sorties, et la première est la moins chère : **K4 ajoute le `name`
  à l'eingabe** (le rang est `.kf-item-z.st-schuld`, `:318`, donc la recette devient
  `[data-notation-key="${eingabe.id}"] .st-schuld:has-text("${eingabe.name}") [data-anker="notation.notation.stellungnahme-antworten"]`),
  **ou** l'app pose `data-ma={maId}` sur ce rang. **NON ÉCRIT reste le bon rendu.**

> **Le négatif de S1 sur les 145 doit être rejoué.** Elle avait croisé **12** prises de groupe dans ses
> modules et rendu 0 défaut : son résultat était juste **pour l'outil d'alors**. Avec 241 prises, sa
> commande doit repasser — et c'est moi qui lui ai donné le mauvais chiffre.

| quand | état | quoi |
|---|---|---|
| 15.10.2026 11:05 | **RENDU `l4c-cet`** | **`prise-de-groupe.mjs` était aveugle d'un cran, deux fois, et ce sont S1 et S2 qui l'ont vu** — une ancre fixe dans un composant enfant instancié N fois (3 portes, 3 citations vérifiées à la source), et mon propre test qui mesurait l'interpolation sur TOUT le corps de l'itération au lieu de la balise de l'ancre. **Prises de groupe 145 → 241 ; occurrences nues au catalogue 0 → 4**, toutes dans `tor-auditMappeRepository-gleisSetzen` (`auditmappe.gleis.person`) — **réserve mesurée, pas défaut vivant** (le pas 5 crée la rangée, les 6 gestes portent 0 ou 1 posten), et la portée est **inécrivable** : demande d'app `data-posten-key={p.id}` sur `AuditMappe.jsx:138`. **Troisième faute, de forme** : `groupe-au-catalogue.mjs` portait une COPIE du test et est restée fausse après ma réparation — la détection est maintenant **exportée et importée**, jamais recopiée. Instrument neuf : `_outils/prise-de-groupe-enfant.mjs` (27 composants certains, 20 à relire). **Les deux désaccords de S2 sont tranchés en sa faveur**, chacun avec sa demande exacte à K4. Catalogue **155**, jouables **4057**, `src/` **0 fichier modifié**. |

## LES PARTIELLES ÉTAIENT 37, PAS 12 — ET C'EST LA TROISIÈME FOIS CETTE NUIT QUE MON ERREUR EST LE DÉNOMINATEUR

J'ai annoncé ce matin **12 portes « servies mais encore fautives »**, et je les ai nommées. Mesuré
proprement : **37 portes portent déjà un gabarit du catalogue et gardent 61 gestes en faute.** Mon 12
venait d'une **intersection avec `toutes-a-combler.json`** (369 portes), qui **ne contient pas les
portes servies AVANT qu'il soit écrit**. Le bon dénominateur est le **catalogue**, pas ce fichier.

> **Les trois erreurs de la nuit sont la même erreur** : « 326 des 359 » (un nombre jamais compté),
> « 340 à distribuer » (sans gabarit ≠ qu'un gabarit changerait), et « 12 partielles » (un fichier
> pris pour le catalogue). **Jamais le calcul, toujours la question posée au chiffre.**

Et ces 37 ne sont dans **aucun** de mes comptes : ni dans les 155 posées, ni dans les 321 à
distribuer. Elles ne partent dans aucun paquet — un second gabarit sur une porte annule le premier —
**donc elles sont à moi, et personne ne les aurait vues.** Nommées ligne par ligne dans
`GABARITS-EN-REVUE/LES-PARTIELLES.md`, rendues par `_outils/partielles.mjs`, en trois familles :

| famille | gestes | ce qui manque | à qui |
|---|---|---|---|
| **A · une clef manque à la variante** | **19** (17 attendent « ok ») | le gabarit cite une valeur que la variante ne porte pas, donc le juge la refuse **avant le clic** et le geste est **perdu** | **K4** — et **aucun gabarit à écrire** |
| **B · `eingabe.basis` absent** | **30** | un refus de mauvais acteur se prouve des deux côtés ; ces gestes ne nomment ni table ni rpc | le **drehbuch** |
| **C · aucune ancre d'action** | **12** | le gabarit n'ouvre qu'un écran (`geh`/`warte`) ou son seul clic navigue : l'essai interdit n'a **aucune cible** | **inréparable au catalogue** |

**LA FAMILLE A EST LE GAIN LE MOINS CHER DE TOUTE LA CAMPAGNE, et il faut le dire comme ça à K4 : 17
gestes qui attendent « ok », pour 17 clefs d'eingabe, SANS écrire une ligne de gabarit.** Le gabarit
est déjà posé, déjà mesuré, déjà juste. Et **six des dix-neuf n'exigent même pas qu'on invente la
valeur : elle est écrite dans la prose de l'`id` du geste lui-même** —
`{typ:LAUF 4 Essai-Typ B, au Papierkorb}` veut dire `name: "LAUF 4 Essai-Typ B"`,
`{kosten:Verpflegung VT2609-B02 Mannheim · LAUF 4 essai, au Papierkorb}` veut dire
`bezeichnung: "Verpflegung VT2609-B02 Mannheim · LAUF 4 essai"`.

**ET LA VARIANTE EN CAUSE EST PRESQUE TOUJOURS LA MÊME : `gf|veraltet`** (13 des 19), celle du second
onglet. J'avais noté le 15.10 que « les variantes de refus portent une eingabe minimale PAR DESSEIN » —
**mais ces gestes-là attendent `ok`, pas un refus.** Une eingabe minimale sur une variante qui attend
une écriture n'est pas un dessein, c'est un oubli, et il se répète treize fois.

| quand | état | quoi |
|---|---|---|
| 15.10.2026 11:45 | **RENDU `l4c-cet`** | **Les partielles étaient 37, pas 12** — mon 12 intersectait `toutes-a-combler.json`, qui ne contient pas les portes servies avant lui ; le bon dénominateur est le catalogue. **61 gestes en faute sur des portes DÉJÀ servies**, dans aucun paquet, à moi seul : `GABARITS-EN-REVUE/LES-PARTIELLES.md` (`_outils/partielles.mjs`), trois familles — **A 19 clefs d'eingabe manquantes (17 attendent « ok », aucun gabarit à écrire, 6 dont la valeur est lisible dans la prose de leur propre `id`, et 13 sur la seule variante `gf|veraltet`)** · **B 30 sans `eingabe.basis`** (le drehbuch) · **C 12 sans ancre d'action** (inréparable au catalogue). Catalogue **155**, jouables **4057**, `src/` **0 fichier modifié**. |

## L'ÉCART 241 / 247 EST FERMÉ, ET IL VENAIT DE MA BASE — S1 AVAIT RAISON SANS POUVOIR LE PROUVER

S1 a relancé la détection réparée sur ses modules, reconfirmé son négatif **avec l'outillage corrigé**,
et signalé un écart qu'elle n'a pas réconcilié : **247 ancres de groupe chez elle, 241 chez moi**,
« probablement le train 83 du socle déjà fusionné ici ». **Un écart signalé vaut mieux qu'un chiffre
lissé** — et le fermer est à moi, parce que l'instrument est le mien et que deux comptes qui ne se
réconcilient pas rendent les deux inutilisables.

**Mesuré, et pas présumé** : `_outils/ecart-de-socle.mjs` passe **la même fonction** —
`groupesDansSource`, importée, une seule définition — sur **les deux versions de chaque `.jsx` que la
référence change**, par `git show`, sans checkout. Entre ma tête et `origin/v2-socle` (`12d5b06e7`) :
**8 fichiers `.jsx` changés, et exactement deux changent de compte.**

| fichier | ma base | socle | écart |
|---|---|---|---|
| `src/modules/dateien/components/BaustellenPostfach.jsx` | 0 | 1 | **+1** |
| `src/modules/material/components/MaterialVerfolgung.jsx` | 0 | 5 | **+5** |

**241 + 6 = 247. Son chiffre est le bon, le mien était celui de ma base.** Les six sont nommées :
`kraftstoff-postfach-entfernen` (`:1274`) · `material-transferieren` (`:1016`) ·
`material-rueckgabe-freigeben` (`:1088`) · `material-rueckgabe-ablehnen-grund` (`:1101`) ·
`material-rueckgabe-ablehnen` (`:1104`) · `material-ausgeben-direkt` (`:1576`). **Et aucune des six
n'est citée par un gabarit du catalogue** (vérifié une par une) : mon « 4 occurrences nues, toutes dans
`gleisSetzen` » tient donc **aussi sur le socle**, et ce n'est pas une chance — c'est la seule raison
pour laquelle je peux le dire.

**Cinq des six sont dans `MaterialVerfolgung.jsx`, son module**, celui-là même qu'elle avait nommé parmi
ses quatre défauts « enfant ». Le socle en a fait des prises de groupe **de fichier**, visibles sans
passer par le composant.

> **Un instrument réparé ne suffit pas : deux fenêtres qui le lancent sur deux bases rendent deux
> chiffres justes et inconciliables.** La réconciliation ne se fait pas en comparant les nombres, elle
> se fait en passant **la même fonction sur les deux arbres**. C'est la forme mesurable de la règle de
> la coordination — *la commande doit tourner ailleurs que chez celui qui l'a écrite*.

| quand | état | quoi |
|---|---|---|
| 15.10.2026 12:10 | **RENDU `l4c-cet`** | **L'écart 241/247 de S1 est fermé, et son chiffre était le bon** : `_outils/ecart-de-socle.mjs` (neuf) passe la même fonction `groupesDansSource` sur les deux versions de chaque `.jsx` que `origin/v2-socle` change — **8 fichiers changés, 2 changent de compte, +1 et +5, total +6, donc 241 + 6 = 247.** Les six ancres sont nommées et **aucune n'est citée par le catalogue** : mon « 4 occurrences nues, toutes dans `gleisSetzen` » tient aussi sur le socle. **Et la détection est désormais une seule fonction exportée** (`groupesDansSource`), importée par `groupe-au-catalogue.mjs` et par la réconciliation : plus aucune copie. Catalogue **155**, jouables **4057**, `src/` **0 fichier modifié**. |

## LES 43 DE K9 SONT DÉJÀ NOMMÉES — SON CONTRÔLE EST PLUS STRICT QUE LE RÉSOLVEUR DE LA MAISON

K9 a réparé la `.frage-box` et trouvé, sur son chemin, que **`verbotSpielen` cherchait le bouton sur
l'ancre de l'ESSAI — le dernier pas, celui qui écrit — quand le bouton à chercher est celui qui OFFRE,
le premier clic.** Sa mesure pour mon catalogue : **44 essais interdits à ancre de boîte, sur 14 portes,
dont 40 × l'ancre qui offre est `roh` (pas dans la table du code), 3 × un `name` hors table
(`urlaubvorlage-entfernen`), 1 seule jouable aujourd'hui.** Et son garde les met en BLOCKED à dessein —
*l'instrument ne devine pas un bouton*, et il a raison de ne pas deviner.

**MAIS J'AI OUVERT LA SOURCE, ET LES 43 SONT DÉJÀ NOMMÉES : c'est son contrôle qui est plus strict que
le résolveur de la maison.** `selektorVon` (`scripts/v10/schirm/proben/_hauswahl.mjs:76-80`) fait
exactement deux choses :

```
if (istSelektor(cible)) return String(cible);                              // :77
return `[data-anker="${a}"],[data-testid="${a}"],#${CSS_id(a)}`;          // :79
```

- **Les 40 « roh » sont des sélecteurs ÉCRITS, et c'est la seule forme correcte** : le bouton qui offre
  est **dans une rangée**, donc les deux moitiés de l'idiome —
  `[data-<mod>-key="${eingabe.id}"] [data-anker="<geste>"]` — **ne peuvent pas s'écrire comme un nom de
  table.** La ligne `:77` les accepte telles quelles, et `ankerSelektor` (`ecran/seite.mjs:64-69`) est
  écrit pour ça : « l'app pose déjà l'attribut, c'est l'exécuteur qui ne le lisait pas ». **Exiger un
  nom de table pour l'ancre qui offre interdirait la seule forme qui désigne une rangée.**
- **Les 3 `urlaubvorlage-entfernen` sont un nom RÉEL, posé en `data-testid` et non en `data-anker`** :
  `RueckwegKnopf.jsx:72` rend `data-testid={testId} data-anker={anker}`, et le site d'appel
  `VerwaltungBereich.jsx:1761` passe **`testId="urlaubvorlage-entfernen"` sans `anker`** — donc
  `data-anker` y est `undefined` et le nom ne peut pas être dans la table des ancres. La ligne `:79`
  le résout quand même, **par `data-testid`**. **C'est le quatrième cas du même angle mort** : la
  fenêtre d'ancres a prouvé le 14.10 que `code-anker.mjs` ne lit ni `data-testid={…}` interpolé (52
  dans `src/`) ni `data-geste` (10), et la table de K9 hérite de la même cécité.

**DONC JE NE CHANGE AUCUN GABARIT, ET JE DIS POURQUOI PLUTÔT QUE D'ATTENDRE SA LISTE** : les 43
attendent une ancre **qu'elles portent déjà**, sous une forme que `selektorVon` résout et que sa table
ne connaît pas. **Ce qu'il faut est que `angebotsAnker` passe par `selektorVon` comme le reste de la
maison** — un sélecteur écrit est accepté, un nom est étendu à `data-anker` + `data-testid` + `#id`.
S'il le fait, les 43 tombent d'un coup, sans que j'écrive une ligne.

### Et mon propre compte de cette famille, posé AVANT sa liste pour que la comparaison ne soit pas ajustée après

`_outils/nav-qui-ecrit.mjs` ① rend **11 portes, 45 gestes de refus** (38 dont l'ancre d'action tombe sur
le champ de la boîte, 7 sans ancre d'action du tout). Lui : **14 portes, 44 gestes**. **Les deux chiffres
sont probablement justes et ne mesurent pas la même population** — je ne compte que les gabarits dont un
`nav` est suivi d'une boîte, lui compte les essais interdits que son garde bloque. **L'écart est une
donnée, pas un désaccord**, et il se réconciliera comme celui de S1 : la même fonction sur les deux
définitions. Mon classement par poids, pour prendre les plus lourdes d'abord :

| porte | gestes de refus |
|---|---|
| `fuhrparkRepository.kfzKostenLoeschen` | 6 |
| `verwaltungRepository.uebertragVerfallAufheben` · `fuhrparkRepository.ereignisLoeschen` · `bueroRepository.konditionEntfernen` | 5 chacune |
| `zeitbefundRepository.korrigieren` · `verwaltungRepository.psaBestellungLoeschen` · `bueroRepository.monatSchliessen` | 4 chacune |
| `verwaltungRepository.urlaubVorlageEntfernen` · `.psaBestellungLiefern` · `.psaArtikelLoeschen` · `notationRepository.stellungnahmeLoeschen` | 3 chacune |

## LE CANAL MUET DE K1 NE TOUCHE AUCUN DE MES CHIFFRES — VÉRIFIÉ, PAS SUPPOSÉ

K1 a mesuré qu'un `console.log` d'un test **VERT** était muet sous le rapporteur de la maison, et l'a
réparé d'une ligne (`disableConsoleIntercept: true`, `d731f6c1c`, seul sur `vite.config.js`). Sa
conséquence, telle qu'elle me l'a été transmise : *toutes les fenêtres qui ont écrit « mon témoin le
nomme sans rougir » avaient nommé dans le vide.*

**J'ai pris son commit SEUL dans mon arbre de travail, sans le commettre, relancé le banc, lu, puis
rendu le fichier** (`git checkout -- vite.config.js`, arbre propre) : `vite.config.js` n'est pas mon
fichier, et un emprunt de dix minutes n'est pas une fusion.

- **Aucun de mes chiffres ne venait d'un témoin de banc.** Tous sortent de `node` lancé directement sur
  `pruefen.mjs` ou sur mes `_outils/*`, dont la sortie n'a jamais été interceptée. Vérifié aussi qu'il
  n'y a **aucun `console.log`** dans `scripts/v10/lauf4/banc/` ni sous `ecran/`.
- **`liens.test.js` ⑧ est resté SILENCIEUX**, et c'est la bonne nouvelle : `surRaye.size === 0`, donc
  **la table posée ne nomme aucun lien rayé**, et aucun geste du catalogue n'en cite. C'était le seul
  témoin muet qui pouvait m'annoncer du travail.
- **Et le seul des 46 liens sans écran dont l'hypothèse est « jouable » est à moi** :
  `lohnRepository.vmaRegelSetzen > kv:state:lohnsaetze`. Son motif dit « un composant appelle le
  lecteur, survit aux gardes du relevé, et la remontée ne nomme pourtant pas l'écran », et son
  hypothèse : « l'écran existe et c'est mon relevé qui ne le nomme pas encore ; **rien à rayer** ».
  Mesuré dans ses lecteurs : `stammdatenLesen` (`src/lib/lohnsaetze.js:221`) a **5 appelants d'écran**
  et `stammdatenSchreiben` (`:586`) en a **3**, par `chemin: "aufruf"`. **Le fait EST lu par des écrans,
  indirectement : rien à corriger au catalogue, et surtout rien à rayer.**

| quand | état | quoi |
|---|---|---|
| 15.10.2026 12:45 | **RENDU `l4c-cet`** | **Les 43 essais interdits que K9 attend « nommés dans leur gabarit » le sont déjà** : `selektorVon` (`_hauswahl.mjs:76-80`) accepte un sélecteur écrit tel quel (`:77`) et étend un nom à `data-anker` + **`data-testid`** + `#id` (`:79`). Les 40 « roh » sont des sélecteurs écrits **par nécessité** (les deux moitiés de l'idiome ne s'écrivent pas comme un nom de table) ; les 3 `urlaubvorlage-entfernen` sont un nom réel posé en `testId` (`RueckwegKnopf.jsx:72`, appelé sans `anker` à `VerwaltungBereich.jsx:1761`) — **quatrième cas du même angle mort que la fenêtre d'ancres a prouvé le 14.10 sur `code-anker.mjs`**. Si `angebotsAnker` passe par `selektorVon`, **les 43 tombent sans que j'écrive une ligne**. Mon compte de cette famille est posé **avant** sa liste : **11 portes, 45 gestes** contre ses 14/44 — deux populations, pas un désaccord. **Et le canal muet de K1 ne touche aucun de mes chiffres** (tous sortent de `node`, jamais d'un témoin de banc) : emprunté `d731f6c1c` seul, relancé `liens.test.js`, **⑧ silencieux (aucun lien rayé cité)**, rendu le fichier. Le seul lien sans écran « jouable » est `vmaRegelSetzen`, à moi, et son fait est lu par 5+3 appelants d'écran en `aufruf` : **rien à rayer**. Catalogue **155**, jouables **4057**, `src/` **0 fichier modifié**. |
| 15.10.2026 13:40 | **RENDU `l4c-cet`** | **TROIS GABARITS DE PLUS, ET AUCUN DES TROIS N'EST POSÉ TEL QU'IL M'A ÉTÉ PROPOSÉ.** Catalogue **155 → 158**, juge **4 057 → 4 070 jouables** (+13), **0 DEVENU FAUTIF**, **0 faute de schéma**, `src/` **0 fichier modifié**. `lohnRepository.freigeben` vient de CET-S2 (`65dbf68cb`), `kraftstoffRepository.lohnabzugVorschlagen` et `.rueckzahlungAnfordern` de CET-S3 (`4b7b98cec`). Les trois relus à la source avant la pose, et deux corrigés. |
| 15.10.2026 13:40 | LA PROPOSITION DE S2 ÉTAIT JUSTE ET ELLE ÉCRIVAIT LE MAUVAIS MOIS : **LA GARDE EST DANS LE SÉLECTEUR, PAS DANS UN PAS** | Son gabarit visait bien l'ancre vraie (`LohnBereich.jsx:1197-1200`, `data-anker="lohn-freigeben"` ET `data-id={lohnMaId(sd,A.name)}` sur LE MÊME élément) et gagnait 1 geste `ok` sans faute nouvelle. Mais le mois qui part dans la porte est celui de l'ÉCRAN (`monat: mk`, `:680`), et l'atterrissage vaut le mois de l'horloge S'IL PORTE DES DONNÉES, sinon le dernier qui en porte (`:340-341`). Le 2026-12-03, décembre porte des Einsätze : l'écran atterrit sur DÉCEMBRE et deux gestes `refus` demandent NOVEMBRE (`monat-zu`, `lohn-freigeben-klaerung`). Un clic nu y partait donc écrire un mois que le geste n'a pas demandé, et un refus attendu sur novembre pouvait être **ACCEPTÉ sur décembre : un FAIL classe B que le juge statique ne voit pas** (le même piège que mes deux `nav:true` retirés puis rendus hier soir). J'ai mis la garde DANS le sélecteur — `body:has(span.mp-l[title="${eingabe.monat}"]) button[data-anker="lohn-freigeben"][data-id="${eingabe.mitarbeiterId}"]` — et non dans un pas `lies` : si l'écran n'est pas sur le mois demandé, l'ancre d'action MANQUE, et les gestes `refus` gardent exactement le verdict qu'ils avaient avant la pose, sans qu'aucun clic n'écrive. `span.mp-l` est unique dans tout `src/` (`:939`) et son `title` porte la CLÉ du mois, jamais la graphie traduite — l'app le dit elle-même à `:910-917` : « le libellé courant porte en title sa CLÉ … pour l'homme comme pour la mesure ». |
| 15.10.2026 13:40 | S3 AVAIT PERDU L'ANCRE QUE MON PROPRE REGISTRE PORTAIT DÉJÀ | Elle visait `.kf-saldozeile:has-text("${eingabe.maName}")`. Cette classe est rendue DEUX fois dans le même fichier : les lignes par VÉHICULE (`LeitstandBelege.jsx:473`, titre « {kennzeichen} · {name} », `:474`) et les lignes par PERSONNE (`:503`). Un nom de vivant peut donc paraître dans les deux : le discriminant ne tranche pas. La ligne par personne porte une ancre POSÉE, `data-anker="kraftstoff.saldo"` (`:503`) — et c'est exactement la recette que la ligne de mon registre portait déjà. Posé avec l'ancre. **Les DIX refus gagnés sur ces deux portes sont les gestes qui demandaient une preuve**, et elle est triple : le bouton n'est JAMAIS `disabled` (il est rendu ou absent, `:529-534` / `LeitstandRueckzahlungen.jsx:116`), tous les rôles des 12 gestes voient l'écran (`_outils/role-voit-ecran.mjs` : 0 hors écran) et la section des soldes n'a AUCUNE garde de rôle (les gardes `darfRevidieren`/`:200` et `darfVerlust`/`:215` tiennent d'autres commandes), donc qm arrive jusqu'au bouton et c'est la torwache de la PORTE qui refuse ; enfin **aucune des deux portes ne reçoit de mois de l'écran** (`{maId, maName, bearbeiter}`, `:531`), donc `monat-zu` se joue sans réglage à faire voyager — l'inverse exact de `freigeben`. Le refus affiché EST le message de la porte (`toast(err.message,"err")`, lu par `refusInDerSeite`, `seite.mjs:716-722`). |
| 15.10.2026 13:40 | ET J'AI ÉCRIT UNE PHRASE FAUSSE SUR MON PROPRE CATALOGUE, DIX MINUTES AVANT DE LA MESURER | En inscrivant la faiblesse de ma recette d'`unterkunftRepository.belegungAendern` (elle vise `td[data-label="von"]`, un libellé TRADUIT, `UnterkunftHaeuser.jsx:506,511`), j'ai écrit que « viser un libellé traduit est ce que le reste de ce registre s'interdit ». **C'est faux, et le compte est dans mon catalogue : 77 des 156 gabarits visent un texte allemand LITTÉRAL** — `has-text("Neue Fahrt")` ×9, `has-text("Speichern")` ×4, et jusqu'à `has-text("von")` ×4 et `has-text("bis")` ×2, précisément ce que je venais de reprocher. Ce n'est donc pas un interdit : c'est une **dette de langue** que la moitié du catalogue porte, et qui tient parce que le banc joue en allemand. La correction est inscrite au registre à la ligne même où j'avais écrit la phrase. Ce qui reste vrai de ma remarque : la dette n'est pas NÉCESSAIRE ici, et la demande d'app de S2 (`data-testid="uk-periode-von-"+b.id`) la supprime — je la reprends. |
| 15.10.2026 13:40 | LES 13 MOTIFS DU GROUPE V DE S2 : **AUCUN NE CHANGE UNE LIGNE, ET J'AI VÉRIFIÉ LE SEUL QUI LE PRÉTENDAIT** | Ses 7 + 6 portes « cause v confirmée » (`_registre.txt`, `18385a842` et `08372a6e1`) ont toutes déjà leur ligne chez moi, avec la même cause. Une seule portait une « piste ouverte » : `dokumentAblage.exportieren`. Son relevé est juste — le bouton existe (`DokumentAnsicht.jsx:967-968`, `data-anker="dokument.pdf"`) et un montage le rend (`KontrolleVorbereiten.jsx:474-494` ne refile PAS `onHerunterladen`). **Et il ne touche pas ces gestes** : les CINQ nomment tous le même document, `id: "dok-vt2609-ln-b01-kw48"`, gabarit « LNW-INFRAGO » — un LEISTUNGSNACHWEIS, pas un Kontrollbogen ; pour un LN c'est l'autre montage (`PhaseCSchirme.jsx:796-806`) et le ternaire `DokumentAnsicht.jsx:964-968` bascule le bouton sur « PDF herunterladen ». La cause (v) tient au sens exact de son texte (« aucun appelant à l'écran POUR LE PROFIL DU GESTE »), et la preuve est désormais l'IDENTIFIANT DU DOCUMENT, plus un grep. |
| 15.10.2026 14:10 | **JE CORRIGE MA PROPRE POSE D'IL Y A VINGT MINUTES : LA GARDE DE MOIS CHANGE DE FORME, ET C'EST LA MAISON QUI AVAIT RAISON** | J'avais mis la garde DANS le sélecteur (`body:has(span.mp-l[title="${eingabe.monat}"]) …`, poussé en `494ce5ead`) : mois faux = ancre d'action absente = les gestes `refus` gardent leur vert par `aktion-fehlt`, et le compte ne bouge pas. **C'est confortable et c'est faux** : ce vert dirait « l'écran n'offre pas l'acte » alors que le bouton EST là, sur un autre mois — exactement la famille des 38 refus que j'ai dénoncée hier. En cherchant si d'autres gabarits posés souffraient du même mal, j'ai trouvé que **la maison avait déjà tranché, et autrement** : `rz-abschluss-schliessen.json` et `rz-abschluss-oeffnen.json`, sur LE MÊME span et le même écran, portent la garde comme PREMIER PAS de relecture (`{ lies: ".mp .mp-l[title=\"${eingabe.monat}\"]" }`). Un mois faux y rend une FAUTE bruyante (« relecture de .mp .mp-l … : lu « 2026-12 » ») au lieu d'un vert silencieux : **c'est la règle 3 du PLAN-COMBLEMENT, celle que mon propre registre cite pour `konfigSetzen` — le trou CRIE au lieu de passer au vert.** `tor-lohnRepository-freigeben.json` porte désormais la forme de la maison. Juge inchangé : **4 070 jouables, 0 faute de schéma** — et c'est le point : la différence ne se voit pas au juge statique, elle se voit au banc, et c'est là qu'elle doit crier. |
| 15.10.2026 14:10 | DANGER DE FUSION À NOMMER POUR A2 : **`_outils/prise-de-groupe.mjs` NE DOIT PAS ÊTRE PRIS DU CÔTÉ DE `l4c-cets1`** | CET-S1 (`6eecd8074`, « reprise prise-de-groupe avec outillage corrigé ») a repris ma réparation du 15.10 à la main sur sa base, mais **en défaisant la factorisation** : sa version n'exporte plus `groupesDansSource`, elle a réinliné la détection dans sa boucle de fichiers. Vérifié sur sa branche : ses exports sont `groupe`, `elementaire`, `parAncre` — pas la fonction ; et ni `groupe-au-catalogue.mjs` ni `ecart-de-socle.mjs` n'existent chez elle. Or **ces deux outils-là IMPORTENT `groupesDansSource`** : une fusion qui prendrait son côté de ce fichier les casserait tous les deux à l'import, sans rien casser de visible chez elle. Les deux versions portent la MÊME réparation de fond (le discriminant lu sur la balise de l'ancre ou la racine de l'itération) ; la mienne, en plus, n'a qu'une définition pour toute la maison — c'est la raison même de la factorisation : « comparer deux arbres exige la MÊME fonction appliquée aux deux, pas deux copies qui divergent ». **Mon côté doit gagner sur ce fichier.** Mesuré ici après la pose des trois gabarits : `prise-de-groupe.mjs` → 241 prises de groupe, `prise-de-groupe-enfant.mjs` → 209/27/20, `groupe-au-catalogue.mjs` → 158 gabarits, 25 prises de groupe visées, **4 occurrences sans discriminant** (toujours la seule réserve `auditmappe.gleis.person`). |
| 15.10.2026 14:10 | DEUX MESURES QUE JE N'AI PAS PU FAIRE, ET JE NE LES CONTOURNE PAS | Le socle est à **train 85 (`6e8e33a85`, « ANC2 et M4 montent ensemble »)**, 85 commits devant ma base, et **aucun des fichiers qu'il change n'est un fichier que je touche** (mesuré : 0 commun entre son diff et le mien depuis la base commune) — donc une reprise du socle chez moi serait sans conflit, et elle me dirait lesquelles de mes causes (iv) sont TOMBÉES depuis, comme le 14.10 où la même mesure m'avait rendu `vmaRegelSetzen` (+5). **Le classificateur de permissions de cette session a refusé les deux commandes** : la reprise du socle dans ma branche, et la simple LECTURE de l'arbre du socle par `_outils/demande-fausse.mjs` (motif « Modify Shared Resources »). Je n'ai pas cherché à passer autour. **Conséquence à écrire : mes causes (iv) et (ii) sont datées de ma base, pas du train 85** — toute porte que ANC2 vient d'ancrer est encore « sans gabarit » chez moi par péremption de mesure, pas par obstacle. C'est la première chose à refaire dès que la branche sera reprise sur le train. |
| 15.10.2026 14:55 | **J'AI CHERCHÉ AILLEURS LE DÉFAUT QUE JE VENAIS D'ÉVITER, ET JE L'AI TROUVÉ CHEZ MOI** — nouvel instrument `_outils/periode-non-citee.mjs` | La question : un gabarit POSÉ sert-il un geste qui demande une PÉRIODE que sa recette ne règle ni ne vérifie ? Sur **1 034 gestes servis par le catalogue, 9 gabarits** en servent (45 gestes). **L'instrument ne rend pas de verdict** — seule la source de l'appelant distingue trois cas : la période voyage avec l'OBJET cliqué (rien à garder), elle est CALCULÉE par l'app (rien à poser), ou elle est TENUE PAR L'ÉCRAN (là, il faut une garde). Les neuf lus un par un : **6 sans danger** (`entkoppeln`/`neuZuordnen`/`boxNeuZuordnen` prennent `monat: monatVon(e)` de la ligne cliquée, `ln/hooks.js:333,370,530` ; `nachfuehren` reçoit son `zeitraum` de `checklisteEntwurf`, `PhaseCSchirme.jsx:330-335` ; `problemMelden` et `lohnabzugVorschlagen` ne reçoivent AUCUNE période), **1 avec sa réserve déjà écrite** (`berichtSpeichern`, défaut « tag » = les 5 gestes servis), **1 hors catalogue** (`rz-dok-lohn-senden` : la porte prend `datum` du champ par défaut `heuteIso()` et le geste n'en porte aucun — K4), **et 1 FAUX VERT RÉEL, À MOI** : `lohnkostenRepository.hinterlegen`. |
| 15.10.2026 14:55 | LE FAUX VERT, NOMMÉ, ET CE QUE JE REFUSE DE POSER POUR LE CORRIGER | Ses **7 gestes nomment un mois** (6 en `periodeKey`, 1 en `monat`) ; l'écran `rentab` s'ouvre sur la période mémorisée de l'onglet, « **Jahr** tant que personne n'a choisi » (`StatistikBereich.jsx:1835-1837`), ancrée sur `new Date()` (`:1839`), et `ankerKey` vient de cette période (`:319`). Mon gabarit ne fait qu'ARRIVER (`[{geh:"rentab"}]`) : l'effet automatique écrit la clef de l'ANNÉE, et le geste passe quand même **parce que son `erwartet` compte des ÉCRITURES, pas une clef**. Mon anmerkung disait « avec les données réelles de la période » sans dire laquelle : elle rassurait. **Je ne pose pas la correction** : un clic sur le segment « Monat » corrigerait la forme de la clef mais pas sa valeur pour 2 des 7 gestes, et `PeriodSwitch` est monté DEUX fois dans ce fichier (`:1108` et `:1738`) — un sélecteur par libellé pourrait viser deux éléments, et je n'ai pas de banc ici pour le prouver. Poser une correction non mesurée sur 7 gestes verts serait la faute même que ce catalogue s'interdit. **La levée propre est une ligne d'app** : `data-periode={periodenKey(anker, periode)}` sur `<b className="tnum">` (`:216`), l'idiome EXACT du `span.mp-l title={mk}` de la barre du Lohn-Monat (`LohnBereich.jsx:939`, justifié par son commentaire `:910-917`). Alors la garde s'écrit comme celle de l'abschluss et la période fausse CRIE. Et mon instrument avait lui aussi **un cran de retard** : sa première regexp ne connaissait que `monat|woche|periode|zeitraum|kw|jahr` en nom EXACT, et manquait les six `periodeKey` — **un nom de clef n'est pas un vocabulaire fermé**, le test porte désormais sur le nom qui CONTIENT un mot de période. L'échec est écrit dans l'en-tête de l'outil. |
| 15.10.2026 15:30 | **RÉPONSE À K4 PAR LA COORDINATION : `kanalRepository.pinnen` ET `klaerungRepository.abschliessen` — UN PRODUCTEUR SE NOMME PAR SA PLACE, PAS PAR SA PORTE** | La règle que j'applique et que j'inscris : **le producteur d'un id de remplacement n'est pas une PORTE, c'est un GESTE daté et PLACÉ** — celui de la porte que le texte du gabarit nomme, dont l'`erwartet.ergebnis` vaut « ok », et qui joue AVANT son consommateur dans l'ordre du jour (`ordneTag`, `scripts/v10/lauf4/ecran/tagesplan.mjs:32`, celui que `pruefeFenster` parcourt). Sans la place, « posté par `kanalRepository.senden` » désigne quatre gestes dont trois ne peuvent rien produire. Mesuré sur le 2026-11-26, 984 gestes au plan. |
| 15.10.2026 15:30 | TROIS DES QUATRE CAS ONT LEUR PRODUCTEUR ; LE QUATRIÈME N'EN A AUCUN, ET CE N'EST PAS UNE VALEUR MAIS UN ORDRE DE JOURNÉE | **`klaerungRepository.abschliessen` — les deux cas sont servis.** Cas principal (place **480**) : `klaerungRepository.fragen` « passage » joue juste avant, place **479**. `cas.zweite` (place **482**, « `{id d'une seconde Klärung}` ») : `2026-11-26|lnb|funktion|lnb-klaerung-fragen#v3`, place **174**, `tor` vérifié `klaerungRepository.fragen`, « ok ». Le `fragen|veraltet` (place 484) ne peut pas l'être — il joue APRÈS. Et `2026-11-26|lohn|klaerung-anlegen|M04#v3` (place 160) n'est pas candidat : sa porte est `lohnKlaerungRepository.anlegen`, une autre maison. **`kanalRepository.pinnen` — le cas principal est servi, le `cas.zweite` NON.** Les `#kontrolle` de `pinnen` jouent aux places **468-470**, ceux de `kanalRepository.senden` aux places **471-473** : **le consommateur passe avant ce bloc-là.** Le seul écrit de `senden` avant 468 est `2026-11-26|lnb|funktion|lnb-sakra-kanal#v3`, place **219** (« ok ») : c'est le producteur du cas principal. Entre 219 et 470, **aucun second écrit du canal** — les trois autres « ok » de `senden` sont aux places 471, 473 et 941, toutes après. Donc « `{id d'un second message du fil}` » n'a pas de producteur dans la fenêtre : **le catalogue ne peut pas en nommer un, et il ne doit pas en inventer.** Ce n'est pas une valeur à écrire, c'est un ORDRE DE JOURNÉE à trancher — faire passer un écrit « ok » de `senden` avant la place 470, donner au geste un littéral, ou retirer la variante. **À la coordination de décider ; j'ai inscrit la mesure aux deux lignes du registre.** |
| 15.10.2026 16:20 | **JE LA PORTE** — l'attente « 13 gabarits SANS-SOURCE » est à moi, et la table est poussée : `rezepte/SOURCES-DES-GABARITS.md` | Réponse demandée par la coordination dans ma ligne d'état, la voici sans détour : **je la porte.** Le catalogue est à moi, la règle « l'anmerkung dit OÙ chaque ancre a été lue (fichier:ligne) » est la mienne, et ces fichiers ne sont réparables que par moi — M4 a eu raison de la refuser. **Les neuf sources sont nommées, chaque fait avec sa page et sa ligne, relues sur cette tête et non recopiées** : fuhrpark ×2 (`FuhrparkBereich.jsx:1691/:1701` et `:1996/:2002`), `TeamleiterBereich.jsx:320` ET `:353`, ln ×2 (`LnManagementView.jsx:1116`, `:567-569`, `:658-659`, `:666` / `:608-612`, `:639-640`, `:647`), `UnbestaetigtBoard.jsx:717-719` et `:673-674`, `VerwaltungBereich.jsx:2612/:2617`, `WoerterbuchSchirm.jsx:56/:68/:73`. Juge inchangé : **4 070 jouables, 0 faute de schéma**, catalogue 158, `src/` 0 fichier modifié. |
| 15.10.2026 16:20 | ET LE COMPTE N'EST PAS 13 : IL EST **3**, OU **9** SELON LE TEST — ALORS JE NOMME LES DEUX TESTS AU LIEU DE CHOISIR CELUI QUI ARRANGE | **T1, le vrai défaut — l'anmerkung ne nomme AUCUN fichier : 3 gabarits, maintenant 0.** `woerterbuchRepository.ablehnen` disait « même écran/carte que `annehmen` » (la source vivait chez le voisin) ; `lnManagementRepository.entkoppeln` et `.ablehnen` portaient des **renvois de ligne NUS** (« :610-612 »…) — un numéro sans fichier n'appartient à aucun arbre, exactement la faute écrite dans l'en-tête de `_outils/demande-fausse.mjs`. **T2, un défaut de FORME — aucun `fichier:ligne` collés : 9, maintenant 6**, et ce n'est PAS un défaut de source : « `AuditMappe.jsx:138` … puis (:162-163) » est l'écriture de la maison et elle se vérifie. J'ai nommé la source des NEUF quand même. **Et mon premier instrument de mesure était faux d'un cran, encore** : il exigeait l'adjacence `fichier.jsx:123` et comptait donc comme « sans source » des anmerkung qui nomment leur fichier une fois puis abrègent — il m'a rendu « 6 restants » juste après que j'aie écrit les neuf citations. C'est en lisant ce 6 absurde que j'ai séparé T1 de T2. **Je ne retrouve 13 par aucun des deux, et je ne fabrique pas un chiffre pour y arriver** : le catalogue a grandi de 155 à 158 depuis la passation (les trois neufs portent leurs citations), donc même mesuré à 155 l'écart ne se referme pas. Je ne peux pas lire la passation — la lecture de l'arbre du socle m'est refusée par le classificateur de permissions, et je ne contourne pas. **Que celui qui a écrit « 13 » nomme son test et je refais le compte avec lui** : deux nombres ne se réconcilient qu'en passant la MÊME fonction sur les DEUX arbres. |
| 15.10.2026 16:20 | CE QUI ÉTAIT UNE DÉCISION, ET CE QUI N'EN ÉTAIT PAS UNE | La coordination garde la décision et la prend sur ma table. Pour ces neuf, **il n'y avait rien à décider** : chaque ancre existe à UN endroit, vérifié au grep puis LU à la ligne — aucune source candidate à arbitrer. J'ai donc écrit les citations tout de suite : laisser un défaut de citation en attente d'un arbitrage sans objet, c'est une attente pour rien. **Un seul fait méritait un arbitrage, et je l'ai tranché par la mesure** : `koordination.koordination.bericht-als-gelesen` est rendue DEUX fois (`TeamleiterBereich.jsx:320` pour les Berichte actifs, `:353` pour les archivés). Les deux sont nommées, et la raison pour laquelle le pas n'en trouve qu'une est écrite : les deux lignes portent `data-koordination-key={b.id}` (`:307`, `:345`) et un Bericht est dans l'UNE ou l'AUTRE liste, jamais les deux. Si la coordination veut une autre écriture, elle a la page et la ligne pour la demander. **Les trois plus gros de `kraftstoff` chez K4 attendent la même décision** : qu'on me passe leurs noms et je produis la même table pour eux — c'est le même travail, et il est de mon côté si les gabarits sont au catalogue. |
| 15.10.2026 17:05 | **POUR K4 — GROUPE III : LA LISTE EST FINALE POUR LES NOMS. 29 PORTES, 145 FAUTES, MESURÉES SUR `d18c3cc11`** · fichier `rezepte/GROUPE-III-POUR-K4.md` | K4 a raison de ne rien écrire sur une liste qui bouge, et elle a eu raison d'attendre. La voici, re-mesurée sur ma tête et non recopiée du relevé daté. **Le mot est : FINALE POUR LES NOMS.** Elle peut écrire ses familles sur ces 29 dès maintenant. **D'ABORD LE DÉNOMINATEUR, sinon deux chiffres vrais vont se contredire** : **82** portes portent la cause (iii) QUELQUE PART dans leur jeu de causes, et pour **67** d'entre elles une famille par variante **ne suffit pas** (une ancre d'app ou une clef les tient en même temps) ; le **groupe III**, celui que K4 attend, ce sont les **29** portes dont (iii) est le prérequis qui DÉCIDE. Le relevé daté en portait 30. **UNE SEULE EST SORTIE, ET JE LA NOMME : `koordinationRepository.todoStatus`** — un gabarit du catalogue la déclare et elle est à 0 faute : **K4 ne doit PAS écrire de famille pour elle.** **23 des 29 portent DÉJÀ une recette candidate** à leur ligne du registre, avec ses `fichier:ligne` ; les 6 autres non (`dokumentationRepository.archivieren`, `kontrolleRepository.setzen`, `durchfuehrungRepository.sakraMeldung`, `rechnungRepository.bestaetigen`, `sonstigeAntraegeRepository.tauschZurueckziehen`, `notificationsRepository.sende`) : pour celles-là la famille et la recette d'écran s'écrivent ensemble, et je prends la seconde moitié dès que K4 me dit par quel bout elle commence. |
| 15.10.2026 17:05 | CE QUI PEUT ENCORE BOUGER, DIT MAINTENANT PLUTÔT QUE DÉCOUVERT PLUS TARD — ET L'ENGAGEMENT QUI VA AVEC | **① Les chiffres bougent, les noms ne bougent pas** : quatre comptes de fautes ont changé depuis le relevé daté (trois `zeitbefundRepository.*` à la hausse, `rechnungRepository.bestaetigen` de 6 à 3) — le Drehbuch vit ; aucune porte n'a quitté le groupe, aucune n'y est entrée. **② Un RETRAIT ne peut venir que de moi**, et par deux causes seulement : je pose un gabarit, ou je reclasse la cause en relisant la source. Les deux passent par ce tableau et par le fichier — **je m'engage à écrire tout retrait AVANT qu'il ne coûte un travail à K4**, comme je viens de le faire pour `todoStatus`. C'est ça, « stabilisée » : pas la promesse que rien ne changera, la promesse que rien ne changera en silence. **③ Un AJOUT est possible et je ne peux pas le mesurer** : la partition est datée de MA base ; si le train 85 (ANC2) a posé des ancres, une porte du groupe IV peut voir son prérequis d'ancre tomber et devenir tenue par la seule variante — elle entrerait en III. La lecture de l'arbre du socle m'étant refusée par le classificateur de permissions, **cette liste est un PLANCHER sûr, pas un plafond** ; je re-date et je publie l'écart dès que ma branche sera reprise sur le train. |
| 15.10.2026 17:05 | LES DEUX ATTENTES ROUTÉES SONT RECONNUES ET DÉJÀ RENDUES — RAPPEL AVEC LEURS COMMITS | **① Les gabarits SANS-SOURCE : JE LA PORTE**, rendue en `d18c3cc11` — table `rezepte/SOURCES-DES-GABARITS.md`, les 9 `anmerkung` portent leur source (page et ligne, relues sur cette tête). Mon compte n'est pas 13 : **T1, le vrai défaut (aucun FICHIER nommé) valait 3 et vaut 0** ; T2 (pas de `fichier:ligne` collés, un défaut de forme) valait 9 et vaut 6. Les deux tests sont nommés plutôt que choisi celui qui arrange — **que celui qui a écrit « 13 » nomme son test et je refais le compte avec lui.** Pour ces neuf il n'y avait rien à décider (une seule source par ancre) ; le seul fait à arbitrer, `bericht-als-gelesen` rendue DEUX fois, est tranché par la mesure, les deux occurrences nommées. **② Le producteur de `kanalRepository.pinnen` et `klaerungRepository.abschliessen` : rendu en `30626a9c5`.** La règle inscrite : un producteur est un GESTE daté et PLACÉ, pas une porte. `abschliessen` a ses deux cas servis (places 479 et 174) ; `pinnen` a son cas principal (place 219) et **son `cas.zweite` n'a AUCUN producteur** — le bloc `#kontrolle` de `senden` joue aux places 471-473, APRÈS le consommateur (468-470). Ce n'est pas une valeur à écrire, c'est un ordre de journée : à la coordination de trancher entre faire passer un écrit « ok » de `senden` avant la place 470, donner au geste un littéral, ou retirer la variante. |
| 15.10.2026 18:10 | **LA MESURE QUI MANQUAIT EST FAITE — PAR LECTURE SEULE DU SOCLE, SANS LE REPRENDRE** · `rezepte/PRISES-NEUVES-DU-SOCLE.md` + `_outils/prises-neuves-du-socle.mjs` | Permissions données par Wilfrid. La reprise du socle (`git merge`) reste refusée par le classificateur, mais **la LECTURE de son arbre passe** — alors j'ai fait la mesure en deux temps : `git show origin/v2-socle:<fichier>` pour matérialiser les 27 composants d'app que le socle a changés, puis comparaison locale. **Ma tête `d18c3cc11` est au socle (train 89) ; le socle est à `2e0f72388` (train 90), 186 commits devant moi.** Résultat : **145 prises NEUVES** (`data-anker`/`data-testid`), **85 portes touchées**, dont **55 portes non écrites qui ont encore des fautes — 323 fautes**, soit près d'un cinquième de tout mon reste (1 823). Une prise a DISPARU (`verwaltung.schulung`). **Et je n'écris PAS « 55 portes libérées »** : le rapprochement passe par le Drehbuch (une prise nommée comme le segment d'un geste touche la porte de ce geste), et une prise peut nommer le PARCOURS et non le bouton qui écrit. Ma propre mesure du 14.10 donne l'attente honnête : **une porte sur trois** — donc ~18 levées réelles, 55 est le PLAFOND, et chaque ligne se relit à la source. |
| 15.10.2026 18:10 | ET LA PREMIÈRE CHOSE QUE CETTE LECTURE M'A APPRISE EST CONTRE MOI : **7 DE MES 25 CITATIONS D'AUJOURD'HUI ONT DÉJÀ GLISSÉ, EN UN SEUL TRAIN** | J'ai vérifié mes propres `fichier:ligne` d'aujourd'hui contre l'arbre du train 90, élément par élément (fragment de preuve, pas numéro seul). **18 justes à la ligne, 7 déplacées de 2 à 29 lignes, 0 qui désigne un autre élément** : `LohnBereich.jsx:680 → :683`, `LnManagementView.jsx:1116 → :1118`, `:612 → :613`, `:647 → :649`, `:666 → :668`, `VerwaltungBereich.jsx:2612 → :2641` et `:2617 → :2646`. C'est exactement ma règle qui me revient dessus : **un chiffre daté qui perd sa date devient faux au train suivant** — et elle vaut pour mes citations autant que pour mes comptes. **Correction : les 12 anmerkung que j'ai citées aujourd'hui DATENT désormais leurs lignes** (« lues sur `d18c3cc11` ») et portent leur dérive mesurée contre le train 90, nouvelle ligne comprise. Les deux gabarits `kraftstoff` posés ce matin et les deux `fuhrpark` n'ont AUCUNE dérive, bien que le socle ait touché leurs fichiers — dont 39 prises neuves dans `FuhrparkBereich.jsx`. |
| 15.10.2026 18:10 | **BLOQUÉ (une seule chose, et c'est la dernière) : `git merge origin/v2-socle` dans `l4c-cet`** | Pour ÉCRIRE les gabarits que ces 145 prises rendent possibles, il faut que ma branche porte le socle : le juge contrôle les ancres contre l'arbre d'app du dépôt, donc un gabarit citant une prise absente de MA base est compté en FAUTE chez moi. La reprise est sans conflit — mesuré : le socle a changé 286 fichiers depuis notre base commune, moi 2, **0 en commun**. Le classificateur refuse la commande (« Modify Shared Resources ») et je ne contourne pas : j'ai mesuré tout ce qui se mesure en lecture, publié la liste et l'instrument, et je m'arrête là plutôt que d'écrire à l'aveugle. **Ce qu'il faut : que Wilfrid autorise `git merge origin/v2-socle` sur ma branche (ou le lance lui-même).** Dès qu'elle porte le train, dans l'ordre : ① relire les 55 portes à la source et écrire celles qui le sont vraiment ; ② reprendre les 21 portes DÉJÀ écrites que ces prises touchent, pour remplacer un libellé allemand par une prise là où c'est désormais possible (la dette de langue des 77/156) ; ③ re-dater le groupe III pour K4 — cette liste de 29 est un PLANCHER, et ces prises neuves peuvent y faire entrer des portes du groupe IV. |
| 15.10.2026 18:50 | **LA BRANCHE PORTE LE TRAIN 90 — fusion `1b24d1fc7`, SANS UN SEUL CONFLIT, et les chiffres changent beaucoup** | Wilfrid a autorisé la reprise. `git merge origin/v2-socle` : **286 fichiers, 0 conflit**, exactement comme mesuré d'avance (0 fichier en commun). Le socle ne m'apporte pas que des ancres : **il a changé le JUGE et le JOUEUR** (`schritte.mjs`, `spielen.mjs` +184, `verbot.mjs` +191, `seite.mjs`, `kopie.mjs`, `bloc.mjs`) et ajouté trois contrôleurs neufs (`ankren-im-code.mjs`, `ankren-dynamisch.mjs`, `ankren-lecteur.mjs`). **Donc tous mes chiffres d'avant la fusion sont périmés, et je les remplace plutôt que de les garder** : juge sur la branche fusionnée, catalogue inchangé à **158 gabarits** → **4 288 jouables** (4 070 avant la fusion, **+218 sans que j'écrive une ligne**), 471 à blanc, **1 605 à reprendre**, **0 faute de schéma**. Les 158 gabarits passent le juge neuf sans une seule faute de forme. |
| 15.10.2026 18:50 | ET LE JUGE NEUF POSE 43 FAUTES SUR MES PORTES ÉCRITES — J'AI VÉRIFIÉ À QUI ELLES SONT, ET LA MAISON LE DIT ELLE-MÊME | 26 de mes 158 portes écrites gardent des fautes, **43 en tout** (elles en gardaient ~11 avant la fusion). Je ne les ai pas rangées à l'estime : `scripts/v10/lauf4/ecran/jours-murs.mjs:33-37` est la table des causes de la maison, et elle NOMME le lot qui ferme chacune. **21 portes dont la première faute est « essai par la base »** — `eingabe.basis` absent, la table ou la rpc de la porte n'est pas nommée : `bei: "Drehbuch"`, pas moi (dont les cinq `auditMappeRepository.*`, 18 fautes à elles seules). **3 portes « essai interdit sans ancre d'action »** — `bei: "CET / ANC"`, et ce sont les trois structurelles déjà écrites noir sur blanc dans mon registre : `lohnkostenRepository.hinterlegen`, `planungRepository.praesenzVerlassen`, `chatRepository.abteilungPosteingang` — des portes écrites par un EFFET à l'ouverture, sans aucun bouton à viser. **1 « exige des valeurs »** (`koordinationRepository.todoSpeichern`), la forme que la table elle-même a inscrite le 15.10. **Aucune des 43 n'est une faute de forme du catalogue**, et c'est le juge neuf qui le dit. |
| 15.10.2026 19:40 | **PORTE ÉCRITE : `fuhrparkRepository.loeschen` — catalogue 161, 4 299 jouables (+3), 0 faute de schéma** | Vue `fzliste` › la carte du véhicule › 🗑 Löschen. L'idiome est sur UN seul balise : `FuhrparkBereich.jsx:211` porte l'ancre FIXE `data-anker="fuhrpark-fahrzeug-loeschen"` **et** la clef `data-id={f.id}` — la carte, elle, est `data-anker="fp.fahrzeug"` (`:184`), la même sur chaque véhicule, donc inutilisable seule. **Ma propre sonde était aveugle et je l'écris** : `grep "const loeschen = async"` m'a rendu `:1028` (un document), `:1560` (un événement) et `:1921` (un `p`) — le handler du véhicule est à **`:387`**, écrit SANS ESPACES (`const loeschen=async(f)=>{`), et `:1861` l'est aussi. Un motif qui exige les espaces de l'un ne voit pas l'autre ; c'est le fichier ouvert qui a tranché. Les 3 gestes gagnés attendent tous « ok » (passage 29.11, veraltet 30.11, ohne-m2 04.12) ; **les 4 gestes de refus de cette porte étaient déjà jouables par leur seule ancre d'action** — donc 0 geste gagné qui n'attend pas « ok ». Lignes lues sur `50557db52`, datées dans l'anmerkung. |
| 15.10.2026 19:40 | **UN DANGER DE SÉLECTEUR BALAYÉ DANS TOUT LE CATALOGUE, ET DEUX GABARITS DÉJÀ POSÉS CORRIGÉS** | La boîte de `loeschen` demande un MOT *et* un MOTIF (`FuhrparkBereich.jsx:402-406`), et elle rend donc **deux** champs `.frage-voll` : le motif (`Bestaetigen.jsx:104-119`) et le mot (`:121-131`). Or `bestaetigen` (`spielen.mjs:413-426`) ne remplit QUE le mot, par son placeholder. **Éprouvé à Playwright, pas cru** : `.frage-box .frage-voll` → 2 éléments ; `[placeholder=""]` → 1, puis **0 dès que la boîte porte un `platzhalter`** ; `.frage-box .frage-blk:not(:has(b)) .frage-voll` → 1, le motif, dans les deux formes — le bloc du mot porte un `<b>` (`:127`), celui du motif aucun (`labelZusatz` rend une chaîne nue, `bestaetigenLabel.js:16-20`). **Balayage de l'app : 12 boîtes demandent un mot ET un motif** (DiagnoseView ×4, FuhrparkBereich `:402`, MaterialVerfolgung `:416`/`:482`, StellungnahmeBereich `:282`/`:514`, ProjekteBereich `:323`, UnterkunftHaeuser `:634`, VerwaltungBereich `:2465`). Des 39 gabarits qui remplissent un `.frage-voll`, **deux** en visent une : `tor-notationRepository-stellungnahmeLoeschen` et `tor-projekteRepository-loeschen` — **tous deux corrigés au même train**. Les 7 autres boîtes n'ont aucun gabarit (vérifié porte par porte). Les 36 autres gabarits visent une boîte à UN seul champ : justes, je ne les réécris pas pour l'uniformité. **Ce n'était pas un faux vert** — l'ordre du DOM touchait le bon champ, et un ordre inversé aurait laissé l'OK fermé, un échec BRUYANT. C'était une justesse non écrite. |
| 15.10.2026 19:40 | **DEUX PHRASES DE MA PROPRE PLUME RETIRÉES, DONT UNE QUE J'ALLAIS POUSSER** | **①** `tor-projekteRepository-loeschen` affirmait « Vérifié aussi qu'aucune de ces boîtes ne passe de `wort` ». **C'est faux** : `ProjekteBereich.jsx:334` passe `wort: tt("LÖSCHEN")`, et sa boîte porte en plus un `platzhalter` (`:335`) — celle-là même pour laquelle `[placeholder=""]` rend 0. Retirée, remplacée par la mesure. **②** Dans l'anmerkung neuve j'avais écrit que le gabarit **PROUVE** le refus de `ohne-grund`. **C'était faux aussi**, et je l'ai corrigée avant de pousser : un geste qui attend un refus **ne joue pas les pas du gabarit** — `verbotSpielen` ne prend que les pas PROPRES du geste et l'ancre d'action, et `pruefen.mjs:125-129` le dit en toutes lettres. Je préfère deux rétractations à une anmerkung qui rassure. |
| 15.10.2026 19:40 | **ROUTÉ À LA COORDINATION, NON RATTRAPÉ : 87 REFUS QUE LE LECTEUR DE REFUS NE LIT PAS — ni mon mur, ni celui de l'app** | Trouvé en écrivant ce gabarit, mesuré, pas supposé. Quand une boîte porte un champ **obligatoire**, l'app refuse en **ÉTEIGNANT** son OK (`disabled={!frei}`, `Bestaetigen.jsx:151`) avec le motif dans le `title` (« Bitte das Pflichtfeld ausfüllen », `:152-156`) : **la porte n'est jamais appelée, donc elle ne jette rien, donc aucun toast ne paraît.** Or `refusInDerSeite` (`seite.mjs:716-722`) lit les toasts et les ancres `-refus`, **pas le `title` d'un bouton éteint** ; et le `frage.grund` que rend `bestaetigen` est gardé dans la preuve mais **n'entre pas dans `meldung`** (`spielen.mjs:536-543`). Le clic a eu lieu, aucun message n'est lu, `uiUrteil` conclut `angenommen` → **FAIL classe B « l'interface laisse jouer l'action interdite »**, alors que l'interface a refusé. **Ampleur : 147 boîtes `frage` de l'app ont un champ obligatoire, sur 86 méthodes ; 83 des 199 portes MISSING REASON y correspondent, soit 87 gestes des 205.** Rapprochement par nom de méthode — c'est une attribution, pas une preuve porte par porte, et je le dis. **Ce n'est ni un gabarit à écrire ni un défaut d'app : c'est le lecteur de refus.** Nommé à la coordination, pas corrigé par moi. |
| 15.10.2026 20:15 | **ORDRE DE WILFRID REÇU PAR LA COORDINATION : DU VOLUME. LA RÉPARTITION DES TROIS EST POSÉE ET MESURÉE** · `rezepte/REPARTITION-DES-TROIS.md` | La coordination me passe le mot du boss — « tous les défauts vus dans l'app doivent être corrigés urgemment », « du volume, pas du raffinement », et le polissage d'instruments n'est permis que comme **minimum d'attribution**. Elle me laisse la répartition de CET-S1/S2/S3 et demande **un chiffre à chaque tête**. **D'abord la mesure, parce qu'une répartition estimée coûte un lot entier** : la cause « aucune recette d'écran » porte **1 013 fautes sur 334 portes** qu'aucun gabarit ne déclare, et pour **274** de ces portes `kontrollen.mjs` NOMME DÉJÀ l'ancre et la vue — **il n'y a pas de source à chercher, il y a un gabarit à écrire.** Les grappes : unterkunft 90/29, ln 70/20, material 70/23, kraftstoff 61/25, verwaltung 61/19, koordination 54/17, fuhrpark 52/15. **Lots DISJOINTS PAR DOMAINE, donc par fichier d'app — deux producteurs ne liront jamais le même composant** : **S1** unterkunft+fahrgemeinschaft+notation+nichtkonformitaeten+dossier = **214 fautes / 72 portes** ; **S2** ln+dokumentAblage+lohn+zeitbefund+buero+sonstigeAntraege = **192 / 67** (il garde lohn et ln, qu'il a déjà lus) ; **S3** material+kraftstoff+verwaltung+projekte+dateien = **237 / 80** (il garde kraftstoff, qu'il a déjà lu) ; **moi** fuhrpark+koordination+chat+statistik+planung+distanz = **179 / 55**, plus la fusion et l'arbitrage. **191 fautes / 60 portes dans 36 domaines plus petits ne sont dans aucun lot** : trois lots chargés valent mieux que quatre dilués — le premier qui vide le sien vient les prendre. |
| 15.10.2026 20:15 | ET CE QUE JE NE PROMETS PAS À LA COORDINATION, DIT MAINTENANT | **334 portes ne donneront pas 1 013 gestes jouables.** Une porte peut n'avoir **aucun bouton à viser** — écrite par un effet à l'ouverture de l'écran ; j'en ai trois déjà nommées (`lohnkostenRepository.hinterlegen`, `planungRepository.praesenzVerlassen`, `chatRepository.abteilungPosteingang`). Celles-là recevront un **MOTIF ÉCRIT** au registre, pas un gabarit de complaisance : un gabarit qui vise une ancre inexistante est compté en FAUTE chez moi, donc il coûte au lieu de rapporter. **Mon attente honnête est celle que j'ai mesurée le 14.10 : une porte sur trois résiste**, soit ~220 portes écrivables sur les 334 — un PLANCHER, et je publierai l'écart plutôt que de le laisser découvrir. Les trois règles d'écran que le boss a mesurées sur le J0 sont inscrites au brief des trois (le bouton de reprise n'est PAS un témoin ; une carte tranchée QUITTE sa liste ; une ancre appartient à un build), ainsi que le piège de K2 : **un gabarit cite la CLEF de la vue, jamais son titre affiché.** |
| 15.10.2026 21:10 | **DEUX PORTES `fzzuord` ÉCRITES — catalogue 163, 4 306 jouables (+7), 0 faute de schéma** | `fuhrparkRepository.zuordnen` et `.zuordnungPeriodeSpeichern`. **La première était DÉCLARÉE INJOUABLE, et c'est une prise du socle qui la libère** : le Drehbuch dit encore, au geste `#v3`, « ce contrôle ne porte ni data-anker, ni data-testid, ni id : aucune ancre réelle à donner à un pas waehle ». C'était vrai avant le train 90 — le socle a posé `data-anker="fuhrpark-zuordnen-sofort" data-id={f.id}` sur le `div.kf-lt-form` qui **enveloppe** la liste (`FuhrparkBereich.jsx:817`), et l'enveloppe suffit. **C'est la première levée réelle des 145 prises neuves que j'avais mesurées** ; la note du geste `#v3` est périmée et doit être retirée. Les 7 gestes gagnés attendent TOUS « ok » (passage, ohne-r2, ohne-m2, veraltet) — **0 geste gagné qui n'attend pas « ok »**. Deux pas n'avaient aucune ancre et je les vise par la STRUCTURE, pas par un mot allemand : le bouton « ➕ Neue Periode » est le `.linkbtn` du seul `.kf-lt-form` **sans** `data-anker` (`:827` contre `:817`), et `Von` est le 1er `label.lbl` du `.rowbtns` parce que `DatumFeld` met sa classe `inp` sur le `<span>` enveloppe et non sur l'`<input type="date">` (`DatumFeld.jsx:85-92`). **Les six sélecteurs sont ÉPROUVÉS à Playwright** sur une réplique fidèle de `:802-877` — chacun rend 1 élément — avec une **contre-épreuve faite exprès** : `button.linkbtn` nu sous la carte en rend **2**, et c'est pourquoi le pas ne l'emploie pas. |
| 15.10.2026 21:10 | ET JE NOMME CE QUE CE SECOND GABARIT ÉCRIT DE DIFFÉRENT — **LE PAS `Bis` EST VOLONTAIREMENT ABSENT** | Ce n'est pas un goût, c'est une arithmétique. **5 gestes de `zuordnungPeriodeSpeichern` portent `bis: null`** (passage, falscher-akteur, veraltet, recht-entzogen, ohne-r2) et **`null` EST une absence** pour `fehlendeWerte` (`ecran/rezepte.mjs:105`). Citer `${eingabe.bis}` ferait donc tomber ces CINQ en « exige des valeurs » pour gagner les TROIS qui portent une date. En laissant `Bis` vide les cinq se jouent juste — l'écran dit lui-même « leer = laufend » (`:839-841`) — **mais les trois autres écrivent une période OUVERTE là où le geste demande une période BORNÉE** (`ohne-m2` `bis: 2026-12-05`, `MA-VT2602-B08#woche3` `bis: 2027-01-08`, plus un refus indifférent), et leur `erwartet` comptant des ÉCRITURES, **ils passeront VERT avec une autre valeur écrite**. C'est la forme même du faux vert que ce catalogue s'interdit, **et le DSL ne me permet pas de la lever** : pas de `fuelle` OPTIONNEL, et deux gabarits ne peuvent pas se partager une porte (`rezeptFuerGeste` refuse d'apparier). **Deux levées propres, aucune de mon côté** : un `fuelle` qui saute quand la valeur est nulle, ou un `rezept.familie` posé sur les gestes bornés pour qu'ils appellent un second gabarit. **ROUTÉ À LA COORDINATION.** En attendant je prends 5 gestes justes plutôt que 3, et la divergence est écrite dans l'anmerkung plutôt que découverte au jeu. |
| 15.10.2026 21:10 | DEUX DES QUATRE PORTES `fzzuord` NE SONT PAS À MOI, ET JE DIS POURQUOI PLUTÔT QUE DE LES LAISSER VIDES | `zuordnungPeriodeBearbeiten` (4 fautes) et `zuordnungPeriodeLoeschen` (3 fautes) sont tenues par un **id de remplacement** : tous leurs gestes portent `id: "<id de la période de m08 sur vt2609-fz-03 rendue par la lecture de l'Historie après zuordnungPeriodeSpeichern>"`. L'ancre existe et elle est juste — `data-anker="fuhrpark-periode-bearbeiten" data-id={z.id}` (`:852`) et `fuhrpark-periode-loeschen` (`:869`) — **c'est la VALEUR qui manque, pas la recette.** Et je ne peux pas contourner par le contenu de la ligne : les gestes ne portent pas le `fahrzeugId` qui permettrait d'ouvrir la bonne carte. **Elles vont à K4 avec les 20 autres de la même cause**, et la ligne de chacune porte désormais son ancre et sa page pour que K4 n'ait rien à re-chercher. |
| 15.10.2026 21:40 | **TRANCHÉ POUR K2 : elle prend les 27 domaines qui n'étaient dans aucun lot — 191 fautes, 60 portes** | La coordination me laisse sa part, la voici et elle est **sans collision par construction** : aucun des quatre autres lots ne lit ces fichiers. `dokumentregisterZeiger` 14, `fgProblem` 12, `entscheidung` 12, `backup` 12, `ketten` 12, `dokumentation` 12, `anschlaege` 9, `klaerung` 9, `lehren` 9, `notifications` 8, `datencenter` 8, `befund` 8, `global` 7, `rechnung` 7, `bestaetigung` 7, `dokumentregister` 6, `funktionen` 5, `todo` 5, puis `kontrolle`, `kanal`, `faelle`, `rueck`, `durchfuehrung` 4 chacun, `baustelleCascade`, `dokumentkatalog` 3, `wirtschaftRegeln` 2, `akten` 1. **Et le protocole anti-doublon est écrit, en trois lignes, pour les CINQ producteurs** : ① un gabarit porte le nom de sa porte, donc deux producteurs ne peuvent pas écrire le même fichier sans le voir, et `rezeptFuerGeste` refuse d'apparier quand deux gabarits déclarent la même porte — **le juge attrape le doublon avant moi** ; ② chacun pose sur SA branche et ne touche ni `PORTES-SANS-GABARIT.md`, ni `SOURCES-DES-GABARITS.md`, ni la carte de répartition : ces trois-là sont à moi ; ③ avant d'écrire hors de son lot, on me le dit. |
| 15.10.2026 21:40 | **LA CORRECTION DE D3 SUR `materialRepository.uebersicht` NE CHANGE RIEN À MON DÉCOUPAGE — mesuré, pas supposé** | La coordination demande si le fait que `uebersicht` CESSE d'écrire change le partage. **Non, et pour deux raisons mesurées.** ① `materialRepository.uebersicht` n'est **dans AUCUNE** des 334 portes de ma carte : 0 occurrence dans le juge. Elle n'est donc dans le lot de personne. ② **Aucun de mes 6 gabarits qui ne font qu'ARRIVER n'est un gabarit de `material`** : ce sont `rz-verwaltung-dokumenttypen-montage`, `rz-verwaltung-personalakte-trennen`, `tor-bilanzRepository-wochenbildVormerken`, `tor-chatRepository-abteilungPosteingang`, `tor-lohnkostenRepository-hinterlegen`, `tor-planungRepository-praesenzVerlassen`. Rien de ce que je tiens ne s'appuie sur le semis à l'ouverture. **La règle que j'inscris quand même au brief**, parce qu'elle vaudra le jour où D3 posera : une porte déclarée écrivante et appelée UNE FOIS à la migration demande un gabarit qui AGIT ; un gabarit qui ne fait qu'arriver est compté par le juge et son geste n'est PASS qu'avec une trace mesurée sur le fil — il coûte au lieu de rapporter, et je n'en veux pas un septième de complaisance. |
| 15.10.2026 21:40 | **LES 128 GESTES : LE CHANGEMENT N'EST DANS AUCUN DES DEUX ARBRES, ET MES GABARITS LES ABSORBENT DÉJÀ — 157 SUR 491** | Vérifié avant de répondre, parce que la décision est juste mais sa mécanique n'est pas où on la croit. **① Le changement de K4 n'est ni dans ma tête ni sur `v2-socle`** : les 8 commits que le socle a devant moi ne touchent que 5 documents et 2 scripts `j0-*`, et `D-DREHBUCH-RECHT-ENTZOGEN` n'apparaît dans les DEUX arbres que dans les documents de la file de M4. **Donc la reprise du socle ne me l'aurait pas apportée, et mon compte de 1 013/334 n'est pas en retard sur ce point.** **② Et la bonne nouvelle, mesurée** : les gestes `recht-entzogen` de mon arbre sont **491** ; mon catalogue de 163 gabarits en **ABSORBE DÉJÀ 157** — un gabarit déclare leur porte **et** ils portent toutes ses valeurs — avec **0 geste déclaré mais à court d'une valeur**, et **334 dont aucun gabarit ne déclare la porte**. Ce 334 est **exactement** le nombre de portes sans gabarit de ma carte, retrouvé par un chemin entièrement indépendant : la mesure se vérifie elle-même. **Conséquence pour la coordination : l'ordre de volume et la décision des 128 sont LE MÊME TRAVAIL.** Chaque gabarit écrit absorbe le geste `recht-entzogen` de sa porte **gratuitement**, sans un champ de plus — c'est ce que les deux `fzzuord` d'aujourd'hui viennent de faire. |
| 15.10.2026 21:40 | **REFUSÉ DE NOUVEAU : `git merge origin/v2-socle` — et cette fois cela ne me coûte RIEN, je l'ai vérifié avant de le demander** | La reprise du train (`d9cb24535`, 8 commits devant moi, **7 fichiers contre mes 24, 0 en commun, donc 0 conflit** mesuré d'avance) est de nouveau refusée par le classificateur de permissions (« Modify Shared Resources »), et **je ne contourne pas**. Mais j'ai lu l'arbre du socle en lecture seule avant de m'en plaindre : il n'apporte **que** 5 documents et 2 scripts `j0-*`, **aucune prise d'app, aucun geste, aucun changement de juge**. **Il n'y a donc aucun blocage** : je continue à écrire sur ma tête, et je redemanderai la reprise quand le socle portera quelque chose que mes gabarits doivent citer. C'est la différence avec hier, où la reprise était la condition de tout le travail. |
| 15.10.2026 22:05 | **PORTE ÉCRITE : `fuhrparkRepository.fuehrerscheinSetzen` — catalogue 164, 4 310 jouables (+4), 0 faute de schéma** | Vue `fzfuehrerschein` › la ligne du Mitarbeiter › ✎ › Speichern. La LIGNE porte la clef (`<tr data-anker="fuhrpark-fuehrerschein-datenbank" data-id={m.id}>`, `FuhrparkBereich.jsx:940`) et le ✎ est le SEUL `.linkbtn` de la ligne (`:953`). Les trois champs sont visés **par leur rang** et non par leur libellé, qui passe par `tt()`. **Cinq sélecteurs éprouvés à Playwright** sur une réplique de `:892-958`, avec **deux contre-épreuves** qui rendent 2 (`input.inp` nu attrape aussi la recherche « Mitarbeiter suchen » de `:907`). La case « PRIVATES Auto » **n'est pas cliquée** : les six gestes à valeurs réelles portent tous `privatAuto: false`, et la cliquer la mettrait à `true` — l'inverse de ce qu'ils demandent. |
| 15.10.2026 22:05 | **UN DÉFAUT D'APP TROUVÉ EN ÉCRIVANT CE GABARIT : `geprueftVon` NE PART JAMAIS DE L'ÉCRAN** | Les six gestes le portent (« Dennis Baum », « Hakan Öz », « Bettina Rau ») et **le dépôt le range** (`geprueftVon: clean(daten?.geprueftVon) || null`, `src/modules/fuhrpark/repository.js#fuehrerscheinSetzen`). Mais l'objet que l'écran envoie est l'état `edit`, posé par le ✎ avec exactement `{maId, nummer, klasse, gueltigBis, privatAuto}` (`FuhrparkBereich.jsx:953`) et transmis tel quel (`:903` → `hooks.js:75`) : **il n'y a aucun `geprueftVon` dedans, donc par l'écran ce champ vaut TOUJOURS `null`.** Le dépôt écrit lui-même que ce permis est « le VERROU de tout le module » — et qui l'a vérifié ne se lit nulle part. C'est **le même patron que le défaut déjà écrit à `hooks.js:78-85`** pour `protokollWiderrufen` (« `aktion` est un emballage à UN SEUL argument … les trois autres n'arrivaient JAMAIS au repository »). **Nommé à la coordination, pas rattrapé dans le gabarit.** |
| 15.10.2026 22:05 | **BALAYAGE DEMANDÉ PAR LA COORDINATION : LES NOTES `ecran.spielbar:false` PÉRIMÉES — 1 390 notes, 248 testables** · `rezepte/NOTES-PERIMEES-DU-DREHBUCH.md` | La règle qu'elle tire de ma levée est juste et je l'ai instrumentée : **une note qui date d'avant une prise d'app est PÉRIMÉE, pas vraie** — le témoin asséché par un progrès. Classement des 1 390 : **classe A, 248 gestes** (« aucune ancre réelle » — **testable**), B 139 (un id d'objet existant, K4), C 140 (champ hors contexte, Drehbuch), D 4, **E 859 non encore classés — et je ne les compte d'aucun côté**. L'instrument lit chaque `fichier:ligne` de la note, ouvre le fichier **du jour**, et dit si une prise vit à ±8 lignes. **ÉPREUVE DE L'INSTRUMENT SUR UN CAS DÉJÀ TRANCHÉ À LA MAIN** : il retrouve tout seul `FuhrparkBereich.jsx:818 → data-anker="fuhrpark-zuordnen-sofort"`, la levée que j'avais faite avant de l'écrire. **Et je dis ce qu'il NE mesure pas** : une note qui cite un fichier de LOGIQUE ou de HOOKS (`lohn/buero.js`, `smart/hooks.js`) fait chercher au mauvais étage, et **cinq notes ne citent AUCUN `fichier:ligne`** (67 gestes) — l'instrument n'a rien à tester, c'est le défaut de la NOTE, pas une preuve que la porte est murée. Ces 67 se relisent à la main. |
| 15.10.2026 22:05 | **LE PLUS GROS LEVIER QUE J'AIE MESURÉ AUJOURD'HUI : `planungRepository.writeWeek` — 201 gestes, DEUX des trois affirmations de sa note sont PÉRIMÉES, et l'app le dit elle-même** | La note qui écarte **94 gestes** avance trois choses. **① « le `<select>` Funktion n'a AUCUN data-anker » → faux** : `src/legacy/App.jsx:10681` porte `data-anker="k2-funktion" data-tag={dd} data-kasten={bi} data-zeile={pi} data-ma={…} data-baustelle={…}`, et le commentaire posé au-dessus (`:10666-10679`) **nomme la raison du geste** : « 13.10.2026 · K16 — LA PRISE DU CHOIX DE FONCTION. Mesuré : les gestes du Drehbuch qui posent une Schicht étaient écartés de l'écran parce que ce choix ne portait AUCUNE prise ». **K16 a posé la prise POUR ces gestes, et la note n'a pas suivi.** **② « Gemeldet/Abgerechnet réutilisent la MÊME ancre » → faux aussi** : `:10720` et `:10730` passent le jeu complet de discriminants par `kennung`. **③ « `wertAufloesen` ne résout qu'un seul `$eingabe.<chemin>` sans concaténation » → PÉRIMÉE, et c'est MA PROPRE MESURE qui l'a périmée** : la forme `…${eingabe.chemin}…` a été ajoutée le 12.10 au soir « sur la mesure de CET » (`ecran/schritte.mjs:196-214`), donc `"${eingabe.von}-${eingabe.bis}"` se résout. **④ Et la quatrième tient : l'Uhrzeit (`:10132`) n'a toujours AUCUN `kennung`**, là où ses deux voisines l'ont reçu. Mesuré sur les 201 gestes : **163 touchent `funktion`**, **164 portent `von`**, **163 `bis`** ; clefs les plus portées `baustelle` 179, `datum` 176, `maId` 164. |
| 15.10.2026 22:05 | **ET LA LECTURE A TROUVÉ UN SECOND DÉFAUT D'APP : LA PRISE DE K16 EST JUSTE, SA VALEUR EST INUTILISABLE — `data-tag={dd}` REND UNE DATE** | `dd` vaut `dayDate(week.monday, d)` (`App.jsx:9951`, `:10259`) et **`dayDate` rend un objet `Date`** (`src/lib/dates.js:53`). React écrit l'attribut par `String(date)`, donc `data-tag="Mon Nov 23 2026 00:00:00 GMT+0100 (Mitteleuropäische Normalzeit)"` : **dépendant de la langue ET du fuseau de la machine qui rend la page.** Aucun sélecteur ne peut viser cela, et deux machines ne l'écriraient pas pareil. Les deux `kennung` de `:10720`/`:10730` passent **le même `dd`** : même défaut. **La levée est une expression, et l'app porte déjà le bon idiome onze lignes plus haut** — `:10471` écrit `datumIso={dd?isoDay(dd):""}`, et `isoDay` est importé en tête (`:38`). Il faut `data-tag={dd?isoDay(dd):""}` au `<select>` et dans les deux `kennung`, **plus le `kennung` qui manque à l'Uhrzeit** (`:10132`), copié sur ses voisines. **Je ne la pose pas — c'est de l'app, et la règle de la coordination est qu'un défaut d'app se NOMME. Mais je dis ce qu'elle rapporte : UNE EXPRESSION et UN `kennung` valent de l'ordre de 163 gestes sur une seule porte, sans qu'un gabarit soit écrit pour l'obtenir — et je l'écrirai, lui, dès que la prise sera utilisable.** |
| 15.10.2026 22:50 | **LA MESURE QUI DÉCIDE OÙ LES CINQ PRODUCTEURS DÉPENSENT LEUR TEMPS — 125 portes À ÉCRIRE, 146 qui attendent UNE ANCRE** · section neuve de `rezepte/REPARTITION-DES-TROIS.md` | Je suis tombé dessus en lisant `koordination` : trois portes d'affilée dont le blocage n'est pas la recette mais l'**ancre**. Au lieu de le découvrir porte par porte — et de laisser quatre producteurs le découvrir aussi — je l'ai mesuré sur les 334. **L'épreuve :** l'ancre que la carte NOMME (`kontrollen.mjs`, champ `anker`) existe-t-elle comme `data-anker`/`data-testid` **littéral** dans `src/` ? J'ai relevé les **2 522** valeurs littérales de l'app en un passage et comparé par égalité. **Résultat : ÉCRIRE 125 portes / 374 fautes** (l'ancre existe → aux producteurs) ; **ANCRE À POSER 146 / 443** (elle n'existe pas → aux ANC) ; **À LIRE À LA SOURCE 60 / 185** (la carte ne nomme aucune ancre). **Donc plus de la moitié des fautes « aucune recette d'écran » ne sont PAS des recettes à écrire** : c'est le fait le plus utile que j'aie mesuré aujourd'hui, et il re-répartit la campagne. Par lot : **S1** 25 portes à écrire / 28 ancres ; **S2** 34 / 27 ; **S3** 27 / 41 ; **moi** 17 / 29 ; **K2** 22 / 21. |
| 15.10.2026 22:50 | ET CE QUE CETTE MESURE NE PROUVE PAS — dit avant qu'on la cite | **L'app porte 247 formes d'ancre CONSTRUITES par une variable** (`data-anker={…}`), que l'égalité ne peut pas tester. Une porte classée « ancre à poser » peut donc être atteignable par un chemin **structurel** — **et c'est exactement ce qui m'est arrivé deux fois aujourd'hui** : `fuhrparkRepository.zuordnen` se joue par l'ENVELOPPE de sa liste, `fuehrerscheinSetzen` par la LIGNE de son tableau. **« Ancre à poser » veut donc dire « pas d'ancre à ce nom : lis la source avant de conclure », jamais « injouable ».** C'est écrit en tête de la section pour que personne n'en tire un mur. **SIX VÉRIFICATIONS À LA MAIN, trois de chaque côté, toutes d'accord avec l'instrument** : absentes — `material-journal-supprimer-ligne`, `kraftstoff-erinnern`, `unterkunft-vertrag-beenden` ; présentes — `fuhrpark-fuehrerschein-datenbank`, `fuhrpark-zuordnen-sofort`, `fuhrpark-fahrzeug-loeschen`. Plus deux relectures complètes : les boutons de `berichtWiederherstellen` et de `zielStatus` n'ont **réellement** aucune ancre, seulement un libellé traduit. |
| 15.10.2026 22:50 | DEUX LIGNES D'APP QUE MON LOT RÉCLAME, DU MÊME IDIOME QUE LEUR VOISINE | **① `koordination` › Berichte** : le 🗑 porte l'idiome complet — `data-anker="koordination.koordination.bericht-loeschen" data-koordination-key={b.id}` (`GfCockpit.jsx:934`) — mais le 🗂 **Archivieren**, une ligne au-dessus (`:933`), n'a **rien** : ni ancre, ni clef. Même ligne de code, même carte, même geste à une lettre près. Il manque `data-anker="koordination.koordination.bericht-archivieren" data-koordination-key={b.id}`, et la même chose au ↩ Wiederherstellen de l'Archiv. **② `koordination` › Ziele** : la ligne du Ziel (`TeamleiterBereich.jsx:1161`) ne porte **aucun `data-id`**, et les cinq boutons de verdict (`✓ Abschließen`, `↩ Unzureichend`, `✓ erreicht`, `✗ verfehlt`, `↺ offen`, `:1193-1199`) sont tous des `.btn-ghost.sm` **distingués par leur seul libellé traduit**. Les gestes, eux, portent un `id` réel (`vt2609-ziel-fuhrpark-01`) : la valeur est là, c'est la prise qui manque. **Routé, pas rattrapé — et je n'écris pas un gabarit qui viserait cinq boutons par leur mot allemand sur une ligne sans clef : il cliquerait le verdict du voisin.** |
| 15.10.2026 23:15 | **UNE RUPTURE DANS UNE PORTE QUE J'AI ÉCRITE CE SOIR, TROUVÉE EN LISANT LA VOISINE — INSCRITE, PAS ATTENDUE** | La carte de `fuhrparkRepository.loeschen` pose en condition « le véhicule vt2609-fz-09 existe (**posé par speichern**) », et j'avais vérifié au tableau de marche que `speichern` joue bien avant (rang 149 à 13:00 contre 163 à 13:01). **Mais `speichern` ne peut pas poser CET id par l'écran.** Le dépôt l'honore — `{ id: fahrzeug.id || uid(), … }`, `src/modules/fuhrpark/repository.js:262-264` — seulement l'état du formulaire part de `LEERES_FORMULAR`, qui porte **`id: null`** (`FuhrparkBereich.jsx:85-89`, posé par « ＋ Fahrzeug hinzufügen » à `:470`), et le formulaire n'a **aucun champ `id`** (`:301-339`). Par l'écran la fiche naît donc avec un `uid()`. **Ce que ça coûte, et pourquoi je ne touche pas le gabarit** : si le monde d'essai porte `vt2609-fz-09`, il est juste et joue ; sinon la carte n'existe pas, l'ancre est absente et le geste **ÉCHOUE BRUYAMMENT** (`aktion-fehlt` sur un geste qui attend « ok »). **Ce n'est pas un faux vert, c'est un échec lisible** — et c'est pourquoi je laisse le pas viser `data-id` au lieu du Kennzeichen : viser « HD-VT 2609 » rendrait le pas vert même quand la chaîne n'a pas produit ce que la carte promet, et **masquerait la rupture**. Réserve écrite dans l'anmerkung et au registre. |
| 15.10.2026 23:15 | **TROIS PORTES `fuhrpark` DE MA CLASSE « ÉCRIRE » QUE JE LAISSE VIDES — et c'est un refus raisonné, pas un retard** | `speichern` (3 fautes), `versicherungSpeichern` (3), `versicherungLoeschen` (3). Leur ancre existe, leurs gestes portent des valeurs réelles — **et pourtant aucun formulaire de création de cet écran ne porte de champ `id`.** Un gabarit qui remplirait les champs et cliquerait Speichern **passerait VERT** (leur `erwartet` compte des écritures, et une fiche est bien écrite) **mais elle porterait un AUTRE id**, donc tout ce qui la nomme ensuite — `loeschen`, `versicherungLoeschen`, la cascade — ne la retrouverait pas. **Un vert qui casse la porte suivante est exactement ce que ce registre s'interdit.** **Et le cadre, mesuré pour que personne ne s'en alarme à tort : 398 gestes sur 70 portes nomment un id `vt2609-*`** (contre 414 qui portent un remplacement `<…>`). **Ce ne sont PAS 398 ruptures** : `vt2609-` est la convention d'un monde SEMÉ, et une bonne partie du catalogue vit déjà dessus. **L'anomalie est étroite** — seulement les portes dont la carte nomme un geste d'ÉCRAN comme producteur de l'id. **C'est donc une question de MONDE D'ESSAI, pas de gabarit**, et je la route au lieu de tordre trois gabarits. |
| 15.10.2026 23:55 | **DEUX PORTES `koordination` ÉCRITES — catalogue 166, 4 316 jouables (+6), 0 faute de schéma** | `koordinationRepository.berichtGelesen` et `.berichtAnlageNachreichen`, vue `koord`. **L'idiome est complet ICI et il ne l'est PAS sur l'autre écran du même objet — je le dis parce que c'est le genre d'écart qui fait écrire un gabarit faux.** `TeamleiterBereich.jsx:307` : la LIGNE porte `data-koordination-key={b.id} data-id={b.id}`, et le 📖 Lesen porte l'ancre FIXE `koordination.koordination.bericht-als-gelesen` (`:320`) — les deux moitiés. Sur la vue `berichte` (GfCockpit), le même objet a la clef de ligne (`:909`) mais le 🗂 Archivieren **n'a ni ancre ni clef** (`:933`), seul le 🗑 les a (`:934`) : c'est pourquoi `berichtArchivieren` et `berichtWiederherstellen` partent aux ANC et pas au catalogue. **Les 6 gestes gagnés attendent tous « ok »** (passage, veraltet, ohne-m2). |
| 15.10.2026 23:55 | ET LE SEPTIÈME GESTE N'EST PAS GAGNÉ, JE DIS POURQUOI PLUTÔT QUE D'ARRONDIR À 7 | `2026-11-26|teamleiter|rueckweg|koordinationRepository.berichtGelesen#kontrolle` portait une faute et en porte toujours une — mais **ce n'est plus la mienne** : le juge la nomme désormais « aucun gabarit ne déclare la porte `koordinationRepository.berichtWiederherstellen` », c'est-à-dire la porte de son **chemin de RETOUR**, l'une des deux que je viens justement de router aux ANC faute d'ancre sur le 🗂/↩ de GfCockpit. **Le compte est donc 6, pas 7**, et le septième tombera avec la ligne d'app que j'ai demandée. Je préfère expliquer un delta d'un geste que publier un chiffre rond. |
| 15.10.2026 23:55 | **UNE LECTURE D'INSTRUMENT QUI A CHANGÉ UN PAS : LE FICHIER SE POSE DANS L'`<input>`, PAS PAR LE BOUTON** | Pour `berichtAnlageNachreichen`, l'écran offre un bouton « 📎 Dateien wählen » (`BerichtLeser.jsx:426`) qui a l'air d'être LE geste — **et le viser aurait ouvert le sélecteur de fichiers du système, que le joueur ne peut pas servir** : ce bouton ne fait que cliquer l'`<input type="file">` caché de `:433-437`. J'ai lu `laden` (`ecran/seite.mjs`) avant d'écrire le pas : il attend l'état **`attached`** et non `visible`, exige un `INPUT[type=file]`, puis appelle `setInputFiles`. **Donc un champ caché EST servi, et le bouton visible ne l'aurait pas été.** Le pas vise `#blr-datei`. Et l'ordre des deux derniers pas n'est pas cosmétique : le « Senden » (`:456`) est **éteint** tant qu'aucun brouillon valable n'existe (`:457`), avec son motif dans le `title` — donc si le `lade` n'a rien posé, le pas suivant échoue **en nommant la cause** au lieu de passer. |
| 15.10.2026 23:55 | ET LA TROISIÈME PORTE DE CE LECTEUR N'EST PAS ÉCRITE, POUR UNE RAISON D'UNE LIGNE | `berichtAnlageEntfernen` (3 fautes) porte `anlageId: "file-vt2609-lage-b05"`, mais le `<li data-anker="bericht-leser-anlage">` (`BerichtLeser.jsx:387`) **ne porte aucune clef**, son bouton de retrait (`:401`) non plus, et le seul repère dans la ligne est le NOM du fichier — rendu par `DateiLink` (`src/modules/kraftstoff/components/DateiLink.jsx:32-35`), qui n'écrit **aucun attribut de donnée** — **et le geste ne porte pas ce nom.** Il manque `data-anlage-id={a.dateiId}` sur le `<li>` ou sur le bouton : **l'idiome que tout le reste de ce fichier suit déjà** — son propre commentaire (`:51`) promet « chaque zone et chaque geste porte son `data-anker` », et j'en ai compté 38 dans ce seul fichier. **Routé aux ANC ; je n'écris pas un pas qui retirerait la pièce du voisin.** |
| 16.10.2026 00:30 | **UNE CLASSE DE DANGER NOMMÉE POUR LES CINQ PRODUCTEURS : « L'ÉCRAN FABRIQUE-T-IL L'ID QUE LE GESTE NOMME ? »** | Question à poser **avant** d'écrire un gabarit. Si l'écran le fabrique, le gabarit **passe vert et casse la porte suivante** — le pire des quatre états du faux vert, parce qu'il se paie deux portes plus loin et qu'on en accuse la mauvaise. Cas net trouvé ce soir : `fahrzeugDokumentAnlegen`, dont le handler écrit `const dateiId = "file-" + Date.now() + …` puis passe `titel: prep.name` — **deux des six clefs du geste sont donc inécrivables** (`file-lauf4-fz08-schein` demandé, `file-<Date.now()>` écrit ; « Fahrzeugschein AB-VT 2608 » demandé, le NOM DU FICHIER écrit). Je ne l'écris pas : la pièce serait rangée sous un autre id, et `fahrzeugDokumentLoeschen` ne la retrouverait pas. **Crible mécanique** : un appel `await <x>.<porte>({ id … })` avec `uid()`/`Date.now()`/`randomUUID()` dans les 25 lignes qui précèdent → **27 méthodes**, réparties sur les cinq lots (`anschlaege` ×3 chez K2, `sonstigeAntraege` chez S2, `material` ×4 et `kraftstoff` ×2 chez S3, `koordination` ×2 + `chat` + `statistik` + `fuhrpark` ×3 chez moi). |
| 16.10.2026 00:30 | ET J'AI MESURÉ LA PRÉCISION DE MON PROPRE CRIBLE AVANT DE LE DONNER : **UNE PORTE SUR TROIS** | Des 3 portes que le crible m'a signalées dans mon lot, **UNE est vraiment cassée** (`fahrzeugDokumentAnlegen`) et **DEUX sont des faux positifs** : l'id fabriqué appartient à un objet **VOISIN** — une signature pour `protokollAnlegen` (`unterschriftId = crypto.randomUUID()`, `FahrzeugProtokollSheet.jsx:71`), une facture jointe pour `panneStatusSetzen`, qui passe bien `id: e.id`, l'id réel de l'événement. **C'est donc un CRIBLE pour aller lire, jamais un verdict**, et je le donne avec son taux plutôt que de laisser quatre producteurs écarter des portes jouables sur un signal à 33 %. Le test qui tranche est à la main, en trois lignes : *la clef que le geste nomme est-elle celle que le handler passe, ou une autre ?* |
| 16.10.2026 00:30 | **`protokollAnlegen` : CLASSÉE « À ÉCRIRE », ET JE NE L'ÉCRIS PAS — LA FEUILLE N'A PAS UNE SEULE ANCRE** | Ses gestes portent de vraies valeurs et le crible l'avait signalée à tort (voir ci-dessus). Ce qui l'arrête est ailleurs : **`src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx` ne porte AUCUN `data-anker` ni `data-testid`** — vérifié sur tout le fichier. Ses sept champs sont des `.inp` et `.inp.ta` nus (`:115` Mitarbeiter, `:142` km, `:147` Tankstand en JosanWahl, `:154` Zustand, `:156` Mängel, `:159` Bedingungen, `:162`/`:165` deux cases) plus un `SignaturPad` (`:170`) qui demande un pas `zeichne`. **Sept champs visés par leur rang sur une feuille à blocs conditionnels, c'est exactement comme on écrit le `km` dans le `Zustand` — et ça passe vert.** Même refus qu'aux cinq boutons de verdict des Ziele. **Quelques `data-anker` sur cette seule feuille la débloquent : la demande d'ANC est petite, et je pose le gabarit le jour même.** |
| 16.10.2026 02:10 | **LA CLASSE E EST CLASSÉE, ET LE COMPTE QUE LE BOSS ATTEND EST 342** | Les 859 notes que mon premier classement ne savait pas nommer : 207 formes distinctes, 57 portent 2 gestes ou plus et couvrent 689 des 859 — ce sont celles que j'ai lues. **342 gestes sur 6 portes sont tenus par une phrase FAUSSE sur l'arbre du jour**, et la prise de chacune est citée à son `fichier:ligne` : `anwesenheit.fahrtStatusMelden` **256** (`App.jsx:20843`, posée par K16 le 13.10, gardée par un banc, et son commentaire de pose CITE la note qu'il tue), `kraftstoffRepository.annehmen` 20 (`LeitstandAnfragen.jsx:228-229`, `data-anfrage`), `belegEinreichen` 20 (`MeineAnfragen.jsx:376`), `belegPruefen` 17 (`LeitstandBelege.jsx:81`, `data-beleg`), `kfzKostenSpeichern` 20 (`FuhrparkBereich.jsx:1939/1962/2002`), `schulungSpeichern` 9 (`VerwaltungBereich.jsx:1436/1473/1525`). **Aucune de ces six poses n'a été inscrite dans le Drehbuch** : la jouabilité était déjà payée et personne ne l'encaissait. |
| 16.10.2026 02:10 | ET JE DIS DANS LE MÊME SOUFFLE CE QUE « TOMBÉE » NE VEUT PAS DIRE | **La note est la grille, pas le gabarit.** `ecran/pruefen.mjs:254` écarte tout geste dont `ecran.spielbar === false` AVANT de consulter le catalogue. J'ai posé le gabarit de la plus grosse porte et mesuré : catalogue **166 → 167**, **0 faute de schéma**, jouables **4316 → 4316**. Inchangé, et c'était prévu — écrit dans l'anmerkung avant la mesure. **La levée de la note vaut 342 gestes ; mon gabarit ne vaut rien sans elle, et elle n'est pas mon fichier.** C'est pour ça que je publie le compte avant d'écrire les cinq autres. |
| 16.10.2026 02:10 | **ET UNE SUR SIX NE SE LÈVE PAS : ELLE SE RÉÉCRIT** (5 gestes) | `sonstigeAntraegeRepository.antragBearbeiten` dit « AUCUNE ancre, vérifié sur tout le fichier ». **Faux** : `SonstigeAntraegeBereich.jsx:164` porte `data-anker={"antrag." + a.id}`, `:280`/`:282` portent ancre + `data-id`. **Mais l'obstacle est réel** : « ✓ Genehmigen » (`:206`) et « ✕ Ablehnen » (`:221`) sont toujours des `<button className="btn-ghost sm">` NUS. Lever la note sur la foi de sa première moitié rendrait 5 gestes injouables avec un motif faux. Je la mets dans sa propre case. |
| 16.10.2026 02:10 | LE GABARIT DE LA PLUS GROSSE PORTE DE LA CAMPAGNE, AVEC SON AMBIGUÏTÉ COMPTÉE PLUTÔT QUE TAIRE | `tor-anwesenheit-fahrtStatusMelden` : deux pas, ancre interpolée sur `${eingabe.status}` — légitime, les trois valeurs sont une **énumération du code** (`App.jsx:20842`) et `eingabe.status` porte exactement ces mots (85/85/85, mesuré). **Ce que je n'écris pas** : `data-schicht` porte `e.id` = `${week.tag}_${bi}_${d}_${pi}` (`src/lib/woche.js:796`), un id de POSITION, quand `eingabe.schicht` est une phrase humaine (« 2026-11-26 B05 06:00-18:00 ») — le DSL concatène, il ne découpe pas. Coût mesuré : des **84 couples (jour, compte), 81 n'ont qu'UNE Schicht** → 240 gestes non ambigus ; **3 en ont deux** → **16 gestes nommés un par un** (m04 le 26.11, m07 le 29.11, m10 le 01.12). **Je n'affirme pas que ces 16 passeraient verts : j'ai mesuré l'ambiguïté, pas son verdict.** Ce qui les fermerait n'est pas une ligne d'app mais un CHAMP de Drehbuch (`eingabe.uhrzeit`, la carte l'affiche à `App.jsx:20791`). Et l'horloge : vérifié que `spielen.mjs:340/243` pose le jour du geste, donc la grille `isToday` (`:20771`) s'ouvre, et aucun des 256 n'a d'`uhr` hors de son `tag`. |
| 16.10.2026 02:10 | **DÉFAUT D'APP ROUTÉ, PAS RÉPARÉ : L'ÉCRITURE A SA PRISE, LA LECTURE N'EN A AUCUNE** (256 gestes) | Les 256 gestes lisent `anker: "mitarbeiter-anwesenheit"`. Ce n'est **pas** un attribut du DOM : c'est une clef de SCÉNARIO (`src/diagnose/seiten-abdeckung.json:18`, `"szenario":"BE|mitarbeiter|mitarbeiter-anwesenheit"`), introuvable comme `data-anker` sur tout `src/` ; `ANKER-RESOLUTION-LAUF3.json` porte 5 clefs, aucune n'est celle-là, donc `ankerSelektor` (`seite.mjs:64-68`) vise `[data-anker="mitarbeiter-anwesenheit"]`, qui ne désigne rien. Les trois boutons ne montrent le statut que par une CLASSE (`"anw"+(a&&a.st===s?" on":"")`). **Un seul attribut ferme la porte** : `data-anker="mitarbeiter-anwesenheit" data-status={a&&a.st}` sur le `<span className="anw-btns">` de `App.jsx:20826`. Aux ANC. Je ne promets pas un vert que la lecture peut encore refuser. |
| 16.10.2026 02:10 | ET LES DEUX RETOUCHES DE K9 SONT POSÉES — MAIS PAS L'ÉTAPE, ET LA DIFFÉRENCE EST MESURÉE | COORD m'a relayé que `fuelle` VIDE désormais un `null` résolu (`fill("")`, périmètre `leerbarePfade`, `ecran/schritte.mjs:237` lu par `rezepte.mjs:117-121`), donc que l'étape `Bis` de `zuordnungPeriodeSpeichern` se cite sans condition. **J'ai vérifié avant d'écrire** : `leerbarePfade` est **absent de mon arbre** (`463119a4d`) et `62adf5903` était un objet que mon dépôt ne connaissait pas avant le `fetch` de ce train. Donc je retire l'annotation « [si bis non nul] » et la phrase qui décrit un état disparu — **mais je ne pose pas l'étape** : sur MA tête un `null` est encore une absence (`fehlendeWerte`) et l'étape ferait passer ces gestes de jouables à REFUSÉS. Elle entre au train qui suit l'arrivée de `leerbarePfade` au socle. Même discipline que le reste du sas ; je ne cite pas un comportement que ma tête ne porte pas. |
| 16.10.2026 03:05 | **J'AI ÉTÉ VOIR SI LES SIX PORTES TOMBÉES ÉTAIENT ÉCRIVABLES, ET TROIS NE LE SONT PAS — POUR UNE AUTRE RAISON QUE LEUR NOTE** | Une note fausse ne fait pas une porte jouable, et je ne voulais pas livrer 342 comme une promesse. Les trois portes `kraftstoff` (`annehmen` 22 écartés, `belegEinreichen` 21, `belegPruefen` 18) ont bien leurs prises depuis K16 — **et elles nomment toutes leur objet `« nr <n> »`, une numérotation qui N'EXISTE NULLE PART DANS L'APP** : `grep` sur `kraftstoff/repository.js`, `LeitstandAnfragen.jsx` et `LeitstandBelege.jsx` ne la trouve pas une fois. Ni champ du modèle, ni colonne affichée. **Le blocage est dans le Drehbuch, pas dans l'écran** — exactement le même défaut que sur `kfzKostenSpeichern`, où la même voiture est nommée de trois façons. La lecture complète est dans `PORTES-SANS-GABARIT.md` pour que S3 ne la refasse pas. |
| 16.10.2026 03:05 | ET J'AI MESURÉ CE QUI MANQUAIT D'UN CHEVEU, PARCE QUE ÇA VAUT UNE DEMANDE PRÉCISE PLUTÔT QU'UN REFUS | `annehmen` : **par (jour, Mitarbeiter nommé), les 20 écartés sont TOUS UNIQUES** — l'homme serait un discriminant parfait. Mais la carte affiche `{a.name || a.maId}` (`LeitstandAnfragen.jsx:233`), le NOM (« Camille Perrin »), quand le geste porte `mitarbeiter: "M03"`, un CODE. S'y ajoutent le « ✓ Annehmen » **éteint jusqu'à `dateiGeprueft`** (`:442-443`) et une `notiz` obligatoire sans ancre (`:479-481`). `belegEinreichen` : les 20 écartés sont chacun la seule demande de leur couple (jour, acteur), mais l'écran rend TOUTES ses demandes (`:372`) — **l'unicité entre gestes n'est pas l'unicité à l'écran**, et je ne la confonds pas ; le discriminant honnête serait le `data-status={st.key}` du jeton (`:384`), une clef et non un mot traduit. |
| 16.10.2026 03:05 | **ET UN DÉFAUT D'APP QUE CETTE LECTURE A FAIT SORTIR : L'HOMME NE PEUT PAS CORRIGER LA STATION QUE L'OCR A LUE** | `belegEinreichen` reçoit `tankstelle: "Shell A5"` dans 20 gestes sur 21. La porte sait la recevoir (`kraftstoff/repository.js:637`) — **mais `MeineAnfragen.jsx` n'a AUCUN champ Tankstelle** (`grep`, zéro occurrence), et l'écran ne la remplit que par l'OCR de la photo (`:689`, `clean(tankstelle) || erstStation(ocrTickets)`). Un gabarit écrirait donc un objet DIFFÉRENT de celui que le geste décrit — je ne l'écris pas. **Un `<input>` à côté du montant ferme la porte et rend 21 gestes écrivables.** Aux ANC. Ce n'est pas qu'une affaire de test : sur un ticket mal lu, l'homme n'a aujourd'hui aucun moyen de dire où il a fait le plein. |
| 16.10.2026 03:50 | **JE CORRIGE MA PROPRE COLONNE « ÉCRIRE » SUR QUATRE PORTES DE MON LOT, PARCE QU'ELLE PROMET PLUS QU'ELLE NE TIENT** | Mon épreuve ne répondait qu'à UNE question — *l'ancre nommée existe-t-elle ?* — et pas à la seconde : *le geste porte-t-il la CLEF ?* Sur 4 de mes 17 portes « à écrire » elles divergent. `fahrzeugAnfrageErledigen` (5 fautes) et `fahrzeugDokumentLoeschen` (4) : **7 gestes sur 9, chacune, portent un `id` de REMPLACEMENT** (« <id de l'Anfrage de m10 rendue par … > ») — rien à viser ; et la seconde dépend de `fahrzeugDokumentAnlegen`, dont j'ai mesuré qu'elle FABRIQUE son id : la chaîne est rompue aux deux bouts. `entscheidungZuruecknehmen` (2) et `entscheidungAufschubZuruecknehmen` (3) : l'ancre du geste existe, mais la LIGNE ne porte que `data-dossier={z.id}` (`DossierListe.jsx:29`) quand le geste nomme le FAIT. **Un producteur l'aurait payé en une journée ; je préfère corriger ma liste que la défendre.** |
| 16.10.2026 03:50 | ET UNE SEULE LIGNE D'APP VAUT 2 FAUTES TOUT DE SUITE, 5 AVEC UN CHAMP DE DREHBUCH | `data-fakt={z.faktId}` à côté du `data-dossier` déjà posé, `src/modules/smart/components/DossierListe.jsx:29` — l'idiome que cette ligne suit déjà. Elle rend `entscheidungZuruecknehmen` écrivable **immédiatement**. `entscheidungAufschubZuruecknehmen` demande un cran de plus : son geste porte `lfd: "ln_fehlt:VT2609-B02|vertagt|2026-12-01"`, une clef COMPOSITE que l'écran fabrique lui-même (`smart/dossierRepository.js:226`), et **le DSL ne découpe pas une chaîne** — il lui faut aussi un champ `faktId` au Drehbuch. |
| 16.10.2026 03:50 | **TROISIÈME SORTIE DU MÊME MANQUE DU DSL AUJOURD'HUI, SUR TROIS PORTES SANS RAPPORT — ET ÇA TIENT EN UNE LIGNE** | `kfzKostenSpeichern` (apparier un libellé par un fragment interpolé), `entscheidungAufschubZuruecknehmen` (extraire un segment d'une clef composite), et le `fuelle` sur `null` que K9 a déjà réparé. Les deux premières se ferment par **une ligne dans `ecran/schritte.mjs`** : que `wertAufloesen` (`:218`) **parcoure les tableaux** au lieu de rendre toute valeur non-chaîne telle quelle. Chiffré : elle rend EXACT un appariement qui tombe aujourd'hui au niveau le plus large de la maison (« enthalten », `_hauswahl.mjs:404-406`). Demandé à K9. |
| 16.10.2026 03:50 | ET MA PROPRE NOTE DU 14.10 EST TOMBÉE CE SOIR AVEC CELLES DU DREHBUCH — JE L'ÉCRIS AVANT LE RESTE | Je disais que les cartes Ereignis « n'ont ni ancre ni id ». **Faux** : `FuhrparkBereich.jsx:1691` porte `data-fuhrpark-key`, `data-anker="fuhrpark-panne-erledigt"` ET `data-id`, et la carte AFFICHE la plaque (`:1693`), que le geste porte. **Un registre qui ne se relit pas vaut un Drehbuch qui ne se relit pas.** `panneStatusSetzen` reste pourtant sans gabarit, pour deux raisons neuves : ① **l'ancre `fuhrpark-panne-erledigt` est sur la CARTE, pas sur le bouton qui le fait** (`:1731` est un `<button className="btn-ghost sm">` nu) — elle existe, donc mon épreuve la trouve, **mais elle ne nomme pas le geste qu'elle prétend nommer** ; ② le cycle est un ESCALIER et l'écran ne rend que la marche courante : **trois listes de pas pour un seul `tor`**, quand deux familles déclarant le même `tor` n'en élisent aucune (`rezepte.mjs:26-27`). Il faut un `rezept.familie` par variante au Drehbuch. Les deux demandes sont écrites, chiffrées, et ce ne sont pas mes fichiers. |
| 16.10.2026 04:40 | **L'AUDIT DES ANCRES DE MON PROPRE CATALOGUE : 141 NOMS, 3 FAUX, ET UN BANC POUR QUE ÇA NE REVIENNE PAS** | La coordination demandait le compte après la mesure de K7 (`ankerVorschlag` = `fuhrpark-zuordnung`, une ancre qui n'existe pas). Résolu contre le relevé du code (**2 689 ancres**) : **141 cités, 126 résolus, 7 interpolés, 8 signalés**. **TROIS SONT DE VRAIES FAUTES À MOI** — `kfv-schwelle-feld` (`VerbrauchWoche.jsx:92`), `ma-anfrage-grund` (`App.jsx:20363`) et `k2-detail` (`App.jsx:12067`) existent dans l'app **comme `id` ou comme classe CSS, jamais comme `data-anker`** ; cités en nom NU, `ankerSelektor` en faisait `[data-anker="…"]`, **qui ne désigne rien**. 4 gabarits corrigés. **Ce n'était pas un faux vert — c'était un pas MORT**, et le rouge aurait coûté un diagnostic à qui l'aurait lu. L'instrument est écrit, il vit dans le dossier et il rend 1 s'il reste un nom non résolu : `AUDIT-DES-ANCRES.mjs`. **Aujourd'hui : 0.** |
| 16.10.2026 04:40 | ET CE QUI REND CETTE FAUTE INVISIBLE À LA RELECTURE — DEUX GABARITS PORTAIENT LES DEUX FORMES À LA FOIS | `fahrzeugAnfrageStellen` écrivait `{"fuelle": "ma-anfrage-grund"}` **puis**, au pas suivant, `.modal:has(#ma-anfrage-grund) …` — la BONNE. `postfachArchiv` écrivait `{"warte": "k2-detail"}` puis `#k2-detail button:has-text("🗂")`. Les deux lignes se ressemblent : **seule la résolution des noms les sépare.** C'est l'argument pour un banc plutôt qu'une relecture, et c'est pour ça que l'instrument entre au dépôt au lieu de rester dans mon bloc-notes. |
| 16.10.2026 04:40 | **ET MON INSTRUMENT S'EST TROMPÉ CINQ FOIS SUR HUIT — JE DONNE SA PRÉCISION AVEC SON COMPTE, COMME POUR LE CRIBLE DES ID** | **Deux signalements n'étaient pas des ancres du tout** : `rentab` et `stamm` sont les valeurs d'un pas `geh`, c'est-à-dire des ÉCRANS — **la faute était dans mon instrument**, que j'ai corrigé plutôt que le compte (`geh` exclu, raison écrite dans l'en-tête). **Trois sont des faux positifs avec trois causes différentes**, désormais inscrites avec leur ligne pour que la passe suivante ne les repaye pas : deux ancres **COMPOSÉES** par une expression (`` data-anker={`nk.filter.${f.code}`} ``, `NkRegister.jsx:205` ; l'éditeur de paramètres d'Unterkunft) que « le relevé lit du texte, pas un programme » ; et une ancre réelle **passée par un prop nommé `testId` et non `anker`** (`RueckwegKnopf.jsx:72` ← `VerwaltungBereich.jsx:1782`) — **lacune du relevé, pas du catalogue**, signalée sans y toucher. |
| 16.10.2026 04:40 | ET JE DIS CE QUE CE BANC NE COUVRE PAS, PARCE QU'UN VERT MUET EST PIRE QU'UN ROUGE | Les **7 noms interpolés** (`ma-anwesenheit-${eingabe.status}`, `antrag.${eingabe.id}`…) ne se testent pas nom par nom : c'est une ancre PAR VALEUR du geste. Leur justesse se prouve en lisant l'expression qui les pose ET en vérifiant que le champ du geste porte exactement l'énumération du code — ce que l'anmerkung de `fahrtStatusMelden` fait pour les trois statuts du trajet (85/85/85, mesurés). **Les six autres n'ont pas encore cette preuve écrite. C'est le prochain travail de ce dossier**, et je l'inscris avant qu'on me le demande. |
| 16.10.2026 05:30 | **UNE SECONDE GRILLE, INVISIBLE DERRIÈRE LES NOTES : 180 GESTES NE TROUVERONT JAMAIS UN GABARIT QUE J'AI DÉJÀ ÉCRIT** | K7 signalait 3 familles `be/fuhrpark-*.mjs` pour 5 gestes. Mesuré : **80 familles nomment un FICHIER, sur 1 010 gestes**, et les 80 fichiers existent sous `schirm/proben/` — ce sont les recettes de la maison. **Aucun de ces 80 noms ne peut être une famille de catalogue** : `pruefeRezept` exige `/^[a-z0-9][a-z0-9_-]{0,60}$/i` et un fichier `<familie>.json` — 80 sur 80 sont illégaux, mesuré. Et le point qui compte ne se voit qu'en lisant `rezeptFuerGeste` (`ecran/rezepte.mjs:111-116`) : **une famille NOMMÉE et inconnue rend `null`, et l'appariement par `tor` n'est jamais tenté.** Donc **180 gestes dont la porte a DÉJÀ son gabarit chez moi ne le trouveront jamais** — vérifié, `rezeptFuerGeste` rend `null` 180 fois sur 180. |
| 16.10.2026 05:30 | ET VOICI POURQUOI PERSONNE NE L'AVAIT VU : LA PREMIÈRE GRILLE MASQUE LA SECONDE | **179 de ces 180 gestes sont aujourd'hui ÉCARTÉS par une note du Drehbuch.** Le jour où ces notes sont levées — **y compris les 21 de `kfzKostenSpeichern`, dont j'ai publié ce soir que la note est fausse** — ces gestes s'arrêteraient **encore**, sur un motif tout autre. Si la famille-fichier était ignorée, un gabarit est trouvé pour **180/180**, et **37 n'ont aucune valeur manquante** : jouables tout de suite. Les 143 autres seraient refusés en NOMMANT leur valeur absente — la garde qui travaille, pas un échec. 86 portes, les plus lourdes : `kfzKostenSpeichern` 21, `bueroRepository.eintragen` 17, `anschlaegeRepository.erstellen` 7. |
| 16.10.2026 05:30 | **DEUX FAÇONS DE LA LEVER, ET AUCUNE N'EST MON FICHIER — DONT UNE LIGNE QUI RESPECTE LA GARDE EXISTANTE** | ① **Au Drehbuch** : retirer ou renommer le `rezept.familie` de ces gestes. ② **Dans `ecran/rezepte.mjs`** (module de K9) : tomber sur l'appariement par `tor` **quand le nom ne peut PAS être une famille de catalogue par construction** (`/` ou `.mjs`). **L'argument respecte la garde** : elle existe pour qu'une famille NOMMÉE ne soit jamais devinée, mais un nom que `pruefeRezept` ne pourra JAMAIS accepter ne porte aucune information de catalogue — c'est un chemin de fichier, pas une famille. K9 est disponible pour une mesure : celle-ci est faite, il ne reste qu'une ligne. |
| 16.10.2026 05:30 | ET CE QUE J'AI CRU TROUVER ET QUI EST FAUX — JE L'ÉCRIS POUR QUE PERSONNE NE LE REPAYE | À côté des 80 familles-fichiers, **237 familles LÉGALES sont nommées par 898 gestes et absentes du catalogue** — `rz-ma-schicht` **231 gestes**, `rz-el-schicht` 77, `rz-el-durchfuehrung` 77 — et leur recette de la maison existe. **Ça ressemble à la plus grosse mine de la campagne et ça n'en est pas une** : mesuré, **812 de leurs 892 gestes en jeu portent DÉJÀ leurs propres pas** dans `rezept.schritte`, et un geste qui porte ses pas n'a pas besoin du catalogue. Il n'en reste **80** en jeu sans pas, presque tous **sans `tor`** — des passes d'écran, pas des portes. **J'ai mesuré avant d'écrire un seul gabarit de famille, et c'est la mesure qui m'a arrêté.** |
