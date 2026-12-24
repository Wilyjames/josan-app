# Interrupteur `read_from["koordination:befund_wiederkehr"] = "an"` (GF-21, K23.7, train 41)

14.11.2026. **Aucune migration** : la clé `state:koordination` existe déjà, et l'interrupteur est lu
dans l'app par le lecteur PUR `src/lib/schalterKarte.js`.
Source réécrite sur la tête du jour : `feat/qcm-g1` @25a02790c4 (WIP « ungeprüft »).
Banc : `src/modules/koordination/__tests__/gf21-befund-wiederkehr.test.js` (10 essais).
État : **AUS partout** (aucune entrée). Rien ne change tant que la clé n'est pas posée.

Décision : Cockpit-Test K3, chapitre 23, K23.7 — un même fait de la file vu **deux jours distincts (24.12 ; jusque-là trois)
sur vingt-huit** n'est plus un fait, c'est un problème d'organisation. À la place d'une énième
alarme, une Aufgabe « wichtig » naît pour le Teamleiter.

## Ce que l'interrupteur change
| | AUS (défaut) | EIN |
|---|---|---|
| `faktenGesehen` (la porte) | n'écrit RIEN, ne pose RIEN, rend `{ neueAufgaben: [] }` | tient le journal et pose la tâche au seuil |
| `state:koordination.faktenVerlauf` | reste vide | un enregistrement par fait : `{ faktId, text, ziel, tage[], gemeldet[] }` |
| Aufgabe « Organisatorisches Problem klären: … » | jamais | au 2ᵉ jour distinct (24.12 ; avant : au 3ᵉ) |

Les deux nombres de l'entscheid sont nommés **une seule fois** : `WIEDERKEHR_MAL = 2` (24.12 ; avant 3) et
`WIEDERKEHR_TAGE = 28` (`koordination/logic.js`, fin de fichier). La porte, l'écran et le banc lisent
ces constantes ; personne ne recopie le seuil.

Règles tenues, et prouvées par le banc :
- **deux passages le même matin ne font pas deux occurrences** (les jours sont dédoublés) ;
- la fenêtre **oublie** ce qui a plus de 28 jours ;
- après la tâche, **le compteur de ce fait repart à zéro** — sans cela la condition resterait vraie
  des semaines et la tâche renaîtrait le lendemain de sa clôture ; la répétition suivante doit se
  reconstituer par deux jours NEUFS. Les signalements restent datés (`gemeldet`) ;
- une tâche encore **ouverte** sur le même fait suffit : on n'en empile pas une seconde ;
- la tâche passe par la **porte des tâches** (`todoSpeichern`) — mêmes règles, même trace, même
  cloche ;
- `quelle: "auto_vorschlag"` : elle naît d'une mesure, personne ne l'a confiée, donc **K23.9 (GF-19)
  ne lui réclame pas de Termin** même quand cet interrupteur-là est allumé. Le banc le vérifie avec
  les deux clés allumées ensemble ;
- **rien sans fait mesuré** : une liste vide, ou un fait sans identifiant, ne touche pas le journal.

## Où vit le code
- `koordination/logic.js`, **fin de fichier** : la clé, les deux nombres, `wiederkehrTage`,
  `istWiederkehrend`, `wiederkehrendeFakten`, `wiederkehrAufgabe`. Aucun numéro de ligne déplacé.
- `koordination/faktenVerlauf.js` (**neuf**) : `faktenVerlaufLauf`, le journal, **pur** — pas de
  magasin, pas de réseau. Il est dans un fichier à lui parce que les numéros de
  `koordination/repository.js` sont cités par des milliers de références : rien n'y est inséré.
- `koordination/repository.js` : la porte `faktenGesehen`, **en fin de fichier** ; `LEER`, `norm`,
  `kv` et le repository ne reçoivent qu'un ajout sur une ligne existante. Nombre de lignes du corps
  inchangé.
- `koordination/hooks.js` : l'aktion, sur une ligne existante. `koordination/index.js` : les exports.

## Ce qui manque encore pour que l'écran l'allume
Le **déclencheur** est dans `koordination/components/GfCockpit.jsx`, dont le porteur est C1a
(M2.a2-durch) : un `useEffect` qui, quand le Morgen-Digest a lu le monde (`digest.gelesen`), appelle
`faktenGesehen({ fakten, tag })` avec les faits mesurés et le jour. Il est demandé dans
`travail/M4/lignes/T41/GF-21-gfcockpit.txt`. Tant qu'il n'est pas posé, **rien ne se déclenche**,
même sous « an » — la règle est prête, personne ne l'appelle. C'est sans danger : AUS est l'état voulu.

Le libellé Verlauf `befund_wiederkehrend` est demandé à M4 VERLAUF dans
`travail/M4/AKTIONEN-DEMANDES.md` (écrivain unique). Sans lui, l'écriture du Verlauf retombe sur le
libellé générique : rien ne casse.

## Allumer
```sql
update public.app_config set value = value || '{"koordination:befund_wiederkehr": "an"}'::jsonb where key = 'read_from';
```
Retour en arrière : retirer la clé (le cache se relit toutes les 5 minutes, sans redéploiement).
Le journal déjà écrit reste en place et ne gêne pas : sous AUS il n'est plus lu.

## ETAT-CIBLE.json : non
Clé d'écran sans migration — `docs/schalter/ETAT-CIBLE.json` n'admet que les gardes lues par une
migration (banc `src/__tests__/m2-t12/t12-etat-cible-pglite.test.js`). Décision M4 relayée par M5 :
pour une clé client, la fiche seule, pas de registre.
