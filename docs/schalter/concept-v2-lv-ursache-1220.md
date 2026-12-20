# concept:v2_lv_ursache_1220 — Entscheidungen: LV-Alarme einer Ursache als ein Fall, mit Reichweite (Konzept §4.2, Zeile [T12])

**Clé** : `read_from["concept:v2_lv_ursache_1220"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration, aucun serveur.
Lue par `src/hooks/useC2Quellen.js` (`lvUrsacheAn(readFromKarte())`) ; moteur pur `src/lib/lvUrsache1220.js` (`lvUrsachen`), hors de v2/ car le hook ne peut pas importer v2/.
Il faut AUSSI ce qui fait déjà venir les alarmes LV dans la file : `entscheidungen:lv_alarm` (AN en prod) et le droit d'écrire `projekte`
(comme hier, `lvDarf`) ; `business:lv_verbrauch_alarm_1213` (AN en prod) y ajoute la consommation.

**Profil** : wer die LV-Alarme in der Entscheidungs-Liste sieht — Projektmanager (Besitzer der Regel `lv_alarm`) und Geschäftsführung.
Rechte unverändert. Ein Mitarbeiter sieht nichts. Kein Betrag, kein Name.

**Rückweg** : clé absente, illisible ou ≠ "an" → le hook appelle `lvAlarmQuelle` comme hier : les faits de la file sont ceux d'hier, à l'octet
(banc ②, `toEqual` sur la même entrée). Rien n'est écrit : retirer la clé suffit ; les faits groupés se ferment d'eux-mêmes (règle de la file).

## Pourquoi (concept §4.2, ligne [T12] « Surveillance des positions LV et des obligations »)
« Rapprocher les alertes d'une même cause et en mesurer la portée sur les engagements. » Aujourd'hui un même Los peut faire DEUX faits
(alarme de facturation `lv-alarm:` et alarme de consommation `lv-verbrauch:`), et le total du projet un troisième, alors qu'il n'y a
qu'une cause : le LV de ce Los qui s'épuise.

## Ce que fait la clé AN
- **Une cause = un Los** : ses alarmes (Abrechnung, Verbrauch) deviennent UN fait `lv-ursache:<projet>:<Los>`, nommé comme hier
  (« <Projekt> · Los <Nr> »).
- **La portée** : le total du projet qui sonne aussi (« Gesamtsumme ») n'est plus un fait à part, il est nommé dans `betroffen` de chaque
  Los du projet ; `grund` dit « Eine Ursache: das LV dieses Loses · n Alarme zusammengeführt (Abrechnung, Verbrauch, Gesamtsumme) ·
  k von N Losen des Projekts im Alarm ». Projets non lus → « Lose des Projekts: nicht gelesen », jamais 0.
- Le total seul (aucun Los du projet ne sonne) reste un fait : `lv-ursache:<projet>:gesamt`.
- Aucune alarme n'est perdue : une forme d'id inconnue reste un fait à part, comme hier. Les textes des cloches (restes chiffrés) ne sont
  jamais lus ; les titres n'ont pas de montant.

## Standardwerte
Aucun réglage. Destinataires d'une cloche (projektmanager, chefin) : une seule entrée par alarme, comme `lvAlarmQuelle`.

## Bancs (UTC et Europe/Berlin, bank-wache, 1 worker)
`src/lib/__tests__/lv-ursache-1220.test.js` : ① la clé ; ② AUS = `lvAlarmQuelle` d'hier (toEqual) et le hook
appelle le chemin d'hier ; ③ AN : Abrechnung + Verbrauch d'un Los = 1 fait, total rattaché, portée k/N, « nicht gelesen » sans projets,
total seul, id inconnu gardé ; ④ préfixes = ceux de projekte/ ; ⑤ pureté (aucun import), aucun montant.
Pas de capture : la file ne change que de contenu (même écran), et sous la garde l'assemblage Chromium est un bouchon (déclaré).

Lohn/Projekte : manuell, auf Wunsch des Chefs (ce lot ne change ni droit ni montant ; il regroupe des faits déjà montrés).
