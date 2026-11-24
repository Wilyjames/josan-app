# T3 · Étape D « fonctions vivantes » — remplaçants, Übergabe, échéances

Agent T3 · lecture seule du worktree `/home/user/tb-wt` (sha 20d67e1975). Aucun fichier du dépôt touché, aucune base, aucun réseau. Exemples : noms de démo du module (Anna, Ben, Carla, David — `demo.js:107-113`) ou « Person A/B ». Tout lien Abwesenheit/Urlaub ci-dessous est **soumis au OUI M3**.

---

## 1. Ce qui existe dans le code (preuves)

### 1.1 Le modèle Stufe A
| Élément | Où | Ce qu'il fait / ne fait pas |
|---|---|---|
| Table des affectations | `supabase/migrations/20261124210000_tagesbericht_basis.sql:93-107` | `profil_id, funktion_id, art ∈ {haupt, vertretung}, gueltig_ab, gueltig_bis, archiviert_am`. **Pas** de rang de remplaçant, **pas** de contrainte d'exclusion : deux `haupt` simultanés sur une fonction sont possibles, rien ne l'empêche. **Pas** de `korrekturen` (contrairement aux jours, l.142). |
| Tâches écrivables un jour | `…basis.sql:274-289` `tagesbericht_themen_am` | Toutes les tâches des fonctions où la personne est `haupt` **ou `vertretung`** en vigueur ce jour — **sans condition d'absence du titulaire**. |
| Garde d'écriture | `…basis.sql:487-491` | Tâche hors de ses fonctions → 42501, sauf si une entrée existe déjà ce jour (le passé reste corrigeable). |
| Date future refusée | `…basis.sql:432-434` | `p_datum > heute` → 22023. **Conséquence D : une absence prévue ne peut pas être annoncée d'avance par le statut du jour.** |
| `vertretung_aktiv` | `…basis.sql:380-390` | Pour le lecteur `v_wer`, la liste `{funktion_id, datum}` des jours où un `haupt` (autre que lui) de la fonction qu'il remplace a un jour au statut `urlaub/krank/frei`, dans le recouvrement des deux affectations. **Ni statut, ni identité du titulaire ne sortent.** |
| Lecture du rapport | `…basis.sql:334-348` | Un compte bureau ne lit que le sien ; `leitung` (= `sonder.vollzugriff`, l.263) lit tout. |
| Référentiel | `…basis.sql:721-737` | Op `zuordnung` : upsert par id ; `on conflict do update` **réécrit** `profil_id`, `funktion_id`, `art`, dates (l.735-737) sans garder l'ancienne valeur. Contrôle : `role = 'disposition'` (l.729) mais **pas** `aktiv`. Aucune date bornée : rétroactivité libre. |
| Client : tâches du jour | `src/modules/tagesbericht/logic.js:180-224` `themenAmTag` | `haupt` en vigueur ; `vertretung` **seulement** les jours de `vertretung_aktiv` (l.190-194) ; + tâches ayant une entrée. Le contrat le dit : `docs/tagesbericht/VERTRAG-STUFE-A.md:57-60`. |
| Client : affichage | `components/TagEditor.jsx:132, 316-324` | Bloc de fonction avec mention « Vertretung ». Aucune donnée du titulaire n'est affichée. |
| Übergabe datée | `src/modules/tagesbericht/stammOps.js:177-204` `funktionUebergeben` | Ferme le `haupt` de A la veille de `ab`, ouvre `haupt` de B à `ab` (jusqu'à la fin prévue de l'ancienne), ferme la `vertretung` de B, option `vonWirdVertretung` (A devient remplaçant à `ab`). Une ligne qui commence à `ab` ou après est **archivée** (`schliessen`, l.135-140). Pur : rend des ops pour `tagesbericht_stamm_schreiben`. |
| Écran GF | `components/StammEditor.jsx:285-306` | Formulaire « Funktion übergeben » : Funktion, von, an, ab, case « Die bisherige Person wird Vertretung » cochée par défaut (l.289). Aperçu « Was sich ändert » : `stammOps.js:289-340` `aenderungenText`. |
| Autres gestes datés | `stammOps.js:160-176` | `themaBeenden`, `zuordnungBeenden`. |
| Soll | `logic.js:239-251` | `sollTage` filtre par `inZuordnung` (haupt **ou** vertretung). Une affectation posée rétroactivement crée donc des jours « offen » rétroactifs (`tagStatusKlasse`, l.395). |
| Constante « privée » | `konstanten.js:29-31` | `STATUS_PRIVAT = ["krank"]` — **jamais importée** (grep : seule définition). Code mort ; la protection n'est pas là. |
| Démo | `demo.js:236-260` | Rejoue la même règle (`STATUS_OHNE_BERICHT`, l.244) que le serveur. |
| Banc | `__tests__/tagesbericht-basis-pglite.test.js:338-352` | Cas ⑨ : `vertretung_aktiv` rend fonction+date, `JSON.stringify` du résultat ne contient ni `krank` ni `frei` (l.344). |

