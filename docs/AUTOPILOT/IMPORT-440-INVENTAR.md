# Inventaire 440 : ce que le lecteur de la Dispo ne comprenait pas, sur tout le classeur

Ordre de le propriétaire, le 07.10.2026 (Wortlaut 440) : « n oublie pas aussi d adapter l import du einsatzplannung par rapport au fichier excel que j ai mis ici.. », le fichier étant `C:\Users\wilfr\Downloads\Einsatzplanung Dispo 2026 (3).xlsx`, dans son état du 07.10 à 23 h 28 (le classeur n'a pas été modifié ; une copie a été lue).

Lecture à blanc des 54 onglets de semaine (du 29.12.2025 au 10.01.2027), par le lecteur `src/lib/dispoImport.js` tel qu'il était au socle (fc3fa6eec, inchangé depuis 15 h 53 le 07.10, donc celui du remplacement de 23 h 28), puis par le lecteur adapté. Outils : `scripts/dispo-trockenlauf.mjs`, `scripts/dispo-unklar.mjs`, et les deux outils de cette clause, `scripts/dispo/import-440-inventar.mjs` (la liste complète, cellule par cellule, avec `--liste`) et `scripts/dispo/import-440-vergleich.mjs` (l'écran contre le remplacement). Banc : `src/lib/__tests__/wortlaut-440-das-ganze-jahr-der-dispo.test.js`.

## 1. Les chiffres de l'année

| | avant (fc3fa6eec) | après |
|---|---|---|
| cellules lues | 83 905 | 87 022 |
| cellules « à classifier » dans un Kasten | 6 639 | 667 |
| cellules « kein Kasten » (avant tout titre de leur jour) | 5 124 | 5 119 |
| cellules hors de tout groupe de colonnes, jamais lues ni montrées | 3 089 | 2 756, désormais montrées à l'aperçu sans destination |
| absences lues | 135 (dont 5 fausses) | 130 |
| KW 41 et 42 : cellules inconnues | 51 (17 en KW 41, 33 plus 1 hors Kasten en KW 42) | 1 (« RINGO », 05.10!G30) ; 0 après le Wortlaut 463 (« RINGO » est Ringo Fischer) |

Onglets hors format, que le lecteur ne prend pas et ne doit pas prendre (ce ne sont pas des semaines) : « UV Listen 2026 », « UV-RAUM ( KOBLENZ ) », « UV-RAUM( KAR ) », « UV-RAUM( STG ) », « UV-RAUM( MITTE ) », « UV-RAUM( WÜR ) », « FSG Schichten », « Mitarbeiter-Liste », « Tabelle1 », « Tabelle10 » à « Tabelle13 ».

## 2. KW 41 et KW 42, cellule par cellule

Toutes les cellules que le lecteur du socle laissait inconnues sur les deux onglets, mot pour mot, et ce qu'elles deviennent.

