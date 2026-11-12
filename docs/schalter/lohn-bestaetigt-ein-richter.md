# Interrupteur · Un seul juge de « bestätigt » (planning et paie) · `read_from["lohn:bestaetigt_ein_richter"]`

> M1.ba-01, 12.11.2026, d'après la branche `a/ba11-e1-1111` @f64f2b9738 (M1.ba-11, DÉFAUT 1 · É1, train 34).
> Code : `src/lib/woche.js` (2 lignes remplacées sur place) ; `src/lib/echtzeitKarte.js` (+1 ligne).

> ⚠️ **Interrupteur posé, source à brancher par M1.**
> `woche.js` n'importe pas `backendFlag` : la valeur est lue par une **source injectée** (`bestaetigtEinRichterQuelleSetzen`), et aucun appelant ne l'injecte encore.
> **Allumer sans la source n'a aucun effet. NE PAS ALLUMER avant le branchement.**

> **Qui allume** : le coordinateur (M2), sur preuve, **staging d'abord, puis prod**, et seulement **après** le branchement de la source. Le montage est fait par le train (M2.chef-train-a). **Ce document ne bascule rien.**

## 1. La faute
Deux juges de « bestätigt » ne disaient pas la même chose pour une entrée bestätigt dont `aktuelleVersion` ≠ `v` :
- la porte du planning (`woche.js`, `torBestaetigt` / `istBestandGeschuetzt`) la **comptait** ;
- la paie (`bestaetigung/logic.js#statusFuer`, l.214) la voyait « geaendert ».

## 2. Valeur
| la source injectée, appelée avec `"lohn:bestaetigt_ein_richter"` | Effet |
|---|---|
| pas de source, source qui lève, ou réponse ≠ `true` | **AUS** : l'entrée est comptée, comme aujourd'hui (banc ①, ⑤). |
| `true`, c'est-à-dire `read_from["lohn:bestaetigt_ein_richter"] = "an"` lu par la source | **AN** : une entrée dont `aktuelleVersion` ≠ `v` n'est **plus** comptée, la même règle que `statusFuer` (banc ②). Une entrée dont `aktuelleVersion` = `v`, ou absente, est comptée dans les deux positions (banc ③). |

L'interrupteur est lu dans la carte `read_from`, jamais dans une variable de build (banc ④).
**Aucun producteur d'`aktuelleVersion` aujourd'hui** : en AUS comme en AN, la prod ne bouge pas tant qu'aucun module ne l'écrit.

## 3. Où
- `woche.js` : `BESTAETIGT_EIN_RICHTER_SCHALTER`, `bestaetigtEinRichter()`, `bestaetigtEinRichterQuelleSetzen(f)` et `bestaetigtEinRichterSetzen(an)`, ce dernier pour les bancs.
- La condition s'ajoute **sur la même ligne** que le contrôle de l'empreinte (`gleicherFingerprint`).
- `echtzeitKarte.js` : la ligne de la clé (régénérée par `node scripts/echtzeit-karte.mjs`).
- Pas de migration, aucun droit retiré.

## 4. Allumer et revenir
1. **M1 branche la source**, par exemple : `bestaetigtEinRichterQuelleSetzen((k) => schalterAn(k))`, là où l'app charge la carte. Ce branchement est un geste à part, avec son banc.
2. Ensuite seulement, allumer :
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"lohn:bestaetigt_ein_richter":"an"}' where key = 'read_from';   -- AN
update public.app_config set value = value - 'lohn:bestaetigt_ein_richter' where key = 'read_from';                                -- retour AUS
```

**Retour AUS** : immédiat, rien n'est écrit par cet interrupteur.

## 5. Bancs
- `npx vitest run src/lib/__tests__/ba11-e1-aktuelle-version-ein-richter.test.js` : **6/6** (rejoué le 12.11 sous le piège, N=0). Il couvre :
  - ① AUS : comptée ;
  - ② AN : pas comptée ;
  - ③ version égale ou absente : comptée ;
  - ④ la carte, pas le build ;
  - ⑤ sans source ou carte illisible : AUS.
- Preuve par profil : non (règle de calcul, pas de droit).
