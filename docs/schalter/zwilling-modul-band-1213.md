# zwilling:modul_band_1213

**Clé** : `read_from["zwilling:modul_band_1213"] = "an"` (AUS par défaut). Z1, étape 5 du Josan Zwilling.

**Pourquoi** (mission Z1, concept ch. 5 « six gestes sur chaque écran », ch. 6 « le Zwilling dans chaque module ») :
chaque écran de module porte en tête la bande Zwilling — l'état de ce qu'on regarde, la meilleure action, le tri par
effet, « Warum? », « Was wäre wenn? », le fil de l'objet.

**AN**
- `src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx`, monté dans la coque de la Dispo juste sous la bande du
  Ressort (`src/legacy/App.jsx`, deux ajouts sur des lignes existantes : l'import, et le rendu à côté de
  `<ZentraleBand …/>` — fichier sous arbitrage, changement minimal signalé).
- Les faits viennent de la file de décisions (`entscheidungenFuer`, mêmes droits que le Kompass) dont l'écran est
  celui-ci ; tri par effet (heures en jeu QUAND le fait les porte, puis le rang de la file ; aucune heure estimée).
- « Warum? » : constat, cause, déclencheur et libellé de la ligne du catalogue (`etape5/regelAusloeser.js`, engendré par
  `scripts/zwilling/regel-ausloeser.mjs`), premier événement ; aucun nom technique.
- Fil de l'objet : le volet « Verbunden » existant (`smart.verbunden_alle`), pour une Schicht ou une Baustelle —
  jamais une personne. « Was wäre wenn? » : le simulateur existant du module (Planungsassistent, Netz) s'il est au menu.
- Écrans de paie (lohn, lohnauto, lohnmonat, loehne) : l'avancement seul — ni nombre, ni Baustelle, ni fil, ni auteur.
- Vues qui SONT déjà le Zwilling (Lage, Kompass, Assistent, Mein Zwilling, Tagesbericht…) : pas de seconde bande.

**AUS** : la bande ne rend aucun nœud ; l'écran est celui d'hier.

**Bancs** : `src/modules/zwillingRegler/__tests__/modul-band-1213.test.jsx`. Captures :
`src/modules/zwillingRegler/__tests__/browser/modul-band.html` (?v=plan|unterkunft|lohnmonat|material, ?liste=1,
?warum=1, ?an=0, ?dark=1).

**Étape 5b (même clé)** : aperçu d'impact replié sous les boutons de trois formulaires (Rückmeldung erfassen, Schichttausch,
Plan senden) et section « Zwilling auf diesem Schirm » dans le tiroir du Josan-Knopf (raccordements 3, 6, 7) — voir
`docs/zwilling/IMPAKT-ETAPE5B-1213.md`. AUS : rien rendu, rien lu. Banc `impakt-1213.test.jsx`, scène `browser/impakt.html`.

**Retour** : `read_from` sans la clé (ou ≠ "an") ; relu dans les 5 minutes. Aucune migration.

**Correction fix 5 (13.12.2026, Audit A point 7 — même clé, part à la prochaine pose)** : la phrase du chapitre 6 de chaque
écran n'est plus présentée comme un fait. Tant que ses comportements ne sont pas codés, montés et allumés
(`src/modules/zwillingRegler/verhalten/register.js`, clé `zwilling:modul_verhalten_1213`), la bande et le tiroir du
Josan-Knopf l'affichent avec la pastille « geplant » (title : « Geplant: der Zwilling tut das auf diesem Schirm noch
nicht. »). Écrans de paie : « nur der Fortschritt » est ce que la bande fait — pas de pastille. Carte corrigée : `wa`
est l'écran WhatsApp (plus le Zeitbefund) ; le Zeitbefund est l'onglet Zeiterfassung de la `durchfuehrung`. La liste
`docs/zwilling/MODULE-ETAPE5-1213.md` est désormais engendrée (`scripts/zwilling/module-liste.mjs`). Banc :
`modul-band-1213.test.jsx` ⑧.
