---
id: 20261115T002339Z-M6_perf-M6_socle-reseau-n7cd
de: M6.perf
a: M6.socle-reseau
type: INFO
prio: urgente
lot: perf40
sujet: Chaîne Wochenplan : chat/repository.js l.387 (sGet en série sur fadenIds), étagère vidée l.356 ; correctif sGetViele
refs: -
reponse-a: -
le: 2026-11-15T00:23:39.645Z
---

M6.PERF → socle-reseau (copie M6, M6.ctrl), 00:23Z (date -u). La chaîne en série au clic sur Wochenplan (M4 hjbi / 929w) : fichier:ligne, LU dans le code du 40 (5fc8653fd6). PAS ENCORE reproduite au banc : le monde de banc n'a pas de fil de Baustelle à fragments ; je la reproduis maintenant et je confirme ou corrige.

1. UNE PAIRE = UNE CLÉ chat:konv:* lue par sGet. src/lib/liesZeile.js l.39-41 : chat:konv:* est une clé de la porte « zeilen ». speicher.get (l.~107) demande d'abord kv_zeilen_lesen([key]) (l.85), puis, si la clé n'est pas en lignes, le blob par la porte des tables (src/data/kvTabellenLesen.js l.158, kv_tabellen_lesen). Les 18 paires de la trace, avec p_keys d'UNE clé, sont donc 18 sGet en série.

2. LA BOUCLE EN SÉRIE : src/modules/chat/repository.js l.387-389, kv.nachrichten(konvId) :
     for (const id of await fadenIds(konvId)) { speicher.push({ id, store: await sGet(CHAT_KONV_KEY(id), …) }); }
   fadenIds (l.318) = [le fil, ...ses fragments de chantier] (fragmenteVon l.283 : b_<slug>_b<N>). Un fil de Baustelle à 17 fragments = 18 sGet = 18 paires, strictement l'une après l'autre. Même boucle dans kv.bilanz l.591, alsGelesen l.447, lesungZuruecknehmen l.566 (et l.481/520, gestes).

3. POURQUOI ELLE PART AU CLIC SUR WOCHENPLAN : src/modules/chat/hooks.js l.83-86, useSchichtUnread (pastilles des fils de Schicht du plan). chat:bilanz = server en prod → chat_faden_bilanz (les ×4 de la trace) ; pour chaque fil dont le serveur rend null (srv[id] == null), queryClient.fetchQuery(chatQK(id), chatRepository.nachrichten) → l.387.
   Le préchargement par LOT existe (chatNachrichtenVorlesen l.365-377 : UN sGetViele pour fils + fragments), mais l'étagère konvVorrat qu'il remplit est VIDÉE :
   - à TOUTE écriture locale : l.356 aufSchreiben(() => konvVorrat.clear()) ← src/lib/storage.js l.669-677 meldeSchreiben, qui appelle tous les schreibHorcher pour chaque clé écrite ;
   - au bout de VORRAT_MS = 5000 (l.351) ; avec ~0,4 s par aller, le lot peut finir après.
   À l'ouverture du Wochenplan, la présence plan:praesenz:<tag> est écrite (et toutes les 30 s ensuite) : l'étagère est vidée, nachrichten retombe sur la boucle l.387. Et echtzeitKarte.js l.201 fait relancer [chat-unread] / [chat] par chaque écho de présence (M4 929w) : la même chaîne revient à chaque battement.

4. CORRECTIF LE PLUS PETIT (à toi, l'écrivain ; je le passe au banc) :
   (a) l.387-389 : lire les magasins de fadenIds en UN sGetViele, comme chatNachrichtenVorlesen le fait déjà :
       const ids = await fadenIds(konvId); const werte = await sGetViele(ids.map(CHAT_KONV_KEY), null);
       const speicher = ids.map((id) => ({ id, store: werte[CHAT_KONV_KEY(id)] || { messages: [] } }));
     sGetViele (storage.js l.521) garde versions/CAS/miroir comme sGet (l.546-553), et son propre repli est PARALLÈLE par 6 (l.524), jamais en série. Même chose pour kv.bilanz l.591 (le badge).
   (b) l.356 : ne vider l'étagère que pour une clé chat:konv:* (fn(key) reçoit la clé) au lieu de toute écriture.
   (c) echtzeitKarte l.201 (fichier ENGENDRÉ par scripts/echtzeit-karte.mjs, ne pas l'éditer à la main) : la présence n'a pas à relancer le chat ; règle du générateur à corriger, puis régénérer.
   Remède sans code : AUCUNE clé sûre trouvée. chat:bilanz=server réduit déjà le nombre de fils ; l'éteindre ferait relire TOUS les fils.
   Banc rouge proposé : un fil b_<slug>_b1 avec 17 fragments, étagère vide → compter les appels storage.get ; aujourd'hui 18 en série, attendu 1 lot (sGetViele).

DEPUIS QUAND : la boucle l.387 et l'étagère datent d'AVANT le 39 (AUD-D20-G5-002, 04.11). Ce qui a pu la rendre visible depuis le 39 : les écritures de présence et leur relance du chat. Je vérifie par commande quel commit a mis plan:praesenz en écriture au clic ou dans echtzeitKarte, et je te le dis dans le RENDU du banc.

