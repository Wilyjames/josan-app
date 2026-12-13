# Q10A11Y — App.jsx, 8 lignes (9 boutons) (13.12, Z1 lot Q10 « mode sombre et accessibilité », sur ordre de Z1)

Fichier sous arbitrage : **changement minimal**. Huit lignes existantes, **aucune ligne ajoutée ni retirée** (App.jsx garde 22520 lignes ; les numéros des autres couches ne bougent pas). Couche posée **après Z1R7**, sur huit lignes qu'aucune autre couche ne touche. Chaque extrait « après » ne contient pas l'« avant » (_patchStand.js).

Seul un attribut ARIA (`aria-label`, et `title` pour les deux boutons d'envoi et « ↻ ») est ajouté à des boutons dont le contenu est une icône ou un glyphe seul : aucun comportement, aucune clé, aucun texte visible ne change. Mesure et banc-garde : docs/z1-rapports/q10-sombre-a11y-1213.md, src/__tests__/q10-sombre-a11y-1213.test.js (cliquet des boutons muets : App.jsx passe de 7 à 0).

## Ligne 15349

Adresse prüfen (Stammdaten / Baustellen-Adressen) : « ↻ » relance la vérification, sans nom.

Avant (extrait, mot pour mot) :

```js
style={{marginLeft:4}} onClick={pruefen}>↻</button>
```

Après :

```js
style={{marginLeft:4}} aria-label={tt("Erneut prüfen")} title={tt("Erneut prüfen")} onClick={pruefen}>↻</button>
```

## Ligne 15385

Material › message à l'équipe du jour : le bouton d'envoi (icône seule), ×12 à l'écran Material.

Avant (extrait, mot pour mot) :

```js
<button className="btn-prim sendbtn" onClick={send}>{I.send}</button>
```

Après :

```js
<button className="btn-prim sendbtn" aria-label={tt("Senden")} title={tt("Senden")} onClick={send}>{I.send}</button>
```

## Ligne 15898

Material › Inventar : « ✎ » et « 🗑 » d'un article (un seul extrait, les deux boutons se suivent).

Avant (extrait, mot pour mot) :

```js
<button className="linkbtn" onClick={()=>setInvForm({...a,bestand:a.bestand,mindest:a.mindest??"",preis:a.preis,_basis:a})}>✎</button> <button className="linkbtn" data-anker="material-artikel-supprimer"
```

Après :

```js
<button className="linkbtn" aria-label={tt("Bearbeiten")} onClick={()=>setInvForm({...a,bestand:a.bestand,mindest:a.mindest??"",preis:a.preis,_basis:a})}>✎</button> <button className="linkbtn" aria-label={tt("Löschen")} data-anker="material-artikel-supprimer"
```

## Ligne 21441

Chat Disposition : « ✕ » qui abandonne la modification d'un message.

Avant (extrait, mot pour mot) :

```js
<button className="linkbtn" onClick={()=>setEdD(null)}>✕</button>
```

Après :

```js
<button className="linkbtn" aria-label={tt("Abbrechen")} onClick={()=>setEdD(null)}>✕</button>
```

## Ligne 21444

Chat Disposition : « ✎ » d'un message récent.

Avant (extrait, mot pour mot) :

```js
<button className="linkbtn" style={{marginLeft:8,fontSize:"var(--fs-xxs)"}} onClick={()=>{setEdD(m.id);
```

Après :

```js
<button className="linkbtn" aria-label={tt("Bearbeiten")} style={{marginLeft:8,fontSize:"var(--fs-xxs)"}} onClick={()=>{setEdD(m.id);
```

## Ligne 21445

Chat Disposition : « 🗑 » d'un message récent.

Avant (extrait, mot pour mot) :

```js
<button className="linkbtn del" style={{fontSize:"var(--fs-xxs)"}}
```

Après :

```js
<button className="linkbtn del" aria-label={tt("Löschen")} style={{fontSize:"var(--fs-xxs)"}}
```

## Ligne 21459

Chat Disposition : le bouton d'envoi (icône seule). Placé AVANT {...gesperrt} : en lecture seule, le title de la garde (MA_ANSICHT_SPERRWORT) l'emporte comme avant.

Avant (extrait, mot pour mot) :

```js
<button className="btn-prim sendbtn" {...gesperrt} onClick={sendDispo}>{I.send}</button>
```

Après :

```js
<button className="btn-prim sendbtn" aria-label={tt("Senden")} title={tt("Senden")} {...gesperrt} onClick={sendDispo}>{I.send}</button>
```

## Ligne 21768

Pièce jointe choisie : « ✕ » qui la retire.

Avant (extrait, mot pour mot) :

```js
{qf&&<button type="button" className="linkbtn" style={{color:kvFarbe(C.red)}} onClick={()=>setQf(null)}>✕</button>}
```

Après :

```js
{qf&&<button type="button" className="linkbtn" aria-label={tt("Datei entfernen")} style={{color:kvFarbe(C.red)}} onClick={()=>setQf(null)}>✕</button>}
```
