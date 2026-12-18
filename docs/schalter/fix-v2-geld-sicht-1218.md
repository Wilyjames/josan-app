# fix:v2_geld_sicht_1218 — V2 · keine Beträge außerhalb der Geld-Profile (concept 16.5, audit QUELLEN 18.12)

**Clé** : `read_from["fix:v2_geld_sicht_1218"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (correctif de confidentialité).
Lue par `src/modules/v2/anschluss/sicht.js` (`v2GeldSichtAn`, `ohneGeldTief`). Aucune migration, aucune écriture, aucun réseau.

**Profil** : nur die Geld-Profile (chefin, statistiker, projektmanager — `propagation/sichtbarkeit.js` GELD_PROFILE) sehen Beträge in Vergleich und Krise; alle anderen Profile sehen keinen Betrag, auch nicht in Unterfeldern.

**Écart corrigé** : `ohneGeld` ne retirait les champs d'argent qu'au PREMIER niveau et laissait passer `kosten` et `total` des
variantes (Vergleich, plans de la Krise, Josan-Assistent) : un montant aurait été visible à tout profil « plan » dès qu'il
était mesuré. Le concept 16.5 réserve l'analyse économique aux agrégats autorisés.

**AN, hors profil Geld** : toute clé d'argent (betrag, euro, preis, kosten, total, eur, gegenReferenz, mandat, lohn, gehalt,
stundensatz) part à toute profondeur ; un montant écrit dans un texte (« 480 € », « 12 EUR ») devient « Betrag nicht
freigegeben ». Profil Geld : inchangé. Les écrans en données réelles disent déjà « Kosten nicht gemessen » : rien ne casse.

**Valeurs par défaut posées** : la liste GELD_PROFILE existante (aucune nouvelle). Lohn/Projekte : manuell, auf Wunsch des Chefs.

**Rückweg** : clé absente ou ≠ "an" → le filtre d'avant, objet identique (même référence), à l'octet.

**Banc** : `src/modules/v2/anschluss/__tests__/geld-sicht-1218.test.js`.
