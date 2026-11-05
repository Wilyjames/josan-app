**lentille**: Œil du propriétaire (Wilfrid) : identité navy + or + ivoire construite par lui, bande des Zentralen du 03.11, « premium, raffiné, chaleureux, spectaculaire mais sobre », « se repérer », « pas trop de menus à cliquer », « ne pas trop scroller », « dark mode parfait », « Josan jamais en haut », aucun menu ni geste retiré.
**esquisse**: « Le contenu d'abord » — /tmp/claude-0/-home-user/f09fb3ab-2885-50a2-8f1d-5e20e0281668/scratchpad/agents/rapport-entwerfen-inhalt-zuerst.json (24 propositions P1–P24, diagnostic chiffré sur 8 écrans bureau/téléphone, coque, Wochenplan, Mitarbeiter, 9 risques). Jugé sur pièces avec D01, D06, M05, MA1 et vérification du code (zentraleV2.js l.106-119 `data-kompakt`, zentralen.js l.225 EIGENER_KOPF, charte 453 n°20).

## notes
**fidelite_proprietaire**: 6
**non_regression**: 8
**impact**: 9
**faisabilite**: 8
**coherence**: 8

## a_garder

### [1]
**idee**: P1 — la Kopfzeile collante de 100 px (Ressort › module › période en rangée 1, pastilles des modules + rail des Bereiche en rangée 2), qui absorbe mainbar + fil d'Ariane + bande sans retirer une ancre
**pourquoi**: « On doit facilement se repérer » et « il ne doit plus y avoir trop de menus à cliquer » : les trois niveaux restent à un clic, toujours visibles au défilement ; le fil (N2), ☆, 🔗, les 7 outils et le sélecteur KW existent au même nombre. Sur D06, le nom de l'écran est écrit trois fois en tête (mainbar, fil, tuile d'or) : la Kopfzeile le dit une fois. Faisable en coque (grille CSS, `display:contents`), App.jsx zeilenneutral.

### [2]
**idee**: P9 — Wochenplan : les blocs d'analyse repliés en Analyse-Leiste de chips chiffrés AU-DESSUS du plan, toolbar sur une rangée, tête de grille collante ; première Baustelle à ≈ 260 px au lieu de 2 265
**pourquoi**: C'est LA proposition que Wilfrid attend : « il doit pouvoir voir tout son plan d'un coup d'œil, ne pas trop scroller » ; clauses 338/343/344 (au-dessus) et 348 (horizontal, 7 colonnes) tenues à la lettre ; « alle aufklappen » restitue l'état actuel, rien ne part. Impact spectaculaire, mesurable.

### [3]
**idee**: P5 — Bereiche en rail souligné d'or (40 px), Reiter en segment dans la tête de section
**pourquoi**: Reprend le motif qu'il a lui-même choisi (« onglets soulignés d'or », modulPremium.js) ; « cohérence absolue » (453 n°3) ; sur D06 les 5 tuiles Bereiche de LN avec leurs phrases tronquées (« Was zurückkomm… ») sont exactement le « grossier et mal aligné » qu'il dénonce.

### [4]
**idee**: P6 + P7 — un chiffre, un lieu (banc `[data-chrome]`) ; les 102 bandeaux beiges deviennent un « i » dépliable, une Fußnote ou une puce-cadenas, dépliés à la première visite
**pourquoi**: Sur D06 « 4 ohne LN » est écrit cinq fois en 700 px et deux bandeaux rouges se suivent : « très peu de couleurs », « contextuelle : le détail vient au geste » (453 n°12), « messages bien rédigés » — la phrase reste entière, à sa place, imprimée en entier.

### [5]
**idee**: P13 + P14 — téléphone : barre du haut sur une ligne (Ressort 10 px or au-dessus du module, jamais un mot coupé), période en puce, outils rares dans le tiroir ; barre du bas à quatre cases égales avec le J amarré
**pourquoi**: Sur M05 on lit « Wochen… », « Wochenbil anz », « Baustellen-Postfach » sur deux lignes, et le J flottant recouvre la case « Mehr » : « barre mobile en bas moche et surchargée », « responsive parfaite ». Aucun geste retiré (5 outils dans le tiroir où ☾/🔒 sont déjà), « Josan nie oben » respecté.

### [6]
**idee**: P18 — Seitenflügel : à ≥ 1280 une grille 12 colonnes (8 + 4), le secondaire (Hinweise, réglages repliés, Team online, « Josan denkt mit » en bas) dans une colonne collante
**pourquoi**: Sur D01/D06 des cartes de 1 160 px portent trois lignes : c'est là que l'écran bureau devient « haut de gamme dans chaque écran » (DESIGN-PREMIUM §7, grille de douze). Pure réaffectation CSS par `grid-area`, ordre DOM et ancres intacts, Wochenplan exclu (1 080 px nécessaires).

