# RAPPORT — m1/ba-04-chantier-1111 (M1.ba-04, audit métier « Baustelles et projets »)
Ordre : origin/m1/ba-ordres-1111:ordres-ba/ORDRE-M1.ba-04.md. Modules : projekte, dokumentation, durchfuehrung, abschluss, verlauf, anforderungen, erfahrung. Branche neuve depuis origin/coord/train-ecrans-5 @c15b37dde7 ; train fusionné (merge) @ba579f7185 (express 32j).

## 1. Ne rien refaire — ce qui existait
- Branches vivantes de mes modules : a/mod-* (7) toutes fondues au train (0 devant) ; a/rev-abschluss, a/rev-durchfuehrung(-32b), a/rev-verlauf(-32b), a/rev-dokumentation, a/rev-erfahrung : 0 devant. a/rev-anforderungen : 1 commit de fusion seulement. a/rev-projekte : 1 commit = son RAPPORT, avec **F1–F15 « non corrigés »** + H1–H3 hors module → repris ici (aucun commit sur projekte depuis 9245263aa3).
- FAUTE « audit-knopf-ohne-grund » (anforderungen, bus …-u62l) : DÉJÀ FAITE (a/rev-anforderungen-1111 @41b1ab62ce, ack du 11.11 09:02Z) — citée, pas refaite.
- abschluss P068-D4 (base du netMin de la photo de clôture) : laissé ouvert par M2, à trancher avec lohn/statistik — non repris (paie : hors de mon droit sans interrupteur).
- Fichier gelé : `src/modules/projekte/repository.js` est modifié par le Lot C (a/lot-c-sid-1111, vivant) → je n'y touche pas ; F4 et la moitié repository de F13 partent en FAUTE à A.

## 2. Fautes corrigées sur cette branche (banc rouge avant → vert après)
| n° | gravité | fichier | obtenu → attendu | banc | rouges avant |
|---|---|---|---|---|---|
| F1 | majeure | projekte/components/ProjekteBereich.jsx (section SOLL) | autre projet ouvert par la recherche : les champs SOLL gardaient les valeurs du précédent et les écrivaient au blur → la section porte `key={"soll:" + projekt.id}` | ba04-f2-soll-feld-schreibt-nur-was-man-tippt.test.js | 1 |
| F2 | majeure (collision) | ProjekteBereich.jsx (Budget, Personal, Anforderungen, Zeitraum von/bis, Material) | champ traversé au Tab après relecture : l'ancien texte écrasait celui du collègue ; Zeitraum écrivait toujours → valeur retenue au FOCUS (`feldWert.js`), n'écrit que si elle a changé | idem | 5 |
| F3 | majeure (argent) | projekte/components/LvLosePanel.jsx + lvNachtragTuer.js (neuf) | 2e « Nachtrag beantragen » > 10 s (ou 2 personnes) : 2 Nachträge lv:<Los>, Menge-NT doublée → un seul en cours (erfasst/Prüfung/eingereicht), refus dit avec son numéro | ba04-f3-ein-nachtrag-je-los.test.js | 2 |
| F5 | moyenne (collision) | ProjekteBereich.jsx (NachtragBearbeiten) | « Bearbeiten » renvoyait les 5 champs figés → seuls les champs changés depuis l'ouverture | ba04-f5-f6-nur-was-geaendert-wurde.test.js | 1 |
| F6 | moyenne | LvLosePanel.jsx (« Rechnungen erkennen an ») | réécriture au blur sans saisie → n'écrit qu'au changement | idem | 1 |
| F7 | moyenne | projekte/export.js | PDF projet : Summe ≠ lignes (Ist corrigé) sans un mot → phrase « von Hand korrigiert » | ba04-f7-f12-texte-und-rechnen.test.js | 1 |
| F8 | moyenne | projekte/logic.js `projektIstRand` + ProjekteBereich | « Verlängerung … gemessen » sur des Schichten à venir → paramètre `heute` (jour de Berlin) ; absent = règle d'avant | idem | 2 |
| F9 | moyenne | projekte/nachtrag.js:312 | « 1 liegen seit über 14 Tagen » (faux pour un genehmigt au seuil 7) → « 1 liegt seit mindestens N Tagen » (durée réelle) | idem | 2 |
| F10 | basse | projekte/lvLose.js | cloche « über 1 Lose » → « über 1 Los » | idem | 1 |
| F11 | basse | ProjekteBereich.jsx (7 endroits) | « 2 Nachtrag offen », « 1 Schichten », « Baustelle(n) » → le nombre accorde le mot (`zahlWort`) | ba04-f11-h2-zahlwort-und-glocke.test.jsx | 2 |
| F12 | basse | logic.js `unbekannteNummern` | numéro des seules Schichten stornées proposé comme projet → ignoré (règle n°116) | ba04-f7-f12 | 1 |
| F13 (écran) | basse | ProjekteBereich.jsx (2 champs Budget) | budget −5000 accepté → `min={0}` (« Mindestens 0 — Wert unverändert ») | ba04-f13-budget-nie-negativ.test.jsx | 1 |
| H2 | moyenne | projekte/components/LvWaechter.jsx + lvGesendet.js (neuf) | alarme LV rangée puis revenue dans la session : jamais reposée (`gesendet` jamais purgé) → purge après rangement | ba04-f11-h2 | 2 |
| E1 | erreur vue | ProjekteBereich.jsx:874 | navigateur : « whitespace text nodes cannot be a child of <tr> » à l'ouverture d'un projet → espace retiré | ba04-e1-tarif-kopf-ohne-leerzeichen.test.jsx | 1 |
| W1577 | INCOMPLET → OK (côté projekte) | ProjekteBereich.jsx (KW dépliée) | Baustellen d'une KW sans lien → bouton « 📥 Postfach » (vue postfach, clé KW|Kasten) ; vu au navigateur | ba04-w1577-kw-baustelle-zum-postfach.test.jsx | 1 |
| D1 | erreur vue (FAUX) | dokumentation/buecher/projekte.js:26 | Dokumentation › Projektmanagement › « Inhalt anzeigen » : « Budget undefined » ×2, titre = id, Fokus aveugle — le livre lisait name/nummer, la porte rend titel/pnr → les deux formes sont lues ; vu au navigateur après correction : 0 « undefined » | dokumentation/__tests__/ba04-d1-projektbuch-liest-titel-und-pnr.test.js | 2 |
Wagon 2 = D1 (après le wagon 1). Constat NON corrigé (dit) : le même livre teste `ist.schichten.some(...)` alors que `projektIst` rend un NOMBRE de Schichten — l'activité d'un projet dans la période ne se lit jamais par ses Schichten ; sans effet aujourd'hui (un projet sans `status` passe pour « laufend » et entre au livre), mais un projet archivé y reste toujours. À dater par les Schichten avant de filtrer l'archive.
Total wagon 1 : 8 bancs neufs, **24 rouges avant → verts**. Bancs ré-ancrés (fait gardé inchangé) : `m1c-gf-c-06-soll-blur-nur-bei-aenderung.test.jsx` (injection de `feldGeaendert`), `src/__tests__/audit.projekte-nachtrag.test.js:164` (texte F9). Aucune borne montée. Nombre de lignes de ProjekteBereich.jsx (1202) et LvLosePanel.jsx (216) inchangé (fichiers cités par numéro de ligne).

