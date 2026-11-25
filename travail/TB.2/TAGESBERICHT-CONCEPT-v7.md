# Tagesbericht · CONCEPT v7 (TB.2, 24.11.2026) — avec les décisions du propriétaire (§0)

Croisement des 10 axes T1–T10 (bus : `travail/TB.2/concept/T<n>-*.md`, `travail/TB.2/RELECTURE-stufe-a.md`, `travail/M8.ctrl/tagesbericht-css/stufe-a/`).
Base lue : `claude/nice-brown-3bubyx` @ 20d67e1975 puis @ c3dcefb808 (TB INTÉGRATION).
**Concept seulement.** Aucune ligne de code de production avant l'accord écrit du propriétaire. Aucun nom de personne, aucun montant, aucune donnée de paie. Les personnes sont désignées par leur rôle.
Ce qui est décidé dans la v6 n'est pas rouvert (profil principal, fonctions → tâches, trois champs, Jahr/Monat/KW/Tag, GF et admin lisent tout, titulaire + remplaçants datés, `sonder.vollzugriff`, aucun droit neuf, aucun lien paie en Stufe A, une clé par étape).

---

## 0. Décisions du propriétaire (24.11.2026, réponses aux 8 questions du §7)

| Q | Réponse | Conséquence dans le plan |
|---|---|---|
| 1 | **Pas de Betriebsrat, pas de Datenschutzbeauftragte** | Pas de codétermination §87/§94 : E4 et F2 ne l'attendent plus. Restent obligatoires : information Art. 13 (A+, signée par la Geschäftsführung), registre VVT (Art. 30) par étape, DSFA (Art. 35) pour F et G. À vérifier par la GF : l'obligation de désigner une DSB (§38 BDSG, à partir de 20 personnes traitant régulièrement des données) — point non tranché ici. |
| 2 | **« Mein Tagesbericht » remplace le « Bericht an die Leitung » (période Tag)** de Meine Aufgaben | Nouveau lot **A-ersatz** : pour un compte bureau dont `tagesbericht:modul` est « an », la période Tag du Bericht an die Leitung disparaît (`TodoEcke.jsx:153-158`, `koordination/logic.js:694`) et « Berichte » de la GF renvoie vers « Tagesberichte Team ». Clé AUS = app d'hier. Hors module : fichiers de koordination/todo, jeton du coordinateur. Les Berichte déjà écrits restent lisibles. |
| 3 | **Oui** : pas de `tagesbericht:modul` « an » en prod avant la correction de B1–B4 | Porte de pose pour M8. |
| 4 | **Les deux** : objectifs de fonction **et** objectifs personnels de développement | E garde l'Entwicklungsziel (convenu en Zielgespräch, sans verdict, sans note ni classement, sans lien prime). Refus inchangés. |
| 5 | **Conservation selon la proposition** : textes fin d'année + 3 ans ; propositions non reprises 90 j ; brouillons 14 j ; purge réelle à l'échéance | Lot purge (`tagesbericht_aufbewahrung_purgen`, service_role, à blanc par défaut) dans A+ ; sa pose reste un acte de M8, relu par M3. |
| 6 | **Fonction partagée possible** (deux titulaires en même temps) | D : case « geteilte Funktion » ; la fonction n'est « zu vertreten » que si tous les titulaires sont absents ; sans la case, deux `haupt` qui se chevauchent sont refusés. |
| 7 | **L'IA ne dérange pas** | F3 (Josan) peut utiliser le modèle de la maison pour le brouillon et la reformulation. Restent : Josan n'écrit jamais seul (proposé, validé par la personne), statut et heures jamais posés par l'IA, aucune donnée de paie envoyée, mention du modèle dans l'information Art. 13, contrat de sous-traitance (Art. 28) avec le fournisseur à vérifier par la GF. |
| 8 | **Ordre accepté** : A-fix → A+ → F1 → D → C → B → E → F2+ → G | A-ersatz se range avec A+ (avant la clé « an »). OUI M3 toujours requis pour D6, C3, F2b. |


