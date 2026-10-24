# RENDU — LOT T10 · DIVERGENZ-FOND + ORPHELINES (campagne SIM5, coordination d2)

Branche `t10-divergenz-orphelines`, depuis `origin/v2-socle` (71d168f3).
**Visé : train 10** (précision de cadence de d2, ordre de Wilfrid verbatim : « dans
le 11 ou le 10 si c'est encore possible »). Le lot portait d'abord l'étiquette T11,
du nom de sa première branche ; tout est renommé T10 — fichiers, bancs, migration,
page de tableau — pour qu'aucune relecture n'ait à faire la correspondance. La
branche `t11-divergenz-orphelines` poussée à 13 h 42 est **PÉRIMÉE** : même travail,
étiquette T11, et elle n'a pas la suite. Voir § ⚠ point 9.
**Aucun SQL posé depuis cette fenêtre.** La migration est un FICHIER, jouée
uniquement en mémoire par son banc (PGlite). La pose passe par la fenêtre POSE.

---

## CE QUI EST LIVRÉ

### VOLET A — DIVERGENZ

**(a) Une levée CIBLÉE, bornée** — `supabase/migrations/20261024120000_t10_divergenz_gezielt_aufheben.sql`
- `divergenz_marken.quelle` (colonne neuve, nulle par défaut) : d'où vient la
  marque. Pour une cascade, son identifiant DÉTERMINISTE de journal
  (`baustelle_geloescht:<nom>`) — le même à l'échec et à la reprise, donc le
  lien tient quand la reprise a lieu des jours plus tard, depuis un autre poste.
  Index partiel sur les marques ouvertes.
- `divergenz_marke_aufheben(p_id uuid, p_wer, p_grund)` → UNE marque, par son
  id. Motif obligatoire. Rend 0 si déjà levée (geste idempotent, et le chiffre
  le dit).
- `divergenz_quelle_aufheben(p_quelle, p_wer, p_grund)` → les marques OUVERTES
  d'UNE source. **Une source vide est refusée** (`Quelle ist Pflicht`) : c'est le
  coeur de la borne — sans cette garde, un appelant dont la source tombe à null
  lèverait tout, en silence.
- `divergenz_setzen` gagne un 6ᵉ argument `p_quelle` (défaut null). Les appels à
  cinq arguments nommés qui existent (`backup.js:1991` et `:2008`,
  `demo/global.js:901`) passent au mot près — clause ⑩ du banc.

**(b) La cascade l'appelle quand la branche finit** — `src/lib/baustelleCascade.js`
- La pose (dans le `catch` de la branche « tabellen ») nomme désormais sa source :
  `p_quelle: kaskade`.
- Le succès de la même branche, juste avant `zweigFertig("tabellen", …)`, appelle
  `divergenz_quelle_aufheben` bornée à CETTE source, avec le compte des lignes
  et des caisses pour motif. Best-effort et jamais muette, comme la pose qui lui
  répond : `await` sur un constructeur Supabase ne jette pas pour un refus
  serveur (leçon S043-6, vingt lignes plus haut), donc les deux chemins sont lus.
- Ça vaut aussi pour la reprise après coupure (`kaskadenWiederaufnahme`) : elle
  passe par le même code.

**(c) Le « lever tout » reste à l'humain, borné et documenté**
- `divergenz_aufheben(p_wer, p_grund, p_erwartet integer default null)`.
  La borne n'est pas un plafond arbitraire : c'est le **nombre attendu**. L'humain
  lit la liste, compte, signe pour ce compte-là. Si le compte réel diffère, RIEN
  n'est levé et le motif nomme les deux chiffres — exactement la précaution que
  la mesure demande (« vérifier qu'aucune des 16 n'est un `wiederherstellung`
  dont le défaut reste non résolu »), rendue impossible à oublier.
- L'ancienne forme à deux arguments ne lève plus rien : elle répond en nommant
  ce qu'elle veut ET les deux portes plus étroites, avec la requête à lire.
  (`drop function` nécessaire : garder les deux formes rendrait l'appel ambigu.)

### VOLET B — ORPHELINES

**(a) La 9ᵉ branche de l'Austritt**
- `src/modules/notifications/repository.js` : porte neuve
  `notificationsRepository.mitarbeiterEntfernt(maId)` — lecture de l'ÉMETTEUR
  (`meldungenVomTyp`, pas `list(who)` qui filtre par destinataire), **égalité
  exacte** sur `an === "ma:" + id` et jamais un préfixe : `ma:*` est l'adresse de
  TOUT LE MONDE, un `startsWith` emporterait toutes les cloches de la maison
  pour le départ d'un seul.
- `src/modules/verwaltung/repository.js` : 9ᵉ branche après Material,
  best-effort et tracée comme ses huit voisines ; `glocken` entre au compte rendu
  et à la ligne de Verlauf de tête.

**(b) Les deux familles entrent dans `PRUEFBARE`** — `src/modules/notifications/aufraeumen.js`
- `schicht-zuweisung` et `funktionen-bestaetigt`. Leur condition de clôture est
  LISIBLE, et c'est ce qui autorise leur entrée : les deux ids portent le `maId`
  en PREMIER morceau, et la fiche de la maison (`app:stammdaten.mitarbeiter`)
  dit qui est encore là. Un homme présent garde ses cloches.
- **Garde du magasin vide** : une fiche vide ne se distingue pas d'une fiche NON
  LUE. Zéro homme lu ⇒ la famille n'est pas déclarée lue, donc rien n'est jugé, et
  `uebersprungen` le dit. Sans ce `if`, un store neuf aurait emporté toutes les
  cloches personnelles de la maison.

**(c) `dispo:ln` — la validation, et l'existant** — `src/modules/todo/aufgabe.js`
- `erinnerungsAdresse(t)` (neuve, exportée) : le rôle stocké est validé contre
  la matrice réelle (`istProfil`, `src/lib/roles.js`) ; invalide ⇒ repli sur
  `konto:<besitzerId>` — ce n'est pas deviner un destinataire, le porteur est
  écrit à côté. Ni l'un ni l'autre adressable ⇒ **la tâche ne sonne plus du
  tout**, et le silence se nomme (`console.warn`).
- **L'existant, deux chemins.** ① Celles qui peuvent guérir le font seules : l'id
  du rappel est déterministe, `an` change, donc `meldungUnveraendert` est faux et
  la prochaine émission réécrit la cloche avec l'adresse corrigée. ② Celles qui ne
  guériront jamais (tâche fermée, porteur absent) partent au balayage :
  `unerreichbareIds()` + une seconde passe dans `aufraeumenAusfuehren`, qui lit
  l'ÉMETTEUR — une cloche à adresse morte n'est dans la liste d'AUCUN écran, c'est
  la définition du défaut, donc un balayage qui ne jugerait que la liste reçue ne
  pourrait par construction jamais la voir. Elle ne devine aucune adresse : elle
  CONSTATE contre la matrice qu'aucun profil n'est désigné. Le rapport porte
  `unerreichbar: n` et les ids rejoignent `entfernt` (le toast existant les compte
  donc déjà, sans toucher au JSX).

---

## LES BANCS — FICHIERS NEUFS, ROUGE D'ABORD, COMPOSITION NOMMÉE

| banc | clauses | rouge avant | vert après |
|---|---|---|---|
| `src/__tests__/t10-divergenz-gezielt-aufheben-pglite.test.js` | 16 | 14 rouges / 1 vert¹ | **16** |
| `src/modules/notifications/__tests__/t10-glocken-ohne-mann-und-ohne-adresse.test.js` | 13 | 11 rouges / 2 verts² | **13** |

¹ la clause ① (« la cause est encore lisible dans k4b ») est verte avant comme
après : c'est son métier, elle tombera le jour où la cause disparaît.
² ⑨ (fiche vide ⇒ rien jugé) et ⑪ (un profil réel reste adressé) sont des gardes
de non-régression, vertes d'emblée par construction.

Code nu des bancs du lot : `EXIT=0`, **29 verts, 0 rouge**.

### Non-régression jouée (mes surfaces seulement, pas la suite entière)
| périmètre | résultat |
|---|---|
| `src/modules/verwaltung/__tests__` | 1081 verts |
| `src/lib/__tests__` | 4000 verts |
| `src/modules/notifications/__tests__` + `todo/__tests__` + `lauf500.familie12` | 650 verts |
| tout banc citant `baustelleCascade` / `divergenz` / `aufgabenErinnerungen` (40 fichiers) | 731 verts |
| tout banc citant `PRUEFBARE` / `mitarbeiterEntfernt` / `meldungenVomTyp` (50 fichiers) | 1002 verts |

`eslint` zéro sur tous mes fichiers.

---

## ⚠ CE QUE LA COORDINATRICE DOIT SAVOIR AVANT LE TRAIN

**1. La mesure citait une définition PÉRIMÉE de `divergenz_aufheben`.** Elle lisait
la k2 (`20260912280000`) : « `grant execute … to service_role` SEUL, jamais
exposée au client ». **FAUX en vigueur** : la k4b (`20260912320000`) la redéfinit,
l'ouvre à `authenticated` et met la garde DANS la fonction
(`authorize('config.write')`). Conséquences : la levée est atteignable depuis le
navigateur pour un rôle `administrator` ou `geschaeftsfuehrung`, et c'est sur la
k4b que ce lot est bâti. La clause ① du banc épingle la cause telle qu'elle est
réellement écrite, pour qu'une relecture ne reparte pas de la k2.

**2. Limite nommée de la levée automatique (volet A b).** La garde est
`config.write`, que tout profil capable d'ouvrir cette cascade ne porte pas. Pour
un tel profil, la levée au succès sera REFUSÉE (42501), la marque restera ouverte
exactement comme avant ce lot, et le refus sera écrit en console. C'est la
symétrie exacte de la pose, qui a déjà ce défaut : je ne l'ai pas élargie
(discipline 1:1). Voir QUESTIONS ①.

**3. Les seize marques de production restent OUVERTES.** La migration n'en lève
aucune — clause ① bis du banc le prouve en lisant le script hors corps de
fonction : aucun `update`/`insert`/`delete`/`truncate` au niveau du script, et
exactement deux `drop function` (les deux signatures qui changent). Les refermer
est un geste humain, désormais par la porte qui convient à chacune.

**4. `verwaltung/repository.js` passe de 3901 à 3928 lignes** (+26, toutes au
même endroit : la 9ᵉ branche et son pourquoi, après Material). Cinq bancs d'autres
lots l'épinglaient ; ils sont remis, chacun avec sa note :
- `sim5-schulung-avis-ort-und-datum.test.js:198`, `sim5-schulung-trois-portes-lieu-et-date.test.js:171`,
  `t5-schulung-sprache-und-konflikt.test.js:170`, `sim5-t6u-cascade-16-le-refus-se-propage.test.js:235` → `3928`
- `sim5-t6u-cascade-16…` épingle aussi deux ANCRES DE LIGNE : celle de l.1098 est
  au-dessus de l'insertion et n'a pas bougé d'un caractère ; celle de la façade
  glisse de 26 lignes exactement (3442 → 3469) et de rien d'autre.

**5. Quatre bancs d'autres lots épinglaient le compte rendu de l'Austritt** ; la
9ᵉ branche y entre (`glocken`). Deux d'entre eux rendent `glocken: 1` et non 0 :
`agenten-axe-r07-a10-waisen-und-kaskaden` et
`agenten-axe-r07-t-quer-nebenlauf-integritaet-grenzen`. **La branche a trouvé une
vraie cloche orpheline dans un décor qui existait déjà** — le défaut mesuré,
pincé par des bancs écrits avant lui.

**6. `PRUEFBARE` n'est plus close à trois** : `src/__tests__/lauf500.familie12.test.js:104`
l'épinglait par `toEqual`. Remis à cinq, avec la raison. Le banc garde son métier :
la liste ne grandit que par décision.

**7. Rouge d'eslint PRÉEXISTANT, pas de moi** :
`src/modules/verwaltung/__tests__/n217-ein-tag-zaehlt-einmal.test.js:24` —
`'koerperAb' is defined but never used`. Vérifié sur le socle nu : il y est déjà.
Fichier d'un autre lot, je n'y touche pas.

**9. UNE BRANCHE PÉRIMÉE À IGNORER (ou à supprimer).**
`origin/t11-divergenz-orphelines` (c79042f3) a été poussée avant que la précision
de cadence n'arrive. Son contenu est le même travail sous l'étiquette T11, et elle
ne portera aucune suite. Le train doit composer **`t10-divergenz-orphelines`**, et
elle seule. Je ne l'ai pas supprimée : effacer une branche distante n'est pas un
geste que je prends sur la foi d'un courrier entre fenêtres. Dis-le et je la retire.

**8. Rien de touché à** `torwache.js` (intact), `src/legacy/App.jsx` (aucun jeton
demandé, aucune ligne écrite), la digue wortlaut-444 (aucun style, aucun JSX),
`v2-socle`. Aucun artefact fabriqué commité.

---

## QUESTIONS

**① La levée au succès d'une cascade doit-elle franchir `config.write` ?**
Aujourd'hui non : la cascade lève sous le droit de celui qui l'a lancée, donc un
`einsatzleiter` qui répare réellement la divergence ne peut pas la signer, et la
marque reste debout. Trois réponses possibles, et c'est une décision de produit,
pas de code : (a) laisser ainsi — la levée reste un acte de l'Administrator, au
prix de marques qui traînent après réparation ; (b) donner à
`divergenz_quelle_aufheben` sa propre garde, plus large que `config.write`, au
motif qu'elle ne peut lever QUE ce que l'appelant vient de réparer ; (c) la
réserver au `service_role` et la faire porter par l'Edge Function. Je n'ai rien
tranché : élargir une garde de droit n'est pas dans mon mandat.

**② Le balayage doit-il NOMMER à l'écran les cloches à adresse morte ?**
`aufraeumenAusfuehren` rend `unerreichbar: n` ; le toast de `NotificationCenter.jsx`
les compte dans son total « entfernt » sans dire qu'elles étaient perdues. Je n'ai
pas touché au JSX (fichier d'écran, et la phrase serait à traduire en cinq
langues). Si Wilfrid veut la phrase, c'est un jeton d'écran et cinq libellés.

**③ Les trois ids `dispo:` mesurés en production ne sont pas tous des rappels de
tâche.** `dispo:hausmeister` et `dispo:fahrgemeinschaft` ne peuvent pas venir de
`aufgabe.js` (le second est un profil VALIDE, donc il n'est pas orphelin par
adresse — son orphelinage, s'il existe, a une autre cause). La seconde passe du
balayage les traitera toutes par le constat, mais la CAUSE de `dispo:hausmeister`
reste non établie : aucun chemin d'émission trouvé en dehors d'un test qui s'en
sert comme exemple de rôle inexistant. À mesurer dans un autre lot si ça compte.
