# État des intérieurs du Planspiel — 21.12.2026 (fenêtre C2-INTERIEURS-COMPLETS)

Base : prod ea05d52206 (reprise/c2-hotfix-h68-1221). Clés : carte prod mesurée docs/plan-1217/controle/CLES-PROD-1330.tsv
+ toutes les clés planspiel:* AN (consigne COORD2). Banc de relevé : scripts/c3-innen-releve-1220/releve.test.jsx (compte 3),
rejoué sur ea05d52206 avec cette carte (scène inventée, stockage vide : une lecture serveur sort « nicht gelesen » au banc).
Aucun nom, aucun montant ici.

## En tête — pourquoi le Chef voit des intérieurs « pas faits »

1. **On ne peut rien y FAIRE.** En prod, l'intérieur est en mode « nur Bild » (concept:planspiel_innen_univers_1220 et
   fix:planspiel_innen_nur_bild_1220 AN) : des maisons = objets lus, une fiche = valeurs + liens vers d'autres intérieurs.
   **Aucune action** : les gestes du concept (catalogue des Abläufe : « Anfrage genehmigen », « Beleg prüfen »…) ne sont
   montrés que dans l'ancienne « Liste », qui n'est plus affichée. La fiche d'un objet ne dit pas ce qu'il faut faire ni où.
2. **Des sources jamais branchées** (dans 17 intérieurs) : « signale » dans 13 intérieurs (lecture écrite par le compte 3,
   fix:planspiel_innen_signale_1220 + fix:planspiel_innen_meldungen_1220, absente de la carte 13:30 → AUS ou non relue),
   material/lager de la Baustelle (fix:planspiel_innen_bau_material_1220, idem), sperren du Wochenplan
   (fix:planspiel_innen_sperren_1220, idem), einweisungen du QM (seule source = la paie : à brancher maintenant que la paie est
   permise), ln du Mitarbeiter (fix:planspiel_innen_ma_ln_1220, idem), familie/live du Zwilling (aucune lecture).
3. **Le profil Kraftstoff (capture du Chef 20.12)** : le tableau « Gibt / Bekommt / Meldet » par profil était du catalogue, pas
   du Kraftstoff. Corrigé par fix:innen_real_1220 (Tankanfragen, Belege, Papierkorb, Fahrzeuge lus) — **état en prod à
   confirmer par COORD2** (clé absente de la carte 13:30, posée en h49).

**À confirmer par COORD2 (lecture de la carte read_from actuelle)** : fix:innen_real_1220, fix:planspiel_innen_signale_1220,
fix:planspiel_innen_meldungen_1220, fix:planspiel_innen_sperren_1220, fix:planspiel_innen_bau_material_1220,
fix:planspiel_innen_ma_ln_1220, fix:planspiel_innen_liens_kasten_1220, fix:planspiel_innen_ablauf_oeffnen_1220.
Si elles sont AUS, l'allumage seul fait passer 14 intérieurs de « signale: nicht gelesen » à la vraie file.

## Ce que le concept demande à chaque intérieur
Ordre du Chef 18.12 : « Chaque élément du Planspiel est un Planspiel en lui-même » ; 21.12 : « tout le concept … où on peut
faire tout le concept ». Pour un domaine, le concept = ses Abläufe du catalogue (ABLAUF_IDS du lecteur) et leurs gestes
(gesteId + écran d'origine). L'intérieur doit : (a) montrer les VRAIS objets du domaine dans leur vrai état ; (b) dire, sur
chaque objet, dans quel Ablauf il est et quel geste est ouvert ; (c) mener à ce geste dans l'app (le vrai écran, la vraie
porte, les vrais droits) ; (d) « nicht gelesen » si une lecture échoue, jamais 0 ni ✓.

## Intérieur par intérieur

Colonnes : **lu** = la source vient d'un lecteur de l'app ; **NG** = « nicht gelesen » en prod (aucune lecture, ou clé à
confirmer) ; **gestes** = gestes du concept présents dans le modèle (montrés nulle part en mode Bild).