### Position de M3 sur P1–P6 (VERDICT jd32, 22:39Z — principe, pas un OUI : le OUI se donne sur le diff avec une ligne CMP-PAIE AVANT/APRÈS)
- §2 (pas de clé « an » avant B1–B4) : **d'accord**.
- P1 absences validées « couvert / pas couvert » : acceptable en principe ; RPC dédiée qui ne rend qu'un booléen par jour ; banc prouvant qu'aucune catégorie, motif ni durée ne sort.
- **P2 nombre d'actions du profil Lohn : NON par défaut** (mesure de travail sur la paie, inutile au brouillon). Retiré du plan sauf ordre écrit du propriétaire → F2b supprimé par défaut.
- P3 règles de paie exclues de la réserve : d'accord ; M3 relira la liste fermée.
- P4 objectif lié à une prime : refusé, **avec garde serveur**.
- P5 chaîne vers Lohn : texte seul, aucun lien cliquable.
- **P6 fiche Personal pour un compte bureau : NON par défaut** ; décision du propriétaire. Sans P6, P1 ne s'applique pas aux comptes bureau → D6 tombe ; la Vertretung repose sur la fenêtre d'absence (D1), sans lien paie.
- BetrVG / DSGVO : l'avis d'un conseil revient au propriétaire.
- **Décision du propriétaire (après la position M3) : NON à P2 et NON à P6.** Aucun compteur Lohn (F2b supprimé) ; aucune fiche Personal pour les comptes bureau (D6 supprimé ; P1 sans objet pour eux). Le remplacement repose sur la fenêtre d'absence D1, sans aucun lien paie.
- **Qui programme : M8.ctrl** (A-fix, puis A+, A-ersatz et la suite, dans l'ordre §3). TB.2 relit chaque tête et rejoue le banc visuel à chaque « TB INTÉGRATION <sha> ».

---

## 1. Vision

Le Tagesbericht n'est pas un formulaire de plus : c'est **la colonne vertébrale du bureau**. Il **reçoit** ce que l'app sait déjà (points ouverts, actes du jour), il **donne** à chaque fonction son travail de la semaine, et il **retire** des saisies au lieu d'en ajouter.

Cinq principes qui traversent toutes les étapes (issus du croisement) :
1. **On adresse une fonction, l'app résout la personne du jour** (titulaire, sinon remplaçant de rang 1, sinon « ungedeckt »). Une seule règle pure, partagée client/serveur/démo (T3 `traegerAm` = T6 `empfaengerAm` : c'est **la même fonction**, à écrire une fois en D).
2. **Rien ne s'écrit seul.** L'app propose (réserve KW, brouillon, apprentissage, chaînes), la personne ou la GF valide d'un geste. Statut et heures ne sont jamais posés sans tap. Un champ rempli n'est jamais écrasé. (T2, T5, T6)
3. **Le motif d'une absence n'existe nulle part hors du jour de la personne.** Pas de colonne = pas de fuite. Le remplaçant lit « Funktion zu vertreten », jamais « krank ». (T3, T1, T9)
4. **Par fonction, jamais par personne** pour tout ce qui ressemble à une mesure : jauges, obstacles, réserve, apprentissage. Seuil : moins de 2 auteurs dans une fonction → versé au total d'équipe. (T4, T2, T6, T8)
5. **On se branche sur l'existant** : la file des décisions (`src/lib/entscheidungen.js`, 33 règles avec propriétaire) pour la réserve ; `ketten`/`koordination`/`todo`/`erfahrung` pour chaînes et commandement ; `event_log` (Verlauf) pour le brouillon ; Termin du fil à deux (`dispo_chat_termin_anlegen`) pour le Zielgespräch. Une seule pièce neuve transverse : la résolution fonction → personne du jour.

---

## 2. Avant toute étape : ce que la Stufe A doit corriger (état c3dcefb808)

Relecture indépendante T10, recoupée par T1–T9. Tout est signalé à M8.ctrl, **propriétaire des fichiers** ; TB.2 ne corrige rien.

| # | Gravité | Constat | Où |
|---|---|---|---|
| B1 | **bloquant** | Fonction archivée : ses tâches restent dans `tagesbericht_lesen`, le client les renvoie vides, le serveur refuse → **chaque enregistrement du titulaire tombe en 42501** | `basis.sql:352-373` (pas de filtre `archiviert_am`), `:283` (filtre), `TagEditor.jsx:63-72` |
| B2 | **bloquant** | Après 40001, la relecture efface la frappe ; parfois l'éditeur reste bloqué et « Neu laden » ne fait rien | `TagEditor.jsx:199-202`, `hooks.js` |
| B3 | **bloquant** | Calendrier du mois cassé à toutes les largeurs (cases 16–27 px, KW et légende dans la grille) | `src/styles/tagesbericht.js:143` × `MonatKalender.jsx:210-235` |
| B4 | **bloquant** | Vue Jahr cassée (CSS ≠ balisage), « 0 % » coupé | `tagesbericht.js` (`tb-jahr-*`) × `JahrAnsicht.jsx:49-60` |
| T-1 | à corriger (en cours chez M8) | Date future refusée → le remplaçant ne voit pas la fonction le jour où il la tient | `basis.sql:432`, `logic.js:190-194` |
| T-7 | à corriger (en cours) | Upsert d'affectation réécrit personne/fonction sans trace ; compte inactif accepté | `basis.sql:729-737` |
| — | à corriger | Frappe perdue < 1,5 s avant de quitter ; hors ligne sans copie locale | `TagEditor.jsx:208-212` |
| — | à corriger | Op `signal` accepte n'importe quel code, y compris des règles de paie ; aucun banc ; le `typ` de la démo n'est pas une règle réelle | `basis.sql:754-764`, `demo.js` |
| — | à corriger | Bande du Ressort : les 2 vues absentes de `ENTETE_ALLE_VIEWS` (le patch A10 la pose : à garder) ; pas de hook d'abonnement dans `schalter.js` | `gemeinsam/enteteModell.js:25`, `projektierung/schalter.js:229` |
| — | à corriger | Onglet Lesen : deux barres de période et deux en-têtes ; `tb-kw-tag` ≈ 40 px ; 4 styles en ligne | `TagesberichteTeam.jsx:161` |
| — | DSGVO, à trancher | `korrekturen` jamais rendu (Art. 15) ; un texte effacé y reste (Art. 17) ; `vertretung_aktiv` sur 400 j = carte annuelle des absences du titulaire ; aucun texte d'information Art. 13 | T8 §1.4 |
| — | **§87 BetrVG** | Le Team-Cockpit montre déjà des chiffres par personne (quote, Ø h, Zielbezüge) → dispositif apte au contrôle des performances **dès la Stufe A** | `TeamCockpit.jsx:162-175`, `StatusSpiegel.jsx:19` |
| — | adoption | **Double saisie** : le « Bericht an die Leitung » de Meine Aufgaben, période Tag, s'appelle déjà « Tagesbericht » et est lu par la GF | `TodoEcke.jsx:153-158`, `koordination/logic.js:694` |

