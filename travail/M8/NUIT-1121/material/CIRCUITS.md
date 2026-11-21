# M8.material — circuits (tenu à chaque RENDU ; dernière mise à jour 2026-11-21T00:33Z)

Légende de l'état : « sain (lu) » = code lu en entier pour ce circuit · « sondé » = sondage ciblé (cloches, dates UTC/Berlin, textes allemands, bancs du module), pas une lecture ligne à ligne · « défaut → lot » · « non corrigé ».

| module | circuit | état |
|---|---|---|
| (transversal) | bancs à date fixe 22.11 → 31.12 | FAIT — liste rendue (BANCS-DATE-FIXE.md) : 1 banc, uk11 (Unterkunft), rouge le 01.12 ; second passage « nuit du 01.12 » en cours |
| material | « Nicht erhalten » : signalement MA → tâche Materialverwaltung → remise → fermeture | DÉFAUT → lot m8/nuit-material-nichterhalten-1121 (rendu, 2e tête cfdd8b6e) |
| material | Ausgabe / Übergabe (Lager) → cloche MA → annehmen / Teilannahme / ablehnen → cloche Lager | sondé : chaque geste a sa cloche dans les deux sens (repository.js l. 1051, 1391, 1513, 1815, 2025, 2169, 2286, 2456) ; pas de défaut prouvé |
| material | Rückgabe MA → Prüfung → Freigabe / Ablehnung → cloche MA | sondé : cloches présentes (l. 1922, 2025, 2169) ; pas de défaut prouvé |
| material | Verlust melden (MA) → Materialverwaltung → décision → cloche MA | défaut → lot m8/nuit-verlust-glocke-1121 @7cec971d0f (clé material:verlust_entscheid_glocke_1121, AUS ; banc client 11/11, banc PGlite 2/2, chaîne LAUF 4 verte) ; rendu zmv2 + nclu + qyvj (priorité de la cloche du bureau sous la clé) |
| material | Bedarf demandé par le travailleur | pas de tel geste dans l'app : le besoin vient du plan (planBedarf / lagerBedarf) ; côté MA, seuls « Nicht erhalten » et « Verlust melden » existent |
| material | Mietmaterial : fin de Baustelle, signaux, Kaution | R9 de material:miete_ende_projekt_abschluss : PASS (réserve A levée, réserve B héritée) ; banc p084-05 chez F3 |
| anschlaege | publication → lecture / « gelesen » → retour au Brett | sondé : validité « gültig bis » en heure locale de l'appareil (cohérent), textes allemands ; pas de défaut prouvé |
| arbeitsunfall | déclaration MA → cloches Verwaltung + Einsatzleiter → Verbandbuch | DÉFAUT → lot m8/nuit-verbandbuch-tag-1121 (rendu) ; reste sondé |
| pflichten | Deckung (écran de couverture) | sondé : aucune horloge, aucune cloche propre ; pas de défaut prouvé |
| audit (QM) | Parcours, Korrekturen, Nachfassen → cloche « dispo:<profil> » | sondé : dates par berlinTag, cloche adressée au rôle ; pas de défaut prouvé |
| erfahrung | Lehren | sondé : dates par berlinTag ; pas de défaut prouvé |
| notation | Stellungnahme : demande → cloche MA → réponse → cloche du demandeur → décision → cloche MA | sain (lu) : les quatre temps ont leur cloche, la demande se retire à la réponse (repository.js l. 123, 776, 782, 963) |
| navigation / schale | menu par profil | sondé : 7 fichiers de schale sont du code NON monté (banc faute-a2-modules-05) ; le vrai menu vit dans lib/menue.js et roles.js, hors de mes modules ; vu à l'écran pour le profil Material (R9) |
| gemeinsam | Postfach partagé, navigation de module | sondé : les 2 Postfach reçoivent le jour ; arithmétique de semaines en UTC voulue ; pas de défaut prouvé |
| tutorial / tutorial-integriert | visites guidées | sondé (textes) ; bancs du module joués au passage « nuit » (01.12 et 01.01.2027, 00:30 Berlin) : 0 rouge |
| PSA (dans verwaltung/repository.js l. 3069–3400) | catalogue → Bestellung fournisseur → geliefert → Lieferung stornieren / Papierkorb | lu : circuit du bureau seul (aucune remise au travailleur, donc aucun retour dû au MA) ; constats non corrigés, hors lot : 11 cloches en priorité « normal » (hors vocabulaire info / wichtig / kritisch) et 12 cloches ATTENDUES par le geste (`await notificationsRepository.sende`, sous try/catch) — non prouvé qu'un réseau mort retient le geste |
| (transversal) | passage « nuit » des 300 bancs restants du périmètre | FAIT : 0 rouge aux deux instants (2870 essais chacun) |
| (transversal) | monde des bancs navigateur (welt.mjs) après le 03.01.2027 | défaut de banc → lot m8/nuit-bankwelt-woche-1121 (rendu c8na) |