| Quartier | Intérieur | Objets réels dessinés (source app) | NG aujourd'hui | Ce qui manque | Source réelle à brancher |
|---|---|---|---|---|---|
| W1 | Baustelle | Schichten, Kästen (Wochenplan), Fahrzeuge (fzliste), Unterkunft (unterkunftRepository), Tagesberichte et LN (RPC, sGet) | material, lager, signale | gestes (9 Abläufe, 41 gestes) ; matériel du chantier | material : Wochenplan days.mat (fix bau_material, à allumer) ; lager : materialRepository.uebersicht ; signale : clé signale |
| W1 | Baustellen (aperçu) | Baustellen de la KW (carnet + Wochenplan + projets) | — | gestes | — |
| W1 | Wochenplan | Wochen, Kästen, Schichten | sperren, signale | gestes (17 Abläufe, 40) ; Sperren | sperren : state Sperren (fix sperren, à allumer) |
| W1 | Berichte | Tagesberichte, LN, Schichten | tbStand (RPC tagesbericht_stand, non prouvé au banc), signale | gestes (10, 32) | RPC tagesbericht_stand (existe) |
| W2 | Fuhrpark | Fahrzeuge, Versicherungen, Dokumente, Protokolle, Kfz-Kosten, Fahrzeuganfragen, Zuordnungen, Fahrten | signale | gestes (9, 24) | — |
| W2 | Kraftstoff | Tankanfragen, Belege, Rückzahlungen, Papierkorb, Fahrzeuge (kraftstoffRepository.leitstand/fahrzeuge) | signale | gestes (15, 37) | — |
| W2 | Fahrgemeinschaft | Fahrgemeinschaften, Vorschläge, Probleme | signale | gestes (6, 16) | — |
| W2 | Unterkunft | Häuser, Belegungen (unterkunftRepository) | signale | gestes (9, 36) | — |
| W2 | Material | Artikel, Einheiten, Ausgaben, Rückgaben, Verbrauch, PSA (materialRepository + verwaltung) | signale | gestes (19, 47) | — |
| W3 | Anträge | Anträge, Tausch (state:sonstige_antraege) | signale | gestes (11, 18) | — |
| W3 | Finanzen | Rechnungen (rechnreg) | signale ; Kosten, Defizit, Eingangsrechnungen jamais lus | gestes (11, 22) ; coûts | Statistik/Defizit (lecteur de l'écran defizit) |
| W3 | Kommunikation | Gruppen, Fäden (kommunikationQuelle) | signale | gestes (11, 41) | — |
| W3 | Verwaltung | Dokumente, Personen (verwaltungLesen1220) | signale | gestes (4, 8) | — |
| W4 | QM | Nichtkonformitäten, Auditmappen, Schulungen, Unfälle | einweisungen, signale | gestes (4, 7) ; Einweisungen | einweisungen : lecteur de la paie (Unterweisungen), désormais permis |
| W4 | Signale | catalogue des signaux, Meldungen | meldungen (notificationsRepository.list(who) : identité de l'appareil hors de l'hôte) | la file réelle de la personne | fix meldungen (à allumer) |
| W4 | Zwilling | profils (noms) | familie, live | tout : aucun objet réel, aucun Ablauf | ZZ état live (zwillingZustand), dossiers |
| W4 | Profile / Zentrale | dossiers ; profil Kraftstoff réel (fix:innen_real_1220) | schirme | 16 profils sur 17 : « Austausch » du catalogue, pas leurs objets réels | lecteurs des domaines de chaque profil (même pont que Kraftstoff) |
| — | Mitarbeiter | Tankanfragen, Anträge, Unterkunft, Fahrgemeinschaft, Schichten | ln (fix ma_ln à allumer), Tagesberichte et Nachrichten non prouvés | Ablauf : aucun (« Ablauf öffnen » absent) | — |
| — | Projekte | — (intérieur AUS, voulu : planspiel:innen_projekte_1218) | — | décision Chef (19.2) | — |

Liens morts relevés le 20.12 (compte 3) : kasten:<n> et « baustelle » sans id dans Berichte et Wochenplan
(fix:planspiel_innen_liens_kasten_1220 les corrige, à confirmer AN).

## Ce que je fais (paquets, branches c2/interieurs-pN-1221 depuis la prod)

- **Paquet 1 — W2 (Kraftstoff, Fuhrpark, Material, Unterkunft)** : sur la fiche de chaque maison, « In der App erledigen » :
  les gestes OUVERTS pour CET objet (ceux du concept dont l'Ablauf contient l'objet, lus dans le modèle), chacun mène au vrai
  écran de l'app (lien profond du catalogue) ; et les Abläufe de l'objet (« Ablauf öffnen »). Rien d'inventé : pas d'objet
  dans un Ablauf → pas de geste. Clé fix:planspiel_innen_handeln_1221 (AUS = octet identique).
- **Paquet 2 — W1 (Baustelle, Wochenplan, Berichte)** : la même fiche d'action + matériel/lager de la Baustelle.
- **Paquet 3 — W3 (Anträge, Finanzen, Kommunikation, Verwaltung)** : idem + coûts Finanzen (lecteur Statistik).
- **Paquet 4 — W4 (QM avec Einweisungen, Signale, Zwilling, Profile)** : Einweisungen réelles ; profils par leurs domaines.

Coordination : les fichiers de ce travail sont lesen/innen/ansicht/univers/karte.jsx, lesen/innen/<domaine>.js et un module
neuf src/lib/fixPlanspielInnenHandeln1221.js ; je ne touche ni planspiel.gen.js ni les fichiers de la ville (C2-PLANSPIEL-VIVANT).
