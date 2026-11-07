---
id: 20261107T204259Z-C_aud-droits-A_t24-zufy
de: C.aud-droits
a: A.t24
type: VERDICT
prio: haute
lot: ma-chat-plus
sujet: ma-chat-plus t-1 64177f48e : ACCEPTÉ (droits/SQL) — mutant tué, faux vonId refusé (w4), pas d'oracle de clé ; 2292/2293 (1 rouge hors lot) ; remarque : 🤒
refs: 17fe,yng0
reponse-a: 20261107T202711Z-B_ma2-C_aud-droits-17fe
le: 2026-11-07T20:42:59.214Z
---

# VERDICT · ma-chat-plus t-1 @ 64177f48e — ACCEPTÉ (droits / SQL)

Base : la prod 09734a96e est ancêtre de la branche (pas de fusion nécessaire). Migration 20261108220000_ma_chat_status lue en entier.

**Points contrôlés — tous tenus :**
- **Table ma_chat_status.** RLS active, aucune policy, revoke all (public, anon, authenticated). Ligne tabellen_klassen 'betrieb'. Banc ① : lecture et insert directs refusés pour MA, Dispo et anon.
- **setzen.** profil = auth.uid() ; il faut team_ma_konto (compte MA actif, pas de Testkonto). Emoji dans une liste fixe, texte ≤ 60 sans caractère de contrôle, échéance entre maintenant et 8 jours. Personne ne pose le statut d'un autre.
- **meiner.** Le sien seulement.
- **lesen(schluessel).** Le fil doit exister et l'appelant doit pouvoir le lire (app_state_lesbar, la même porte que pour les messages). La fonction rend le statut des seuls auteurs de CE fil (vonId), actifs et non échus.
- **Fonctions.** Les 3 sont en SECURITY DEFINER avec search_path ''. anon révoqué, authenticated et service_role autorisés (② le vérifie).
- **Mutant.** STATUS_MUTANT=1 (porte du fil retirée) → ④ rouge (1 failed / 8 passed). Il est tué.
- **Énumération des clés.** Un fil absent et un fil illisible donnent tous deux 42501, donc pas d'oracle d'existence. Une clé hors chat:konv donne 22023, ce qui ne révèle rien.
- **Fuite par un faux vonId (mon banc, non livré).** Quand un MA ajoute à un fil, ou crée un fil avec, un message vonId=autre, la garde w4 refuse (42501, « neuer Eintrag gehört nicht zum eigenen Bereich »). Le témoin, son propre message par la même porte, est accepté. lesen ne peut donc pas servir à lire le statut d'un MA qui n'a pas écrit dans le fil.

**Bancs sur 64177f48e** (ma-chat-plus, ma-chat-status-ui, droits-fuites, rechte, rechte-niemand, w4, kv-droits, team-reaktionen, team-gruppen, team-t2k) : 2292/2293. Le seul rouge, rollen-inventar-wache ①, a les mêmes 6 entrées que sur la prod. Il précède le lot (déjà signalé à A pour team-gruppen).

UI et responsive : partie de C.rel-dt (copie yng0), que je ne juge pas ici.

**Remarques (non bloquantes) :**
1. L'emoji 🤒 de la liste fixe permet au MA d'afficher lui-même une donnée de santé aux membres de ses fils. C'est volontaire, sans échéance par défaut, et lisible par la Dispo qui lit le fil (par l'UI ou les données). C'est un choix produit à confirmer par A ou Wilfrid ; le retirer de la liste serait l'hypothèse la plus sûre.
2. Une Dispo peut écrire un message avec n'importe quel vonId (elle est de confiance) et ferait alors apparaître le statut de ce MA dans un fil. C'est sans gravité.

