# concept:v2_echte_daten_1217 — V2 · les écrans sur les DONNÉES RÉELLES (plan 1217, fenêtre V2-RACCORD, concept 16.7)

**Clé** : `read_from["concept:v2_echte_daten_1217"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/anschluss/schalter.js` (`v2EchteDatenAn`, `datenWahl`). Aucune migration, aucune écriture,
aucune lecture réseau de plus : le lecteur `anschlussLesen` (`src/modules/v2/anschluss/lesen.js`) reçoit l'état que l'app
a DÉJÀ chargé (Wochenplan, Stammdaten, Qualifikationen, Abwesenheiten, Fuhrpark, Unterkünfte, Material, Vertretungsplan,
Zwilling-Katalog) et le rend au format du kern (CONTRAT §2), avec l'état de lecture de chaque source.

**Profil** : wie die V2-Bildschirme, die rechnen (Lage, Wochenplan, Dossier, Vergleich, Krise), nur lesend.

**Rückweg** : clé absente ou ≠ "an" → `datenWahl` rend la copie fictive et n'appelle jamais le lecteur réel : les écrans
V2 sont identiques à l'octet (bandeau « alle Daten erfunden »).

## Ce que fait la clé
- AN : les écrans V2 (Lage, Wochenplan, Dossier, Vergleich, Krise) calculent sur les données réelles, en lecture seule.
- Chaque source obligatoire « nicht gelesen » → verdict « zu bestätigen · Daten fehlen: … » (`mitDatenstand`), jamais « bereit ».
- Lecteur réel en échec : la copie fictive revient avec `echt: false` et la raison (le bandeau « erfunden » reste).

## Raccordement des écrans (V2-RACCORD LOT 4)
- Le relais du Wochenplan (`v2/ansicht/planHost.jsx`, ligne existante complétée) dépose l'état que l'app lui passe déjà
  (weeks, Stammdaten, verf, antraege, qualis, semaine affichée) dans `v2/anschluss/appStand.js` — clé AUS : rien.
- Lage (`useV2Verdikte`), Wochenplan (`EchtWochenplan`), Dossier 17.2 (`EchtDossier` : personnes planifiées deux fois au
  même moment), Vergleich (`EchtVergleich` : P0 plan lu, P1 + Verstärkung fictive par poste ouvert, Kosten « nicht gemessen »)
  et Krise (`EchtKrise`) basculent par `datenWahl` ; le bandeau « Kopie » devient l'état des sources (`QuellenBand`).
- Les juges de la maison (Qualifikationen, Abwesenheiten) tirent la paie : non injectés, ces sources restent
  « nicht gelesen » → aucun verdict réel n'est « bereit » ; Fahrzeug, Unterkunft, Material, Büro, Katalog : non lus, dit à l'écran.

Paie : rien lu (ni woche.js, ni lohn*, ni vertretungQuelle.js ; banc `anschluss-lesen-1217.test.js`). Aucun message, aucune affectation.

## Juges sans paie (V2-RACCORD LOT 4b)
- `src/modules/v2/anschluss/juges/` : `qualifikationAm`, `abwesendAm` (oui/non, jamais le motif), `inSchulungAm`, écrits à partir des
  données déjà passées au relais (state:qualis, state:antraege) avec les briques pures de la maison ; donnée manquante →
  « nicht gelesen ». Injectés dans la lecture réelle (`RICHTER_OHNE_LOHN`) : Qualifikationen et Abwesenheiten deviennent « gelesen ».
- Cas d'équivalence (attendus explicites) : `juges/__tests__/_faelle.js` (22 Qualifikationen, 24 Abwesenheiten, 9 Schulungen) —
  à rejouer contre les juges de la maison par la fenêtre autorisée à lire la paie. Table des titres recopiée, gardée contre la source.
