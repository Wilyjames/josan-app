# Groupe 3 : constats (cloches côté client, Mein Zwilling par profil, Planspiel)

Périmètre : 17 fichiers, 6 040 lignes, tous lus en entier avec Read (registre `3.json`).
Module de paie importé par le périmètre et non ouvert : `src/modules/notifications/repository.js:32` importe `maByName` de `src/lib/lohn.js`, utilisé à `repository.js:2577` (`zuweisungIstNeuAufDerZelle`).

## (a) Types de notification que le client insère ou déclenche (dans mon périmètre)

Il n'y a qu'un seul chemin d'insertion côté client : `notificationsRepository.sende(n)` / `sendeAlle(liste)` (`repository.js:2121-2218`). Ce chemin sert les quelque 116 fichiers émetteurs du dépôt. Un grep compte environ 400 valeurs `typ:` distinctes dans `src`, mais elles sont hors de mon périmètre et je ne les ai pas listées.

Selon le backend actif :
- **tables** : RPC `glocke_senden(p_liste)` (`repository.js:1553`), puis copie dans le KV `state:notifv2` (`kv.sende`, `repository.js:898`), sauf sous `kvAus`. Le serveur pousse lui-même.
- **kv** : écriture de `state:notifv2`, puis `spiegleNotifTabelle` si `dualSchreiben()` est vrai, sinon `pushSpiegeln`. Ces deux fonctions appellent l'Edge `notify` (`repository.js:2157-2158`, `2500-2543`).
- **demo** : écriture en mémoire seulement.

