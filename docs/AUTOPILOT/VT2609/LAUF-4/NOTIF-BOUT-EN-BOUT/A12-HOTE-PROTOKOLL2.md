# A12 · mineurs m1/m2 : la part de l'hôte (App.jsx) — POSÉE (jeton A 20261107T012958Z-A-B_notif-36wy)

07.11 : les 3 remplacements ci-dessous sont faits sur coord/notif-a12-mineurs-f05, base prod f05ae3cac. App.jsx reste à 22520 lignes.

(Texte d'origine de la demande :)

La cloche (schichtGruppe.js, branche coord/notif-a12-mineurs) parle déjà le protocole 2. Elle reste compatible avec l'hôte d'aujourd'hui : sans `opt.protokoll`, la règle d'avant reste.
m1 et m2 ne sont donc réglés dans l'app que le jour où l'hôte ci-dessous est posé. Il faut un jeton App.jsx (invariants 22520 / 1901 / 21440 : 4 lignes changées, 0 ajoutée).

Fichier : src/legacy/App.jsx (tête 41ac12d55 = prod 230b15964 + lot).

## Ligne 19838, texte exact actuel
```
          onEntscheidung={async(n,kind)=>{
```
## devient
```
          onEntscheidung={async(n,kind,opt={})=>{opt.protokoll=2;   /* A12 m1/m2 : protocole 2 (schichtGruppe.js) */
```

## Lignes 19869-19880, texte exact actuel
```
              if(kind==="ablehnen"){
                // La boîte de la maison, pas la fenêtre du navigateur : sur un
                // téléphone de chantier, le prompt système est illisible et se
                // referme d'un geste. Ici le bouton reste FERMÉ tant que le
                // motif manque — le refus ne peut plus se perdre en route.
                const a=await frage({titel:tt("Schicht ablehnen?"),
                  text:`${e.baustelle||"—"}${e.uhrzeit?" · "+e.uhrzeit:""}`,
                  details:tt("Ohne Grund kann die Einsatzleitung keinen passenden Ersatz suchen."),
                  eingabe:{label:"Grund der Ablehnung (Pflicht) — die Einsatzleitung muss Ersatz finden",pflicht:true,mehrzeilig:true},
                  okLabel:tt("Ablehnen")});
                if(!a.ok)return false;
                grund=a.text.trim();
```
## seules deux lignes changent
- l.19874 `                const a=await frage({titel:tt("Schicht ablehnen?"),` devient
  `                const a=opt.grund?{ok:true,text:opt.grund}:await frage({titel:tt("Schicht ablehnen?"),`   (m2 : le motif saisi à la 1re Schicht sert aux suivantes)
- l.19879 `                if(!a.ok)return false;` devient
  `                if(!a.ok)return "abgebrochen";opt.grund=a.text.trim();`   (m1 : l'abandon se dit, un refus de l'hôte reste false)

Les autres `return false` (nurLesen, Schicht plus au plan, Schicht passée, exception) ne changent pas : ce sont des refus de l'hôte. Avec le protocole 2, ils n'arrêtent plus les autres Schichten d'un « Ablehnen ».
Banc : src/__tests__/notif-bout-en-bout/a12-mineurs-protokoll.test.js (hôte simulé de cette forme exacte).
