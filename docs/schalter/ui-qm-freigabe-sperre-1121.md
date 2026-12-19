# Interrupteur `ui:qm_freigabe_sperre`. La libération QM part une seule fois par clic en cours (21.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"ui:qm_freigabe_sperre"`. Seule la valeur `"an"` allume ; absente ou autre (`""`, `"aus"`, `"ein"`, `true`, `"AN"`) = AUS.
Lu par `qmFreigabeSperreAn()` (`src/modules/phasec/freigabeSperre.js`). Interrupteur CLIENT, aucune migration.
**Seul M6 allume.**

## Pourquoi
n°241. `KontrolleVorbereiten` garde son voyant « en cours » dans un état React. Deux clics avant le rendu suivant (« Vorlage freigeben » / « Freigabe zurückziehen ») passent tous les deux, et `freigabeGeste` (`PhaseCSchirme.jsx`) appelait la porte deux fois.

| AUS (aujourd'hui) | `"an"` | Banc |
|---|---|---|
| `freigabeGeste` appelle `tat()` à chaque clic. | Un verrou `useRef` tient la promesse en cours. Un appel pendant ce temps reçoit CETTE promesse : même résultat, même refus, même toast, et la porte n'est appelée qu'une fois. Le verrou tombe à la fin, succès ou refus. Aucune minuterie. | `src/__tests__/m8-nuit-1121/qm-freigabe-sperre.test.js` (témoin de carte compris) |

## Réserve
- Le verrou vit dans l'écran ouvert : deux onglets ou deux postes restent jugés par la porte serveur, comme aujourd'hui.
- `lnwFreigebenGeste` (libération LNW, même fichier) n'est pas touché.

## Basculer
```sql
update public.app_config set value = value || '{"ui:qm_freigabe_sperre": "an"}'::jsonb where key = 'read_from';
```
Retour en arrière : supprimer l'entrée.

**Profil** : Sichtbar für: Büro-Profile (Disposition) — keine Profil-Garde zwischen der Dispo-Hülle und der Lesung, unabhängig von der Ansicht; die Mitarbeiter-App ist nicht betroffen. Beleg: `src/legacy/App.jsx:3284` (`screen==="dispo"`), `src/legacy/App.jsx:5244` (`PhaseCTor`).
