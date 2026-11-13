# Interrupteur `lohn:bestaetigt_ein_richter` — un seul juge de « bestätigt » (planning et paie) · DÉFAUT 1, gestes É4 ET É1

**Position : AUS. Elle reste éteinte jusqu'à la décision de M1** (allumage classe C, lot C6 « montants de paie », n°209).
Cette fiche REMPLACE les deux précédentes (celle du 36 sur É4, celle de ba-01 sur É1, m1/ba-01-fiches-1112) :
la même clé commande DEUX gestes, et les deux existent dans le train 37. Rédigée par M2.s-lohn04 le 13.11, sur le code du 37.

`app_config.read_from["lohn:bestaetigt_ein_richter"] = "an"` : allumé, lu à chaque calcul. Absent, autre valeur, carte
illisible : AUS. Pas de variable de build. Aucune migration, aucun droit retiré, rien d'écrit par l'interrupteur.

## Les deux juges
- Planning : la porte TOR, `src/lib/woche.js` `torBestaetigt` (cartes conf/conf2 NORMALISÉES par `schluesselKarteNormalisieren`).
  Elle décide `wirk` : le Wochenplan, le LN, la Tank-Anfrage, et la paie quand Konditionen « nur bestätigt » = aus.
- Paie : `src/modules/lohn/logic.js` `zaehltMit`, qui relit `statusMapAlle` → `wochenStatus` / `statusFuer` quand
  Konditionen « nur bestätigt » = an (le défaut).

## Geste É4 — côté PAIE (`src/modules/lohn/bestaetigtRichter.js` `confKartenDerPaie`, lu par `statusMapAlle`) — déjà dans la prod 36
AN : la paie lit les cartes NORMALISÉES, comme la porte. Une confirmation rangée sous une clé à l'ancienne graphie
(avant le n°345, p. ex. majuscules) est enfin comptée.
- **Qui perd quoi : personne.** Un MA dont la Schicht était confirmée sous l'ancienne clé GAGNE cette Schicht.
- Montant fictif (banc `src/__tests__/allumage-c6/c6-preuve-avant-apres.test.js`) : Schicht 07:00–16:00, 15 €/h —
  **AUS 0,00 € → AN 123,75 € (+123,75 €)** ; témoin (clé d'aujourd'hui) 123,75 € = 123,75 €.

## Geste É1 — côté PLANNING (`src/lib/woche.js` `torBestaetigt`) — entre au 37 par le wagon paie (a/ba11-e1-1111 @f64f2b9738 sur m2/s-lohn04-paie-1113)
AN : la porte refuse une confirmation dont `aktuelleVersion` ≠ `v`, comme `statusFuer` (bestaetigung/logic.js l.214).
La source est branchée : `bestaetigtRichter.js` appelle `bestaetigtEinRichterQuelleSetzen((k) => schalterAn(k) === true)` au
chargement du module lohn. (La réserve « source à brancher » de la fiche ba-01 est levée.)
- **Qui perd quoi :** le MA dont une confirmation porte `aktuelleVersion` ≠ `v`. Sa Schicht sort du planning, du LN et de la
  Tank-Anfrage ; et de sa PAIE seulement si Konditionen « nur bestätigt » = aus (avec « an », la paie la refusait déjà).
  Une heure changée seule ne compte pas comme autre version (R34 B5, `gleicherFingerprint`).
- **Aujourd'hui, aucun code n'écrit `aktuelleVersion`** (seul `bestaetigung/logic.js` la relit) : l'effet attendu en données
  réelles est NUL, sauf entrées anciennes. À compter avant d'allumer (point 2 ci-dessous).
- Montant fictif (banc `src/__tests__/allumage-c6/c6-e1-montant.test.js`, branche paie) : même Schicht —
  « nur bestätigt » = aus : **AUS 123,75 € → AN 0,00 € (−123,75 €)** ; « nur bestätigt » = an : 0,00 € → 0,00 € ;
  témoin (`aktuelleVersion` = `v`) : 123,75 € dans les quatre cas.

## Ce que voit qui
- lohn et admin (master) : Lohn-Monat (`lohnmonat`, `lohnauto`). L'écart restant est NOMMÉ au Prüfassistent, dans les deux
  positions (« ⚖ N Schichten im Plan bestätigt, im Lohn nicht gezählt », `data-anker="lohn-pa-zwei-richter"`).
- Planung / Einsatzleitung : le Wochenplan (É1 change « bestätigt » en « nicht bestätigt » pour ces Schichten).
- MA : aucun montant dans l'app ; É1 : sa Schicht apparaît « nicht bestätigt » (il peut la reconfirmer).

## Avant d'allumer (lecture seule, requêtes AGRÉGÉES, aucun nom)
1. É4 : compter les clés de state:conf / state:conf2 que `schluesselKarteNormalisieren` change (mois ouvert).
2. É1 : compter les entrées conf2 qui portent `aktuelleVersion`, et parmi elles celles où `aktuelleVersion` ≠ `v`.
3. Lire Konditionen « nur bestätigt » (si « aus » : É1 touche la paie, voir le montant ci-dessus).
4. Aucun mois clos n'est recalculé. Le wagon paie (É1) doit être POSÉ avant l'allumage, sinon seul É4 agit.

## Allumer et revenir (M1 seul, staging puis prod, sonde avant et après, err24)
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"lohn:bestaetigt_ein_richter":"an"}' where key = 'read_from';   -- AN
update public.app_config set value = value - 'lohn:bestaetigt_ein_richter' where key = 'read_from';                                -- retour AUS, immédiat
```
Registre : la ligne de la clé dans `src/lib/echtzeitKarte.js` (générée par `node scripts/echtzeit-karte.mjs`).

## Bancs
- `src/modules/lohn/__tests__/bestaetigt-zwei-richter-1112.test.js` : témoins, É1–É3 figés, É4 AUS/AN, compteur.
- `src/lib/__tests__/ba11-e1-aktuelle-version-ein-richter.test.js` (wagon paie) : É1 ① à ⑤, 6/6.
- `src/__tests__/allumage-c6/c6-preuve-avant-apres.test.js` (É4 en euros) et `c6-e1-montant.test.js` (É1 en euros, wagon paie).
