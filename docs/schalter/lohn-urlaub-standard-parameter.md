# Interrupteur `read_from["lohn:urlaub_standard_parameter"]` — le droit à congés par défaut devient un réglage

T44 · P1 P54 (c), M3.ma-b, 17.11.2026. Client seul. Aucune migration, aucune
écriture neuve, aucun réseau, **aucun droit neuf**.

## La décision

Le **propriétaire**, 16.11.2026 23:20Z : *« je pense 12 jours, mais ça doit être
réglable dans les paramètres »*. M6 (VERDICT `20261116T231511Z-M6-M3-kpoy`) :
**P54(b), le plancher à 20 jours, est ABANDONNÉ** — sa clé
`lohn:urlaub_mindest_teilzeit` ne s'allume jamais. Les deux défauts deviennent
des **réglages**, là où sont déjà les réglages Lohn (Verwaltung).

## Ce qui est réglable

Deux lignes de plus au catalogue `src/modules/lohn/einstellungen/katalog.js` :

| réglage | clé de version | défaut |
|---|---|---|
| **Urlaubstage Vollzeit (je Jahr)** | `urlaub.tageVollzeit` | **24** |
| **Urlaubstage Teilzeit (je Jahr)** | `urlaub.tageTeilzeit` | **12** |

Les deux sont `art: "einstellung"`, **`angebunden: true`** (un enregistrement
agit vraiment — jamais un écran qui fait semblant), `bestaetigen: true` (ça
touche à de l'argent), bornés 0–365, et chacun porte son `erklaerung`
(obligation 3.7 du propriétaire) et sa garde légale citée
(BUrlG §3 : quatre semaines ; §4 TzBfG : égalité de traitement du Teilzeit).
**Les deux défauts sont LUS du code** (`URLAUB_VOLLZEIT_STANDARD`,
`URLAUB_TEILZEIT_STANDARD` de `src/lib/vertrag.js`), jamais recopiés dans le
catalogue : sans version enregistrée, l'écran montre ce que le calcul fait.

## Les DEUX interrupteurs, et c'est voulu

La valeur n'est servie que si **les deux** sont allumés :

| clé | ce qu'elle gouverne |
|---|---|
| `lohn:einstellungen` = `"ein"` | tout le magasin des réglages Lohn (existant) |
| `lohn:urlaub_standard_parameter` = `"an"` | **ce** réglage-ci (neuve, **AUS**) |

**L'un ou l'autre éteint, ou aucune version enregistrée : 24 et 12, à l'octet.**
Carte illisible ou absente : AUS.

## La règle

- **AUS** → `urlaubsAnspruchStandard` d'aujourd'hui, au caractère près.
- **AN** → le défaut du contrat vient du réglage ; **la saisie de la personne
  (`ma.urlaubTage`) passe TOUJOURS avant**, c'est la décision humaine ; un
  contrat sans Urlaub (Minijob…) rend `null`, et **`null` reste `null`** : un
  paramètre ne crée pas un droit qui n'existe pas. Une valeur illisible ou
  négative retombe sur le défaut du code.
- **La date — au 1er janvier de l'année du compte Urlaub** (règle M5 a, VERDICT
  `20261116T231846Z-M5-M3-mswk`). `lohnEinstellungWert` sert la version dont le
  mois « gültig ab » est ≤ au mois demandé, et `urlaubJahresAnfang` ramène
  toute date au **1er janvier de son année** avant de demander. Conséquence
  voulue : **un paramètre changé en cours d'année ne réécrit pas le droit de
  l'année en cours**, et une version « gültig ab 2027-01 » ne touche pas 2026.
  `urlaubsAnspruchStandard` accepte une date **facultative** ; sans elle, c'est
  le 1er janvier de l'année courante. Aucun des douze lecteurs n'en passe.

## Sous `verwaltung:urlaub_saisie_fest` EIN (la PROD) : un VORSCHLAG, rien de plus

C'est la règle M5 (c), et elle prime : **sous l'interrupteur de la prod, le
paramètre ne s'applique PAS en silence.** Depuis le 12.11, « le contrat ne
devine pas » : une personne sans saisie reste **« nicht erfasst »**, et
`urlaubAnspruchStandardFest` ne passe pas le contrat — elle rend `null`. **Ce
lot n'y change rien** : aucune personne ne gagne un droit parce qu'un paramètre
a été posé.

