# concept:v2_zwilling_echt_1218 — V2 · Büro et Strategie 30/90 sur données réelles (concept 8.5, 11.2 ; E1-423 ; plan 1217, fenêtre P)

**Clé** : `read_from["concept:v2_zwilling_echt_1218"] = "an"` — AUS par défaut (absente). Lue deux fois :
- côté écran par `src/modules/v2/ansicht/zwilling/schalter.js` (`v2ZwillingEchtAn`), à l'intérieur de l'entrée Szenarien
  (`concept:v2_ecran_szenarien_1218`) ;
- côté serveur par `public.v2_zwilling_echt_an()` (migration `20261218510000_v2_buero_offen.sql`) : AUS → la lecture rend 55000.

**Profil** : nur Büro-Profile (`zwilling_buero_garde`, sonst 42501); die Kontonamen sieht jedes Büro-Profil.

**Rückweg** : clé absente ou ≠ "an" → les deux questions disent « Eingabe noch nicht angeschlossen », comme avant (banc à l'octet) ;
le serveur ne lit rien. Inverse SQL : `supabase/rollback/20261218510000_v2_buero_offen_inverse.sql` (retire les deux fonctions).

## Ce que fait la clé
- **Büro** (« Was bleibt liegen, wenn im Büro jemand fehlt? ») : `zwilling_buero_offen_lesen()` (STABLE, lecture seule) rend les faits
  ouverts de tout le bureau (`zwilling_fakten`) sous le LIBELLÉ DE LEUR LIGNE DE CATALOGUE (`zwilling_katalog.eintrag` ; jamais le
  titre libre ni les données du fait, qui peuvent porter un nom, un motif ou un montant), les profils, leurs comptes et leur Vertretung (`zwilling_vertretung`). L'écran
  laisse CHOISIR qui manque (aucune absence n'est lue ni écrite) et montre les quatre listes : fällig · übernommen (un autre Träger
  du profil) · Vertretung da, Kapazität offen (aucune durée lue : « nicht gemessen ») · ohne Empfänger, avec la première échéance.
- **Strategie 30/90** : le plan réel déjà chargé par l'app (`appStand`, sous `concept:v2_echte_daten_1217`) → `ziel/lesen/realZustand.js`
  → `ziel/strategie.js`. Options saisies à l'écran (Einstellung, Schulung : nombre, disponible dans 7/14/30 jours, fonction, coût
  facultatif sinon « nicht gemessen »). Les semaines non chargées sont nommées. Calcul seulement au clic « Auf dem Plan rechnen ».

**Paie** : le profil « lohn » et tout fait qui le touche ne sortent pas du serveur ; aucune lecture de paie ni d'absence côté écran.
Rien n'est écrit, réservé ni envoyé.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: aus** — allumage-pose-n 11.7: EN ATTENTE (Entscheidung zu concept:v2_echte_daten_1217 und Büro-Lesung).
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
