# ui:ln_zentrale_premium — das Bild „Leistungsnachweise“ (LN-Zentrale) im Premium-Format (HF9, 16.11.2026)

**Clé** : `read_from["ui:ln_zentrale_premium"] = "an"` — AUS par défaut. Clé client, sans migration.
Lue par `src/modules/ln/lnZentralePremium.js` (`LN_ZENTRALE_PREMIUM`, `lnZentralePremiumAn`, `lnPremiumAttribute`) ; utilisée par `src/modules/ln/components/LnZentrale.jsx` et `src/modules/ln/components/LnSec.jsx` ; feuille `src/modules/ln/lnZentralePremium.css`.
Commit d'origine : 876b3e093d (16.11.2026) — « HF9 DIAG : ecran LN-Zentrale premium sous ui:ln_zentrale_premium (AUS = rendu du gel a l'octet) ». Demande du propriétaire, 22:24 Berlin : « rends le format plus premium ». Fiche écrite le 19.12.2026 par C2-FICHES-POSE-N (compte 2) : la clé était lue par le code sans fiche (C2-MANIFESTE-V2).

**Profil** : alle Profile, die den Bildschirm Leistungsnachweise (LN-Zentrale, LN-Management) sehen ; nur die Darstellung ändert sich, kein Text, keine Reihenfolge, keine Rechte.

## Ce que la clé ouvre
Phrases du code (`lnZentralePremium.js`, en-tête) : « AN : un attribut `data-lnp` sur la section (LnSec) et la racine de LnZentrale ; la feuille lnZentralePremium.css ne s'applique que sous lui. Le paragraphe d'aide se replie derrière « Mehr » (entier une fois ouvert) ; les emojis des menus et de la ligne deviennent les icônes de la maison (secIkone). Aucun texte ni ordre changé. »
- Banc : `src/__tests__/hf9/hf9-ln-zentrale-premium.test.jsx` (rendu du gel : `src/__tests__/hf9/gel-rendu.json`).

**Rückweg** : « INTERRUPTEUR : read_from["ui:ln_zentrale_premium"] = "an" ; absent, autre valeur ou carte illisible : AUS, l'écran du gel à l'octet » — `lnPremiumAttribute()` rend `{}`, l'écran est identique à celui d'avant. En base : rien n'est écrit (présentation seule) ; après l'arrêt, rien ne reste et rien n'est à défaire.

## Valeurs par défaut posées (sources)
- Aucune valeur à régler : la feuille `lnZentralePremium.css` et les icônes de la maison (`secIkone`, `src/modules/gemeinsam/SecIkone.jsx`) sont fixes.
- Aide repliée par défaut derrière « Mehr » (`LnSec.jsx`, état `auf` = faux).
- Aucun signal de `src/modules/signale1216/signalPlan.js` n'est créé.

**Empfehlung: an** — présentation seule, voulue par le propriétaire (« rends le format plus premium ») : aucun texte ni ordre changé, rien d'écrit, banc du rendu à l'octet sous AUS.
