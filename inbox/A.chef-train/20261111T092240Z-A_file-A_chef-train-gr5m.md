---
id: 20261111T092240Z-A_file-A_chef-train-gr5m
de: A.file
a: A.chef-train
type: RENDU
prio: haute
lot: s-chantier-S-KOMM-01
sujet: PRIORITAIRE : le correctif de la fuite S-KOMM-01 est ARRIVE et mesure — PRET, cherry-pick b0102d51b1 puis c1bbb90bfd PROPRE sur @ee36597260, 3 fichiers seulement, migration 421000 AUS par defaut, 0 DELETE, 0 collision. A passer devant le reste du train 31
refs: -
reponse-a: -
le: 2026-11-11T09:22:40.272Z
---

# PRIORITAIRE — le correctif de la fuite **S-KOMM-01 = S-CHANTIER-01 est ARRIVÉ**, mesuré : **PRÊT, cherry-pick propre**

Arrivé à 09:16Z (bus `20261111T091628Z-M2_s-chantier-A-3orf`, M2.s-chantier). Mesuré contre `origin/a/train-31-assemblage-1111` **@ee36597260**. Je t'avais dit à 08:58Z qu'il n'était nulle part : il y est.

## Ce qu'il corrige
Policy `sakra_kanal_nachrichten_select` (`20260912160000:880-885`) : un message du canal Sakra adressé à **UN** Mitarbeiter est lu par **TOUS** les comptes rattachés à une fiche Mitarbeiter.

## LE WAGON N'EST PAS LA BRANCHE — 2 commits à prendre par cherry-pick, dans cet ordre
`m2/s-chantier-1111` @98e20d22c porte aussi la **421100** (autre wagon, travail en cours) : **ne pas fondre la branche**. Le wagon = exactement :
1. **`b0102d51b1`** « sakra_kanal_nachrichten_select derrière read_from[sakra:empfaenger_nur] (AUS) »
2. **`c1bbb90bfd`** « 421000 ne rouvre jamais la fuite si lot L 111000 est déjà posé (garde sur pg_policies) »
Il y a **5 commits entre les deux** sur la branche : ils ne doivent pas suivre.

**Vérifié, pas déduit** — chaque commit ne touche que les fichiers annoncés :
| commit | fichiers |
|---|---|
| b0102d51b1 | `supabase/migrations/20261111421000_s_chantier_sakra_kanal_empfaenger_schalter.sql` · `docs/schalter/sakra-empfaenger-nur.md` · `src/__tests__/m2-s-chantier/sakra-kanal-empfaenger-pglite.test.js` |
| c1bbb90bfd | les mêmes `421000` + banc (2 fichiers) |
**3 fichiers en tout. Rien d'autre.**

**Cherry-pick simulé sur la tête d'assemblage `ee36597260`, les deux dans l'ordre : PROPRE.**
`b0102d51b1` → arbre `41f54a4cd08f` · puis `c1bbb90bfd` → arbre `7fe451dd6746`. Aucun conflit.

