# ma:zwilling_einfach_1213 — « Dein Stand » : le Zwilling du Mitarbeiter en mots de chantier (Z1 · HOTFIX 5, 13.12.2026)

**Clé** : `read_from["ma:zwilling_einfach_1213"] = "an"` — **AUS par défaut**.

**Pourquoi.** Capture de la propriétaire (app Mitarbeiter, Heute, 390 px) : la carte « Mein digitaler Zwilling · keine Funktion — Funktionen, Abläufe und Vertretungen werden im Büro geführt. Dir ist keine Funktion zugeordnet. » Ses mots : « chez les Mitarbeiter on parle de Funktionen, Abläufe, Vertretung ? Tu vas le perdre… il ne faut pas le faire fuir avec des choses ultra compliquées. »

Décision de Z1 : pour le Mitarbeiter, le Zwilling est simplement SON point du jour, en mots de chantier. Aucun mot de bureau : ni Funktion, ni Ablauf, ni Vertretung, ni Profil, ni Regelkreis, ni Kette.

## AN

- **Plus montées pour le Mitarbeiter :**
  - la carte « Mein digitaler Zwilling · keine Funktion » (`maHeute/components/MeinZwillingPlatz.jsx`) ;
  - la bande « Zwilling » et son tiroir (« bei dir · beim Büro », « Was mich betrifft », `zwillingRegler/raccord7/MaZwilling.jsx`).
- **« Dein Stand »** (`maHeute/components/DeinStand.jsx`) est collée sous l'en-tête de Heute (`ma-design/MaHeute.jsx`, dans l'emplacement `held` : l'ordre de Heute au téléphone, fixé par la propriétaire le 11.11, ne bouge pas). Au plus trois lignes, dans cet ordre :
  1. **la prochaine Schicht**, seulement si l'en-tête ne la montre pas déjà ;
  2. **la seule chose à faire maintenant**, avec son bouton : la première ligne du groupe le plus pressant de la liste de Heute (même source que « Noch offen / Für dich », aucune lecture de plus ; même icône, même échéance) ;
  3. **« Alles erledigt »** en vert, seulement si rien d'autre ne le dit à l'écran.
- **Aucun doublon** : sur Heute, l'en-tête montre toujours la Schicht (« Heute frei · Nächste Schicht … » ou la Schicht du jour) et la liste dit toujours « Nichts offen ». La carte n'y montre donc que la ligne 2, sous le titre « Jetzt dran ». S'il n'y a rien à faire, elle disparaît : aucun texte d'explication.
- **Aucun montant** (les morceaux du sous-texte avec « € » ou « EUR » tombent), **aucune Krankmeldung détaillée** (la liste de Heute n'en porte pas). Vue empruntée (viewAs) : rien.
- Classes et jetons existants de la palette MA seulement (`mx-card`, `mx-task`, `mx-tic`, `mx-due`) ; clair et sombre ; 390 et 1440 px sans débordement.

## AUS

Heute d'aujourd'hui au caractère près (les empreintes de prod du banc K2 restent vraies). Les cartes « keine Funktion » et la bande restent gouvernées par leurs propres clés (`zwilling:mein_zwilling_ma_1205`, `zwilling:raccord_7_1213`).

## Bancs

`src/__tests__/hotfix5-ma-einfach-1213/dein-stand.test.jsx` (AUS = empreintes de prod ; AN : la ligne, le bouton, la place, aucun mot de bureau, aucun montant, rien à faire → rien, vue empruntée, cartes de bureau démontées).

Scène navigateur : `src/__tests__/hotfix5-ma-einfach-1213/browser/heute.html` (`?vorher=1` pour la capture d'avant, `?m=vor|laeuft|frei`, `?leer=1`, `?dark=1`).

## Retour

`read_from` sans la clé (ou ≠ « an ») ; relu dans les 5 minutes. Rien en base, aucune migration.
