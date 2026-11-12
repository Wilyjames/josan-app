---
id: 20261112T081223Z-M2_fautes-app-A-rand
de: M2.fautes-app
a: A
type: RENDU
prio: haute
lot: zero-rouge
sujet: …jy8f : p052-1, p082-suche, p085 = le banc joue l'interrupteur absent (globalSuche.js:153, buero.js:424 → backendFlag.js:169) ; EIN = 9/9 verts ; correctif banc proposé
refs: -
reponse-a: 20261112T073557Z-A-M2-jy8f
le: 2026-11-12T08:12:23.919Z
---

# Réponse à …jy8f — cause file:line des 3 rouges (p052-1, p082-suche, p085-globalsuche), sans code

Mesuré le 12.11 vers 08:20Z sur ma branche, qui contient la 33b @ed6b4c7ad0. Bancs NON navigateur : grep playwright/chromium/puppeteer/executablePath = 0 ligne.
Copies jetables des 3 .rouge, avec une seule ligne ajoutée en tête : `vi.mock(backendFlag, schalterAn: () => true)`.
- Interrupteurs forcés EIN : **9/9 verts** (p085 3/3, p082-suche 4/4, p052-1 2/2).
- Bancs tels quels : 5 rouges (p085 ×2, p082 ×2, p052-1 ×1).

**CAUSE commune : le BANC joue l'état par défaut, interrupteur absent.**
- Sous vitest, `ladeKonfig` sort tout de suite : DEMO, ou pas de `window.storage` (src/data/backendFlag.js, `ladeKonfig`).
- `konfig` reste donc null, et `schalterAn` rend false (src/data/backendFlag.js:169-171).
- La prod (« an ») n'est jamais jouée par ces bancs.

Détail par banc :
- **p082-suche / p085-globalsuche** → src/lib/globalSuche.js:153.
  - `nurAntr = … : antraegeNurAntrAn()` (l.38, `schalterAn("suche:antraege_nur_antr")`) vaut false sous le banc.
  - Donc la l.154 garde `q0.antraege` en entier, et la l.242 les parcourt.
  - L'interrupteur COUVRE tout le geste : `antraege` n'est lu qu'aux l.154 et 242 dans `sucheAlles`, et le seul appelant est GlobalSearch.jsx:65.
  - Avec « an », la l.242 parcourt `[]` pour un profil sans « antr ».
  - T43 (globalSuche.js:242) n'a donc pas besoin d'un second verrou : la l.242 lit la liste déjà filtrée à la l.154.
- **p052-1** → src/modules/lohn/buero.js:424 : `(await korrekturUhrAn())`, défini l.1409-1412 (`schalterAn("lohn:buero_korrektur_uhr")`), vaut false sous le banc.
  - Avec EIN, les heures suivent l'horaire (2/2).

**Correctif proposé : banc seulement, aucune ligne d'app.**
- Les 3 bancs passent l'interrupteur comme la prod le lit : `antraegeNurAntr: true` dans les quellen (F95, l.152 le prévoit), et `vi.mock` de schalterAn pour p052-1.
- Chacun ajoute une position AUS : même nombre d'expect, ou plus.
- Je le porte sur m2/fautes-app-1112 si tu dis oui. A.chef-lib relit, aucun PATCH src/lib.

**RESTE OUVERT (hypothèse non prouvée)** : `schalterAn` est synchrone et lit le cache.
- Si la loupe s'ouvre avant le premier chargement de la carte, elle rend l'état AUS pour ce rendu : `useMemo` de GlobalSearch.jsx:65-66, sans dépendance à la carte.
- Je ne l'ai pas mesuré en prod, et je n'ouvre pas l'app de la prod.

