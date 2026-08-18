PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 55 — PLUSIEURS JUSTIFICATIFS ET OCR**
  (`docs/TEST-ULTIME-COMPLET.md` ligne 845). La file RETEST est **VIDE** :
  aucune ligne OPEN. Mode de travail = TESTS.
STATUS=✅ **SAIN.** Navigateur retrouvé sur disque, aucun AUTH_BOOTSTRAP.
  Aucun STOP/PAUSE/DONE. Aucun code touché ce tick — donc ni lint, ni build,
  ni déploiement : le chunk en production est inchangé.
LAST_CLOSED=**TEST 54 — CLOS, PASS-JOUÉ, ZÉRO DÉFAUT.** Le cycle complet du
  carburant joué de bout en bout sur `T14-MA-B` : dépôt (2 demandes, l'une liée
  à une Schicht, l'autre `Besonderheit`) → notification de la Disposition →
  contrôle (`0 → 1 offen`) → **arbitrage** (`Vorschlag 8,62 €` contre
  `freigegeben 7,00 €`, écart `−1,62 €` nommé AVANT la décision, motif exigé) →
  approbation → **refus motivé** de la seconde → paiement (`Gesendet: 7,00 €`).
  4 notifications au geste d'approbation (le Mitarbeiter **avec l'écart et son
  motif**, puis chefin + teamleiter + statistiker). Compte du Mitarbeiter
  `0,00 €` aux deux issues — il porte la *différence*, pas le versement.
NEXT_DEFECT=n242 (nextN = 242 — inchangé, aucun défaut nommé ce tick)
LAST_COMMIT=voir `git log -1` — registres du TEST 54 (aucun code)
LAST_BUILD=**index-Bwz-hTro.js**, Version ID `1b874854-0718-4dc3-9192-8a5b7835e352`
  (inchangé depuis le n241 : ce tick n'a rien déployé)
AUTH_STATE=**AUTHENTIFIÉ** (GESCHÄFTSFÜHRUNG), session sur disque.
  ⚠ après un `navigate` sur la racine, l'app peut redemander le choix du profil.
  ⚠ **la MITARBEITER-ANSICHT de la barre latérale est un groupe REPLIÉ** :
  cliquer `.side-grp.mvs-grp .side-grp-h` AVANT le nom, sinon le groupe
  intercepte le clic (`intercepts pointer events`, 5 s de timeout pour rien).
  ⚠ **les notifications naissent GROUPÉES et repliées** (`3× Neue
  Kraftstoff-Anfrage ▸`). Compter sans déplier fabrique une absence — j'ai
  failli écrire un faux défaut sur ce piège ce tick. Déplier, puis compter.
  ⚠ `button:text-is("…")` échoue sur ces libellés ; passer par
  `browser_snapshot` ciblé et cliquer la `ref`, ou un sélecteur CSS.
  ⚠ les gardes de motif du Kraftstoff ne `disable` PAS le bouton : elles
  refusent par **toast** (`Bearbeitungs-Notiz ist Pflicht`). Pour le prouver :
  armer un MutationObserver sur les toasts AVANT le geste, mesurer APRÈS,
  désarmer dans le même tick — et vérifier que le STATUT n'a pas bougé.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · n°240 « brut immobile / versé qui bouge » : prouvé au BANC, injouable à
  l'écran sans fabriquer une retenue irréversible sur la paie d'un homme.
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**AUCUNE.**
STALE_PASSES=**aucun.** Sol de paie d'août inchangé : `88,00 € brut · −6,98 € ·
  81,02 € versés`, `Summe 3 · 19:00`, Monatsabschluss **16 OFFEN** (mois OUVERT),
  `P-TEST17-STORNO` = `VOM EINSATZLEITER BESTÄTIGT`.
  ⚠ **NOUVEAU SOL CARBURANT** : `bisher diesen Monat` = **13,98 €** (était 6,98 €)
  et **2** Tankbelege dus (`T4-MA-STORNO`, `T14-MA-B`) — effet mesuré du TEST 54.
FLAKY_BLOCKERS=aucun.
NEXT_ACTION=jouer **TEST 55 — PLUSIEURS JUSTIFICATIFS ET OCR** verbatim depuis
  `docs/TEST-ULTIME-COMPLET.md` (l. 845) : plusieurs PDF sur une même demande,
  tous conservés et consultables · lecture automatique des montants · plusieurs
  pleins sur un justificatif · l'échec de lecture, nommé. **Le terrain est déjà
  prêt** : la demande `P-K54` de `T14-MA-B` est `ANGENOMMEN` avec `TANKBELEG
  FEHLT` et son écran offre déjà `📷 Beleg oder PDF hinzufügen`. Question de
  lignage laissée ouverte par le TEST 54, à instruire au TEST 57 (pas au 55) :
  « qui prend la voiture » a DEUX portes — la colonne « mit Auto » du plan et la
  demande de carburant approuvée (voir DATA-LINEAGE, dernière ligne).
