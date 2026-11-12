# PATCH tl-l-02 — frische.js prend 4 portes de LECTURE pour des écritures

12.11.2026, M2.fautes-app. **PATCH à A.chef-lib, non appliqué par moi.** Fichier : `src/lib/frische.js`, l.108, une ligne
REMPLACÉE, 0 insérée (176 lignes avant et après). Base : prod @41e9dfc9f7.

## Mesure (M2.chef-profils-2, s7A, liste exacte d'A)
tl-l-02 ROUGE : Team rouvert → 19 requêtes dont 18 rpc (borne ≤ 3), alors que lesen:frische_15s = "an".
Avec le jeu s6 (36 clés + frische) : VERT.

## Cause (lue dans le code)
`frischeFetch` → `istLesend` → `istLeseRpc` trie lecture/écriture au NOM de la porte : `/_lesen$|_lesbar$|^meine_/`,
LESE_RPCS, VOLATILE_LESER et TEAM_LESER. Une porte hors de ce tri part comme une ÉCRITURE. La règle ③ vide alors
toute la famille « rpc: », et Team relit ses 18 portes.
Quatre portes de LECTURE échappent au tri. Elles sont STABLE dans leur DERNIÈRE définition (lue dans les migrations,
pas en prod) ; une fonction STABLE ne peut pas écrire :
- chat_faden_bilanz : 20261103177000_lot_h_chat_faden_bilanz_index.sql l.40, stable, security invoker ;
- chat_ungelesen_tabellen : 20261111423230_s_komm_ungelesen_paritaet_wieder.sql l.12, stable, security invoker ;
- waechter_uhr_stand : 20261031122000_w1k2_waechter_uhr.sql l.186, stable, security definer ;
- betriebsdaten_zaehlen : 20261031160700_c15_e22_14_struktur_nur_dispo.sql l.130, stable, security definer.
glocke_lesestand et kollision_zaehlen écrivent vraiment : elles restent des écritures.
Clé de la liste d'A qui déclenche : `chat:bilanz=server` (READ_FROM l.13). Les badges non-lus (chat/hooks.js:83
`useSchichtUnread`, chat/repository.js:1355) appellent alors chat_faden_bilanz (supabase.js:974) à chaque ouverture.
À confirmer au navigateur par chef-profils-2 : jeu s6 + chat:bilanz=server seul, attendu ROUGE ; plus ce patch, attendu VERT.

## Correctif
`LESE_NAMEN` reçoit les 4 noms. Le changement ne vit que dans frische.js (`istLeseRpc` n'a pas d'autre lecteur).
Interrupteur lesen:frische_15s AUS : rien n'est gardé (`eintraege` vide) et frischeFetch laisse tout passer. Le
changement est donc inerte AUS.

## Preuves (sans navigateur)
- Banc du patch `src/__tests__/preuves-1111/tl-l-02-frische-lese-rpc-als-schreiben.test.js` (dans le .patch), qui
  rejoue `frischeFetch` réel : sans le patch 4 rouges, 2 verts (témoin ; vraies écritures glocke_lesestand et
  kollision_zaehlen) ; avec le patch 6/6.
- Voisins sans navigateur (69 fichiers citant frische, leseAufrufe, istLeseRpc ou frischeFetch) : 787 avant = 787 après.
- eslint : 0 erreur.
