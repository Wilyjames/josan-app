# ECARTS-PAIE-43 — écart ATTENDU entre AUS et AN, clé par clé, vagues de paie V3 (n°1, 2, 4, 5) et V4 (n°3 D14, n°54)

M5 · 2026-11-16 08:19Z, sur l'ordre de M4 (jhcd, hwvn). Lu par git seul sur 852d1a0f0e. Entre 852d1a0f0e et le GEL 4672bbf22b, le code src ne change que pour 1 commentaire (dispoImport.js) et LohnEinstellungen.jsx (JosanWahl, écran seul) : les écarts valent aussi pour le gel.
Préparé par un agent de M5 en lecture seule, puis revérifié par M5 sur les points clés (zf_mineurs, urlaub_mindest_teilzeit, 433690, lohn.js l.1405). Relecture à quatre yeux : paiea39-r, JUSTE avec 1 correction (zmup, 08:21Z), reportée au point 4.
Contrôle sans nom passé avant le push : aucun nom de personne, aucun montant de personne.

**DÉCISIONS M4 du 08:23Z (coql), qui remplacent les points 3 et 4 ci-dessous :** HORS du 43 et renvoyés au 44 : `smart.kein_modell`, `kv_spiegel.azkeinstellungen`, `schreib_zeile.azkeinstellungen`, `lohn:teamleiter_lesen` (n°54) et `lohn:urlaub_kuerzung_entscheidung`. `eigen_zeile` et `eigen_eintrag` (clés maîtresses) restent en V3, dans l'ordre (c), et doivent être vérifiés dans les 2 mois témoins (au staging seulement). Liste de référence des clés : VAGUES-43.md de CTRL (98 clés).

## À LIRE D'ABORD — ce que M4 et CTRL doivent retirer ou ajouter AVANT les vagues
1. **`zeit:zf_mineurs` (P17) est dans le dossier n°4. Elle SORT de la V3** : M4 hwvn, P17 → 44. Sinon, un Krank sur un week-end planifié devient payé (nachweis.js l.1174).
2. **`lohn:urlaub_mindest_teilzeit` (n°4) n'est lue NULLE PART** à 852d (0 fichier src ni migration). Il ne faut pas l'écrire, car ce serait une clé morte dans la carte.
3. **`kv_spiegel.azkeinstellungen` (n°4) n'est PAS une clé read_from** : elle vit dans app_config, ligne `kv_spiegel` (20261026230000_kv_spiegel_grundlage.sql l.100). Le geste read_from la laisserait éteinte, sans erreur. M4 choisit le bon geste.
4. **`lohn:teamleiter_lesen` (n°54)** — CORRIGÉ 08:24Z (paiea39-r zmup). Côté serveur, la clé seule ne fait rien : il faut AUSSI les 3 droits de lecture du Teamleiter (lohn.select, lohnsatz.select, lohn.saetze_lesen). Rejouer 433690 et donner les droits par l'écran sont DEUX gestes ALTERNATIFS : on n'en fait qu'UN. Rejouer 433690 revient à donner ces droits EN SQL (l.61-65 : insert into role_permissions), sans trace au journal des droits. **Recommandation M5 : (ii) poser la clé, puis donner les 3 droits PAR L'ÉCRAN des droits (rechte_setzen, tracé), SANS rejouer 433690.** C'est conforme à ALLUMAGES-43 n°54 (« par l'écran des droits, JAMAIS en SQL ») et au même chemin que le retour (l.43). M4 tranche.
5. **Deux mois témoins, pas un seul** : octobre 2026 rouvert ET décembre 2026. Les détails sont plus bas. Novembre seul ne montre ni #210, ni C, ni L19.
6. **Ordre dans une vague** : section (c). Certaines clés doivent passer avant d'autres. Une clé « une à la fois » ne part pas en bloc avec sa voisine.

---

# Train 43 — écarts ATTENDUS AUS → AN, clé par clé (mois témoin staging)

Source : code à **852d1a0f0e** (prod), lu par `git show` / `git grep` seuls. Rien n'est joué. Aucun nom de personne, aucun montant réel.
Dossiers relus : n°1 P62, n°2 P63, n°3 P64 (D14), n°4 P65, n°5 P66, n°54 (LISTE-G-app37). Vagues : V3 = n°1, 2, 4, 5 ; V4 = n°3, n°54.

Comment lire « valeur EIN » : c'est le texte exact qui allume. Toute autre valeur = AUS, sans erreur.
- Lecteurs `"an"` : `schalterKarte.js:26` / `backendFlag.js:171` (`=== "an"`), `lohnMineurAn` (`lohnMineurs.js:28`), `lohnEntscheidAn` (`lohnEntscheide1111.js:49`), `luAn` (`luSchalter.js`).
- Lecteurs `"ein"` : `grundlageAusgleich.js:34`, `lohnEinstellungenWirkung.js:30`, `backendFlag.js:318` (`schreib_zeile.*`), et les migrations qui comparent à `'ein'`.
- **Aucune clé INVERSÉE dans ces dossiers.** La clé inversée du registre (`ln:unterschrift_server`) est hors V3/V4.

Rappel des dates qui décident si un écart se VOIT :
- `LN_OPT_AB = 2026-12-01` (`src/lib/lnAbgleich.js:152`) : Stichtag par défaut des règles ①–⑦. Les clés « Entscheide » B, D, E ne font qu'AVANCER ce Stichtag au 01.09 / 01.10 (`lnAbgleich.js:159`, `:169-176`). Donc pour un mois ≥ décembre 2026, B, D, E : AUS = AN.
- Changement d'heure : nuit du 24 au 25.10.2026 (prochaine : 28.03.2027). Les clés « Uhrzeit / Pause / Berlin » ne montrent rien hors de cette nuit.
- Plancher 8 h Minijob : jours ≥ 09.11.2026 (`minijobMindest.js` en-tête).

Conseil de mois témoin : **deux mois**. (1) **octobre 2026 rouvert** au staging (nuit du changement d'heure, Stichtage 01.09/01.10 des décisions A–G) ; (2) **décembre 2026** (Stichtag ⑤ 01.12 pour `lohn:feiertag_stundengenau`, nuits de Noël). Novembre 2026 seul ne montre ni #210, ni C, ni L19.

---

## n°1 · P62 (V3) — 3 clés SERVEUR, aucune lue par src

| n° | clé | EIN | lue à 852d1a0f0e | ce qui change AN | montant change | condition pour voir l'écart | banc |
|---|---|---|---|---|---|---|---|
| 1 | `lohn:abrechnung_nur_lohn` | `an` | `supabase/migrations/20261112431400_m2_lohn_abrechnung_nur_lohn_schalter.sql:60` | Garde serveur : une entrée `art="abrechnung"` de `state:zeitbefunde` écrite, changée ou retirée par un compte SANS `sonder.zeit_abrechnen` est refusée (42501). Aucun calcul ne change. | non | une écriture de décompte par un compte sans le droit (refus attendu) | `src/__tests__/m2-s-paie/lohn-05-abrechnung-nur-lohn-pglite.test.js`, `src/__tests__/audit-ba17-1112/lohn-05-zeitbefund-abrechnung-ohne-lohnrecht-pglite.test.js` |
| 1 | `buero:alter_monat_sperre` | `an` | `supabase/migrations/20261113432280_a2_buero_alter_monat_sperre.sql:32` | Le verrou Büro juge aussi l'ANCIEN mois / l'ancien salarié sur UPDATE (23514). Aucun calcul ne change. | non | un UPDATE qui sort une ligne Büro d'un mois clos ou d'un salaire libéré | `src/__tests__/a2-sql-fix-1113/buero-alter-monat-pglite.test.js` |
| 1 | `lohn.abzug_folgemonat` | **`ein`** | `supabase/migrations/20261111429430_m2_lohnabzug_folgemonat_buchen.sql:69` | Le report « vorgeschlagen → bestaetigt » d'une retenue d'un mois clos vers le mois suivant OUVERT passe (sinon 42501). Rien d'automatique : il faut le geste humain. | non par la clé seule ; **oui après le geste** : la ligne Lohnabzug du mois suivant baisse le net de la retenue reportée (≤ montant d'origine) | une retenue « vorgeschlagen » dans un mois clos, puis le geste « Abzug auf Folgemonat buchen » | `src/__tests__/zero-flotte-1111/w01-folgemonat-pglite.test.js`, `src/__tests__/audit-flotte-1111/kraftstoff-schreiben-server.test.js` |

