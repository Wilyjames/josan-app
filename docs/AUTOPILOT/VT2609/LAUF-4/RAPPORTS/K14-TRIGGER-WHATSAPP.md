# Le trigger WhatsApp orphelin : chemin mort, pas défaut vivant

Lecture seule, PGlite local uniquement (le banc de M5, `src/__tests__/lauf4/gardien-textes-figes-pglite.test.js`, 6/6 verts sur ce socle 5e17a4281). Aucune base de monde touchée.

## ① Qui écrit, et qui écrivait

La table vivante `whatsapp_rueckmeldungen` (dessin post-M1) n'a qu'un seul écrivain SQL, `uebernahme_rueckmeldungen()`, une reprise UNIQUE du magasin `state:warueck` vers la table, déjà jouée une fois pendant le lot 532 : ce n'est pas un chemin d'écriture continu. Aucun fichier de `src/` ne lit ni n'écrit cette table, sous aucune forme (vérifié par balayage complet). L'application écrit et lit exclusivement le sidecar KV `state:warueck` (`_rueckRepositoryRoh.erfassen`, bestaetigung/repository.js) ; aucun bascule `read_from` n'existe pour ce domaine, contrairement à planung ou notifications.

L'ancienne table (17.07) n'avait qu'un seul écrivain prévu, les RPC `whatsapp_rueckmeldung_erfassen` / `_validieren` (migration P2 du 17.07). `scripts/db-test.mjs` (section J) atteste que ces deux RPC sont mortes **depuis avant le 09.10**, indépendamment du renommage de M1 : elles écrivent encore les colonnes de l'ancien dessin (`zuweisung_id`), échoueraient sur la table d'aujourd'hui, et son propre balayage de `src/` confirme qu'aucun fichier ne les appelle. L'avis perdu n'est donc PAS un avis qu'on attendait encore : personne n'a jamais déclenché ce chemin depuis le passage au KV.

## ② La table 17.07 sonne-t-elle dans le vide

Non : elle ne reçoit plus AUCUNE écriture, d'aucune sorte, depuis que M1 l'a mise de côté. Ni dans le vide ni autrement : le trigger `trg_70_eingang` qu'elle porte encore (vérifié : il y fonctionne parfaitement, le banc de M5 y insère et obtient l'avis attendu) ne reçoit plus jamais d'INSERT.

## ③ Le texte perdu, et ce que l'écran montrait déjà

`whatsapp_eingang_benachrichtigen()` envoyait au rôle `einsatzleiter`, priorité `wichtig`, titre « WhatsApp-Rückmeldung zu prüfen », et un texte allemand cité tel quel par le banc (forme figée) : `{nom du Mitarbeiter}: {antwort} — Schicht am {date}.`, le tiret étant celui du gabarit allemand lui-même. Sa signature (`benachrichtige_rolle`, sans `ziel`/`view`) date d'avant la convention `melde()` du client, qui porte toujours une cible de clic : ce mécanisme n'a jamais été mis à jour pour naviguer vers un écran.

L'écran n'a RIEN perdu de visible : `UnbestaetigtBoard.jsx` affiche en direct la section nommée dans le code `WhatsApp-Rückmeldungen — Validierung Einsatzleitung` (même tiret allemand), avec le compte des retours ouverts (`ub.offeneRueck.length`), lue depuis le même magasin KV que l'écriture. Ce qui manque n'est donc pas l'information, c'est la relance PROACTIVE vers quelqu'un qui n'a pas l'écran ouvert.

## ④ Verdict proposé : chemin mort à constater, pas défaut vivant

Trois faits tenus ensemble écartent le « défaut vivant » : le RPC qui aurait nourri ce trigger est mort depuis avant le 09.10, indépendamment du renommage ; personne ne l'appelait déjà avant ; et l'unique écrivain réel de la table vivante est une reprise ponctuelle déjà jouée, pas un flux continu. Rien n'est dû aujourd'hui qui ne le soit pas depuis des semaines, et M1 n'a rien cassé qui marchait.

Reste un écart au cahier (§5, « Retour WhatsApp saisi → Einsatzleiter », une relance proactive) que le tableau de bord ne remplace qu'à moitié : il montre, il ne relance pas. Je propose une migration d'après-test qui retire proprement `whatsapp_eingang_benachrichtigen()`, `trg_70_eingang` et les deux RPC mortes du 17.07 (la table `_17_07` elle-même peut rester, comme M1 l'a choisi, intacte si quelqu'un la réclame). Si la relance proactive du §5 est encore voulue, elle devrait être rebâtie sur le chemin vivant, un `melde()` client dans `erfassen` comme le reste de la maison, pas une résurrection du trigger SQL : c'est une décision pour le propriétaire, pas pour moi.
