# fix:selbst_rueckgaengig_1218

Empfehlung: an (COORD, 19.12, paquet allumage)

**Clé** : `read_from["fix:selbst_rueckgaengig_1218"] = "an"` (AUS par défaut). Reprise 19.12.2026, fenêtre RACCORD, lot
ZWEI-TABS C1 §1 (défaut prouvé par le compte 2, F48 : `docs/plan-1217/audit/ZWEI-TABS-C1.md`). Clé lue côté client
seulement (`src/lib/zweiTabs1218/schalter.js`).

**Profil** : Geschäftsführung (`chefin`) in Zwilling-Steuerung › Selbstständigkeit: ein veraltetes „Rückgängig“ aus einem zweiten Tab wird abgelehnt. Kein Lohn. Rechte unverändert.

**Le défaut** : Zwilling-Steuerung › Selbstständigkeit (V2, `SelbstFaelle.jsx`). Un onglet B stoppe un Bereich ; son
« Rückgängig » reste affiché avec la valeur d'avant. Un onglet A relance puis stoppe à nouveau. B clique son vieux
« Rückgängig » : la porte `zwilling_selbststaendigkeit_setzen` écrivait la valeur ABSOLUE d'avant, sans comparer la version
lue — le Stopp de A était défait en silence, B lisait « zurückgenommen, wieder wie vorher ».

**AUS** (absente, ≠ « an », carte illisible) : l'app d'hier, à l'octet (aucune porte de plus, « Rückgängig » comme hier).

**AN** :
- le Stopp garde la version qu'il a écrite (`version`, rendue par la porte) ;
- « Rückgängig » appelle `zwilling_selbststaendigkeit_zuruecknehmen(p_stufe, p_domaene, p_version_erwartet)` (migration
  `20261218580000_selbst_rueckgaengig_version.sql`) : verrou du Bereich, et si la dernière version n'est plus celle du
  Stopp → erreur 40001, rien d'écrit ; l'écran dit « Inzwischen geändert — bitte neu laden. » et relit la page.
- Même gardes que la porte (Geschäftsführung seule, 42501 ; Lohn jamais, 22023). Aucun droit élargi.

**Bancs** : `src/__tests__/zwei-tabs-c1/selbst-stopp-zwei-tabs.test.js` (① en `it` clé AN ; `ZWEI_TABS_AUS=1` : clé AUS,
① en `it.fails`), UTC et Europe/Berlin ; `src/__tests__/zwei-tabs-c1/raccord-c1-aus-1218.test.js` (AUS = hier).

**Paie** : aucun fichier de paie ouvert ni importé.

**Retour** : clé AUS ; la fonction neuve se retire par `supabase/rollback/20261218580000_selbst_rueckgaengig_version_inverse.sql`.
