# `fix:planspiel_belege_heute_1222` — Planspiel · Belege, Fotos und Dokumente in jedem Gebäude

**Clé** : `read_from["fix:planspiel_belege_heute_1222"] = "an"` — AUS par défaut (absente). Clé client seulement.
**Empfehlung: an** — règle du Chef du 22.12.2026, 09:25Z : les uploads, documents, Belege et Fotos sont ceux d'aujourd'hui.

**Profil** : Alle Profile, die das Planspiel öffnen und das Gebäude sehen dürfen. Kein Recht wird erweitert, nichts wird geschrieben, keine neue Lesung, keine Datei wird geöffnet.

**AN** (`src/modules/planspiel1215/host/plan1222/belege/`) : sous le dessin d'un bâtiment, « Belege, Fotos und Dokumente » (replié) :
- les chemins de dépôt de l'app du jour (53) : nom, qui dépose, téléphone ou bureau, qui prüft, ou « Niemand prüft diese Datei in der App » ;
- le compte par état, quand l'intérieur vient de lire de quoi compter (Tankbelege, Fahrzeuge, Material, Leistungsnachweise d'une Baustelle) ;
  ailleurs « nicht gezählt », source pas lue « nicht gelesen » : jamais un faux 0.
- Les états sont ceux de la donnée : un Leistungsnachweis « geprueft » est accepté ; un Tankbeleg « geprueft » n'est que contrôlé.

**La source** : `belege/wege.js`. Aucune autre fenêtre ne recopie cette liste. La paie n'y est pas.

**Contrôle** : `node scripts/c2-plan-heute/stand.mjs --pruefen` rougit si l'app a un champ de fichier que la table ne connaît pas, ou l'inverse.

**Standardwerte** : clé absente = AUS = les bâtiments d'hier, mêmes objets.

**Rückweg** : clé absente ou ≠ "an", puis rouvrir le lieu. Rien ne reste.

**À allumer avec** : `fix:planspiel_innen_grund_1222` (les Belege des domaines dans le bâtiment d’un profil).
