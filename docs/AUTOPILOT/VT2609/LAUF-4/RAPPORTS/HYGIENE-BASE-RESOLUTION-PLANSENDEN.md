# HYGIÈNE BASE — résolution écrite du conflit planSenden.js (hygiene-base × mae-pose)

Pour le train. Têtes mesurées : coord/hygiene-base (A-a : 6242a9884 et 77fad088a) et coord/mae-pose b79dcdc80.
`git merge-tree --write-tree origin/coord/hygiene-base origin/coord/mae-pose` rend 2 conflits :
- `src/modules/einsatzsteuerung/planSenden.js` : le mien, résolu ci-dessous ;
- `src/__tests__/audit-schirm-rendu.test.js` : PAS le mien. Mes deux branches ne touchent pas ce fichier depuis 0da52d588 ; le conflit vient de la base k3/deploy-t21 face à mae-pose. Il revient à qui tient ces deux lignées.

## Règle : garder les deux
mae-pose réécrit tout le fichier (579 lignes) ; A-a n'en change que DEUX zones. On part donc du fichier de **mae-pose**, puis :

### Zone 1 — la ligne de `setMsgs` (mae-pose : ligne 503)
Remplacer, dans le fichier de mae-pose :
```js
  const r = await rueckmeldung(setMsgs((p) => [...(p || []), ...add]), "state:msgs"); if (!r.ok) return false;   // W1-f · 05-K2 : refus → le refus a dit sa phrase ; ni « gesendet », ni waState, ni cloche
```
par (texte final, à coller tel quel) :
```js
  const r = await rueckmeldung(setMsgs((p) => msgsOhneGleicheWiederholung(p, add)), "state:msgs"); if (!r.ok) return false;   // HYGIÈNE A-a (06.11) : pas deux fois de suite la même Mitteilung au même homme (fin de fichier) ;   // W1-f · 05-K2 : refus → le refus a dit sa phrase ; ni « gesendet », ni waState, ni cloche
```
Après cette ligne, `add` reste ENTIER : `UNVOLLSTAENDIG.set(sperre, add.map((a) => a.name))` (mae-pose ligne 520), le toast, waState et les cloches voient les mêmes destinataires qu'avant. Seule la copie identique n'entre pas dans state:msgs.

### Zone 2 — la fin du fichier
Garder la fin de mae-pose ENTIÈRE, puis ajouter le bloc A-a à la suite. Texte final des dernières lignes, à coller tel quel :
```js
/** Les semaines dont un envoi est en cours (garde du double clic). */
const LAUFEND = new Set();
/** LAUF 4 · D2 — semaine → noms dont la Mitteilung est partie sans heure d'envoi
 *  (state:wa refusé). Vidée par le prochain envoi réussi de la semaine. */
const UNVOLLSTAENDIG = new Map();
export const versandUnvollstaendig = (weekTag) => [...(UNVOLLSTAENDIG.get(String(weekTag || "")) || [])];

// ============================================================
//  HYGIÈNE BASE · A-a (06.11.2026, décision du coordinateur) — state:msgs ne
//  reçoit plus une Mitteilung IDENTIQUE à la DERNIÈRE que la Dispo a envoyée à ce
//  même homme. Prod du 06.11 : 229 doublons (43 groupes même maId + même texte),
//  67 Ko, recopiés par chaque « Plan senden » complet (relance).
//  Seule la DERNIÈRE Mitteilung « dispo » de l'homme compte : un plan changé
//  puis revenu repart, un message manuel entre-temps aussi. Les réponses de
//  l'homme (from ≠ dispo) ne comptent pas. La relance garde sa cloche et son
//  waState : seule la copie identique dans la liste disparaît.
//  Banc : src/__tests__/hygiene-base/a-plan-senden-keine-gleiche-mitteilung.test.js
// ============================================================
export function msgsOhneGleicheWiederholung(alt, add) {
  const liste = Array.isArray(alt) ? alt : [];
  const letzte = new Map();
  for (const m of liste) if (m && m.from === "dispo" && m.maId) letzte.set(m.maId, m.text);
  const neu = (add || []).filter((a) => !(a && a.maId && letzte.has(a.maId) && letzte.get(a.maId) === a.text));
  return neu.length ? [...liste, ...neu] : liste;
}
```

### À reprendre aussi : l'épingle lot7
`src/__tests__/bugs947/l01/lot7-apres-l-attente.test.js:39` (inchangée sur mae-pose) doit porter la version de hygiene-base :
```js
    expect(SENDEN).toContain("setMsgs((p) => msgsOhneGleicheWiederholung(p, add)), \"state:msgs\")");   // W1-f (30.10) : le verdict est attendu
```

## Vérifié
Dans une copie de travail de coord/mae-pose (b79dcdc80), avec le fichier résolu ci-dessus (599 lignes), l'épingle lot7 et le banc `src/__tests__/hygiene-base/a-plan-senden-keine-gleiche-mitteilung.test.js` :
- les 9 fichiers de bancs de mae-pose qui touchent planSenden : **103/103 verts** (102/103 sans l'épingle lot7 : le rouge attendu) ;
- ESLint de planSenden.js résolu : 0.
