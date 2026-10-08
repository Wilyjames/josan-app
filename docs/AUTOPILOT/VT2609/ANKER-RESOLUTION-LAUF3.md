# Ancres du Drehbuch v3, résolution partielle (08.10.2026, agent ANCRES)

Ce document rend compte du travail fait sur `docs/AUTOPILOT/VT2609/DREHBUCH-ANKER-VORSCHLAEGE.json` (138 ancres proposées) et sur les 52 fonctions sans ancre au registre que le concept du LAUF 3 signalait.

## Méthode

Pour chaque ancre proposée, recherche dans le code de l'app (`src`, hors `__tests__`) d'un `data-anker`, `data-testid`, `id` ou classe propre au composant qui porte le même sens, en acceptant les variantes point/tiret (`assistent-befehl` et `assistent.befehl` sont la même ancre écrite deux façons). Jamais un libellé seul. Une ancre n'est écrite sur un geste que si la correspondance est prouvée par une ligne de fichier précise ; sinon le geste reste à `ankerVorschlag`, pour ne pas créer de FAUX COUVERT (l'oracle de ce lauf veut ce chiffre à zéro).

## Ancres résolues et écrites sur les gestes (28 noms, 53 gestes touchés)

| Ancre proposée | Ancre réelle | Preuve |
|---|---|---|
| assistent-befehl | assistent.befehl | src/modules/assistent/components/AuftragKarte.jsx:52 |
| assistent-heute | assistent.heute | src/modules/assistent/components/HeuteReiter.jsx:60 |
| ma-abweichung | ma.abweichung | src/modules/audit/components/MaAbweichungMelden.jsx:139 |
| nk-massnahme | nk.massnahme | src/modules/audit/components/NkRegister.jsx:345 |
| nk-wirksamkeit | nk.wirksamkeit | src/modules/audit/components/NkRegister.jsx:321,324 |
| datencenter-dossiers | datencenter.dossiers | src/modules/datencenter/components/DatencenterDossiers.jsx:43 |
| datencenter-fiche | datencenter.fiche | src/modules/datencenter/components/DokumentFiche.jsx:26,32 |
| erfahrung-karte | erfahrung.karte | src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:290,303 |
| bilanz | bilanz | src/modules/smart/components/BilanzSchirm.jsx:39,46 |
| datencenter-nachweis-paket | datencenter.nachweis-paket | src/modules/datencenter/anker.js:13 |
| kraftstoff-meine-woche, kraftstoff-verbrauch-woche | kraftstoff.meine-woche | src/modules/kraftstoff/components/VerbrauchMeineWoche.jsx:44 |
| akte | akte.schirm | src/modules/phasec/anker.js:86 |
| lage | lage.schirm | src/modules/smart/anker.js:22 |
| tutorial | tutorial.start | src/modules/tutorial/TutorialStart.jsx:94 |
| navigation | nav.faden | src/modules/navigation/NavFaden.jsx:22 |
| navigation.link | nav.link-kopieren | src/modules/navigation/NavFaden.jsx:48 |
| nav-lupe | schale-suche, nav.favorit, nav.tasten | src/components/GlobalSearch.jsx:95 ; NavFaden.jsx:41 ; Tastenblatt.jsx:26 |
| glocke | schale-glocke | src/modules/notifications/components/NotificationBell.jsx:180 |
| kasten.loeschen | kasten.zeile-loeschen, kasten.baustelle-loeschen | src/legacy/App.jsx:9659,9662 |
| wochenplan.zusatz | wochenplan.zelle.zusatz | src/legacy/App.jsx:9986 |
| planungsassistent.ersatz | planung.ersatz | src/modules/einsatzsteuerung/components/PlanungsPanel.jsx:352-355 |
| unterkunft-uebersicht | unterkunft.seg-uebersicht | src/modules/unterkunft/components/UnterkunftBereich.jsx:298 |
| buero-kalender | buero-erfassung-kalender | src/modules/lohn/components/BueroTab.jsx:542-543 |
| neue-version | dokument.neue-version | src/modules/dateien/components/DokumentAnsicht.jsx:1001 |
| unterkunft-zahlung | unterkunft.haeuser.karte.zahlung | src/modules/unterkunft/components/UnterkunftHaeuser.jsx:595 |
| unterkunft.entfernung | unterkunft-entscheidung.fall.entfernung | src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:761 |
| datencenter-blicke-suche | datencenter.suche.volltext | src/modules/datencenter/anker.js:50 |
| lohn-monat | classe `.lm-det` | src/modules/lohn/components/LohnBereich.jsx:1195 ; src/legacy/App.jsx:13518,13624,16165,16233,16237 (convention déjà citée au concept §7 : « le détail du dernier homme se reconnaît par tr.lm-det ») |