### 1.2 Le motif est-il protégé ? — Verdict
**Oui, par projection serveur, pour la Stufe A.** La protection est à `…basis.sql:381` : `jsonb_build_object('funktion_id', z.funktion_id, 'datum', g.datum)` — le statut est filtré (l.386) mais jamais projeté, l'identité `h.profil_id` non plus. Le banc la verrouille (`pglite.test.js:344`). Le client n'a jamais le statut d'autrui (`tagesbericht_lesen` ne rend que `v_wer`, l.346-347 ; `tagesbericht_team` est `leitung` seule, l.592).

Où ça **fuirait ou pourrait fuir** :
1. **Inférence par le moment** : `vertretung_aktiv` n'apparaît qu'une fois que le titulaire a écrit son statut, ce qu'il ne peut faire que le jour même ou après (l.432). Un « zu vertreten » qui surgit le matin ou rétroactivement suggère « krank » ; une semaine entière suggère « urlaub ». Faible, mais réel.
2. **Notes libres** (étape D) : une Übergabe-Notiz ou un texte d'entrée peut contenir le motif. Aucun filtre possible : règle d'écran + rappel.
3. **Cloches / push** (étape D) : si un texte de notification reprenait le statut. À interdire par contrat (voir §2.6).
4. **`STATUS_PRIVAT` mort** (`konstanten.js:31`) : laisse croire à une garde client qui n'existe pas ; un futur écran pourrait l'ignorer. À brancher dans un banc (§5) ou à retirer du contrat.
5. **GF** : voit `krank` dans le Team-Cockpit (`…basis.sql:612`) — voulu, mais c'est une donnée de santé (art. 9 DSGVO) → T8.