| onglet | cellule | ligne | texte | Kasten | devient (nature / champ / règle) |
|---|---|---|---|---|---|
| 05.10.26-11.10.26 | Q29 | 29 | « Strecke 3610 Niederbrechen - Bad Camberg » | Niederbrechen/Bad Camberg | hinweis / z.hinweise[] / ortsangabe |
| 05.10.26-11.10.26 | G30 | 30 | « RINGO » | Bf Einsiedlerhof | Wortlaut 463 ③ : personne du mardi, gemeldet et abgerechnet « Ringo Fischer », sans fonction, remarque « RINGO: Ringo Fischer » |
| 05.10.26-11.10.26 | K37 | 37 | « ABNAHME : » | Bf Einsiedlerhof | hinweis / z.hinweise[] / organisation-wort |
| 05.10.26-11.10.26 | M37 | 37 | « BÜ-Niederbrechen) in km 59,409 » | Niederbrechen | hinweis / z.hinweise[] / ortsangabe |
| 05.10.26-11.10.26 | G38 | 38 | « GÜLTIKEIT:  VON 12.07.2026  um 23h00  bis 26.09.2026 um 05h00 » | Bf Einsiedlerhof | hinweis / z.hinweise[] / organisation-wort |
| 05.10.26-11.10.26 | M38 | 38 | « (BÜ Niederselters) in km 55,076 » | Niederbrechen | hinweis / z.hinweise[] / ortsangabe |
| 05.10.26-11.10.26 | AF44 | 44 | « TD » | FSG (Erzhausen) | hinweis matériel / z.hinweise[] / material-zusatz |
| 05.10.26-11.10.26 | A49, G49 | 49 | « G.016183825 » | Lohr Am Main | hinweis / z.hinweise[] / kennung-sonstige |
| 05.10.26-11.10.26 | A64, G64, M64, S64 | 64 | « G.016183825 » | Lohr Am Main | hinweis / z.hinweise[] / kennung-sonstige |
| 05.10.26-11.10.26 | E64, K64, Q64, W64 | 64 | « km 310,600 - 319,200 » | Lohr Am Main | hinweis / z.hinweise[] / ortsangabe |
| 12.10.26-18.10.26 | AE7 | 7 | « NOCH ZU KLÄREN » | aucun (deux lignes au-dessus du titre AE9) | hinweis du samedi de Lohr Am Main / organisation-wort |
| 12.10.26-18.10.26 | M22, S22, Y22, AE22 | 22 | « G.016183825 » | Lohr Am Main | hinweis / z.hinweise[] / kennung-sonstige |
| 12.10.26-18.10.26 | Q22, W22, AC22, AI22 | 22 | « km 310,600 - 319,200 » | Lohr Am Main | hinweis / z.hinweise[] / ortsangabe |
| 12.10.26-18.10.26 | W26, X26 | 26 | « Artem, Zuentin » (sous S26 « Absperrposten ») | Pforzheim Bf | Wortlaut 463 ① : personne du jeudi, fonction 100 SI (SIPO), remarque « Absperrposten: Artem, Zuentin » |
| 12.10.26-18.10.26 | W27, X27 | 27 | « Annie Begue », « Frau von Juri » (sous S27 « Absperrposten ») | Pforzheim Bf | personne du jeudi, gemeldet Annie Begue, abgerechnet Frau von Juri, fonction 100 SI (SIPO, Wortlaut 463 ①) |
| 12.10.26-18.10.26 | S31 | 31 | « G.011605238 » | Pforzheim Bf | hinweis / z.hinweise[] / kennung-sonstige |
| 12.10.26-18.10.26 | W31 | 31 | « Marco Wahl  +49 6324 93678 - 22 » | Pforzheim Bf | contact / z.kontakte[] / kontakt-ohne-etikett |
| 12.10.26-18.10.26 | Q32 | 32 | « Brücke Kirch Göns Str. 3900 km 146.585 » | Kirch Göns | hinweis / z.hinweise[] / ortsangabe |
| 12.10.26-18.10.26 | M33 | 33 | « Schaltantragsteller/Bahnerder Bst. Kirch Göns » | Kirch Göns | hinweis / z.hinweise[] / organisation-wort |
| 12.10.26-18.10.26 | W43, AC43 | 43 | « Gleislagemessung » | Kaiserslautern | hinweis / z.hinweise[] / organisation-wort |
| 12.10.26-18.10.26 | G57, M57, S57 | 57 | « Neustadt/ Hessen Erneuerung Dach Mittelbahnsteig » | Neustadt ( Hessen ) | hinweis / z.hinweise[] / organisation-wort |
| 12.10.26-18.10.26 | A72, G72, M72, S72 | 72 | « Altschotter 2600587 » | Göppingen-Süßen | hinweis / z.hinweise[] / kennung-sonstige |
| 12.10.26-18.10.26 | C72, I72, O72, U72 | 72 | « 73079 Süßen » | Göppingen-Süßen | hinweis / z.hinweise[] / ortsangabe |
| 12.10.26-18.10.26 | A73, G73, M73, S73 | 73 | « 2600587 OBP 2027 SW Bündel 8 Süssen 5Objekte + Göppingen 1Gl » | Göppingen-Süßen | hinweis / z.hinweise[] / organisation-wort |