- « bereit » reste impossible : le moteur personal compte aussi « Mitarbeiter-Dokumente » (juge `maPlanbar`) et « Schulungen »
  (données non tenues par l'hôte du plan) ; le bandeau et la Krise le disent.
- Relais partiel (LOT 4b, partie 3 ; décision de la coordination : lecture dédiée côté anschluss) : Fuhrpark, Material,
  Unterkünfte (state:fuhrpark, state:material, state:unterkunft) par la porte storage EXISTANTE (lib/storage.js `sGet`) et le
  Zwilling-Katalog (file de zwillingRegler/stand.js), chargés à la demande par `anschluss/QuellenBand.jsx` (`zusatzAnstossen`)
  et lus par `anschluss/zusatz.js` (porte injectée : les modules .js de la V2 restent sans paie), au plus une fois par 5 minutes,
  déposés par `appStandTeilMelden`. Aucune ligne dans les hôtes. Clé AUS : rien chargé, rien lu. Vertretungsplan (Büro) : non lu
  (sa source passe par la paie). Ces sources apparaissent « gelesen » ; les verdicts restent ceux du moteur personal.
## Convergence des consommateurs (V2-RACCORD LOT 6, concept 16.1–16.2, 16.7)
- UN calcul par version de l'état et par jour (`lauf`, `src/modules/v2/anschluss/echt.js`, cache borné à 4) : écrans,
  Mein Zwilling · Meine Signale (clé concept:v2_signale_1218, tous profils, Terrain compris) et Josan (clé
  concept:v2_assistent_1218) lisent la même population et le même calcul ; les ids de verdict sont les mêmes partout.
  Hypothèse : l'app ne mute pas son état en place (une nouvelle version = un nouvel objet, comme React l'exige).