### 1.3 Ce que l'app sait déjà des absences (lecture, concept seulement)
- `src/modules/abwesenheit/logic.js:1-30` : liste Urlaub / Krank / Abwesend / Nicht verfügbar ; barème importé de `lohn/nachweis.js` (`KATEGORIE_VORRANG`) ; `antragInKraft`, `antragDecktTag` de `zeitbefund/adapter.js` — **le** juge « un Antrag accordé couvre-t-il ce jour ? ».
- `src/modules/abwesenheit/deckung.js:1-25` : règle « Schicht couverte par une absence accordée » (Krank accordé → couvert ; Urlaub → couvert sauf Freigabe Einsatzleitung refusée/ouverte).
- Les Anträge sont rattachés à une **fiche Mitarbeiter** (`maId`, nom), pas à un profil. Un compte bureau ne porte une fiche que s'il a `profiles.mitarbeiter_id` (`supabase/migrations/20261113433300_lot_l_stunden_eigene_fiche_wie_mitarbeiter.sql:10-15`) — **pas tous**.
- `dispoteam` : « abwesend » y est un état de **présence en ligne** (`dispoteam/components/TeamAvatar.jsx:4,18`), pas une absence RH. Ne pas confondre.
- Échéances existantes : `koordination/logic.js:192-197` `massgeblicheFrist` (la Frist opposable d'une Aufgabe), `istUeberfaellig` (l.261) ; `todo/teamAufgabe.js` (Aufgabe attribuée). Aucune récurrence trouvée (grep `wiederkehr|turnus|intervall` : 0 dans todo/pflichten).

### 1.4 Trous constatés (le point de départ de D)
- **T-1 · La vertretung n'apparaît pas le jour où elle sert.** Le titulaire en congé n'ouvre pas l'app pour écrire « Urlaub » ; il ne peut pas l'écrire d'avance (l.432). Donc `vertretung_aktiv` est en pratique **vide le jour même** et ne se remplit qu'au retour (rétroactivement, `nachgetragen` si > 7 j). Le client cachant les tâches hors `vertretung_aktiv` (`logic.js:190-194`), **le remplaçant ne voit pas la fonction le jour où il la tient**.
- **T-2 · Serveur et client divergent** : le serveur permet au remplaçant d'écrire la fonction **tous** les jours de sa période (`…basis.sql:285-287`), le client ne l'affiche que les jours actifs. Sans danger (serveur plus large), mais à trancher.
- **T-3 · Plusieurs remplaçants** : tous reçoivent le même `vertretung_aktiv` ; aucun ordre, aucun « je prends ».
- **T-4 · Fonction sans titulaire** : la jointure `h.art = 'haupt'` (l.383) ne trouve rien → jamais de `vertretung_aktiv` → fonction orpheline, invisible des remplaçants, non signalée à la GF.
- **T-5 · Titulaire désactivé** : son affectation reste ouverte, il n'écrit plus de jours → fonction silencieusement découverte. `stamm_schreiben` n'exige pas `aktiv` (l.729).
- **T-6 · Deux `haupt`** : si l'un est absent, `vertretung_aktiv` s'ouvre même si l'autre est présent.
- **T-7 · Histoire des affectations** : un upsert peut changer la personne d'une ligne existante (l.735) — « qui tenait la fonction le 3 mars ? » devient faux, sans trace.
- **T-8 · Rien ne passe de main en main** : ni note, ni points ouverts, ni accusé ; le titulaire de retour ne sait pas ce que le remplaçant a fait (règle « personne ne lit le rapport d'un collègue »).
- **T-9 · Jour de passation** : A a écrit sur la fonction le jour `ab` avant que la GF ne passe l'Übergabe datée du jour même → ses entrées restent corrigeables (l.487-491) mais il ne peut plus ajouter de tâche de la fonction ce jour-là ; et s'il devient remplaçant (`vonWirdVertretung`), le client ne lui montre la fonction que si B est absent.

---

## 2. Le concept de l'axe D

Principe : **une fonction a, chaque jour, exactement un porteur effectif ou elle est « ungedeckt »**, et ce porteur est calculé, jamais saisi jour par jour. Le motif d'une absence n'est **stocké nulle part dans les objets de D** : pas de colonne = pas de fuite.

### 2.1 L'absence d'une fonction : le « Vertretungsfenster »
- Objet neuf : une **fenêtre d'absence** d'une personne, `von`–`bis` (bis vide = « bis auf Weiteres »), **sans motif**. Elle peut être **future** (contrairement au jour, l.432).
- Qui la pose : la personne elle-même (« Ich bin abwesend ») ou la `leitung` pour quiconque (appel du matin « je suis malade »). Le remplaçant ne la pose jamais pour un autre.
- Sources de « titulaire absent tel jour », par ordre de force :
  1. fenêtre (selbst / leitung) ;
  2. statut du jour `urlaub/krank/frei` (règle actuelle, conservée : rattrape l'oubli) ;
  3. **[soumis au OUI M3]** absence **accordée** du module Abwesenheit, pour un compte bureau qui porte `profiles.mitarbeiter_id`, lue par le juge existant `antragDecktTag` — en lecture seule, jamais recopiée avec sa catégorie, seulement « couvert / pas couvert ».
- La fenêtre ne remplit **pas** le statut du jour du titulaire. Au retour, ses jours de fenêtre sans statut s'affichent « abwesend laut Vertretungsplan — Status wählen » ; la règle Soll de la v6 (`logic.js:245-251`) ne change pas.
- Refus : `bis < von` (22023) ; fenêtre qui chevauche une autre fenêtre de la même personne → fusion proposée, pas de doublon ; fenêtre de plus de 400 jours → 22023 ; fenêtre posée par un compte bureau pour un autre → 42501.

### 2.2 Plusieurs remplaçants : ordre et chevauchements
- `vertretung` reçoit un **rang** (1, 2, 3…). Deux remplaçants de même rang = refus à l'enregistrement (« Rang schon vergeben »).
- **Porteur effectif** d'une fonction `f` le jour `d` (logique pure, une seule fonction, partagée client/serveur/démo) :
  1. le(s) `haupt` en vigueur et présent(s) → la fonction est tenue, aucun remplaçant n'est appelé ;
  2. sinon le remplaçant de plus petit rang en vigueur, **actif**, **lui-même présent** ce jour ;
  3. sinon **« ungedeckt »** → signal à la GF.
- Deux `haupt` (T-6) : la fonction n'est « zu vertreten » que si **tous** les `haupt` sont absents. Recommandation : interdire deux `haupt` qui se chevauchent sauf case explicite « geteilte Funktion » (question 3).
- Chaînes : A remplace B et B remplace A, tous deux absents → les deux fonctions passent au rang 2 ou « ungedeckt ». Un même remplaçant peut porter plusieurs fonctions le même jour ; la GF voit la charge (§3).
- Les remplaçants de rang > effectif ne reçoivent **aucune** invite ; le serveur leur laisse le droit d'écrire (T-2, comportement actuel conservé), le client leur montre la fonction repliée « Vertretung (nicht dran) ». Question 2.
- « Übernehmen » : le remplaçant effectif peut, en un geste, se déclarer indisponible (« Kann nicht vertreten ») → passe au rang suivant, sans motif, journalisé.

### 2.3 Übergabe : deux natures, un même objet
| | Übergabe **dauerhaft** (changement de titulaire) | Übergabe **Vertretung** (fenêtre) |
|---|---|---|
| Déclencheur | GF, `funktionUebergeben` (existe) | fenêtre d'absence |
| Destinataire | le nouveau `haupt` | le porteur effectif au 1er jour (recalculé s'il change) |
| Contenu | note + points ouverts + échéances de la période | idem |
| Fin | accusé du repreneur | « Rückgabe » au retour |

Contenu d'une Übergabe : `notiz` (≤ 4000), `offene_punkte` = liste `{thema_id, text, frist?}`, plus **automatiquement** les échéances (§2.4) qui tombent dans la période. Le titulaire l'écrit (brouillon possible avant la fenêtre) ; la GF peut l'écrire à sa place (absence imprévue).
- **Accusé** : bouton « Gelesen und übernommen » → `quittiert_am`, `quittiert_von`. Non quittée au 2e jour ouvré de la période → la GF le voit (pas le titulaire absent). Un point ouvert peut être quitté un par un (« erledigt » / « bleibt offen »).
- **Rückgabe** (fin de fenêtre) : le remplaçant écrit une **Rückgabe-Notiz** explicite (même forme). Le titulaire de retour lit l'Übergabe, la Rückgabe et l'état des points ouverts — **pas** les entrées du rapport du remplaçant (garde-fou « personne ne lit le rapport d'un collègue », concept v6 §2). Variante soumise au propriétaire : montrer au titulaire les seuls champs *Erledigt* du remplaçant sur les tâches de la fonction pendant la fenêtre (question 1).
- Écran : la note porte un rappel fixe « Bitte keinen Grund der Abwesenheit angeben. » Le remplaçant ne voit jamais `von_profil` comme « krank/urlaub », seulement « Übergabe von Person A ».
- Immuable une fois quittée ; une correction ajoute une version (`korrekturen`, même doctrine que les jours, `…basis.sql:142`).

### 2.4 Échéances par tâche (Fristen)
- Une tâche (`thema`) peut porter des règles d'échéance : `einmalig` (date), `woechentlich` (jour de semaine), `monatlich` (jour n, ou n-ième Werktag, ou dernier Werktag), `jaehrlich` (jour/mois) ; `vorlauf_tage` (affichée N jours avant) ; `gueltig_ab/bis` (comme les tâches).
- Les **occurrences ne sont pas stockées** : calcul pur (`fristenAm(thema, von, bis, feiertage)`). Seule l'exécution l'est : `{frist_id, faellig_am, erledigt_am, erledigt_von}`.
- Échéance sur week-end ou férié RP → **Werktag précédent** (règle par défaut ; question 4 si la GF veut « suivant »). Le calendrier férié est celui déjà utilisé par `sollTage`/`istFeiertag` (`logic.js:245-251, 410`).
- **Responsable** d'une occurrence = porteur effectif de la fonction **le jour d'échéance** (§2.2), donc automatiquement le remplaçant si la fenêtre la couvre. Si la fenêtre couvre seulement le `vorlauf`, l'occurrence apparaît chez les deux (titulaire : « fällig während deiner Abwesenheit » → à mettre dans l'Übergabe).
- Affichage : dans « Mein Tagesbericht › Tag », en tête du bloc de fonction, « Fällig heute / in 3 Tagen / überfällig » ; cocher = « erledigt » (sans texte obligatoire ; le texte reste dans *Erledigt*).
- Pas de doublon avec le module Aufgaben (`koordination`/`todo`) : une Frist de D est une **routine de fonction** (récurrente, attachée à la tâche du classeur), une Aufgabe est un objet ponctuel avec porteur et statut (`massgeblicheFrist`). Pont futur vers C (réserve KW) : une occurrence non faite au jour J devient un point ouvert proposé (T2).
- Refus : règle inconnue, jour 31 sur `monatlich` → accepté = dernier jour du mois (dit à l'écran), `vorlauf_tage` > 60 → 22023.

### 2.5 Cas limites
| Cas | Règle |
|---|---|
| **Titulaire qui part** (départ, compte inactif) | Un compte qui devient inactif avec une affectation `haupt` ouverte : la GF voit « Funktion ohne aktive:n Inhaber:in » dès le lendemain ; les jours suivants, porteur effectif = remplaçant rang 1 (le titulaire inactif compte comme absent). L'Übergabe dauerhaft reste un geste GF (`funktionUebergeben`), jamais automatique. Le serveur refuse désormais une **nouvelle** affectation pour un compte inactif. |
| **Fonction sans titulaire** | Permise (poste vacant) ; porteur effectif = rang 1 tous les jours ouvrés, comme une fenêtre permanente ; sans remplaçant → « ungedeckt » permanent, tuile rouge à la GF. Corrige T-4. |
| **Jour de passation `ab`** | B est porteur dès `ab` 00:00 (Berlin). A garde ses entrées du jour `ab` corrigeables (règle l.487-491). L'Übergabe porte la date `ab` ; elle s'affiche chez B dès sa création, même avant `ab` (préparation). Si l'Übergabe est passée **le jour même** après qu'A a écrit : A voit sa fonction du jour en lecture seule « übergeben an Person B ab heute », B voit les entrées d'A ? **non** (rapport d'un collègue) — il voit l'Übergabe-Notiz. Recommandation à la GF dans l'écran : « Übergabe am Folgetag beginnen lassen » proposé par défaut si A a déjà écrit aujourd'hui. |
| **Rétroactivité** | Toute affectation, fenêtre ou Übergabe dont la date est < heute : l'aperçu « Was sich ändert » (`stammOps.js:298`) liste en plus **les jours qui deviennent Soll/offen** et les jours qui perdent des tâches. Au-delà de 7 jours en arrière : case « rückwirkend bestätigen » obligatoire, trace `rueckwirkend: true`. Les entrées déjà écrites ne bougent jamais (règle l.487-491). Une fenêtre rétroactive ne crée **aucune** obligation pour le remplaçant (pas de « offen » rétroactif chez lui) : la Soll d'un remplaçant n'est jamais élargie par D. |
| **Histoire des affectations** (T-7) | Le serveur refuse de changer `profil_id`/`funktion_id` d'une ligne existante (on clôt et on en ouvre une, comme `funktionUebergeben`) ; tout autre changement garde l'ancienne valeur (`korrekturen`). |
| Remplaçant lui-même absent | Rang suivant ; tous absents → ungedeckt. |
| Fenêtre « bis auf Weiteres » | Le remplaçant voit « zu vertreten ab 12.01., Ende offen » quel que soit le motif (urlaub planifié sans fin connue existe aussi) ; la GF est relancée au 10e jour ouvré pour poser une fin. |
| Titulaire écrit quand même pendant sa fenêtre | Permis ; la fenêtre n'est pas raccourcie automatiquement ; un bandeau lui propose « Abwesenheit hier beenden ». |
| Statut du jour contredit la fenêtre (statut `buero` dans la fenêtre) | La fenêtre gagne pour le porteur effectif ; la GF voit le conflit. |

### 2.6 Règle de non-fuite (contrat D, testable)
1. Aucun objet D ne contient de motif (pas de colonne, pas de clé JSON).
2. Ce que reçoit un remplaçant pour une fonction : `funktion_id`, dates, `zu_vertreten: true`, rang effectif, Übergabe (texte écrit par un humain), échéances. **Jamais** : statut d'un autre, `quelle` de la fenêtre (selbst/leitung/tag/abwesenheit — `quelle=tag` ou une création le jour même trahirait krank), date de création de la fenêtre.
3. Libellé d'écran unique : « Funktion zu vertreten » — jamais « krank », « Urlaub », « abwesend wegen ».
4. Notifications : texte fixe « Du vertrittst ab {Datum} die Funktion {Name}. » ; aucun champ dynamique autre que fonction et date.
5. Banc : un test pour chaque RPC lue par un compte bureau : `JSON.stringify(rendu)` ne contient aucun des `STATUS_OHNE_BERICHT` d'un autre profil, ni `quelle`, ni l'id du titulaire (même gabarit que `pglite.test.js:344`). `STATUS_PRIVAT` est soit branché dans ce banc, soit retiré.
6. Risque résiduel accepté et écrit dans l'information DSGVO : l'inférence par le moment (§1.2-1).

---

## 3. Ce que voit chaque rôle

**Personne de bureau (titulaire)** — dans « Mein Tagesbericht » :
- carte « Meine Vertretung » : bouton « Abwesenheit eintragen » (von, bis, *aucun champ motif*), liste de ses fenêtres, qui la remplace par fonction (« Abrechnung → Person B (1.) »), « Übergabe schreiben » (note + points ouverts pré-remplis des échéances de la période), état « gelesen am … » ;
- au retour : bandeau « Rückgabe von Person B lesen », points restés ouverts ; jours de fenêtre sans statut à compléter.

**Remplaçant** :
- Tag : bloc de fonction « Abrechnung — Funktion zu vertreten » (remplace la mention « Vertretung », `TagEditor.jsx:323`) avec l'Übergabe en tête, bouton « Gelesen und übernommen », échéances du jour ;
- KW/Monat : bande discrète sur les jours « zu vertreten » (sans couleur d'absence) ;
- annonce à l'avance : « Ab 12.01. vertrittst du Abrechnung » dès la création d'une fenêtre future ;
- « Kann nicht vertreten » (sans motif) ; à la fin : « Rückgabe schreiben ».
- Ne voit **jamais** : statut, motif, source, date de pose de la fenêtre, rapport du titulaire.

**GF / Administrator** (`sonder.vollzugriff`, aucun droit neuf) :
- « Vertretungsplan » (Team-Kalender, nouvelle couche) : matrice Funktion × Tag : tenu / zu vertreten durch X / **ungedeckt** ; charge par personne (nombre de fonctions portées) ;
- alertes : fonction sans titulaire, titulaire inactif, ungedeckt à venir (14 jours), Übergabe non quittée, fenêtre sans fin depuis 10 jours ouvrés ;
- pose une fenêtre pour quiconque, écrit une Übergabe à la place, règle les rangs dans le référentiel, voit la `quelle` d'une fenêtre ; le motif, il le lit **ailleurs** (statut du jour, ou Abwesenheit) — pas dans D ;
- référentiel : rangs, Fristen par tâche, Übergabe dauerhaft (existe) avec aperçu rétroactif.

**Mitarbeiter** : rien (`tagesbericht_konto`, `…basis.sql:264-266`).

---

## 4. Données et serveur (proposition, rien n'est posé)

Migration additive `…_tagesbericht_d_vertretung` (+ inverse), mêmes règles que le lot 1 : RLS activée sans policy, tout revoké, `tabellen_klassen`, jamais de DELETE, `korrekturen`.

| Objet | Colonnes |
|---|---|
| `tagesbericht_zuordnungen` + `rang smallint` | null pour `haupt`, ≥ 1 pour `vertretung` ; index unique partiel `(funktion_id, rang) where art='vertretung' and archiviert_am is null` **à tester contre les recouvrements de dates** (sinon contrainte d'exclusion `daterange` — btree_gist à vérifier en prod, sinon contrôle dans la RPC) ; + `korrekturen jsonb` |
| `tagesbericht_fenster` | `id, profil_id, von date, bis date null, quelle text ('selbst','leitung')` *(quelle lisible par la leitung seule)*, `version`, `erstellt_von`, `archiviert_am`, `korrekturen` — **aucune colonne motif** |
| `tagesbericht_uebergaben` | `id, funktion_id, art ('dauerhaft','vertretung'), fenster_id null, von_profil, an_profil null (= porteur effectif calculé), ab, bis, notiz, offene_punkte jsonb, quittiert_am, quittiert_von, rueckgabe_notiz, rueckgabe_am, version, korrekturen, archiviert_am` |
| `tagesbericht_fristen` | `id, thema_id, regel jsonb ({art, tag, n, monat}), vorlauf_tage, gueltig_ab, gueltig_bis, archiviert_am` |
| `tagesbericht_frist_erledigt` | `frist_id, faellig_am, erledigt_am, erledigt_von` ; unique `(frist_id, faellig_am)` |

Fonctions :
- `tagesbericht_abwesend_am(profil, datum) → bool` (interne, service_role) : fenêtre ∪ statut du jour ∪ inactif ∪ **[OUI M3]** Antrag accordé via fiche.
- `tagesbericht_traeger(funktion, von, bis) → (datum, profil, rang | 'ungedeckt')` (interne) : la règle §2.2, une seule écriture SQL ; jumelle pure dans `logic.js` pour la démo et les bancs (même doctrine « une règle, une fois » que `deckung.js`).
- `tagesbericht_lesen` : `vertretung_aktiv` reçoit `rang` et se calcule par `tagesbericht_traeger` (compatible : la forme `{funktion_id, datum}` reste, champs ajoutés) ; + `uebergaben` (celles où il est destinataire ou auteur) ; + `fristen` des tâches qu'il voit.
- RPC neuves : `tagesbericht_fenster_schreiben(fenster, version)` (soi ; leitung pour tous ; future permise), `tagesbericht_uebergabe_schreiben(u, version)`, `tagesbericht_uebergabe_quittieren(id, punkte)`, `tagesbericht_kann_nicht(funktion, datum)`, `tagesbericht_frist_erledigen(frist_id, faellig_am)`, `tagesbericht_vertretungsplan(von, bis)` (leitung).
- `tagesbericht_stamm_schreiben` : ops `zuordnung` + `rang`, refus de changer personne/fonction d'une ligne, refus d'un compte inactif pour une affectation **neuve** ; op `frist`.
- Droit d'écriture du remplaçant (`themen_am`) : **inchangé** (aucune régression ; décision T-2 en question 2).
- Tout derrière `tagesbericht:vertretung` (en plus de `tagesbericht:modul`) : clé absente → RPC D refusent 42501, `tagesbericht_lesen` rend `vertretung_aktiv` **comme en Stufe A**.

---

## 5. Clé et découpage en lots

Clé : `read_from["tagesbericht:vertretung"] = "an"` (absente = AUS = Stufe A exacte). Sous-clé éventuelle `tagesbericht:vertretung_abwesenheit` pour le pont Abwesenheit, **posée seulement après le OUI M3**.

| Lot | Contenu | Banc |
|---|---|---|
| D1 · serveur | migration additive + inverse : rang, korrekturen des zuordnungen, fenêtres, `abwesend_am`, `traeger`, `vertretung_aktiv` v2, RPC fenêtre/kann_nicht/plan ; refus T-5/T-7 | PGlite : rangs, chaînes, deux haupt, sans titulaire, inactif, jour `ab`, rétroactif, **non-fuite** (§2.6-5), clé AUS = résultat identique à la Stufe A |
| D2 · logique + démo | `traegerAm`, `fristenAm`, `themenAmTag` v2 (bloc « zu vertreten », bloc replié rang > 1), aperçu rétroactif dans `aenderungenText` | bancs purs, démo avec une fenêtre future, une fonction ungedeckt |
| D3 · écrans | carte « Meine Vertretung », bloc « zu vertreten », Vertretungsplan GF, alertes | captures `?demo=` ; banc d'écran : aucun libellé de statut d'autrui dans le DOM du remplaçant |
| D4 · Übergabe | table + RPC Übergabe/quittieren/Rückgabe, écrans | PGlite + écran |
| D5 · Fristen | tables + op `frist` + RPC erledigen + affichage | bancs purs (fériés RP, fin de mois) |
| D6 · pont Abwesenheit | **soumis au OUI M3** ; lecture seule via `antragDecktTag`, comptes avec fiche seulement | banc : catégorie jamais projetée |

D1→D2→D3 indispensables (corrigent T-1/T-3/T-4/T-5) ; D4, D5, D6 indépendants entre eux.

---

## 6. Risques et OUI M3

| Risque | Mesure |
|---|---|
| Fuite du motif par note libre | rappel fixe à l'écran ; aucune autre mesure possible (pas de filtre de texte) ; dit dans l'information DSGVO |
| Inférence par le moment de création | ne jamais transmettre `quelle` ni date de pose ; accepté et documenté |
| Donnée de santé chez la GF (`krank`, déjà en Stufe A) | finalité et durée à fixer avec T8 ; D n'ajoute aucun motif |
| Charge invisible (un remplaçant porte 3 fonctions) | charge par personne dans le Vertretungsplan |
| Rétroactivité qui crée des « offen » | aperçu chiffré + case « rückwirkend bestätigen » ; Soll du remplaçant jamais élargie |
| Contrainte d'exclusion (btree_gist) absente en prod | contrôle dans la RPC à défaut ; à vérifier en lecture avant D1 |
| Divergence de règle client/serveur (comme T-2 aujourd'hui) | une règle `traeger` en SQL, une jumelle pure testée sur les **mêmes** cas |
| Cloches en trop | une seule notification par fenêtre et par remplaçant effectif ; lien T2 (« moins de cloches ») |

**Soumis au OUI M3 (écrit)** :
1. Lien Abwesenheit → fenêtre (D6), lecture seule, « couvert / pas couvert », sans catégorie, comptes bureau à fiche seulement.
2. Toute idée de préremplir le **statut** du jour du titulaire (Urlaub/Krank) depuis Abwesenheit — c'est le lien (a) de la v6 §2, pas D.
3. Aucun lien paie/Urlaub-Konto : une fenêtre ne décompte aucun jour de congé et n'est pas une demande de congé (texte d'écran : « Das ist kein Urlaubsantrag »).

---

## 7. Liens avec les autres axes
- **T1 Team Dispo** : « passer une tâche à un collègue » (étape B) ≠ vertretung : B transfère **un point**, D transfère **une fonction sur une période**. L'Übergabe-Notiz peut ouvrir un fil Team Dispo ; la cloche D passe par le même canal.
- **T2 réserve KW** : occurrences de Fristen non faites et points ouverts d'Übergabe = signaux de la réserve ; le propriétaire d'un signal d'une fonction = porteur effectif (`traeger`) — fournir la fonction à T2.
- **T4 objectifs** : objectifs attachés à la fonction ou à la personne ? Si à la fonction, ils suivent l'Übergabe dauerhaft ; jamais transférés pour une fenêtre.
- **T5 saisie éclair / Josan** : « Ich bin morgen nicht da » → proposition de fenêtre (jamais de motif demandé) ; brouillon d'Übergabe à partir du *Geplant* des derniers jours **du titulaire lui-même**.
- **T6 chaînes / apprentissage** : rangs = chaîne de suppléance ; Fristen récurrentes = routines apprenables.
- **T7 carte d'intégration** : points d'entrée : `abwesenheit` (D6, OUI M3), `koordination` (Frist ≠ Aufgabe), `notifications`, `dispoteam` (présence ≠ absence).
- **T8 serveur / DSGVO** : non-fuite §2.6, durée de conservation des fenêtres et Übergaben, donnée de santé chez la GF, btree_gist.
- **T9 expérience par rôle** : écrans du §3 ; libellé unique « Funktion zu vertreten ».
- **T10 relecture Stufe A** : T-1 (vertretung invisible le jour même), T-2 (client/serveur), T-4/T-5/T-6/T-7, `STATUS_PRIVAT` mort (`konstanten.js:31`), `stamm_schreiben` sans contrôle `aktiv` (l.729) — à vérifier par T10 ; T-1 mérite peut-être un correctif dès la Stufe A (question 5).

---

## 8. Questions pour le propriétaire (5)
1. Au retour, le titulaire voit-il **seulement** l'Übergabe et la Rückgabe-Notiz écrites exprès (recommandé), ou aussi les *Erledigt* du remplaçant sur les tâches de sa fonction pendant l'absence ?
2. Un remplaçant **non appelé** (rang 2, titulaire présent) peut-il quand même écrire sur la fonction (comportement serveur actuel), ou la fonction lui est-elle fermée hors de ses jours « zu vertreten » ?
3. Une fonction peut-elle avoir **deux titulaires** en même temps (fonction partagée), ou l'interdit-on ?
4. Échéance qui tombe un week-end ou un férié : **Werktag précédent** (recommandé) ou suivant ?
5. Le trou T-1 (le remplaçant ne voit pas la fonction le jour où il la tient, faute d'absence annonçable d'avance) : le corrige-t-on **dès la Stufe A** (petite fenêtre d'absence sans motif) ou attend-on l'étape D ?