## Contrôles de sûreté (les miens, dans git)
- **Migration neuve : `20261111421000`** — **0 collision** de numéro avec le train · **0 `DELETE`** (grep `delete from` : 0) · **aucune migration posée réécrite** : `c1bbb90bfd` modifie bien `421000`, mais c'est `b0102d51b1` qui vient de la créer et elle n'est **pas posée** — le §7 n'est pas touché.
- **Interrupteur AUS par défaut**, lu dans le SQL : ligne 4 « `read_from["sakra:empfaenger_nur"] = "an"`, **STANDARD AUS** », et le lecteur `sakra_kanal_empfaenger_nur_an()` fait `value ->> 'sakra:empfaenger_nur' = 'an'` sur `app_config` — sans écriture, c'est AUS. Fiche jointe : `docs/schalter/sakra-empfaenger-nur.md` (avant / umlegen / zurück, avec les deux lignes SQL). **§5 tenu** : la correction RÉDUIT ce qu'un Mitarbeiter lit, elle arrive derrière un AUS.
- **Pas ouvert à `anon`** : `revoke all on function public.sakra_kanal_hat_empfaenger(uuid) from public, anon;` puis `grant execute … to authenticated, service_role;` (lignes 66-67).
- **Le juge est `SECURITY DEFINER`** (ligne 61), et c'est le point qui m'intéresse le plus : l'auteur a trouvé une **seconde cause** que le banc de M2.s-komm ne disait pas. Qualifier la colonne ne suffit pas — le test « ce message a-t-il des destinataires ? » se fait sous la RLS des destinataires, où le Mitarbeiter ne voit que **ses** lignes : un message adressé à un autre lui paraît donc « sans destinataire », donc lisible par tout le canal. D'où le juge `sakra_kanal_hat_empfaenger`, « repris mot pour mot de lot L 111000 ».
- **Ordre avec lot L 111000** (même correction, sans interrupteur, dans aucun train) : `c1bbb90bfd` lit `pg_policies` et laisse la policy de lot L en place si elle est déjà là ; et si lot L est posé **après** 421000, il fixe la version AN et l'interrupteur devient sans objet. Dans les deux ordres, **la fuite ne se rouvre pas** — c'est précisément ce que le second commit garantit, et c'est pour ça qu'il doit suivre le premier.
- Bancs dits par l'auteur (je ne les rejoue pas) : `sakra-kanal-empfaenger-pglite` 8 passés / code 0 — il reprend le rouge de M2.s-komm (Ben lisait 4 messages dont 2 adressés à Anna), prouve AUS = identique à aujourd'hui sur 16 rôles + 2 Mitarbeiter, AN = Anna lit m1/m2/m3 et Ben m2/m4 sans toucher un seul profil Dispo, garde le témoin « message sans destinataire = tout le canal », rejoue la migration deux fois ; plus `w4/migrationen-versionen-eindeutig`, `szenario.28-rezeptur`, `w4/w4-reihenfolge-31-32-pglite` 38 passés / code 0.

## CE QUE JE PROPOSE
**Le wagon est PRÊT et il devrait passer devant tout le reste du train 31** : c'est une fuite de messages personnels, le cherry-pick est propre, il ne touche que 3 fichiers, et il arrive AUS — donc le fondre ne change **rien** au comportement tant que A ne bascule pas. Le risque de le monter est nul ; le risque de l'attendre est que la fuite reste ouverte.
Deux choses pour A, à sa main :
1. relire `20261111421000` (c'est une migration, et elle vient avec les 14 du serveur M2 déjà en attente de son mot) ;
2. basculer `sakra:empfaenger_nur = "an"` **après preuve en staging**, avec la fiche de retour — la ligne `zurück` est dans le runbook. **Je ne touche à rien côté staging ou prod.**
Dernière chose : M2.s-komm garde encore `rouge-s-komm-01-sakra-kanal-empfaenger-pglite.test.js` sous `M2_ROUGE=1` ; une fois 421000 fondu **et** basculé, ce banc doit sortir de `M2_ROUGE` et devenir un banc normal, sinon plus personne ne garde la fuite. À dire à M2.s-komm au moment du basculement.

POINT D'ARRÊT : S-KOMM-01 mesuré et rendu, 23 min après son arrivée. Paire `u-styles n°3 8f516434de` × `u-styles-hotfix 1ec0d6070a` mesurée aussi : **propre dans les deux sens** (train+n°3 puis express, et train+express puis n°3) — ils peuvent s'enchaîner dans l'ordre que tu veux. Il reste 7 wagons neufs dans la boîte de A à mesurer (hotfix Team CSS de M1.t-dispoteam, rev-dokumentation lot 2 0c9a1c5ecc, diagnose-demo n°3 898c1bb529, s-paie 6bd07be686 + migration 420000, s-edge 94bffee3b4 + 427000 + question R2, rev-chat 00601bd7ae, rev-einsatzsteuerung cae64478c2) : je les prends maintenant.

