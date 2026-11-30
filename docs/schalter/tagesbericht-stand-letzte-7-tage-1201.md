# tagesbericht:stand_letzte_7_tage_1201 — « Tagesbericht · Stand » : Letzte 7 Tage

**Pourquoi.** Le filtre par défaut « Diese Woche » couvre lundi → aujourd'hui, et le serveur ne compte que jusqu'à hier. Un lundi, il ne reste donc AUCUN jour dû : tout le monde apparaît « Auf dem Laufenden », même quelqu'un dont le dernier rapport date de jeudi. Le vendredi manquant est caché. Constaté par la propriétaire le 30.11.

**Ce que fait la clé (client seul, aucune migration).**
| Valeur | Effet |
|---|---|
| absente / autre que `"an"` | comme hier : « Diese Woche » (depuis lundi) |
| `"an"` | le premier filtre devient « Letzte 7 Tage » (aujourd'hui − 7 → aujourd'hui ; le serveur compte jusqu'à hier). « Dieser Monat » et « Letzte 30 Tage » sont inchangés. |

Rien ne change côté serveur (`tagesbericht_stand`, `tagesbericht_soll_tage`) ni côté rappels. Le 1er du mois, « Dieser Monat » a le même effet que « Diese Woche » un lundi ; c'est connu et non traité ici.

**Allumer.** `update public.app_config set value = value || '{"tagesbericht:stand_letzte_7_tage_1201":"an"}'::jsonb where key = 'read_from';`
**Zurück.** `update public.app_config set value = value - 'tagesbericht:stand_letzte_7_tage_1201' where key = 'read_from';`

**Bancs.** `src/modules/tagesbericht/__tests__/stand-letzte-7-tage.test.js` ; erfassungs-stand inchangé.
