# concept:band_premium_reste_1214

**Clé** : `read_from["concept:band_premium_reste_1214"] = "an"` (AUS par défaut). Z1 AUTO-1214, mission DOK 14.12 — groupe 1
de l'audit AUTO-LN (bus e211de9f42, `travail/AUTO-LN/ETAT-1214.md`) : ce que la bande premium (`zwilling:premium_ueberall_1213`,
`etape5/ZwillingModulBand.jsx:140` → `premium/BandPremium.jsx`) cachait. Lue avec `schalterAn` de `src/data/backendFlag.js`
(`premium/bandPremiumReste.jsx`). Clé client seule : aucune migration ne la lit (hors couverture T12 / ETAT-CIBLE).
Nom d'abord prévu : `concept:geplant_im_band_1214` (marque seule), élargi et renommé à la demande de DOK.

**AN**, dans BandPremium et dans le kit premium :
- **#174 / #178 « geplant »** : après la phrase (`p.zp-satz`), la puce `zp-chip` « geplant » (titre de la bande d'hier), seulement
  quand `bandStand` (`etape5/gesten.js`) dit `geplant`.
- **#7 / #201 agir depuis la bande** : `useBandHandeln` n'est plus coupé sous la bande premium (`bandAn`) ; ce que le Zwilling a
  fait seul s'affiche « Vom Zwilling erledigt: … » avec « Rückgängig » (puce du kit, `ZpGehandelt`), même logique que la bande
  d'hier (BandGehandelt). Les limites d'hier tiennent (clé `zwilling:band_handeln_1213`, jamais la paie : `verhalten/bandHandeln.js`).
- **#18 « Störung melden »** et **#339 trace du Verlauf dans le fil Schicht** : sous chaque fait de la liste, `BandReste`
  (« Warum? » vivant, Faden Schicht/Person/Projekt ; dans le fil Schicht : la trace du Verlauf `useObjektVerlaufSpur` et
  « Störung melden » Sperrpause/Panne), à la place du « Warum? » premium — comme la bande d'hier, seulement quand
  `zwilling:concept_reste_1213` est allumée (sinon le « Warum? » premium d'aujourd'hui).

**AUS** (absente, toute autre valeur, carte illisible) : la bande premium d'aujourd'hui, à l'octet (md5 de la scène relevé sur
46145857ee, banc ①), et rien ne part de la bande premium.

**Code** : `premium/bandPremiumReste.jsx` (nouveau) ; lignes COMPLÉTÉES, aucune ajoutée : `BandPremium.jsx` (5 : import, signature,
phrase, « Zuerst », « mehr ») et `ZwillingModulBand.jsx` (3 : import l.22, `bandAn` l.135, props de BandPremium l.140).

**Bancs** : `premium/__tests__/band-premium-reste-1214.test.jsx` (rouge sur 46145857ee : ② ③ ; vert après) ;
`premium/__tests__/browser/band-premium-reste-1214-browser.test.js` (Chromium, 390/1440, clair/sombre, contraste ≥ 4.5, clic
« Faden: Schicht » → « Störung melden » ouverte jamais envoyée, « Rückgängig » → « Zurückgenommen »).
**Relevés** : `docs/releves/band-premium-reste-1214/`.
