# Z1R7 — App.jsx, 4 lignes (13.12, Z1 raccordement 7 « une seule voix » et étape 5, clé `zwilling:raccord_7_1213`)

Fiche : docs/schalter/zwilling-raccord-7-1213.md. Fichier sous arbitrage : **changement minimal**, quatre lignes existantes,
aucune ligne neuve (App.jsx garde 22520 lignes ; les numéros des autres couches ne bougent pas). Couche posée **après
Z1LUECKEN**, sur quatre lignes qu'aucune autre couche ne touche. Chaque extrait « après » ne contient pas l'« avant » (_patchStand.js).

Clé AUS : `ImpaktVorschau` (gestes `schicht_besetzung`, `urlaub`) et `MaZwilling` rendent `null` (aucun nœud, aucune lecture) ;
le fragment autour de « + Mitarbeiter » ne rend aucun nœud. L'écran est celui d'hier.

## Ligne 266

Les deux imports : l'aperçu d'impact de l'étape 5 (`ImpaktVorschau`, réutilisé tel quel, deux gestes de plus) et la bande du Mitarbeiter (`MaZwilling`). Imports statiques : aucun morceau neuf (MAX_ASSETS gardé). Le `;` final de l'import de `JosanTiroir` devient ` ;` suivi des imports.

Avant (extrait, mot pour mot) :

```js
JosanTiroir.jsx";
```

Après :

```js
JosanTiroir.jsx" ; import ImpaktVorschau from "../modules/zwillingRegler/etape5/ImpaktVorschau.jsx"; import MaZwilling from "../modules/zwillingRegler/raccord7/MaZwilling.jsx";   /* Z1 raccordement 7 (13.12) : aperçu d'impact (Einsatztabelle, Urlaub) et bande du MA, clé zwilling:raccord_7_1213 (AUS : rien rendu, rien lu) */
```

## Ligne 10947

Einsatztabelle (Kasten d'un jour) : sous « + Mitarbeiter », l'aperçu replié « Person einsetzen / herausnehmen » de CETTE Schicht (chantier, jour, horaire du plan, sid, nombre de personnes posées). Le bouton est entouré d'un fragment (`<>…</>`) : aucun nœud de plus clé éteinte. Rien n'est écrit ; la pose et le retrait restent ceux de la cellule (`setP`, `delP`).

Avant (extrait, mot pour mot) :

```js
{!nurLesen&&<button className="btn-addp" data-anker="kasten.mitarbeiter-plus" data-datum={isoDay(dd)} onClick={()=>addP(bi,d)}>+ {tt("Mitarbeiter")}</button>}
```

Après :

```js
{!nurLesen&&<><button className="btn-addp" data-anker="kasten.mitarbeiter-plus" data-datum={isoDay(dd)} onClick={()=>addP(bi,d)}>+ {tt("Mitarbeiter")}</button><ImpaktVorschau geste="schicht_besetzung" schicht={{baustelle:clean(b.titles&&b.titles[d])||"",datum:isoDay(dd),uhrzeit:D&&D.uhrzeit,sid:(D&&D.sid)||"",personen:(b.pers||[]).filter(p=>p&&p.perDay&&p.perDay[d]&&(clean(p.perDay[d].gemeldet)||clean(p.perDay[d].abgerechnet))).length}}/></>}{/* Z1 R7 (13.12) : « Person einsetzen / herausnehmen », zwilling:raccord_7_1213 */}
```

## Ligne 13596

Anträge (Urlaub, Verwaltung et décideurs) : sous « Genehmigen » / « Ablehnen » d'une demande d'Urlaub ouverte, l'aperçu replié (ses Schichten planifiées dans la période, heures du plan, profils touchés). Krankmeldung : jamais (santé). « Einsatz freigeben » d'AbwesenheitenView n'est pas touché (garde de paie).

Avant (extrait, mot pour mot) :

```js
{tt("Ablehnen")}</button></div>
```

Après :

```js
{tt("Ablehnen")}</button>{a.typ==="urlaub"&&<ImpaktVorschau geste="urlaub" antrag={a} weeks={data&&data.weeks}/>}{/* Z1 R7 (13.12) : zwilling:raccord_7_1213 */}</div>
```

## Ligne 19961

App Mitarbeiter, onglet Heute : la bande Zwilling du MA en tête (sa prochaine Schicht, sa seule prochaine action, son tiroir en lecture). Jamais en vue empruntée (`nurLesen`/`viewAs`).

Avant (extrait, mot pour mot) :

```js
      {tab==="heute"&&!maDokId&&<MaHeuteTor
```

Après :

```js
      {tab==="heute"&&!maDokId&&<MaZwilling daten={data} me={me} name={name} nurLesen={!!(nurLesen||viewAs)}/>}{/* Z1 R7 (13.12) : la bande et le tiroir du MA, zwilling:raccord_7_1213 */}{tab==="heute"&&!maDokId&&<MaHeuteTor
```
