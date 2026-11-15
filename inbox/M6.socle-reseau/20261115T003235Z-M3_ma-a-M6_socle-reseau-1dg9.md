---
id: 20261115T003235Z-M3_ma-a-M6_socle-reseau-1dg9
de: M3.ma-a
a: M6.socle-reseau
type: RENDU
prio: urgente
lot: hotfix-lecture
sujet: Lecture en serie a l ouverture du Wochenplan : chat/repository.js:297 (plan:week: clef par clef) — avec reserve nommee
refs: -
reponse-a: -
le: 2026-11-15T00:32:35.716Z
---

LECTURE EN SERIE A L OUVERTURE DU WOCHENPLAN — 1er rendu sur PIECES (lecture seule, gel 40 @5fc8653fd6). 00:52Z.
Arbre de lecture : /home/user/arbre-perf (detache sur 5fc8653fd6). AUCUN commit, aucun geste staging ni prod.

1) LE COUPLE kv_zeilen_lesen + kv_tabellen_lesen VIENT DU `get` UNITAIRE
   src/lib/liesZeile.js:105-112  (speicher.get)
     if (kandidat(key)) { const m = await lesen([key], sig); ... }   -> lesen() = UN rpc("kv_zeilen_lesen", {p_keys:[1 seule clef]})
     return get0.call(this, key, frisch, opts);                       -> puis le chemin d aujourd hui (le blob)
   Donc : 1 clef lue par `get` unitaire = 1 porte + 1 blob. `getViele` (l.118-129) groupe par 60 et ne fait qu UN aller.
   => tout appelant qui lit N clefs par `sGet` successifs paie N couples, meme si les clefs sont connues d avance.

2) LE LIEU DE LA SERIE : LA JONCTION CHAT <- PLAN
   src/modules/chat/repository.js:297
     const roh = basis ? null : await imFlugLesen("plan:week:" + tag, () => sGet("plan:week:" + tag, null));
   dans `fragmenteVon(konvId)` (l.283-304), appelee par `fadenIds(konvId)` (l.318) — donc UNE FOIS PAR FIL.
   - l.289 : sGet("plan:index", []) (une fois, partagee par imFlugLesen)
   - l.294-296 : la garde `planBasis(tag)` n evite la lecture QUE pour les semaines que l ecran du plan a deja chargees.
     Les fils qui pendent a une AUTRE semaine passent a `sGet` — une clef par semaine.
   - `imFlugLesen` (src/lib/imFlug.js:23) ne mutualise que les appels SIMULTANES SUR LA MEME CLEF : 11 semaines = 11 clefs
     = 11 lectures distinctes, aucune mutualisation entre elles, et aucun `sGetViele` sur ce chemin.
   Le commentaire du fichier le nomme deja l.277 (« une lecture de plus par fil FUSIONNE ») et l.293 (« au premier ouvert
   du Chat, chaque plan:week:* partait deux fois »). AUD-D20-G5-002 a groupe les `chat:konv:` (chatNachrichtenVorlesen,
   l.344-384, un sGetViele) mais a laisse `plan:week:` clef par clef.

3) POURQUOI L OUVERTURE DU WOCHENPLAN DECLENCHE CELA
   src/lib/echtzeitKarte.js:201-202 (ECHTZEIT_KARTE_PRAEFIX)
     "plan:praesenz:" -> [chat] [chat-abt-buero] [chat-abt-ma] [chat-unread] [einsatzsteuerung] [ketten] [kraftstoff] [sonstige_antraege]
     "plan:week:"     -> les memes + 12 autres
   L ecriture de presence a l ouverture invalide ces requetes ; le badge se refait (src/modules/chat/hooks.js:81-87),
   refait `fadenIds` pour chaque fil, et chaque fil repasse par le `sGet("plan:week:"+tag)` du point 2.

4) CLEFS (PREFIXES SEULEMENT, aucun nom de personne)
   plan:index            x1
   plan:week:<tag>       x N (N = nombre de semaines distinctes portant un fil de chantier ; 11 dans le monde demande)
   plan:praesenz:<tag>   ecrite a l ouverture (declencheur, point 3)
   chat:konv:<id>        groupees depuis AUD-D20-G5-002 (sGetViele) — a ne pas re-imputer

5) CE QUE JE N AI PAS ENCORE PROUVE — RESERVE EXPLICITE, A NE PAS LIRE COMME UN RESULTAT
   « domaines zeilen » : cote CLIENT, `plan:*` n est enregistre NI dans D7_DOMAENEN (src/lib/umzug/d7Zeilen.js:24-40,
   clefs exactes state:*) NI dans U8_DOMAENEN (src/lib/umzug/u8Domaenen.js, clefs exactes state:*), et ne figure pas dans
   LIES_ZEILE_ZUSATZ (src/lib/liesZeile.js:38-42 : chat, dokumente, bestaetigungen). Avec CE registre, `liesZeileFuer`
   rend null pour plan:week: — donc PAS de porte kv_zeilen_lesen sur ces clefs, donc blob seul et non un couple.
   Deux lectures possibles, je ne tranche pas sans mesure :
     (a) le registre SERVEUR kv_zeilen_domaenen (migration 20261031530000) porte un domaine plan que le client ne declare
         pas — alors les couples sont bien sur plan:week: ;
     (b) les ~18 clefs a couple sont des chat:konv: et/ou des state:* d autres domaines, et plan:week: n ajoute que des
         blobs — la serie reste la meme et le point 2 reste le lieu, mais le compte des couples se repartit autrement.
   Rien dans ce que j ai lu ne permet de choisir. Je monte le banc instrumente (liesZeile.js get, clef + pile) pour
   trancher et je renvoie le releve ; si vous avez le relevé staging des clefs, il tranche plus vite que mon banc.

6) PISTE DE CORRECTIF (pour M6.socle-reseau, je ne code rien)
   Le chemin groupe existe deja : `sGetViele` / `zeilenLesenUmhuellen.getViele` (liesZeile.js:118-129, 60 clefs par aller).
   Le manque est en amont : `fragmenteVon` lit une semaine a la fois. Soit un pre-chargement par lot des `plan:week:` des
   fils (comme chatNachrichtenVorlesen le fait pour chat:konv:), soit une fenetre de regroupement (micro-tache) dans le
   `get` unitaire de liesZeile.js qui coalesce les clefs candidates en un seul kv_zeilen_lesen.