## n°2 · P63 « C6 » (V3) — 5 clés CLIENT

| n° | clé | EIN | lue à 852d1a0f0e | ce qui change AN | montant change | condition pour voir l'écart | banc |
|---|---|---|---|---|---|---|---|
| 2 | `lohn:feiertag_stundengenau` (#210) | `an` (`ein` = AUS) | `src/lib/lnOptimierung.js:323` ; effet `:187` (`zuschlagStundenOpt`) | FZ (Lohnart 8102) : AUS = toute la Schicht qui COMMENCE un jour férié ; AN = seulement les heures faites PENDANT le jour férié, coupées à minuit. **Deux sens** : une nuit veille de férié → férié **monte** ; une nuit férié → jour normal **baisse**. | oui | jour ≥ **01.12.2026** (Stichtag ⑤) ET une Schicht de nuit qui passe minuit autour d'un férié (ex. 24→25.12 monte, 26→27.12 baisse). Avant le 01.12 : AUS = AN. | `src/modules/lohn/__tests__/t47-feiertag-stundengenau-1112.test.js`, `src/__tests__/allumage-c6/c6-preuve-avant-apres.test.js` |
| 2 | `lohn:minijob_baustelle_mindest` (#211) | `an` | `src/modules/lohn/minijobMindest.js:22` ; effet `src/modules/lohn/logic.js:2053` → `:1803` | Le Minijob de chantier reçoit le plancher de 8 h (Mindestaufstockung) comme les autres. Ligne Mindest/Aufstockung **monte**. | oui | un Minijob (contrat geringfügig) avec une Schicht de CHANTIER < 8 h, jour ≥ 09.11.2026, ni Ausfall, ni décompte du Lohnmanager | `src/modules/lohn/__tests__/t47d-minijob-baustelle-8h-1112.test.js`, `c6-preuve-avant-apres` |
| 2 | `lohn_grundlage_ausgleich` (#213) | **`ein`** | `src/modules/lohn/grundlageAusgleich.js:34` ; branché `src/legacy/App.jsx:16436` | La sous-vue « Lohn-Grundlage » reçoit l'Ausgleich d'un mois rouvert, comme le Lohn-Monat. Le Lohn-Monat ne bouge pas. | oui à l'écran Lohn-Grundlage seulement (il rejoint le Lohn-Monat) ; non pour la paie | un mois précédent ROUVERT avec Ausgleich | `src/__tests__/lot-c-app-1111/f1-grundlage-ausgleich-schalter.test.js`, `c6-preuve-avant-apres` |
| 2 | `lohn:bestaetigt_ein_richter` (#209) | `an` | `src/modules/lohn/bestaetigtRichter.js:33` (paie, cartes normalisées) ; `src/lib/woche.js:124` + `:163` (É1) | É4 : la paie lit les MÊMES cartes conf/conf2 normalisées que le planning → une semaine « bestätigt » au planning compte aussi en paie : **monte**. É1 : une conf2 dont `aktuelleVersion ≠ v` n'est plus « bestätigt » → peut **baisser** si les Konditionen « nur bestätigt » sont actives. | oui | É4 : une clé conf/conf2 à l'ancienne graphie (non normalisée) sur une semaine confirmée ; É1 : une conf2 avec `aktuelleVersion` différente de `v` + Konditionen « nur bestätigt » | `src/modules/lohn/__tests__/bestaetigt-zwei-richter-1112.test.js`, `src/lib/__tests__/ba11-e1-aktuelle-version-ein-richter.test.js`, `src/__tests__/allumage-c6/c6-e1-montant.test.js` |
| 2 | `lohn:urlaub_ohne_vertrag_unbezahlt` (#212) | `an` | `src/lib/vertrag.js:316` ; effet `:226` (`absenzBezahlt`) | Un Urlaub d'une fiche SANS Vertragsart n'est plus payé : ligne Urlaub **baisse** (à 0 h). | oui (baisse) | une fiche avec `vertrag` vide et un Urlaub genehmigt dans le mois | `src/__tests__/l-refus-9b/ba06-b2-urlaub-ohne-vertrag.test.js`, `c6-preuve-avant-apres` |

## n°3 · P64 « paquet D14 » (V4) — 33 clés CLIENT (le dossier dit 32)

### Groupe ① ba-03 (13)
| n° | clé | EIN | lue à 852d1a0f0e | ce qui change AN | montant change | condition | banc |
|---|---|---|---|---|---|---|---|
| 3 | `lohn:nachweis_feiertag_unbezahlte_schicht` | `an` | `src/modules/lohn/nachweis.js:1225` | Nachweis : une Schicht non comptée (`lohnZaehltNicht`) un jour férié n'efface plus le férié payé. Ligne Feiertag **monte** (8 h). | oui (Nachweis) | Vollzeit chantier avec une Schicht non payée un jour férié | `src/modules/lohn/__tests__/ba03-l14-l15-nachweis-schalter.test.js` |
| 3 | `lohn:nachweis_zuschlag_vertrag_tag` | `an` | `nachweis.js:274` | Nachweis : le contrat DU JOUR décide des Zuschläge, plus celui de fin de mois. Zuschläge des jours avant un passage en `_oz` **montent** (Nachweis = Lohn-Monat ; le Lohn-Monat ne bouge pas). | oui (Nachweis) | un changement de contrat vers `_oz` au milieu du mois + Zuschläge avant ce jour | idem |
| 3 | `lohn:nachweis_pause_gelebt` | `an` | `nachweis.js:312` | Colonne « Pause » imprimée = durée vécue − net. Affichage seul. | non | la nuit du 24→25.10.2026 | `src/modules/lohn/__tests__/ba03-l19-pause-zeitumstellung.test.js` |
| 3 | `lohn:nachweis_pdf_azk_folgemonat` | `an` | `src/modules/lohn/nachweisVorlage.js:189` | PDF signé : deux lignes AZK « Folgemonat » (−/+) comme à l'écran. Le total ne change pas. | non | AZK en mode « folgemonat » avec Aufbau dans le mois | `src/modules/lohn/__tests__/ba03-l16-pdf-azk-folgemonat.test.js` |
| 3 | `lohn:nachweis_feiertag_vertrag_am` | `an` | `nachweis.js:1219` | Le férié payé lit le contrat de FIN DU MOIS (`maVertragAm`), plus celui d'aujourd'hui. Ligne Feiertag : sens selon les contrats. | selon les données | un contrat qui a changé APRÈS le mois témoin (ou dans le mois) + un férié dans le mois | `src/modules/lohn/__tests__/lohn1-n1-n2-feiertag-vertrag-und-verlauf.test.js` (par la constante, pas le texte de la clé) |
| 3 | `lohn:nachweis_verlauf_feiertage_berechnet` | `an` | `nachweis.js:1277` | Le Verlauf ajoute les fériés CALCULÉS des années hors liste maison. | non en 2026 ; oui dès 2027 | un Verlauf qui couvre 2027 ou plus | idem |
| 3 | `lohn:urlaubsentgelt_nur_bezahlt` | `an` | `src/modules/lohn/urlaubsentgelt.js:35` | Taux 13 semaines de l'Urlaubsentgelt : seules les Schichten payées comptent. Taux Urlaub **baisse** en général. | oui | option `13wochen` active + une Schicht non payée dans les 13 semaines avant un Urlaub | `src/modules/lohn/__tests__/ba03-l17-urlaubsentgelt-nur-bezahlt.test.js` |
| 3 | `lohn:wochenstunden_vertrag_am` | `an` | `src/modules/lohn/vertragsWochen.js:25` | Soll hebdo du Stundenkonto = contrat du LUNDI de la semaine, plus celui d'aujourd'hui. AZK-Soll bouge. | selon les données (AZK) | un contrat changé (ex. Werkstudent → Vollzeit) après des semaines du mois témoin | `src/modules/lohn/__tests__/ba03-l18-wochenstunden-vertrag-am.test.js` |
| 3 | `lohn:azk_vormonat_monat_zu` | `an` | `src/modules/lohn/components/NachweisTab.jsx:138` | Verrou : « AZK Vormonat (h) » refusé dans un mois clos. | non | écrire l'AZK Vormonat dans un mois clos | `src/modules/lohn/__tests__/ba03-l23-l24-azk-vormonat-monat-zu.test.js` |
| 3 | `lohn:buero_kondition_datiert` | `an` | `src/modules/lohn/bueroDatiert.js:17` | Une Kondition Büro « ab Monat » ne s'applique plus aux mois d'avant ; le mois lit SA Kondition. Montant Büro du mois : sens selon l'ancienne/nouvelle Kondition. | oui (Büro) | une Kondition Büro posée SOUS AN avec un `abMonat` après le mois témoin encore ouvert | `src/modules/lohn/__tests__/ba03-l04-buero-kondition-datiert.test.js` |
| 3 | `lohn:abzug_verfuegbar_altformat` | `an` | `src/modules/lohn/abzugVerfuegbar.js:24` | Le « verfügbar » d'un Vorschuss lit aussi l'ancien format : le même montant ne peut plus être retenu deux fois. | non (sauf nouvelle retenue) | un Vorschuss ancien format (`status:"abgezogen"`, sans `abzuege[]`) | `src/modules/lohn/__tests__/ba03-l11-abzug-verfuegbar-altformat.test.js` |
| 3 | `zeitbefund:abrechnung_ohne_sid` | `an` | `src/modules/zeitbefund/adapter.js:604` | Le décompte du Lohnmanager rangé sous `s:<sid>` atteint enfin l'Einsatz sans sid : le Lohn-Monat paie les minutes décomptées au lieu de l'Ist. Sens selon le décompte. | oui | un décompte Zeiterfassung sur un Einsatz sans sid | `src/modules/zeitbefund/__tests__/ba03-abzb1-abrechnung-ohne-sid.test.js` |
| 3 | `zeitbefund:ist_folgt_person` | `an` | `src/modules/zeitbefund/adapter.js:586` | Un Ist avec maId/nom ne suit plus la case quand la case change de personne. La nouvelle personne perd l'Ist de l'ancienne : en général **baisse** vers le plan. | oui | une case réattribuée à une autre personne après saisie d'un Ist | `src/modules/zeitbefund/__tests__/ba03-l25-ist-folgt-person.test.js` |

### Groupe ② lohn-mineurs (7) — lecteur commun `src/lib/lohnMineurs.js:28`
| n° | clé | EIN | lue à 852d1a0f0e | ce qui change AN | montant change | condition | banc |
|---|---|---|---|---|---|---|---|
| 3 | `lohn:wartezeit_krank_baustelle` | `an` | `src/lib/vertrag.js:221` | Krank de chantier dans les 4 premières semaines après l'Eintritt : plus payé. Ligne Krank **baisse**. | oui | Eintritt < 4 semaines avant un Krank de chantier | `src/modules/lohn/__tests__/mineurs/wartezeit-krank-baustelle.test.js` (force TOUTES les clés, ne nomme pas celle-ci) |
| 3 | `lohn:uez_je_tag` | `an` | `src/modules/lohn/logic.js:338`, `nachweis.js:278`, `src/lib/geld.js:546` (+ `App.jsx:11197`, P54 a) | ÜZ 25 % par jour civil : deux Einsätze payés le même jour s'additionnent. ÜZ **monte**. | oui | 2 Einsätze payés le même jour, somme > seuil ÜZ (ex. 6 h + 6 h) | `mineurs/m6-uez-je-tag.test.js`, `src/lib/__tests__/m6-geld-uez-je-tag.test.js`, `src/__tests__/p54-1114/wochen-lohn-schaetzung.test.js` |
| 3 | `lohn:buero_fixgehalt_unbezahlt` | `an` | `src/modules/lohn/buero.js:1262`, `:1265` | Fixgehalt Büro : chaque jour ouvré non payé retire Fixgehalt ÷ jours lun–ven ; un férié DANS un Unbezahlt n'est pas payé ; fiche sans contrat lit `vollzeit_168`. **Baisse**. | oui | Büro en Fixgehalt avec Unbezahlt / Krank en Wartezeit dans le mois | `mineurs/m2-m3-m12-buero-fixgehalt.test.js`, `mineurs/m3b-feiertag-im-unbezahlt.test.js` (force tout) |
| 3 | `lohn:grundlohn_je_satz` | `an` | `src/modules/lohn/grundlohnVersionen.js:21` | Nachweis/PDF : une ligne Grundlohn par taux. Somme inchangée. | non | un mois à deux taux pour la même personne | `mineurs/m11-grundlohn-zwei-saetze.test.js`, `m11b-…` (force tout) |
| 3 | `lohn:glocken_nur_lohn` | `an` | `buero.js:815`, `:866` ; `src/modules/lohn/klaerung.js:406` ; `MonatsAbschluss.jsx:235` | Cloches de paie au seul profil Lohn. | non | une clôture / Klärung dans le mois | `mineurs/m8-lohn-glocken-garde.test.js` |
| 3 | `lohn:vertrag_verlauf_nachtrag` | `an` | `src/modules/lohn/vertragVerlaufNachtrag.js:64` | Verrou levé : l'écriture du Verlauf reconstruit est permise. Aucun écran ne l'appelle. | non | aucune (pas d'appelant) | `mineurs/vertragverlauf-nachtrag.test.js` (force tout) |
| 3 | `lohn:pruefassistent_mineurs` | `an` | `src/modules/lohn/pruefassistent.js:277` | Prüfassistent : anomalie « hoch » si deux Schichten se chevauchent ; la clôture attend. | non | 2 Schichten qui se chevauchent le même jour | `mineurs/rel-lohn-mineurs.test.js` (force tout) |

### Groupe ③ audit Lohn (6) — lecteur `lohnSchalterAn` (`src/lib/lohn.js:1483`)
| n° | clé | EIN | lue à 852d1a0f0e | ce qui change AN | montant change | condition | banc |
|---|---|---|---|---|---|---|---|
| 3 | `lohn:lnw_zuschlaege_wie_paie` | `an` | `src/lib/lnw.js:352` | LN seul : NZ/FZ du LN calculés comme la paie. | non (paie) | nuit avec `pauseZuschlagAb` « aus » | `src/modules/lohn/__tests__/audit-1111/l01-lnw-stunden-stichtage.rouge.test.js` |
| 3 | `lohn:netminutes_24h_null` | `an` | `src/lib/lohn.js:1078` | Saisie `00:00–24:00` = 0 min (au lieu de 1380). **Baisse**. | oui | une saisie 00:00–24:00 | `audit-1111/l02-24h-null.rouge.test.js` |
| 3 | `lohn:lnw_bis_2400` | `an` | `lnw.js:307`, `src/lib/lnwMaterial.js:1054` | LN seul : « 24:00 » = 1440. | non (paie) | une fin à 24:00 dans un LN | `audit-1111/l03-lnw-bis-2400.rouge.test.js` |
| 3 | `lohn:vertragwechsel_rueckwirkend` | `an` | `src/lib/vertrag.js:112` | Écriture : un changement rétroactif écrit le contrat en vigueur la veille, plus celui d'aujourd'hui. Agit seulement sur les changements faits APRÈS l'allumage. | non sur les données en place | un changement de contrat rétroactif saisi pendant le test | `audit-1111/l20-vertragwechsel-rueckwirkend.rouge.test.js`, `src/lib/__tests__/lohn-buero-vertrag-verlauf.test.js` |
| 3 | `lohn:minuten_seit_basis_berlin` | `an` | `src/lib/dates.js:683` (+ `:671`), `src/lib/lohn.js:1405` | Heures d'une nuit de changement d'heure lues en heure de Berlin même sur une machine hors Berlin. | non dans un navigateur à Berlin ; oui sur serveur / export UTC | nuit du 24→25.10.2026 ET calcul hors fuseau Berlin | `src/lib/__tests__/audit-1111/lot2-07-minuten-seit-basis-tz.test.js`, `lot2-07b-gelebte-minuten-tz.test.js` |
| 3 | `lohn:rentabilitaet_wie_paie` | `an` | `src/modules/statistik/logic.js:785`, `:814`, `:1522`, `:2102` | Statistik seule : arrondi par ligne comme la paie (centimes), colonne VMA. | non (paie) ; centimes en Statistik | un VMA versé dans le mois | `audit-1111/p10-gf-gleich-paie.test.js` |

### Groupe ④ décisions A–G (7) — `lohnEntscheidAn` ; banc commun `src/modules/lohn/__tests__/m2-lohn-entscheide-1111.test.js` (nomme les clés par `LOHN_ENTSCHEIDE_SCHALTER.x`)
| n° | clé | EIN | lue à 852d1a0f0e | ce qui change AN | montant change | condition | banc |
|---|---|---|---|---|---|---|---|
| 3 | `lohn:entscheide_1111_nz6h` (A) | `an` | `src/lib/lnOptimierung.js:187` + Stichtag `lnAbgleich.js:159` | NZ plafonné à 6 h par Schicht dès le 01.10.2026. Sous AUS : jamais de plafond, même après le 01.12. NZ **baisse**. | oui | une nuit avec > 6 h de NZ, jour ≥ 01.10.2026 | m2-lohn-entscheide |
| 3 | `lohn:entscheide_1111_azk_konto` (B) | `an` | `lnAbgleich.js:159` (Stichtag seul) | Aufbau AZK reste au compte dès le 01.09 au lieu du 01.12. Auszahlung AZK **baisse**, solde monte. | oui en sept.–nov. 2026 ; **non dès déc. 2026** | AZK-Aufbau dans un mois de sept. à nov. 2026 | idem |
| 3 | `lohn:entscheide_1111_uhrzeit` (C) | `an` | `src/lib/lohn.js:1509` (→ `netMinutes` `:1078`, `gelebteMinuten` `:1405`) | Nuit du changement d'heure payée en heure d'horloge (bis − von − Pause) dès le 01.10. Nuit d'octobre : **baisse** (−1 h vécue). | oui | une Schicht sur la nuit du 24→25.10.2026 | idem |
| 3 | `lohn:entscheide_1111_vma999_okt` (D) | `an` | `lnAbgleich.js:159` (Stichtag seul) | VMA Außendienst (Code 999) dès le 01.10 au lieu du 01.12. VMA **monte**. | oui en oct.–nov. ; **non dès déc.** | Büro Außendienst Code 999 en oct./nov. 2026 | idem |
| 3 | `lohn:entscheide_1111_werkstudent_okt` (E) | `an` | `lnAbgleich.js:159` (Stichtag seul) | Werkstudent sans Zuschläge ni VMA dès le 01.10. **Baisse**. | oui en oct.–nov. ; **non dès déc.** | un Werkstudent avec Zuschläge/VMA en oct./nov. 2026 | idem |
| 3 | `lohn:entscheide_1111_lohngruppe_vertrag` (F) | `an` | `lnOptimierung.js:344` + Stichtag `:159` | Toute heure de chantier payée au taux de la Lohngruppe du CONTRAT dès le 01.10 (sous AUS : jamais). Sens selon les taux. | oui (tous mois ≥ 01.10) | une fiche avec Lohngruppe ≠ fonction de la Schicht | idem |
| 3 | `lohn:entscheide_1111_beginn_ende` (G) | `an` | `src/modules/lohn/buero.js:233`, `:423` | Verrou Büro : « Beginn = Ende » refusé, même avec une heure tapée. | non | saisir 07:00–07:00 au Büro | idem |

## n°4 · P65 « clés des trains 40–42 » (V3) — 33 lignes

| n° | clé | EIN | lue à 852d1a0f0e | ce qui change AN | montant change | condition | banc |
|---|---|---|---|---|---|---|---|
| 4 | `lohn.abschluss_journal_nur_anfuegen` | **`ein`** | `supabase/migrations/20261111429943_abschluss_journal_nur_anfuegen.sql:50` | Journaux de clôture en ajout seul : UPDATE = 0 ligne. | non | un UPDATE du journal | `src/__tests__/m2-zero-lohn-srv/b3-abschluss-journal-ein-pglite.test.js` |
| 4 | `stunden_ohne_plan_write` | **`ein`** | `…111950_lot_l_stunden_schreiben_nicht_mit_plan_write_allein.sql:60`, `…111960_lot_l_stunden_wa_bleibt_dem_ln_manager.sql:48`, `…20261113433300_lot_l_stunden_eigene_fiche_wie_mitarbeiter.sql:96` | Droit : écrire des heures exige plus que `plan.write`. | non | une écriture d'heures par un compte plan seul | `src/__tests__/lot-l-sicherheit/l14-stunden-nicht-mit-plan-write-pglite.test.js` (+ l14b, l9-l15) |
| 4 | `verlauf:austritt_satz_maske` | `an` | `supabase/migrations/20261113432360_a2_verlauf_austritt_stundenlohn.sql:25` | Verlauf : Stundenlohn masqué « — » sur l'événement Austritt. | non | un Austritt avec Stundenlohn dans le Verlauf | `src/__tests__/m2-a2-droits/a2-verlauf-austritt-stundenlohn-pglite.test.js` |
| 4 | `lohn:export_gesamt_csv` | `an` | `src/modules/dateien/lohnexport.js:170` | Dépôt du fichier « Gesamt » avec un type connu (n'est plus écarté). | non | exporter le Gesamt | `src/modules/dateien/__tests__/fix-lohnexport-typ-gesamt-1111.test.js` |
| 4 | `zeit:nachmeldung_reklamation` | `an` | `src/modules/zeitMeldung/logic.js:32` | MA : formulaires « nachmelden / reklamieren ». | non | — | `src/modules/zeitMeldung/__tests__/t05-nachmeldung-reklamation.test.js` |
| 4 | `zeit:zf_mineurs` | `an` | `src/modules/zeitbefund/zfMineurs.js:15` et `src/lib/lohnSchalter1114.js:29` ; effet paie **`src/modules/lohn/nachweis.js:1174`** (+ `:1170`) | ZF-m2 : un Krank sur un samedi/dimanche PLANIFIÉ compte. Ligne **Krank du Nachweis monte** (+ stunden/Tag par jour). Aussi ZF-m1 (`abwesenheit/logic.js:696`), ZF-m3 pause (`Zeiterfassung.jsx:375`), ZF-m5 cloche (`abwesenheit/wirkung.js:152`). | oui | un Krank qui couvre un samedi ou dimanche où la personne était planifiée | **aucun banc pour ZF-m2** ; bancs ZF-m1/m3/m5 : `src/__tests__/auditzf/zf-mineurs.test.js`, `src/__tests__/bancs/zf-mineurs-raender.test.js`, `zf-m3-pause-erklaert.test.js`, `zf-m5-krank-zurueck-meldet-einsatzleitung.test.js` (tous disent « ZF-m2 hors lot ») |
| 4 | `zeit:ist_person_zuordnen` | `an` | `src/modules/zeitbefund/istOhnePerson.js:40` ; serveur `supabase/migrations/20261113433120_d6_ist_person_zuordnen.sql:96` | Écran « Stunden ohne Person » + RPC qui pose le maId. | non sans geste ; oui après le geste (les heures rejoignent la personne) | des cases `state:ist` sans maId | `src/modules/zeitbefund/__tests__/d6-ohne-person.test.jsx`, `src/__tests__/a-mig-1115/ist-person-pt409-pglite.test.js` |
| 4 | `zeit:schicht_fahrt_nachtrag` | `an` | `src/modules/zeitbefund/schichtFahrtNachtrag.js:9` ; `adapter.js:244`, `repository.js:1099` | ① un état de trajet n'est plus une présence ; ② un Nachtrag rejoué ne fait pas un 2e décompte. | non directement (② évite un double décompte) | un état « unterwegs » sans présence ; un Nachtrag rejoué | `src/__tests__/lauf4/d1-01-fahrtstatus-ist-keine-praesenz.test.js`, `d1-18-…`, `befunde-04-…` |
| 4 | `durchfuehrung:krank_zurueck_melden` | `an` | `src/modules/durchfuehrung/krankZurueck.js:16` | Cloche « Krank zurück ». | non | — | `src/modules/durchfuehrung/__tests__/ba04-h3-krank-zurueck-sagt-es-der-verwaltung.test.js` |
| 4 | `lohn:algo_okt_1114` | `an` | `lohnSchalter1114.js:23` ; `buero.js:236`, `bueroPlausi.js:43`, `nachweis.js:1166` | Büro : pause du JOUR (netMinutes reçoit la date) ; Schulung d'un seul jour de week-end comptée (**monte**) ; férié hors Eintritt/Austritt non compté (**baisse**). | oui | Büro saisi un jour à règle de pause différente ; Schulung un samedi seul ; Eintritt/Austritt dans un mois avec férié | `src/modules/lohn/__tests__/lohn-algo-okt-app-korrekturen.test.js` |
| 4 | `lohn:nachweis_eigene_zeilen_1114` | `an` | `lohnSchalter1114.js:26` ; `nachweis.js:412`, `NachweisTab.jsx:430` | Nachweis : Urlaub/Krank/UP/Feiertag sur leur ligne ; Grundlohn = Einsätze seuls. Total identique. | non | Urlaub ou Krank dans le mois | `src/modules/lohn/__tests__/r34-g1-nachweis-zeilen-summieren-aufs-gesamt.test.js` |
| 4 | `lohn:buero_ueberlappung_server` | `an` | `lohnSchalter1114.js:32` ; `buero.js:312` ; serveur `20261113432990_e7_w1d1_buero_ueberlappung_server.sql:55` | Verrou : deux lignes Büro qui se chevauchent sont refusées (écran ET serveur). | non | saisir 2 lignes Büro qui se chevauchent | `src/__tests__/e7-1113/w1d1-buero-ueberlappung-pglite.test.js`, `p23-buero-ueberlappung-und-einsatz-frage.test.js` |
| 4 | `lohn:buero_einsatz_rueckfrage_1114` | `an` | `lohnSchalter1114.js:35` ; `bueroPlausi.js:79` | Question « déjà planifié sur un chantier ce jour-là ». | non | Büro + chantier le même jour | `p23-buero-ueberlappung-und-einsatz-frage.test.js` |
| 4 | `lohn:brutto_hinweis` | `an` | `src/modules/lohn/bruttoHinweis.js:19` | Phrase « interne Grundlage » sous la somme et dans les en-têtes PDF/Excel. | non | — | `src/__tests__/t41-le-a/p24-brutto-hinweis.test.js` |
| 4 | `kv_spiegel.azkeinstellungen` | `an`, **mais dans `app_config` clé `kv_spiegel`, entrée `"azkeinstellungen"`** — PAS dans `read_from` | `supabase/migrations/20261026230000_kv_spiegel_grundlage.sql:100` | Miroir en lignes de `state:azkeinstellungen`. | non | une écriture AZK-Einstellungen | `src/__tests__/p26-1114/azkeinstellungen-spiegel-pglite.test.js` |
| 4 | `schreib_zeile.azkeinstellungen` | **`ein`** | `src/data/backendFlag.js:318` ; serveur `kv_zeilen_setzen` (commentaire `…433680_e4_azkeinstellungen_zeilen.sql:18`) | Écriture par lignes (E4). | non | — | aucun banc qui nomme la clé (banc E4 indiqué par 433680 : `src/__tests__/t42-sql/e3-blob-aus-pglite.test.js` ④) |
| 4 | `lohn:sperre_failclosed` | `an` | `src/lib/sperrLesung.js:26` ; `buero.js:174`, `abschluss/repository.js:476` | Verrou : une lecture tombée du Monatsabschluss = mois FERMÉ (plus « ouvert »). | non | panne de lecture simulée | `src/__tests__/t41-le-a/p27-sperre-failclosed.test.js` |
| 4 | `lohn:monat_geteilt` | `an` | `src/modules/lohn/components/monatGeteilt.js:16` | Un seul mois partagé entre les onglets Lohn. | non | — | `src/__tests__/t41-le-a/p28-monat-geteilt.test.js` |
| 4 | `buero:datev_vermerk_monat` | `an` | `src/modules/lohn/bueroExportVermerk.js:26` ; `BueroTab.jsx:524` | DATEV Büro : vermerk du mois du BUREAU + question si ouvert. | non | — | `src/__tests__/t41-le-a/p29-p31-buero-datev-satz.test.js` |
| 4 | `buero:monat_uebernehmen_sammel` | `an` | `src/modules/lohn/components/BueroKalender.jsx:68` (`sammelAn`), `:247` | « Monat übernehmen » en un envoi (mêmes gardes). | non | — | `src/__tests__/t41-le-a/p30-monat-uebernehmen-sammel.test.js` |
| 4 | `lohn:buero_satz_ein_ort` | `an` | `bueroExportVermerk.js:28` ; `BueroTab.jsx:573` | Champ Stundenlohn à un seul endroit. | non | — | `p29-p31-buero-datev-satz.test.js` |
| 4 | `lohn:segment_merken` | `an` | `src/modules/lohn/lohnSegmentMerken.js:18` | Lohn rouvre sur le dernier onglet. | non | — | `src/__tests__/t41-le-a/p32-segment-merken.test.js` |
| 4 | `lohn:urlaub_kuerzung_entscheidung` | `an` | `src/modules/lohn/urlaubKuerzung.js:32` ; `AbwesenheitHinweise.jsx:25` ; serveur au REJEU de `…433790_gf05_…sql` | B5 : la réduction auto du Urlaubsanspruch devient une PROPOSITION à décider. Jours de droit, pas d'euros. | non (paie) | une absence non payée qui ouvrait la ligne B5 | `src/modules/lohn/__tests__/b5-entscheidung/b5-entscheidung.test.js`, `b5-aus-identique.test.js` |
| 4 | `lohn:urlaub_kuerzung_ausblenden` | `an` | `src/modules/lohn/abwesenheitHinweise.js:29` | Ligne « anteilig gekürzt » cachée. | non | idem | `src/modules/lohn/__tests__/hotfix-b5/b5-kuerzung-ausblenden.test.js` |
| 4 | `urlaub:jahreswechsel_18h` | `an` | `luAn` ; `VerwaltungBereich.jsx:1769`, `:1860`, `:1866`, `UrlaubJahreswechselKnopf.jsx:48` | Urlaubskonto : passage d'année recalculé, déchéance du report après avertissement. Jours, pas d'euros. | non (paie du mois) | un compte resté sur l'an passé (visible au 01.01) | `src/modules/abwesenheit/__tests__/audit18-abwesenheit-rest.test.js` |
| 4 | `urlaub:kontojahr_anzeige` | `an` | `VerwaltungBereich.jsx:2097`, `:2100` | Champ « Kontojahr » + date de déchéance. | non | — | `audit18-abwesenheit-rest.test.js` |
| 4 | `urlaub:uebertrag_verfall_waechter` | `an` | `src/modules/verwaltung/components/UebertragVerfallWaechter.jsx:36` | Déchéance du report bookée sans écran ouvert. Jours. | non | report échu (01.04) | `audit18-abwesenheit-rest.test.js` |
| 4 | `antraege:gespraech_glocke` | `an` | `src/legacy/App.jsx:19746` | Cloche « Gespräch » vers Teamleiter/Chefin. | non | — | `src/modules/abwesenheit/__tests__/p39-app-lignes.test.js` |
| 4 | `abwesenheit:resturlaub_spalte` | `an` | `AbwesenheitenView.jsx:508`, `src/modules/abwesenheit/logic.js:103` | Colonne Resturlaub ; Krank en jours calendaires (aussi CSV absences). | non | un Krank sur un week-end | `src/__tests__/qcm-los-u1/qcm-los-u1.test.js` |
| 4 | `urlaub:op_id_einmal` | `an` | `VerwaltungBereich.jsx:1901`, `verwaltung/repository.js:2058`, `urlaubSaisieFest.js:54` | Une opération Urlaubskonto rejouée ne s'applique pas deux fois. | non | — | `src/modules/verwaltung/__tests__/p43-urlaub-op-id.test.js` |
| 4 | `lohn:einstellungen` | **`ein`** | `src/lib/lohnEinstellungenWirkung.js:30` ; `einstellungen/repository.js:27` ; lu par `lnOptimierung.js:106` (minijob.grenze), `:187` (fz.ganzeSchicht), `lohn.js:137` (stichtag.ausfallOhneZuschlaegeAb), `lohn.js:445` (vma.ln.satz/schwelle), `lohn/logic.js:1814` + `mindestGrund.js:40` (mindest.tagMinuten) | Onglet Einstellungen ; une version « gültig ab » ≤ mois remplace la constante. Sans version saisie : calcul identique. | selon les données (seulement si une version existe dans `state:lohneinstellungen`) | une version saisie pour un réglage relié, gültig ab ≤ mois témoin | `src/modules/lohn/einstellungen/__tests__/lohnein-wirkung.test.js`, `lohnein-t1.test.jsx`, `src/modules/lohn/__tests__/p49-lm/p49-lm-wirkung.test.js` |
| 4 | `lohn:urlaub_mindest_teilzeit` | — | **lue nulle part** | — | — | — | aucun banc |
| 4 | `zeit:ist_hinweis_strikt` | `an` | `src/modules/zeitbefund/maIstHinweis.js:29` | Phrase de pause MA. | non | — | `src/modules/zeitbefund/__tests__/t42-p57-ist-hinweis-strikt.test.js` |

## n°5 · P66 (V3) — 2 familles SERVEUR

| n° | clé | EIN | lue à 852d1a0f0e | ce qui change AN | montant change | condition | banc |
|---|---|---|---|---|---|---|---|
| 5 | `eigen_zeile` (+ `eigen_zeile.<grundschluessel>`) | **`ein`** | `supabase/migrations/20261110120000_ma_eigen_schreiben_nur_eigene_zeile.sql:77-84` (`app_state_eigen_zeile_an`) | Le MA écrit sa ligne seule ; plus de collision avec la ligne d'un autre. | non | 2 MA qui écrivent en même temps | `src/__tests__/sans-collision/sc1-ma-eigene-zeile-pglite.test.js`, `sc1-client-pglite.test.js` |
| 5 | `eigen_eintrag` (+ `.state:fuelreq` / `:antraege` / `:sonstige_antraege`) | **`ein`** | `supabase/migrations/20261111102000_lot_b_ma_eigen_schreiben_je_eintrag.sql:96` | Écriture par entrée ; PT409 nommé si le morceau a changé. | non | 2 envois du même MA | `src/__tests__/lot-b-1111/lb-ma-je-eintrag-pglite.test.js`, `lb-client-pglite.test.js` |

## n°54 · P47/A11 (V4) — 1 clé + geste de droits

| n° | clé | EIN | lue à 852d1a0f0e | ce qui change AN | montant change | condition | banc |
|---|---|---|---|---|---|---|---|
| 54 | `lohn:teamleiter_lesen` | `an` | client `src/lib/roles.js:570` (menu `lohnauto`, `lohnmonat`, `lohn`, `loehne`) ; serveur `supabase/migrations/20261113433690_a11_teamleiter_lohn_lesen.sql:54` (lu **seulement quand le fichier est rejoué**) | Teamleiter LIT la paie (3 droits de lecture). Aucune écriture. | non | profil Teamleiter | `src/__tests__/p47-1114/teamleiter-lohn-lesen.test.js`, `src/__tests__/t42-sql/a11-teamleiter-lohn-lesen-pglite.test.js`, `a12-matrice-b4-pglite.test.js` |

---

## (a) Clés absentes, non lues, ou mal nommées à 852d1a0f0e

1. **`lohn:urlaub_mindest_teilzeit`** (n°4, P54 b) : 0 occurrence dans src, supabase et docs. Rien ne la lit. L'allumer ne fait rien. À retirer du n°4 (ou attendre l'entrée de P54 b).
2. **`kv_spiegel.azkeinstellungen`** (n°4, P26) : ce n'est PAS une clé `read_from`. Le serveur lit `app_config` ligne `key = 'kv_spiegel'`, entrée `"azkeinstellungen"` = `"an"` (`20261026230000_kv_spiegel_grundlage.sql:100` ; la fiche le dit aussi). Le geste modèle du n°4 (`read_from || {"kv_spiegel.azkeinstellungen":…}`) laisserait le miroir ÉTEINT, sans erreur. Il faut aussi `select public.kv_spiegel_angleichen('azkeinstellungen', true)` avant (fiche).
3. **`schreib_zeile.azkeinstellungen`** (n°4) : lue (`backendFlag.js:318`, valeur `"ein"`), mais sans fiche et sans ligne ETAT-CIBLE. Le n°4 dit « voir migration » : la valeur est `"ein"`, pas `"an"`.
4. **`lohn:teamleiter_lesen`** (n°54) : côté serveur, la clé seule ne fait RIEN. Il faut AUSSI les 3 droits de lecture : rejeu de 433690 OU écran des droits, UN seul des deux (voir point 4, écran conseillé) (`:37-40`, `:58`). Sans rejeu : le menu s'ouvre (roles.js) mais les lectures serveur restent refusées.
5. Valeurs `"ein"` (pas `"an"`) dans ces dossiers : `lohn.abzug_folgemonat`, `lohn_grundlage_ausgleich`, `lohn.abschluss_journal_nur_anfuegen`, `stunden_ohne_plan_write`, `lohn:einstellungen`, `schreib_zeile.azkeinstellungen`, `eigen_zeile*`, `eigen_eintrag*`. Les corrections de TRAIN-43.txt n'en citent que 2 de ce périmètre (`lohn.abzug_folgemonat`, `lohn_grundlage_ausgleich`) ; les 6 autres manquent au registre (les dossiers les donnent, sauf `stunden_ohne_plan_write` et `schreib_zeile…` = « voir fiche / migration »).
6. Comptes : n°3 a **33** clés (13 + 7 + 6 + 7), pas 32. Toutes sont lues.

## (b) Fiche ou commentaire qui contredit le code

1. **`zeit:zf_mineurs` — OUI, elle est dans le n°4 (P17, V3).** Fiche `docs/schalter/zeit-zf-mineurs.md:10` : « Hors de ce lot : ZF-m2 (`lohn/nachweis.js`) ». Code : `src/modules/lohn/nachweis.js:1174` lit la clé (via `zfMineursAn`, `lohnSchalter1114.js:29`) et paie un Krank sur un week-end planifié. Effet de PAIE non décrit par la fiche, et **aucun banc ZF-m2** (les 4 bancs disent « ZF-m2 hors lot »). Le dossier n°4 la classe « C » écran seul : faux, elle est dans le mois témoin.
2. **`lohn:einstellungen`** (n°4) : la fiche dit « relié : A9 seul ; F1 en attente ; A14, A15 à relier ». À 852d1a0f0e, le code lit déjà F1 `minijob.grenze` (`lnOptimierung.js:106`), A14 `mindest.tagMinuten` (`logic.js:1814`, `mindestGrund.js:40`), A15 `vma.ln.*` (`lohn.js:445`) et `stichtag.ausfallOhneZuschlaegeAb` (`lohn.js:137`). Plus de lignes de paie bougent que la fiche ne le dit (si des versions existent).
3. **`lohn:teamleiter_lesen`** (n°54) : le commentaire de la migration 433690 (`:41-42`) dit que l'écran n'ouvre pas encore les vues lohn ; `roles.js:570` les ouvre (la fiche, elle, est juste).
4. **`lohn:feiertag_stundengenau`** (n°2) : le dossier n°2 dit « monte (+) ». Le code (`lnOptimierung.js:187`) va dans les DEUX sens (une nuit qui commence un férié et finit un jour normal BAISSE). La fiche (table `:14`) montre les cas ; le dossier simplifie à tort. Et rien ne bouge avant le 01.12.2026.
5. ETAT-CIBLE.json : clés lues par une migration mais **sans ligne** : `zeit:ist_person_zuordnen` (433120:96), `kv_spiegel.azkeinstellungen`, `schreib_zeile.azkeinstellungen`. (Le dossier n°4 l'avait vu pour 2 sur 3.)
6. Dossier n°3 « 2 clés sans banc » (`lohn:nachweis_feiertag_vertrag_am`, `lohn:nachweis_verlauf_feiertage_berechnet`) : à 852d1a0f0e un banc existe, `src/modules/lohn/__tests__/lohn1-n1-n2-feiertag-vertrag-und-verlauf.test.js`, qui les nomme par leurs constantes (pas par le texte de la clé). Signalement à fermer.
7. Les bancs du groupe ② (mineurs) forcent les 7 clés ENSEMBLE (`lohnMineureAlleSetzen(true)`) : aucun ne prouve une clé seule. `wartezeit`, `buero_fixgehalt`, `grundlohn_je_satz`, `vertrag_verlauf`, `pruefassistent` n'ont aucun banc qui les nomme.

## (c) Paires qui s'influencent → ordre d'allumage

1. `lohn:abrechnung_nur_lohn` (n°1, V3) **avant** `zeitbefund:abrechnung_ohne_sid` (n°3, V4) : la garde d'écriture du décompte d'abord, puis le décompte qui atteint la paie. L'ordre des vagues le respecte.
2. `lohn:bestaetigt_ein_richter` (n°2, V3) **avant** le paquet D14 (V4) : PLAN-1 § 4.3 ; respecté.
3. `lohn:feiertag_stundengenau` (n°2) **avant** `lohn:einstellungen` (n°4) : la branche FZ (`lnOptimierung.js:187`) n'entre que si le réglage `fz.ganzeSchicht` est vrai ; une version « false » sous `lohn:einstellungen` rend #210 muet. Allumer #210, faire le témoin de décembre, PUIS `lohn:einstellungen` (après D4). Même chose pour `lohn:minijob_baustelle_mindest` (#211) : `mindest.tagMinuten` réglé change le plancher.
4. `lohn:minuten_seit_basis_berlin` (⑦, n°3 ③) **avant** `lohn:entscheide_1111_uhrzeit` (C, n°3 ④) : sous C, ⑦ est court-circuité (`lohn.js:1405`, « la décision C passe devant ») pour les jours ≥ 01.10. Allumer C d'abord cacherait l'effet de ⑦.
5. `lohn:algo_okt_1114` (n°4, V3) × C et ⑦ (n°3, V4) : `algo_okt` fait passer la DATE à `netMinutes` pour le Büro (`buero.js:236`). Avec la date, C et ⑦ touchent aussi les heures Büro de la nuit du 25.10. Au témoin V4 d'octobre, l'écart Büro de cette nuit vient de C (et ⑦), pas de `algo_okt`.
6. `lohn:nachweis_eigene_zeilen_1114` (n°4, V3) puis `lohn:grundlohn_je_satz` (n°3 ②, V4) : les deux redécoupent la ligne Grundlohn du Nachweis. Au témoin V4, lire les lignes par taux en sachant que le Grundlohn ne porte déjà plus que les Einsätze. Totaux inchangés dans les deux cas.
7. `zeit:zf_mineurs` (n°4) et `lohn:algo_okt_1114` (n°4) agissent dans la MÊME fonction `jeTag` (`nachweis.js:1165-1171`) : une à la fois, sinon l'écart Krank-week-end et l'écart Schulung-week-end se mélangent.
8. `lohn:urlaub_kuerzung_ausblenden` puis `lohn:urlaub_kuerzung_entscheidung` (n°4) : sous Entscheidung AN, Ausblenden ne compte plus (`AbwesenheitHinweise.jsx:25`). Entscheidung seulement après D1 ; puis rejouer GF-05 (433790).
9. `lohn:sperre_failclosed` et `lohn:buero_ueberlappung_server` **avant** `buero:monat_uebernehmen_sammel` (n°4) : l'envoi groupé reprend ces deux gardes.
10. `stunden_ohne_plan_write` **avant** `eigen_zeile` **avant** `eigen_eintrag` (n°4 → n°5) ; 433300 et 433120 posés avant.
11. `kv_spiegel` (ligne `kv_spiegel`) **avant** `schreib_zeile.azkeinstellungen` **avant** `lies_zeile.azkeinstellungen` (hors dossier) — 433680 `:25`.
12. `lohn:teamleiter_lesen` : poser la clé PUIS donner les 3 droits par l'écran (pas de rejeu de 433690, voir point 4) ; la vue `loehne` dépend aussi de `rollen:loehne_nur_saetze_lesen` (hors dossier).
13. `lohn:vertragwechsel_rueckwirkend` et `lohn:vertrag_verlauf_nachtrag` écrivent le Verlauf du contrat ; `nachweis_feiertag_vertrag_am`, `nachweis_zuschlag_vertrag_tag`, `wochenstunden_vertrag_am`, `wartezeit_krank_baustelle` le LISENT. Ne pas faire de geste d'écriture de Verlauf pendant le témoin de ces lecteurs.

## (d) Clés qui ne changent AUCUN montant (hors mois témoin : contrôle d'écran, de droit ou de refus)

- Verrous / gardes d'écriture : `lohn:abrechnung_nur_lohn`, `buero:alter_monat_sperre`, `lohn.abzug_folgemonat` (montant seulement après un geste humain), `lohn:azk_vormonat_monat_zu`, `lohn:abzug_verfuegbar_altformat`, `lohn:vertrag_verlauf_nachtrag`, `lohn:entscheide_1111_beginn_ende`, `lohn.abschluss_journal_nur_anfuegen`, `lohn:buero_ueberlappung_server`, `lohn:sperre_failclosed`, `urlaub:op_id_einmal`, `lohn:vertragwechsel_rueckwirkend` (sur données en place), `zeit:ist_person_zuordnen` (montant seulement après un geste).
- Droits : `stunden_ohne_plan_write`, `verlauf:austritt_satz_maske`, `lohn:teamleiter_lesen`, `eigen_zeile*`, `eigen_eintrag*`.
- Stockage : `kv_spiegel.azkeinstellungen`, `schreib_zeile.azkeinstellungen`.
- Affichage / présentation (total identique) : `lohn:nachweis_pause_gelebt`, `lohn:nachweis_pdf_azk_folgemonat`, `lohn:grundlohn_je_satz`, `lohn:nachweis_eigene_zeilen_1114`, `lohn_grundlage_ausgleich` (aligne un écran, la paie ne bouge pas), `lohn:brutto_hinweis`, `lohn:monat_geteilt`, `lohn:segment_merken`, `lohn:buero_satz_ein_ort`, `buero:datev_vermerk_monat`, `buero:monat_uebernehmen_sammel`, `lohn:export_gesamt_csv`, `lohn:pruefassistent_mineurs`, `lohn:buero_einsatz_rueckfrage_1114`, `zeit:ist_hinweis_strikt`, `zeit:nachmeldung_reklamation`, `abwesenheit:resturlaub_spalte`, `urlaub:kontojahr_anzeige`.
- Cloches : `lohn:glocken_nur_lohn`, `durchfuehrung:krank_zurueck_melden`, `antraege:gespraech_glocke`.
- Jours de congé (pas d'euros dans le mois) : `lohn:urlaub_kuerzung_entscheidung`, `lohn:urlaub_kuerzung_ausblenden`, `urlaub:jahreswechsel_18h`, `urlaub:uebertrag_verfall_waechter`.
- Hors paie (LN / Statistik) : `lohn:lnw_zuschlaege_wie_paie`, `lohn:lnw_bis_2400`, `lohn:rentabilitaet_wie_paie` (centimes en Statistik seulement).
- Sans effet nulle part : `lohn:urlaub_mindest_teilzeit`.
- Effet nul dans un mois témoin de décembre 2026 : B `azk_konto`, D `vma999_okt`, E `werkstudent_okt` (Stichtage seuls) ; nul en novembre ET décembre : `lohn:nachweis_pause_gelebt`, C `uhrzeit`, `lohn:minuten_seit_basis_berlin` (nuit d'octobre seulement) ; nul en 2026 : `lohn:nachweis_verlauf_feiertage_berechnet`.

**Clés qui changent un montant (le cœur du mois témoin, 26)** : #210, #211, #209, #212 ; `nachweis_feiertag_unbezahlte_schicht`, `nachweis_zuschlag_vertrag_tag`, `nachweis_feiertag_vertrag_am`, `urlaubsentgelt_nur_bezahlt`, `wochenstunden_vertrag_am`, `buero_kondition_datiert`, `abrechnung_ohne_sid`, `ist_folgt_person` ; `wartezeit_krank_baustelle`, `uez_je_tag`, `buero_fixgehalt_unbezahlt` ; `netminutes_24h_null`, `minuten_seit_basis_berlin` (hors Berlin) ; A, B, C, D, E, F ; `zeit:zf_mineurs` (ZF-m2), `lohn:algo_okt_1114`, `lohn:einstellungen` (si versions), plus `nachweis_verlauf_feiertage_berechnet` dès 2027.

PROCHAINE ÉTAPE : paiea39-r relit ; CTRL reporte les retraits 1-4 dans sa liste par vague ; M4 fait les deux mois témoins au staging par l'app, jamais par SQL.

## ÉCART NOMMÉ de `eigen_zeile` et `eigen_eintrag` (maîtres) pour les mois témoins — M5, 08:30Z (M4 9ckt : eigen_zeile en dernier de la V3, avec son écart nommé)
Lu sur le gel 4672bbf22b : 20261110120000_ma_eigen_schreiben_nur_eigene_zeile.sql, l.69-84 (interrupteur) et l.88-110 (porte).
- L'interrupteur : `app_state_eigen_zeile_an(p_key)` lit d'abord `eigen_zeile.<grundschluessel>`, puis le MAÎTRE `eigen_zeile`. Allumer le maître touche donc TOUTE clé qui a une spec « eigen » sans entrée propre. C'est l'effet large relevé par CTRL.
- La porte : `app_state_eigen_schreiben_zeile` ne change le comportement QUE dans un cas. La version de la clé a bougé entre la lecture et l'écriture (un autre écrivain est passé). La part de CE compte est alors comparée, et l'écriture se fait sur sa propre ligne au lieu d'un conflit. Sans écrivain simultané, c'est l'ancienne porte, telle quelle (l.101-107).
- ÉCART ATTENDU DANS LES 2 MOIS TÉMOINS (octobre rouvert et décembre, calcul par l'app sur les données déjà enregistrées) : **AUCUN**. Les totaux, chaque lohnart et chaque ligne du Nachweis sont identiques AUS et AN, à l'octet. La clé ne change pas le calcul : elle change seulement la façon d'ÉCRIRE quand deux comptes écrivent en même temps.
- Donc : un mois témoin qui bouge après `eigen_zeile` ou `eigen_eintrag` = écart NON NOMMÉ = retour de la V3 (M4 coql).
- Le vrai effet s'observe ailleurs : 2 MA qui écrivent en même temps leur ligne d'heures au staging. AUS : le second reçoit un conflit (version). AN : chacun garde sa ligne. Bancs : src/__tests__/sans-collision/sc1-ma-eigene-zeile-pglite.test.js, sc1-client-pglite.test.js.

## PRÉCISION V4.t (14:55Z, M5, par le banc V4T-V6T-A)
- `lohn:nachweis_feiertag_unbezahlte_schicht` et `lohn:nachweis_feiertag_vertrag_am` changent AUSSI le Lohn-Monat (Brutto), pas seulement le Nachweis : même ligne Feiertag, même sens.
- La colonne « montant » de ces 2 clés se lit donc « oui (Nachweis ET Lohn-Monat) ».
- Ce n'est pas un écart nouveau, seulement sa portée exacte. Relu par paiea39-r.

## PRÉCISION #209 É1 (16:10Z, M5, banc V3T-209.md)
- `lohn:bestaetigt_ein_richter`, cas É1 (conf2 avec aktuelleVersion ≠ v) :
  - avec « nur bestätigt » VRAI (la Konfig du staging), le Brutto du Lohn-Monat NE BOUGE PAS, car la paie refusait déjà la Schicht. Les heures du NACHWEIS BAISSENT (il rejoint la paie) ;
  - avec « nur bestätigt » FAUX, le Brutto BAISSE aussi.
- Cas É4 : le Brutto MONTE, comme écrit. Le sens était nommé ; la condition est précisée ici.


## PRÉCISION V4.tb (M5, 16.11.2026 ~17:08Z, après le mois témoin réel de M6)
- `lohn:buero_fixgehalt_unbezahlt` a DEUX formes, toutes deux nommées par la clé :
  1. **apparition** : sur la ligne Büro de TOUTE personne en Fixgehalt (`modus: "fix"`), le champ `fixgehalt` (base du retrait) apparaît. C'est un nombre, recopié de la Kondition (buero.js l.951, gel 4672bbf22b). Le payé (`betrag`) ne bouge pas. Aucun écran, PDF ni export ne lit ce champ : seul le retrait le lit (l.1305-1306).
  2. **baisse** : seulement s'il y a un jour ouvré non payé dans le mois (ligne 3 du tableau).
  Témoin réel oct. et déc. 2026 : forme 1, 1 personne, 1 champ par mois. V4T-V6T-A la donnait NON EXERCÉE : la forme 1 manquait à ma prévision. Ce n'est pas un écart non nommé.
- C (`entscheide_1111_uhrzeit`), nuit du 24→25.10 : la perte nette par Schicht est de −60 min, ou de −45 min quand la Pause descend d'un palier avec la durée (9 Schichten réelles : 7 × −60, 2 × −45). Sens inchangé : baisse.
