# concept:v2_vergleich_tranche_1218 — V2 · Erste Tranche im Vergleich, mit derselben Kennung (concept 17.2 ⑤ ; audit B, lot K4)

**Clé** : `read_from["concept:v2_vergleich_tranche_1218"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Lue par `src/modules/v2/ansicht/tranchevgl/schalter.js`. Aucune migration, aucune écriture, aucun réseau, aucun signal.
Effet seulement avec l'écran Vergleich (`concept:v2_ecran_vergleich_1217`) sur la copie (données réelles AUS).

**Profil** : wer den Vergleich sieht (Zwilling-Steuerung, Rechte unverändert); Kopie, keine Namen, kein Lohn.

**Écart corrigé** (`docs/plan-1217/audit/AUDIT-17.md`, K4, concept l.1320 « résultat sur Lage, dans le planning et dans
le comparateur, avec un identifiant commun ») : le Vergleich montrait le monde du ch. 09, sans l'id de la tranche.

**AN** : sous les variantes du Vergleich, le bloc « Erste Tranche » : la question de la tranche (« Können A und B sich
Mitarbeiter X teilen? »), par Baustelle la **même Kennung** que Lage, Wochenplan et Dossier (`tranche172.js` `dossier172`,
le même calcul), « heute (einzeln) » / « zusammen (V2) », puis « ohne / mit Verstärkung Y » ; coût du renfort :
« nicht gemessen ».

**Valeurs par défaut posées** : aucune (copie de référence 17.2). Lohn/Projekte : manuell, auf Wunsch des Chefs.

**Rückweg** : clé absente ou ≠ "an" → rien rendu, le Vergleich est identique à l'octet.

**Banc** : `src/modules/v2/ansicht/tranchevgl/__tests__/vergleich-tranche-1218.test.jsx`.
