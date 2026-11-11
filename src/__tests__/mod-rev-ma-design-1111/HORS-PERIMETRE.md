# Revue ma-design 11.11 — fautes HORS périmètre (à corriger par la fenêtre propriétaire, lot C / App.jsx)

Remplacements une ligne pour une ligne ; le côté ma-design est déjà prêt sur `a/rev-ma-design-1111`.

| id | fichier:ligne | obtenu → attendu | correction exacte |
|---|---|---|---|
| P008-1 (part App) | src/legacy/App.jsx:20765 (`const total=eins.filter(`) | l'en-tête du Plan compte les heures d'une Schicht passée jamais confirmée (15:30 h contre 8:00 h dans Stunden) → les mêmes heures que Stunden | filtrer `total` par la règle de `zaehltImKopf` (src/modules/maDesign2/plan/vorbei.js) : `e.wirk.zaehlt \|\| !istGeleistet({...e,date:dayDate(week.monday,e.tag)},new Date())` en plus de `geplanteSchicht(e)` ; banc : src/__tests__/parcours-008-1111/p008-plan-zaehlt-vergangene-unbestaetigte.rouge.test.js |
| P002-9 (part App) | src/legacy/App.jsx:19609 (`zuSchichtImPlan`) | `setSchichtZiel({block:z.block,tag:z.tag,t:Date.now()})` jette `abschnitt` → « Zeiten erfassen » (Stunden) arrive en haut de la feuille, saisie fermée | `setSchichtZiel({block:z.block,tag:z.tag,abschnitt:z.abschnitt\|\|null,t:Date.now()})` — le Plan ouvre et montre la saisie d'Ist quand `abschnitt === "ist"` |
| P002-8 (part App) | src/legacy/App.jsx:20583 (`saveIst`) | les refus rendent `toast(...)` (undefined) : le Plan ne peut pas savoir qu'une écriture a été refusée hors heure illisible (mois clos refusé, frage annulée) | rendre `false` sur chaque refus (`return toast(...),false` / `return false`) — le Plan rouvre alors la saisie (`.then((ok) => { if (ok === false) setIstAuf(true); })`, déjà en place) |
