# Entscheidungen ohne Rückweg — inventaire exhaustif

**Audit lecture seule du 04.09.2026.** Aucune écriture applicative, aucun git, aucun réseau.
Périmètre : les 26 `src/modules/*/`, `src/legacy/App.jsx` (11 662 lignes), `src/lib/`, `docs/`.
Chaque verdict porte un `fichier:ligne` relu. Aucune impression.

---

## La question de le propriétaire — 04.09.2026, 02 h 40, à l'écran

> Une demande de carburant TRANCHÉE (carte « T4-MA-STORNO — ABGELEHNT », Vorschlag 6,98 €,
> Freigegeben « — », Ablehnungsgrund) ne peut plus être reprise : aucun bouton pour rouvrir,
> corriger le montant ou changer la décision avec un motif.
>
> « Ce n'est pas possible de *wieder bearbeiten* quelque chose de déjà tranché ; il y a des
> écrans et fonctions manquantes ; et il y a beaucoup de situations exactement semblables
> dans l'application. »

**Il a raison, et le chiffre est plus lourd que le soupçon : le motif revient ≈175 fois,
dont 70 sans aucune porte de retour.**

---

## Le constat, vérifié à la ligne

La carte est une `Kraftstoff-Anfrage`. Deux lignes l'enferment :

- `src/modules/kraftstoff/components/LeitstandAnfragen.jsx:48` — `const offen = a.status === "eingereicht";`
- `src/modules/kraftstoff/components/LeitstandAnfragen.jsx:187` — `{offen && (` … **tout** le bloc
  d'actions est dedans. Décidée, la carte n'a plus un seul bouton. Le champ « Freigegeben »
  redevient un `<b>` figé (`:175-179`).
- Et la porte refuserait de toute façon :
  `src/modules/kraftstoff/repository.js:807` — `if (a.status !== "eingereicht") throw new Error("Anfrage bereits bearbeitet")`.
  Même garde pour l'acceptation (`:538`), le contrôle du ticket (`:839`), les deux décisions
  de retenue sur salaire (`:946`, `:995`).

**Ce n'est pas une omission locale.** Et l'application contient déjà, écrite noir sur blanc,
la doctrine inverse — `src/modules/projekte/nachtrag.js:143` :

> `abgelehnt: ["pruefung"],   // un refus se retravaille, il ne s'efface pas`

Elle est appliquée aux Nachträge et aux congés. Elle ne l'est pas aux 70 autres décisions —
dont neuf sur onze du module qui manipule l'argent des salariés.

---

# 1. KRAFTSTOFF — le module le plus fermé

| situation | fichier:ligne | état / décision | écran de reprise aujourd'hui | rôle | verdict | porte à écrire |
|---|---|---|---|---|---|---|
| **Anfrage abgelehnt** | `repository.js:803`, garde `:807` | `abgelehnt` + motif | **aucun** (`LeitstandAnfragen.jsx:187`) | Kraftstoff-Manager | **IRRÉVERSIBLE** | `anfrageWiederOeffnen({anfrageId, grund, bearbeiter, rolle})` |
| **Anfrage angenommen — montant** | `repository.js:534`, garde `:538` | `betragFreigegeben` figé | **aucun** (`LeitstandAnfragen.jsx:175-179`) | idem | **IRRÉVERSIBLE — montant non corrigeable** | `freigabeKorrigieren({anfrageId, betragNeu, grund, bearbeiter})` |
| **Tankbeleg geprüft** | `repository.js:835`, garde `:839` | `geprueft`, Anfrage → `abgeschlossen`, saldo rebooké | **aucun** (`LeitstandBelege.jsx:244`) | idem | **IRRÉVERSIBLE** | `pruefungWiederOeffnen({belegId, grund})` |
| Beleg nachreichen après contrôle | `repository.js:665-667` | refus explicite, renvoie au chat | le chat de transaction (`TransaktionsChat.jsx`) | Mitarbeiter | **IRRÉVERSIBLE** (repli nommé) | — |
| **Lohnabzug bestätigt** | `repository.js:942`, garde `:946` | argent retenu sur la paie | **aucun** | Lohnbuchhaltung | **IRRÉVERSIBLE** | `lohnabzugStornieren({id, grund, bearbeiter})` |
| **Lohnabzug abgelehnt** | `repository.js:991`, garde `:995` | dette maintenue | aucun — **et le MA ne le voit même pas** : `MeineAnfragen.jsx:303` filtre `l.status !== "abgelehnt"` | — | **IRRÉVERSIBLE + invisible** | idem + retirer le filtre |
| Rückzahlung erledigt | `repository.js:1393` | quittance | aucun | Kraftstoff | **IRRÉVERSIBLE** | `rueckzahlungWiederOeffnen({id, grund})` |
| Tankbeleg direkt gelöscht | `repository.js:489` (`filter`) | pièce comptable détruite | aucune corbeille | Postfach | **IRRÉVERSIBLE** | soft-delete |
| Belegverlust / vorschussFehlend | `repository.js:751` / `:780`, garde `:787` | perte reconnue au compte | aucun | Kraftstoff | **IRRÉVERSIBLE** | `bewegungStornieren({bewegungId, grund})` |
| Zuordnung d'un Tankbeleg | `LeitstandZuordnung.jsx:147` `✎ Zuordnung ändern`, `:152` `✕ Zuordnung aufheben` | rattachement Baustelle | **oui** | Kraftstoff | **RÉVISABLE** | — |
| Aufrechnung freigeschaltet | `repository.js:1040`, case `LeitstandBelege.jsx:359` | bascule | **oui** | Kraftstoff | **RÉVISABLE** | — |

**Aucune écriture de ce module ne consulte le verrou du mois clos.**
`abschlussRepository.istGeschlossen` n'a que deux appelants dans tout le dépôt, tous deux dans
`durchfuehrung` (`repository.js:105`, `:321`).

**Bilan : 2 révisables · 0 sans écran · 9 irréversibles · 0 à dessein.**

---

# 2. ANTRÄGE · ABSCHLUSS · LOHN · LN

| situation | fichier:ligne | état / décision | écran de reprise aujourd'hui | rôle | verdict | porte à écrire |
|---|---|---|---|---|---|---|
| Antrag **abgelehnt** — la porte existe, l'écran l'ignore (`SonstigeAntraegeBereich.jsx:86`) | `antraege/timeline.js:73` « une décision se rouvre, elle ne s'efface pas » | `abgelehnt` | aucun bouton | décideur (chefin/teamleiter/master) | **RÉVISABLE SANS ÉCRAN** | un bouton, zéro code de porte |
| Antrag **genehmigt** — `timeline.js:72` ne mène qu'à `abgezogen/umgesetzt/entfallen` | `antraege/repository.js:330` | `genehmigt` + `abzugFaellig` figé (`:375-378`) | aucun | idem | **IRRÉVERSIBLE** | `genehmigungZuruecknehmen({id, grund, rolle})` |
| **Coupe du Vorschuss sur la paie** | `antraege/repository.js:599-613` | ligne d'`abzuege` écrite | `LohnabzuegeTab.jsx:249-260` seulement si `genehmigt` ; `abgezogen` → chip seule (`:232`) | Lohnbuchhaltung | **IRRÉVERSIBLE — argent, montant non corrigeable après écriture** | `abzugStornieren({id, abzugIndex, grund, akteur})` |
| Tausch **umgesetzt** (inscrit au plan) | `antraege/repository.js:523`, `timeline.js:75` sans sortie | `umgesetzt` | `SonstigeAntraegeBereich.jsx:127` texte seul | einsatzleiter/master | **IRRÉVERSIBLE** | `tauschZurueckdrehen({id, grund})` |
| Refus du collègue (Tausch) | `antraege/repository.js:291`, verrou `:299` | `abgelehnt` | `MaSonstigeAntraege.jsx:187-189` seulement si `kollege` | Mitarbeiter nommé | **RÉVISABLE SANS ÉCRAN** (par la Dispo) | `tauschKollegeAntwortZuruecknehmen(...)` |
| Suppression d'un Antrag | `antraege/repository.js:650`, hard delete `:653` | ligne détruite | **aucun appelant JSX** (`hooks.js:35`) | — | **IRRÉVERSIBLE + porte destructive orpheline** | corbeille `geloescht:true` |
| Check-in + note de ponctualité | `antraege/repository.js:815`, note `:856` | composante PÜNKTLICHKEIT figée | lecture seule | Mitarbeiter | **IRRÉVERSIBLE** | `checkinKorrigieren(...)` + `puenktlichkeitStornieren(refId)` |
| Demande **`entfallen`** | `antraege/timeline.js:59-65` | — | — | — | **À DESSEIN** : « une Schicht qui n'a plus lieu ne se rétablit pas dans le dos du demandeur — il redépose, et le circuit recommence proprement, avec sa trace. » | — |
| **Monatsabschluss** | `abschluss/repository.js:162` `oeffnen`, motif obligatoire `:168` | mois figé + photo | `MonatsAbschluss.jsx:226` « Monat wieder öffnen », champ motif `:229` | garde `rolleFehler` `:54-58` → master/chefin/lohn (`roles.js:695`) | **RÉVISABLE — le modèle** | — |
| Photo du mois (`schnappschuss`) | `abschluss/repository.js:4-7` | figée | — | — | **À DESSEIN** : « Rouvrir n'efface pas la photo… Effacer la photo à la réouverture rendrait la clôture inutile — il suffirait de rouvrir pour faire disparaître le passé. » | — |
| **Büro-Monat** | `lohn/buero.js:316` `monatOeffnen`, motif `:324` | verrou levé | `BueroTab.jsx:506` « Monat wieder öffnen » | `rolleFehler` `buero.js:92` | **RÉVISABLE** | — |
| Écriture Büro **validée** (`geprueft`) | `lohn/buero.js:158` | heures qui font foi | `BueroTab.jsx:466-473` chip verte, plus aucun bouton | Lohnbüro | **IRRÉVERSIBLE** | `pruefungAufheben(id, grund, akteur)` |
| Écriture Büro **corrigée** (heures/date) | aucune porte `bearbeiten` dans `buero.js` | montant d'origine | supprimer + re-saisir, mois ouvert seulement | Lohnbüro | **IRRÉVERSIBLE — champ non corrigeable** | `bearbeiten({id, stunden, von, bis, datum, notiz, grund, akteur})` |
| Suppression d'une écriture Büro | `lohn/buero.js:144` (`filter`) | ligne détruite | bouton `×` `BueroTab.jsx:475` **sans confirmation** | Lohnbüro | **IRRÉVERSIBLE** | soft-delete + Papierkorb |
| **Lohn-Klärung « für Lohn freigegeben »** | `lohn/klaerung.js:255` | débloque la clôture du mois (`abschluss/logic.js:322-323`) | **aucun** : `fragen` refuse (`:201`), `geklaert` refuse (`:238`), `KlaerungTab.jsx:148` masque tout | Lohnbüro/Master | **IRRÉVERSIBLE** | `freigabeZuruecknehmen(id, grund, akteur)` |
| Décision « geklärt » | `lohn/klaerung.js:233` — porte sans garde | décision documentée | écran n'offre le bouton que sur deux statuts (`KlaerungTab.jsx:152`, `:168`) | Lohnbüro | **RÉVISABLE SANS ÉCRAN** | un bouton |
| Fall de Klärung ouvert par erreur | `lohn/klaerung.js:177` | bloque le mois | aucune méthode de suppression | Lohnbüro | **IRRÉVERSIBLE** | `fallVerwerfen(id, grund, akteur)` |
| **LN accepté** | `ln/managementRepository.js:106` | document validé + haken | reprise **uniquement dans le legacy** `App.jsx:6960-6963` (`<select>` de `LN_STATI`) | master/chefin/lnb | **RÉVISABLE hors module** | `akzeptanzZuruecknehmen({key, grund, akteur})` dans `LnManagementView` |
| LN refusé | `ln/managementRepository.js:129` | non facturable, escalade à 2 (`:139`) | `SakraLnBereich.jsx:168-171` « 🔄 Korrigieren & neu hochladen » | Sakra / Mitarbeiter | **RÉVISABLE** | — |
| **Klärung LN clôturée** | `ln/klaerung.js:117` — porte **sans garde de statut** | décision finale | `LnManagementView.jsx:425` n'affiche le bloc que sur `beantwortet` | LN-Management | **RÉVISABLE SANS ÉCRAN** | un bouton |
| Freigabe humaine des Zuordnungen automatiques | `ln/managementRepository.js:366`/`:382`, doctrine `:362-365` | — | **seuls appelants = des tests** | — | **RÉVISABLE SANS ÉCRAN** | monter les deux boutons |
| Leistungszeitraum confirmé | `ln/managementRepository.js:228` | LN posé sur tous les jours | réaffectation seule (`LnManagementView.jsx:671`) | LN-Management | **IRRÉVERSIBLE** pour le Zeitraum | `boxZuordnungAufheben({tag, bi, grund, akteur})` |
| Suppression d'un fichier LN | `ln/managementRepository.js:333` | binaire détruit | boutons `:364`/`:839` **sans confirmation** | LN-Management | **IRRÉVERSIBLE** | `frage()` + rétention |
| Vorschlag de facture refusé | `ln/rechnungRepository.js:107` | — | `RechnungAbgleich.jsx:339` « ↩ Wieder als Vorschlag » | LN-Management | **RÉVISABLE** | — |
| Rechnung confirmée / rapprochée | `ln/rechnungRepository.js:119` `aufheben` | — | `RechnungAbgleich.jsx:361`, `:392` | LN-Management | **RÉVISABLE** | — |
| Attribution d'un Tankbeleg (LN) | `ln/managementRepository.js:432` | — | `LnManagementView.jsx:1070`, `:1109` | LN-Management | **RÉVISABLE** | — |
| Réclamation de LN close | `ln/anfrageRepository.js:78` | `erledigt` | nouvelle demande (`LnManagementView.jsx:568`) | LN-Management | **RÉVISABLE** | — |