Ces anchors ont été écrits dans le champ `anker` des gestes concernés de `DREHBUCH-14-TAGE.json`, et retirés de `ankerVorschlag`. Le registre P5 (`src/diagnose/schirme-nach-abbildung.json`) a été régénéré par `scripts/v10/register-schirme-p5.mjs` : aucun changement, parce que ces ancres viennent toutes de sources que ce registre lit déjà (`phasec/anker.js`, `smart/anker.js`, `datencenter/anker.js`…). Le banc `schirme-nach-abbildung.test.js` n'a pas été rejoué par vitest : un verrou de suite était posé (`suite-kette14.start` sans `.exit`, clause « pas de banc pendant la chaîne »), donc aucun vitest n'a tourné dans cette session.

## Ancres confirmées ABSENTES de l'app (3 cas précis, à poser par la coordination)

| Ancre proposée | Constat | Où la poser |
|---|---|---|
| authgate | `src/AuthGate.jsx` ne porte aucun `data-anker`, `data-testid` ni `id`, sur tout le fichier | À la coordination. Mémoire : AuthGate a déjà été converti une fois malgré un refus écrit ailleurs (08.10) ; ne pas le retoucher sans ordre explicite. |
| master-monat-oeffnen | `src/modules/abschluss/components/MonatsAbschluss.jsx` ne porte aucune ancre sur ses 522 lignes | Bouton « Monat wieder öffnen » ligne 420-421, bouton de confirmation « Öffnen » ligne 432-433 |
| datencenter-zu-klaeren | Aucune entrée « klaeren » dans `src/modules/datencenter/anker.js` (DC_BLICK_ANKER, DC_PAKET_ANKER, DC_PAKET_TOR) | Écran de clarification du Datencenter non identifié ; à localiser par la coordination, peut vivre sous un autre module que celui attendu |

## Un cas à part : push (T13 ⑨)

Le geste mesure la réception d'une notification push sur l'appareil AU TEMPS RÉEL, hors de l'horloge de test : ce n'est pas un élément d'écran mais un événement du système d'exploitation. Les seules ancres du module sont `push.aktiv` et `push.aktivieren` (`src/modules/notifications/components/PushOptIn.jsx:76,98`), qui couvrent l'opt-in, pas la réception. Écrire une de ces deux ancres sur ce geste créerait une fausse preuve ; je propose de rendre ce geste à une lecture par PROCESS nommé plutôt qu'à une ancre, décision à confirmer par la coordination.

## Le cas « navg.* » : 17 propositions, un mécanisme trouvé, pas d'ancre assignée

Les 17 propositions `navg.bestaetigungen`, `navg.datencenter`, `navg.defizit`, `navg.finanzen`, `navg.kosten`, `navg.loehne`, `navg.lohn`, `navg.lohnauto`, `navg.material`, `navg.monat`, `navg.plan`, `navg.projekte`, `navg.quartal`, `navg.rentab`, `navg.stamm`, `navg.ueberwachung`, `navg.unbest` nomment des ITEMS du menu principal. Le mécanisme réel existe : `src/legacy/App.jsx:5202-5221`, chaque groupe de menu (`NAVG`, défini ligne 3351) porte un `data-anker` dynamique `"menue-gruppe-"+grp`, où `grp` est le nom du groupe (`KOMMUNIKATION`, `PERSONAL & KOSTEN`, `STATISTIK`…). Mais plusieurs items vivent dans le même groupe (`bestaetigungen` et `kosten` sont tous deux dans `PERSONAL & KOSTEN`), et au moins deux écrans portent le même libellé « Bestätigungen » sous deux ids différents (`unbest` dans `KOMMUNIKATION`, `bestaetigungen` dans `PERSONAL & KOSTEN`). Assigner moi-même une ancre de GROUPE à un geste qui vise un ITEM précis risquerait un faux couvert. Je rends donc le mécanisme à la coordination sans écrire ces 17 ancres.

## Ce qui reste non tranché, faute de temps dans cette session (93 noms)

Le détail complet (candidats trouvés mais non retenus par prudence, ou aucun candidat) est dans `docs/AUTOPILOT/VT2609/ANKER-RESOLUTION-LAUF3.json`, clé `non_tranches_par_manque_de_temps`. Ce ne sont pas tous des trous : plusieurs ont un candidat plausible (score 40 à 50 dans ma recherche, donc pas assez sûr pour écrire sans relire le geste et l'écran un par un) ; d'autres n'ont encore reçu aucune recherche fine. Aucune invention n'a été faite : mieux vaut un `ankerVorschlag` qui reste qu'une ancre fausse qui compterait comme couverte.

## Les 52 fonctions sans ancre au registre (mesure inchangée)

`deckung-plan.mjs` rapportait avant et après ce travail le même chiffre : « 52 sans ancre au registre (sur 687 fonctions couvertes) », « 0 faux couvert(s) possible(s) ». Ce chiffre vient de `src/diagnose/seiten-abdeckung.json` (le registre des FONCTIONS), un fichier distinct des gestes du Drehbuch que j'ai traités : écrire `anker` sur un geste ne modifie pas l'ancre d'une fonction du registre. Je n'ai pas eu le temps dans cette session de descendre dans cette seconde liste (52 fonctions) ; `deckung-plan.mjs` a été relancé et `DECKUNG-PLAN-LAUF-3.json` régénéré, mais sans y toucher spécifiquement.
