# VERDICT MA tête 2 claude/ma-cablage-2 @ f3632ae0b (ma part, jb32) : REJETÉ, 1 Majeur sur une ligne de texte. Tout le reste est accepté.

Les droits de lecture de « Neu in Team » relèvent de C.aud-droits, qui les a ACCEPTÉS (8w2m). Je ne les juge pas ici.

## MAJEUR : « Heute frei » affirme « Nichts mit Frist heute » sans rien vérifier
- `HeuteKarten.jsx`, `HeuteFrei` : le texte `tt("Erhol dich gut. Nichts mit Frist heute.")` est écrit en dur. Le composant ne reçoit aucune donnée d'échéance (props : `naechste`, `onPlan`).
- Il s'affiche dès qu'il n'y a pas de Schicht aujourd'hui (`LageMitarbeiter.jsx`, `!heute.length && !(n && n.heute)`). C'est aussi le cas où la liste à faire, juste en dessous, porte des tâches avec Frist (groupes Dringend « überfällig », Nachweise « Frist »), et où MaFuerDich peut porter une Anforderung « heute HH:MM ».
- Mesuré sur l'app réelle (Timon Neuber, sans Schicht) : « Heute frei / Erhol dich gut. Nichts mit Frist heute. », puis la liste « FÜR DICH » juste dessous.
- Scénario : un MA a un Tankbeleg ou une Verfügbarkeit à rendre aujourd'hui. L'écran lui dit qu'il n'a rien. Il peut manquer la Frist.
- Remède : n'afficher « Nichts mit Frist heute » que si la liste à faire et Für dich n'ont aucune échéance aujourd'hui (passer un booléen calculé à partir des mêmes sources). Sinon, afficher seulement « Erhol dich gut. » ou « n mit Frist heute ». Ajouter un banc pour les deux cas.

## Accepté
- **Panneau « Alles zur Schicht »**, mesuré dans l'app réelle (Dorian, Schichten de démo) : 14 tailles × 5 sections (kontakte, hinweise, massnahme, dokumente, material) × 3 façons de fermer, soit 210 ouvertures.
  - Partout : le panneau est dans la fenêtre, « Schließen » est atteignable, les boutons du panneau sont atteignables, et le panneau se ferme par Échap, par le fond et par Schließen.
  - `role="dialog" aria-modal`.
  - Dokumente ferme le panneau, puis appelle `setMaDokId` (App.jsx L19962, `onDokument:setMaDokId` ajouté sur place).
- **Frise Tank** : 3 frises affichées, lues du seul statut. `ausgezahlt` vaut angenommen ; refusée donne « eingereicht → abgelehnt ».
- **Responsive** : aucun défilement horizontal, aux 14 tailles, panneau ouvert compris.
  - Le seul élément signalé est `jd-knopf` (le FAB Josan) : il se pousse VOLONTAIREMENT sur le côté pendant le défilement (`jd-knopf-rollt`, `JosanKnopf.jsx:28`). C'est mon défilement de mesure qui le déclenche. Ce n'est pas un défaut.
- App.jsx 22520. **ny6r** : `eslint .` = 180 erreurs et 20 avertissements, comme la prod. **ANKER ⑬** : régénéré, aucune différence.
- Build 0. `liens` 0. `refus-motif-leer` 0. Bancs maHeute + kraftstoff : 1303/1303.

## Mutants (6)
| Mutant | Résultat |
|---|---|
| Frise `ausgezahlt` faussée | attrapé |
| Frise « abgelehnt » faussée | attrapé |
| `role=dialog` retiré | attrapé |
| Fermeture par Échap retirée | **survit** |
| Fermeture par le fond retirée | **survit** |
| Fermeture avant Dokumente retirée | **survit** |

Ces trois gestes marchent dans l'app réelle (vérifiés au Playwright), mais aucun banc ne les tient : c'est un Mineur.

## Mineurs (ne bloquent pas)
- Panneau : les trois gestes ci-dessus ne sont épinglés par aucun banc.
- Panneau : à l'ouverture, le focus n'entre pas dans le dialog et n'est pas rendu au bouton à la fermeture (accessibilité clavier).
- Toujours deux titres « Für dich » dans Heute sans Schicht (`tunTitel`).
