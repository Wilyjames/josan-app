# planspiel:konzept_krise_1640_1221 — Planspiel : choisir un plan, l'écran de 16 h 40 et la chronologie (concept §9.5, §9.6)

**Clé** : `read_from["planspiel:konzept_krise_1640_1221"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/planspiel1215/host/kriseProbe1640.js` (`krise1640An`), dans la section « Krise durchspielen » (`host/KonzeptKrise1221.jsx`, clé `planspiel:konzept_krise_1221`).
**Retour** : « aus » ou absente → la section du P1 à l'octet (aucun bouton de choix, aucune partie 5–7) ; l'écran `v2/ansicht/kriseEcht/KriseEcht1640.jsx` n'est jamais chargé. Aucune donnée écrite.

**Pourquoi** : ordre du Chef (21.12) : tout le concept doit se FAIRE dans le Planspiel. §9.5 (chronologie d'une décision) et §9.6 (écran de 16 h 40) n'existaient que dans la Zwilling-Steuerung, sur un dossier réel, et nulle part dans la ville.

**Profil** : comme la section « Krise durchspielen » ; l'écran réel garde sa garde du bureau (`zwillingBuero` : hors bureau, rien n'est lu ni montré).

## Ce que fait la clé AN

Planspiel › Karte › « Störungen » › « Krise durchspielen » ; après le calcul :
- chaque plan qui a une solution propre reçoit « Diesen Plan wählen (Probe) » ; le choix change l'étiquette de la ville (« Plan „…“ · Probe ») ;
- **5 · Entscheidung um 16:40 (Probe)** (§9.6) : Schon erreicht (rien : nur Probe) · Offen (ce que le plan demande encore, lu du moteur : « zu bestätigen », « nicht möglich », ne tient pas l'Absage, goulot, sources « nicht gelesen ») · Rückzug jetzt (rien à reprendre) ; les deux coûts « depuis la première décision » et « encore évitable » = le coût du plan lu par le moteur ou « nicht gemessen », dépensé : rien ;
- **6 · Chronik dieser Probe** (§9.5) : chaque geste (calcul, choix, changement de plan) avec l'heure réelle TT.MM.JJJJ HH:MM (Berlin) ; rien n'est gardé après la fermeture ;
- **7 · Ein echtes Entscheidungsdossier** : bouton « Echte Dossiers lesen » → l'écran existant `KriseEcht1640` monté tel quel (lecture `zwilling_entscheidungen_lesen`, seulement pour le bureau) : chronologie réelle, offen, repli, épreuve sur les hypothèses ; « Preis nicht festgelegt ».

## Empfehlung

**Empfehlung: an** — avec `planspiel:konzept_krise_1221`.

## Rückweg

Clé à « aus » : effet immédiat. Retrait complet : supprimer `host/kriseProbe1640.js`, les lignes « P2 » de `host/KonzeptKrise1221.jsx` et de `host/krisenStadt1221.js` (option `etikett`), le banc, la ligne de `src/modules/v2/pilot/plan.js`, cette fiche.

## Fichiers

`src/modules/planspiel1215/host/{kriseProbe1640.js,KonzeptKrise1221.jsx,krisenStadt1221.js}` ; `src/modules/v2/pilot/plan.js` (1 ligne) ; cette fiche. Aucun moteur modifié ; `KriseEcht1640.jsx` monté sans changement.

## Bancs

`src/modules/planspiel1215/host/__tests__/konzept-krise-1640-1221.test.jsx` (UTC et Europe/Berlin). Banc sur l'app montée : `node scripts/planspiel-konzept-1221/krise-app.mjs --karte <CLES-PROD-1330.tsv> --mit-1640`.

## Standardwerte

Aucun.
