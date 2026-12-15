# HF-TEXTE · mission « caché » (14.12.2026) — rendu à DOK

Code = PROD dfa3a8d662 (worktree détaché), carte = `travail/DOK/CARTE-PROD-1214-0740Z.schalter.txt` (bus), banc
`src/__tests__/integration-ecrans-1213/browser/rundgang.mjs` (app construite, PGlite, DONNÉES INVENTÉES), profil chefin.
Lecture et captures seulement : aucun code, rien posé, aucune clé touchée en dehors de la base du banc.

## (a) Ce que fait `zwilling:eine_seite_rueckbau_1213` quand on l'ÉTEINT (code prod dfa3a8d662)

La clé n'est lue qu'à un endroit : `src/modules/zwillingRegler/eineSeiteRueckbau/schalter.js:24-32`
(`erweitertAn()` = cette clé ET `zwilling:regler_eine_seite_1213` ; `eineSeiteRueckbauAn(drole)` = `erweitertAn()` ET l'entrée « Regler » du profil).
Aucune lecture côté serveur, aucune migration, aucune donnée (fiche `docs/schalter/zwilling-eine-seite-rueckbau-1213.md`).

Éteinte, exactement ceci change, et rien d'autre :

| Fichier:ligne (dfa3a8d662) | AN (prod aujourd'hui) | Éteinte |
|---|---|---|
| `tagesbericht/components/NetzCockpit.jsx:496` | « Funktion einstellen » (Höchstlast) absente | revient (derrière « … weitere Werkzeuge · anzeigen », comme avant le 13.12) |
| `NetzCockpit.jsx:503` | « Kanal und Ruhezeiten » absente | revient (même pli) |
| `NetzCockpit.jsx:514` | « Pause » (Automatik pausieren) absente ; à la place la phrase « Die Einstellungen des Netzes … stehen jetzt im Regler … » | Pause revient, la phrase disparaît |
| `tagesbericht/components/NetzVorschlaege.jsx:146` | « Verbindungen (Stufe) » absente | revient (dans « Vorschläge des Netzes », Expertenansicht) |
| `NetzVorschlaege.jsx:147` | « Steuerung des Netzes » absente ; même phrase de renvoi | revient, la phrase disparaît |
| `zwillingRegler/etape7/ReglerSeite.jsx:200` | Regler › Übersicht : section repliée « Erweitert: Einstellungen des Netzes » | la section n'est plus montée (son import l. 518 reste, sans rendu) |

Inchangé : la page unique du Regler (`zwilling:regler_eine_seite_1213`, EineSeite et SollZiele, l. 200), les autres cartes du Cockpit,
les droits (chaque carte garde sa garde d'hier : Leitung + sa propre clé), `zwilling:alt_rueckbau_1213` et ses 3 cartes cachées.

## (b) Mesures et captures, clé à « aus » (le reste = carte prod) — `aus/`, comparaison `an-vergleich/`

Chemins (clics) :
- **Cockpit** : menu « Digitaler Zwilling » › onglet « Abläufe ». → **Pause** visible directement.
- **Cockpit, Expertenansicht** : + bouton « Expertenansicht » (carte « Steuern »). → **Verbindungen (Stufe)** et **Steuerung des Netzes**.
- **Cockpit, Werkzeuge** : + « Das Netz lernt, Was wäre, wenn? und weitere Werkzeuge · anzeigen ». → **Funktion einstellen** et **Kanal und Ruhezeiten**.
- **Regler › Übersicht** : menu « Zwilling-Steuerung » › « Übersicht ».

| Écran | 1440 clair/sombre | 390 clair/sombre |
|---|---|---|
| Cockpit / Expertenansicht / Werkzeuge | débordement 0, texte technique 0, `<select>` 0, date native 0, chevauchement 0 | idem, sauf 1 chevauchement « Mehr » × « ⚠ STAGING · TEST » (le badge du banc ; le même avec la clé AN) |
| Regler › Übersicht | idem, 0 partout | idem (même badge) |

- Diff des textes AN → aus (1440) : Cockpit +Pause −phrase ; Expertenansicht +Verbindungen +Steuerung −phrase ; Werkzeuge +Funktion einstellen +Kanal und Ruhezeiten ;
  Regler › Übersicht : −3 lignes (« Erweitert: Einstellungen des Netzes », « Erweitert öffnen », la phrase). Rien d'autre.
- Console : seules erreurs = `400 /rest/v1/notifications` du double PostgREST, identiques AN et aus (12/15 selon le nombre d'écrans), aucune erreur de page.
- **Le Regler › Übersicht ne casse pas sans elle** : rendu complet, mesures à 0, seule la section « Erweitert » manque.
- Vu sur les captures : les cartes portent l'icône de repli « ≡ » (emoji sans police) — c'est le défaut que corrige hotfix:texte_1214 (icônes au trait), sans lien avec cette clé.

## (c) Verdict

**CLÉ À ÉTEINDRE : zwilling:eine_seite_rueckbau_1213**

Les 5 cartes reviennent au Netz-Cockpit, aux mêmes places qu'avant le 13.12 : Pause directement ; Verbindungen et Steuerung sous
« Expertenansicht » ; Funktion einstellen et Kanal und Ruhezeiten sous « … weitere Werkzeuge · anzeigen ». À dire à la propriétaire :
quatre des cinq restent derrière un pli. Si elle les veut toutes visibles sans clic, c'est un autre correctif (non codé, à demander).
Ne PAS éteindre `zwilling:regler_eine_seite_1213` : elle porte la page unique du Regler, qui n'a rien à voir avec les 5 cartes.

## Point 3 — annonce du retrait de l'ancien chemin (`zwilling:alt_rueckbau_1213`), en français simple

Sources : fiche `docs/schalter/zwilling-alt-rueckbau-1213.md` et en-tête `src/modules/zwillingRegler/etape8/schalter.js` (dfa3a8d662).

1. Depuis le 13.12.2026 à 06:48Z (fiche), l'ancien chemin ne décide plus qui reçoit quoi.
2. Avant, quatre mécanismes décidaient chacun de leur côté : le Kompass, la bande « Josan denkt mit », « Meine Schritte » et le moteur des Abläufe.
3. Maintenant, une seule table décide : le catalogue du Regler (avec la Vertretung du jour) ; « Meine Schritte » ne montre que ce que le catalogue donne.
4. Retiré de l'écran : la carte « Verteilung übernehmen » (code supprimé) et trois cartes du Cockpit qui doublaient le catalogue (Eskalation, Profil-Verteilung, « Alles auf Stufe 3 »).
5. N'a PAS changé : la paie et les absences restent sur l'ancien chemin, comme toute règle qui n'a pas de ligne au catalogue.
6. Vérifié avant l'allumage (fiche) : 0 erreur client depuis les étapes 1 à 7 ; 15 profils sur 15 conformes, 152 étapes reçues, 0 hors catalogue ; contrôle de paie identique.
7. La semaine d'observation prévue (règle M4.8) n'a pas eu lieu : la propriétaire l'a levée ; à la place, une simulation sur les 1007 clés « an » et 16 profils, à 390 et 1440, résultat identique (fiche, § R214).
8. Pour revenir en arrière : mettre `zwilling:alt_rueckbau_1213` à autre chose que « an ». Seule la carte « Verteilung übernehmen » ne reviendrait pas (son code est retiré).