## 3. Fautes routées (bus)
- `20261111T215651Z-M1_ba-04-A-pv9r` → A : ba04-1 (F4, repository.js `loeschen` laisse des Nachträge orphelins), ba04-2 (F13 côté repository), ba04-3 (H1 DatumFeld ne suit pas defaultValue), ba04-4 (H3 nichtkonformitaeten « zwilling », à reproduire), + 3 écarts Wortlaut hors périmètre (Akte/Checkliste à la main seulement W:5473 ; Kontrolle une seule KW W:5491 ; droits QM/Kontrolle plus étroits que W:5704).
- `20261111T215704Z-M1_ba-04-M2_s-chantier-xnrl` → M2.s-chantier : ba04-5 (dateien BaustellenPostfach.jsx:710 ne lit pas la cible du lien W1577 — patch collé).

## 4. Erreurs vues (local seulement : vite dev 127.0.0.1, Playwright, réseau bloqué hors 127.0.0.1, profil Geschäftsführung du harnais `?dev=dispo`)
| écran | 390 | 820 | 1440 | console | requêtes en échec | temps (clic → texte stable) |
|---|---|---|---|---|---|---|
| Projekte (liste) | OK | OK | OK | 0 | 0 | 1,29–1,31 s |
| Projekt (fiche Kaiserslautern Hbf) + PDF | OK | — | OK | **1 erreur → 0 (E1)** | 0 | 1,60–1,63 s ; PDF téléchargé `Josan_Projekt_…_2026-11-11.pdf` |
| Dokumentation | OK | OK | OK | 0 | 0 | 1,30–1,32 s |
| Dokumentation › 17 Abteilungen › Inhalt anzeigen → PDF (390 px) | OK | — | — | 0 | 0 | 0,85 s chacune ; 16 PDF téléchargés ; « Mitarbeiter-Chronik » : PDF grisé sans personne choisie (attendu) ; **Projektmanagement : « Budget undefined » → D1 corrigé** |
| Durchführung | OK | OK | OK | 0 | 0 | 1,87–2,07 s (le plus lent) |
| Verlauf | OK | OK | OK | 0 | 0 | 1,31–1,33 s |
| Baustellen-Postfach via « 📥 Postfach » | OK | — | — | 0 | 0 | — |
Profils de plus (même balayage, 390/820/1440) : **Projektmanager** — Projekte, Dokumentation : propres (1,29–1,31 s) ; Durchführung, Verlauf absents du menu. **Einsatzleitung** — Dokumentation, Durchführung : propres (1,28–1,47 s) ; Projekte, Verlauf absents. **Teamleiter** — les quatre propres (Verlauf présent : « Verlauf global » de sa fiche de profil). Présences/absences conformes aux descriptions de « Profil wählen ».
Dokumentation « 📨 Senden » en DOUBLE CLIC (GF, 390, Einsatzleitung · Tag) : un seul envoi — Verlauf 0 → 1 ligne « Dokumentation … gesendet », une seule cloche « Dokumentation Einsatzleitung — 11.11.2026 » ; console vide (garde `busy` + `clientRequestId`).
Abschluss (Lohn-Monat, GF, 390) : mois en cours (11/2026, non terminé) → pas de « Monat schließen », état « offen » ; Prüfassistent « 3 schwere Punkte offen » ; console vide. Fermeture / réouverture et double clic NON joués (aucun mois clos dans la démo).
Observation HORS domaine (lohn, non vérifiée) : sous le profil Geschäftsführung, Lohn (automatisch) affiche « Beträge je Person nur für Lohn, Geschäftsführung und Administrator — diese Ansicht zeigt sie Ihnen nicht. » — phrase contradictoire pour un GF (à vérifier par le propriétaire de lohn).
Débordement horizontal : aucun (scrollWidth = largeur, aucun élément hors cadre). Textes anglais / undefined / NaN : aucun. Relevé mineur hors module : Verlauf à 1440 px, les liens « ✎ Diese Eintragung richtigstellen » (`.linkbtn`, styles.js) font < 24 px de haut (142 cibles) — même famille que R29A-10 déjà envoyée à A.u-styles ; non renvoyé.
NON fait (dit) : profils Mitarbeiter, Lohnbuchhaltung, QM ; gestes complets de Durchführung et Abschluss ; Dokumentation « Senden » (double clic) non joué ; collision réelle à deux navigateurs (les collisions F2/F3/F5 sont prouvées par bancs, pas par deux onglets).

