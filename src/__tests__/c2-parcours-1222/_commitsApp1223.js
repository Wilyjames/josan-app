// Réunion c4/app-gesamt-1223 (23.12.2026). Huit fenêtres ont écrit dans App.jsx le même jour, chacune sur sa branche : une révision du milieu porte une
// partie seulement des listes fermées, et l'aide ne peut pas la ramener à la base. Ces commits et ces fusions sont donc NOMMÉS un par un. Pour chacun,
// la garde vérifie que MaHeute.jsx est intact ; l'état FINAL d'App.jsx, lui, est prouvé à l'octet contre la production h90 et h88 par les listes fermées
// (titel-normal-ma-1222, reiter-ohne-emoji-1222, komplemente-1222). Un commit absent d'ici reste rouge.
export const COMMITS_APP_1223 = Object.freeze([
  "0950c8fdafbea948d2ec3f7076eb0b074b4ade73",   // K7 (26.12) : « nicht gelesen » statt « noch nichts eingegangen » in Baustellen & Kunden, eine Stelle, liste fermée ZUG25_APP
  "80a48280ab9200d9652d3271210045761d726f2f",   // ZWILLING-SMART-1 (26.12) : la Lage et la bande lisent les ordres de cette personne, sept lignes, liste fermée AUFTRAEGE_MEIN_APP
  "83b0a02d3725dcdd17f8a7ba0c84c9e7ce6c170b",   // ZWILLING-SMART-2 (26.12, lot 71) : le même, sous le nom wilyBueroWelt
  "6271fab7790f49f233936fabef1283c578a7267a",   // ZWILLING-SMART-2 (26.12, lot 71) : Wily dans Team, son tiroir et la ville reçoit la liste du jour (team:wily_alles_1226, AUS), deux endroits, liste fermée ALLES_APP
  "489e23bb6e156f68dd6041fd40b73d59a2a851e9",   // MAQUETTE (25.12.2026) : « Frag Wily » dans le Team du bureau (team:wily_buero_1225, AUS), deux endroits, liste fermée BUERO_APP
  "a1a8850e5e12781668da0d19b5665924a3e910e4",   // Z2 (25.12.2026) : fusion de c4/zug51-stand-1205 (cadb8aff701) dans c4/z2-woche-1225
  "d5ef70d0fe17df10e345f05d7f4d048da592b7d1",   // Z2 (25.12.2026) : fusion de c4/zug51-stand-1205 dans c4/z2-woche-1225
  "48d1ee773b226ced7cfc30e9256a59ad1c8d0065",   // Z2 (25.12.2026) : Woche und Monat wirken in jedem Reiter von Finanzen, die Cockpits sagen ihre Woche, liste fermée EIN_EURO_APP
  "dfa6a6f99c0ede748bffd781f57341d259e5630a",   // Z2 (25.12.2026) : eine im Plan anders geschriebene Person steht im Lohn unter ihrem Namen, drei Stellen, liste fermée EIN_EURO_APP
  "c17b73550bdfbc94e626b17399de787a8f0ca64d",   // Z2 (25.12.2026) : Kosten & Erlöse montre le Lohn entier par Schicht, comme la Statistik, quatre endroits, liste fermée ZUG25_APP
  "f548b62a3be19cbd4be432d76229c661fc1b11b0",   // lu le 25.12 (Z2) : JaWarten se charge sans bruit (still), une ligne, liste fermée ZUG25_APP
  "032fd9d16e65114830c5e93bb82421d7eeff3189",   // Z2 (25.12.2026) : la même ligne, en instruction séparée (les listes fermées de MA-TELEFON restent entières)
  "13525c55c0cafa1ce39b91891350877ec5b2e25c",   // Z2 (25.12.2026) : un nouveau Stundensatz recalcule aussi sur l'appareil où il est entré, trois lignes, liste fermée ZUG25_APP
  "3c4fb23a9decef70fa8634b334f38d3fcf4f14e3",   // T5 lot 6c (24.12, ZWILLING-SMART-3) : la coque prête le plan au Zwilling, l.28, 4510, 4514, 4515
  "911111362ebc6dcd6d9451a4d72bb979a6eed602",   // T5 lot 6c : le même import, sorti de derrière un commentaire, l.28

  "91a74750a06f8e58f6ec0aefa19b3e561865970b",   // lu le 24.12 (Z3) : T2 lot 4 : la question « Was löst eine Absage aus? » sous le statut du Kasten, l.266 et 11069
  "012f4bd4db94eca2e1529673a7539f0c801b3342",   // lu le 24.12 (Z3) : une Absage après un Ja n'est plus comptée bestätigt, l.431, 4351, 6267, 6320
  "40951644295c408ef4821a96c13d7e259e4cd83d",   // lu le 24.12 (Z3) : « Rechnung fehlt » ouvre la semaine de la carte, l.4690
  "c95715797775660cb34414c4e465649e8a5b3059",   // lu le 24.12 (Z3) : l'assistant s'appelle Wily (ordre du Chef), l.3440, 6140, 11170, 11214
  "2986081cec58d70e00add0222d7ee703c95e7aba",   // lu le 24.12 (Z3) : « Was wäre, wenn … » depuis un nombre du Cockpit, l.80 et 6361
  "224bae19d21ceab8bc8477ea4236757d9d66a328",   // lu le 24.12 (Z3) : MitBedingungen autour d'une carte, l.4590
  "38b31810384de14b9bc71a6a942c6dde143533c0",   // N6 « nicht gelesen » (24.12, Z3) : la source de l'Ist-Zeit et les semaines de Kraftstoff, l.6430 et 17027
  "c1fc1d9d8c5cf22ae0cdf50357d126d9bc317e59",   // lu le 24.12 (Z3) : Krank und Schicht im geschlossenen Monat, le chemin vers le Monatsabschluss, l.5770
  "d91e0d1d5022d79500141ef85824b066b43b6a47",   // lu le 24.12 (Z3) : la ligne « Lizenzen » de Konto, l.18127
  "4e7ef92ba20deae2c66ccd907659844050fc5873",   // lu le 24.12 (Z3) : un seul Ja dans Wily, l.6958, 8301, 11339 ; ses 6 lignes de plus remises sur les lignes existantes
  "ebcff833120dcaad716ba56464685c4fb514aa91",   // Z3 (24.12) : les 6 lignes de 4e7ef92ba20 remises sur les lignes existantes ; App.jsx de nouveau à 22521 lignes
  "543fa3d424b08b7ac9907e527cc0b4c5041071b8",   // Statistik-Gegenprobe (24.12.2026) : la paie prise dans la photo du mois se dit ; l.584, 17527, 17538, liste fermée ZUG25_APP
  "ca8acf40072f5362e1baf9ff59f0823036c4b83a",   // lu le 24.12 (Z5) : Wochenplan, les Hinweise lisent planSaetze seulement sur le Plan
  "f552d172a1d9e8926a0bfe3adc7c04506725987a",   // lu le 24.12 (Z5) : Wochenplan, même appel derrière view===plan
  "6db332ade97b81999e03275e5e98195fc2130ef7",   // lu le 24.12 (Z5) : planHinweiseMelden renommé wochenHinweiseMelden
  "9d5ddc21feae3148362c00dfbc459596f6c3a1f2",   // lu le 24.12 (Z5) : Wochenplan, « Im Plan aufgefallen » (planHinweise.js)
  "0127e82508c95beaaf70eca060ade269c30d8eaa",   // lu le 24.12 (Z5) : Tagesübersicht, une Warnung de plusieurs jours en une ligne (cockpitWarnungen1224)
  "4832cbda5d697b257e4e330da01e087bc4c2eb45",   // lu le 24.12 (Z5) : Josan au téléphone, le formulaire garde jour et mot (antragVorgabe.js)
  "716c04da607ea96c28736ae4636e2c2d8e0cb594",   // lu le 24.12 (Z5) : Wochenplan, istDaten derrière strategie, mêmes valeurs
  "175c12355bc3a235e82b08514cba3bc97ae83bb8",   // lu le 24.12 (Z5) : Lohnabrechnungen, le bandeau connaît l'écran
  "6c01e8c4923da2eae154eb55f4920e136668896a",   // lu le 24.12 (Z5) : Lohn (automatisch), le bandeau connaît l'écran
  "9d3347d18ff155a44d8b4d2c289d2bb981cf211a",   // lu le 24.12 (Z5) : Lohn, une règle ne change plus un mois clos (zuschlagMonatSchutz)
  "4702981c3cbc81f567da2bb7238a1406dc68dfe8",   // lu le 24.12 (Z5) : Lohnabrechnungen, le mois passé d'abord (abrechnungMonat)
  "0af0f86b75b9f23fefd2cb01e4afc9aac8b1ce21",   // lu le 24.12 (Z5) : MaAntraege, répondre à une Rückfrage
  "8a487e6e070381ed8291f68e929c09bbcffcda03",   // lu le 24.12 (Z5) : A1, le statut de la Schicht passe au détail (était rangé par erreur chez les fusions)
  "b13413e5b1383a1d8c165888044165ecb22f7317",   // lu le 24.12 (Z5) : « Std. » au lieu de « h », textes seuls
  "81fbe644861fdfc32d083e284923f7ec13ac0c80",   // lu le 24.12 (Z5) : LN préparés, la semaine du LN s'ouvre
  "cac90e83c63be2f7c0313c987c5ce76cc73b52b1",   // lu le 24.12 (Z5) : Projektierung reçoit wocheFertig
  "fc22229f81615bab4a0c3f88af178ca6b98f789c",   // lu le 24.12 (Z5) : la porte du volet Verbunden sur sa propre ligne
  "aa0de009060ba1d4cdeb065a5ea136c57a3a33e0",   // lu le 24.12 (Z5) : LN sans obligation d'ouvrir, App.jsx garde son nombre de lignes
  "a5d8e7e20ac6952ec41f27c97e821b74cec59b87",   // lu le 24.12 (Z5) : LN, décider sans avoir ouvert le fichier (ordre du Chef) ; la garde retirée (LN_FREI_APP)
  "57208a1b180349c4745f6e9021576289f203624f",   // lu le 24.12 (Z5) : Wochenplan, les Ist-Daten passent aux réglages de la planification ; une propriété
  "a825d49a23c979e9faad24025b943fe46f9bebb6",   // lu le 24.12 (Z5) : le Mitarbeiter sans réseau, « wartet auf Netz » autour du statut, la période dite une fois ; un import et trois morceaux
  "1134f00b5c0b9147e642c7187db3c0fc0005ea4c",   // S5 (24.12) : am Handy sind die Tabellen wieder wie am 22.12., ein Wort in App.jsx
  "a2294ffdf4105cc129be1c0b16f4c9d3bfd6d1cb",   // A6, lu le 24.12 : les jours rendus dans l'unité du compte (urlaub:rueckgabe_einheit_1224, éteinte) ; un paramètre
  "bd7b5aff86fdbd73fb97f551be00ca031d64afa0",   // A6, lu le 24.12 : en janvier, le téléphone lit le droit de l'année montrée ; deux valeurs
  "4b7a5e816991bc9406f25457428958a7e372e32e",   // A6, lu le 24.12 : la garde des jours déjà posés compare le maId ; trois appels
  "168c4e86904076ac9a0714c80b56ac17f3c2f64e",   // lu le 24.12 (Z5) : le bloc unique ne reçoit plus « Josan denkt mit » ; un import et une valeur de moins
  "d708c3b2daeb8064f701bea5b4df03cb411c0cd5",   // Z2 24.12 : « Material im Einsatz » ouvert au téléphone (falte={false}), aucune ligne neuve
  "2ffbceb2f191cb675ca84ed030e580c26ccb143c",   // A4 24.12 : « Auto · Kraftstoff » ouvert au téléphone (falte={false}), aucune ligne neuve
  "0910c2000a1cb4bd92eafc748ab21a53ba9b05a1",   // A6, lu le 24.12 : l'absence se lit au numéro de la personne (abwesenheit:nach_maid_1224, éteinte) ; un import et deux appels
  "2514f7a68e5d2b3c5f0f80c386b0ecd466516aa2",   // Z4 : le Lohn-Monat s'ouvre sur le volet Zeiterfassung quand la feuille y envoie
  "dda8e8a7bc6308465d7c57a83f55d44cfc8b64a5",   // MA-TELEFON (24.12) : « 📎 AU » seulement pour une Krankmeldung ; une ligne changée, aucune ajoutée
  "3e0f3ac431359938e67600cf8c459c2fff8d1762",   // MA-TELEFON (24.12) : « Abwesend und trotzdem Stunden » ouvre les Abwesenheiten sur le mois et la personne ; un import et une porte d'oeffneZiel
  "c8eec8514081417d9afdc065afe1bfcb818c12e4",   // A1 24.12 : une page s'ouvre en haut ; Krank pour aujourd'hui en premier (antraege:krank_zuerst_1224) ; le nombre du menu au bloc unique
  "7fa9d81f4d54a30b469496f65350860a45950a6f",   // Z5 : Urlaub refait au retour du serveur (fix:urlaub_nachholen_1224)
  "99fb017ae8b7e0c1191ad2545e7937fb968c955c",   // Z4 (24.12) : Material au téléphone, les deux tables comme le 22.12. (18 paires de moins dans A6_APP)
  "fc5dfa953e684e46c51ce3a480c6861d1a1025d5",   // Z2 (24.12) : Kosten & Erlöse nennt eine nicht gelesene Kostenquelle (Z2_ZAHLEN_APP)
  "5302d5ca5ecceb868263790ed431d0198668973a",   // Z2 (24.12) : les entrées du Kraftstoff de Kosten & Erlöse, comme la Statistik (Z2_ZAHLEN_APP)
  "98a4c36e1a82d59dd4447f6e3000a4ab3384148f",   // Z2 (24.12) : Kosten & Erlöse und Rentabilität, gleiche Zahlen (Z2_ZAHLEN_APP) ; aucune ligne ajoutée
  "8601d7a4ec7bc5b9c81acccbb7befe0b38b72bc1",   // A5 : « Fertig » seulement quand le serveur l'a
  "bc23edd9bd7713fde093db6148b2a20acd49b278",   // Krank heute, K3 (MaHeute.jsx) : la Schicht de nuit en cours garde l'en-tête et son Feierabend
  "4e27cdbde20f32d3359367b30e8850eb3702b3b7",   // ma:start_ohne_akte_1224 (éteinte) : un Mitarbeiter sans Akte lit ce qu'il a à faire
  "80909030e0e1a04f28aaf6fef54e11a7aca047a7",   // Lage : l'ordre du Chef (19:40), « Bei dir » et « Mehr zur Lage »
  "baafecc390132f283967b68b307e2cc7ef535497",   // COORD4 (24.12) : Wochenplan, le filtre se pose sur la réponse de la porte (nurSicher)
  "37f4f65f55be6194d85ec31369a631f5a64fe8dd",   // COORD4 (24.12) : « pas de réponse » sur les Pflichtnachweise n'est plus un conflit (nurSicher, medizinStand)
  "7016a476a5f5a01397784a33d99778ce867fcf4b",   // A6 (24.12) : Lohn-Monat au téléphone, une carte par personne ; seulement des classes et des noms de colonnes, aucun montant
  "5f627300ac61358daa5b42df13bb4ce4171b3935",   // S5 (24.12) : der Lohn-Monat öffnet auf dem Monat der Zeile (lohnMonatWunsch), un import et une valeur
  "a520d0be899158cd3d379d21318e38a1d31b6b3e",   // Krank heute (MaHeute.jsx) : mappeH et absH, plus de « Ich komme? » ni « Weitere Schichten » pour ce jour
  "2a87aac4644e70ab8dc296eb08bcb82baf937f4b",   // MA-1 (MaHeute.jsx) : un plan pas lu ne se dit plus « Heute frei » (PlanFehlt)
  "e4889a85e6f3b26990469934fe4d2f0f33c3f95d",   // D20 (MaHeute.jsx) : Feierabend sans réseau, StatusHaken et StatusWort
  "de35fc94cb9e197b6a27c79f6075e4713b8d5ca6",   // MA-1 (MaHeute.jsx) : Heute, Plan et Team disent la même chose (tagesStand, treffpunktOhneWort)
  "0d9023274638f22b8f938dd2db2ca7d21bf91198",   // K11, lu le 24.12 : la Lage calculée une fois par dessin (einmalKurz), mêmes sources, même texte
  "5a3621e192b420b169c0018f6ab970312099744a",   // LOTS-RESTES : Carte de la Baustelle : clé lue par sa propre porte, carte des lecteurs à jour
  "b6d531eedb3653b2a0034d8ad37233112645a2fd",   // LOTS-RESTES : Carte de la Baustelle : une facture du Rechnungsausgang pas encore posée ici se dit ; lecteur d
  "5a9e0df4d6de387e6be563e8a02886bfd30aa987",   // LOTS-RESTES : Carte de la Baustelle : sous l'en-tête du Kasten, le nom et la fermeture restent en haut
  "2325d6d21fd3dd3645721deb42ac3f8d7e96d09f",   // LOTS-RESTES : Baustelle : une carte en tête du Kasten, où elle en est, ce qui manque et qui le fait (baustell
  "5fc134cab03bc3699f185e70efc82059b66ad24a",   // LOTS-RESTES : « nicht gelesen » (A3)
  "d5d35a9bf969f2e800d76e516767d0d53c8f5856",   // lu le 24.12 : Wochenplan : la carte de la semaine dit aussi « kann nicht »
  "179d342ed32a7bd73f9320186019a7b8fb791b35",   // lu le 24.12 : Wochenplan : la case lit « Kann nicht », la question « Bestätigte Schicht ändern? » aussi
  "9d9190f2b09459392e33f4ec8f8002ea1b78e07f",   // lu le 24.12 : Mitarbeiter de nuit : après minuit, la Schicht commencée hier est « Heute » jusqu'à sa fin
  "b414d6a07cdf7de38b1ff07148aad540fc287b55",   // lu le 24.12 : Mitarbeiter : la Schicht d'aujourd'hui reste « Heute » jusqu'à minuit
  "9e296510500791aff19aa9cef28d5d02dc8f7845",   // lu le 24.12 : Verlauf der Stadt (ABNAHME-2) : une ligne ne prend plus jamais la Baustelle, le jour ou la personne d'une autre ligne ; un champ de paie sans nom ni sujet pour qui ne lit pas la paie ; un seul point après la date ; l'app écrit la Baustelle à « Planung abgegeben » et à la ligne supprimée, et la fonction au retrait
  "882971286e26be32c7339b66d239be2ac0fcf2af",   // lu le 24.12 : « gesendet » et « gespeichert » seulement après la réponse du serveur ; l'écran de démarrage dit ce que l'appareil garde
  "37783c723f07637c7c281c725819ce763b84ae60",   // lu le 24.12 : h98 point 7 : un seul « Zurück » depuis le Wochenplan, et retour à la carte touchée
  "eea138c074ee51f6ee2cf0ba3494e43715aad925",   // lu le 24.12 : Verlauf der Stadt (ABNAHME-2) : une ligne ne prend plus jamais la Baustelle, le jour ou la personne d'une autre ligne ; un champ de paie sans nom ni sujet pour qui ne lit pas la paie ; un seul point après la date ; l'app écrit la Baustelle à « Planung abgegeben » et à la ligne supprimée, et la fonction au retrait
  "aa4bb2840be3e7ce49c7676d389057a27851e2c1",   // Kraftstoff › Adressen : un plan pas lu ne dit plus « Noch keine Baustellen »
  "e215c3ac9990c67030c95a8fd552686bf7534f9c",   // Heute du Mitarbeiter : la carte « Morgen » sous la Schicht ; App.jsx intact, les deux lignes de MaHeute.jsx sont dans MA1_HEUTE_PAARE
  "0088a27aaafbd26d71124a43422986cae9ec566b",   // A4 : Material, les positions en fiches (ressourcen:platz_1223, AUS)
  "f70e26ae636a3bd65f23316cbdf8cbc680bcfe78",   // A4 : Material, les Baustellen de la semaine en lignes (ressourcen:platz_1223, AUS), permis par COORD4
  "305a18bc77a4e0945c2baa2e325104108949d6d9",   // Lage : la situation en une phrase (S5) ; dans App.jsx, un seul mot de plus : `plan` donné à la Lage si le profil a le Wochenplan
  "60856a9234f8d375244a1fc286a52374c7cdfa33",   // Z5 : Monatsabschluss pas lu (fix:monat_ungelesen_1224)
  "e1d03fdfe0e2340a1b07e1cf21bc81609f1f9288",   // MA-3 24.12 : ligne 3039, l'ordre des deux
  "5292b0e080e83c32003ef23fdb3a2f80e2a31099",   // MA-3 24.12 : la copie du plan sur l'écran de démarrage (lignes 377 et 3039)
  "7fac14380cccaf5ba309a8b0b8ee33d4587e16c1",   // MA-3 sur h98 : la tuile du Cockpit suit sa propre source ; gardes nommés
  "785efcfa2c1fc75f9aef2011f3afd5fcb2a9647d",   // MA-3 : les fenêtres de Material, Tanken, Fuhrpark, Fahrgemeinschaft, Datencenter et Disposition ne disent plus 
  "dfe3867a03b45cdcaf53fa6672a44f870f719742",   // MA-3 : Fahrgemeinschaft, Material et Datencenter ne disent plus 0 quand la source n'est pas lue
  "ea025d0a06fd2e5bf2116aebde096d8170f66584",   // MA-3 lot 8, gardes : les tests suivent, deux fichiers épinglés rendus
  "52c0a9885789c709177d97173b0b2fca3c3afe95",   // MA-3 lot 8, suite : GF-Cockpit, Tagesberichte, Verwaltung, Unterkunft ; Team montre les chats
  "ad841ea704736ac8408350f905a9cf8786996e1a",   // MA-1, 24.12. : ein nicht gelesener Plan heißt nicht mehr « Heute frei » (App.jsx unberührt)
  "92b10aa45e1117efabed205a778553d4c95a16ea",   // Baustelle : une carte en tête du Kasten, où elle en est, ce qui manque et qui le fait (baustelle:karte_1223, é
  "fcca8cab6a7c56a75d36bd8b626323fedb6a8e79",   // Carte de la Baustelle : sous l'en-tête du Kasten, le nom et la fermeture restent en haut
  "26822aa4798a364b25aea73ee3fc2e01c33c03fb",   // Carte de la Baustelle : une facture du Rechnungsausgang pas encore posée ici se dit ; lecteur du registre d'en
  "6341421f3a843b4401bfdb244930323ccc40d463",   // Carte de la Baustelle : clé lue par sa propre porte, carte des lecteurs à jour
  "d1852dab0332c3caab50aed1445391134468e77b",   // Baustelle : la carte est tout en bas du Kasten, fermée sur une ligne
  "88c1e629e9b9b7f3352923bf608051c8c7b23c6f",   // Téléphone : « Zurück » ferme la feuille d'une demande
  "ab42774d9074f9942e384742ac5a36346de830ba",   // Z5 : Anträge, « was heute und morgen Ersatz braucht » (antraege:ersatz_oben_1223)
  "30c584fd4193d351f1ea204288c186f3b40a3ccf",   // Z5 : « Krank gemeldet » dans Heute (ma:krank_heute_1223)
  "f73658eae6d5d0eb6a3054156b02918d41eff5e3",   // S5 : Absage, « Fehlend », jamais « nichts » sans avoir lu (clé josan:zwilling_eins_1223)
  "bd817ae85e23369d8a1934401224ddde411be273",   // Un Mitarbeiter qui part : la liste de ses Schichten, « Ersatz suchen » pour chacune (suite de fd09ca11cf9)
  "050db3546bf226409cd39ff188da4df3d6460bb1",   // h97b + h98 : rouges corrigés (bancs réunis, message en clair, taille de police, style de page)
  "95821f623feade7595f788a6b0fea860bfc8b5b5",   // Material : « Senden » sans texte le dit au lieu de rester muet
  "983aae57d0ff333ebc55688058a2a670307c4693",   // Un Mitarbeiter qui part : la liste de ses Schichten, « Ersatz suchen » pour chacune (suite de fd09ca11cf9)
  "104a1a61fa3d816fa7d9c52877d80f501e337301",   // Zwei Aufrufe stehen in App.jsx auf eigenen Zeilen : die Zusammenführung läuft ohne Konflikt
  "c018a0539c37e7ccaa63cdab462d3d8a7080b70a",   // Wochenplan : la semaine choisie arrive par une ligne que les gardes savent lire
  "eb1ef0a47ab7e8ce8f38f7238f37d5ba3e29bdca",   // h97b : rouges de la réunion corrigés (listes nommées, tailles de police, marques du Planspiel, Vertretung relu
  "dce6c708e22012a9ff56a0196f4add230fa3daa6",   // Un Mitarbeiter qui part : la liste de ses Schichten, « Ersatz suchen » pour chacune
  "6094a1fd8ad6e3e79d4319236b8472e101fa5bea",   // Wochenplan und Bestätigungen : jedes Zeichen nennt seinen Grund, eine Abwesenheit ist eine Zeile
  "e2c49345f21ec4b314a38b113efaea95dda12187",   // Retour du réseau : les semaines du plan se relisent par vagues, pas une par une (clé perf:wochen_nachlesen_122
  "22b513686c193ac7bcb25a9ce414510f45521e02",   // MA-3 : au bureau, une lecture tombée ne montre plus 0 ni « keine »
  "2ba7b8a003929b1dae607a534d7a54d24862ae9d",   // C2-ROLLEN16 : « Planspiel: Wer darf was? » — quatrième colonne « Tiefe Einstellungen » (visible, fixe), un cli
  "dd30eb55a69e156eb34472ed92b83dee98ab244c",   // Eine Rechnung, ein Betrag auf jedem Schirm : Zahlungseingang in Cockpit, Erlös je Schicht, Wochenplan und Doss
  "fd09ca11cf93bbe0d9d1413b2229e71eaceb241d",   // Un Mitarbeiter qui part : ses Schichten ne restent plus à son nom sans que personne le sache
  "391270ce5a6c99128c25f2b0f663bd4312b6cd45",   // Rentabilität : offene Rechnungen zählen netto, eine bezahlte Rechnung zählt einmal statt doppelt ; Finanzen un
  "de152eec4da8d9414fadca17e907af8c0a5a4d42",   // Prévision sous chaque écran : refaite dès que le dossier du personnel est là, plus de « 32 von 35 »
  "e7885ad131efc11660a1b345c93d5bdda2170073",   // Planspiel : écran « Wer darf was? », classement tief / einfach, boutons selon le serveur
  "9b8003b12b5513fce21f36073d6a5875f7567ed6",   // Projekt-Glocken öffnen ihr Projekt und klingeln bei erneuter Einreichung ; Nachtrag ohne Position erhöht auch 
  "359d3961dffe165115fa503c4cf16b1ea3338311",   // C2-EINSTELLEN W8 : un prix manque, l'app calcule avec un Standardwert marqué (standardwerte:rechnen_1223, AUS)
  "625e384baa7e92852ba9ce0829d514b3ca38ae38",   // C2-JAHRESWECHSEL lot 5 : la règle du compte de congés revient à A3-PERSONAL
  "edf9849ef99c44de45ff4e939e28edcb941da80e",   // MA-3 : Anträge, Tank, Chat, Lohn disent depuis quand, pourquoi, ce qui vaut entre-temps, et un geste
  "c518be60f5a379addfb85112af53fcd0af7b5754",   // Un nouveau Mitarbeiter, de l'invitation à sa première Schicht finie
  "5ef798f7479d26426f66dbac2d6440c39b6e0937",   // Wochenplan : l'Einsatzleitung peut de nouveau effacer une ligne
  "505204d88534b24d0ab7776f767afc8612b174c2",   // C2-JAHRESWECHSEL lot 4 : la semaine copiée ou créée reste ouverte, KW avec son année
  "6bdae62562a33a7aee632ee579b01c6093a9df83",   // Zwilling d'un Kasten : il suit son Kasten, ne perd plus de message et dit tous les jours changés
  "73214ff913d55307067b82336d0178fbe7a0c8ed",   // Bestätigungen : une absence accordée se lit « abwesend » et ne compte plus « bestätigt » ; Anträge : « Ersatz 
  "46689315848dbb03cd6a399f0d69c39b7b9e5b15",   // Wochenplan : A-Nr. oder Projekt-Nr. füllt die leeren Felder aus dem Projekt ; « Übertragen » zählt Übertragene
  "7ce792859cb1c2dd5d6f0a2fa116fd7c57c657aa",   // C2-EINSTELLEN K3 : qui remplace un profil aujourd'hui en voit les écrans (rollen:vertretung_menue_1223, AUS)
  "65c634ae928da2011a9150c7649e783db904c431",   // C2-SPERRE lot 1 : ohne Sperre kein Blockieren — envoi du plan, cellules, Tausch
  "0d0736ab1477c1596424f8592bf7675813b6a184",   // C2-EINSTELLEN K1 : la cloche montre les messages de tous les profils du compte (glocke:alle_profile_1223, AUS)
  "e230585b6f37443bfc9a6e47fa3ec2d03a46f2ad",   // « Satz eingeben » : la vue reste sur la recherche de la personne pendant que la page se remplit ; puce du proj
  "75d1e1b860ab491d892ece84f6866202809d1407",   // ROLLEN16 lot 1 : un geste refusé n'est plus offert, une demande refusée ne part plus
  "8737535aa6abe1706e2c5b790edc878eee954a89",   // « Plan als PDF » et « Excel (Baukasten) » : le matériel de chaque jour, avec les mots du message envoyé au Mit
  "ad563763d9f5c21dc13999a4cc266c37d6f3fdf7",   // Tagesübersicht et Wochenbilanz : « bestätigt » et « geplant » en clair, les deux nombres sur les deux écrans, 
  "ec49c2a150360631d79b63a71965c729c94a417d",   // C2-EINSTELLEN K2 : la cloche ouvre la chose dont elle parle, ou dit qui peut (glocke:weg_ehrlich_1223, AUS)
  "6672c7ea313252f6f5a2d2d40f4fa518d9adb1df",   // Coût du jour : un Satz, un loyer ou une distance qui manque se dit « unvollständig » et ne passe plus pour un 
  "455be54904dafbe06da2d3425316236af8e6b726",   // A5 lot 11, une semaine de Lohn : le Lohn-Monat et son CSV nomment chaque part du Brutto, Lohn-Einstellungen mo
  "87da80845f44ad6bbc19599499e58fef670c824c",   // Jahreswechsel 2 : le compte de congés passe l'année sans perdre un jour
  "e50d30182b501e37628b14855acc3504a7519246",   // Jahreswechsel 1 : l'ordre des semaines et les dates sans année tiennent au passage de l'année
  "6ca3122aaa983c682e605813fc3d9d34058547e8",   // Lage : une personne absente n'est plus comptée comme présente (« 1 Person fehlt ») ; la nuit d'hier est jugée 
  "3f1f0ea704023ac406f4bb9859e7f6d044befcd6",   // Chat: der Grund einer Ablehnung oder eines Stornos steht im Antrag, nicht mehr in der Nachricht
  "0c1b61c307c90fdb03fa20745be1e3625e22a263",   // Chat: der Grund einer Ablehnung oder eines Stornos steht im Antrag, nicht mehr in der Nachricht
  "71a14393ef49678672bd7aeb9c43fda892958d11",   // A5 lot 6 : le clic d'une cloche relit le fil qu'il ouvre (le message annoncé manquait quand le temps réel est 
  "a14846c274f8642dff4b44fed95968e99b50004b",   // MA-3 · Meine Sachen : ce que le Mitarbeiter voyait de faux ou de muet
  "b06737c9fb5a2ee067384e3a1f6791e1b9499710",   // Motif d'une demande d'absence : plus rendu à qui n'a pas le droit de le lire (liste, Verlauf, cloche, écran de
  "a8f60de7c4e80aa6906c589f2363f53d53ef544e",   // A6 : Kosten & Erlöse, le Bericht dit « laut Plan », pas de meilleure Baustelle en perte, pas de Selbstkosten s
  "ce4941097d1712b41be8e5b9fb9234e450cf21c2",   // A6 : Kosten & Erlöse dit « Eingegangen », dans l'ordre du calendrier ; la Bilanz nomme les absents ; liste fer
  "9563903711d8a950db505c3af1c7737e25dab269",   // A5 lot 2 : un message privé se trouve dans la liste du destinataire, sonne une fois, et sa cloche ouvre CE fil
  "ec12259dc702c898778f600f4c18474df4fcebcd",   // Sollbesetzung : la bande « Wirkung » ne compte plus les jours sans Schicht ni les Schichten annulées ; « Speic
  "e80f86c92b1744e0b9237e356b76ebcd44825082",   // App : l'import de la règle « Schicht finie » à part, la ligne figée par la garde n°457 reste intacte
  "8b81402c8164aa1437e53167690322e8f11d5b6f",   // A3-PERSONAL lot 3 : une saisie refusée revient à sa valeur, le livre Verwaltung ne compte plus les personnes p
  "a1b9c50236e8592f3147875503a6e8aac73909d1",   // A3-PERSONAL lot 3 : comptes d'accès non lus, mot de passe sans réponse, Tausch avec un collègue absent, Restur
  "7bbb85cc5dee67d5abdf026589d6743f408eb223",   // A3-PERSONAL lot 2 : motifs d'un Antrag réservés à qui peut les lire, Freigabe redemandée après un congé raccou
  "7827dea1bdfa3d07dc895a232e7a403b0712e86c",   // Leistungsnachweise : l'alarme « LN fehlt » ne compte plus que les Schichten finies (sans clé : menu, Lage, Tag
  "688f283c9aac7fdf28b84cabfe2b6dcb7bb883e3",   // A6 : Trend sans semaine future, Ist h dit ce qui est erfasst, Kosten & Erlöse compte chaque Baustelle une fois
  "1d970d8896a9be371210783d2b2e92fe28a21503",   // Ersatz vorbereiten : le repos manquant se lit dès la liste (clé ketten:ersatz_ruhe_1223, AUS) ; la source de «
  "45f46ed3bb23062ea4b1d36ed741710908a21e27",   // Wochenplan : « Woche kopieren » et « + Woche » montrent la semaine créée ; la date du message de suppression s
  "713dbdc4835700b5eb529687c52e46f6826b1b2c",   // Wochenplan : « Rückgängig » reconnaît la ligne GSM-R posée par l'app ; Échap ferme les quatre feuilles ; le jo
  "aada8a16d7beaa0371e5e720009ad700e43225d4",   // Wochenplan : Schicht annulée jamais « unvollständig » ; lignes fantômes de la Planungsqualität ; numéro de pro
  "5a6ac61117b734544ccd83f7340c4996e4580cfa",   // Zwilling-Steuerung : dit ce que le Zwilling commence vraiment, ce qu'un Stopp n'arrête pas, noms de bureau ; c
  "bb15f30749d0afec6c82aa65737e78dc89b47a57",   // Lage : mesure du §12 (compteurs sans personne), « Dein Tag » à sa place, bande du Mitarbeiter sur la liste com
  "440648f453c995d3c7dc1f2ceef52312b83bf3e5",   // Lage neuve sur la liste commune, bande et bouton J au même chiffre (clé josan:zwilling_eins_1223, éteinte)
  "5471929df07358f6fa468646edec07a87e4db3ff",   // Zwilling-Steuerung refaite : ce qu'il a le droit de faire seul, l'effet sur la semaine avant d'enregistrer, l'
  "0cc52854c69407f4f1baa5bbf5487af3a6487366",   // feat(v2): vier Wege verlängert (Konzept 4.2), concept:v2_parcours_1222 AUS (volle Garden laufen noch)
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
  // COORD2, réunion h98c (23.12. au soir)
  "127e0e8d7196328c91378a72383e6f450e3c0d12",   // Ersatzkette : le remplaçant reçoit son plan, puis il peut confirmer
  "834737721563579851ad9c17c41fe7160ed052e1",   // Wochenplan : une saisie faite pendant une panne du serveur (5xx) reste gardée, se dit et repart
  "6ec12354964050819c1b39e4286e245dbf2f6610",   // Z5 : Anträge : was heute und morgen Ersatz braucht, steht oben und öffnet die Ersatzkette
  "e9c12c3fde2800b2b29f50cdc8f0fe9293df0ca7",   // Z5 : Krank gemeldet : « Heute » le dit et ne demande plus rien pour la Schicht
  "ad223be0fac552d635f9e509dcbdf8bac27076f3",   // Z5 : Gardes : les ajouts d'App.jsx retirés en premier, la lecture de la case nommée
  "2fdf0e11afc1835078fe6666cff97962e29ad29f",   // Z5 : Ersatzkette : le remplaçant reçoit son plan, puis il peut confirmer
  "a99802c6f462f9623780405583a9c4c674b4bcb3",   // Z5 : « Neue Fahrt » du bureau (reprise de aa73685ded6) réunie avec la branche ; les passagers d'une Fahrt saisie à la main apprennent aussi
  "f69f1683e7c04a097957cd9aa3973748edfbafbe",   // Z5 : Wochenplan : la case lit « Kann nicht », la question « Bestätigte Schicht ändern? » aussi
  "ce928b453d589d339c71d1686eccf3b4804b915a",   // Z5 : Wochenplan : la carte de la semaine dit aussi « kann nicht »
  // Wochenplan : une saisie refusée revient à la valeur enregistrée, le choix entre deux saisies reste ouvert (réunis dans c4/h98-konto-1223)
  "652b7bbffea3fbbfcd01198f03c0639a042b2521",   // Wochenplan : une saisie refusée (droit, mois clos, Plansperre) revient à la valeur enregistrée et ne repart pl
  "3359b8861fd13a90b8d8fd99f57cd9f236e39a24",   // Wochenplan : la case remise à l'enregistré est nommée dans un message à part, après la raison
  "b4cd6bd9b987758756439ecbdf7020bd6588edbd",   // Wochenplan : « Meine behalten / Die andere behalten » reste ouvert jusqu'à la réponse ; page rechargée, le ban
  "17f82082d70eec92ad5a557636cbfac6f162b48a",   // Wochenplan : mêmes corrections, les lignes d'App.jsx que d'autres bancs citent restent mot pour mot
  "2cccd3ca6e74a7e3615d1e1a7ce9d3b2fb35d200",   // Wochenplan : l'écriture d'une autre semaine ne ferme pas non plus la question « Meine behalten »
  "9ef50f12b7a04765a0287ccb90d7f451aee73e95",   // Wochenplan : les imports du lot sur une ligne que d'autres bancs ne citent pas
  // Part 2 des rouges, tête h98 425c6f4b61d (23.12. la nuit)
  // Part 2 des rouges, tête h98 425c6f4b61d (23.12. la nuit)
  // Tête B, réunion de la nuit du 23 au 24.12
  "c5161444b8ad43dce12165e1c5c4ba01f3af589d",   // App.jsx : un import en double ôté ; deux fusions nommées
  "07ac95105029555f5e621ba6b02a8057265edfc8",   // Z5 : une Absage n'est plus une confirmation (planung:absage_im_plan_1223, éteinte)
  "636ce56336f27574e66a04f78debe5cc1bfa969e",   // M2 : une pièce médicale qu'un profil ne lit pas n'est pas une pièce qui manque
  "5ef0c0aa1eebaf08c62c95633ecec952f294e03d",   // Bancs de la réunion accordés mot à mot (MA-1, MA-2, production h98e) ; pastille « pas lue » et Antrag refermé remis (COORD4, 23:22
  "b78faf67951cdaf78b21b282053a02beaa790286",   // Ordre du Chef (23:05) : l'en-tête, le menu et la barre du bas comme en production ; « Direkt zu » et les onglets de Kommunikation 
  "8d1f01db53d2a87cf19c944a6371d6fb00c65aec",   // Lage : « Rechte öffnen » choisit la rôle, « Rechnung öffnen » ouvre la semaine de la facture
  "da5e058c008720f3416b15c0a2da49554b4dbe39",   // MA-3 : Fahrgemeinschaft, Material et Datencenter ne disent plus 0 quand la source n'est pas lue
  "5fa87d79443969bfda6508f14eff57c253f409b9",   // Material au téléphone : le stock et la planification en cartes, toutes les quantités à l'écran ; l'aperçu en direct commence à 10 
  "656245a9fe3b331858fb186b5985f02fc56e2923",   // Lage : chaque bouton s'arrête sur la chose de sa carte
  "8036fd1858875ce73cf345539ba46697473d7d81",   // Écrans du Mitarbeiter : l'information descend, ce qu'on touche reste en haut (ma:platz_1223, éteinte)
  "4e6526e08024cfe73bee04395e2c4cf58f15d06d",   // Material, note d'équipe : refusée, le texte revient, sans cloche ni « gesendet »
  "61e43de5db0d94820b82375333edddddb90db7c5",   // h98 point 7 : un seul « Zurück » depuis le Wochenplan, et retour à la carte touchée
  "0ab1879f99044159b5496fe98d12930c2e0df955",   // MA-3 lot 8, gardes : les tests suivent, deux fichiers épinglés rendus
  "976d306c5dbb22a8803d0a7f1d120c3965597347",   // Verwaltung-Tag: nach einem Abgang verschwinden die Abwesenheiten sofort; Krankmeldung bestätigt; Resturlaub mit Kontojahr; Austrit
  "fef32ac038fa7cb57f5292024f4883454fff3f16",   // Wochenplan, Kosten : dieselben geplanten Stunden wie Tagesübersicht und Wochenbilanz, Ausfälle daneben
  "d3837fb327b6df08a404b5cc13a00fea733fbd3c",   // Urlaub: die Genehmigung nennt das Konto des richtigen Jahres, Tage im Voraus stehen an der Zeile; jede Ansicht im Büro öffnet oben
  "a52c8f4ad786cee5696366a71de9ef70e90be7bb",   // MA-1 : INFO-STANDARD sur Heute, Plan et Schicht (c4/ma-info-1223 @ dd85f431bff), posé sur la réunion
  "9560888b2b5ae3e555b7ad4e750e3bda545694a4",   // Réunion : tête du Mitarbeiter c4/ma-tete-1223b @ 9b95e052bd5, posée sur c4/app-gesamt-1223 @ 58e6160136e
  "782ae638f47c912d9a5e5f89d17e06b8822bd765",   // MA-3 lot 8, suite : GF-Cockpit, Tagesberichte, Verwaltung, Unterkunft ; Team montre les chats
  "b47861db81bf94a3c75622dd49043c4fb207323d",   // « 12/15 Leute bestätigt » : une Absage n'est plus une confirmation
  "faf9da5eec4b490da9b5c135fff7b384c4adbe31",   // A4 : le personnel non lu ne fait plus dire « nicht mehr vorhanden » ni « Lohn ≈ 0,00 € » (A4_UNGELESEN_APP)
  "9a7b94fea97111f03e13ba87b6dd04b7bdeb3bc1",   // A4 : la même question par namenUngelesen()
  "7470902aebdccde0dc30afe44a1a3841d72226ed",   // A4 : la même ligne, posée une ligne plus haut (A4_UNGELESEN_APP)
  "403ae731b13be4aa6981c2bee59a57900fd4062f",   // A4 : la coque dit quelle semaine est ouverte (A4_UNGELESEN_APP)
  "02a71f1b84dce30f77591347fa06874a9a714dff",   // A4 : pas de photo de la semaine quand une lecture est tombée (A4_UNGELESEN_APP)
  "f96cd45d3a7652663dec08e3dc71948a00d2d40f",   // A4 : la garde « lecture tombée » de la photo, dans son attente de 10 s (A4_UNGELESEN_APP)
  "8e94634a667884644504c8d02959de50b265067b",   // A4 : la photo de la semaine attend 10 s sans changement (A4_UNGELESEN_APP)
  "fa461b811df22290921656f050fd07a405f70c4c",   // A4 : la photo de la semaine attend une file entière et immobile (A4_UNGELESEN_APP)
  // A1, bloc unique du bas (24.12., seite:ein_block_1224, AUS)
  "625b3d60d53c0f145958fed6f2e2500422e1360c",   // un seul bloc au bas de chaque page
  "8d76760de7079bb057aa5c740f4aac1a7c982eb0",   // ses lignes d'App.jsx, chacune unique pour la liste fermée,
  "604eee9a89706f45cb9a64b5b54fb52d512d107b", // A6 : Stundenlöhne au téléphone, une carte par personne
  "92c7d10ab5ed05f37c7e28cf09ea8041ad717b92",   // S5 (24.12) : les heures de la ligne du mois passées à Koordination et gfcockpit
  "cfa46217a21f96937409b6e70f25d37e52074941",   // Z0 : zahlFertig, une somme pas finie n'est jamais un vrai nombre (24.12)
  "013c1a5edf66e922b0273b9070d2ee76589adca0",   // S5 (24.12) : l'écran de démarrage reste jusqu'au premier dessin, au bureau
  "a033c039c6fec7b3f82bed9ebff53e666c6c320d",   // S5 (24.12) : la même bande, par un petit fichier (zentraleBandTor.jsx)
  "f4099aed6e41f557461b31ad372174f30c0c03f4",   // S5 (24.12) : la bande du haut garde sa hauteur pendant qu'elle se charge
  "e95daf7919261e2fd2f8e2a708385ddd2ffef537",   // CSS-BUERO : huit écrans plus courts au téléphone
  "c4ce5e52bb8ae359a8896dd3f693d307ad6e2cca",   // A1 : un bloc en bas
  "d5e31e009216376dc1a9f9088d60d39ab81a429e",   // A1 : la ligne des alarmes du Wochenplan
  "6f4dc249b40daf9cc75bd29f8bb4215ff34ebc5e",   // MA-1, 24.12. : Heute, l'ordre du 22.12. ; « Als Nächstes » et « Morgen » après « Noch offen » (App.jsx unberührt)
  "f49d7df5e6b289f060704be88cd281aed3be576c",   // ZWILLING-SMART-2 (24.12) : la Krankmeldung reçoit la ligne du Zwilling (clé zwilling:folgen_vor_geste_1224, éteinte) ; une condition, une valeur
  "0f5c20c243fd85621c0adce8751570fc9a3c09a1",   // K7 24.12 (zug25) : Keine falschen Alarme bei den Personen: ausgetreten, abwesend, storniert, vorbei
  "b404ffe3a1c34686238828ac890be7d8fab6f302",   // K7 24.12 (zug25) : Josan im Handy : Vorschuss, Schichttausch, Nachricht an die Disposition, « ich komme späte
  "beb5abd63c02cb990f46e0b9c54a17b80fef6432",   // K7 24.12 (zug25) : Josan : les ordres du Mitarbeiter se font après le « Ja » (Schicht, Ist-Zeiten, Urlaub, kr
  "52ba0bb6afbbb6abd751774dfd6c90986bbc4728",   // K7 24.12 (zug25) : S3 : garde du paquet appelée par la dernière étape du build, formules neutralisées dans cs
  "208f7017447d3cbe9833a4f1ae939a4ddfb6031f",   // K7 24.12 (zug25) : S3 : un fichier .pdf ne s'ouvre qu'en PDF ; l'export mensuel neutralise les formules
  "aeab859d114bcf1511202db2e76d81d98bbd3847",   // 24.12 K7 : Wochenplan à deux (fix:wochenplan_beides_gespeichert_1224)
  "0c302055a1ad6dccec347563cb8abc65a7cf64ba",   // Gardes : les lignes neuves nommées une par une, le rappel du Nachweis en dernier
  "3c470aeafbc912932946cadca498e290ddc840dc",   // Lage, Plan, Bereitschaft : chaque chiffre dit ce qu'il compte et ce qui manque (points 10,
  "1cbf138d3e90651eda65d057c8d557158c98c6b1",   // Wochenplan : une ligne de cinq jours supprimée, un seul message ; véhicule : le changement
  "111a05c8d0b34265059c808673acf68b3007c73c",   // Wily : le Ja qui attendait connait aussi la porte de la presence
  "0a96b9aa34c070dc276dc56ae717040c8fe7858d",   // Wily : un « Ja » donne sans reseau attend et part seul
  "01cfdea65bd62eb974380945b39149f3bc5d3d5f",   // Material : ein gelöschter Artikel und ein zurückgesetztes Journal liegen im Papierkorb und
  "06c6707767b5621850b5d2c786f64358dccf684c",   // Cockpit : une Absage passée n'est plus une alarme, même écrite « 18.11.26 » ; « Baustellen
  "ad8840522bda4d5621fe41581337f07133a7dd57",   // Wily, die 60 häufigen Sätze : zwei neue Aufträge im Plan (herausnehmen, versetzen) und zwa
  "76ecfc5de6022518833d5ddcfe457988835c891f",   // Essais : les lignes d'App.jsx citées suivent le clic sur les nombres
  "f135246b240c8cd453f010acf3a31df243490341",   // Zwilling : montage à la ligne, clé absente = l'octet d'hier
  "a8d7ec4f67a2932a7876c6597f45cea14f633b76",   // Stundenlöhne : « Kein Stundensatz » finit dans le champ « Std. » ; Verlauf entier au télép
  "879f81db2cbbe58cc822903bedbfb0268945fd1c",   // Wily : le reste de la journée du Mitarbeiter se dit, le Krankenschein « bis » n'est plus u
  "caf06887aff82d578fd3eb7ea1eab79a638eb6c2",   // Statistik : Kostenmodell, Kosten-Inventar et les phrases du Zwilling sur l'argent ouvrent 
  "e272619228419b4b0999a41d36324e0dd6f16cf2",   // Scheine, die bald enden: eine Zeile oben (Lage, Tagesübersicht, Mein Überblick), neue anfo
  "f6ba96074dc534b899c3e18fbefc1d6b91b3c4de",   // T2 lot 21b: Einsatzleitung schlägt nie vor, zwei Baustellen zur selben Zeit zu bestätigen;
  "8925b9b8d0c7bcdc7d4ab042a6e2cf3e93117f7b",   // Lohn : ein genehmigter Krank- oder Urlaubstag zählt sofort nicht mehr als Arbeit, auch ohn
  "9ceadd1260128b5a7988ab027d30a6f893454564",   // Wily : Zahl der Rentabilität, Bänke und gleiche Schriftgröße der Teile
  "320f8a6a065f99a01e575003cc3d4a3e003684c7",   // T2 lot 21: dieselbe Person zur selben Zeit auf zwei Baustellen ist ein Konflikt, mit Lösun
  "ea9c6634591b594ab9783588bb3ae4b1a8544f53",   // Wily : « Woraus besteht die Zahl? », « Zeig mir die Rechnungen dahinter », « Warum im Minu
  "3225eda4b31fe0ea8671b6e6551fa0f1129719d5",   // Start als erste Seite: die Teamleiste reserviert beim Öffnen keine leere Seite mehr über d
  "4af22fab74c0e0c8f08a4a872578b07a7189015b",   // Wily : eine Plattform am Schreibtisch (Start, Gespräch, Smart), und « Start » als Startsei
  "177be5c1880e506e4f9f766e7fa416f1bf24407d",   // « Frag Wily » : ein Chat im Team des Mitarbeiters (team:wily_faden_1224, aus)
  "473375db4c477ca61756b51bd094f5ba58266fe0",   // Wily au micro : vor Ort, Feierabend, Team, Bautagebuch, et les heures en mots
  "750f2430e64edf7ab6f9cf20e54300aac3181fb6",   // Zwilling löst: der Ersatz wartet auf die Antwort des Servers, und fehlendes Material verde
  "0494a7ea6e68a648896ff9e6c0ef94aacd3150c5",   // Wily apprend : la liste tient sur le téléphone ; App.jsx garde ses lignes ; compléments re
  "da76c33cdd17002b5e7810d5cd1fb81b85ea2b13",   // Wily apprend : ce qu'il n'a pas compris se compte sans nom, « Das heißt … » dans l'Adminis
]);
/** Les fusions où App.jsx était en conflit, résolues à la main. */
// Un commit à UN parent va dans la liste du dessus ; ici, seulement une fusion (deux parents).
export const FUSIONEN_APP_1223 = Object.freeze([
  "9251be781fa21a14421b4a3660fd8703c3be2074",   // lu le 24.12 (A4) : train 34 dans les lots d'A1 ; la seule ligne en conflit est celle du train, à l'octet, l'autre côté n'en différait que par des blancs
  "9275d5a523d1ed321792c49737b6e67fed5dc603",   // lu le 24.12 (Z5) : Tagesübersicht (warnungenBuendeln) et Hinweise du Plan, la ligne des imports porte ceux des deux côtés
  "616ab198d5bc44caae5272167c51c2f546455272",   // zug14, MA-TELEFON dans le Lohn : la ligne des imports porte ceux des deux côtés (abwesenheitWuenschen ; abrechnungMonat, zuschlagMonatSchutz)
  "432711226217dc475840af679e79f48348e5bb74",   // lu le 24.12 (Z5) : krankZuerst d'un côté, falte={false} de l'autre ; aucune ligne neuve
  "3391edd44b14c0fe942bca8bf1deb5152790feab",   // lu le 24.12 (Z5) : l'appel de GfAbteilungLeiste, les valeurs des deux côtés
  "ef9dc22138646184eb426cf980cf7a694857e0c9",   // lu le 24.12 (Z5) : une ligne, falte={false} (Anträge ouverts) ; rien d'autre
  "6691e3435016df152641e335680fba9d12cd9b8a",   // A6, lu le 24.12 : réunion de h104 : chaque ligne vient d'un des deux côtés, aucune ligne neuve
  "eaaa3caa7dced378184ab92e5c592199f56ee7ea",   // Z5 : Urlaub refait au retour du serveur, sur e95490ce4d8 (un import, un appel)
  "01236ac376e9b40cb939a51e239cf6ec4c3cb371",   // Réunion c4/h98-naechste-1224 (435d4fb582e) ; relu : les gestes des deux côtés, aucune ligne écrite à la main
  "88a938327601268e1fafb9e41a0156b4e2e93495",   // A4 24.12 : la correction de la production dans la tête ; un import en double retiré (nichtAllesGeladen était déjà là)
  "c599bba9a8943055de979e85e8b15154abe53cce",   // Suite : 03dd8c42dbb (A4) ; les imports des deux côtés, sans doublon
  "6631d3e9db0c6415fc0c1aa6629616e5fd1838a2",   // Suite : 0ac70b9420f (A4), déjà dedans ; notre ligne d'import gardée
  "0a2bcbf77adfb43c2294a09fa7ca107133d79485",   // COORD4, suite (90ed6f06a2f) ; App.jsx relu : ouvrir une page n'écrit plus rien pendant une panne
  "ba551a4c68c05d43791a4c8f32b6bab6e6a6919b",   // Réunion c4/h98-suite-1224 (abad7f0c93c) ; App.jsx relu : l'union des deux côtés (Kpi avec zu et q, les imports des deux), rien d'autre
  "16094196769f63f75cd0d9b886f116628b30c9aa",   // Z2 : Réunion : tête fraîche de c4/h98-konto-1223 (bf239b6ab6f)
  "ccf7fc098e256225b6f96cfe13f89114a673d74f",   // Réunion K11 (f242da73f32), App.jsx relu : lageDaten une fois par dessin, absage et lageGeh de la tête gardés ; rien d'autre
  "87910406c7c7305faeecf8aa172b92c97fbb091f",   // Réunion c4/h98-essai-1224 (b57a84fab94) ; App.jsx relu : l'union des deux côtés (Kosten : nos Ausfälle et « nicht gelesen » d'A4 ; la carte de la Baustelle en bas du Kasten)
  "4034e5230009ec57b7edee1119542988267c0df0",   // MA-3 lot 8 : dans la fusion, chaque nombre du Dashboard lié à ses propres lectures (QUELLE, q) ; App.jsx seul
  "db2ce567bfe65ac48f4ba4ede6c99a2440a9277b",   // h100 : c4/oeffnen-schreibt-prod-1224 @ 03dd8c42dbb, App.jsx ligne 35 (un import de plus)
  "60ea5136dd5e9eee9c854d3e7cbd5320a50e929c",   // Réunion : c4/h98-suite-1224 @ ff9c5fb8196 dans les lots MA-3 ; App.jsx ligne 35, les deux imports
  "0af0f86b75b9f23fefd2cb01e4afc9aac8b1ce21",   // MA-3 24.12 : « Antworten » auf eine Rückfrage (Vorschuss, Tausch)
  "4832cbda5d697b257e4e330da01e087bc4c2eb45",   // MA-3 24.12 : ce que Josan a compris va dans le formulaire ; Tankbeleg ouvre l'onglet Tank
  "b1f31215172e2493703bf2484c53573028781d4c",   // Réunion : app-ma @ 84a467b1b72 (MA-TELEFON lot 4)
  "5a307a898c13de469f5b1e2598ed6958de76373c",   // Réunion : a1-wochenplan @ fd2d9af97e0 (lot 5)
  "6e865f8669b0f7bca5d144658232d3669f2e20fd",   // Réunion : a6-lot-7 @ 6f08ced6477
  "785ddde9f1cfbc07a8406e0088c22f3e197409b9",   // Réunion : l'app entière (4032b698559) et la tête Zwilling, Smart et Josan (6c4556c28b4, gardes 5 et sperre-wor
  "3def845e4f27a12d8486852fc9727e96de077f49",   // h97a : réunie avec c4/ma-tete-1223b @ 128bb9fb1a7 (app du Mitarbeiter, BON de MA-RECETTE)
  "cf1f05fe74f36840852a80ce8c24d996926d1e30",   // Réunion : a5-mitteilungen @ 9ec620a1ce5
  "a649d35658a51f88ce680bf7f3c42a4055803017",   // Réunion : ma-tete-1223b @ 128bb9fb1a7 (Mitarbeiter)
  "b41e29191f72cd4a516dd3c9277b312d0f4ba04c",   // Réunion : app-a1-wochenplan @ 3c14b340e21
  "0889cb951f4030b9c2ac8ce8849c2155006d90cd",   // Réunion : a5-mitteilungen @ 01c36446730
  "a2e2b35bbcbb92401090ab6ba9b1efb40e319843",   // h98 réuni dans h97b, tête dd54a2380d2
  "3c290560f22cd1fef2a9060da543c8ed29a617d4",   // h98 réuni dans h97b (c22b3c0af98)
  "7b5379294bc9a7020cac2b5135d43c4b21dd893b",   // Réunion avec h97c (3fa9753750d) et le lot du bandeau
  "b9badfa873a81b45943909a88c604b98ca90d036",   // Réunion : neuer-ma @ 0d54ec56111 (Z5)
  "e4916bebb11281b6e0f4720456ca96b7008a7f07",   // h97b : congés avant le 01.01. (14b91a55001)
  "7478b70856e7befa96520f6cea553c48eba63622",   // h97b : baustelle-ganz, suite (48733aa554e) — eine offene Rechnung zählt einmal, netto
  "33c7e2c6ba7cd539c77512228c7b050c264c39d7",   // h97b, lot 7 : baustelle-ganz (2926a401232) — Rechnung, LN, Fahrt und Krankheit einer Baustelle passen zusammen
  "a78a9a0f2ad05d129d00eb1bb6c53fb8c2e479fc",   // h97b, lot 4 : einstellen (00d02704234) — Glocke, Vertretung, Standardwerte, was in den Einstellungen fehlt
  "656bbb678a9b3dc9a045b28c5fb1ce7230410b21",   // Réunion : h97 et la navigation (perf:nav_sofort_1223) dans la tête de vitesse
  "f84f4939012c55e9c3ed1794708c30395828930c",   // C2-JAHRESWECHSEL : réunion avec h97 (56af5fec3a1), sans doublon
  "aa1b1717d884df369e5dc908e29fa850dfafb97f",   // Réunion Mitarbeiter (seul) : MA-TELEFON @ fbaae7af9ef
  "eb76f1b04d974a2a2cc7d90dba11c6dddfd99d31",   // Réunion : zwilling-neu-steuerung @ 628dd6434ee (App.jsx portait déjà ses deux lignes)
  "7848fa796e7cc6026fc88864c35af397350f0c1f",   // Réunion Z2 : tête commune, Zwilling-Steuerung lot 3 ; ses trois ajouts dans App.jsx nommés mot pour mot (zwill
  "86660b5a6fbc96bc490dc6861bbfa639a8bb8381",   // Réunion : smart-josan-lage @ b4229ef3425, lignes d'import unies avec la Steuerung
  "4baeb4c39395e510f38bc08f3487e1d172f079c7",   // Fusion de h94 dans C2-LUECKEN-A P2 (concept:v2_parcours_1222) : listes fermées des deux lots composées
  "0f92953fd457ba605c2cb39dbbd99005393f4b57",   // Réunion : A1 lot 5 (c4/app-a1-union-1223) dans la grande version
  "f0edea4983475c2570ac452ec415da6cbc145cc2",   // Réunion : c4/app-gesamt-1223 @ c638ec8f1d7 (grande version du compte 4) dans h98 ; 14 conflits, les deux côtés
  "19f6ddeb0af0579272a4d406fa66627c8514666d",   // Réunion : h98 @ c22b3c0af98 (h97d, vitesse de Z4) dans la grande version
  "3697a800bd048efb27094d410b9ca7f5a725674e",   // Réunion : Z3 lots 24 et 25 ; sans conflit, une déclaration double (SZ) retirée à la main
  "8f82d759e4cb34d7904a237a6220f65824fee10c",   // Z5 : c4/app-gesamt-1223 @ f5824bffbae dans krank-morgen (« Dein Stand » : l'absence confirmée et la Krankmeldung en attente)
  "7a74104f33d993fe487ff1bed9b1376e91d878bb",   // LOTS-RESTES : Réunion : c4/next-tout-1223, base réparée et ordre du Chef de 23:05
  "db1dcd4e9b66bff15e89b13992bab02116f26b7c",   // LOTS-RESTES : Réunion : « Kann nicht » dans le Wochenplan, le Fahrer absent, les Fahrten saisies à la main (Z
  "6690c0f5be756e76f419a0b939532eb69f7f34fd",   // LOTS-RESTES : Réunion : la carte de la Baustelle (A1, baustelle:karte_1223, éteinte)
  "492d3c4ee39e2f875a549a79ba676aa8e7529c7c",   // LOTS-RESTES : Réunion : une panne ouverte redevient un cas (MA-TELEFON)
  "d0121adca68c35622c0eee3a1576c66952392561",   // LOTS-RESTES : Réunion avec c4/app-gesamt-1223 (h98) : paires gardées des deux côtés, registres refaits
  "897fc1d5585955f6cbb7b23d0dcd710c75f3662b",   // LOTS-RESTES : « nicht gelesen » (A3)
  "59bcc8b81506bf02f50be8f92ef6181048c8fca3",   // LOTS-RESTES : « nicht gelesen » (A3)
  "bc6e82bf3f25f00e5c34bd37dfb21be4de52b6e5",   // Réunion h99-konto : une seule ligne en conflit (Lage), les deux côtés gardés : vorausblick (h98f) et teil (l'ordre du Chef, 19:40)
  "fe480e37d7faae0cccaf431ebcd2122fa0b35e1b",   // LOTS-RESTES : réunion avec la tête fraîche de Z2
  "13e30c011b2a3cafd445a59d33512bea4a29e9f9",   // Z2 : Réunion : LOTS-RESTES, suite (7bcbd484071)
  "c2c860cfee6e1b4f39c8939a7a903968b5a35b1b",   // Z2 : Réunion : A5, bancs rouges (3ab48fe6bd9)
  "c0b9ca8b8e32cfd93ae7f07c6316145c9119250b",   // Z2 : Réunion : c4/h98-konto-1223, la version de production, nos gestes par-dessus
  "8777f4795b357bfa53e68debb0f37f61565e0b3e",   // Z2 : Réunion : c4/h99-konto-1223 de Z1 (Konto, Lage de 19:40), nos gestes par-dessus
  "aeb4a1b0d44ac1c44482c111eced61d2b1ea4710",   // Z2 : Réunion : A6 lot 15 (Material, Unterkunft, QM au téléphone)
  "e9b3c3e391903d633bbe8955c740be662e6c7b85",   // Z2 : Réunion : A4 lots 14 et 15
  "0a8da6df0183064b1738127b9d9bf52acd7cf471",   // Z2 : Réunion : A4, Fuhrpark, Material et Kraftstoff (8ba9fd00e91, ressourcen:platz_1223)
  "4bcf4f4c8538ac2baf084eb2a76a74d701ae9f93",   // Z2 : Réunion : c4/app-gesamt-1223 @ 493e00334e5 (h99) dans la version d'après
  "047f983f331e37eea8a739adcb364da74fb00741",   // Z2 : Réunion : c4/app-gesamt-next-1223 @ c19350329b8 (la porte Ersatz garde sa cible, les cartes sans code gardent les points 6 et 8)
  "3bbd118fa74284126dfeb97cbb7882e960e7a7c6",   // Z2 : Réunion : a1-lot6 @ 808fe6fa995
  "d57545500c426b379e62dbe59fbbc5cb407a1438",   // LOTS-RESTES : Réunion : KRANK-MORGEN, suite de Z5
  "c66491ddaa78daf3e8f4df289cde9ab02ec99844",   // Z2 : h98-konto du soir (66496e7ffc3)
  "dea0c87e5c41d8a765ff9c342388c9956784a389",   // Z2 : h98-konto de la nuit (9b38214723a)
  "7ad661038a2ccd3cff8215a9a1de16dd8dc60625",   // K7 24.12 (zug25) : lignes combinées 1, morceaux absents des deux parents 0
  "9baefc13d634b456c0b520a1cba5e394b987eff5",   // Kosten & Erlöse, Monat & Statistik, Wochenbilanz : chaque nombre ouvre ses parts (réunion 
  "3fe5fad18be51260820242d4d3f85dbd21f27c03",   // zug36-stand-2125 réuni ; die Welt und die Türen von Wily stehen einmal, Wort für Wort wie 
]);
/** Les fusions où MaHeute.jsx aussi était en conflit, résolues à la main ; le banc y vérifie qu'aucune ligne ne porte le lot MaOptionen. */
export const FUSIONEN_MAHEUTE_1223 = Object.freeze([
  "01236ac376e9b40cb939a51e239cf6ec4c3cb371",   // réunion de h98-naechste (24.12, 04:23)
  "ba551a4c68c05d43791a4c8f32b6bab6e6a6919b",   // réunion de h98-suite (24.12, 03:19)
  "87910406c7c7305faeecf8aa172b92c97fbb091f",   // réunion de h98-essai (24.12, 02:25)
  "16094196769f63f75cd0d9b886f116628b30c9aa",   // réunion de h98-konto (23.12, 23:35)
  "db1dcd4e9b66bff15e89b13992bab02116f26b7c",   // réunion « Kann nicht » (23.12, 23:15)
  "c0b9ca8b8e32cfd93ae7f07c6316145c9119250b",   // réunion de h98-konto, version de production (23.12, 23:06)
  "8f798c3edf1879d17291668b8bd945df00c90b55",   // Wily : « Welche Kosten fehlen? » öffnet den Artikel (24.12, zug33)
  "ad8840522bda4d5621fe41581337f07133a7dd57",   // Wily liest für das Einplanen mehr (24.12, zug39)
  "06c6707767b5621850b5d2c786f64358dccf684c",   // Cockpit : Abwesende zählen nicht (24.12, zug39)
  "d09547b924c8ef15e41280c2909a11b58a5e84c6",   // lu le 24.12 (Z3) : « Nächste Schicht » überspringt Krankheit und Urlaub (naechsteDa1224.js), deux lignes de MaHeute.jsx
  "320f8a6a065f99a01e575003cc3d4a3e003684c7",   // ZWILLING-SMART-2 (24.12, lot 21) : zwei Orte zur selben Zeit, rot in der Tagesübersicht (clé wochenplan:zwei_orte_1224, éteinte)
  "f6ba96074dc534b899c3e18fbefc1d6b91b3c4de",   // ZWILLING-SMART-2 (24.12, lot 21b) : le même import, posé à un endroit où les couches d'avant se relisent
  "750f2430e64edf7ab6f9cf20e54300aac3181fb6",   // ZWILLING-SMART-2 (24.12, lot 22b) : la fenêtre prêtée porte wocheFertig
  "7b8a4c73bbf8ff50e0c53c18099666482872dc6e",   // ZWILLING-SMART-2 (25.12) : die Meldung im Planungsassistenten ohne Rot, « Schichten »
  "0e0831c9cc495d8fc7b52002191090aa114c8a25",   // Z2 (25.12) : Schirme wie vorher (Ist-Zeiten, Woche, ein Satz)
  "87be83d79d54d952b23e8c17441f0eaa1293c4a0",   // Z2 (25.12) : derselbe Satz, mit fester Breite
  "46fa8b0f3d2e23f473d93dd9551e15a5e2910d69",   // Z2 (25.12) : der Vorschlag unter den Feldern « Verbrauch », 8,5 mit Komma
  "b349d31dd1304848345cea97b90fb1d4fc222706",   // ZWILLING-SMART-2 (25.12, lot 45) : « Ablehnen » und « Zurücknehmen » sagen, wer im Plan bleibt
]);