Conforme (T10) : serveur sur les 11 fonctions (`search_path ''`, 42501, RLS 0 policy, revoke, pas de DELETE, aucun droit neuf/retiré, aucun lien paie, bornes, 40001, rejeu, nachgetragen, inverse) ; clé absente = menu/nav identiques ; remplaçant sans « krank » ; aucun débordement à 360/390 ; console propre ; 324 tests verts.

**Proposition v7 : la clé `tagesbericht:modul` ne passe pas à « an » en prod tant que B1–B4 ne sont pas corrigés, et sans réponse à Q1 (Betriebsrat) et Q2 (double « Tagesbericht »).**

---

## 3. Les étapes B à G, dans l'ordre (dépendances)

Les axes proposaient des ordres différents (T7 : C avant B ; T8 : datenschutz → D0 → B ; T5 : F1 d'abord). Ordre retenu, du moins risqué au plus risqué, chaque marche autonome :

```
A-fix ─► A+ (Datenschutz, bande, hook) ─► F1 Schnell ─► D Vertretung ─► C Vorrat ─► B Dialog ─► E Ziele ─► F2+ Vorschlag/Josan ─► G Auftrag/Ablauf/Lernen
                                              │               ▲                         ▲            ▲
                                              └───────────────┘ (D fournit traegerAm à C, B, G)      └ E4 Zielgespräch attend B + Betriebsrat
```

Pourquoi : **D passe avant B, C et G** parce que tous trois adressent « la fonction » et ont besoin de savoir qui la porte ce jour-là (T1, T2, T6 butent sur le même trou T-1). **F1 passe tôt** : client seul, zéro serveur, il corrige trois défauts de saisie de la Stufe A. **E et F2+** touchent au contrôle des performances : ils attendent les réponses Betriebsrat/DSB.

### Noms de clés harmonisés (les axes en proposaient plusieurs)
Toutes `read_from["tagesbericht:<x>"] = "an"`, effectives seulement si `tagesbericht:modul = an` ; absente = AUS = l'étape d'avant au bit près ; retour par « aus » (UPDATE `||`) ; une fiche `docs/schalter/tagesbericht-<x>.md` et une entrée `ETAT-CIBLE.json` par clé.

| Étape | Clé | Sous-clés |
|---|---|---|
| A+ | `tagesbericht:datenschutz` | — |
| F1 | `tagesbericht:schnell` | — |
| D | `tagesbericht:vertretung` | `tagesbericht:vertretung_abwesenheit` (**OUI M3**) |
| C | `tagesbericht:vorrat` | une clé par règle neuve (modèle `SCHALTER_REGELN`) |
| B | `tagesbericht:dialog` | — |
| E | `tagesbericht:ziele` | `tagesbericht:zielgespraech` (§94 BetrVG) |
| F2+ | `tagesbericht:vorschlag` | `:vorschlag_lohn` (**OUI M3**), `:josan`, `:diktat` |
| G | `tagesbericht:auftrag` | `:ablauf`, `:lernen` |

---

## 4. Chaque étape : clé, lots, serveur, écrans

Gabarit serveur commun (T8, recopié de la Stufe A) : tables RLS activée sans policy, tout revoké anon/authenticated ; RPC SECURITY DEFINER `search_path ''` ; 42501 sans clé / sans profil actif / Mitarbeiter ; réutiliser `tagesbericht_konto()` ; archivage sans DELETE ; 40001 sur version ; inverse qui retire les fonctions et garde les tables ; banc PGlite avec un cas nommé par refus et aller/retour/re-aller. `event_log` (lisible par le Teamleiter, `seed_config.sql:166-168`) ne reçoit **que** des ids et dates du référentiel, jamais un texte de personne. **Aucun droit neuf** dans tout le plan.

### A+ · Datenschutz, bande, hook (`tagesbericht:datenschutz`) — T8, T7
- Serveur : `tagesbericht_personen.hinweis_fassung/hinweis_am` + `tagesbericht_hinweis_bestaetigen(fassung)` (soi) ; `tagesbericht_auskunft()` (soi, sans paramètre de profil : jours, entrées, **korrekturen**, et plus tard B–G) ; `tagesbericht_text_schwaerzen(...)` (la personne pour son jour, la leitung pour tout ; écrase aussi l'ancienne valeur dans `korrekturen`, garde qui-rôle/quand). Information, pas consentement (Art. 6 Abs. 1 lit. b ; `krank` : Art. 9 Abs. 2 lit. b).
- Écrans : carte « Datenschutzhinweis » à la première ouverture ; bouton « Meine Daten ». Bande du Ressort pour les 2 vues ; hook d'abonnement dans `schalter.js`.
- Lots : A+1 serveur · A+2 client.

### F1 · Saisie éclair (`tagesbericht:schnell`) — T5, T9 · **aucun serveur**
- Téléphone, 30 s : statut en puces (4 visibles + « Mehr »), heure « Wie immer » en un tap, puis pour chaque tâche prévue au dernier rapport : [Erledigt · Noch offen · Entfällt] ; « Alles wie geplant » avec confirmation ; barre basse collante « Gespeichert · Tag fertig ».
- Fiabilité : copie locale par compte (effacée à la confirmation serveur), envoi sur `pagehide`/`visibilitychange`, bandeau de reprise, **40001 en deux colonnes** (ma version / celle du serveur), la personne choisit.
- Refus : Erledigt d'hier jamais recopié ; aucun envoi sans écran ouvert ; statut/heure jamais posés sans tap.
- Maquette : `travail/TB.2/concept/T9-maquettes/1-buero-tag-*` (attention : la maquette garde un gros en-tête sombre ; la v7 retient **la bande du Ressort**, pas d'en-tête).

### D · Fonctions vivantes (`tagesbericht:vertretung`) — T3 (+ T1, T6, T9)
- **Vertretungsfenster** : fenêtre d'absence `von–bis`, **sans motif**, **future permise**, posée par la personne (« Ich bin abwesend ») ou par la leitung (appel « je suis malade » du matin = le « Heute vertreten » de T1). Sources de « titulaire absent », par force : fenêtre → statut du jour `urlaub/krank/frei` → absence accordée du module Abwesenheit (**OUI M3**, lecture seule par `antragDecktTag`, « couvert / pas couvert » seulement).
- **Rang des remplaçants** (1, 2, 3…), porteur effectif unique par jour, sinon **« ungedeckt »** → tuile GF. « Kann nicht vertreten » passe au rang suivant, sans motif. Deux `haupt` simultanés interdits sauf case « geteilte Funktion » (Q6).
- **Übergabe** : dauerhaft (changement de titulaire, via `funktionUebergeben`) ou liée à une fenêtre ; note + points ouverts + échéances ; « Gelesen und übernommen » ; Rückgabe-Notiz au retour. Le titulaire ne lit jamais le rapport du remplaçant.
- **Fristen** par tâche, récurrentes, calculées (pas stockées), seule l'exécution l'est ; responsable = porteur du jour ; week-end/férié RP → Werktag précédent (Q-ann.).
- Historique du référentiel (D0) : affectations avec `korrekturen`, plus jamais de réécriture en place (règle T-7 généralisée).
- `vertretung_aktiv` v2 borné à la période affichée (fin de la carte annuelle d'absences).
- Lots : D0 historique · D1 serveur (fenêtre, rang, `traeger`, non-fuite) · D2 logique pure `traegerAm` + démo · D3 écrans (« Meine Vertretung », bloc « zu vertreten », Vertretungsplan GF) · D4 Übergabe · D5 Fristen · D6 pont Abwesenheit (**OUI M3**).
- Banc de non-fuite : aucun libellé de statut d'autrui dans le DOM du remplaçant ; catégorie d'absence jamais projetée.

### C · Réserve de la KW (`tagesbericht:vorrat`) — T2 (+ T7)
- Source : **la file des décisions existante** (`entscheidungen.js:246`, 33 règles, propriétaire et fermeture déjà définis, recalcul à la minute `App.jsx:4524-4578`). `tagesbericht_signale.typ` = code de règle ; un seul propriétaire garanti par la clé primaire.
- Vue de lecture découpée par fonction et par tâche, dans la KW et sur la carte de tâche du jour ; geste « In Geplant übernehmen » ou « Als Aufgabe ». **Zéro cloche, zéro pastille neuve**, rien de créé sans clic, Erledigt jamais prérempli. KW en cours seulement (C1).
- Dédoublonnage par id du fait, puis par tâche, puis contre les Aufgaben (`refId`), puis contre les Vorschläge — jamais par le texte.
- Moins de cloches (C4, option, relecture M3) : taire la cloche **au gestionnaire** quand le titulaire actif a le fait dans sa réserve ; retirer les 5 familles de Vorschläge de la TodoEcke qui doublent la file.
- Pas de compte par personne affiché à la GF (contradiction avec la maquette T9 « charge par personne » : **retenu T2/T4** — charge par fonction ; la charge par personne n'apparaît qu'au Vertretungsplan D, en nombre de fonctions portées).
- Serveur C1 : `signale` lisibles par la personne pour ses fonctions ; **garde paie** dans l'op `signal` (liste fermée validée par M3) ; banc de l'op. Table de départ signal → fonction → tâche : T2 §4.3 (~30 lignes), **validée par la GF**.
- Lots : C1-a serveur · C1-b `vorrat.js` pur · C1-c écrans · C1-d référentiel « Signale » + tuile GF · C2 règles neuves (une clé chacune) · C3 mémoire du lundi (option) · C4 moins de cloches (option).

### B · Dialogue GF (`tagesbericht:dialog`) — T1 (+ T8, T9)
- **Jamais par les messages directs Team Dispo** : `state:dispomsgs` est une ligne lisible par tous les comptes Dispo (`20261106150400_dispoteam_dispomsgs_garde.sql:29-31`). Les textes vivent dans des tables du Tagesbericht (personne + leitung) ; Team Dispo ne reçoit qu'une **cloche neutre** `konto:<id>`.
- Rückmeldung : un fil par jour ou par tâche ; la GF écrit, la personne répond dans son rapport ; correction 15 min puis retrait, jamais de suppression ; Stellungnahme possible.
- « Braucht GF » : posé par la personne sur un jour/une tâche, option « Dringend », limite de points ouverts ; tuile « Offene Punkte » à la GF ; la réponse clôt et retire la cloche.
- « Weitergeben » : une tâche pour un jour à un collègue, qui accepte ou refuse ; il ne voit jamais le texte ni le statut de la personne (porte serveur ajoutée à `tagesbericht_themen_am`).
- Zielgespräch : Termin du fil à deux déjà au serveur (`dispo_chat_termin_anlegen`, jamais appelé par un écran), titre neutre.
- Cloches : une par fait et par destinataire (id stable), mises à jour sans push tant que non lue (`p_vor_start`), une cloche GF par jour, « Dringend » toujours, pas de push à un absent, pas de cloche à l'Admin, retrait dès que réglé.
- Lots : B1 serveur · B2 écrans personne · B3 écrans GF · B4 Team Dispo + `AKTIONEN_REGISTRY` (**jeton du coordinateur**, hors module).

### E · Objectifs et jauges (`tagesbericht:ziele`, `:zielgespraech`) — T4 (+ T8)
- **Funktionsziel** par trimestre, posé par la leitung, mesuré sur un stock de travail (règles `METIER_KENNZAHLEN`, Messpunkt daté, Meilensteine ou Ja/Nein) ; suit la fonction lors d'une passation.
- **Entwicklungsziel** (seul objectif personnel) : uniquement s'il est convenu en Zielgespräch, sans verdict ; la personne tient son Stand. (Q4 : peut-être aucun.)
- Zielbezug relié : par tâche « Bezug zu Ziel » (un au plus) + « Hindernis » avec Art en liste fermée. Le remplaçant ne voit que les objectifs de la fonction couverte.
- Jauges GF, onglet « Ziele » : Zielkarten + Hindernis-Tafel fonction × Art, marqueur « wiederkehrend » (≥ 3 jours sur 10) ; RPC qui ne rend **jamais** de `profil_id` ; seuil 2 auteurs. Sous clé E, la colonne « Zielbezüge » par personne de la Stufe A disparaît.
- Zielgespräch : préparation privée jusqu'à « freigeben », protocole fermé **sans échelle** (liste blanche serveur), Bestätigung ou Stellungnahme.
- **Refus** : aucun objectif chiffré par personne, aucune note, aucun classement, aucun lien paie/prime. Pas de branchement sur `notation` ni sur les Ziele de `koordination` adressables à un Mitarbeiter (déjà concernés par §87 — à signaler à M3). Banc « Brandmauer ».
- Lots : E1 serveur · E2 saisie · E3 GF · E4 Zielgespräch (après B et la décision Betriebsrat) · E5 option : citer les Ziele de `koordination` (Q-ann.).

### F2+ · Brouillon et Josan (`tagesbericht:vorschlag`, `:vorschlag_lohn`, `:josan`, `:diktat`) — T5 (+ T8, T7)
- Sources du brouillon, lecture seule : le Geplant de son dernier jour ; **ses propres** actes du Verlauf (`event_log`, auteur posé par le serveur, `u1_eventlog_v2.sql:165-176`) ; le livre des ordres de Josan.
- RPC neuve `tagesbericht_vorschlag_lesen(p_datum)` : **sans paramètre de profil** (toujours soi), 7 jours au plus, ne rend que des comptes, fermée les jours Urlaub/Krank/Frei ; la GF reçoit 42501. `verlauf_nutzung` existant **ne convient pas** (pour la GF il compte les actes de tous).
- Provenance visible : « vorgeschlagen » puis « aus Vorschlag » (colonne `herkunft`). Josan n'a **aucune porte d'écriture** vers le Tagesbericht. Le texte du rapport n'est jamais envoyé à un modèle de langue (Q7).
- Dictée : micro seulement si reconnaissance **sur l'appareil** (`processLocally`), accord propre, aucun son envoyé ni gardé.
- Profil Lohn : **un nombre d'actions** au plus, sous `:vorschlag_lohn`, **après OUI M3 écrit** ; jamais un montant ni une heure.
- Opt-out personnel du brouillon (Art. 21). DSFA recommandée (Art. 35).
- Lots : F2 serveur + panneau « Aus dem Cockpit » · F2b Lohn (**OUI M3**) · F3 Josan (carte du soir, « In den Tagesbericht ») · F4 dictée.

### G · Commandement, chaînes, apprentissage (`tagesbericht:auftrag`, `:ablauf`, `:lernen`) — T6 (+ T8)
- **Commandement** = un objet `todo` existant + `funktion` + `empfang` (journal : rôle et date) ; adressé à **la fonction**, résolu par `traegerAm` (D) ; Frist obligatoire ; « Übernehmen » ; si personne ne quittance dans le délai (Q-ann. : 4 h ou 24 h), les remplaçants le voient — c'est le filet de sécurité du « malade qui n'écrit pas ».
- **Chaînes** : code générique `funktion_folge` dans `state:ketten` ; définition figée à partir d'une copie du modèle ; relais **par geste** « Erledigt melden und an ‹Funktion› weitergeben » (`SAMMEL_JA_ERLAUBT` reste false) ; liste sans retour, ≤ 8 étapes, pas de récursion ; activer enfin le refus `vorgaenger_offen` déclaré mais inutilisé (`src/lib/ketten/kette.js:99`).
- **Apprentissage** : textes Erledigt/Geplant normalisés, groupés **par fonction**, seuil du détecteur existant (« 3 jours distincts sur 28 », `koordination/logic.js:2388-2441`) ; textes avec montant ou nom écartés ; proposition **à la GF seule**, acceptée (op `thema`) ou refusée avec motif ; jamais par personne.
- Demande une colonne `funktionen.rolle` (rattachement à une Abteilung, Q-ann.) et deux tables (`ablaeufe`, `vorschlaege`). Armer la porte serveur `e18_01` des todos (aujourd'hui `scharf = false`) avant G1.
- Lots : G1 Auftrag · G2 Ablauf · G3 Lernen (indépendant, peut passer avant G1).

---

## 5. Contradictions entre axes, et arbitrage v7

| Sujet | Positions | Arbitrage v7 |
|---|---|---|
| Ordre des étapes | T7 C→B→D ; T8 datenschutz→D0→B→C→D ; T5 F1 d'abord | §3 : A-fix → A+ → F1 → D → C → B → E → F2+ → G |
| Noms de clés | 2 à 3 noms par étape | §3, table unique |
| Qui déclenche « zu vertreten » | T1 GF « Heute vertreten » ; T3 fenêtre ; T9 3 options ; T6 délai de quittance | Fenêtre D (personne ou leitung, future permise) ; statut du jour en rattrapage ; Abwesenheit seulement après OUI M3 ; délai de quittance G en filet |
| Charge par personne au cockpit | T9 la montre ; T2/T4 l'interdisent | Par fonction ; par personne seulement au Vertretungsplan, en nombre de fonctions portées |
| En-tête | T9 maquettes à gros en-tête | Bande du Ressort (gabarit maison, patch A10), Leitsatz en bas de page |
| Remplaçant hors de ses jours | Serveur l'autorise (T-2, gardé par M8) ; T3 propose un bloc replié « nicht dran » | Garder le serveur ; client : bloc replié (Q-ann.) |
| `STATUS_PRIVAT` inutilisé | T1 : à brancher ; M8 : la projection serveur suffit | Les deux : projection serveur (vérité) + banc d'écran de non-fuite en D3 |
| Objectifs existants (`koordination`) | T7 : réutiliser ; T4 : ne pas s'y brancher (§87) | Ne pas s'y brancher en E1–E4 ; E5 en option, lecture seule |

---

## 6. Risques et points soumis au OUI de M3

| # | Risque / point | Étape | Mesure | OUI M3 |
|---|---|---|---|---|
| R1 | Contrôle des performances (§87 Abs.1 Nr.6 BetrVG) — **déjà vrai en Stufe A** (cockpit par personne) | A, E, F, G | Réponse Q1 avant clé « an » ; agrégats par fonction ; seuil 2 auteurs ; aucun classement | relecture |
| R2 | Deux « Tagesbericht » dans l'app (Meine Aufgaben + module) | A | Décision Q2 avant la clé | — |
| R3 | Fuite du motif d'absence | D, B | Pas de colonne motif ; projection serveur ; banc DOM | — |
| R4 | Dialogue GF dans `state:dispomsgs` (lisible par tous les Dispo) | B | Interdit ; tables propres ; banc « aucune RPC du dialogue n'écrit app_state » | — |
| R5 | Brouillon = lecture des actes d'une personne | F | Soi seul, comptes seulement, opt-out, DSFA | relecture |
| R6 | Données personnelles conservées sans fin ; purge = DELETE | A+ | Durées §7 Q5, purge à blanc par défaut, décision à part | — |
| R7 | Trois listes « à faire » + cloches | C | Zéro cloche neuve ; C4 taire les doublons | relecture C4 |
| P1 | **Absences validées** (Abwesenheit) → « zu vertreten » / préremplir Urlaub-Krank | D6, C3 | Lecture seule, « couvert / pas couvert », jamais la catégorie | **OUI M3** |
| P2 | **Nombre d'actions du profil Lohn** pour le brouillon | F2b | Un nombre, jamais un montant ni une heure | **OUI M3** |
| P3 | Règles Lohn/Urlaub/Abwesenheit/AU/Vorschuss/Zeitbefund dans la réserve | C | Exclues ; garde serveur de l'op `signal`, liste fermée | **OUI M3** (liste) |
| P4 | Tout objectif individuel lié à une prime ou à Zielvereinbarung | E | Refusé | **OUI M3** |
| P5 | Lien d'une étape de chaîne vers un écran ou une donnée Lohn | G | Texte seulement | **OUI M3** |
| P6 | Fiche Personal d'un compte bureau (Bürotage, code Büro 999) | D6 | Sans fiche, P1 n'a pas d'objet | **OUI M3** |
| — | Hors module, à signaler à M3 | — | `notation` et Ziele `koordination` adressables à un Mitarbeiter relèvent déjà du §87 ; `kette.js:99` ; porte `e18_01` non armée | info |

L'analyse juridique (BetrVG, DSGVO) est celle des agents T4/T8 ; **elle doit être validée par un conseil** avant E4 et F2.

---

## 7. Questions au propriétaire (les 8 qui décident ; les autres en annexe)

1. **Betriebsrat et Datenschutzbeauftragte** : en existe-t-il ? (La Stufe A relève déjà du §87 s'il y a un Betriebsrat ; qui signe le texte d'information ?)
2. **Le « Bericht an die Leitung » (période Tag) de Meine Aufgaben** : pour un compte bureau qui a le module, on le **garde**, on le **renomme** (« Meldung an die Leitung »), ou « Mein Tagesbericht » le **remplace** ?
3. **Bloquants B1–B4** : d'accord pour que la clé `tagesbericht:modul` ne passe pas « an » en prod avant leur correction ?
4. **Objectifs** : seulement des objectifs de fonction (recommandé), ou aussi des objectifs personnels de développement ?
5. **Conservation** : fin d'année + 3 ans pour les textes, 90 jours pour les propositions non reprises, 14 jours pour les brouillons, et une purge réelle à l'échéance (décision à part) ?
6. **Fonction partagée** : une fonction peut-elle avoir deux titulaires en même temps, ou l'interdit-on ?
7. **Modèle de langue** : le texte du rapport reste-t-il hors de tout modèle (recommandé), le brouillon se faisant sans IA ?
8. **Ordre** : acceptez-vous A-fix → A+ → F1 → D → C → B → E → F2+ → G, avec le OUI M3 avant D6, C3, F2b ?

### Annexe · questions de détail (réponses par défaut proposées entre crochets)
- B : « Braucht GF » sonne chez la GF seule ou aussi le Teamleiter [GF seule] ; cloche GF immédiate ou résumé à heure fixe [première du jour, puis silence ; « Dringend » toujours] ; Weitergabe acceptée par le collègue ou assignée par la GF [acceptée] ; l'Admin écrit-il des Rückmeldungen [non, lit seulement].
- C : correspondance par défaut T2 §4.3 validée par la GF ; KW en cours seulement [oui] ; Anforderungen en retard à la fonction de leur `fluss` [oui] ; photo du lundi par la GF ou par un job [GF, client].
- D : le titulaire au retour lit seulement Übergabe/Rückgabe [oui] ; remplaçant non appelé peut écrire [oui, bloc replié] ; échéance week-end → Werktag précédent [oui].
- E : rythme trimestriel ; Zielgespräch 1×/an ; petites fonctions : comptes retirés [oui].
- F : la GF voit « aus Vorschlag » [non] ; panneau Verlauf activé par chaque personne [oui, éteint par défaut] ; dictée locale seulement [oui] ; « Alles wie geplant » gardé [oui, avec confirmation].
- G : relais manuel [oui] ; délai de quittance [4 h le même jour ouvré] ; seuil d'apprentissage [3 jours sur 28] ; une fonction rattachée à une Abteilung [oui] ; déclencheur de chaîne [GF ou tâche terminée].
- UX : 4 statuts en puces [Büro, Homeoffice, Außendienst, Urlaub] ; Leitsatz en bas de page [oui].

---

## 8. Ce qui suit si vous acceptez
TB.2 ne programme rien sans votre accord écrit. Après accord : M8.ctrl découpe la première marche (A-fix), TB.2 rejoue la relecture et le banc visuel (`travail/TB.2/banc/banc.cjs`, démo seulement) à chaque « TB INTÉGRATION <sha> », et chaque étape suivante passe par sa clé, son lot, sa relecture M3 et la pose par M8 seul.

droits : concept, relecture, banc visuel — aucune pose

## Additif 25.11 ~00:00Z — décision du propriétaire sur le droit neuf du lot 5
Question (TB.2, après relecture fbe7554b13, constat N1) : accepter le droit neuf `sonder.tagesbericht_stand` (suivi de saisie par personne, lot 5 rappel QM, clé `tagesbericht:erinnerung`) ?
Réponse écrite du propriétaire : **« gf qm admin »** → droit neuf ACCEPTÉ, attribué à **geschaeftsfuehrung, qualitaetsmanagement et administrator**. Exception nommée à la règle « aucun droit neuf » du concept, limitée à ce droit. Le lot actuel ne le donne qu'à geschaeftsfuehrung et qualitaetsmanagement : l'administrator est à ajouter (migration, rechteKatalog.js, rechte-saat.mjs, bancs).

## Additif 25.11 ~00:05Z — délégation du propriétaire
Ordre écrit du propriétaire à TB.2 : **« les prochaines questions tu tranches selon ton vorschlag »**.
Portée retenue par TB.2 : les questions du chantier Tagesbericht encore ouvertes (annexe §7 et celles qui viendront) sont tranchées par TB.2 selon la réponse recommandée du concept, et chaque décision est consignée ici, avec la date, avant d'être appliquée.
Limites (inchangées, la délégation ne les lève pas) : M8 seul pose ; le OUI/NON paie reste à M8.ersatz-m3, sur le diff ; aucun lien paie au-delà de ce que le propriétaire a déjà décidé (P2 NON, P6 NON) ; aucun nouveau DELETE en prod ni nouveau droit au-delà des exceptions déjà nommées (purge du Tagesbericht ; sonder.tagesbericht_stand pour GF, QM et admin). Une question qui toucherait ces limites revient au propriétaire.

### Décisions prises par TB.2 au titre de la délégation (réponses par défaut de l'annexe §7)
- B : « Braucht GF » sonne chez la GF seule ; première cloche du jour puis silence, « Dringend » toujours ; Weitergabe acceptée par le collègue ; l'Admin lit seulement.
- C : correspondance de départ T2 §4.3, validée par la GF dans le référentiel ; KW en cours seulement ; Anforderungen en retard à la fonction de leur `fluss` ; pas de photo du lundi (C3 non programmé).
- D : au retour, le titulaire lit seulement l'Übergabe et la Rückgabe-Notiz ; un remplaçant non appelé peut écrire (bloc replié) ; échéance un week-end ou un férié → Werktag précédent.
- E : objectifs de fonction trimestriels ; Zielgespräch une fois par an ; petites fonctions (un titulaire) : comptes retirés des jauges ; Ziele de `koordination` non reliés (E5 non programmé).
- F : la GF ne voit pas la marque « aus Vorschlag » ; panneau Verlauf activé par chaque personne, éteint par défaut ; dictée sur l'appareil seulement ; « Alles wie geplant » gardé, avec confirmation.
- G : relais de chaîne manuel ; délai de quittance 4 h le même jour ouvré ; seuil d'apprentissage 3 jours distincts sur 28 ; chaque fonction rattachée à une Abteilung ; une chaîne démarre par la GF ou par une tâche terminée.
- UX : puces de statut Büro, Homeoffice, Außendienst, Urlaub (+ « Mehr ») ; Leitsatz en bas de page.

## Additif 25.11 ~00:20Z — deux réponses du propriétaire (fiches de lot)
- **Teamleiter et A-ersatz** : « Teamleiter ne lit plus ». Aucun droit neuf : seuls la GF et l'admin lisent les Tagesberichte ; le Teamleiter perd le rapport du jour des bureaux qui ont basculé. La pose d'A-ersatz n'attend plus rien de ce côté.
- **Art. 13** : « La GF remplit plus tard ». Le texte est programmé avec trois mentions à saisir dans l'app par la GF (responsable, prestataire de l'IA, signataire) — jamais dans le dépôt ; la clé `tagesbericht:datenschutz` ne s'allume qu'une fois ces mentions remplies.

## Additif 25.11 04:40Z — décision TB.2 (délégation) : M8.ctrl muet
Constat : M8.ctrl muet depuis 01:09Z, branche immobile à 81e028fea4. Ordres du propriétaire : « tu ne t'arrêtes pas jusqu'à ce que c'est à la prod », « ne m'attends pas, tu tranches ».
Décision : TB.2 relit 81e028fea4 maintenant. Si M8.ctrl n'a pas repris à 05:30Z, TB.2 programme lui-même les correctifs restants de la Stufe A sur SA branche de session (`claude/pensive-fermat-3zt4wa`, commits M8.ctrl|M8.ctrl sans trailer, jamais sur `claude/nice-brown-3bubyx`) ; M8.ersatz-m3 relit (k97p) ; M8 reprend par cherry-pick et pose seul. TB.2 ne relit pas son propre code : la relecture indépendante est celle de M8.ersatz-m3.

## Additif 25.11 05:25Z — décisions TB.2 (délégation) après relecture 34f37f969b
- **Clé de la purge** : la purge réelle (A+1b) a sa **clé propre**, `tagesbericht:aufbewahrung_loeschen` (absente = AUS), distincte de `tagesbericht:datenschutz` (Hinweis, Auskunft, Schwärzen). Allumer l'information ne doit jamais armer un DELETE. À corriger avant la pose d'A+1b.
- **Schwärzen par la leitung** d'un texte d'autrui : gardé (concept T8 §2.4 : donnée de santé ou d'un tiers qui n'avait rien à faire là), version exigée, trace par rôle, jamais de contenu.
- **Inverse A12 qui garde le droit** `sonder.tagesbericht_stand` : gardé (règle de la maison « aucun droit retiré sans interrupteur AUS » ; la clé `tagesbericht:erinnerung` éteint l'usage).
- Nits A+1b : borne basse du Stichtag (≥ 2026-01-01) et verrou seulement en mode réel — à faire avec la clé propre ; l'import du classeur ne recrée jamais un jour antérieur à l'échéance de purge.
