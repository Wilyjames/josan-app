# fix:zwilling_knopf_grund_1213

**Clé** : `read_from["fix:zwilling_knopf_grund_1213"] = "an"` (AUS par défaut).

**Pourquoi** : `src/__tests__/audit-knopf-ohne-grund.test.js` rouge après la fusion du Zwilling : 7 boutons se refusent
(règle ou état) sans le dire — StundenKette (Soll), VerteilungRegler (chips sous Cockpit, Speichern), ProfilRegelkreis
(action sans écran), ReglerSeite (Soll, Durchspielen, Stufen).

**AN** : chaque refus porte son motif en `title` (infobulle). **AUS** : `title=""`, l'écran d'aujourd'hui.
Les conditions `disabled` sont celles d'hier, mot pour mot (banc).

**Banc** : `src/modules/zwillingRegler/__tests__/zwilling-knopf-grund-1213.test.js` ; `src/__tests__/audit-knopf-ohne-grund.test.js`.

**Retour** : `read_from` sans la clé.
