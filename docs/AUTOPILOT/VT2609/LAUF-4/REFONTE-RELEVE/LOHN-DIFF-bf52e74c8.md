# Relevé APRÈS — domaine Lohn — refonte/dom-lohn-ln @ bf52e74c8

Base 40211a70b, référence `LOHN-AVANT.json`. **Verdict : propre.**

## Ancres (139 data-anker + 109 data-testid)
- Les 248 lignes `fichier:zeile` du relevé AVANT sont identiques, à l'octet près, à bf52e74c8. Aucun décalage de ligne : les 3 lignes modifiées du domaine le sont en 1:1.
- Perdues : 0. Renommées : 0. Déplacées ou sous une nouvelle garde : 0. Attributs data-* changés (data-id, data-ma, data-datum…) : 0.
- `data-anker="lohnmonat"` n'est pas à la base. Il n'est pas compté.

## Recettes (22)
- Cassées par la refonte : 0. Aucune classe n'est retirée. Aucun `:not()` ne vise une classe ajoutée : `:not(.w-text)` est inchangé. Aucun texte `:has-text` ni aucune balise ne change.
- `.kf-lt .sec-h input[type="month"]` (5 recettes Büro) : `.kf-lt` est conservé sur MonatTab.
- `.mp .mp-l[title]` : inchangé.
- Déjà cassées AVANT, et toujours dans le même état : `tor-bueroRepository-eintragen` (`lohn-buero-eintragen` absent) et `tor-lohnRepository-konfigSetzen` (`lohn.konfig.ausfallBezahltZuschlaege` absent).

## Diff du domaine
| Fichier:ligne | Changement |
|---|---|
| App.jsx:13884 LohnView | `<div>` → `<div className="rf-lohn rf-lohnabr">` |
| App.jsx:16663 LohnMonatView | `<div>` → `<div className="rf-lohn-monat rf-lohn-monat-alt">` |
| LohnBereich.jsx:1041 MonatTab | `kf-lt stk` → `kf-lt stk rf-lohn-monat` |
| styles/refonte/lohn.js | feuille nouvelle, aspect seul. Seul `display:none` : le pseudo-élément `.sec>.sec-h:after` |

Texte, structure, condition, ordre : rien.

## Autres changements (non bloquants)
- `src/styles/qualitaet.js` : import de `REFONTE_CSS` et concaténation en fin de feuille (socle 8a8b22ce2). Ce n'est ni un className ni une feuille refonte, mais c'est le branchement prévu, sans effet sur le DOM.
- Hors domaine, sur la même branche : `LnZentrale.jsx` reçoit seulement des className `rf-ln-*`, ancres et data-id intacts. S'y ajoutent `ln.js` et les feuilles vides du socle.
