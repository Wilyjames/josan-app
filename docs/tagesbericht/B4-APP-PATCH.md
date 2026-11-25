# Tagesbericht · B4 — Team Dispo et les cloches du dialogue (patch à poser par le porteur du jeton)

**Pourquoi un patch et pas une édition :** les fichiers touchés sont HORS du module tagesbericht (`src/modules/notifications/`, `src/modules/dispoteam/`) et se prennent par **jeton du coordinateur** (concept v7 §4 B, lot B4). Rien n'est édité sur la branche `tb2/tb-dialog`. Base lue : `34f37f969b` (patchs 1 et 2) ; patch 3 relu sur `a4b30c6b25`.

**Ce qui marche SANS ce patch** (clé `tagesbericht:dialog` = `"an"`) : les six types de cloches neufs arrivent dans la rubrique Team « Mitteilungen » (adresse personnelle `konto:<id>`, aucun code Team neuf) avec un `ziel` portant `view` ; `aktionenFuer` (`notifications/logic.js:443-446`) leur donne déjà le geste générique « Öffnen » (`kind: "nav"`, `ziel: n.ziel`). Le patch n'ajoute que des libellés précis et le filtre « Aufgaben ».

**Aucune table hors module n'est créée ni modifiée.** Les cloches s'écrivent par la RPC EXISTANTE `public.notification_upsert` (et se retirent par `zurueckgezogen_am`, comme `glocke_zurueckziehen`), dans les RPC de `20261125220000_tagesbericht_dialog.sql`. Jamais `state:dispomsgs` / `app_state`.

## Les types (posés par le serveur)

| `typ` | `quelle_id` | prio | `ziel` |
|---|---|---|---|
| `tagesbericht_rueckmeldung` | `tb:rm:<profil>:<jour>:konto:<profil>` | wichtig | `{ view: "tagesbericht", datum, thema }` |
| `tagesbericht_antwort` | `tb:aw:<profil>:<jour>:konto:<gf>` | info | `{ view: "tagesberichte_team", profil, datum }` |
| `tagesbericht_braucht_gf` | `tb:gf:<aujourd'hui>:konto:<gf>` / `tb:gfd:<punkt>:konto:<gf>` | wichtig / kritisch | `{ view: "tagesberichte_team", offen: true }` / `{ view: "tagesberichte_team", profil, datum }` |
| `tagesbericht_weitergabe` | `tb:wg:<id>:konto:<an>` | wichtig | `{ view: "tagesbericht", datum, weitergabe }` |
| `tagesbericht_weitergabe_entschieden` | `tb:wgd:<id>:konto:<von>` | info | `{ view: "tagesbericht", datum }` |

## Patch 1 — `src/modules/notifications/logic.js` : `AKTIONEN_REGISTRY` (remplacement d'UNE ligne, sans insertion de ligne)

Ligne 314 (base `34f37f969b`) — la fermeture de l'entrée `assistent_relais` :

avant :
```js
  ],
```
(la ligne 314, juste avant `};` de la ligne 315)

après (une seule ligne physique) :
```js
  ], tagesbericht_rueckmeldung: [{ key: "open", label: "Im Tagesbericht lesen", kind: "nav", prim: true }], tagesbericht_antwort: [{ key: "open", label: "Antwort lesen", kind: "nav", prim: true }], tagesbericht_braucht_gf: [{ key: "open", label: "Offene Punkte", kind: "nav", prim: true }], tagesbericht_weitergabe: [{ key: "open", label: "Annehmen oder ablehnen", kind: "nav", prim: true }], tagesbericht_weitergabe_entschieden: [{ key: "open", label: "Öffnen", kind: "nav", prim: true }],
```
Les entrées n'ont PAS de `ziel` propre : le geste `nav` doit reprendre `n.ziel` (la cloche porte la date et la personne). **À vérifier par le porteur du jeton** : si le geste `nav` du registre n'hérite pas de `n.ziel` quand `ziel` manque (`aktionenFuer`, ~l. 440), ne pas poser ce patch — le repli « Öffnen » d'aujourd'hui fait déjà le travail, avec le bon `ziel`.

## Patch 2 — `src/modules/dispoteam/komm/kommRubriken.js` : filtre « Aufgaben »

Ligne 43 :