## 5. Tableau d'audit Wortlaut → écran (58 exigences)
Bilan : 44 OK, 6 INCOMPLET, 4 FAUX, 4 NON VÉRIFIÉ. Après cette branche : n°10 (W:1577) OK côté projekte (dateien routé) ; n°15 (budget 80/100 % comme candidat, W:1570) **reclassé OK par décision** : `projekte/logic.js:459` « DÉCISION DU 13.08 (option 1) : garder l'alerte, hors de la liste des candidats » — décision acquise, non rouverte (le nom « défaut n°116 » du commentaire ne renvoie pas à la clause 116 du Wortlaut : à renommer un jour, sans effet).
| n° | exigence (Wortlaut) | profil(s) | écran / fichier:ligne | statut | preuve |
|---|---|---|---|---|---|
| 1 | « NOUVEAU PROFIL « PROJEKTMANAGER » — il porte le module » W:1559 | PM | `lib/roles.js:7`, `:359` (vues), `:1574-1575` (droit `projekte`), `:1139` (droit `nachtrag`) | OK | Le profil existe, voit `projekte` et écrit projets + circuit Nachtrag. |
| 2 | Créer un projet « Kunde + Projekt-Nr (+ Share-ID/SAP) + A-Nummern » W:1560 | PM, GF | `projekte/components/ProjekteBereich.jsx:439-475`, `anlegen` `:257` | OK | Formulaire « Neues Projekt » avec Titel, Kunde, PNR, Share-ID, SAP, A-Nr, von/bis, Budget ; bouton masqué sans `darfProjekt`. |
| 3 | « einstellen le budget prevue pour le projet mis par le kunde » W:1554 | PM, GF | `ProjekteBereich.jsx:471`, `:842` | OK | Champ « Budget (€, vom Kunden) » à la création et dans la fiche, désactivé sans droit. |
| 4 | Soll « tout einstellbar EN DÉTAIL : prix/heures par fonction, matériel, personnel, exigences » W:1563-1566 | PM, GF | `ProjekteBereich.jsx:842-914` | OK | Budget, Soll-Personal, Anforderungen, Zeitraum, matrice heures × prix par code, Soll-Material, tous en `onBlur` sous `darfProjekt`. |
| 5 | « CATALOGUE PAR KUNDE, ajustable par projet » W:1566 | PM, GF | `ProjekteBereich.jsx:627-660` ; `projekte/logic.js:65` (`preisVon`) | OK | Grille « Preiskatalog je Kunde » ; `preisVon` prend le prix du projet, sinon celui du catalogue Kunde. |
| 6 | « LE IST vient du plan (zéro double saisie), valorisé … budget consommé » W:1567-1568 | PM, GF, TL, ST (lecture) | `logic.js:139` (`projektIst`), `ProjekteBereich.jsx:193-204` | OK | L'Ist se calcule depuis `weeks` (plan) et le prix ; `budgetStand` en tire le consommé. |
| 7 | « la ligne ist doit etre editable … champ vidé = retour à l'automatique » W:1576, W:1582-1586 | PM, GF | `ProjekteBereich.jsx:890-905` ; `logic.js:283` (`mitIstKorrektur`) | OK | Ligne « Ist (h) ✎ », valeur du plan en placeholder, vide = automatique ; budget et candidats lisent la valeur corrigée (`:197`, `:204`, `:215`). |
| 8 | « Soll/Ist par période » W:1568 | PM, GF | `ProjekteBereich.jsx:936-958` | INCOMPLET | Le tableau par période montre Schichten, Stunden, Verbraucht — aucune colonne Soll ni écart par période. |
| 9 | « le classement se fera de kw a kw, par mois, par ans » W:1554 | PM, GF, TL | `ProjekteBereich.jsx:924-928` | OK | Onglets KW / Monat / Jahr au Verlauf du projet. |
| 10 | « une KW dépliée montre ses Baustellen avec lien vers le Postfach existant » W:1577-1578 | PM, GF | `ProjekteBereich.jsx:952-957` | INCOMPLET | La ligne dépliée n'est qu'un `<span>` (titre, A-Nr, PNR, KW) : aucun lien vers le Baustellen-Postfach, alors que l'en-tête `:7` l'annonce. |
| 11 | Les Baustellen se classent « par kunde, par projetnr, par Anummer » W:1554 | PM, GF | `ProjekteBereich.jsx:576-620` | OK | « Baustellen-Register — nach Kunde, Projekt-Nr, A-Nummer, SAP » avec recherche et Kunde dépliable. |
| 12 | Fusion « même NOM, même A-NUMMER ou même PROJEKT-NR (regroupement transitif) », insensible à la casse W:1608-1618 | tous lecteurs | `logic.js:494-560` (`baustellenRegisterRoh`) | OK | Clés `n:`/`a:`/`p:` normalisées en minuscules, clusters touchés fusionnés ; Storniert exclu. |
| 13 | Le projet « propose ses Baustellen » (clic « übernehmen ») « et accepte la main » W:1620-1632 | PM, GF | `ProjekteBereich.jsx:790-831`, `uebernehmen` `:247` | OK | Liste des rattachés (retirables), Vorschläge du même Kunde avec bouton, champ de saisie manuelle — rien d'automatique. |
| 14 | Candidats Nachtrag : « heures dépassées, fonction hors devis, matériel au-delà, hors Zeitraum » ; « AUSFALLSCHICHT BEZAHLT = TOUJOURS candidate » W:1569-1571 | PM, GF | `logic.js:370-430`, `:172-183` ; `ProjekteBereich.jsx:963-1020` | OK | Cinq familles de candidats calculées (dont `af:` pour chaque Ausfall), bouton « Als Nachtrag erfassen ». |
| 15 | Candidats Nachtrag aussi sur « budget 80/100 % » W:1570 | PM, GF | `logic.js:467` (`budgetHinweis`), `:61` ; `ProjekteBereich.jsx:729-739` | FAUX | Le seuil 80/100 % a été sorti des candidats et n'est plus qu'une alerte de pilotage (commentaire « DÉFAUT n°116 », qui n'est pas une clause du Wortlaut) : il n'est plus possible de l'« erfassen ». |
| 16 | Circuit « erfasst → eingereicht → genehmigt/abgelehnt → abgerechnet » (+ étape Prüfung) W:1571-1572, W:1866-1870 | PM, GF | `projekte/nachtrag.js:144-150` ; `ProjekteBereich.jsx:1077-1131` | OK | Une seule table `NACHTRAG_UEBERGANG`, lue par l'écran et le repository ; boutons « → » par pas autorisé. |
| 17 | « seule la GF peut mettre genehmigt/abgelehnt » W:1870, W:2240-2241 | GF | `nachtrag.js:161` ; `projekte/repository.js:678-686` ; `lib/befehle.metier.js:247` ; `roles.js:1140` | OK | `istGf` calculé du droit `nachtrag.entscheiden` (master, chefin) et refusé à la porte sinon. |
| 18 | « DOCUMENT EXPORTABLE de l'app (PDF avec tous les numéros) » W:1572-1573 | PM, GF | `projekte/export.js:19-37` ; `ProjekteBereich.jsx:1127` | OK | Le PDF du Nachtrag porte Kunde, Projekt-Nr, Share-ID, SAP, A-Nummern et numéro de Nachtrag. |
| 19 | « genehmigt remonte dans l'Erlös du Statistikers » W:1573 | ST | `statistik/components/StatistikBereich.jsx:924` ; `nachtrag.js:199` | OK | La statistique lit les Nachträge ; seul genehmigt/abgerechnet produit un Erlös. |
| 20 | §9.4 « La marge ACQUISE et la marge possible ne se confondent plus … dépassement de budget en euros » W:1968-1971 | PM, GF | `ProjekteBereich.jsx:745-770` | OK | Forecast avec chip « Budget überschritten : X € ». |
| 21 | Annuler / modifier un Nachtrag (storno avec motif, modification avant envoi) — circuit W:1571 | PM, GF | `nachtrag.js:145-146` ; `ProjekteBereich.jsx:1114`, `:1166-1200` ; `repository.js:762-806` | OK | Storno avec motif obligatoire ; modification en erfasst/Prüfung seulement, tracée au Verlauf. |
| 22 | Imprimer / exporter le projet (document exportable W:1555) | PM, GF, TL | `ProjekteBereich.jsx:678`, `:420-427` | OK | Bouton « PDF » → `projektDokument` avec tous les numéros et la vue de période choisie. |
| 23 | Retrouver un projet / un Nachtrag | tous lecteurs | `projekte/sucheQuellen.js:1-12` ; register `ProjekteBereich.jsx:584-586` | OK | Sources de recherche Projekte et Nachträge + recherche dans le registre. |
| 24 | S7 « Machbarkeit prüfen » W:6488 | PM, GF | `projekte/components/MachbarkeitPanel.jsx` ; `ProjekteBereich.jsx:781` | OK | Panneau dans la fiche projet ; variante choisie par un humain, tracée au Verlauf. |
| 25 | « LE BOUTON « AKTE ANLEGEN » S'AFFICHE POUR TOUT LE MONDE … les quatorze profils » W:5595-5603 | tous | `roles.js:1586` ; `phasec/PhaseCSchirme.jsx:279` | FAUX¹ | `akte` = `ALLE_PROFILE` sauf `qm` (commentaire « 27.10.2026 R3.3 Inhaber-Entscheid ») : 13 profils, pas 14. |
| 26 | « chaque baustelle doit erzeugen automatiquemet un baustelle checkliste » ; « Akte anlegen reste un rattrapage » W:5473-5487 | EL, GF, tous | `phasec/PhaseCSchirme.jsx:285-311` ; `projekte/repository.js:253` | INCOMPLET | Akte et Checkliste ne naissent qu'au clic « Akte anlegen » : aucun appel à `aktenRepository.konsolidieren` à la pose du Kasten ou à l'import Dispo (seuls appelants : PhaseC, LnwTab, démo). |
| 27 | « UNE CHECKLISTE PAR A-NUMMER » ; section A si JOSAN, B si Fremdfirma, « entfällt » pour l'autre W:5631-5645 | EL, GF, PM | `projekte/components/Checkliste.jsx:195-198`, `:502`, `:531`, `:549` | OK | Section choisie par le propriétaire de l'Auftrag, autres A-Nummern nommées, cas « gemischt » renvoyé au Kasten. |
| 28 | Brouillon au Baustellen-Postfach ; « si le plan a changé, une version neuve » ; « rien n'a changé, rien n'est écrit » W:5608-5617 | droit `dateien` | `Checkliste.jsx:699-712` ; `PhaseCSchirme.jsx:350-365` | OK | « Entwurf in das Baustellen-Postfach legen » / « Neue Version aus dem aktuellen Plan erzeugen » via `dokumentAblage.nachfuehren`. |
| 29 | Note 29 amendée : chaque point « se coche PAR LA PERSONNE QUI A CONTRÔLÉ … nom, l'heure et son rôle, journalisé au Verlauf » W:5221 | `checkliste_abzeichnen` | `projekte/repository.js:205-237` ; `PhaseCSchirme.jsx:477`, `:492-506` | OK | `geprueftVon`, `geprueftAm`, `rolle` écrits ; `logEreignis("checkliste_punkt_geprueft")`. |
| 30 | Kontrolle « une par chantier … sa date est la période d'intervention (du premier au dernier jour) » ; « jamais deux Kontrollen vivantes » W:5491-5502 | EL, QM, PM | `lib/kontrolle.js:549-555`, `:809-818` | INCOMPLET | La préparation se borne à UNE semaine (`week.monday` + jours choisis) : un chantier sur plusieurs KW n'a pas un Kontrollzeitraum « du … au … » couvrant tout son Einsatzzeitraum. |
| 31 | « Le bouton de la Baustellenkontrolle est ouvert à TOUT LE MONDE (tous les profils) » W:5703-5704 | tous | `PhaseCSchirme.jsx:104` ; `roles.js:1338-1339` ; `lib/rechteKatalog.js:158` | FAUX¹ | Préparer = droit `dateien` (9 profils) OU `sonder.kontrolle_vorbereiten` (master, EL, QM, PM) — ST, Material, Unterkunft, Fahrgemeinschaft n'ont pas le bouton (commentaire « QCM C9 · Inhaber 30.10 »). |
| 32 | QM-Freigabe du modèle de Kontrolle « par le Teamleiter, la GF et l'Administrator » (+ QM, W:6228) ; pour UNE version ; retrait avec motif ; Verlauf + cloche GF/TL W:6046-6055 | TL, GF, QM | `projekte/qmFreigabe.js:64`, `:124`, `:174-202` ; `KontrolleVorbereiten.jsx:279-303`, `:376-395` ; `roles.js:1608` | OK | Donne / retire (motif obligatoire), passe au Verlauf et notifie chefin, teamleiter, qm. |
| 33 | « On signe dans l'app » (EL, SA, Lagerist, Sakra) ; version entièrement signée figée W:5841-5851 | EL, MA (Sakra) | `PhaseCSchirme.jsx:770-800`, `:885`, `:1030` | OK | Signature par zone (`darfZoneUnterschreiben`) branchée sur Checkliste et Kontrolle ; le chemin papier (dépôt de la pièce signée) n'a pas été relu. |
| 34 | « « IN DER APP SENDEN » EST OUVERT À TOUS LES PROFILS … aux quatorze profils » W:5714-5720 | tous | `roles.js:1594` ; `PhaseCSchirme.jsx:584` | FAUX¹ | `dokument-senden` = `ALLE_PROFILE` sauf `qm` (commentaire « 27.10.2026 W4 »). |
| 35 | Checkliste / Kontrolle : « PDF herunterladen », « Drucken », « Per WhatsApp », « In der App senden » ; pas d'envoi tant qu'une case obligatoire est ouverte W:5664-5683 | tous | `PhaseCSchirme.jsx:863-898`, `:1008-1042` → `dateien/components/DokumentAnsicht.jsx`, `lib/dokument/teilen.js` | NON VÉRIFIÉ | Les quatre gestes vivent dans `DokumentAnsicht`/`teilen.js` (hors périmètre), non relus ici ; seuls les droits passés ont été vus. |
| 36 | Noms des gabarits pris dans « abgerechnet als » W:5620-5628 ; Betra/SiPla depuis le Schicht-Detail W:5652-5662 | — | `lib/checkliste.js`, `lib/kontrolle.js` | NON VÉRIFIÉ | Règles portées par `lib/**`, hors périmètre, non relues. |
| 37 | Durchführung « par DIFFÉRENCE » : ce qui s'est passé comme prévu en une ligne, les différences détaillées W:2068-2072 | EL, TL, LB | `durchfuehrung/components/DurchfuehrungBoard.jsx:39`, `:199` | OK | `schichtDifferenz` appelée dans le board. |
| 38 | Constat « Alle als durchgeführt » + exceptions ; « nicht durchgeführt » : motif obligatoire, MA informé | EL, TL, LB, GF | `DurchfuehrungBoard.jsx:499-507`, `:614-631` ; `roles.js:1106` | OK | Bouton global, motif `JosanWahl` obligatoire, « Speichern & Mitarbeiter informieren ». |
| 39 | §5.2 correction dans un mois fermé : « profil autorisé, motif obligatoire, entrée au Verlauf sous son nom (« späte Korrektur » / « Nachtrag nötig »), et « Alle als durchgeführt » saute ces Schichten EN LE DISANT » W:2242-2250 | EL, GF, LB | `DurchfuehrungBoard.jsx:317-318`, `:501-507`, `:598-607` ; `durchfuehrung/abschluss.js:113-157` ; `durchfuehrung/repository.js:152`, `:241` | OK | `korrekturPruefen` refuse sans profil/motif, le toast compte les Schichten sautées. |
| 40 | Retour arrière : « Feststellung zurücknehmen » | EL, TL | `DurchfuehrungBoard.jsx:277-290`, `:589` | OK | Confirmation avec « Grund (Pflicht) ». |
| 41 | §5.2 Abschluss-Ampel Grün/Gelb/Rot « Câblée dans le Kasten » W:1815-1822 | EL | `durchfuehrung/abschluss.js:60` ; `legacy/App.jsx:10211` ; `DurchfuehrungBoard.jsx:40` | OK | Ampel calculée dans le module, appelée dans le Kasten (legacy) et le board. |
| 42 | Monatsabschluss : « ce qui est offen doit etre ouvrable » vers Bestätigungen, Cockpit, Kraftstoff, LN, Kosten-Zuordnung W:2134-2145 | LB, GF | `abschluss/components/MonatsAbschluss.jsx:41-47`, `:288-311` | OK | Table `ZIEL`, bouton « N offen → » qui appelle `goto(view)`. |
| 43 | « LA CLÔTURE SUIT LE MOIS CALENDAIRE » W:791-795 | LB, GF | `abschluss/logic.js:216`, `:551-562` ; `MonatsAbschluss.jsx:325-336` | OK | Mois = `YYYY-MM` du jour civil ; fermeture seulement après la fin du mois. |
| 44 | Fermer / rouvrir le mois : droit Lohn + GF + Admin ; réouverture avec motif au Verlauf | LB, GF | `roles.js:1142` ; `MonatsAbschluss.jsx:124`, `:179-243` | OK | `darfSchliessen` = domaine `abschluss` ; fermeture forcée notée ; réouverture motivée, GF et Lohn notifiés. |
| 45 | ⑤ « le livre du mois de chaque Abteilung se produit et s'archive de lui-même au Monatsabschluss » W:4462-4464 | LB, GF | `abschluss/repository.js:284-291`, `:418-438` | OK | `monatsBuecher` → `dokumentationRepository.monatArchivieren`, échecs nommés dans le toast. |
| 46 | Documentation « par jour, par mois ou par an » (+ ⑦ la Woche) W:4188, W:4466 | toutes Abteilungen | `dokumentation/logic.js:85-86` ; `DokumentationBereich.jsx:72`, `:88` | OK | Périodes tag / woche / monat / jahr. |
| 47 | « envoyée à la Chefin, au Teamleiter ou au Master » W:4188 | GF, TL | `dokumentation/logic.js:325-328` ; `DokumentationBereich.jsx:420-427` | OK | Trois destinataires `dispo:chefin`, `dispo:teamleiter`, `dispo:master`. |
| 48 | « voir d'abord la documentation … avant de pouvoir la télécharger ou l'envoyer » W:4335-4350 | toutes | `DokumentationBereich.jsx:144`, `:365-367`, `:410-427` | OK | PDF et Senden désactivés tant que « Inhalt anzeigen » n'a pas été fait pour ce choix. |
| 49 | Einsatzleitung : « ne doit prendre en compte que le Mitarbeiter qui est sur „abgerechnet als“ » W:4188 | EL | `dokumentation/buecher/einsatzleitung.js:178-188` | OK | `strengAbgerechnet` pour la vue Einsatzleitung et la variante client. |
| 50 | ④ Bautagebuch « für den Auftraggeber » ; ⑭ pièces en ZIP ; Baustellen- et Fahrzeug-Postfach téléchargeables W:4188, W:4453-4473 | EL, GF | `DokumentationBereich.jsx:154-187`, `:412-418`, `:500-510` ; importé par `dateien/components/BaustellenPostfach.jsx:74`, `fuhrpark/components/FuhrparkBereich.jsx:84` | OK | Bouton « Für den Auftraggeber (PDF) », option ZIP, `PostfachDownload` dans les deux Postfächer. |
| 51 | Verlauf « qui a fait quoi … accessible pr l'administrateur, le geschaffuhrung et le chef d'equipe » ; filtres, archives, CSV, lecture seule W:1246-1254 | GF, TL (+QM) | `verlauf/components/VerlaufView.jsx:241-294`, `:392-417` ; `roles.js:222-223`, `:269`, `:546` | OK | Filtres domaine/personne/période/recherche, archives, CSV ; QM lit aussi (profil créé plus tard). |
| 52 | §12.3 « Il dit ce qu'un changement a ENTRAÎNÉ … Un événement NE SE MODIFIE PAS : corriger écrit une entrée de plus » W:1973-1977 | GF, TL | `VerlaufView.jsx:321-333`, `:594-606` ; `verlauf/repository.js:289-291` | OK | Ligne « ➜ » des conséquences ; Richtigstellung ajoute une ligne, l'originale reste. |
| 53 | S6 mémoire d'expérience : carte dans la LNW-Vorbereitung, l'Unterkunft-Entscheidung, les propositions Material ; leçon close ne réapparaît pas W:6366, W:6381 | TL, GF (écrire) ; tous (lire) | `ln/components/LnwTab.jsx:59` ; `unterkunft/components/UnterkunftEntscheidung.jsx:106` ; `material/components/MaterialVorschlaege.jsx:28` ; `erfahrung/lageQuellen.js` ; `roles.js:1740` | OK | La carte est montée dans les trois ; « Lehre festhalten » sous le droit `erfahrung`. |
| 54 | Anforderungen (Dispo → MA) avec Frist, relance, retrait — **aucune clause** (module du 07.11, le Wortlaut s'arrête au 06.11) | EL | `anforderungen/components/DispoAnforderungen.jsx:70`, `:113-114`, `:130` | OK | Frist obligatoire, « Erinnern », « Alle Überfälligen erinnern », « Zurückziehen ». |
| 55 | Une Anforderung « Tankbeleg / LN senden » se ferme avec SON Beleg (décision D2, `anforderungen/ENTSCHEIDUNGEN-1111.md`) — hors Wortlaut | MA | `MaFuerDich.jsx:126-133` ; `kraftstoff/repository.js:702` ; `ln/repository.js:71` | INCOMPLET | Les flux Kraftstoff et LN ne répondent jamais à l'Anforderung : elle reste ouverte chez le MA et chez la Dispo même après dépôt du Beleg. |
| 56 | Cartes « Erinnerung » et « Dokument anfordern » dans le Für dich du chat — hors Wortlaut | MA | `chat/maKanaele/todoKarten.js:56` ; `maTeamB1/TeamFuerDich.jsx:43` | INCOMPLET | `todoKarten` jette ces deux types : le MA ne les voit pas dans ce canal (documenté dans ENTSCHEIDUNGEN « Außerhalb des Perimeters »). |
| 57 | Suivi LV par positions et par Los (`projekte/lvLose.js`, 09.11) — **aucune clause** au Wortlaut | PM, GF | `projekte/components/LvLosePanel.jsx:155-216` ; `ProjekteBereich.jsx:786` | NON VÉRIFIÉ | Le code existe (import, alarme ≤ 25 %, « Nachtrag beantragen ») mais aucune phrase du Wortlaut ne sert de référence. |
| 58 | Baustellenkasten : « à cote de menge tu dois ajouter l unité » W:1576, W:1586-1590 | EL | Baustellenkasten (`legacy/App.jsx`), hors des 7 modules | NON VÉRIFIÉ | Hors périmètre ; seul l'usage de l'unité dans les candidats Nachtrag a été vu (`logic.js` lignes `eh`). |

## Compte

| statut | lignes |
|---|---|
| OK | 44 |
| INCOMPLET | 6 (n° 8, 10, 26, 30, 55, 56) |
| FAUX | 1 (n° 15) + 3 FAUX¹ (n° 25, 31, 34) = 4 |
| MANQUANT | 0 |
| NON VÉRIFIÉ | 4 (n° 35, 36, 57, 58) |
| **total** | **58** |

## Écarts détaillés

**n° 8 — Soll/Ist par période (INCOMPLET).** Le tableau des périodes (`ProjekteBereich.jsx:936-958`) n'a
que Schichten / Stunden / Verbraucht. Il manque une colonne Soll (heures ou € prorata du Zeitraum)
et l'écart. Correction dans le module : ajouter le Soll par période dans `logic.js` (période × Soll
réparti sur `projekt.zeitraum`), puis la colonne dans `ProjekteBereich.jsx:940` et `:944-947`. Reste
dans les 7 modules. Une décision du propriétaire est à prendre : répartition linéaire ou par jours planifiés.

**n° 10 — lien vers le Postfach depuis une KW dépliée (INCOMPLET).** `ProjekteBereich.jsx:953-956` rend
un simple `<span>`. Correction : bouton « Postfach » par Baustelle qui appelle
`zuSchirm("postfach", <clé Baustelle>)` (`modules/suche/ziel.js:35`, déjà utilisé par la Durchführung).
Reste dans le module projekte. Il faut vérifier que la clé attendue par le Baustellen-Postfach est la même que `bst.key`.

**n° 15 — budget 80/100 % comme candidat Nachtrag (FAUX).** Le Wortlaut W:1570 range « budget 80/100 % »
parmi les candidats que la machine pose. `logic.js:61` et `:467-480` l'ont retiré de `nachtragKandidaten`
pour en faire une simple alerte (`ProjekteBereich.jsx:729-739`), en citant un « n°116 » qui n'est pas la
clause 116 du Wortlaut (celle-ci parle de Storniert). Deux sorties possibles : (a) consigner ce choix au Wortlaut, ou
(b) ajouter un candidat `budget` dans `nachtragKandidaten` (`logic.js:370-430`) et garder l'alerte. Les deux
restent dans le module.

**n° 25, 31, 34 — droits plus étroits que le Wortlaut (FAUX¹).** Le Wortlaut ouvre à tous les profils
Akte anlegen (W:5595-5603), le bouton Kontrolle (W:5703-5704) et « In der App senden » (W:5714-5720). Le code
retire le QM de `akte` et de `dokument-senden` (`roles.js:1586`, `:1594`). Il limite aussi la préparation de la Kontrolle à
`dateien` + `sonder.kontrolle_vorbereiten` (`PhaseCSchirme.jsx:104`, `rechteKatalog.js:158`). Les
commentaires citent des décisions du propriétaire du 27.10 et du 30.10, qui ne figurent pas au Wortlaut. La correction est
hors périmètre : `src/lib/roles.js`, `src/lib/rechteKatalog.js` et la matrice serveur (migrations). Le
plus simple est de consigner ces trois décisions au Wortlaut. Sinon il faut remettre `ALLE_PROFILE` et ouvrir
`kannKontrolleVorbereiten` à tous.

**n° 26 — la Checkliste ne naît pas d'elle-même (INCOMPLET).** W:5480-5487 : « à la naissance d'un chantier
(Kasten posé au Wochenplan, import de la Dispo, réconciliation de la grappe), le dossier AKTE se consolide
et son brouillon de Checkliste naît avec lui … Le bouton « Akte anlegen » reste un rattrapage ». Aujourd'hui,
`aktenRepository.konsolidieren` (`projekte/repository.js:253`) n'est appelé que par un clic
(`PhaseCSchirme.jsx:285`, `ln/components/LnwTab.jsx:290`). Il faut un appel best-effort après l'écriture d'une
semaine ou d'un import, idempotent comme la porte. Cette correction est hors périmètre : elle touche l'écriture du
Wochenplan et l'import Dispo (`src/legacy/App.jsx` / `src/lib/**`). Le dépôt de la Checkliste exige en plus le droit `dateien`.

**n° 30 — la Kontrolle ne couvre qu'une semaine (INCOMPLET).** `lib/kontrolle.js:549-555` calcule le
Kontrollzeitraum depuis `week.monday` et les jours cochés de CETTE semaine. Un chantier sur plusieurs KW
n'obtient pas « du premier au dernier jour » de son Einsatzzeitraum (W:5495-5499). La correction est hors
périmètre (`src/lib/kontrolle.js`). Elle doit lire la grappe de l'Akte sur toutes les semaines, comme la
Checkliste le fait déjà par Zeitraum. Côté module, seule l'invite de `KontrolleVorbereiten.jsx:311` change.

**n° 55 — Anforderung Beleg jamais close (INCOMPLET, hors Wortlaut).** Après `belegEinreichen`
(`kraftstoff/repository.js:702`) et `einreichen` (`ln/repository.js:71`), il faut répondre à l'Anforderung
ouverte du même type avec `anforderungenRepository.antworten(id, { beleg })`, en best-effort, derrière un
interrupteur. La correction est hors des 7 modules (kraftstoff, ln). Le détail est dans
`anforderungen/ENTSCHEIDUNGEN-1111.md` point 3.

**n° 56 — deux types d'Anforderung invisibles dans le Für dich du chat (INCOMPLET, hors Wortlaut).**
`chat/maKanaele/todoKarten.js:56` rejette `erinnerung` et `dokument_anfordern`. Le chemin `MaFuerDich.jsx`
(module anforderungen) les montre bien. La correction est hors périmètre (modules chat et maTeamB1), comme le
décrit `ENTSCHEIDUNGEN-1111.md` points 1 et 2.

**NON VÉRIFIÉ (n° 35, 36, 57, 58).** Ces exigences vivent dans `lib/dokument/**`, `lib/checkliste.js`,
`lib/kontrolle.js` ou le Kasten (`legacy/App.jsx`), ou n'ont pas de clause (LV-Lose). Ces fichiers n'ont pas été relus
ligne à ligne : aucune conclusion n'est tirée.

## 6. Bancs joués (codes nus)
- `npx vitest run src/modules/projekte` → 71 fichiers / 518 tests : 0
- 142 fichiers voisins (tout test qui nomme projekte, ProjekteBereich, LvLosePanel, LvWaechter), après fusion du train @ba579f7185 : 142 fichiers / 2416 tests (+2 expected fail) : 0
- `npx eslint src/modules/projekte --quiet` : 0
- `npm run build` : 0
- Migrations : aucune.

## 7. RECENTRAGE TERRAIN (ordre du 11.11 ~21:40Z, prime sur l'ordre d'origine) — les gestes de ba-04
Banc terrain LOCAL : app construite (`vite build`, adresse de staging FACTICE), servie sur 127.0.0.1, Supabase remplacé par le double PGlite du dépôt (scripts/r33/boot-bank : welt.mjs + pgrest.mjs, toutes les migrations, droits par compte) ; connexion par le vrai formulaire avec le compte de chaque profil ; tout le reste du réseau coupé. Téléphone 390×844 (toucher). Rien vers staging ni prod.
| geste | profil(s) | verdict | étapes / attendu → obtenu | cause |
|---|---|---|---|---|
| Créer une Baustelle / un projet | Projektmanager → GF | **MARCHE** | « ➕ Neues Projekt » (136×44) → titre, Kunde, Projekt-Nr., A-Nr., Budget → « Anlegen » : écrit ; relu après rechargement ; la GF le voit. Double tap : un seul projet (« Dieses Projekt gibt es schon … » + « Projekt angelegt ✓ » affichés tous deux — deux messages pour un geste, mineur) | — |
| Documenter en photo depuis le chantier (en ligne) | Teamleiter, Einsatzleitung → GF | **MARCHE** | Postfach → « 📷 Foto » → Notiz → « 📷 Foto hochladen » (143×44) : photo rangée au Kasten, relue après rechargement, vue par la GF, ligne au Verlauf | — |
| … hors ligne puis reconnexion | Teamleiter | **PARTIEL** | bandeau « Deine Eingaben werden gespeichert und später gesendet » mais « Upload fehlgeschlagen — Keine Verbindung … erneut versuchen » ; rien gardé, rien renvoyé à la reconnexion (pas de doublon) | dateien/BaustellenPostfach.jsx:483-503 → FAUTE ba04-6 à M2.s-chantier (bus …-ly4u) |
| … QM, Mitarbeiter | QM, MA | hors Wortlaut | pas de « Foto hochladen » : `DARF_FOTO` = master, chefin, teamleiter, einsatzleiter (BaustellenPostfach.jsx:94) ; aucune clause ne le demande au QM ni au MA (l'Einreichen du MA est au poste ba-01) | — |
| Cocher les tâches de Durchführung (en ligne) | Einsatzleitung, Teamleiter | **MARCHE** | « ✓ Durchgeführt » (315×44) : double tap = UNE Schicht ; relu après rechargement ; ce que coche l'EL est vu par le TL ; Verlauf « Durchführung bestätigt » ; « ✗ Nicht durchgeführt » exige un Grund (liste) | — |
| … hors ligne | Einsatzleitung, Teamleiter | **PARTIEL** | refus « Stand des Monatsabschlusses nicht lesbar — wie geschlossen behandelt: Grund ist Pflicht … — bitte erneut versuchen, sobald der Monatsabschluss gelesen werden kann » : rien perdu, rien doublé, mais le message ne dit pas « kein Netz » et parle d'un Grund qu'on ne peut pas saisir sur ce bouton | décision (b) du 06.11 (abschluss/monatUnlesbar.js:30, durchfuehrung/repository.js:167) — décision acquise, non rouverte |
| Abschluss / Abnahme : Akte + Checkliste | Teamleiter, Einsatzleitung, Projektmanager, QM | **MARCHE** | « Akte anlegen und Entwurf erzeugen » (TL) → AKTE-2026-0001, vue par l'EL ; cases OK (44×44) : PM coche (nom · heure · rôle), double tap = un geste, relu après rechargement ; QM reprend → « Zurückgenommen · … » tracé. TL/EL : cases en image seule (droit `checkliste_abzeichnen` = projekte + QM, décision A14 du 27.10, phasec/PhaseCSchirme.jsx:477 — déjà au tableau d'audit) | console : 403 RLS à la 1re écriture de state:dokumentationen, rejouée par RPC → FAUTE ba04-7 à A.chef-lib (…-bcv3), non bloquant |
| … Monatsabschluss, mois passé (10/2026) | GF | **MARCHE** (après correction A1) | Monat & Statistik › « ‹ » Oktober › « Öffnen in Lohn-Monat → » ouvrait le Prüfassistent sur **2026-11** (mois perdu) → corrigé : il ouvre **2026-10** (A1, vu au banc). « 🔒 Trotzdem schließen » (191×44) → question avec motif obligatoire + mot « SCHLIESSEN » → double tap = UNE clôture ; « ✓ geschlossen · Geschäftsführung » relu après rechargement ; cloche « Lohnmonat geschlossen — 2026-10 ». « Monat wieder öffnen » → motif → question → « Öffnen » : sauvegarde « Stand vom … » posée, mois « offen » | A1 : abschluss/components/MonatsAbschluss.jsx:351 (corrigé, banc ba04-a1, 1 rouge → vert) |
| … signature du document | — | NON joué | « Unterschrieben wird am abgelegten Dokument » : geste de signature = poste ba-03 | — |
| Retrouver l'historique (Verlauf) | Teamleiter, GF | **MARCHE** | la photo et « Durchführung bestätigt » du TL sont au Verlauf ; recherche « Foto » trouve ; filtre « Wer » ; « ⬇ CSV » télécharge (« Verlauf_2026-11-11_teilweise-6-von-10.csv » sous filtre) | — |
| Mitarbeiter | MA | sans objet | ses onglets (Heute, Plan, Stunden, Team, Tank, Material) ne portent aucun écran de ce domaine ; ses gestes sont au poste ba-01 | — |
Rejeu demandé par M1 (22:44Z) : photo hors ligne sur **a/ba06-t2-offline-index-1111 @4b03f676c2** → TOUJOURS PARTIEL : la seule requête hors ligne est `GET app_state?…key=eq.file:<id>` = `sKopf` de src/lib/files.js:39 (garde « binaire confirmé »), qui tombe AVANT `dateiIndexieren` (l.48, ce que corrige ba06-t2) ; les `file:` sont hors du miroir hors ligne → envoyé à A.chef-lib (bus …-54zn). Durchführung hors ligne sur m1/ba-01-zeit-offline-1111 : branche pas encore poussée à 22:46Z — à rejouer.
Fautes nommées par M1 (22:41Z) : **Lohnbuch homonyme** (dokumentation/buecher/lohn.js:54,63 ; M2 lohn.md:108) — PRISE et CORRIGÉE (banc ba04-l1, 2 rouges → 4 verts) ; **revue durchfuehrung H3** (Krankmeldung « krank-df » non retirée) — PRISE : côté durchfuehrung, la Verwaltung reçoit « Krank gemeldet zurückgenommen — Krankmeldung prüfen » (banc ba04-h3, 2 rouges → 3 verts) ; le retrait automatique (porte neuve dans abwesenheit) → FAUTE ba04-8 à M1.c-zeit et A (…-7y07, …-qfva). Annonces « pris » : A …-k3qi, M2.audit-unterkunft-projekte …-pdic.
Aucun geste BLOQUÉ dans mon domaine → aucun URGENT « BLOQUANT TERRAIN », aucun WAGON EXPRESS.
FAUTES de M2.audit-unterkunft-projekte (boîte M1.c-projekte, 21:48Z), lues : aup-pj-03 = F7 (fait ici) ; aup-pj-04 (Menge de « Bearbeiten » hors `positionen[]`), aup-pj-06 (= F4, envoyée à A), aup-dk-01/02/03 → fichiers gelés par le Lot C (projekte/repository.js, dokumentation/repository.js, archiv.js) : non prises ; aup-pj-05 (numéro Nachtrag) → la numérotation est réécrite par le Lot C (nachtragNummer.js) : non prise. Aucune ne bloque un geste du terrain.
Règle de commit reçue de M1 (21:33Z, rappel 22:17Z) : plus aucune ligne de signature à partir de ce commit ; les commits déjà poussés qui en portent restent tels quels (aucun force-push).

## POINT D'ARRÊT (11.11 ~22:20Z)
Tête poussée = dernier commit de cette branche ; WAGON 1 (bus …-A-1bey) et WAGON 2 (…-A-ae33) rendus à A ; FAUTES …-A-pv9r et …-M2_s-chantier-xnrl envoyées ; boîte du bus vide ; rien en cours non poussé. Fait : sections 2–5. Reste, dans l'ordre : (1) VERDICT de A sur le wagon 1 et sur les FAUTE ba04-1..5 ; (2) gestes : Durchführung (Klärung traitée de bout en bout) ; Abschluss fermer/rouvrir sur un mois passé ; profils MA / Lohn / QM ; constat ist.schichten du livre Projektmanagement ; (3) INCOMPLET restants du tableau dans mes modules : Soll par période dans le tableau du projet (ProjekteBereich.jsx:936-958) ; (4) revue en profondeur d'erfahrung (jamais commencée selon a/rev-erfahrung) ; (5) F14 (vitesse : lectures en série) ; (6) à chaque « TRAIN n en prod » : merge de la tête.
