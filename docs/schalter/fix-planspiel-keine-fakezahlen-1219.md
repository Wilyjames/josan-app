# fix:planspiel_keine_fakezahlen_1219 — Planspiel : kein « n offen » aus der Übungswelt

**Clé** : `read_from["fix:planspiel_keine_fakezahlen_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (règle
« NE RIEN INVENTER » : chaque chiffre vient d'une donnée lue de l'app, sinon « nicht gemessen »).
Lue par `src/modules/planspiel1215/host/leser.js` (`alleLesen`, dans la carte déjà lue par le Planspiel, `q.karte`) : AN, l'hôte
pose `PL_APP.lesen.ohneFakezahlen = true` ; la ville le lit par `PL.ohneFakezahlen()` / `PL.bedOffen(b)`
(`docs/planspiel-1215/plan/p1b-app.js`, `host/planspiel.gen.js` régénéré par `scripts/planspiel-1215/app-bauen.mjs`).
Clé client seulement : aucune migration, aucune écriture, aucun réseau, aucune paie. Ne dépend d'aucune autre clé
(ni planspiel:spiegel_1217, ni planspiel:ohne_maquette_1218). Hotfix sur la prod 0cfa530676.

**Relevé** (PLANSPIEL 19.12. 05:42Z, app réelle sur la boot-bank R33, carte prod 00:50Z, chefin à 360/1280) : un clic sur le pont
« Die nächsten Tage » (bed.gleis) trace des liens de chaque Bedingung vers « org.voraus », étiquetés « 2 offen · 1 offen ·
1 offen · 3 offen · 2 offen · 7 offen » — les nombres du monde factice (`docs/planspiel-1215/daten.json`, `bedingungen[].offen`,
lus par `PlanspielAdapter.bedingungen()`), pas ceux de l'app. Les ponts eux-mêmes étaient déjà gris « nicht gemessen »
(HOTFIX 16.12, `p3-karte.js` appBed) ; ces autres lectures ne l'étaient pas.

**AN** — le nombre « offen » d'une Bedingung est celui LU par le miroir A5 (`PL.appBruecke`, s'il existe), sinon aucun :
- `p6-seite.js` bezuegeVon : profil (« liefert · n offen » → « liefert »), Mitarbeiter (liens des Bedingungen offen),
  bed.gleis (« misst · n offen » → « misst »), org.voraus, une Bedingung (→ Mitarbeiter : « liefert »), « Heute offen »
  (→ « nicht gemessen ») ;
- `p4-blatt.js` : fiche Mitarbeiter « Die 8 Bedingungen betreffen ihn » (→ « nicht gemessen »), fiche d'une Bedingung
  (« Heute » → « nicht gemessen »), « Was zuerst » d'un profil (sans Bedingung inventée) ;
- `p5-spiel.js` : histoires « Der Weg der Stunde » et « Der Mitarbeiter » (« Heute offen: … (n) » → « Was heute offen ist:
  nicht gemessen. », aucune pastille « n offen »), « zuerst » d'un profil.
« Die 8 Bedingungen » reste : c'est le nombre de Bedingungen du concept, pas une mesure.

**Rückweg** : clé absente ou ≠ "an" → `PL.bedOffen(b)` rend `b.offen` (toujours un nombre dans daten.json) : le texte d'avant,
à l'octet (les branches « nicht gemessen » ne sont atteintes que clé AN).

**Banc** : `src/modules/planspiel1215/host/__tests__/fakezahlen-1219-browser.test.js` (scène de l'hôte, Chromium).
