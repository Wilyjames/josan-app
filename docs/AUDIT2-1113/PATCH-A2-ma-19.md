# PATCH-A2-ma-19 — App.jsx : `saveIst` dit quand il refuse (rend `false`)

Contexte : le geste « speichern » du Plan (Plan.jsx l.709, derrière l'interrupteur `zeiten:ist_offen_bis_antwort`,
STANDARD AUS) ne ferme la saisie, sous EIN, que si `saveIst` ne rend pas `false`. Aujourd'hui `saveIst` rend
`undefined` partout, refus compris. Ce patch le fait rendre `false` sur ses refus, et rien d'autre.
Sous AUS, le Plan n'en tient pas compte (même conduite qu'aujourd'hui). L'autre appelant (App.jsx l.21109) ignore
la valeur. REMPLACEMENTS, aucune insertion : App.jsx reste à 22520 lignes. La l.20582 (épinglée par
mq2-nurlesen-schreiben, APP[20581]) ne change pas.

## Lignes (dans la ligne, le seul changement est `return;` → `return false;`)
- l.20583 : `return toast(tt("Zeiten im Format HH:MM"),"warn");` → `return toast(tt("Zeiten im Format HH:MM"),"warn"),false;`
  et `…gefahr:false}))return;` → `…gefahr:false}))return false;`
- l.20598 : `      if(!a||!a.ok)return;` → `      if(!a||!a.ok)return false;`
- l.20607 : `}catch(err){toast(schreibFehlerText(err),"err");}` → `}catch(err){toast(schreibFehlerText(err),"err");return false;}`
- l.20612 : `if(r&&!r.ok)return;` → `if(r&&!r.ok)return false;`

## Banc
mq2-nurlesen-schreiben ① (réponse `false` → la saisie reste ouverte sous EIN) ; lecteurs d'App.jsx (lecteurs-complets).