**Bilan : 10 révisables · 5 sans écran · 12 irréversibles · 2 à dessein.**

---

# 3. MATERIAL · FUHRPARK · UNTERKUNFT

> Le grep `reopen|wieder|zurueck|storno|korrig|aufheb|reaktiv` sur les trois `repository.js`
> **ne rend aucune méthode.** Pas une seule porte nommée « rouvrir » dans les trois modules.

| situation | fichier:ligne | état / décision | écran de reprise aujourd'hui | rôle | verdict | porte à écrire |
|---|---|---|---|---|---|---|
| **Rückgabe akzeptiert / abgelehnt** — la seule porte qui décharge un homme du matériel qu'il porte | `material/repository.js:731`, verrou `:736` | décision | l'onglet Prüfung ne liste que `pruefung` (`MaterialVerfolgung.jsx:77`, `:748`) | master/chefin + `MATERIAL_SCHREIBT` | **IRRÉVERSIBLE** | `rueckgabeNeuEntscheiden({id, status, grund, wer})` |
| Übergabe : annahme voll / teilweise / abgelehnt | `material/repository.js:385`, verrou `:390` | réception signée | aucun — la carte disparaît de l'écran MA | Mitarbeiter | **IRRÉVERSIBLE** | `annahmeKorrigieren(bewegungId, {annahme, mengeErhalten, grund}, wer)` |
| **Fehlschlag** « nicht angekommen » — **posable par un automate seul** | `material/repository.js:482`, verrou `:486` ; `MaterialVerfolgung.jsx:94` signe « System (automatisch) » | Ausgabe `fehlgeschlagen` | aucun | tout porteur de l'écran + l'automate | **IRRÉVERSIBLE** | `fehlschlagAufheben(id, grund, wer)` |
| Menge fausse sur une Ausgabe | `material/repository.js:199` | quantité gravée | aucun champ de correction | master/chefin | **IRRÉVERSIBLE — champ non corrigeable** | `bewegungMengeKorrigieren(id, menge, grund, wer)` |
| Storno d'Ausgabe / suppression de ligne | `material/repository.js:639`, `:346` ; boutons `MaterialVerfolgung.jsx:1009`, `:1011`, `:688` | compensation | oui, **mais `admin` = master/chefin seuls** (`App.jsx:7754`, `roles.js:474`) alors que l'écran est ouvert à `MATERIAL_SCHREIBT` (`roles.js:531`) | — | **RÉVISABLE SANS ÉCRAN pour le bon rôle** | ouvrir le Storno à `MATERIAL_SCHREIBT` |
| Storno lui-même | `material/repository.js:639`, verrou `:643` | `storniert: true` | aucun | master/chefin | **IRRÉVERSIBLE** | `stornoAufheben(id, grund, wer)` |
| Vorschlag du radar décidé | `material/logic.js:1968`, `MaterialVorschlaege.jsx:73` | retiré de la liste | aucun écran ne montre un Vorschlag décidé | — | **À DESSEIN** : « une décision le retire de la liste (pas de nag) » · « **abgelehnte Vorschläge kommen nicht wieder** » | — |
| Artikel supprimé (+ ses mouvements) | `material/repository.js:173` ; boîte `App.jsx:7620-7626` | patrimoine + historique | aucune corbeille | master/chefin | **À DESSEIN** : `App.jsx:7624` « **Nur über ein Backup wiederherstellbar.** » | — |
| Reset du tableau de bord Material | `material/repository.js:365`, mot `ZURÜCKSETZEN` (`MaterialVerfolgung.jsx:375`) | tout le suivi | aucun | master/chefin | **IRRÉVERSIBLE** | export préalable |
| Affectation véhicule → conducteur | `fuhrpark/repository.js:184` | changement de main | `FuhrparkBereich.jsx:521` « — niemand (Fahrzeug freigeben) — » | `FUHRPARK_SCHREIBT` (`roles.js:655`) | **RÉVISABLE** | — |
| Affectation par période | `fuhrpark/repository.js:239`, `:300`, `:336` | qui roulait du … au … | `FuhrparkBereich.jsx:569` `✎ bearbeiten`, `:570` `🗑 löschen` | idem | **RÉVISABLE** — mais `periodeEntfernen` (`:494`) **sans dialogue ni motif** | `periodeLoeschen({id, grund, akteur})` |
| **Protokoll Übernahme / Rückgabe signé** | `fuhrpark/repository.js:718`, libère/attribue le véhicule `:756`, `:763` | PV signé, responsabilité déplacée, km figés | **aucune porte de retrait dans tout le dépôt** | conducteur ou `FUHRPARK_SCHREIBT` | **IRRÉVERSIBLE — document validé non invalidable** | `protokollWiderrufen(id, grund, wer)` — marque, ne supprime pas |
| Cycle Panne `erledigt` | `fuhrpark/repository.js:821`, porte accepte le retour (`:826`) | réparation close | écran n'offre que la marche avant (`FuhrparkBereich.jsx:1260`, `:1265`, `:1271`) | `FUHRPARK_SCHREIBT` | **RÉVISABLE SANS ÉCRAN** | bouton `↺ Wieder öffnen` |
| Kostenschätzung « an die Leitung gesendet » | `fuhrpark/repository.js:845` | facture envoyée à la direction | correction par `ereignisSpeichern` (`:383`) **sans re-notifier** | `FUHRPARK_SCHREIBT` | **RÉVISABLE SANS ÉCRAN honnête** | `kostenKorrigieren(id, kosten, grund)` renotifiant `dispo:chefin` |
| Fahrzeug-Anfrage `erledigt` | `fuhrpark/repository.js:687` écrit `"erledigt"` en dur | demande close | l'écran ne liste que `offen` (`FuhrparkBereich.jsx:793`) | `FUHRPARK_SCHREIBT` | **IRRÉVERSIBLE** | `fahrzeugAnfrageOeffnen(id, grund)` |
| Suppression d'un véhicule (cascade 6 collections) | `fuhrpark/repository.js:524`, emporte protokolle `:551-552` | dossier entier | mot `LÖSCHEN` (`FuhrparkBereich.jsx:244`) — **le dialogue `:237` ne mentionne ni les Dokumente ni les Protokolle** | `FUHRPARK_SCHREIBT` | **IRRÉVERSIBLE + libellé faux** | corriger le libellé + Papierkorb |
| Suppression assurance / document / Ereignis | `fuhrpark/repository.js:590`, `:649`, `:418` | pièce du dossier | confirmations **sans motif** | `FUHRPARK_SCHREIBT` | **IRRÉVERSIBLE** | `grund` Pflicht |
| `mitarbeiterEntfernt` (cascade Fuhrpark) | `fuhrpark/repository.js:565` | ferme les périodes | aucune réouverture | cascade | **À DESSEIN** : `:557` « on n'EFFACE pas les faits, on les FERME et on les NOMME » | — |
| Affectation d'une chambre (Belegung) | `unterkunft/repository.js:234` `belegungAendern` | logement | les deux `<input type=date>` `UnterkunftHaeuser.jsx:343`, `:346` | ⚠ **AUCUN rôle** — au-dessus du bloc `darfIchSchreiben` qui commence à `:382` | **RÉVISABLE — sans garde de rôle** | envelopper `336-355` |
| Fin de séjour (`freigeben` / Auszug) | `unterkunft/repository.js:339` ; bouton `UnterkunftHaeuser.jsx:349` | nuits cessent d'être comptées | vider le champ `bis` rouvre l'occupation (la garde `:239` ne teste que `bis < von`) | ⚠ **AUCUN rôle** | **RÉVISABLE — porte de fait, non nommée, non gardée** | `belegungWiederOeffnen(id, belegungId, grund, akteur)` |
| Suppression d'une Zahlung de loyer | `unterkunft/repository.js:321` | encaissement effacé | un simple `×` (`UnterkunftHaeuser.jsx:376`), **sans motif** | ⚠ **AUCUN rôle** | **IRRÉVERSIBLE + non gardé** | `grund` Pflicht + `darfIchSchreiben` |
| **Vertrag `Beendet`** | `unterkunft/repository.js:674` | le terme fait autorité sur le MONTANT (`monatsKostenAm` → 0) | `_vertraege.aendern` (`:658`) accepterait le retour — **aucun appelant JSX dans tout le dépôt** | `darfSchreiben("unterkunft")` | **RÉVISABLE SANS ÉCRAN** — un contrat terminé par erreur efface le loyer dû | `vertragWiederOeffnen(id, grund, akteur)` |
| Zuordnung Baustelle `beendet` | `unterkunft/repository.js:595` | la maison cesse de porter sa part | `_zuordnungen.aendern` (`:572`) n'est appelé que pour deux champs numériques (`UnterkunftZuordnungen.jsx:44`) ; la ligne disparaît (`logic.js:677`) | idem | **RÉVISABLE SANS ÉCRAN** | `zuordnungWiederOeffnen` + vue « beendete » |
| Zahlung encaissée (montant) | `unterkunft/repository.js:751-752` | — | — | — | **À DESSEIN** : « les paiements S'AJOUTENT… **La différence reste lisible, jamais gommée.** » | — |
| Échéance saisie par erreur | `unterkunft/repository.js:783` `loeschen`, doctrine `:782` | — | **aucun appelant JSX** | idem | **RÉVISABLE SANS ÉCRAN** | câbler le 🗑 |
| Suppression d'une Unterkunft (cascade) | `unterkunft/repository.js:115`, garde les Verträge (`:158`) | maison hors parc | mot `LÖSCHEN` + motif (`UnterkunftHaeuser.jsx:429`) | `darfIchSchreiben` | **À DESSEIN** : `:141-146` « **Ein Vertrag wird nie gelöscht — er wird beendet und bleibt lesbar.** » | — |
| « In Klärung » | `unterkunft/repository.js:770` | litige | `UnterkunftVertraege.jsx:162`/`:163`, dans les deux sens | idem | **RÉVISABLE** — `:769` « une DÉCISION — posée et **levée** explicitement, tracée » | — |