Deux pertes de plus, qui n'étaient pas des cellules inconnues :

1. 05.10!E30, l'heure de « Bf Offenbach (Main) Hbf », est une cellule de type heure. Le script de 23 h 28 la lit comme 0,875 et la Schicht reçoit « 21:00 ». L'ÉCRAN lit le classeur avec `cellDates: true` (`leseWorkbook`, `src/lib/excel.js`) : la même cellule y arrive en objet `Date`, que le lecteur rendait en chaîne vide. Importé depuis l'écran, Offenbach arrivait SANS heure. Corrigé (règle ⑪ du banc).
2. 12.10!S26 et S27 « Absperrposten » se lisaient comme deux consignes de sécurité (le mot contient « absperr »), et les deux personnes de la ligne partaient « à classifier ».

## 3. Les familles de l'année, et la règle posée pour chacune

Chaque nombre est un compte de cellules sur les 54 onglets ; les exemples sont mot pour mot, avec onglet et cellule.

| famille | cellules | exemples mesurés | règle (dans la grammaire déjà posée) |
|---|---|---|---|
| numéro de facture « RE… » | 2 185 inconnues, plus 450 prises à tort pour un Treffpunkt et 25 pour un Ansprechpartner | 29.12!F33 « RE2194 » ; 05.01!F58 « RE2268 05 -22.01.26 » ; 26.01!F130 « RE2238 26.01 STORNO » | `kennungLesen` : la Rechnungs-Nr. du Kasten (`rechnr`) ; un second numéro d'un autre jour et la période restent en remarque de leur jour |
| lieu, kilomètre, ligne, code postal, coordonnées | 541 | 29.12!AO50 « BÜ Osthofen » ; 05.01!M66 « km 3,500 - km 3,834 » ; 12.10!C72 « 73079 Süßen » | `dispoRestErkennen` : consigne proposée, catégorie organisation, règle ortsangabe |
| croix X d'une ligne de rôle ou sans fonction | 494 LO, 254 LN, 178 RE | 05.01!AA68 « X » sous « SA UVV », « Räumer », « Scheibensteller » | `rolleEintragen` lit les croix comme toute ligne de personnel |
| description des travaux | 410 | 05.01!AE76 « Winterdienst » ; 12.10!W43 « Gleislagemessung » | `dispoRestErkennen` : organisation-wort |
| ligne d'ordre « AAMMJJ F… » | 621 (327 avec Share-ID et SAP, 294 sans) | 23.02!S127 « 260226 F6563064 KAR-3064 133431223 » ; 16.03!W221 « 260319 F656D008 Büp Kandel NW » | `kennungLesen` : Share-ID et SAP dans leurs champs, la ligne entière en remarque |
| Share-ID seule ou suivie d'un texte | 177, plus 12 prises pour un Treffpunkt | 19.01!A100 « FFM-12714 >> Aschaffenburg Hbf / alle W+Gl > > 1x Sakra » ; 26.01!E104 « Shareplan FFM-13222 » ; 08.06!AV181 « KAR 3710 » | `kennungLesen` |
| SAP dans une autre écriture, ou seul | 248 | 02.03!P64 « 133361747  / 501344245 » ; 30.03!M91 « 133306853 » ; 01.06!F271 « 133 714949 » ; 08.06!AP183 « SAP: 132994987, 133313587 » | `kennungLesen` |
| contact sans étiquette | 116, plus 28 numéros seuls (commençant par 0 ou +) et 7 noms à leur gauche | 29.12!AI49 « Nirojhan Mahendran 0152-33327393 » ; 16.02!AP107 « 01512-3492358 » ; 16.03!W188 « Marwah Alqadhi » | `dispoRestErkennen` : contact de la Schicht |
| noms sous une fonction suivie d'un numéro ou d'un « + » | 136 gemeldet, 117 abgerechnet, 84 plus 45 fonctions | 18.05!A164 « SIPO 1 » ; 12.01!G70 « SAS +6 STD Einweisung » ; « SIPO 1 (07:00-17:00) » | `inhaltsZeile` : le premier mot est la fonction, le reste remarque ; jamais pour une longueur (« ATWS   200 M  TD » reste du matériel) |
| étiquette avec deux points, faute de frappe | 106 plus 210 inconnues, 217 valeurs en ligne, 75 contacts | 29.12!A33 « Treffpunkt: 07:00 » ; 29.12!M42 « Ansprechpartner: » ; « Trefpunkt », « Ansprecchpartner », « Ansprehpartner », « Ansprechpart », « Ansprechtpartner » | `etikettLesen` |
| identifiant sans nom connu | 105 | 05.10!A49 « G.016183825 » ; 23.03!F47 « IH-Nr.133071435 » ; « U-SW002654 » | `dispoRestErkennen` : kennung-sonstige (avant le téléphone : neuf chiffres après « G. » ne sont pas un numéro d'appel) |
| numéro de projet double | 51 | 29.06!G226 « Projekt Nr: G.016181911 & G.016181912 » | `kennungLesen` : `pnr` |
| Betra | 35 | 26.01!AC136 « Betra Antrag-Nr.: 454655 » ; 02.02!N116 « Betra Antragsnummer 466832 » | `dispoRestErkennen` : `z.betra` quand il est libre (Wortlaut 247) |
| rôle sous un mot qui propose une catégorie | 18 plus 4 | 02.02!S159 « Helfer ATWS » ; 02.02!A164 « Atws Helfer » ; 12.10!S26 « Absperrposten » | personne sans fonction, mot en remarque ; deux mots de fonction (« Atws Helfer », « HFE Helfer ») ne posent aucune fonction |
| personne sans fonction, avec ses croix | 27 | 26.01!K181 « Saron Afewerki » ; 02.02!E145 « Mustafa Al Baroodi » | `inhaltsZeile` : person-ohne-funktion |
| STORNO | 10 | 26.01!AO99 « Findet Nicht statt! Storno! » ; 20.04!AD144 « STORNO » | avertissement de SA cellule, rien d'autre (aucun statut posé) |
| adresse électronique | 4 | 26.01!A37 « liogkas@gral-rail.de » | consigne organisation |
| faux matériel | 33 plus 1 | 09.02!T101 « 516B0191 / 133170896 / 501325751 » lu « 516 B0191 » ; 30.03!E26 « 4h20 - » | `dispoMengeTeilen` : une lettre collée à un chiffre n'ouvre jamais un article |
| fausse absence | 5 | 19.01!A109 « Treffpunkt ist am Montag 19.1.2026 22:00 Uhr am Haltepunkt in Zwingen » ; 13.04!A90 « Nachlauf-La + Schutz-La Bau-La: Mi, 08.04.2026, 04:30 Uhr … » ; 09.03!A50 « 09.03.2026 um 09:00 Uhr Bf Willsbach, … » | une absence ne se lit qu'au-dessus du premier titre du lundi ou sous son bandeau ; avant, la ligne entière (les sept jours) était sautée |
| note au-dessus du premier titre d'un jour | 5 | 12.10!AE7 « NOCH ZU KLÄREN » ; 25.05!K30 « mohamel frei » | lue dans le Kasten dont le titre suit, à trois lignes au plus |
| colonnes décalées | 1 onglet | 31.08.26-06.09.26 : Y1 et AE1 portent la même date, AA1 et AG1 disent « FR », AK1 « SA », AQ1 « SO » | `dispoTagGruppen` lit les groupes et LEUR jour sur la ligne 1 : le samedi n'y reçoit plus le second vendredi, le dimanche (AQ à AV, jamais lu) entre ; 101 inconnues tombent à 25, 26 Kästen deviennent 33 |
| heure et date en objet `Date` (lecture de l'écran) | 4 cellules hors ligne 1 | 05.10!E30 « 21:00 » ; 19.01!Q82 « 23:00 » ; 25.05!C28 « 28-May » | `zellText` rend « HH:MM » ou « JJ.MM.AAAA » au lieu d'une chaîne vide |

Noms avec espaces doubles ou finales (« Timon Neuber      », « Nya  Wilfried », « Ngankam Hendji  Valery ») : ils se lisaient déjà sans perte, `clean` réduit les espaces dans le champ et le texte d'origine reste dans la cellule de l'aperçu. Aucun changement.

## 4. Ce qui reste, et pourquoi

1. **667 cellules « à classifier »** dans un Kasten, sur toute l'année. Elles ne sont pas perdues : elles entrent en consigne « vorgeschlagen » avec leur texte entier, et l'aperçu exige une décision pour chacune. Aucune règle honnête ne les lit : noms de lieu sans mot-clé (« Neidenfels ( Eberleburg ) », 23 ; « Radololfzell Konstanz », 18), sigles inconnus (« VEG 1208 », 18 ; « LW-Z », 9 ; « V / NKS / LW », 6 ; « A/L », 6), entreprises (« LEONHARD-WEISS », 20 ; « Intermetric », 8 ; « VISCO », 9), phrases (« PS: die Mitarbeiter arbeiten von 7H bis 20h nur die stunden abrechnen », 7), une fonction écrite une colonne trop à droite (18.05!B168 « SIPO 2 », 11). La liste complète : `node scripts/dispo/import-440-inventar.mjs --liste`.
2. **5 119 cellules « kein Kasten »**, presque toutes dans le tableau d'en-tête des onglets de janvier à fin juin (lignes 2 à 36, 194 cellules par onglet : « BÜ-Osthofen F 627694-25 » puis une liste de prénoms, 29.12!E3 à AP21). Ce tableau n'est pas un plan de Schichten (il n'a ni titre LN/LO/RE, ni jour, ni fonction) ; il est montré à l'aperçu sans destination, comme avant.
3. **2 756 cellules hors des groupes de colonnes**, montrées désormais à l'aperçu sans destination (elles n'étaient même pas lues). Ce sont la suite à droite du même tableau d'en-tête (colonnes AQ à BE, lignes 2 à 21), et des Kästen entiers posés à droite du dimanche SANS en-tête de jour : 16.02!AQ96 « NLA Aschaffenburg », 27.04!AQ147 « WÜR, 5321-2 », 01.06!AQ84 « Stützwand Neidenfels: », 08.06!AQ175, 15.06!AQ104, 22.06!AQ212 et 29.06!AQ199 « Tunnelsanierung », et 31.08!AW94 un Kasten « Ludwigsburg » daté du 07.09 (la semaine suivante). Un jour ne se devine pas : rien ne les écrit sans décision humaine.
4. **« RINGO »** (réglé depuis par le Wortlaut 463 ③ : c'est Ringo Fischer) (05.10!G30), seul dans la colonne fonction du mardi de « Bf Einsiedlerhof », sans nom ni croix. Peut-être Ringo Fischer (SA, 29.12!Q40) ; la cellule ne le dit pas. Reste à classifier.

## 5. Questions pour le propriétaire, et ses réponses (Wortlaut 463, 08.10.2026 à 1 h 12 : « 1 oui  2 ) regarde sur lenachweis pdf 3) oui »)

1. « Absperrposten » : le propriétaire a dit « ASP c'est SIPO » (16.09). ASP est l'abréviation usuelle d'Absperrposten ; faut-il lire « Absperrposten » comme 100 SIPO ? Aujourd'hui la personne entre sans fonction et la Schicht se montre incomplète.
2. « Helfer ATWS », « ATWS Helfer », « HFE Helfer » : quelle fonction paie ? Aujourd'hui aucune n'est posée (avant, « Atws Helfer » donnait 400 ATWS BED et « HFE Helfer » 425 WS HFE, sur le premier mot).
3. « RE2194 » dans « Abgerechnet als » est-il bien la Rechnungs-Nr. du Kasten ? Elle est lue ainsi (2 660 cellules sur l'année, aucune en KW 41 et 42).
4. Les Kästen sans en-tête de jour à droite du dimanche (point 4.3) : à quel jour appartiennent-ils ?

## 6. L'import de l'écran contre le remplacement de 23 h 28

Rejoué par `node scripts/dispo/import-440-vergleich.mjs` : le chemin de `kw41-42-ersetzen.mjs` (lecture sans option, fenêtre des deux semaines, `packWeek(unpackWeek(packWeek()))`), contre le chemin de l'écran (`loadFile` puis `dispoSchreiben` : lecture `cellDates: true`, la semaine sélectionnée seule, aucune décision d'aperçu, `dispoZusammenfuehren`, puis `unpackWeek(packWeek())`). La base est la forme écrite à 23 h 28, reproduite par le lecteur fc3fa6eec (inchangé depuis 15 h 53) ; ses comptes sont exactement ceux du rapport `CLAUSE-377-ERSETZT-prod-2026-10-07T21-28-37-155Z.json` : KW 41, 20 Kästen, 19 lignes, 145 personnes, 18 matériels ; KW 42, 11 Kästen, 10 lignes, 97 personnes, 13 matériels.

| | KW 41 | KW 42 |
|---|---|---|
| écran du socle, semaine vide | 20 Kästen, 145 personnes, 18 matériels ; Offenbach SANS heure | 11 Kästen, 97 personnes, 13 matériels |
| écran du socle, par-dessus la semaine écrite | 145 personnes devenaient 279 | 97 devenaient 188 |
| écran adapté, semaine vide | 20 Kästen, 19 lignes, 145 personnes, 18 matériels ; Offenbach « 21:00 » (146 personnes depuis le Wortlaut 463 : Ringo Fischer) | 11 Kästen, 10 lignes, 99 personnes, 13 matériels |
| écran adapté, par-dessus la semaine écrite | identique à la base | identique à la base, plus les 2 personnes de Pforzheim |

Les écarts qui restent, un par un :

1. KW 42, Pforzheim Bf, jeudi : deux personnes de plus (« Artem, Zuentin » ; « Annie Begue » abgerechnet « Frau von Juri »), sous « Absperrposten » (depuis le Wortlaut 463, en 100 SI), sans fonction. Le remplacement de 23 h 28 les avait laissées en consigne « à classifier ».
2. Les consignes reclassées : mêmes cellules, même texte, même identité `dispo:<cellule>`, mais une catégorie proposée (organisation ou matériel) au lieu d'aucune ; « Marco Wahl +49 6324 93678 - 22 » devient un contact ; « NOCH ZU KLÄREN » (AE7) entre au samedi de Lohr Am Main ; « Absperrposten: … » devient une remarque. Par-dessus la semaine écrite, la fusion ne double rien (même identité) mais ne remplace pas non plus une consigne d'import déjà posée : l'ancienne consigne « à classifier » reste à côté du contact et des deux personnes, jusqu'à ce qu'un humain la retire. C'est la règle de `dispoZusammenfuehren` (« l'import comble les trous, il ne contredit personne »), gardée telle quelle.
3. Rien d'autre : titres, lignes, Spuren, heures, Kunde, A-Nummer, Treffpunkt, Ansprechpartner, SAP, Share-ID, Rechnungs-Nr. (vide sur ces deux semaines) et matériel sont identiques Kasten par Kasten.


## 7. Wortlaut 463 : les trois réponses, appliquées

1. « Absperrposten » est SIPO, code 100 (« 1 oui »). La table de lecture de la Dispo (`DISPO_SCHREIBWEISEN`) porte « ABSPERRPOSTEN » vers « SIPO ». Preuve sur l'original : le Tagesnachweis FWD et FSG (`docs/AUTOPILOT/V10/VORLAGEN/leer/Vorlage_LNW_FWD_LEER.pdf` et `Vorlage_LNW_FSG_LEER.pdf`, légende « beschäftigt als ») imprime « A  = Sicherungsposten / Absperrposten » sur une seule lettre. Effet : 12.10!S26 et S27, Artem, Zuentin et Annie Begue (abgerechnet Frau von Juri) entrent en 100 SI au jeudi de Pforzheim Bf.
2. La fonction qui paie se lit sur le Leistungsnachweis PDF (« 2 ) regarde sur lenachweis pdf »). Règle : quand la tête porte « Helfer » et un autre mot de fonction, l'autre mot dit la fonction, lue sur la LETTRE que l'original lui donne ; « Helfer » est la précision, et la tête entière reste en remarque (`DISPO_HELFER_MIT`).
   Preuves, lues dans le texte des trois originaux vierges :
   « HFE Helfer », « Helfer HFE » : l'original InfraGO (`Vorlage_LNW_DB_Infrago_LEER.pdf`, colonne « Tätigkeit ») imprime « V: HFE-Bediener ATWS », lettre de 425 WS HFE dans `ROLLEN_MAPPING` (kunden.js). Lecture : 425.
   « Helfer ATWS », « ATWS Helfer » : 200 ARB (Arbeiter). Chemin : la lecture 375 HIB (lettre « F: HIB » de l'InfraGO), posée par la clause 463, a été retirée par le propriétaire le 08.10.2026, « helfer atws n est pas hiba » (Wortlaut 464), puis « athelfer atws et hib n est pas la meme chose » et « 400 est mit pourquoi? » (Wortlaut 465) ; il a tranché ensuite : « je crois  que Helfer atws = arbeiter » (Wortlaut 466). `DISPO_HELFER_MIT` porte donc « 400 » (le code du mot ATWS) vers « ARB », et « 425 » vers « HFE » ; la tête entière reste en remarque ; la garde u2 fige la table. Conséquence, dite par le propriétaire (Wortlaut 467) : « dans le leistungsnachweis arbeiter ne remonte pas...mais ca monte au lohn... ». C'est la clause 410 ④ déjà en ligne : la ligne n'entre pas au Leistungsnachweis (`lnwZeile`, lnw.js, codes 200 et 225) et entre au compte de la paie (`rateFor`, lohn.js) ; le banc 440 (⑯) le prouve sur une ligne importée.
   Effet sur l'année : 14 cellules de personnel (13 personnes et un poste ouvert, 20.04 « Bf Jossa ») passent en 200 ARB ; les 4 lignes « HFE Helfer » ou « Helfer HFE » restent en 425. Aucune ligne en KW 41 ni en KW 42.
3. « RINGO » est Ringo Fischer (« 3) oui »). Table `DISPO_KURZNAMEN` (un seul nom, celui que le propriétaire a nommé) : un nom court SEUL sur sa ligne devient la personne, gemeldet et abgerechnet, sans fonction (la cellule n'en dit aucune), et le mot reste en remarque. Identifiant Stammdaten : aucune fiche « Ringo Fischer » n'est dans le dépôt (ni `src/lib/demoData.js`, ni la photo de production `CLAUSE-377-SAUVEGARDE-prod-2026-10-07T21-29-53-262Z.json`, qui ne porte que les semaines) ; le nom est donc posé SANS `maId`, et la fiche se rattache par le nom, comme tous les noms lus dans la Dispo. Sur l'année, 3 cellules « RINGO » se lisent ainsi.

KW 41 et 42 après le Wortlaut 463 : 3 cellules changent de lecture (05.10!G30 « RINGO », 12.10!S26 et S27 « Absperrposten »), et avec elles les 4 cellules de noms de leurs deux lignes (W26, X26, W27, X27), qui reçoivent la fonction 100 SI. Cellules inconnues : 0. L'écran rend KW 41 : 20 Kästen, 19 lignes, 146 personnes, 18 matériels ; KW 42 : 11 Kästen, 10 lignes, 99 personnes, 13 matériels.