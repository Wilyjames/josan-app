# concept:v2_signale_1218 — V2 · les verdicts réels dans « Meine Signale » (plan 1217, fenêtre V2-RACCORD, concept 12.3)

**Clé** : `read_from["concept:v2_signale_1218"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/anschluss/schalter.js` (`v2SignaleAn`). Aucune migration, aucune écriture, aucun envoi.

**Porte** : la porte EXISTANTE de SIGNALE, `meinZwillingSignale` (`src/modules/signale1216/anbindung.js`, ligne de retour
complétée) — donc seulement quand `concept:signale_v2_1216` est AN — ajoute `v2MeineSignale(profil)`
(`src/modules/v2/anschluss/signaleTor.js`). Il faut aussi un état réel déposé par le relais du Wochenplan
(`concept:v2_echte_daten_1217` AN) ; sinon : rien.

**Profil** : chefin und einsatzleiter — Signale je Profil (`propagation/benachrichtigung.js`) ; Eskalation nur an die chefin.

**Rückweg** : clé absente ou ≠ "an" → `v2MeineSignale` rend `[]` : « Meine Signale » identique (mêmes lignes, même ordre).

## Ce que fait la clé
- Une Schicht du plan réel « nicht möglich » (V2 personal) devient l'événement « nicht_verfuegbar » (Schicht ohne Besetzung),
  un dossier par Schicht (`propagation/dossier.js`), des signaux par PROFIL (`propagation/benachrichtigung.js` :
  chefin et einsatzleiter, qui agit, avant quand ; escalade à la chefin seulement à l'échéance, sans contenu).
- Lignes ajoutées à « Meine Signale » : `typ` « v2:… », canal **still** (« ohne Ton ») : visible dans l'app, ni son,
  ni Push, ni message : aucun envoi nouveau. « zu bestätigen » ne fait pas de signal (déjà à l'écran).
- Ni nom, ni motif, ni paie. Erreur de calcul : `[]`.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: an** — Korrigierte Allumage-Liste Nr. 26/27; nur mit concept:v2_echte_daten_1217 AN.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
