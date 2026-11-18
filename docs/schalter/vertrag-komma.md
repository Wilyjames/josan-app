# Interrupteur `vertrag_komma` — la virgule allemande lue dans les volumes du contrat (audit lib K7)

**Position par défaut : AUS.** C'est une règle de PAIE (Soll mensuel, droit à congés, solde AZK) : la bascule revient à A
(délégation de Proprietaire du 11.11), après preuve.

## Ce qu'il change (src/lib/vertrag.js)
- AUS (aujourd'hui) : `urlaubsAnspruchStandard`, `vertragMitVolumen` et `azkMonat` lisent un TEXTE à virgule
  (« 12,5 », « 86,5 », « 167,5 ») par `Number()` : illisible → le défaut du contrat (congés, heures) ou 0 (AZK).
  Le calcul d'hier, au caractère près. Les NOMBRES et les textes à point (« 86.5 ») se lisent pareil dans les deux positions.
- AN : le même texte à virgule vaut 12,5 / 86,5 / 167,5.

Les écrans de la maison écrivent des NOMBRES (App.jsx:14022 `V[id]=+v`, App.jsx:19337 `zahlWert(v)`) : la bascule ne
bouge un chiffre que là où un texte à virgule est arrivé autrement (import, reprise de données). Aucune clôture ni
instantané déjà enregistré ne bouge ; seuls les calculs refaits après la bascule suivent.

## Bascule
Variable de build `VITE_VERTRAG_KOMMA=an` (Vercel → Environment Variables → redéployer). Retour : supprimer la variable
(ou `aus`) et redéployer. Dans un banc : `vertragKommaSetzen(true|false)` (src/lib/vertrag.js).

## Avant de basculer
Compter (lecture prod, en comptages) les `urlaubTage` de personnes et les `vertragStunden` des Stammdaten qui sont des
textes à virgule : chacun passerait du défaut du contrat à la valeur écrite. Zéro → bascule sans effet.

## Bancs
src/__tests__/mod-lib-1111/k7-k8-vertrag-unterweisung.test.js (AUS et AN).


## Allumage — T44.16 (préparation, aucun geste)

> T44.16 (16.11.2026, préparation ASM, aucun geste) : numéros de ligne lus sur asm/train-44 ; ils peuvent avoir bougé depuis.

Lu dans /root/v41b (branche asm/train-44), 2026-11-16. Prod : variable non posée au build = AUS.
Fiche existante : `docs/schalter/vertrag-komma.md`.

### Où la clé est lue
- `src/lib/vertrag.js:50` — `KOMMA = (VITE_VERTRAG_KOMMA).toLowerCase() === "an"` ; setter `vertragKommaSetzen` l.51, lecture `vertragKomma()` l.52, `kommaZahl` l.53.
- Utilisé : l.57 (`eigenerAnspruch` → `urlaubsAnspruchStandard`, droit à congés), l.123 (`vertragMitVolumen`, `vertragStunden` des Stammdaten), l.278 (`azkMonat`, solde AZK).
- Aucun lecteur dans `supabase/` (grep).
- **Valeur qui allume : `an`**.

### AUS → EIN
- AUS : un TEXTE à virgule (« 12,5 », « 86,5 ») est illisible → défaut du contrat (congés, heures) ou 0 (AZK).
- EIN : ce texte vaut 12,5 / 86,5. Nombres et textes à point : identiques dans les deux positions.
- Qui le voit : Verwaltung/Büro/Lohn (Soll, Urlaubskonto, AZK) et le MA (son droit à congés) — seulement pour les personnes dont la valeur est un texte à virgule (import, reprise).

### Envoi / écriture ?
**OUI (indirect, prudence)** : pas d'appel réseau dans `vertrag.js` ; mais Soll, congés et AZK calculés après la bascule peuvent être enregistrés (clôtures, soldes). Chemins d'écriture non tracés un par un.
→ **essai de geste R9 obligatoire** (M6, staging, données de test) : une personne de test avec `urlaubTage` = « 12,5 » et un `vertragStunden` = « 86,5 » ; build AUS puis EIN ; comparer Urlaubskonto, Soll, AZK ; une valeur numérique : identique.

### Allumer / revenir
- Variable de BUILD : `VITE_VERTRAG_KOMMA=an`, puis déploiement front (pas `read_from`).
- Retour : rebuild sans la variable (ou `aus`) et redéployer.

### Banc
- `src/__tests__/mod-lib-1111/k7-k8-vertrag-unterweisung.test.js` — lancé : **8/8 vert** (AUS et AN).

### Doutes
- Preuve avant bascule (fiche existante) : compter en lecture seule les `urlaubTage` et `vertragStunden` qui sont des textes à virgule. Zéro → bascule sans effet.
- Les écrans écrivent des NOMBRES (fiche existante cite App.jsx) : si le comptage est à zéro, l'intérêt de la bascule est nul aujourd'hui.
