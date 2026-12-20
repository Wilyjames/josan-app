# LOT 59 — Le pont, domaine netz (fenêtre B, 18.12.2026)

Branche `reprise/b59-pont-netz-1218`, partie de `reprise/b58-pont-plan-1218` (ef63301812).
Clé : la même, `vernetzung:pont_1218` (AUS). Aucune migration. Aucun module touché : seulement `src/lib/vernetzung/`.

## netz : les 30, chacun à une seule place

Le banc `pont-netz.test.js` ① vérifie que chaque Ablauf est à une seule place.

**6 fins faites à la main sont maintenant reconnues** par la table `src/lib/vernetzung/pontDomaenen/netz.js`. Les dépôts du Tagesbericht sont **gelés** (`Object.freeze`) et ne s'enveloppent pas ; leurs RPC passent par le client partagé, qui est enveloppé. D'où des lignes RPC, chacune avec sa condition :

| Ablauf | Porte | Condition |
|---|---|---|
| `D2.tagesbericht.dialogGF` | RPC `tagesbericht_text_schwaerzen` | la Leitung noircit le texte d'une **autre** personne (`p_profil` donné) ; la personne elle-même : rien |
| `D2.tagesbericht.netzLernen` | RPC `netz_steuerung_anwenden` | Übernehmen, après la simulation |
| `D2.tagesbericht.zielStandMelden` | RPC `tagesbericht_ziele_schreiben` | une op `stand` |
| `D2.tagesbericht.zielgespraechPerson` | RPC `tagesbericht_zielgespraech_schreiben` | op `bestaetigen` |
| `D5.ketten.aufnahme` | `kettenRepository.vorbereiten` | chaîne `aufnahme` |
| `D5.ketten.erneuerungNachweis` | `kettenRepository.vorbereiten` | chaîne `erneuerung_nachweis` |

- Un refus de Ketten (`kRefus`, `{ refus }`) compte désormais comme un échec (`gescheitert`) : rien n'est signalé.
- Les suites de ces six Abläufe sont **toutes** des Abläufe netz. Leurs gestes plafonnent à **1**, car le Netz n'exécute pas (LOT 42). Elles donnent donc un signal au journal, jamais un ordre, même réglées à 4 au pupitre. Le banc le prouve.

**24 ne sont pas suivies** (`NETZ_NICHT`, raison dite) :

- `D4.assistent.dauerauftragGeraet` : `AssistentFrage.jsx` (KV de l'appareil), fichier intouchable.
- `D2.tagesbericht.ablaufEinrichten` : la fin (`folgeSchrittAusfuehren`) est la suite automatique du démarrage.
- `D2.tagesbericht.fristenPflegen` : la fin (`fristUmziehen`) est la suite automatique d'un Stamm renommé.
- **21 Abläufe D5** (Zwilling, Autopilot, Ketten, crons) : automatiques. Exemples :
  - `zustand.*` : le Zwilling relève ;
  - `zwilling.*` : Netz-Vorschläge, serveur ;
  - `ketten.erneuerung*` : la vue de l'aperçu ;
  - `netz.motorTick` : serveur ;
  - `band.bandHandeln` : le Band agit seul.

## Preuve

- `src/__tests__/b59-pont-netz/pont-netz-pglite.test.js` (2) : monde du LOT 55/56.
  - Zielgespräch confirmé à la main (RPC) → signal au journal ; `zieleFuehren` et `zielgespraech` réglés à 4 → **aucun ordre** (plafond 1).
  - Une autre op : rien. Une erreur du serveur : rien.
  - Ketten `aufnahme` → signal ; une autre chaîne : rien.
- `src/lib/vernetzung/__tests__/pont-netz.test.js` (4) : partage des 30 ; vrais modules ; conditions des quatre RPC et erreur ; Ketten par sorte et refus.
- `pont-plan`, `pont-res`, `pont` : toujours verts (UTC et Berlin).

## Résultats

Voir `docs/plan-1217/etat/B.md`.