Le paramètre sert à **PROPOSER**, par `urlaubAnspruchVorschlag(ma)`
(`modules/verwaltung/urlaubSaisieFest.js`) :

- le **gris** du champ « Urlaub/J. » de la fiche (`StammdatenSchirm.jsx`) ;
- et la valeur offerte quand on saisit quelqu'un.

Le gris dit **les deux choses à la fois** — « nicht erfasst · Vorschlag 14 » —
pour qu'une case vide ne puisse jamais se lire comme « cette personne a 14 ».
Le survol le répète en toutes lettres.

`urlaubAnspruchVorschlag` rend `null` quand la clé est **AUS** : l'écran est
alors celui d'aujourd'hui, au caractère près. Elle **n'entre dans aucun
calcul** — `anspruchQuelle` reste `{ wert: null, quelle: null }` sous EIN, et
`urlaubAnspruch.js` n'est pas touché.

## Droits : AUCUN de neuf

Le champ suit **`lohn.einstellungen_pflegen`**, le droit d'écriture des réglages
Lohn qui existe déjà (`darfLohnEinstellungen`, défaut du code :
Administrateur + Lohnbuchhaltung). **`src/lib/roles.js` n'est pas touché** et le
catalogue des droits n'est pas modifié.

## Les LECTEURS du droit, qui suivent tous d'un coup

C'est la raison du choix de `vertrag.js` : une seule ligne change (la l.61), et
les douze suivent.

`modules/verwaltung/urlaubSaisieFest.js` · `modules/verwaltung/urlaubAnspruch.js` ·
`modules/verwaltung/components/VerwaltungBereich.jsx` (5 appels) ·
`modules/verwaltung/logic.js` · **`modules/abwesenheit/resturlaub.js`** ·
`modules/abwesenheit/urlaubGenehmigung.js` ·
`modules/abwesenheit/useUrlaubVorschau.js` ·
`modules/lohn/components/AbwesenheitHinweise.jsx` ·
`modules/lohn/components/BueroPersonal.jsx` ·
`modules/maDesign2/stunden/Stunden.jsx` ·
`modules/stammdaten/StammdatenSchirm.jsx` · `legacy/App.jsx:21329`.

## ⚠ L'écart, nommé pour ECARTS-44

**Sous les défauts : AUCUN.** Mais changer un paramètre change le droit à
congés, et avec lui le **Resturlaub**, l'**Urlaubsabgeltung** à la sortie et
l'**Urlaubsentgelt** des jours pris. C'est de l'argent.

**Capture de l'écran de réglages au propriétaire avant la prod.**

## Banc

`src/lib/__tests__/p1-p54c-urlaub-standard-parameter.test.js`, **24 cas** :

- **① l'ÉTEINT d'abord**, y compris chacun des deux interrupteurs seul : 24 / 12 ;
- **②–⑦ l'ALLUMÉ** : 24/12 sans version, 26/15 avec, la saisie qui passe avant,
  `null` qui reste `null`, l'illisible, le gris du champ ;
- **⑧ et ⑧bis la DATE** : une version « gültig ab 2027-01 » ne change pas 2026 ;
  un paramètre posé en juin 2026 ne réécrit pas 2026 ;
- **⑨⑩⑪ l'écran** : les deux lignes branchées, expliquées, à confirmer ; le droit
  existant ; aucun droit neuf dans `roles.js` ;
- **Ⓚ–Ⓡ la PROD** (saisie_fest EIN) : AUS + 14 → Teilzeit 14 ; **EIN + 14 →
  toujours `null` sans saisie**, et le gris propose 14 ; la saisie reste
  au-dessus de tout ; clé éteinte → aucun Vorschlag ; Minijob → rien à
  proposer ; `anspruchQuelle` reste vide.

**Rouge d'abord, prouvé** sur `8b2c35a640` avec le seul neuf greffé et la
l.60-61 NON posée : **4 rouges**, tous pour la bonne raison — « expected 24 to
be 26 », « expected 12 to be 15 », « expected 12 to be 14 » ×2 (③, ⑦, Ⓜ, Ⓞ).

## Allumage (staging d'abord, prod ensuite — décision du propriétaire)
```sql
update public.app_config set value = value || '{"lohn:einstellungen":"ein","lohn:urlaub_standard_parameter":"an"}'::jsonb where key = 'read_from';
```
## Retour arrière
```sql
update public.app_config set value = value - 'lohn:urlaub_standard_parameter' where key = 'read_from';
```
