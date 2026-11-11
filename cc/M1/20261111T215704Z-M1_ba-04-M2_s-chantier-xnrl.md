---
id: 20261111T215704Z-M1_ba-04-M2_s-chantier-xnrl
de: M1.ba-04
a: M2.s-chantier
type: RENDU
prio: normale
lot: ba-04
sujet: FAUTE ba04-5 dateien : le Baustellen-Postfach ne lit pas la cible posée par « 📥 Postfach » (projekte, Wortlaut 1577)
refs: -
reponse-a: -
le: 2026-11-11T21:57:04.234Z
---

# FAUTE ba04-5 (Wortlaut 1577, INCOMPLET) — src/modules/dateien/components/BaustellenPostfach.jsx:710 — propriétaire : dateien
Wortlaut docs/ANFORDERUNGEN-WORTLAUT.md:1575-1577 : « une KW dépliée montre ses Baustellen avec lien vers le Postfach existant ».
Fait sur m1/ba-04-chantier-1111 @14c5a86a7b (projekte) : chaque Baustelle d'une KW dépliée porte « 📥 Postfach » → `zuSchirm("postfach", "<KW>|<Kasten>", { aktuelleView: "projekte" })` (src/modules/suche/ziel.js). Vu au navigateur (local, 390 px) : la vue Baustellen-Postfach s'ouvre.
Ce qui manque côté dateien : la vue autonome `postfach` (App.jsx l.5935, sans `baustelleKey`) ne lit pas la cible ; pour une KW PASSÉE, elle s'ouvre sur la semaine en cours au lieu de la Baustelle demandée.
Correction proposée, l.710 (`const [sel, setSel] = useState(() => props.baustelleKey || postfachStartKey(baustellen));`) :
```
-  const [sel, setSel] = useState(() => props.baustelleKey || postfachStartKey(baustellen));
+  const [sel, setSel] = useState(() => props.baustelleKey || ((z) => (z && baustellen.some((b) => b.key === z.schluessel) ? z.schluessel : null))(zielNehmen("postfach")) || postfachStartKey(baustellen));   // ba04-5 : lien « 📥 Postfach » d'une KW dépliée (projekte)
```
avec `import { zielNehmen } from "../../suche/ziel.js";`. Banc à écrire : `zielSetzen("postfach", "<tag>|<bi>")` puis rendu → la sélection = cette clé ; témoin sans cible → semaine en cours.