| typ exact | fichier:ligne | déclencheur | destinataires (`an`) | push |
|---|---|---|---|---|
| `postfach_eingang` | `repository.js:2423-2439` (`postfachEingangNotif`) | une pièce arrive au Baustellen-Postfach ; id `postfach-eingang:<baustelleKey>:<fileId>` | `dispo:einsatzleiter` (profil) | oui si la chaîne push est installée : `dispo:.+` passe `PUSH_ADRESSE` (`repository.js:2477`) ; en tables, c'est le serveur qui pousse |
| `schicht_uhrzeit_geaendert` | `uhrzeitGlocke.js:17-33` | l'heure d'une Schicht change ; id `schicht-uhrzeit:<maId>:<weekTag>:b<block>:t<tag>:<neu>` | `ma:<maId>` (compte du Mitarbeiter) | oui (`ma:.+`) |
| `baustellen_hinweis` | `logic.js:536-584` (`hinweiseZuNotifications`) | dérivée À LA LECTURE de `state:hinweise`, jamais insérée ; id `hinweis:<wi>_<block>` | sans `an` ; ajoutée aux Dispo dont `ansichtenVon` contient `plan` (`repository.js:483`, `1258`) | non |
| `push_probe` | `repository.js:1685-1691` (RPC `push_probe_anfordern`) | geste « tester l'appareil » | l'appareil du compte | oui (c'est le but) ; exclue de la cloche (`repository.js:1272`, `glockeZeilen.js:80`) |
| typs du seed démo (`schicht_kritisch`, `bestaetigung_offen`, `antrag_krank`, `ln_eskalation`, `tankbeleg_fehlt`, `whatsapp_rueckmeldung`, `dokument_ablauf`, `nachricht`, `plan_import`, `rechnung_bezahlt`, `material_bestand_niedrig`, `material_rueckgabe_faellig`, `schicht_zuweisung`, `schicht_aenderung`, `anschlag`, `ln_abgelehnt`, `lohn_verfuegbar`, `beleg_fehlt`) | `repository.js:95-186`, écrits par `seedeDemoNotifications` (`repository.js:205-210`) | bouton « Demo laden » ou mode DEMO | `dispo`, `dispo:lnb`, `dispo:kraftstoff`, `dispo:lohn`, `dispo:material`, `ma:*`, `ma:<id>` | non (`sSet` direct, sans `sende`) |

Gestes qui retirent des cloches (pas d'insertion) :
- `schichtGlockenErledigen` (`repository.js:2308-2332`) retire les `SCHICHT_ANTWORT_TYPEN`.
- `mitarbeiterEntfernt` (`repository.js:2100`) retire tout ce qui porte `an === "ma:<id>"`.
- `raeumeAuf` (`repository.js:2071`) est la sortie des sentinelles.

Avec `zwilling:katalog_ueberall_1213` sur AN, `ueberall.js:150-203` détourne `sende`/`sendeAlle` : une cloche adressée à `dispo` ou `dispo:<p>` part vers les comptes (`konto:<uuid>`, profil principal) ou les profils que donne la RPC `zwilling_glocke_ziele`.

Les avertissements de destinataire de `pruefeEmpfaenger` (`repository.js:1753-1770`) restent des warn console. Le seul refus vient de `zielFehler` (E1, `repository.js:2123`).

## (b) Comment la Glocke affiche

Chaîne de lecture :
1. `glockeAbfrage(who)` (`hooks.js:138-154`) avec la clé de cache `["notifications", notifKey(who)]` (`repository.js:84-87`).
2. `queryFn` appelle `notificationsRepository.list(who)`, qui est habillé deux fois :
   - `signalEinmalAnbringen` (`repository.js:2219`) applique `einmalFalten` quand `netz:signal_einmal_1204` est sur AN.
   - La façade `_notificationsRepositoryRoh.list` (`repository.js:1956-1960`) applique `faecherZusammenfassen`, pour master seulement.
3. Le backend filtre les destinataires : `wirdGeliefert` + `nochGeplant` (`logic.js:195-201`, `repository.js:478`, `1255`).
4. `select: glockeSelect(who)` (`hooks.js:144`, `glockeNoetig.js:164-176`) applique `alsGelesenVorStichtag`, puis `glockeNoetig` si `glocke:noetig_1208` est sur AN (master, chefin, teamleiter).
5. `useNotifications` renvoie `list = erinnerungMarkieren(q.data, who)` (`hooks.js:187`).

Regroupements :
- `gruppiere` → `{zuErledigen, infos}` (`logic.js:250-256`), selon `istOffen` : kritisch sans accusé, wichtig non lue.
- Replis éventaillés chez l'Admin (`repository.js:2352-2419`).
- `signal_einmal` : une ligne par signal et par objet.
- `tagesBuendel` (`n3:q2_reste_1213`, `tagesBuendel1213.js`) : même typ et même titre le même jour de Berlin, jamais pour une kritisch, appliqué section par section (`buendelnAbschnitte`, l.161), avec `zaehleBuendel` pour la pastille.

Son :
- Aucune occurrence de `new Audio` / `.play(` / `vibrate` dans `src/modules/notifications`.
- Le « son » vient du push système. En mode tables, c'est le serveur qui l'envoie (`push-dispatch`). En mode kv, c'est l'Edge `notify` appelée par `pushSpiegeln` (`repository.js:2500-2508`), seulement pour les adresses `ma:` / `konto:` / `dispo:<p>` (le `dispo` seul est exclu) et seulement si une clé VAPID et la chaîne push sont présentes.
- Un push reçu pendant que l'app est ouverte relit la cloche (`hooks.js:94-96`).
- La carte « nouvelle notification » (`ankunft.js`) est hors périmètre.

Lu / non lu :
- `gelesen_am`. En KV, il est tenu par profil dans `state:notifstatus[nsVon(who)][id] = {g, b, a, ag}` (`repository.js:409-418`), puis appliqué par `wendeStatusAn` (`logic.js:588-601`).
- En tables, `notification_gelesen(profil, gelesen_am)` est lu par `gelesenFuer` (`repository.js:1207-1213`) et écrit par la RPC `glocke_lesestand` (`repository.js:1322-1352`).
- Le badge vient de `zaehleUngelesen` (`logic.js:471-475`).

`signal_einmal` : voir C.4 plus bas.

`tagesBuendel` : il ne fait que de l'affichage (module pur). Les membres restent intacts.

Heures :
- `uhrzeitGlocke.js` n'affiche rien. C'est le constructeur de l'avis « Uhrzeit geändert », `wichtig`, adressé à `ma:<id>`.
- Les heures affichées viennent de `relZeit` / `relFrist` (`logic.js:498-529`) et de `buendelTagWort` (jour de Berlin).

Forme d'une ligne (`zeileAlsMeldung`, `repository.js:1214-1232`) :

```
{ ...daten (à plat), id: quelle_id, an, typ, prioritaet: 'info'|'wichtig'|'kritisch'|'hoch',
  titel, text, ziel: {view|tab,...}|null, deadline, created_at, gelesen_am (du profil), bestaetigt_am,
  abgelehnt_am?, ablehnung_grund?, sichtbarAb? }
```

Le KV a la même forme, avec un id `nx-…` quand il est aléatoire.

### Point d'accroche le plus petit pour un canal par type (sofort / digest / still), sans App.jsx ni AssistentFrage.jsx

Habiller `list` au même endroit que `signal_einmal`, à `repository.js:2219`. Le mieux est une ligne ajoutée en fin de fichier pour ne décaler aucune ligne, sur le modèle `kanalAnbringen(_notificationsRepositoryRoh, schalterKarteAn)` :
- Clé AUS : `return liste.call(this, who)`, donc identique à l'octet (même schéma que `signalEinmal.js:297-305`).
- Clé AN :
  - chaque ligne reçoit `kanal` d'après son `typ` (source unique) ;
  - les lignes `digest` du même jour sont repliées en une seule par `tagesBuendeln` / `buendelSchluessel` (`tagesBuendel1213.js:78-151`) ;
  - les lignes `still` reçoivent `still: true`, que l'arrivée et le son (`ankunft.js`, hors périmètre) liront.

Alternative limitée à la requête de la cloche : composer le `select` à `hooks.js:144` ou dans `glockeSelect` (`glockeNoetig.js:164-176`). Cette option ne couvre pas les autres lecteurs de `list` (coque Dispo, Komm), qui passent quand même par `glockeAbfrage`.

Pour le PUSH réel, `still` et `digest` doivent être décidés côté serveur (`push-dispatch`) ou à l'envoi : `pushSpiegeln`, `repository.js:2500-2503`, juste après `istPushAdresse`. Le client ne retient pas un push en mode tables.

## (c) Mein Zwilling par profil

- La lecture se fait à `MeinZwilling.jsx:74` (`holen`). La prop `lesen` est prioritaire. Sinon, avec `schlangeSchirmeAn()` (clés `zwilling:q2_konzept_1213` + `zwilling:ein_zustand_1213`), l'écran appelle `meinZwillingProfilLesen(tagesberichtRepository)` (`meinZwillingProfil.js:40-44`, RPC `zwilling_mein_zwilling_profil_lesen`, repli sur `tagesbericht_mein_zwilling_lesen` pour les codes 55000/42883/PGRST202). Sinon, `tagesberichtRepository.meinZwillingLesen()`.
- Les signaux arrivent dans `daten.signale` (`[{typ, funktion}]`), filtrés AU SERVEUR. Le client ne filtre rien : `profilAntwort` (`meinZwillingProfil.js:34-37`) ne touche que la Vertretung. Le texte vient de `VORRAT_STANDARD` (`MeinZwilling.jsx:42-43`) et l'affichage se fait aux lignes 227-237 (ou 154/157/161 pour Fokus, D1 et Premium).
- Aucune cloche ni aucun push n'est produit par cet écran.
- Le profil de la personne vient de `verlaufAkteur().drole` (`MeinZwilling.jsx:45-50`).

Point d'accroche pour une source unique de signaux par profil : `profilAntwort` dans `meinZwillingProfil.js:34-37`. On y remplace ou fusionne `r.signale` par la source filtrée sur le profil, sous la clé. Comme ce chemin n'est pris qu'avec `schlangeSchirmeAn()`, il faut aussi envelopper le `holen` de `MeinZwilling.jsx:74` : `.then((r) => cleAn ? signaleAusQuelle(r, ich.drole) : r)`. Avec la clé AUS, le `holen` d'hier est rendu tel quel, à l'octet. Le Planspiel relit la même lecture (`quellen.js:34`), donc il hérite du changement.

## (d) Comment le Planspiel lit les signaux

- **`lesen/signale.js`** :
  - `lesenSignale(quellen, {profil, heute})` (l.371). Le plan n'est pris que si `qs.signalPlan` est un tableau non vide dont les entrées ont `typ` (chaîne) et `profile` (tableau) (l.396). Sinon, le lecteur prend les 46 `REGEL_ANKER` avec la distribution du catalogue ou du Zielschirm (`signalEintrag`, l.165-226).
  - Forme exacte attendue par `planEintrag` (l.339-367) : `{ typ: string, name?: string, profile: string[], kanal: "sofort"|"digest"|"still", wann: string, ablauf?: "<ablaufId>#<nr>"|"*" }`.
  - `profile` mélange des profils `BUERO` et des mots spéciaux `mitarbeiter` / `traeger` / `auftraggeber`. Avec `traeger`, le lecteur résout le porteur du pas `ablauf` dans `profilVerteilung` (`traegerVon`, l.331-337).
  - `kanal` est rendu par `KANAL_WORT` (l.327). `wann` est concaténé suivi d'un point.
- **`host/quellenLeser.js:111-118`** : `signalPlan: V2_1216.signale` n'est passé que sous `concept:ablaeufe_v2_1216` (`ablaeufeV2An`). Or `ablaeufeV2_1216.gen.json` n'a pas de clé `signale` (vérifié avec `node` : `_quelle, version, format, dissectionen, codes, ablaeufe, nicht_anwendbar, automatisch, hinweise`). `signalPlan` vaut donc `undefined`, le spread pose `signalPlan: undefined` et le lecteur retombe sans rien signaler sur `REGEL_ANKER`.
- **`host/schalter.js`** : déclare seulement `concept:planspiel_1215` et `concept:ablaeufe_v2_1216`. Il n'y a aucune clé `concept:signale_v2_1216`.
- **`host/quellen.js`** : `quellenLesen` lit la carte (`readFromKarte`, l.49) et la passe à `quellenFuer` sous le nom `karte`.

Point d'accroche pour `concept:signale_v2_1216` :
1. Déclarer la clé à `schalter.js` après la l.30 : `SIGNALE_V2_SCHALTER` + `signaleV2An(karte)`, même forme que `ablaeufeV2An`.
2. Dans `quellenLeser.js:117-118`, remplacer la condition par `...(signaleV2An(karte) && Array.isArray(SOURCE) && SOURCE.length ? { signalPlan: SOURCE } : {})`, où `SOURCE` est la source unique de signaux sous la forme `{typ, name, profile, kanal, wann, ablauf}`.
3. Si on la met dans `ablaeufeV2_1216.gen.json` sous `signale`, la ligne actuelle fonctionne telle quelle.

Clé AUS : pas de `signalPlan`, donc la sortie d'hier à l'octet (l.397).

## Vérification des défauts

| Défaut | Verdict | Preuve |
|---|---|---|
| **C.4** « signal_einmal replie seulement l'affichage » | **VRAI pour l'émission, PARTIEL pour les gestes** | `repository.js:2219` applique `signalEinmalAnbringen` au dépôt. `signalEinmal.js:297-322` (hors périmètre, lu pour la preuve) ne remplace que `list` (repli `einmalFalten`) et les gestes `markGelesen`, `bestaetigen` et `ablehnen`, qui sont propagés aux sœurs. `sende` et `sendeAlle` ne sont PAS touchés : chaque cloche reste insérée (`glocke_senden` / `state:notifv2`), et chacune pousse sur le téléphone (`pushSpiegeln`, `repository.js:2500` ; serveur en tables). Le pli est purement de lecture : « un fait = une sonnerie » n'est pas tenu côté push. |
| **C.5** destinataires | **PARTIEL** | (1) Filtre de lecture correct et strict dans `passtZuWho` / `wirdGeliefert` (`logic.js:130-141`, `195-201`) : `konto:` seulement pour son `kontoId` ; master reçoit TOUTE adresse `dispo:*` valide (`logic.js:137`), d'où les replis `faecherZusammenfassen` et `glockeNoetig` ; `lohn` ne voit pas les `DISPO_AUFGABE_TYPEN` (`logic.js:201`). (2) À l'envoi, une adresse inconnue n'est qu'un `console.warn` (`repository.js:1753-1770`) : l'avis est écrit et atteint personne, ou il est classé `ohne_empfaenger` par le serveur. (3) `dispo` seul est exclu du push (`repository.js:2477`). (4) Sous `katalog_ueberall`, l'adresse est réécrite en `konto:<uuid>` (profil principal) ou en `dispo:<p>` (`ueberall.js:82-105`) ; hors backend tables, une cloche à plusieurs adresses garde l'adresse d'hier (`mehrere=false`, l.103). (5) Le commentaire `repository.js:2441-2451` dit que l'Edge `notify` ne route pas `konto:`. Ce commentaire est peut-être dépassé : je ne l'ai pas vérifié, `supabase/functions` est hors périmètre. |

Autres constats :
- `quellenLeser.js:118` : `V2_1216.signale` est inexistant, ce qui donne un repli silencieux. C'est un bug, détaillé en (d).
- `zaehleUngelesen` (`logic.js:473`) compare `prioritaet === "kritisch"` sans `prioNorm`, contrairement à `istOffen`. C'est sans effet aujourd'hui (`hoch` correspond à `wichtig`).
- `glockeZeilen.js:89` (`offeneIds`) lit `gelesen_am` au niveau de la ligne (compte), pas le Lesestand par profil. C'est voulu (audit D1).
