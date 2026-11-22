# Mesure n°1008 (b) « d3-19 » — rejeu tardif A-B-A de `urlaubSpeichern`

Base : prod `444f0ee967` (origin/m8/pile-1900-1122). Mesure seule, aucun fichier applicatif touché. MA fictif.
Banc : `urlaub-rejeu-aba.test.js` (9 verts + 1 it.fails attendu).

## Verdict : défaut ABSENT en prod (clé `urlaub:op_id_einmal` = « an »), PRÉSENT dans le code sous AUS

- Écriture **par événement** : `urlaubSpeichern` applique la différence saisie − basis à la valeur fraîche
  (`src/modules/verwaltung/repository.js:2058-2066`). Rejouée, une différence s'ajoute de nouveau.
- Garde : `repository.js:2058` — `opId = luAn(OP_ID_EINMAL) ? urlaubOpWahl(...) : null ; if (urlaubOpSchonGetan(bisher, opId)) return { ...bisher, schonGetan: true }`,
  mémoire `urlaubOpMerken` (`urlaubOp.js`), 20 dernières opérations. L'écran (`VerwaltungBereich.jsx:1901`) et la fiche
  (`urlaubSaisieFest.js:54`) tirent un jeton par clic sous la clé ; repli par contenu sinon.

| scénario (Anspruch 24) | carte AUS | carte « an » (prod) | attendu |
|---|---|---|---|
| A genommen 0→2, B 2→3, A tardive | genommen 5, solde 19 | genommen 3, solde 21, `schonGetan` | 3 / 21 |
| forme d3-19 : anspruch 24→26→28, A tardive | 30 | 28 | 28 |
| A-B-A voulu, 3 jetons (0→2→0→2) | — | 2 | 2 |
| A rejouée après 21 opérations neuves | — | 5 (+2) | 3 |
| Antrag V,V / V,S,V / S,S | — | 2 / 2 / 0 (indexé antragId) | idem |

Limite résiduelle (sous « an ») : au-delà de 20 opérations sur le même compte entre l'envoi et le rejeu, l'identité est oubliée.
Scénario improbable (20+ corrections manuelles du même compte pendant qu'un envoi attend hors ligne) — signalée, non corrigée.