avant :
```js
  return zeilen.filter((z) => f === "alle" || (f === "ungelesen" && z.ungelesen) || (f === "erwaehnt" && z.erwaehnt) || (f === "aufgaben" && z.aufgabe));
```
après :
```js
  return zeilen.filter((z) => f === "alle" || (f === "ungelesen" && z.ungelesen) || (f === "erwaehnt" && z.erwaehnt) || (f === "aufgaben" && (z.aufgabe || /^tagesbericht_(braucht_gf|weitergabe)$/.test(String(z.typ || "")))));
```
(À vérifier : que la ligne de mitteilung porte `typ` ; sinon lire le type là où `z.aufgabe` est calculé.)

## Patch 3 — Zielgespräch : le Termin du fil à deux (aucune table neuve)

Le Zielgespräch n'est PAS dans B1 : il réutilise le Termin EXISTANT du fil direct Dispo, `public.dispo_chat_termin_anlegen(p_faden, p_id, p_titel ≤ 80, p_beginn, p_ort ≤ 60)` (`20261108240400_team_dispo_umfragen_termine.sql`), fil `dispo:dm:<a>:<b>` (ids triés), titre **neutre et fixe** « Zielgespräch », porte = les deux participants (déjà au serveur), quota 20 / 24 h (54000). Pas de cloche, pas de déclencheur (comme aujourd'hui).

`src/modules/dispoteam/komm/KommTeam.jsx` ligne 585 (base `a4b30c6b25` ; `wc -l` inchangé) — lire aussi les Termine du fil direct ouvert (aujourd'hui seulement le groupe). **Remplacement d'UNE ligne, au même endroit, sans déplacement ni insertion** (réécrit à la demande de M8.ctrl, remarque k97p n° 15, relu par M3-3) : la ligne ne cite que ce qui est DÉCLARÉ AVANT elle — `cur` (l. 450), `personen` (l. 561), `ich` (prop) — et jamais `kf` (l. 658), d'où plus aucune zone morte (TDZ).

avant :
```js
  const termLaden = useCallback(() => kommServer.termineLesen(FADEN_GRUPPE).then((r) => setTermine(Array.isArray(r) ? r : []), () => setTermine([])), []);
```
après (une seule ligne physique) :
```js
  const termLaden = useCallback(() => { const p = String(cur || "").startsWith("dm:") ? personen.find((k) => k && k.email === String(cur).slice(3)) || null : null; const a = ich && ich.kontoId, b = p && (p.kontoId || p.id); return Promise.all([kommServer.termineLesen(FADEN_GRUPPE), a && b ? kommServer.termineLesen("dispo:dm:" + [a, b].sort().join(":")) : []]).then(([g, d]) => setTermine([...(Array.isArray(g) ? g : []), ...(Array.isArray(d) ? d : [])]), () => setTermine([])); }, [cur, personen, ich && ich.kontoId]);
```
Le `useEffect(() => { termLaden(); }, [termLaden])` de la ligne 586 relit donc les Termine quand le fil direct ouvert change. Fil `dispo:dm:<a>:<b>` = les deux ids de compte triés, comme `dispo_chat_termin_anlegen` les vérifie au serveur. **À vérifier par le porteur du jeton** (sans changer la règle « remplacement seul ») : que `kommServer.termineLesen` accepte un fil `dispo:dm:*` (sinon : ne pas poser ce patch 3 ; les patchs 1 et 2 restent posables seuls).

Le bouton « Zielgespräch planen » (lecteur GF) sera un lot E (`tagesbericht:zielgespraech`, §94 BetrVG) : il appellera `kommServer`/`dispo_chat_termin_anlegen` avec le titre fixe, sans table neuve.

## Contrôle après pose
- Clé `tagesbericht:dialog` absente : aucune cloche `tb:*` ne naît (les RPC refusent), rubrique Team identique.
- Clé `"an"` : une Rückmeldung → une ligne « Rückmeldung der Geschäftsführung · JJ.MM. » chez la personne, geste « Im Tagesbericht lesen » ; « Braucht GF » → la GF seule (jamais l'Admin, jamais le Teamleiter) ; « Aufgaben » montre Braucht GF et Weitergabe.
- Banc serveur : `src/modules/tagesbericht/__tests__/dialog-pglite.test.js` (⑥ ⑦ ⑧).
