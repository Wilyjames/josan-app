# Z1L202 — App.jsx, une ligne existante (13.12, Z1 ligne 202, clé `zwilling:modul_verhalten_1213`)

Fiche : docs/z1-rapports/q2-contre-audit-1213.md §7 (ligne 202). Fichier sous arbitrage : **changement minimal**, une
ligne existante modifiée, aucune ligne neuve (App.jsx garde 22520 lignes ; les numéros des autres couches ne bougent pas).
Couche posée **après F5B**, sur une ligne qu'aucune autre couche ne touche : l'écran `gfcockpit` (Zahlen-Cockpit de la
Geschäftsführung) porte la même phrase du ch. 6 que `cockpit` (« Die Kette der Stunde und ihre Ausnahmen ») ; il reçoit le
même panneau `ZwVh.CockpitKette` (relais f5bAppHosts.js, verhalten/AppZwilling.jsx), avec les mêmes props qu'à la ligne
5719 (F5B). L'« après » ne contient pas l'« avant » : l'extrait « avant » porte l'indentation de la ligne (8 espaces), que l'« après » ne
répète pas devant `{["gfcockpit"…` — le texte d'origine `includes(view)&&` reste mot pour mot (gf38-l6-menu l'épingle).

Clé AUS : `ZwVh.CockpitKette` rend `null` (aucun nœud, aucune lecture). L'écran est celui d'hier.

Deuxième ligne (13.12, reste ④ de la ligne 202) : l'écran `abwesenheiten` porte la phrase « Zu jedem Antrag: betroffene
Schichten und Stunden, Abdeckung, Optionen » — exactement le comportement `urlaub_wirkung` déjà codé pour `urlaubverw`
(verhalten/personalZwilling.js `urlaubBefund`). Il reçoit le même panneau `ZwVh.PersonalZwilling view="urlaubverw"`,
DEVANT le fragment de l'écran : AbwesenheitenView.jsx et les fichiers lohn ne sont pas touchés. `urlaubBefund` lit les
Anträge (typ, status, von, bis), les Stammdaten (id, nom, fonctions) et le plan (date, fonction, chantier, heures de
Schicht) — aucun montant, aucune donnée de paie individuelle. Lecture seule : rien ne s'exécute (la bande n'agit jamais
sur `abwesenheiten`). Même règle : l'« avant » porte l'indentation de la ligne, l'« après » ne la répète pas devant `{view==="abwesenheiten"&&<>`.

## Ligne 5839

Avant (extrait, mot pour mot) :

```js
        {view==="abwesenheiten"&&<>
```

Après :

```js
        {view==="abwesenheiten"&&<ZwVh.PersonalZwilling view="urlaubverw" vw={vwSchale} mitarbeiter={data.stammdaten?.mitarbeiter} weeks={data.weeks} antraege={props.antraege}/>}{view==="abwesenheiten"&&<>
```

## Ligne 6101

Avant (extrait, mot pour mot) :

```js
        {["gfcockpit","berichte","entscheidungen"].includes(view)&&
```

Après :

```js
        {view==="gfcockpit"&&<ZwVh.CockpitKette akteur={drole} weeks={data.weeks} lnState={props.lnState} welt={menueWelt} oeffne={go} istErreichbar={(v)=>allow.includes(v)} antraege={props.antraege}/>}{["gfcockpit","berichte","entscheidungen"].includes(view)&&
```
