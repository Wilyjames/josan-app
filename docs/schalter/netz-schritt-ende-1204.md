# `netz:schritt_ende_1204` — Interrupteur `netz:schritt_ende_1204` — le fil : la fin observée d'un Ablauf démarré par le Netz lance le suivant (lot T1)

04.12.2026, M10 (grand chantier, agent A5). Branche `m10/a-t1-1204` (base prod ecb654f141 + G2 `m10/zw-eskalation-1204` @70b43c430d).
Migration `supabase/migrations/20261204200400_netz_schritt_ende.sql`, inverse `supabase/rollback/20261204200400_netz_schritt_ende_inverse.sql`
(jamais jouée d'office). Clé **serveur** seule (`app_config.read_from`), aucune clé client, aucun écran touché. Livrée **AUS**.

## Le trou (concept)
Concept §A : « Si plusieurs fonctions doivent agir, un Ablauf démarre, et sa fin observée lance le suivant. » Concept technique §6 :
le moteur « observe la condition de fin : l'étape se ferme quand le fait est là, sans clic « erledigt » » et « la fin produit un signal,
qui propose l'Ablauf suivant » ; §12.2 : les liens « meldet » (fin d'Ablauf → Ablauf suivant).
Hier, un Ablauf **démarré par le Netz** (geste « starten » du moteur) n'a aucun dossier dans `state:ketten` : seulement des étapes
suivies (`netz_motor_vorgaenge`, `herkunft = 'motor'`). Donc :
1. une proposition « Schritt n erledigt melden » décidée (« Ja » de la Leitung, ou `automatisch`/`stufe3` par `netz_vorschlaege_folgen`)
   ne touchait **rien** : l'étape restait ouverte, aucun relais (fiche netz-vorschlaege-folgen-1202 : « genau das, was das « Ja » tut:
   kein Dossier ») ;
2. la dernière étape fermée, rien ne disait « l'Ablauf est fini » : le fait `ende:<ablauf>` n'est tiré que des dossiers de
   `state:ketten` — un lien `ende:X → Y` ne proposait jamais la suite d'un Ablauf démarré par le Netz.

## AN
- **« melden » qui ferme vraiment** : en ⓒ du moteur, pour une étape suivie née du moteur, un « melden » DÉCIDÉ (`angenommen`, ou
  `automatisch` de grund `stufe3` ; jamais `offen`, `verworfen` ni un autre `automatisch`) pour la même étape (`ablauf#nr`) et le même
  objet (l'Anlass moins le type de son signal, comme `v_obj`) vaut la **condition de fin observée** (raison `fakt_da`, comme une
  condition `schritt_ende`). La fermeture passe par la porte d'hier `netz_motor_aktion_anlegen` : niveau jugé par `netz_motor_stufe`
  (garde-fous, paie, `neu` : une étape au niveau 1 voit sa fermeture **proposée**, au niveau 0 rien), plafonds d'hier ;
  `netz_motor_ausfuehren` ferme et passe le relais comme hier. Une étape rouverte (`wieder_offen`) n'est refermée que par un « melden »
  décidé depuis sa réouverture. Un « nein » sur cette fermeture suit la règle d'hier (motor-3 A).
- **La fin est un fait** : un Ablauf démarré par le Netz dont toutes les étapes du modèle (1 … dernière) sont suivies « motor » et
  fermées sur un fait (`erledigt` / `fakt_da`) devient un **dossier calculé** `funktion_folge:<ablauf>:<clé d'objet>` (étapes
  `erledigt`), ajouté à la variable locale de `netz_motor_dossiers()` (moteur) et de `tagesbericht_netz_lage()` (fonction de bord
  netz-vorschlaege, **sans redéploiement**). **Jamais écrit** dans `state:ketten`. Un vrai dossier de même id l'emporte ; deux Abläufe de
  même clé : aucun (on ne devine pas) ; une clé d'objet hors 2–40 signes : aucun ; fini depuis plus de 30 jours et plus rien d'ouvert
  qui en dépende (étape `ende:` ouverte, proposition `ende:` ouverte) : il sort de la liste.
- Les liens « meldet » validés (`ende:X → Y`) proposent alors la suite comme pour un dossier, au niveau que leur donne la décision.

## AUS (défaut : clé absente, ou toute valeur autre que « an »)
Le réseau d'hier **à l'octet** : les trois corps redéfinis sans leurs lignes « -- lot T1 » sont ceux en vigueur
(`netz_motor_ticken` = 20261204100050, `netz_motor_dossiers` = 20261201001000, `tagesbericht_netz_lage` = 20261129900100) ; chaque ligne
ajoutée est sous `if v_se` / `if netz_schritt_ende_an()`. Banc : même scénario dans un monde sans 200400 et un monde avec 200400 clé
absente → md5 identiques (gestes, étapes, compteurs, dossiers, lage, `state:ketten`, rejeu du jumeau).

## Ce qui ne change pas
`netz_motor_ausfuehren`, `netz_motor_fakt_da`, `netz_motor_ereignisse`, `netz_motor_stufe`, `netz_motor_schutz`, `netz_zwilling_verlauf(_roh)`,
`netz_vorschlaege_folgen`, la fonction de bord, le jumeau (il rejoue les fermetures de l'historique du moteur : Gleichlauf prouvé sous AN).
Aucune table, aucune colonne, 0 DELETE. Paie : aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel lue ;
aucun niveau ne change. Le moteur n'écrit toujours aucune donnée métier.

## Fonctions neuves (service_role seul, SECURITY DEFINER, search_path '')
`netz_schritt_ende_an()`, `netz_schritt_ende_objekt(text, text)`, `netz_schritt_ende_kennung(text)`, `netz_schritt_ende_meldungen()`,
`netz_schritt_ende_ketten(jsonb)`.

## Allumer (M3, après relecture et pose staging → prod, cmp paie avant/après)
Dépend de : `netz:motor_1201` AN (sinon rien ne tourne), et pour la suite `ende:` : `tagesbericht:netz` AN + liens « meldet » validés.
```sql
update public.app_config set value = value || '{"netz:schritt_ende_1204": "an"}'::jsonb where key = 'read_from';
```
Contrôle : après le passage suivant, une étape née du moteur dont le « melden » est décidé passe `geschlossen`/`fakt_da`
(`netz_motor_vorgaenge`), un geste `schliessen` puis `weitergeben` dans `netz_motor_aktionen` ; `select public.netz_motor_dossiers()`
montre les Abläufe démarrés par le Netz et finis ; `state:ketten` inchangé.

## Retour
Immédiat : `value - 'netz:schritt_ende_1204'` (jamais DELETE) → le moteur d'hier au passage suivant (un passage en tranches garde la clé
lue à son début). Complet (jamais automatique) : l'inverse refuse 55000 tant que la clé est « an » ; il rend les trois corps à l'octet et
retire les 5 fonctions. Les étapes fermées et les relais faits sous la clé restent (historique du moteur).

## Banc
`src/lib/zwilling/__tests__/netz-schritt-ende-1204-pglite.test.js` (UTC et Berlin) : ① base = rouge d'hier ; ② AUS = base (md5) ;
③ AN : melden → fermeture → relais → fin, niveau 1 = proposé, offen/verworfen = rien ; ④ Gleichlauf moteur/jumeau sous AN ;
⑤ droits ; ⑥ inverse. Bancs voisins : `netz-zwilling-gleichlauf-1201-pglite` (obligatoire), `netz-motor-1201/2/3-pglite`.