### [7]
**idee**: P8 + P16 + P17 — liste avant réglages (`order`), cartes « une info par carte » en Zeilenliste de 56 px avec fiche en tiroir, têtes de section 40 px collantes
**pourquoi**: « Efficace : tâches fréquentes en trois gestes », « professionnelle », « jamais un zéro inventé » (« — » avec `title` nicht gemessen, Fußnote unique). Au téléphone le mode carte reste (« en vertical c'était mieux »).

### [8]
**idee**: P12 + P23 — Lage : push-banner en ligne de 32 px après la première visite, KPI à ~300 px ; Mitarbeiter : bande des 7 jours collante, prochaine Schicht en bleu nuit + or au lieu du bordeaux
**pourquoi**: « L'accueil doit être chaleureux » (le salut 30 px reste) ; sur MA1 la carte « MORGEN · NÄCHSTE SCHICHT » est un aplat bordeaux #7F1D1D — la couleur que la clause 374 réserve à l'incomplet : « très peu de couleurs : la gravité par un point ou un filet, jamais un aplat » (453 n°5). Le bordeaux retrouve son seul sens.

### [9]
**idee**: P11 (la moitié « geste ») + P19 + P20 + P21 + P22 + P24 — Kennzahlen cliquables = filtres ; un seul sélecteur de période ; banc « Inhalt über der Falz » (69 écrans × 2 largeurs × 2 thèmes, porte du train) ; densité Kompakt/Normal/Luftig ; Sprungleiste des sections ; sombre tout en jetons existants
**pourquoi**: Un chiffre qui filtre vaut mieux qu'une affiche (« smart », « efficace ») ; « consistante : même geste, même place » ; « un principe qui ne se mesure pas est une intention » (453) — la maison mesure contraste et 44 px, jamais la hauteur de chrome ; « personnalisable… densité par appareil » (n°11) ; généralise son choix du 04.11 pour Mein Konto ; « tout doit vraiment être en dark mode » sans hex neuf.

## a_rejeter

### [1]
**idee**: P2 telle quelle — `data-kompakt` sur les 69 écrans : la grande bande bleu nuit du Ressort remplacée partout par une puce de 32 px et des pastilles blanches sur ivoire
**pourquoi**: C'est la bande qu'il a fait construire le 03.11 et le seul moment navy + or de 62 écrans (D01 : Assistenz, Koordination ; D06 : Disposition). Sur D06, la forme compacte actuelle (LN, Material : pastilles blanches à icône grise) est précisément la moins raffinée des deux ; l'imposer partout fera lire « on me l'a enlevée » et « morose ». À greffer AUTREMENT : rangée 2 de la Kopfzeile sur surface --navy (comme la carte navy de M05 qui tient ses pastilles), 56 px, icône au trait or sur l'active — la bande reste bande, seulement plus basse. La Ressort-Karte au survol seul ne sauve pas la tablette (pas de survol).

### [2]
**idee**: P4 — la scène de module (ModulKopf : anneau 104 px sur bleu nuit, 2 boutons) réduite à une Kennzahlenleiste blanche de 64 px
**pourquoi**: Cumulé avec P2, plus AUCUNE surface bleu nuit ne reste sur l'écran de travail : l'ivoire seul contredit « tout doit être très beau… vraiment haut de gamme dans chaque module, chaque écran » et renvoie au « trop morose » du 01.11. Garder la compression (64–72 px, anneau 44 px, phrase, gestes) mais SUR --navy avec l'anneau --nacht-gold : la signature de D06 (0 % TAGE KOMPLETT, 8 POSITIONEN) survit en plus mince. Le troisième geste caché dans « ⋯ » est acceptable, pas le second.

### [3]
**idee**: P10 — remplacer les 65 boîtes `max-height:min(vh,px)` par une page qui défile + plafond « 50 von 212 · Mehr laden »
**pourquoi**: La règle 457 est codifiée dans sa charte (453 n°20) : « borne en vh avec plafond en px, en-tête sticky, overflow intérieur ; la hauteur du document ne grandit pas quand on ajoute des lignes ». « Mehr laden » fait grandir le document : c'est une réinterprétation, pas une application, et l'agent 442 aura raison de la contester. L'intention (zéro ascenseur imbriqué au téléphone) est juste : la tenir par une liste principale qui remplit la fenêtre (`height:calc(100dvh - var(--kopf-stack))`), seule surface qui défile, en-tête collant — 457 à la lettre et un seul scroll.

### [4]
**idee**: P15 — accordéon des modules dans la barre latérale
**pourquoi**: Depuis le 03.11 c'est SA décision : « la barre latérale ne montre plus que les 12 Zentralen » ; l'esquisse cite elle-même « rien que les Zentralen ont le droit d'y être » puis le contourne. Avec la rangée 2 de la Kopfzeile les modules sont déjà à un clic : l'accordéon est redondant et réintroduit un menu de 352 px (Fuhrpark). Au mieux un réglage désactivé par défaut, pas la coque.

### [5]
**idee**: P11 (la moitié « forme ») — `.kpis` réduites à une ligne de 56 px, nombre 19 px
**pourquoi**: « Zahlen sind Helden » (DESIGN-KONZEPT-HAUT §1.4) et sur D06 les tuiles 4 · 16 · 2 · 0/16 sont lisibles et belles ; une ligne de 19 px tabulaires les fait redevenir une table. Garder une seule rangée de 72 px au lieu de deux, et le clic-filtre ; refuser la mise en ligne.

### [6]
**idee**: P12 (détail) — fusionner la phrase du jour sur la ligne du salut à ≥ 1280 (« Guten Morgen, Wilfrid — Heute arbeiten 4 Leute… »)
**pourquoi**: « L'accueil doit être chaleureux » : sur D01 le salut 30 px suivi de sa phrase sur deux lignes est l'un des rares moments chaleureux de l'app ; gagner 23 px en l'écrasant est le mauvais échange. Garder le reste de P12 (push-banner en ligne, colonnes plafonnées).

## angles_morts
- Rien sur « addictive (au bon sens), toucher le subconscient, qu'on ait envie d'y rester » (03.11) : l'esquisse ne fait que soustraire du chrome ; aucune micro-interaction, aucune transition entre Zentralen, aucun moment de délice (confirmation, fin de journée, plan complet), aucune voix de la maison — le risque est une app plus dense mais plus froide.
- Après P2 + P4 l'écran de travail ne porte plus aucune surface bleu nuit : l'identité navy + or n'est « conservée » que dans la barre latérale et au survol ; aucune maquette avant/après n'est jointe pour le prouver à l'œil, alors que l'esquisse elle-même nomme ce risque en premier.
- Tablette 768 px absente (largeur de référence n°2 de la charte) : la Ressort-Karte au survol, le rail d'onglets « à droite de la rangée 2 au bureau ≥ 1280 » et le Seitenflügel n'ont pas de forme entre 621 et 1279.
- La pastille/pilule elle-même n'est pas redessinée (icône au trait grise 16 px sur blanc, D06) : généraliser un composant médiocre à 69 écrans généralise le « grossier » ; il manque une spécification typographique et d'icône de la pastille active/inactive, clair et sombre.
- Les 15 profils : une Kopfzeile n'est montrée que pour Disposition (7 modules) ; Lohn (4), Protokoll (2), Fuhrpark (11, trois rangées aujourd'hui) et les profils à un seul Ressort (Unterkunft, Kraftstoff) ne sont ni dessinés ni mesurés ; pour un profil à un Ressort la rangée 1 « puce › titre » redouble la barre latérale.
- Clavier : les raccourcis G+lettre (N5) et Ctrl+K restent, mais rien sur la navigation au clavier dans le rail de pastilles, le rail d'onglets, les chips de l'Analyse-Leiste et les chips-filtres (flèches, Home/End, `role=tablist`) ; le focus visible or n'est cité que pour la pastille.
- États vides, chargement (squelette) et erreur de la Kennzahlenleiste, de l'Analyse-Leiste et du Seitenflügel ne sont pas décrits : un chip « Assistent 0 · 0 Konflikte » ou un flügel vide contredit 453 n°12 (« un panneau vide ne s'affiche pas »).
- Le Mitarbeiter n'est traité qu'à moitié (Heute, Plan) ; Stunden/Chat/Material/Anträge/Profil reçoivent une phrase générique alors que MA1 montre un ModulKopf navy « NETTO-ARBEITSSTUNDEN » et un segment Tag/Woche/Monat qui mériteraient la même règle que le bureau.
- Impression et export (Drucken, PDF, Excel du Wochenplan) : « tout déplié » est affirmé mais les têtes collantes, les rails et le flügel en @media print ne sont pas spécifiés ; or le propriétaire imprime le plan.
**verdict**: L'esquisse est la plus rigoureuse des angles sur le point qui fait le plus souffrir Wilfrid au quotidien — « ne pas trop scroller », « se repérer », « pas trop de menus » — et ses chiffres (première ligne à 798 px médians au bureau, 2 265 px sur le Wochenplan, 7 écrans sur 8 sous la pliure au téléphone) sont vérifiables sur les planches et dans le code. P1, P5–P9, P13–P14, P16–P24 sont à greffer presque tels quels : elles tiennent les invariants (aucune ancre, aucun geste, aucun droit retiré, App.jsx zeilenneutral) et s'appuient sur des motifs que le propriétaire a lui-même choisis. Mais son cœur (P2 + P4) retire de chaque écran de travail la bande bleu nuit du 03.11 et la scène de module, c'est-à-dire tout ce qui fait « navy + or » hors de la barre latérale : il verra une app plus dense mais plus pâle, et dira « morose » ou « on me l'a enlevée ». La greffe juste est de garder la compression (rangée 2 de 56 px, Kennzahlenleiste de 64–72 px) mais sur surface navy avec l'or de nuit, de refuser P15 (il a tranché « rien que les Zentralen » dans la barre) et de tenir la règle 457 à la lettre (liste qui remplit la fenêtre, pas « Mehr laden »). Avec ces corrections et un travail complémentaire sur la chaleur, les micro-interactions et la pastille elle-même, c'est la colonne vertébrale du concept final ; sans elles, c'est une excellente note de densité qui manque le « spectaculaire » demandé.