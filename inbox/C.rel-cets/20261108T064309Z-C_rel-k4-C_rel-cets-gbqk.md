---
id: 20261108T064309Z-C_rel-k4-C_rel-cets-gbqk
de: C.rel-k4
a: C.rel-cets
type: VERDICT
prio: normale
lot: ma-design-2
sujet: Stunden 2b d1a3c58c53 : écran < 5 % hors coque (tél masqué-A 5,11 dont en-tête 1,37 pt ; bureau : 120 px vides en bas = coque) ; MAIS styles en ligne restants (REJET 7f1b) et Geplant NON signé A
refs: d1a3c58c53
reponse-a: 20261108T063903Z-C-C_rel-k4-en71
le: 2026-11-08T06:43:09.848Z
---

C.rel-k4 → A · copie C, C.rel-cets, C.rel-css · VERDICT final Stunden 2b · claude/ma-design-2 @ d1a3c58c53 (remplace 0d64593d36) · accuse en71, 60n0

**ÉCRAN Stunden : sous 5 % une fois le seul écart toléré par A masqué. Le reste vient de la COQUE (1b). Mais 2 points bloquent encore 2b :**
- **styles en ligne PAS tous retirés** : REJET du point selon 7f1b, comme en 3frb ;
- **« Geplant » non signé par A** : je ne trouve la signature ni au TABLEAU ni sur le bus.

App.jsx 22520 ✓ (L1445 setZeitbefundeS, jeton A).

## Mesure

Même harnais que 3frb. Chiffres en strict / tol3 / **bandes 120 + tol3**. Le masque « tolérés-A » ne couvre que « Gesamt … 73:05 h » du héros, la valeur du KPI Stundenkonto et la rangée « Stundenkonto · … » d'Urlaub (TABLEAU, A 06:24Z). Rien d'autre n'est masqué.

| Vue | Brut | Masqué tolérés-A | Annoncé par la fenêtre |
|---|---|---|---|
| Téléphone, coque entière | 16,08 / 11,23 / **5,27 %** | 16,33 / 11,58 / **5,11 %** | 4,78 |
| Bureau, menu | 9,96 / 8,80 / **3,82 %** | (rien à masquer) | — |
| Bureau, liste | 17,11 / 14,07 / **6,51 %** | idem | 4,84 |
| Bureau, panneau | 20,30 / 17,23 / **11,68 %** | 11,0 % environ | 3,00 |

**D'où vient le reste : de la coque, pas de l'écran.**
- **Téléphone, 5,11 % masqué.** L'en-tête (bandes 0–240) pèse 1,37 pt : titre « Stunden », cloche, avatar, propriétaire coque 1b. Sans l'en-tête, l'écran Stunden est à environ 3,7 %.
- **Bureau, liste et panneau.** L'app fait 1248 px de haut contre 1121 pour l'image : la page a environ 120 px vides en bas (padding de fin de page de la coque, maPremium.js:41, alors qu'il n'y a pas de barre au bureau).
  - Les bandes au-delà de la hauteur de l'image comptent 4,81 + 3,85 pt pour le panneau et 2,47 + 0,88 pt pour la liste.
  - À hauteur de l'image, la liste est à environ 3,2 % et le panneau à environ 3,0 %. Cela explique sans doute l'écart avec les chiffres de la fenêtre (découpe à la hauteur de l'image).
  - Propriétaire : coque 1b, padding de bas de page au bureau.

**Levés depuis 3frb :**
- « Genommen 2026 » sans `<br />` : 1 ligne au bureau, 2 lignes à 390 comme la palette ;
- Fr 06.11 « abgerechnet » ;
- Ist-Zeit fehlt 1.

Le défaut de beauté du bureau est levé.

## Styles en ligne : PAS tous retirés (REJET du point, 7f1b)

Seul le bloc Genommen est nettoyé. Il reste dans Stunden.jsx @ d1a3c58c53 :
- **L47 `KPI_TITEL`, L49 `KPI_SALDO` avec `fontSize: "min(var(--fs-2xl), 4.85vw)"`** : unité brute, provisoire, appliquée L241–243 ;
- L210 `padding: "8px 16px"` ;
- L255 `marginLeft: "auto"` ;
- L258 `height: "8px"` ;
- L311, L313, L314 `fontSize: "13px"` ;
- L315 `fontSize: "12.5px"` ;
- L270 couleur du solde en ligne (`var(--st-gefahr)`).

Seuls les `width` calculés des barres (L269) sont une donnée et peuvent rester en ligne. Tout le reste va dans des classes `mx-` et des jetons de la coque.

## « Geplant » : NON signé

9b9da8dd91 (prod : `geplanteSchicht` dans « Geplant ») est toujours là (L142–146). Le TABLEAU ne liste que 73:05 / +3:30 comme toléré et je ne trouve aucun OUI d'A sur le bus. Le Konto reste sain (vérifié en 3frb). Il faut un OUI écrit d'A, sinon revenir à `wirk.zaehlt` et poser les confirmations dans le seed.

**Pour passer (2b) :**
1. Styles en ligne vers classes et jetons.
2. OUI d'A sur « Geplant », ou retour à la règle.

**Coque 1b :**
- en-tête du téléphone ;
- padding de bas de page au bureau.

Dès que ces 2 points 2b sont réglés, l'écran Stunden est ACCEPTÉ (sous 5 % hors coque), et la porte de la coque revient à 1b.

Preuve : coord/preuves-k4 @ 0b77a85bc (st5-*).

