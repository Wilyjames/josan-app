# RAPPORT A.t37 — T37 « Temps de travail (ArbZG) bloquant à l'écriture du plan »

Branche `a/t37-1112`, base prod 33a @bcf6e6d236.

## Fait
- `src/lib/arbzgSchreiben.js` (neuf, voisin d'arbzg.js) : `arbzgSchreibPruefung` (pure) appelle
  `arbzgPruefung` (torAktiv) pour chaque (personne, jour) que le geste CHANGE ; refus si un constat est
  `verweigert` (> 10 h / jour, < 11 h de repos). La moyenne 8–10 h et la nuit (« nicht bewertet ») ne
  refusent pas : une question sans réponse reste un avertissement (texte d'arbzg.js).
  `arbzgSchreibTor` : AUS → `null` sans juger ; AN → motif du refus, ou passage si une exception GF
  vormerkt (`arbzgAusnahmeVormerken`) est validée par `arbzgAusnahme` ; elle est alors tracée au journal
  (`logEreignis`, aktion `arbzg_ausnahme`, domaine planung, motif, base légale, règles).
- `src/data/repositories/planung.js:847` : REMPLACEMENT de la ligne `const vorher = planBasis(tag);` dans
  `wocheAblage.ablegen` (même ligne + l'appel de la porte). Aucune ligne insérée, `wc -l` inchangé.
  Pourquoi là et pas `wocheSchreiben` : `writeWeek` (l.909) n'y passe pas ; `ablegen` est le point commun
  de toute écriture de la semaine (KV, dual, tables).
- Serveur : migration `20261112402110_t37_arbzg_streng.sql` (numéro attribué, travail/NUMEROS.md) :
  table-trace `arbzg_ausnahmen` (RLS, lecture seule), `arbzg_streng_an()`, `arbzg_tag_befund`,
  déclencheurs DIFFÉRÉS sur `zuweisungen` (insert/update personne) et `schichten` (datum/von/bis/status),
  `arbzg_ausnahme_setzen` (drole `chefin` seul). Aucun DELETE, aucune fonction qui retire une trace.
- Interrupteur : `read_from["planung:arbzg_streng"] = "an"`, Standard AUS, client et serveur.

## Décisions (Wilfrid absent)
- Wortlaut (08.10, l.8534) avait annulé « la porte ArbZG à l'écriture du plan » ; T37 est validé par le
  propriétaire le 12.11 07:30Z, ordre postérieur : il l'emporte, et tout reste derrière AUS.
- « Exception GF » = drole `chefin` seule (ni master ni teamleiter) : texte de T37, et `arbzgAusnahme`
  laisse le droit à la porte qui écrit.
- Une infraction DÉJÀ présente que le geste ne touche pas ne bloque pas l'écriture d'un autre Kasten
  (client : comparaison avec `planBasis` ; serveur : déclencheurs sur les seules lignes changées).

## Bancs (env -u VITE_SUPABASE_*)
- `src/lib/__tests__/t37-arbzg-schreiben.test.js` : 13/13 vert avec ; SANS la ligne 847 : 3 rouges
  (① 12 h refusé, ② exception GF tracée, ④ ligne) — ③ AUS est vert des deux côtés, par nature (AUS = hier).
- `src/lib/__tests__/t37-arbzg-streng-server-pglite.test.js` : 7/7 ; le rouge sans le fichier est DANS le
  banc (base sans la migration : 12 h écrites, `arbzg_ausnahme_setzen` absente) ; rejoué ×2.
- Voisins : voir RENDU (lecteurs de planung.js, arbzg, sentinelles de migrations).

## Reste (nommé)
- Aucun écran ne pose encore l'exception (`arbzgAusnahmeVormerken` / RPC) ni n'affiche le refus autrement
  que par le message d'erreur d'écriture : App.jsx n'est pas à moi → FAUTE à A.chef-uniques si voulu.
- En mode tables, l'exception client n'appelle pas `arbzg_ausnahme_setzen` : la GF doit la poser côté
  serveur aussi (écran à venir). Tant que AUS, sans effet.
- Le serveur compte la durée brute (sans pause), comme `arbzgMessung`.

## POINT D'ARRÊT
en cours — voisins en jeu.
