# LOT 60 — Le pont, domaine projekte (fenêtre B, 18.12.2026)

Branche `reprise/b60-pont-projekte-1218`, partie de `reprise/b59-pont-netz-k-1218` (LOT 57-59 rebasés sur le correctif gardes paie).
Clé : la même, `vernetzung:pont_1218` (AUS). Aucune migration. Aucun fichier de paie.

## projekte : les 21, chacun à une seule place

Le domaine projekte a 32 Abläufe avec suite : 8 déjà reconnus par le registre généré (LOT 56), 3 fins « retour ». Restent 21.
Le banc `pont-projekte.test.js` ① vérifie que chacun est à une seule place.

**7 fins faites à la main sont reconnues** par la table `src/lib/vernetzung/pontDomaenen/projekte.js` :

| Ablauf | Porte | Condition |
|---|---|---|
| `D2.bautagebuch.eintrag` | RPC `bautagebuch_schreiben` | réponse sans erreur |
| `D2.bautagebuch.freigabe` | `dokumentationRepository.erstellen` | `variante: "kunde"` (les autres variantes : autres Abläufe) |
| `projekte.ablauf.akteAnlegen` | `aktenRepository.konsolidieren` | une Akte **neuve** (`neu: true`) ; « existe déjà » et « plusieurs Akten » : rien |
| `projekte.ablauf.akteWaehlen` | `aktenRepository.setzen` | motif « Akte … gewählt » (PhaseCSchirme) |
| `projekte.ablauf.nachtragBeantragen` | `projekteRepository.nachtragStatus` | statut `eingereicht`, appel du NachtragModellPanel |
| `projekte.ablauf.nachtragEntscheiden` | `projekteRepository.nachtragStatus` | statut `genehmigt` ou `abgelehnt`, appel du NachtragModellPanel |
| `projekte.ablauf.projektModusSetzen` | `projekteRepository.aendern` | le patch porte `ln_modus`, `unterschrift_vor_freigabe` ou `ln_buchstabe` |

- **Nachtrag** : la commande `nachtragEinreichen` (ProjekteBereich, LOT 58) appelle aussi `nachtragStatus`, mais passe toujours
  `rechnungNr` ; le panneau du Nachtrag-Modell ne le passe jamais. La condition `ausPanel` les sépare : un appel de la commande
  ne finit jamais un Ablauf projekte (il est déjà suivi dans le domaine plan, par la commande).

**3 appels explicites** `pontEnde` (la fin est une fermeture d'écran ou une fonction de module, qu'on ne peut pas envelopper) ;
chaque appel est ajouté au bout d'une ligne existante, l'import au bout d'une ligne d'import existante (aucune ligne ajoutée) :

| Ablauf | Fichier · endroit | ref |
|---|---|---|
| `D2.anschlaege.erinnern` | `anschlaege/hooks.js` · `erinnern`, après l'envoi des cloches | id du Aushang |
| `D2.projektierung.schichtAusPlan` | `projektierung/components/PlanungAusSipla.jsx` · après le trait `kasten_angelegt` | `semaine:block` |
| `D2.projektierung.planLesen` | `projektierung/components/ProjektierungBereich.jsx` · `lageplanSeiteBehalten`, après succès | id du dossier |

**11 ne sont pas suivies** (`PROJEKTE_NICHT`, raison dite) :

- automatiques (gardien ou calcul de l'écran, pas un geste) : `D2.projektierung.erinnerungen` (cloches de SchichtProjektierung),
  `projekte.ablauf.lvLoseFuehren` et `lvVerbrauchAlarm` (cloche lv-alarm de LvWaechter), `kontrolleErfassen` (la Probe d'audit
  est rangée quand elle se calcule), `kontrolleVorbereiten` (`kontrolleNachfuehrenAuto`) ;
- `D2.projektierung.planErneuern` et `D2.projektierung.tafelAufgaben` : le même geste (`dossierSpeichern`, même ligne) finit
  les deux — indiscernables ;
- `D2.projektierung.pruefung` : le dernier geste (`pdfAblegen`) n'a aucun appel d'écriture dans le code (le PDF est montré) ;
- `projekte.ablauf.lnVersandEinrichten` : réglage continu, chaque champ s'enregistre seul — pas de fin unique ;
- `projekte.ablauf.nachtragKreislauf` et `nachtragEntscheidungGF` : doublons de `D1.befehle.nachtragEinreichen` /
  `nachtragEntscheiden` (même commande, déjà dans la table plan du LOT 58).

À noter pour le lot terrain : `D4.phasec.akteWaehlen` est le même geste que `projekte.ablauf.akteWaehlen` (même appel
`aktenRepository.setzen` dans PhaseCSchirme) ; il ira dans « nicht » comme doublon. De même, `D4.smart.radarAblage` (geld)
est la Probe d'audit automatique.

## Preuve

- `src/lib/vernetzung/__tests__/pont-projekte.test.js` (9) : partage des 21 ; les méthodes des vrais dépôts existent et
  s'enveloppent ; RPC (erreur → rien) ; Nachtrag par statut, l'appel de la commande et un refus → rien ; Akten, Dokumentation,
  mode LN ; les trois appels explicites sont dans le code et passent par `pontEnde`.
- `src/__tests__/b60-pont-projekte/pont-projekte-pglite.test.js` (3) : monde du LOT 55/56. Nachtrag « eingereicht » à la main →
  signal au journal, la suite `nachtragEntscheiden` selon le pupitre (plafonnée par son geste) ; commande et pas intermédiaire :
  rien. Appel explicite → journal. Clé du pont AUS : rien.

## Couverture

projekte : 8 (registre) + 7 (table) + 3 (explicites) = 18 fins suivies sur les 29 hors retour ; 11 « nicht » avec raison.