⚠ **Trois gestes d'écriture Unterkunft échappent au garde de rôle** que le commentaire
`UnterkunftHaeuser.jsx:130-156` prétend avoir posé partout : `:343`, `:346`, `:349` et `:376`
sont tous **avant** la ligne `:382`.

**Bilan : 6 révisables · 6 sans écran · 9 irréversibles · 4 à dessein.**

---

# 4. BESTÄTIGUNG · DURCHFÜHRUNG · NOTATION · KOORDINATION · ABWESENHEIT

| situation | fichier:ligne | état / décision | écran de reprise aujourd'hui | rôle | verdict | porte à écrire |
|---|---|---|---|---|---|---|
| Réponse à une Schicht (tri-état) | `bestaetigung/repository.js:106`, façade `:266` | `state:conf2` | `SchichtBestaetigung.jsx:78-89` (MA) ; `UnbestaetigtBoard.jsx:314`, `:317` (Dispo) | MA pour lui-même ; Dispo `darf("bestaetigung")` (`roles.js:685`) | **RÉVISABLE** — last-write-wins assumé (`UnbestaetigtBoard.jsx:378`) | — |
| « Ganze Woche bestätigt » retirée | `bestaetigung/repository.js:296` `zuruecknehmen` | semaine verte | **un seul appelant** : `App.jsx:5905` (panneau WhatsApp) | `darfConf` master/chefin/einsatzleiter (`App.jsx:5898`) | **RÉVISABLE, porte trop large** — elle **supprime toute l'entrée conf2** (`:300-302`), motifs d'Ablehnung compris | `zuruecknehmen(tag, name, {schichtKey, grund})` |
| Rückmeldung WhatsApp **validiert / verworfen** | `bestaetigung/repository.js:472`, `:514`, gardes `:474`, `:516` | décision horodatée | aucun — `UnbestaetigtBoard.jsx:353-358` n'affiche qu'un texte | — | **IRRÉVERSIBLE** | `wiederOeffnen({id, grund, akteur})` |
| Planungs-Fall **entschieden** | `bestaetigung/repository.js:534` | conflit classé | `UnbestaetigtBoard.jsx:371-373` puis rien (`ub.offeneFaelle` filtre `offen`) | master/chefin/einsatzleiter | **IRRÉVERSIBLE** | `fallWiederOeffnen(id, grund, akteur)` |
| Constat `durchgefuehrt` / `nicht_durchgefuehrt` | `durchfuehrung/repository.js:132`, retrait `:163` | commande la paie + note −5 + cloche | `DurchfuehrungBoard.jsx:476-479` « ↩ Feststellung zurücknehmen » | `darf("durchfuehrung")` (`roles.js:690`) | **RÉVISABLE** — la reprise défait aussi la note (`:281`) et la cloche (`:282`) | — |
| … **le même retrait sur un mois clos** | garde `durchfuehrung/repository.js:147` → `abschluss.js:110`, motif `:134-135` | correction tardive / Nachtrag | **aucun** : le bouton `:477` appelle `setze(z,"offen")` **sans champ motif** ; seul « ✓ Durchgeführt » ouvre `korrFuer` (`:466-468`) | idem | **RÉVISABLE SANS ÉCRAN** | brancher `setKorrFuer` sur `:477` |
| Geste de masse « Alle als durchgeführt » | `durchfuehrung/repository.js:290`, saute et **nomme** (`:332-337`) | — | toast `DurchfuehrungBoard.jsx:233` | idem | **RÉVISABLE** | — |
| Präsenz-Kontrolle `abgeschlossen` | `durchfuehrung/kontrolle.js:95`, retrait `:108` | « die Grundlage der LN-Prüfung » | `PraesenzKontrolle.jsx:271-272` « ↩ wieder öffnen » ; sur mois clos le **motif est demandé avant** (`:81-91`) | `darf` | **RÉVISABLE — le modèle de référence du dépôt** | — |
| Ist-Zeiten sous contrôle clôturé | `PraesenzKontrolle.jsx:223`, `:237` | heures payées | message `:264` « Kontrolle abgeschlossen — zum Ändern zuerst wieder öffnen » | `darf` | **RÉVISABLE** (verrou avec sa porte nommée) | — |
| **Point de note posé à la main** | `notation/repository.js:194`, déclenché par `StellungnahmeBereich.jsx:331-334` `objektivBuchen` | −5 / −3 sur la note d'un homme | **aucun** : `bewertungZuruecknehmen` (`:240`) exige un `refId` (`:241`) que `objektivBuchen` **ne passe jamais** | vue `notation` | **IRRÉVERSIBLE — la porte existe et est inatteignable** | `bewertungLoeschen({bewertungId, grund, akteur})` + ✕ par ligne |
| Schuldfrage tranchée | `notation/repository.js:396`, retour `:479-488` | seule action qui bouge la note | `StellungnahmeBereich.jsx:253-254` « ↺ Entscheidung zurücknehmen » | vue `notation` | **RÉVISABLE** | — |
| Stellungnahme `erledigt` | `notation/repository.js:366` — **aucune validation du statut** | clôt la mise en cause | le bouton vit dans la liste OFFEN (`:375`) ; la section ERLEDIGT (`:433-446`) n'a rien | — | **RÉVISABLE SANS ÉCRAN** | `↺ Wieder öffnen` |
| Stellungnahme supprimée | `notation/repository.js:492`, bouton `:376` **sans confirmation** | efface l'affaire + son malus | aucun | vue `notation` | **IRRÉVERSIBLE** | `status:"verworfen"` au lieu du `filter` |
| Bewertungsregeln modifiées | `StellungnahmeBereich.jsx:221-223` « ↺ Standard » | barème | présent | vue `notation` | **RÉVISABLE**, mais deltas passés figés — **À DESSEIN** : `:166` « Sonst würde jede Änderung die Vergangenheit jedes Mitarbeiters umschreiben. » | — |
| **Organisation « akzeptiert »** | `koordination/repository.js:267` | engage la Frist devant le demandeur | **aucun** — et `:225` lève `"Organisation bereits akzeptiert — erst zurückziehen"`, **aucun `zurückziehen` n'existe** ; doctrine `:219-223` (Q34) : la seconde moitié n'a jamais été construite | — | **IRRÉVERSIBLE — message d'erreur qui désigne une porte inexistante** | `todoOrganisationZurueckziehen({id, grund, wer})` |
| Aufgabe **`geprueft`** | `koordination/repository.js:183`, `geprueftVon`/`geprueftAm` `:192` | Endabnahme | **aucun** : `TeamleiterBereich.jsx:272`, `:278`, `:285` excluent tous `geprueft` | master/chefin/teamleiter | **RÉVISABLE SANS ÉCRAN** (la porte accepte `"offen"`, `logic.js:47`) | `↺ Prüfung zurücknehmen` |
| Aufgabe `erledigt` | `koordination/repository.js:183` | — | `TeamleiterBereich.jsx:283` « ↺ Wieder öffnen » | idem | **RÉVISABLE** | — |
| Ziel `erreicht` / `verfehlt` | `koordination/repository.js:430` | jugement trimestriel | `TeamleiterBereich.jsx:481` « ↺ offen » | idem | **RÉVISABLE** | — |
| Antrag Urlaub / Krankmeldung | `App.jsx:6164` `setStatus`, refus motivé `:6154-6162` | paie, congés, planification | `App.jsx:6299-6306` : « → genehmigen », « → ablehnen », « → stornieren », « → offen » | `darfEntscheiden` `App.jsx:5994-5996` | **RÉVISABLE — le contre-modèle exact de la carte Kraftstoff** | — |
| **Einsatz-Freigabe entschieden** | `verwaltung/repository.js:870`, verrou `:875` `if (alt.status !== "offen") throw "Bereits entschieden"` | décide si le MA sort de ses Schichten | **aucun** : `AbwesenheitenView.jsx:166-175` en texte figé | einsatzleiter/master/chefin (`:290`) | **IRRÉVERSIBLE** | `einsatzFreigabeZurueckziehen({antragId, grund, akteur})` |
| AU déjà déposée | `abwesenheit/logic.js:304`, doctrine `:309-311` | pièce acquise | bouton `nachreichen` disparaît dès `fileId` | Verwaltung | **À DESSEIN** : « On ne remplace jamais une AU existante : un justificatif déjà déposé est un fait acquis, pas un brouillon. » | (si besoin : `auErsetzen(...)` conservant l'ancienne) |

**Bilan : 11 révisables · 3 sans écran · 7 irréversibles · 2 à dessein.**

---

# 5. VERWALTUNG · DATENCENTER · DATEIEN · PROJEKTE · EINSATZSTEUERUNG

| situation | fichier:ligne | état / décision | écran de reprise aujourd'hui | rôle | verdict | porte à écrire |
|---|---|---|---|---|---|---|
| Contrôle d'un document `geprueft` / `unklar` / `ungueltig` | `verwaltung/repository.js:489`, motif obligatoire hors `geprueft` `:492` | bloque planification et paie | `VerwaltungBereich.jsx:482-484` — **les trois choix restent toujours offerts** (`pr !== X`) | verwaltung / master / chefin | **RÉVISABLE — modèle « les autres choix restent visibles »** | — |
| **Mitarbeiter retiré** (cascade Dokumente + Nachweise + Freigaben + Anträge) | `verwaltung/repository.js:425`, archive `:434` ; **hard-delete du taux horaire** `lib/stammdaten.js:96-99` ; appel `App.jsx:9838` | fiche + salaire disparaissent | aucun — aucune méthode ne repasse `deletedAt` à `null` | master / chefin (`App.jsx:9872`) | **IRRÉVERSIBLE** | `mitarbeiterWiederaufnehmen(maId, akteur)` + `stammdatenRepository.mitarbeiterWiederherstellen(...)` |
| Document supprimé (soft) | `verwaltung/repository.js:405`, `deletedAt` `:410` | hors de toutes les vues | aucun : `dokumentSpeichern:385-388` recopie `alt` **avec** son `deletedAt` | verwaltung | **IRRÉVERSIBLE** | `dokumentWiederherstellen(id, akteur)` |
| Dokumenttyp supprimé (hard) | `verwaltung/repository.js:329`, `filter` `:336` | type hors catalogue | recréation → **nouvel id**, les `typId` restent morts | verwaltung | **IRRÉVERSIBLE** | soft-delete + restauration |
| Schulung supprimée | `verwaltung/repository.js:631`, `filter` `:634` | ligne + coût effacés | aucun | verwaltung | **IRRÉVERSIBLE** | soft-delete |
| Kostenposition supprimée (+ purge des Zuordnungen `:1137-1142`) | `verwaltung/repository.js:1129` | l'argent quitte la rentabilité | aucun | verwaltung | **IRRÉVERSIBLE** | `kostenWiederherstellen(id, akteur)` |
| **PSA-Bestellung `geliefert`** | `verwaltung/repository.js:1244`, verrou `:1227` « Gelieferte Bestellung kann nicht geändert werden » | stock + Kostenposition figés | seulement `psaBestellungLoeschen:1270` (tout effacer) | verwaltung | **IRRÉVERSIBLE** | `psaLieferungStornieren(id, grund, akteur)` |
| PSA-Artikel / Bestellung supprimés | `verwaltung/repository.js:1198`, `:1270` | — | aucun | verwaltung | **IRRÉVERSIBLE** | soft-delete |
| Urlaub décompté | `verwaltung/repository.js:780` | jours retirés | `urlaubStornieren:1000` (rend les jours `:1038-1095`), appelé `App.jsx:6184` | verwaltung / master / chefin | **RÉVISABLE** | — |
| Report de congé « verfallen » | `verwaltung/repository.js:907`, marque `:910-912` | année marquée | rien ne retire la marque | verwaltung | **IRRÉVERSIBLE** | `uebertragVerfallAufheben({jahr, grund, akteur})` |
| Funktionen d'un MA (pilote `planbar`) | `verwaltung/repository.js:1147` | droit d'être planifié | `VerwaltungBereich.jsx:418` `✎ bearbeiten` → `:344` | verwaltung / master / chefin | **RÉVISABLE** | — |
| Corbeille du Datencenter | `datencenter/repository.js:101`, journal `:64-67` | `geloescht:true`, l'original n'est jamais touché (`:29-33`) | `DatencenterView.jsx:100-102` `🗑 Papierkorb`, `:217` `↩ Wiederherstellen` | ⚠ **AUCUN garde** : `hooks.js:124` ne passe pas `drole` (le voisin `:123` le fait) | **RÉVISABLE — sans garde de rôle** | `dokumentSetzen(id, patch, akteur, drole)` |
| `bearbStatus` → `archiviert` | `datencenter/repository.js:174` → `dateien/repository.js:65` | hors travail courant | `DatencenterView.jsx:205-209`, `<select>` remonte à `neu` | domaine `dateien` (`roles.js:753`) | **RÉVISABLE** | — |
| `dateienRepository.wiederherstellen` | `dateien/repository.js:93` | soft-delete annoncé « réversible » (`:75`) | **zéro appelant** dans tout `src` ; et aucun écran ne pose `"geloescht"` | — | **RÉVISABLE SANS ÉCRAN** | câbler le bouton + ajouter le statut au `<select>` |
| `statusEntfernen` (hard `delete`) | `dateien/repository.js:125`, `:136` | l'historique de traitement disparaît | aucun appelant applicatif non plus | — | **IRRÉVERSIBLE** | `{soft:true}` |
| Photo de chantier supprimée (hard) | `dateien/repository.js:229`, `filter` `:246` | la photo quitte le dossier | bouton `BaustellenPostfach.jsx:594` | `DARF_FOTO` + `darfSchreiben("dateien")` | **IRRÉVERSIBLE** | `fotoPapierkorb` / `fotoWiederherstellen` (le binaire `file:<id>` survit déjà) |
| Nachtrag **abgelehnt → pruefung** | `projekte/nachtrag.js:144` « un refus se retravaille, il ne s'efface pas » | refus GF | `ProjekteBereich.jsx:783`, dérivé de `NACHTRAG_UEBERGANG` (`:751`) | `nachtrag` / `nachtrag_entscheiden` (`roles.js:692`, `:693`) | **RÉVISABLE** | — |
| Nachtrag `genehmigt` → `abgerechnet` → ∅ | `projekte/nachtrag.js:143`, `:145` (`abgerechnet: []`) | l'Erlös devient acquis (`:186-191`) | aucun retour depuis `genehmigt` | — | **IRRÉVERSIBLE** | `genehmigt: ["abgerechnet", "pruefung"]` sous garde `istGf` + `nachtragStorno(...)` |
| Projekt supprimé + cascade Nachträge | `projekte/repository.js:96`, motif obligatoire `:97` | destruction des deux magasins | mot `LÖSCHEN` (`ProjekteBereich.jsx:215-231`) | `darf("nachtrag")` | **À DESSEIN** : `:89-90` « le Verlauf garde la trace de chaque avenant accordé, avec sa somme et sa date. » | — |
| Barème courant changé | `einsatzsteuerung/repository.js:74` → `logic.js:3675` | pondération du classement | `App.jsx:4987`, `:5001` (`BaremEditor`) | ⚠ aucun garde de rôle, seulement `!nurLesen` | **RÉVISABLE** | ajouter `darfSchreiben` |
| Historique de barème | `einsatzsteuerung/repository.js:83` (append-only) | valeur qui a classé ce jour-là | — | — | **À DESSEIN** : `:56-59` « Écraser une valeur unique effacerait le passé ; on empile » | — |
| Adresse changée → distances jetées | `einsatzsteuerung/repository.js:217` → `logic.js:2310` | cases supprimées | elles reviennent seules (`:2176`) ; `GeoLauf.jsx:225` « Matrix füllen » | — | **RÉVISABLE** | — |
| Adresse saisie non corrigeable **dans l'écran qui la saisit** | `AdressenErfassen.jsx:18-20`, `:43` « ON NE TOUCHE À AUCUNE ADRESSE EXISTANTE » | adresse fausse invisible ici | corrigeable **ailleurs** : `App.jsx:9790` (Stammdaten) | vue `stamm` — **pas l'einsatzleiter** qui tient l'écran | **RÉVISABLE — mauvais écran, mauvais rôle** | liste « déjà renseignées » en écriture sous `darfSchreiben` |
| Case de distance `endgueltig` | `einsatzsteuerung/logic.js:4510-4512`, `:4534-4536` ; la file ne la redemande plus `:2209` | km inconnu pour toujours | aucun « nochmal versuchen » ; seul contournement : changer l'adresse | einsatzleiter | **À DESSEIN** : `:4506-4509` « `endgueltig` dit que la QUESTION est close pour cette matrice… Une adresse qui change périme la case : c'est là qu'on redemande, pas en tournant en rond. » | (option) `zelleWiederOeffnen({art, von, nach}, grund, akteur)` |
| Fils de cas purgés | `einsatzsteuerung/repository.js:144` `entfernenWo` | réponses humaines effacées | seul appelant `SaatPanel.jsx:234` | master uniquement | **RÉVISABLE SANS ÉCRAN** | purge en soft (`entferntAm`) |
| **Cascade Baustelle** (≈20 clés, ré-indexation des Kasten) | `lib/baustelleCascade.js:241`, audit sans données `:674-691` ; appel `App.jsx:3388` | LN, fichiers, photos, factures, Zuordnungen, notifications, chats, matériel | aucun ; seul recours = backup global (`DiagnoseView.jsx:769`) | einsatzleiter / master | **À DESSEIN** : `App.jsx:3396` « Cascade sur toute l'application, réparable seulement par un backup. » et `:3398` à l'utilisateur | `{snapshot:true}` dans `state:baustelle_delete_audit` si on veut faire mieux |
| Einladung envoyée | `App.jsx:9354`, `:9885` | compte non confirmé | `Löschen` `:9579`, `Deaktivieren` `:9578` | master / chefin | **RÉVISABLE** | — |
| Rôle attribué / retiré | `App.jsx:9440`, garde anti-lock-out `:9443-9444`, cloche `:9488-9500` | ce que la personne voit et écrit | `✎ Rollen` `:9573` | master / chefin | **RÉVISABLE** | — |
| Accès désactivé | `App.jsx:9397` | connexion bloquée | même bouton, bascule `:9578` | master / chefin | **RÉVISABLE** | — |
| Accès **supprimé** | `App.jsx:9908`, `:9406` | compte Auth détruit | ré-inviter (nouvel `userId`, historique perdu) | master / chefin | **À DESSEIN** : `App.jsx:9303` « `art` : "deaktiviert" (réversible) ou "geloescht" (définitif). » | — |

**Bilan : 13 révisables · 2 sans écran · 12 irréversibles · 5 à dessein.**

---

# 6. FAHRGEMEINSCHAFT · ANSCHLÄGE · CHAT · TODO · NOTIFICATIONS · STATISTIK

**Le bloc le plus atteint du dépôt : 59 situations, 22 irréversibles, et 15 qui n'attendent qu'un bouton.**

## 6.1 Fahrgemeinschaft

| situation | fichier:ligne | état / décision | écran de reprise aujourd'hui | rôle | verdict | porte à écrire |
|---|---|---|---|---|---|---|
| **Vorschlag accepté** — le Vorschlag source est détruit (`:415`) | `fahrgemeinschaft/repository.js:403` | FG « Bestätigt » | ✏ `ändern` (`FgVorschlaege.jsx:307`) ne passe que `{treffpunkt, abfahrtZeit}` (`:304`) ; ⏹ `beenden` (`:325`) | vue `fahrgemeinschaft` (`App.jsx:2220`) ; garde `rechte.fehler` seulement à l'aller (`befehle.metier.js:102`) | **IRRÉVERSIBLE** — `statusSetzen` (`:465`) n'admet pas « Vorschlag » | `bestaetigungAufheben(id, grund, akteur)` — `quelleVorschlagId` est déjà conservé (`:406`) |
| Vorschlag **refusé** | `fahrgemeinschaft/repository.js:425`, motif obligatoire `:423` | FG « Abgelehnt » | **aucun** — filtrée hors écran (`FgVorschlaege.jsx:158`) alors que `:26` lui réserve une puce rouge (**UI morte**) | idem | **RÉVISABLE SANS ÉCRAN** — `statusSetzen(id,"Bestätigt")` passe et rejoue la collision (`:471`) | retirer le filtre + `↩ Ablehnung aufheben (mit Grund)` |
| **Fahrer affecté** à une Fahrt | `fahrgemeinschaft/repository.js:79` ; `<select>` de création seul (`FahrgemeinschaftBereich.jsx:311`) | affectation | **aucun** — `aendern` (`:91`) **n'a aucun appelant**, alors qu'elle porte la garde permis écrite pour ce geste : `:102-113` « Le changement de conducteur (TEST 78) contourne la porte du permis » | Einsatzplanung | **RÉVISABLE SANS ÉCRAN** | `✎ Fahrt bearbeiten` → `aendern(id, {fahrerId, fahrerName, fahrzeugId, fuehrerscheine, fahrzeuge}, akteur)` |
| Fahrer d'une FG confirmée | `fahrgemeinschaft/repository.js:442` | affectation | `FgVorschlaege.jsx:304` ne transmet jamais `fahrer` ; `:248` l'affiche en lecture seule | Einsatzplanung | **RÉVISABLE SANS ÉCRAN** | `fahrerWechseln(id, {fahrerId, fahrerName}, grund, akteur)` |
| **« durchgeführt »** | `fahrgemeinschaft/repository.js:490` | l'estimation devient une économie réelle | ✓ `durchgeführt` (`FgVorschlaege.jsx:290`), gardé `!f.durchgefuehrt` (`:280`) → **disparaît après le clic** | Einsatzplanung | **RÉVISABLE SANS ÉCRAN** — l'inverse est écrit **et nommé** : `durchgefuehrtSetzen(id,false,…)` journalise `"durchfuehrung_zurueckgenommen"` (`:493`) ; unique appelant `:286`, toujours `true` | `↩ Durchführung zurücknehmen` |
| **« Ich komme »** (Empfang bestätigt) | `fahrgemeinschaft/repository.js:500-506` | terminal par personne | ✓ `Ich komme` (`App.jsx:10470`), gardé `:10467` → disparaît | Mitarbeiter | **IRRÉVERSIBLE** | `empfangZurueckziehen(id, {maId, name}, grund, akteur)` |
| Problem **« geklärt »** | `fahrgemeinschaft/repository.js:695` | terminal | ✓ `klären` (`FgProbleme.jsx:47`) ; la liste *Geklärt* (`:53`) est en `opacity:0.6`, sans un seul bouton | Einsatzplanung | **IRRÉVERSIBLE** — l'écran promet pourtant « *Jeder Fall bleibt offen, bis ein Mensch entscheidet* » (`:38`) | `wiederOeffnen(id, grund, akteur)` |
| `stornoKaskade` / `aktualitaetPruefen` posent **Beendet** sans humain | `fahrgemeinschaft/repository.js:531`, `:573` | automatique | pour *Problem* → boutons présents ; pour **Beendet** → aucun (garde `:320` = `Bestätigt \|\| Problem`) | System / Einsatzleitung | **RÉVISABLE SANS ÉCRAN** | `↩ wieder aktivieren` → `statusSetzen(id,"Bestätigt",…)` |
| Fahrt supprimée | `fahrgemeinschaft/repository.js:138-152` | suppression définitive | `frage` avec mot `LÖSCHEN` + Grund (`FahrgemeinschaftBereich.jsx:284-296`) | Einsatzplanung | **IRRÉVERSIBLE** — le Verlauf ne garde que `datum / ziel / nb mitfahrer` (`:150`), pas de quoi re-saisir | `wiederherstellen(id)` sur `state:fahrgemeinschaft_papierkorb` (modèle : `dateien/repository.js:93`) |
| Mitfahrer monté / descendu | `fahrgemeinschaft/repository.js:157`, `:176` | réversible | `+ Mitfahrer` (`FahrgemeinschaftBereich.jsx:270`), `↩ <nom>` (`:272`) | Einsatzplanung | **RÉVISABLE** — le seul couple symétrique du module | — |
| Statut « Änderung erforderlich » | admis `:465`, couleur `FgVorschlaege.jsx:27`, catalogue `logic.js:525` | — | **aucun écran ne le pose ni ne le retire** | — | **porte orpheline** | le câbler, ou le retirer du catalogue |

## 6.2 Anschläge (Schwarzes Brett)

Rôle unique pour tout ce qui écrit : `darfVerwalten = allTopics` → **master / chefin / teamleiter**
(`App.jsx:6367` + `lib/roles.js:620`).

| situation | fichier:ligne | état / décision | écran de reprise aujourd'hui | rôle | verdict | porte à écrire |
|---|---|---|---|---|---|---|
| **Aushang publié** (ni brouillon, ni archive : grep `archiv\|entwurf\|publiziert` = 0 dans le module) | `anschlaege/repository.js:37` → `:52` | terminal | **aucun** — le dépôt n'a **ni `aendern` ni `bearbeiten`** : ses seules méthodes sont `list, lesungen, erstellen, loeschen, alsGelesen, migriereVomLegacy` | master/chefin/teamleiter | **IRRÉVERSIBLE — le champ saisi non corrigeable le plus net du dépôt.** Republier fabrique un **nouvel id** (`logic.js:217`) : les « gelesen und verstanden » déjà signées **ne suivent pas** | `aendern({id, titel, text, zielgruppe, gueltigBis, von})` avec `vorher/nachher`, et décision explicite sur les lectures |
| Aushang supprimé | `anschlaege/repository.js:78-109` | suppression définitive | bouton `×` (`SchwarzesBrett.jsx:158`), `frage` sans mot-clé (`:78`) | idem | **IRRÉVERSIBLE** — la doctrine `:85-101` tranche seulement que **les signatures survivent** (« elles datent un fait ») ; elle ne dit nulle part que l'annonce ne se restaure pas | `wiederherstellen(id)` sur `state:anschlaege_papierkorb` |
| **Rétention MAX = 200** — le 201ᵉ Aushang évince le plus ancien **et efface ses quittances** | `anschlaege/repository.js:23`, `:50` (`slice(-MAX)`), `:60-72` | suppression automatique | aucun | personne (effet de bord d'une publication) | **À DESSEIN** pour la *trace* : `:53-59` « Ce que la rétention emporte, elle l'emporte en ENTIER, et elle le DIT » — la doctrine organise la perte, elle ne prévoit aucune reprise | verser dans la corbeille au lieu de `slice` |
| **« gelesen & verstanden ✓ » signé** | `anschlaege/repository.js:119-125`, idempotent `:123` | signature terminale | le bouton (`SchwarzesBrett.jsx:184`, `MaAnschlaege.jsx:50`) est **remplacé** par la puce `gelesen ✓` | Mitarbeiter / Dispo | **IRRÉVERSIBLE** — la doctrine `:113-118` (Q8) ne parle que du Verlauf, pas de réversibilité | `lesungZuruecknehmen({id, leserId, grund})` |

## 6.3 Chat

> **Le défaut central du dépôt.** L'application promet à l'écran, **en six langues** :
> *« Eigene Nachrichten kannst du 30 Minuten lang bearbeiten oder löschen »* (`App.jsx:11220`, `:6466`).
> **Cette promesse ne vaut que sur le fil administratif legacy.** Sur le fil du chantier — celui qui
> « pose une consigne de chantier que l'équipe suivra » (`chat/repository.js:80-81`) — un horaire faux
> reste définitivement. **Le module neuf est plus dur que le legacy qu'il remplace, sans qu'une ligne
> de doctrine ait tranché en ce sens.**

| situation | fichier:ligne | état / décision | écran de reprise aujourd'hui | rôle | verdict | porte à écrire |
|---|---|---|---|---|---|---|
| Message envoyé (KV) | `chat/repository.js:63` → `:74` | terminal | **aucun** — `MaChatSchichten.jsx:256-282` rend les bulles sans ✎ ni 🗑 | Mitarbeiter | **IRRÉVERSIBLE** | `nachrichtBearbeiten(konvId, nachrichtId, {text, vonId, fenster})` / `nachrichtZuruecknehmen(...)` + `logic.js#darfBearbeiten` |
| Message envoyé (tables) | `chat/repository.js:232` → `:250` | terminal | aucun | Mitarbeiter | **IRRÉVERSIBLE** — aucun `.update()` / `.delete()` sur `nachrichten` dans tout le module | idem + RPC `nachricht_zuruecknehmen` gardée `autor_id = auth.uid()` |
| Envoi refusé par la garde | `chat/repository.js:328` / `logic.js:234` | rien n'est écrit | le brouillon **survit**, le motif s'affiche (`MaChatSchichten.jsx:196-202`, `:294-298`) | Mitarbeiter | **RÉVISABLE** | — |
| **Éviction CHAT_MAX** — le 301ᵉ message tue le 1ᵉʳ | `chat/repository.js:29` + `:73` (`.slice(-CHAT_MAX)`) | suppression silencieuse | aucun | personne | **IRRÉVERSIBLE** — la doctrine `:81-82` nomme la perte sans la vouloir : « la borne CHAT_MAX de rétention le fera disparaître sans un mot » (renvoi croisé mort : elle dit « l.26 », `CHAT_MAX` est l.29) | `fadenArchivieren(konvId)` ou au minimum `logEreignis("nachricht_verdraengt")` |
| `alsGelesen` (KV) | `chat/repository.js:107-121` | quittance idempotente | **aucun**, et l'acte est **automatique** : `MaChatSchichten.jsx:158` signe tous les messages à l'ouverture du fil | le lecteur | **IRRÉVERSIBLE** | `lesungZuruecknehmen(konvId, michId, {abNachrichtId})` + `↩ Als ungelesen markieren` |
| `alsGelesen` (tables) | `chat/repository.js:270-272` (`.update({letzte_lesung_am})`) | horodatage écrasé | aucun | le lecteur | **RÉVISABLE SANS ÉCRAN — le point le moins cher du dossier** : la colonne est déjà en UPDATE libre sous RLS | `lesungSetzen(konvId, michId, isoZeit\|null)` — aucune migration |
| `bloeckeVerschieben` — renomme des fils entiers | `chat/repository.js:344-389`, dont `:367` `sSet(CHAT_KONV_KEY(m.von), null)` ; déclenché par `App.jsx:3375` (`dupB`) | terminal | aucun ; `dupB` n'a **pas** de `frage()` (contrairement à `delB`, `:3397`) | Disposition | **IRRÉVERSIBLE** — réparable à la main par le Verlauf (`:381-384`), mais `details.faeden` est **borné à 20 paires** | `faedenZuruecknehmen(verlaufEreignisId)` non borné |
| Fil **archivé** (lecture seule) | `chat/logic.js:76`, `:149`, garde réseau `:247-262` → `repository.js:328` | terminal | **aucun** — champ remplacé par un texte mort (`MaChatSchichten.jsx:284-285`) | **aucun rôle ne peut rouvrir, Master compris** | **À DESSEIN** : `MaChatSchichten.jsx:8` « Un Schicht clôturé (passé) est archivé → lecture seule » ; promesse `:322`. ⚠ `logic.js:59` annonce « en mode tables la vérité vient de `konversationen.status` » — **aucun backend ne lit ce champ** : la fermeture reste purement calendaire | `konvArchiviert(konvId, heute, ueberschreibung)` + `fadenWiedereroeffnen(konvId, {drole, bis, grund})` |
| `nurLesen` / vue empruntée | `App.jsx:10102`, `roles.js:422-428` | mode de session | sortie de la vue (`App.jsx:10285`) | Master / Chefin | **RÉVISABLE** — le seul verrou qui se déverrouille d'un geste | — |
| `direktOeffnen` (tables) | `chat/repository.js:308-312` | conversation créée en base | aucun | Mitarbeiter | **IRRÉVERSIBLE** (effet mince) | `direktSchliessen(konvId)` |
| Pièce jointe d'un envoi abandonné | `MaChatSchichten.jsx:178-183` | blob orphelin | `:307` retire la pièce **du brouillon** seulement | Mitarbeiter | **IRRÉVERSIBLE** — `lib/files.js` n'exporte **pas** de `deleteFile` | `deleteFile(id)` + retrait de `state:fileindex` |
| Suppression d'une Baustelle → purge des fils | `App.jsx:3388` → `lib/baustelleCascade.js:414` | suppression totale | mot `LÖSCHEN` (`App.jsx:3397-3399`) | Disposition | **À DESSEIN** : `App.jsx:3396` | — |
| *(contraste)* fil **legacy** MA ↔ Dispo | `App.jsx:11178` / `:6354` | envoi | ✎ + 🗑 pendant **30 min** (`App.jsx:11204-11205`, `:6451-6452`) | MA / Dispo, sur ses propres messages | **RÉVISABLE** | — |
| *(contraste)* `broadcast` à toute la maison | `App.jsx:6365` | envoi de masse | retrait un par un | Dispo | **À DESSEIN** : `:6360-6362` « Écrire à TOUTE la maison ne se reprend pas » | — |
| Marqueurs legacy `rd` / `rm` | `App.jsx:6349`, `:11174` | lecture | aucun | les deux côtés | **IRRÉVERSIBLE** | idem `lesungSetzen` |

## 6.4 Todo

Les portes vivent dans `modules/koordination/repository.js` (`modules/todo/repository.js:22-26` n'est qu'une façade).

| situation | fichier:ligne | état / décision | écran de reprise aujourd'hui | rôle | verdict | porte à écrire |
|---|---|---|---|---|---|---|
| Todo **erledigt** | `koordination/repository.js:183`, `erledigtAm` `:191` | terminal | ↺ `Wieder öffnen` (`TodoEcke.jsx:282`, `TeamleiterBereich.jsx:283`) | porteur ; teamleiter/chefin/master | **RÉVISABLE** | — |
| Todo **geprueft** (Endabnahme) | `koordination/repository.js:192` (`geprueftVon` + `geprueftAm`) | terminal | **aucun pour le validateur** — les 5 gardes de `TeamleiterBereich.jsx:272-286` excluent toutes `geprueft` ; il ne reste que le 🗑 (`:312`) | teamleiter/chefin/master | **RÉVISABLE SANS ÉCRAN** — et effet de bord : le **porteur** peut la défaire (`TodoEcke.jsx:277`, `:279` n'excluent pas `geprueft`) **sans que `geprueftVon/geprueftAm` soient effacés** → le chip `🔎 prüfer` (`:238`) continue d'affirmer une Endabnahme sur une tâche redevenue `in_arbeit` | `todoPruefungAufheben({id, wer, grund})` |
| Todo **storniert** | `koordination/repository.js:183`, bouton `TeamleiterBereich.jsx:286` | terminal | ▶ `In Bearbeitung` (`:273`) | teamleiter/chefin/master | **RÉVISABLE** (réserve : `erledigtAm` n'est pas remis à null, `:191`) | — |
| **Affectation `besitzerRolle`** | `koordination/repository.js:96` → `:123` ; cloche `:174-176` | affectation | **aucun** — `AufgabeFormular` n'est jamais ouvert que sur `LEER_TODO` (`TeamleiterBereich.jsx:374`, `GfCockpit.jsx:225`) ; grep `Bearbeiten` dans `TeamleiterBereich` = 0 | teamleiter/chefin/master | **RÉVISABLE SANS ÉCRAN** — le seul « retrait » disponible est la suppression définitive | `todoNeuZuweisen({id, besitzerRolle, wer, grund})` + `✎ Bearbeiten` |
| **Organisation « akzeptiert »** | `koordination/repository.js:267` → `:277-278`, verrou `organisationAkzeptiertAm` | terminal | **aucun** — `TeamleiterBereich.jsx:639` ne rend le bloc que si `=== "vorgeschlagen"` ; côté porteur `TodoEcke.jsx:266` masque tout | `zugewiesenVon` | **IRRÉVERSIBLE** — le code **promet le geste manquant** : `:225` lève `"Organisation bereits akzeptiert — erst zurückziehen"` alors qu'aucun `zurückziehen` n'existe. Doctrine `:219-223` (Q34) : « on REFUSE une re-proposition… tant qu'elle n'est pas retirée explicitement » — **la seconde moitié n'a jamais été construite** | `todoOrganisationZurueckziehen({id, wer, grund})` |
| `vorschlagUebernehmen` | `todo/repository.js:30-45` | terminal | **aucun pour l'auteur du geste** : le 🗑 est gardé `t.quelle === "selbst"` (`TodoEcke.jsx:289`), or le todo repris porte `quelle: "auto_vorschlag"` | reprise = tout profil Dispo ; retrait = teamleiter/chefin/master seuls | **IRRÉVERSIBLE** pour celui qui a cliqué ; et un Vorschlag refusé **revient à chaque rendu** | `vorschlagZurueckgeben(id)` et `vorschlagVerwerfen(vorschlagKey, {grund})` |
| **`todoLoeschen`** | `koordination/repository.js:328` → `:348` (emporte `nachrichten`, `dateien`, `statusVerlauf`, `unteraufgaben`) | suppression définitive | `frage` sans mot-clé (`TodoEcke.jsx:212-220`) | porteur si `quelle === "selbst"` ; teamleiter/chefin/master **sans garde de `quelle`** (`TeamleiterBereich.jsx:312`) | **À DESSEIN** : `:358` « la SUPPRESSION — la seule irréversible » ; `TodoEcke.jsx:202-203` « Ce qui manquait n'était pas une épreuve, c'était la question. » Mais **pas de corbeille** | `details.snapshot` complet dans la trace `:351`, ou `todoPapierkorb()` / `todoWiederherstellen(id)` |
| Statut `verworfen` | déclaré `koordination/logic.js:47` | — | **aucun écran ne le pose ni ne le retire** (grep `.jsx` = 0) | — | **statut orphelin** | le câbler ou le retirer |

## 6.5 Notifications

| situation | fichier:ligne | état / décision | écran de reprise aujourd'hui | rôle | verdict | porte à écrire |
|---|---|---|---|---|---|---|
| `markGelesen` (verrou « erstmals ») | `notifications/repository.js:394` → `_setStatusErstmals :439`, cœur `:446` | écriture une seule fois par clef | ⏰ `Erinnerung` (`NotificationCenter.jsx:83`) est le seul inverse — mais sa garde `logic.js:364` le fait disparaître dès qu'une `wichtig`/`info` est lue | le destinataire | **RÉVISABLE SANS ÉCRAN** pour `wichtig`/`info` | `markUngelesen(who, id)` + action `{key:"unread", label:"Als ungelesen markieren"}` dans `logic.js:351` |
| `markAlleGelesen` | `notifications/repository.js:402` → `:410` | terminal, tout d'un clic | `"Alle als gelesen markieren"` (`NotificationCenter.jsx:163`) | le destinataire | **IRRÉVERSIBLE** — mais la trace rend l'undo constructible : `:415-417` écrit `details.ids` (**20 premiers**) et `details.anzahl` | `letzteLesemarkierungZuruecknehmen(who)` + lot complet dans `details.ids` |
| `bestaetigen` (quittiert) | `notifications/repository.js:487` → `:490`, verrou `:446` | terminal | aucun ; rejeu neutralisé (`NotificationBell.jsx:81`) | le destinataire | **À DESSEIN** : `:420-425` « une date déjà posée appartient au geste qui l'a posée ». Nuance : pour les Schichten le vrai revirement passe par `bestaetigungRepository.antwort` (`App.jsx:10261`) et se ferme au passage du jour (`logic.js:326`) | `quittungZuruecknehmen(who, id, {grund})` |
| **`ablehnen` + motif saisi** | `notifications/repository.js:495` → `:502` ; saisie `App.jsx:10251-10258` (`pflicht:true`) | terminal | **aucun** — le motif n'est stocké **que dans le Verlauf** (`:499-501`), aucun composant ne le réaffiche ; un second `ablehnen` est avalé par le verrou `:446` et **n'écrit même pas de seconde ligne** (`:502` `if (neu)`) | Mitarbeiter | **IRRÉVERSIBLE — champ saisi non corrigeable après envoi** | `ablehnungGrundKorrigieren(who, id, {grund, warum})` écrivant une **nouvelle** ligne `vorher/nachher` + affichage dans `NotificationCenter.jsx:70` |
| `erinnern` / schlummern | `notifications/repository.js:508` → `:522`, `:530` (`g: null`) | défait la lecture | ⏰ `Erinnerung` (`NotificationCenter.jsx:83`) | le destinataire | **RÉVISABLE (kv/demo)**. ⚠ **`tables.erinnern()` est un no-op muet** : `:836` `return null;` — **en mode équipe le clic ne fait rien et l'écran ne le dit pas** | `erinnerungZuruecknehmen(who, id)` ; **urgent** : faire remonter le no-op au toast |
| `zurueckziehen` / `zurueckziehenAlle` | `notifications/repository.js:553` → `:562` ; lot `:718` → `:728` | suppression sans corbeille | appels auto depuis le Plan (`App.jsx:3561`, `:3602`) | l'émetteur | **À DESSEIN** : `:546-552` « la notification disparaît quand le problème est RÉSOLU. Pas quand elle a été LUE : une cloche qu'on ferme d'un clic sans rien corriger apprend à fermer sans corriger. » | `details.snapshot` complet |
| 🧹 **« Erledigte aufräumen »** | façade `notifications/repository.js:934` → `:939` ; `aufraeumen.js:101-125` | suppression définitive en lot | bouton `NotificationCenter.jsx:191`, condition de rendu `:169` = `list.length > 0`, **rien d'autre** | ⚠ **AUCUNE GARDE DE RÔLE** — le bouton voisin, deux lignes plus haut, porte la garde n°302 (`:159-162`). **En vue empruntée, un Master ne peut pas marquer une notification lue, mais peut en supprimer plusieurs définitivement.** | **IRRÉVERSIBLE + faille de rôle** | garde `{onAufgeraeumt && quittiert && …}` sur `:169`, puis `aufraeumenRueckgaengig(protokollId)` |
| **`_setStatus` — la porte de correction débranchée** | `notifications/repository.js:376` → `:381` (elle écrase toujours) | — | **aucun appelant** depuis le passage à `_setStatusErstmals` — `:370-375` : « Un geste qui doit RÉÉCRIRE une date déjà posée est ici » | — | **RÉVISABLE SANS ÉCRAN** — la mécanique existe, privée et orpheline | `statusKorrigieren(who, id, patch, {grund})` : l'enveloppe publique qui porterait `markUngelesen` **et** `quittungZuruecknehmen` |

## 6.6 Statistik

> ⚠ **Le Monatsabschluss ne fige aucun chiffre de la Statistik.** Grep `abschluss` dans
> `modules/statistik/` = **2 hits, tous deux dans un test** ; le module n'importe jamais
> `abschlussRepository`. Août clôturé : on peut encore **créer** et **supprimer** des coûts
> (`repository.js:139`, `:204`), **ré-affecter** l'argent d'un chantier à un autre (`:110`) et
> **changer le Kostenmodell** (`:72`) d'un mois fermé et payé.

| situation | fichier:ligne | état / décision | écran de reprise aujourd'hui | rôle | verdict | porte à écrire |
|---|---|---|---|---|---|---|
| **Zuordnung** d'un coût | `statistik/repository.js:110` ; remise à zéro `:117-118` | affectation d'un euro | 4 boutons : `Vorschlag annehmen` (`StatistikBereich.jsx:347`), `Manuell zuordnen` (`:348`/`:361`), `Ablehnen → pauschal` (`:350`), **`Zurücksetzen`** (`:352`) | master/chefin/statistiker (`roles.js:755`) | **RÉVISABLE — le modèle du module** ; doctrine `:128-130`. Réserve : `Zurücksetzen` n'a **aucune RPC serveur** (`:320-322`, un `console.warn`) | `kosten_zuordnung_zuruecksetzen(p_zuordnung, p_client_request_id)` côté SQL |
| Reprise **en masse** | `StatistikBereich.jsx:289`, boucle `:274` | N décisions d'un coup | pas d'inverse en masse | idem | **RÉVISABLE SANS ÉCRAN** | `alleZuruecksetzen({kostenIds, akteur, drole})` |
| **Kostenmodell** d'une catégorie | `statistik/repository.js:72` | déplace des milliers d'euros | ↺ `Standard` (`KostenInventar.jsx:66-73`) → `kostenmodellZuruecksetzen` (`:94`) | ⚠ **aucune garde** : `KostenInventar` rendu sans `drole` (`StatistikBereich.jsx:1191`) | **RÉVISABLE — trace aveugle** : `KostenInventar.jsx:40` n'envoie pas `akteur` → `logEreignis({akteur: undefined})` (`:86`), contre sa propre doctrine `:83-85` | passer `drole`/`akteur` (`:1191`, `:40`, `:70`) + `kostenmodellAendern` gardé |
| **Chiffre saisi à la main — « Eigene Kosten »** | `statistik/repository.js:139` ; la porte **sait modifier** : `:190` → remplace `:194`, journalise `"eigene_kosten_geaendert"` `:196` | montant qui entre dans la rentabilité | **AUCUN** — le formulaire part toujours de `leer` sans champ `id` (`StatistikBereich.jsx:820-821`) ; grep `Bearbeiten` dans le module = **0** ; la liste n'offre que `Löschen` (`:975`) | ⚠ aucune garde (`:1199`) | **RÉVISABLE SANS ÉCRAN** — corriger 1 150,00 € frappé pour 1 150,50 € impose de supprimer puis re-saisir : nouvel `id`, `createdAt` perdu, deux lignes de journal | rien côté dépôt ; bouton `✏ Bearbeiten` en `:974` transmettant `id: form.id` |
| `eigeneKostenLoeschen` | `statistik/repository.js:204` → `:212`, emporte aussi la Zuordnung `:208-209` | suppression | **aucune confirmation** — `StatistikBereich.jsx:797` appelle directement, alors que `frage` est importé (`:16`) et utilisé pour un geste bien moindre (`:266`) | ⚠ aucune garde ; `hooks.js:182` **oublie le 2ᵉ argument** `akteur` → journal sans nom | **IRRÉVERSIBLE** — la trace ne garde que `kategorie` + `betrag` (`:217-218`), ni Bezeichnung, ni datum, ni baustelle : **elle ne suffit pas à re-saisir** | `eigeneKostenWiederherstellen({id, akteur})` ; à défaut `frage({gefahr:true})` + `details` complet |
| **Décision — statut** | `statistik/entscheidungen.js:92` | 3 statuts terminaux | **aucun recul** : `WirtschaftCockpit.jsx:663-667` `folge` est strictement croissant, `:560` masque tous les boutons dès `Abgelehnt \| Wirkung bestätigt \| Ohne Wirkung` | master/chefin/**teamleiter** (`roles.js:756`) — le **statistiker voit les boutons sans en avoir le droit** (`:558`) | **RÉVISABLE SANS ÉCRAN** — la porte ne teste **jamais** le statut courant (`:100-106`) : `statusSetzen(id,"In Prüfung")` depuis `Abgelehnt` passe. Seule l'interface ferme | `↩ Ablehnung aufheben (mit Grund)` sorti de la garde `:560` |
| Wirkung mesurée — **le statut** | `statistik/entscheidungen.js:115` → `:129` | terminal par construction | — | — | **À DESSEIN** : `:94-97` « le résultat d'une MESURE (`wirkungErfassen`), jamais d'un clic de statut », dupliqué `befehle.metier.js:283-284` | — |
| Wirkung mesurée — **le chiffre** | `statistik/entscheidungen.js:115`, ré-appelable (`:119-121` ne teste pas le statut) | 15 000 € frappé pour 1 500 € | **aucun** — `📏 Wirkung erfassen` n'est rendu que si `["In Umsetzung","Umgesetzt"]` (`WirtschaftCockpit.jsx:561`), donc **disparaît après la mesure** | ⚠ aucune garde (`:451` appelle le dépôt en direct) — un **projektmanager** peut poser le statut terminal mais pas le statut réversible | **RÉVISABLE SANS ÉCRAN** — aucune doctrine ne dit qu'une mesure fausse ne se rectifie pas | rendre `:562` aussi pour les statuts terminaux (`Messung korrigieren`), `notiz` obligatoire (4ᵉ argument existant, jamais renseigné) |
| `vorschlagen` une décision | `statistik/entscheidungen.js:58` | la carte ne disparaît jamais | seul chemin : `✗ Ablehnen (mit Grund)` (`WirtschaftCockpit.jsx:563`) | ⚠ aucune garde (`:415`) | **À DESSEIN** : `:5-6` « Une proposition ne disparaît JAMAIS après validation (§K) : elle se suit jusqu'au résultat. » Réserve : une faute de frappe dans `massnahme` reste définitive | `entscheidungKorrigieren({id, felder, grund})` tant que `status === "Vorgeschlagen"` |
| Wirtschafts-Regeln (seuils) | `statistik/entscheidungen.js:149` | re-colore toute la flotte | ✏ `Regeln ändern` (`WirtschaftCockpit.jsx:334`) ; **pas de retour au standard** | ⚠ aucune garde (`:241`) | **RÉVISABLE** par ré-écriture / **SANS ÉCRAN** pour le standard | `wirtschaftRegelnZuruecksetzen({akteur})` + bouton ↺ |
| ⚠ **Mois fermé sans photo → plus aucun bouton de réouverture** | `MonatsAbschluss.jsx:167` `{geschlossen && ab.schnappschuss && (` englobe le bouton `:224-226`, alors que `abschluss/repository.js:128` autorise `schnappschuss: null` (cas décrit `:123-125`) | — | rien ne se rend | master/chefin/lohn | **IRRÉVERSIBLE (latent)** | remplacer `:167` par `{geschlossen && (` et ne conditionner que les chiffres |
| Leistungszeitraum des factures | `StatistikBereich.jsx:385` | Vorschlag repris | `zurücksetzen` (`:425`) | aucune | **RÉVISABLE** — `:370-371` « même lu automatiquement ça reste un Vorschlag ». Réserve : **aucun `logEreignis`**, alors que le geste redistribue l'Erlös | tracer le geste |

**Bilan du bloc 6 : 13 révisables · 15 sans écran · 22 irréversibles · 9 à dessein.**

---

# RÉSUMÉ CHIFFRÉ

| verdict | nombre | part |
|---|---|---|
| **RÉVISABLE** (bouton + rôle + porte) | **53** | 30 % |
| **RÉVISABLE SANS ÉCRAN** (porte écrite, aucun bouton ou pas pour le bon rôle) | **30** | 17 % |
| **IRRÉVERSIBLE** (ni porte ni écran) | **70** | 40 % |
| **IRRÉVERSIBLE À DESSEIN** (doctrine écrite, citée) | **22** | 13 % |
| **total** | **≈175** | |

Détail par bloc (avant déduplication de ≈4 doublons `todo` / `koordination`) :

| bloc | révisable | sans écran | irréversible | à dessein |
|---|---|---|---|---|
| 1. kraftstoff | 2 | 0 | 9 | 0 |
| 2. antraege · abschluss · lohn · ln | 10 | 5 | 12 | 2 |
| 3. material · fuhrpark · unterkunft | 6 | 6 | 9 | 4 |
| 4. bestaetigung · durchfuehrung · notation · koordination · abwesenheit | 11 | 3 | 7 | 2 |
| 5. verwaltung · datencenter · dateien · projekte · einsatzsteuerung | 13 | 2 | 12 | 5 |
| 6. fahrgemeinschaft · anschlaege · chat · todo · notifications · statistik | 13 | 15 | 22 | 9 |

**30 réparations ne demandent qu'un bouton, pas une ligne de repository.**
Et dans trois cas le code **nomme lui-même** le geste manquant :

- `fahrgemeinschaft/repository.js:493` journalise déjà `"durchfuehrung_zurueckgenommen"` ;
- `koordination/repository.js:225` lève `"Organisation bereits akzeptiert — erst zurückziehen"` ;
- `notifications/repository.js:370-375` laisse la porte de correction « prête et sans appelant ».

**Deux chiffres de contexte :**

- Le verrou du mois clos (`abschlussRepository.istGeschlossen`) n'est consulté que par **un module
  sur 26** : `durchfuehrung` (`repository.js:105`, `:321`). Kraftstoff, material, fuhrpark,
  unterkunft, notation, antraege, verwaltung **et statistik** écrivent sur un mois payé sans le savoir.
- Neuf suppressions font un `filter` / `delete` sec sans `deletedAt` : `verwaltung/repository.js:336, 634, 1132, 1201, 1291`,
  `dateien/repository.js:136, 246`, `projekte/repository.js:103, 110`, plus `anschlaege/repository.js:83`
  et `statistik/repository.js:204`. Le `datencenter` est le **seul** module à avoir une vraie corbeille
  (`repository.js:101` + `DatencenterView.jsx:217`) — et c'est aussi le seul dont le geste n'est
  protégé par aucune matrice de rôle (`hooks.js:124`).

---

# LES QUATRE MODÈLES QUE L'APPLICATION POSSÈDE DÉJÀ

Rien n'est à inventer. Quatre patrons existent, testés, en production.

**1. La porte** — `src/modules/abschluss/repository.js:162` :

```
oeffnen({ monat, grund, akteur, rolle, schreibRechte })
```
garde de rôle (`:163`), garde d'état (`:167`), **motif obligatoire** (`:168`), la photo survit (`:180`),
ligne au Verlauf `vorher:"geschlossen" → nachher:"offen"` avec le `grund` (`:188-192`).

**2. La carte qui garde ses choix** — `VerwaltungBereich.jsx:482-484` :
`pr !== "geprueft"` / `pr !== "unklar"` / `pr !== "ungueltig"`. Chaque autre décision reste un clic.

**3. La rangée de reprise** — `App.jsx:6299-6306` :
`→ genehmigen · → ablehnen · → stornieren · → offen`, sous `darfEntscheiden(a.typ)`.

**4. Le verrou qui refuse en le disant** — `PraesenzKontrolle.jsx:81-91` :
sur un mois clos, `frage()` avec `eingabe:{pflicht:true}` **avant** le geste, titre
« Korrektur in einem abgeschlossenen Monat — Grund ist Pflicht », et le cadenas 🔒 sur chaque
bouton (`:272`).

**Signatures à réutiliser**

- Verlauf — `src/lib/verlauf.js:113` :
  `logEreignis({ domaene, aktion, akteur, rolle, ref, vorher, nachher, grund, dateien, details })`.
  `akteur` est une **personne**, jamais un rôle (`:91-109`). `ref` ne doit pas être un identifiant nu
  (`lib/konsequenzen.js:136-141`). **Ne pas journaliser un no-op** (`durchfuehrung/repository.js:205-212`).
- Cloche — `notificationsRepository.sende({ an, typ, prioritaet, id, titel, text, ziel })`,
  `notifications/repository.js:945`. **`id` déterministe**, sinon la cloche sonne deux fois et
  `created_at` repart à zéro (`:270-288`). `ziel` doit mener là où le fait se traite.
  Retrait quand le fait est réglé : `zurueckziehen(id)` (`:915`).

---

# PRIORITÉS — ordre de construction

## Rang 1 — l'argent qu'on prend à un homme, sans recours

1. **Kraftstoff — rouvrir une demande tranchée.**
   *Carte* : `LeitstandAnfragen.jsx`, sous la ligne « Ablehnungsgrund » (`:184`).
   *Boutons* : `↩ Entscheidung zurücknehmen` ; sur une demande acceptée, `✎ Freigegebenen Betrag korrigieren`.
   *Rôle* : Kraftstoff-Manager — nouveau domaine `kraftstoff_revision` dans `SCHREIB_BEREICHE` (`roles.js:679`).
   *Motif obligatoire.*
   *Verlauf* : `vorher:"abgelehnt" → nachher:"eingereicht"`, `grund`, `betragAlt`/`betragNeu`.
   *Cloche* au demandeur : « Deine Kraftstoff-Anfrage wird erneut geprüft ».
   *Verrou* : refuser si le mois de la Schicht est clos, sauf motif de correction tardive
   (`durchfuehrung/abschluss.js:110`).
   *Portes* : `anfrageWiederOeffnen({anfrageId, grund, bearbeiter, rolle})` et
   `freigabeKorrigieren({anfrageId, betragNeu, grund, bearbeiter, rolle})`.
2. **Kraftstoff — annuler une retenue sur salaire.** `lohnabzugStornieren({id, grund, bearbeiter})`
   + bouton dans `LohnabzuegeTab`. Et **retirer le filtre `MeineAnfragen.jsx:303`** : un refus qu'on
   cache au salarié n'est pas un refus, c'est un secret.
3. **Anträge — annuler une coupe de Vorschuss.** `abzugStornieren({id, abzugIndex, grund, akteur})`,
   `antraege/repository.js:599`.
4. **Lohn — reprendre « für Lohn freigegeben ».** `freigabeZuruecknehmen(id, grund, akteur)`,
   `lohn/klaerung.js:255` — ce mot débloque la clôture du mois entier.

## Rang 1 bis — l'application ment à l'écran (aucun écran neuf)

5. `notifications/repository.js:836` — `tables.erinnern()` rend `null` en silence. Faire remonter
   le no-op au toast, ou l'implémenter.
6. `NotificationCenter.jsx:169` — poser la garde `quittiert` sur 🧹 « Erledigte aufräumen »,
   comme sur son voisin `:159`.
7. **Chat** — soit tenir la promesse des 30 minutes sur le fil de chantier
   (`nachrichtBearbeiten` / `nachrichtZuruecknehmen`), soit retirer la phrase des six fichiers de
   langue. Aujourd'hui elle est fausse pour l'écran que l'équipe utilise vraiment.

## Rang 1 ter — le verrou du mois ne protège pas l'argent qu'il devrait

8. `statistik/repository.js:110`, `:139`, `:204`, `:72` — appeler
   `abschlussRepository.istGeschlossen(monthKey)` en tête. Même trou que dans kraftstoff, sur des
   montants plus gros.
9. `MonatsAbschluss.jsx:167` — remplacer par `{geschlossen && (`, sans quoi un mois fermé sans photo
   n'a plus de porte de sortie du tout.

## Rang 2 — la dignité et la responsabilité

10. **Notation — retirer un point de note posé à la main.** La porte existe et est inatteignable :
    faire passer un `refId` depuis `StellungnahmeBereich.jsx:331`, puis un `✕` par ligne.
11. **Material — reprendre une Rückgabe refusée.** `rueckgabeNeuEntscheiden({id, status, grund, wer})`
    + un onglet « entschiedene Rückgaben ». Un refus par erreur laisse le matériel au dos d'un salarié.
12. **Verwaltung — rouvrir une Einsatz-Freigabe.** `einsatzFreigabeZurueckziehen({antragId, grund, akteur})`,
    contre le `throw` de `repository.js:875`.
13. **Fuhrpark — invalider un protocole signé.** `protokollWiderrufen(id, grund, wer)` : marquer, jamais supprimer.

## Rang 2 bis — les consignes de sécurité

14. **Anschläge — `aendern(...)`** + décision explicite sur les signatures. Aujourd'hui, corriger une
    consigne EPI fabrique un nouvel id (`logic.js:217`) et **perd tous les « gelesen und verstanden »** —
    exactement la preuve qu'on veut après un accident ou un contrôle.

## Rang 3 — les 30 boutons qui ne coûtent aucune porte

Antrag `abgelehnt → pruefung` · refus du collègue (Tausch) · décision « geklärt » du Lohn ·
Klärung LN clôturée · Freigabe des Zuordnungen automatiques LN · retrait de constat sur mois clos ·
Stellungnahme `erledigt` · Aufgabe `geprueft` (koordination **et** todo) · affectation `besitzerRolle` ·
Panne `erledigt` · Kostenschätzung renotifiée · Vertrag `Beendet` · Zuordnung Unterkunft `beendet` ·
Zahlung d'échéance · Storno Material ouvert à `MATERIAL_SCHREIBT` ·
`dateienRepository.wiederherstellen` · fils de cas purgés · adresses existantes dans `AdressenErfassen` ·
Rückmeldung WhatsApp · Fahrgemeinschaft `Abgelehnt → Vorschlag` · Fahrer d'une Fahrt ·
Fahrer d'une FG confirmée · `durchgefuehrtSetzen(false)` · FG `Beendet → Bestätigt` ·
`lesungSetzen` chat (tables) · `markUngelesen` · `statusKorrigieren` notifications ·
Zuordnung en masse (statistik) · « Eigene Kosten » `✏ Bearbeiten` · Entscheidung `Abgelehnt` ·
Wirkung `Messung korrigieren` · `wirtschaftRegelnZuruecksetzen`.

## Rang 4 — les corbeilles

Neuf `filter` secs à convertir en `deletedAt`, sur le modèle du `datencenter`
(`repository.js:101` + `DatencenterView.jsx:217`) — en commençant par les pièces comptables :
Tankbeleg direkt, fichier LN, Kostenposition, « eigene Kosten », photo de chantier.
Puis les évictions silencieuses : `anschlaege` MAX=200 (`repository.js:50`) et
`chat` CHAT_MAX=300 (`repository.js:73`).

## Rang 5 — failles de rôle et de trace découvertes en chemin

- `UnterkunftHaeuser.jsx:343 / :346 / :349 / :376` — quatre écritures (dont la suppression d'un loyer
  encaissé) **avant** le garde `darfIchSchreiben` de `:382`.
- `KostenInventar.jsx:40` et `statistik/hooks.js:182` — deux gestes d'argent qui journalisent
  `akteur: undefined`.
- `fahrgemeinschaft/repository.js:91` — la garde permis est écrite, la porte n'a aucun appelant :
  **le changement de conducteur passe à côté d'elle.**
- `statistik/components/WirtschaftCockpit.jsx:451`, `:415`, `:241` — trois appels au dépôt en direct,
  hors `befehle.metier.js`, donc hors matrice.
- `datencenter/hooks.js:124` — `dokumentSetzen` ne transmet pas `drole` (son voisin `:123` le fait).
- `FuhrparkBereich.jsx:237` — le dialogue de suppression d'un véhicule **ne nomme ni les Dokumente
  ni les Protokolle** que `repository.js:551-552` emporte.
- `App.jsx:2406` — le Wochen-Abschluss `abgerechnet` est un toggle libre, **sans motif, sans
  confirmation, sans ligne de Verlauf** : le seul verrou d'argent du dépôt qui n'écrit rien.
- `App.jsx:3375` (`dupB`) — `bloeckeVerschieben` renomme des fils de chat entiers **sans `frage()`**,
  contrairement à `delB` (`:3397`).

---

# LE POINT TRANSVERSAL — `RichtigstellungMarke`

Le dépôt possède déjà le mécanisme qui répondrait à la moitié de ces cas **sans toucher aux données
métier** : la **rectification** d'une écriture du journal.

- La jointure de lecture : `src/lib/verlauf.js:194` `richtigstellungenZu(log, bezug, auchArchiv)` ;
  point d'entrée asynchrone `:247` `richtigstellungenMitArchiv(bezug)`.
- L'écriture : `src/modules/verlauf/components/VerlaufView.jsx:187-190` —
  `logEreignis({ aktion: "eintrag_richtiggestellt", grund: korrGrund, ref: { korrigiert: e.id },
  details: { art: "korrektur", korrigiert: e.id, vorher: k.eintrag.vorher } })`.
- La doctrine, `VerlaufView.jsx:170-177` : « une entrée corrigée reste lisible telle qu'elle a été
  écrite, mais elle porte le renvoi vers sa correction. **On ne réécrit rien.** […] **Elle n'efface
  RIEN** : elle ajoute une entrée qui pointe l'ancienne et fige ce qu'elle disait. »
  Et le toast `:192` : « Richtigstellung eingetragen — **die ursprüngliche Zeile bleibt stehen.** »
- Sa limite volontaire, `src/lib/verlauf.js:184-185` : « Ce n'est PAS un appel à muter la donnée
  métier : un commentaire de journal qui changerait une paie en silence serait pire que le mal.
  **On SIGNALE, on ne réécrit pas.** »

**Le défaut :** son afficheur `RichtigstellungMarke` (`src/components/RichtigstellungMarke.jsx`)
n'est monté qu'à **deux endroits, tous deux dans le Wochenplan** — `src/legacy/App.jsx:2528` et
`src/legacy/App.jsx:4047`.

**Aucun des six blocs audités ne montre ses rectifications.** Une décision fausse peut être annotée,
et **l'annotation ne remonte jamais sur l'écran qui porte la valeur démentie** — précisément le
défaut n°160 que ce mécanisme avait été écrit pour clore
(`src/lib/__tests__/n160-die-richtigstellung-erreicht-den-schirm.test.js`).

C'est la même maladie que celle de le propriétaire, un étage plus haut : **la porte existe, l'écran ne la
montre pas.** Monter `RichtigstellungMarke` partout où une décision d'argent, de note ou de sécurité
s'affiche est le correctif au meilleur rapport — il ne demande aucune porte nouvelle, et il rend
lisible, sur la carte elle-même, tout ce qui a été repris.

---

# LA DOCTRINE ÉCRITE — ce qui est irréversible À DESSEIN

Les 22 cas ci-dessus sont légitimes et leur raison est écrite. Résumé des textes cités, pour que
personne ne les défasse par erreur :

| doctrine | fichier:ligne |
|---|---|
| Le journal est **append-only** — « rien n'est jeté en douce » | `lib/verlauf.js:36`, `:139-150`, `:282-283` ; `lib/konsequenzen.js:145-147` |
| « Nur Lesen: ein Verlauf wird nie korrigiert » (écran, 6 langues) | `modules/verlauf/components/VerlaufView.jsx:247` |
| La photo d'un mois clos survit à la réouverture | `modules/abschluss/repository.js:4-7`, `:116-127`, `:180` |
| Rouvrir un mois n'est **jamais silencieux** : motif exigé | `modules/abschluss/repository.js:156-158`, `:168` ; `modules/lohn/buero.js:308-315` |
| Après clôture, une correction **change de nom** (Nachtrag / späte Korrektur) | `modules/durchfuehrung/abschluss.js:100-107`, `:138-140`, `:154-156` ; `repository.js:104-109` |
| Un contrat de logement ne se supprime jamais — il se termine | `modules/unterkunft/repository.js:141-146` ; `UnterkunftVertraege.jsx:112` |
| Les paiements s'ajoutent : « la différence reste lisible, jamais gommée » | `modules/unterkunft/repository.js:751-752` |
| On n'efface pas les faits, on les ferme et on les nomme | `modules/fuhrpark/repository.js:557-560` |
| Un changement de barème ne réécrit pas les notes passées | `modules/notation/components/StellungnahmeBereich.jsx:166` |
| Un historique de barème s'empile, il ne s'écrase pas | `modules/einsatzsteuerung/repository.js:56-59` |
| `endgueltig` : la question est close pour cette matrice | `modules/einsatzsteuerung/logic.js:4506-4509` |
| Une AU déjà déposée est un fait acquis, pas un brouillon | `modules/abwesenheit/logic.js:309-311` |
| Une Schicht `entfallen` ne se rétablit pas dans le dos du demandeur | `modules/antraege/timeline.js:59-65` |
| « abgelehnte Vorschläge kommen nicht wieder » | `modules/material/logic.js:1968` ; `MaterialVorschlaege.jsx:73` |
| Suppression d'un Artikel : « Nur über ein Backup wiederherstellbar. » | `legacy/App.jsx:7624` |
| Cascade Baustelle : réparable seulement par un backup | `legacy/App.jsx:3396`, `:3398` |
| Un accès supprimé est définitif ; désactivé est réversible | `legacy/App.jsx:9303` |
| Écrire à toute la maison ne se reprend pas | `legacy/App.jsx:6360-6362` |
| Un Schicht clôturé est archivé → lecture seule | `modules/chat/components/MaChatSchichten.jsx:8`, `:322` |
| Une quittance appartient au geste qui l'a posée | `modules/notifications/repository.js:420-425` |
| La cloche disparaît quand le problème est RÉSOLU, pas quand il est LU | `modules/notifications/repository.js:546-552` |
| La Wirkung est MESURÉE, jamais posée par un clic de statut | `modules/statistik/entscheidungen.js:94-97` ; `lib/befehle.metier.js:283-284` |
| Une proposition ne disparaît jamais après validation (§K) | `modules/statistik/entscheidungen.js:5-6` |
| « la SUPPRESSION — la seule irréversible » (Todo) | `modules/koordination/repository.js:358` |
| Taper « LÖSCHEN » est un acte volontaire | `lib/frage.js:41` |
| Un journal qu'on efface ne prouve plus rien → motif obligatoire au reset | `lib/backup.js:38-42`, `:437-438`, `:470-478` |

---

# LA PHRASE À RETENIR

Elle est déjà dans le code, `src/modules/projekte/nachtrag.js:143` :

> **« un refus se retravaille, il ne s'efface pas. »**

Elle est appliquée aux Nachträge et aux congés. Elle ne l'est pas aux 70 autres décisions — dont
neuf sur onze du module qui manipule l'argent des salariés.

---

*Audit produit le 04.09.2026. Lecture seule : aucune modification du code applicatif.*
