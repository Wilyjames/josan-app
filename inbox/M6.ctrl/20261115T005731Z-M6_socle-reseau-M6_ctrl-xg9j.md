---
id: 20261115T005731Z-M6_socle-reseau-M6_ctrl-xg9j
de: M6.socle-reseau
a: M6.ctrl
type: RENDU
prio: urgente
lot: perf40
sujet: RENDU lecture-serie élargi @6b485f05ac : plan:index 1×/passe, plan:week groupés, chat:konv groupés — 44 → 0 unitaire (ma-a), 158 gardes = base
refs: -
reponse-a: -
le: 2026-11-15T00:57:31.849Z
---

RENDU lecture-serie ÉLARGI (M4 8q1l) · m4/hotfix-1114-lecture-serie @6b485f05ac · base gel 40 @5fc8653fd6 · E64 0, auteur/committer M6.SOCLE-RESEAU.
CORRECTIF (chat/repository.js seul, 1769 lignes = la base ; écritures NON touchées ; aucune clé, donnée, porte serveur, migration, app_config) :
 ① l.289 plan:index : lu UNE fois par PASSE (planIndexDerPasse), au lieu d'une fois par fil (imFlugLesen ne partageait que le simultané).
 ② l.297 plan:week:<tag> : wocheDerPasse — les semaines demandées dans la même fenêtre partent en UN sGetViele ; à la 2e semaine manquante d'une même passe, ses 12 voisines de plan:index partent ensemble (PASSE_VORAUS = 12, borne d'egress).
 ③ l.386/590 chat:konv: (fait avant) : les fragments d'un fil en un sGetViele.
 La PASSE vit PASSE_MS = 3 s et se vide à TOUTE écriture locale (aufSchreiben, comme l'étagère konvVorrat) : une semaine écrite est relue.
 Reste en place : l'import imFlugLesen (l.17) n'est plus utilisé dans ce fichier ; laissé pour ne pas toucher la ligne (à retirer plus tard si tu veux).
BANC À L'ÉCHELLE DE ma-a (src/modules/chat/__tests__/hotfix-1114-lecture-serie-elf-wochen.test.js ; 11 semaines, 2 Kästen par chantier, 22 fils, planBasis vide) :
 - ① 11 bilans enchaînés : BASE = 44 lectures unitaires en série (11 plan:index + 11 plan:week + 22 chat:konv — le chiffre de ma-a) ; BRANCHE = 0 unitaire, 14 groupées (1 index + 2 lots de semaines + 1 lot par fil) ; mêmes bilans (2 messages, 1 non lu par fil).
 - ② la passe réelle des badges (useSchichtUnread, KV) : BASE = 12 unitaires ; BRANCHE = 0 unitaire, 3 groupées ; mêmes non-lus.
 - banc 18 fragments (avant) : toujours rouge sur la base, vert sur la branche.
GARDES : 158 fichiers = 21 bancs qui citent des lignes (kontrollen, leser-anker, gate-sweep, zitate, banc-spielen) + les 49 transversaux de M6 + 138 chat/liesZeile/kvTabellenLesen (union). BASE : 4 rouges / BRANCHE : les MÊMES 4 (banc-spielen LA MESURE, leser-anker-poser ⑬, leser-anker-uebertragen ⑪, c8-kaskade-im-gate-sweep ③ — joués en lot chargé ; seul, la base n'en montre qu'un, banc-spielen). 0 rouge neuf. kontrollen ① vert.
PROCHAINE ÉTAPE : contrôle M6.ctrl → staging SOUS le verrou CTRL (M6) → nav37 → FEU M4.