- Enveloppe commune `v2Lage` (`anschluss/lage.js`) : date de référence, fenêtre, sources manquantes, variante,
  identifiant de calcul (`rechnungsId` de la base lue ; un résultat d'une base plus ancienne ne vaut plus).
- Un filtre d'affichage (`fuerBaustelle`) agit après le calcul de la semaine entière : il ne libère rien.
- Registre `VERBRAUCHER` : porte et lecture de chaque consommateur. Selbstständigkeit garde sa propre trace (autonomie,
  pas le modèle personal) : id de dossier commun seulement quand la trace serveur le portera.

## Calcul et performance (V2-RACCORD LOT 7, concept 16.4)
- Calcul par étapes (`anschluss/rechnen.js`) : premier résultat (Lage), chaque Doppelbelegung, Vergleich P1, Krise ; la main
  est rendue entre deux étapes ; progression « n von m · … » ; « Abbrechen » → Teilergebnis qualifié (« … nicht gerechnet »),
  « Weiter rechnen » reprend ; demande plus récente → l'ancienne est « veraltet » et ignorée ; durée de chaque étape.
- Écrans : semaine ≤ 40 Schichten → calcul direct (comme au LOT 4) ; au-delà, Dossier 17.2, Vergleich et Krise montrent la
  bande de progression (`anschluss/Fortschritt.jsx`). Les dérivés (Doppelbelegungen, P1) sont gardés une fois par calcul.
- Mesure p50/p95 : `node scripts/v2-mess/messen.mjs` → docs/v2-1217/perf/MESSUNG-16-4.md (GÉNÉRÉ ; états inventés
  `anschluss/mess/grosseWelt.js`). Limite mesurée : le pas « Plan prüfen » d'une semaine pleine bloque ~0,8–1,2 s d'un tenant
  (cible 300 ms non atteinte) ; prochain levier : Worker ou recalcul des seuls objets modifiés (16.8).

## Dossier personnel et Schulungen (V2-RACCORD LOT 4c)
- `anschluss/juges/dokumente.js` `maPlanbarOhneLohn` : la règle locale de `maPlanbar` (verwaltung/logic.js) réécrite sans paie —
  par type (un exemplaire valable ET contrôlé suffit), Bestand avant 04.08.2026, régimes nur_abgelaufen / auch_fehlend, case
  « streng » par fonction (plansperre.je_funktion), exemption Pflicht Bahnarzt/Psycho (Helfer, BAE, SAS), enveloppe Sipo⇒425 de la
  maison (`sipoPlanbarBauen`). Briques pures importées ; le reste recopié et gardé par une EMPREINTE des fonctions sources
  (une modification de verwaltung/logic.js ou plansperreFunktion.js fait rougir le banc). 32 cas d'équivalence :
  `juges/__tests__/_dokumente-faelle.js` (D01–D32 ; D29 dépend du fuseau, comme la maison).
- Relais : state:verwaltung (dokumentTypen, schulungen ; maDokumente SEULEMENT si les pièces médicales sont visibles au profil —
  sinon l'ancien juge demande au serveur : ici la source reste « nicht gelesen »). Lecture des données : même porte storage.
- Effet : avec Wochenplan, Stammdaten, Qualifikationen, Abwesenheiten, Dokumente et Schulungen lus, un verdict réel peut être
  « bereit » (la Schicht complète, titrée, disponible, sans conflit).

## Correctif de couverture sur le chemin réel (V2-RACCORD LOT 4d)
- `hotfix:abdeckung_1214` (AN en prod) est appliqué par la lecture réelle (`echt.js` `lauf` → `anschlussLesen({ abdeckungAn })`),
  la clé lue par la carte read_from déjà chargée (lib/schalterKarte.js), aucune ligne dans les hôtes. La clé entre dans la clé du cache.
- `anschluss/juges/abdeckung.js` : `scheinLage` (ja : registre OU Prüfung valable et contrôlée au dossier ; abgelaufen : titre expiré
  sans Prüfung ; offen : rien → « zu bestätigen ») et `nurNichtGeprueft`, réécrits sans paie ; empreinte de lib/hotfixAbdeckung1214.js.
  Cas : `juges/__tests__/abdeckung-1218.test.js` (S01–S16, N01–N06). AUS : la règle d'avant, bit pour bit.

## Filtre de droits avant tout écran (V2-RACCORD LOT 4e)
- Écart relevé par ÉTUDE-V2-1 (E1-278, E1-054, E1-377) et ÉTUDE-V2-2 : `propagation/sichtbarkeit.js verdiktFuer` n'était appelé
  par aucun écran réel. Désormais TOUT ce que `lauf` / `v2Lage` rendent passe par `anschluss/sicht.js` avant un humain : Lage,
  Wochenplan, Dossier 17.2, Vergleich, Krise, bande des sources, Josan (`assistent.js`), Meine Signale (`signaleTor.js`).
  Selbst et Stadt ne lisent pas `lauf` ; un lecteur nouveau doit passer par cette porte (banc : liste fermée `LAUF_LESER`).
- Règle : les droits du Verlauf, par domaine (`verlauf_domaene_recht`, migration 20261029180400, recopiée et vérifiée ligne
  à ligne) jugés sur la table `role_permissions` que l'app a lue (lib/rechteSpeicher.js), pour le profil courant
  (lib/akteurKarte.js). `plan` ouvre les verdicts, personnes, lieux et chiffres du plan ; `antraege` dit qu'une personne est
  indisponible (jamais pourquoi) ; `verwaltung` / `personalakte` ce que dit la Personalakte ; sinon « nicht einsetzbar ».
  Pour tous, GF comprise : aucun montant de paie, aucun motif d'absence (la ligne part entière), aucun champ d'argent.
- Sans profil ou sans table lue : rien n'est montré (« Rechte nicht gelesen »), jamais le standard du code. Ce filtre n'a pas
  de clé : il ne s'éteint pas ; les écrans eux-mêmes restent derrière leurs clés AUS (AUS : app identique à l'octet).
- Banc `anschluss/__tests__/sicht-1218.test.js` : un cas par profil (Mitarbeiter, Teamleiter, Einsatzleiter, Verwaltung,
  Lohn, GF, Statistiker) sur la semaine réelle inventée ; ce qu'il voit et ce qu'il ne voit pas.

## Tous les domaines sur le chemin réel (V2-RACCORD LOT 4f, ÉTUDE-V2-1 lot A / R5)
- `echt.js lauf` appelle `szenario/gesamt.js gesamtPruefen` (personnel + véhicules + lits + matériel sur le même calendrier)
  au lieu de `personalPruefen` seul (`anschluss/gesamtEcht.js`). Sans autre source, le résultat est celui d'avant, verdict par
  verdict (banc). Le Büro est jugé à part, par fonction et par jour (`ressourcen/buero.js bueroPruefen`) : ce n'est pas une Schicht.
- Le besoin vient de ce que l'app a ENREGISTRÉ, jamais d'une supposition :
  Fahrzeug = une Zuordnung du Fuhrpark ce jour-là à une personne inscrite dans la Schicht ; Unterkunft = une maison active
  rattachée à la Baustelle (un lit par personne de l'équipe, la nuit du jour, règle V1 « Diese Woche prüfen ») ; Material =
  les lignes de matériel du Kasten pour ce jour (`materialVerlauf`) ; Büro = le Vertretungsplan projeté, s'il est déposé.
- « Nur Personal geprüft » est remplacé, Schicht par Schicht, par « Geprüft: … · nicht geprüft: Domaine (raison) » ; la
  phrase « nicht geprüft » disparaît seulement quand la source est lue ET le besoin enregistré. La bande des sources dit, pour
  la semaine, « Fahrzeug: n von m Schichten geprüft (raison) … » (calculé, jamais écrit en dur).
- Lecture J−1 / J+1 : les Schichten des bords comptent (repos, doublons, stock) ; seules celles de la semaine sont montrées.
- V1 à côté : `wochePruefen` (Machbarkeit) sur la même semaine, une ligne par Schicht (« V1 (Machbarkeit): Lücke · 1 offen »
  ou « kein offener Posten ») et le résumé ; sans l'outil : « nicht gelesen ».
- Même id partout (l'id du verdict personnel) : Lage, Wochenplan, Dossier, Vergleich P0 et P1 (P1 recalculé sur tous les
  domaines : une Verstärkung de personnel n'apporte pas de matériel), Krise. Tout passe par `sicht.js` : le détail d'un domaine
  (« Fahrzeug: … », « Unterkunft: … », « Material: … ») suit le droit du Verlauf de CE domaine (sinon « nicht freigegeben ») ;
  le Büro, le domaine verwaltung.
- Outils des métiers (`anschluss/werkzeugTor.js`) : fuhrpark/logic, fahrgemeinschaft/logic, material/logic,
  unterkunft/entscheidung, einsatzsteuerung/wochePruefen tirent la paie par leur graphe ; la V2 ne les importe pas. Les écrans
  les chargent à la demande (`QuellenBand.jsx zusatzAnstossen`, clé AN) et les déposent ; outil absent = « nicht gelesen ».

## Hors des écrans V2 : le Planspiel (E5) et tout autre appelant (confirmation écrite, LOT 4f)
Oui, le relais permet de passer Fuhrpark, Unterkünfte, Material, Vertretungsplan et Katalog au lecteur. Trois façons :
1. **Sans le relais (recommandé pour une simulation)** : les fonctions de calcul prennent l'état en argument. On construit un
   état de la forme du relais et on appelle directement, sans rien déposer ni toucher aux écrans :
   ```js
   import { echteVerdikte, echterPlan, echterVergleich, echteKrise, lauf } from "src/modules/v2/anschluss/echt.js";
   import { v2Lage } from "src/modules/v2/anschluss/lage.js";
   const stand = { weeks, week, sd, verf, antraege, qualis,                       // ce que le plan tient
     fuhrpark: { fahrzeuge, zuordnungen }, unterkuenfte, material: { inventar, bewegungen },
     vertretungsplan /* déjà projeté par planProjizieren */, katalog /* [{ id, profile }] */,
     schulungen, maDokumente, dokumentTypen };                                     // null = « nicht gelesen »
   const lage = v2Lage(stand, { heute: "2026-12-16" });
   ```
2. **Les parts lues par la porte de stockage** : `zusatzLesen({ lesen, katalog, dossierSichtbar })` (anschluss/zusatz.js)
   accepte n'importe quel `lesen(clé)` (la vraie `sGet`, ou une doublure du Planspiel) et rend { fuhrpark, material,
   unterkuenfte, katalog, dokumentTypen, maDokumente, schulungen } à fusionner dans l'état. Le Vertretungsplan n'y est pas lu
   (sa source passe par woche.js / vertretungQuelle.js) : l'appelant qui l'a le met dans `stand.vertretungsplan`.
3. **Le relais des écrans** (si le Planspiel veut que les écrans V2 montrent son état) : `appStandMelden(plan)` puis
   `appStandTeilMelden({ fuhrpark, unterkuenfte, material, vertretungsplan, katalog, … })` (anschluss/appStand.js), clé
   concept:v2_echte_daten_1217 AN.
Dans les trois cas, les règles des métiers passent par `v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus,
sitzplaetze, artikelStand, materialVerlauf, suchLinks, suchFiche, wochePruefen })` (anschluss/werkzeugTor.js) : sans
`materialVerlauf`, le matériel reste « Materialplan nicht gelesen » ; sans `wochePruefen`, la ligne V1 dit « nicht gelesen ».
Le calcul est mémorisé par état et par version des outils : déposer un outil relance le calcul. Rien n'est écrit, rien envoyé.
Banc : `anschluss/__tests__/gesamt-1218.test.js` ⑥.

## N'écarter que ce que l'app dit « gesperrt » (V2-RACCORD LOT 4g, ordre de la Chefin du 18.12)
« Ça ne propose pas SI ET SEULEMENT SI c'est gesperrt. » La V2 suit désormais le verdict de l'application, avec ses réglages :
- **Seule exclusion par pièce : `gesperrt`.** `maPlanbar` (règle de la maison sans paie, juges/dokumente.js, équivalence
  D01–D32 + empreinte de la source) est appelée avec `sd` : régime `dokumentRegel` (nur_abgelaufen / auch_fehlend), contrôle
  de la Prüfung (`dokumentPruefung`, Stichtag AV-02, Bestandsschutz, `verwaltung:pruefung_nach_aenderung`), case streng
  (`plansperre.je_funktion`), Sipo⇒425. Elle est consultée même quand le titre au registre est périmé ou absent.
- **Sous `plan.sperre_serveur` = ein** : la liste du serveur `mitarbeiter.gesperrteFunktionen` (trg_60_planbar /
  ma_gesperrte_funktionen, même régime) ferme aussi la fonction : c'est elle que le serveur oppose à l'écriture du plan.
- **Titre périmé, absent ou non contrôlé, que l'app ne bloque pas** : la personne est PROPOSÉE, « zu bestätigen », avec la
  remarque « Nachweis für X abgelaufen – laut App nicht gesperrt, bitte bestätigen » ou « kein Nachweis für X erfasst – … ».
  Jamais « nicht möglich » pour ce seul motif. Le correctif de couverture (« offen ») n'exclut jamais.
- Branché par `anschlussLesen` (`nurAppSperre`, défaut vrai) ; personal/lesen garde la règle d'avant sans l'option.
  La clé du calcul mémorisé (echt.js) porte les clés de la Plansperre : basculer une clé recalcule.
- Banc : anschluss/juges/__tests__/sperre-1218.test.js — 2688 combinaisons (régime × couverture × streng × Prüfung nach
  Änderung × AV-02 × sperre_serveur/liste × 7 états de pièce × 3 états du titre) : écarté ⇔ gesperrt dans l'app ;
  contre-épreuve D01–D31 sur la lecture V2.
- Au passage : l'écran Lage complet (ansicht/lage/V2LageVoll.jsx) lit la Lage par `anschluss/lageTor.js`, donc par le
  filtre des droits (sicht.js) — il lisait lage.js en direct.
