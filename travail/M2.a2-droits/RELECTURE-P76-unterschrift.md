# Relecture P76 (P3, M3.lnp3) — signature et ses clés AUS — M2.a2-droits, 14.11
Objet : m3/t41c-ln-a-1114 @ceea07c9c5.
- src/lib/dokument/unterschrift.js : 2 lignes REMPLACÉES (l.48 l'import, l.360 la garde).
- lnL2Schalter.js : neuf, 5 clés AUS.
- ablage.js, objekt.js et postfach.js : touchés ; 5 fiches de clés et 1 banc.

## La garde (l.360), lue
`if (dokUnterschriftNachFreigabeAn() && /^LNW-/i.test(vorlage) && !letzteFreigabe(d) && art ∈ {ZEILE, FUNKTION}) return refus("freigabe_vor_unterschrift")`
- Elle ne fait qu'AJOUTER un refus, sous AN. AUS : `lesen` vaut false (carte absente, autre valeur ou lecteur qui jette), donc la fonction est identique à celle d'hier.
- Tous les chemins de signature passent par darfZoneUnterschreiben : unterschrift.js:597 (unterschreiben), MaDokument.jsx:369 et 377, kundenmodus.js:200, sakra-mappe.js:525 et 628, PhaseCSchirme.jsx:786. Aucun ne la contourne.
- Seuls le Mitarbeiter (zone ligne) et la Sakra (zone fonction) sont visés. Les zones Büro (PROFIL) et Kunde ne changent pas.
- Les deux autres clés qui retirent un geste (freigabe_je_fassung, annehmen_nach_zuordnung) sont AUS par défaut. Les deux clés qui allègent le Postfach (postfach_tafel, papier_pruefen) n'ouvrent rien à AUS : le banc a un cas AUS pour chacune des 5 clés.

## Bancs (piège v2)
- 113 bancs qui touchent unterschrift, ablage, postfach ou lnL2Schalter (git grep, puis filtre-transitif --propres) → **1361/1361**, tentatives sortantes : 0. Le banc P76 en fait partie.
- Sonde jetable, sur les cas hors banc :

| cas | résultat |
|---|---|
| AN, zone Sakra, sans Freigabe | freigabe_vor_unterschrift |
| AN, zone Kunde | pas ce refus (refus d'hier : kein_sakra…) |
| AN, LN déjà « gesendet », sans Freigabe | freigabe_vor_unterschrift |
| AN, vorlage en minuscules « lnw-fwd » | freigabe_vor_unterschrift |
| AN, v2 qui ne porte que la Freigabe de v1 | freigabe_vor_unterschrift (Freigabe par version) |
| AUS, ligne d'un LN « gesendet » | null (comme hier) |

## Remarques sans blocage
1. Le LN est reconnu par `/^LNW-/i`, alors que le même fichier a `istLnwVorlage`, qu'utilise la garde voisine `nicht_freigegeben`. La regex est plus large (LNW-SYSTEM, la casse, un modèle non identifié). Sous AN seulement, cela refuse donc un peu plus. Mieux : `istLnwVorlage`, ou le déclarer.
2. Sous AN, un LN déjà envoyé (gesendet / zurück) sans Freigabe ne se signe plus par le MA. La garde `nicht_freigegeben` exemptait ces deux états. C'est cohérent avec « seulement après Freigabe », mais à écrire dans la fiche de la clé.
3. lnL2Schalter.js (src/lib) importe `data/backendFlag.js`, un import lourd. Le lecteur pur `schalterKarte.schalterAn` (T40 B) suffit. Même remarque que pour P18.

## Verdict
**OUI.** La signature du MA n'est possible qu'après la Freigabe de la version, sous AN. À AUS, rien ne s'ouvre et rien ne change.
