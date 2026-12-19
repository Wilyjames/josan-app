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

**Profil** : jedes Profil, das „Tagesbericht · Stand“ sieht (Büro); nur der Zeitraum des Filters „Letzte 7 Tage“ ändert sich, keine Rechte.

**Rückweg** : clé absente ou ≠ "an" (commande « Zurück » ci-dessus) → le filtre d'hier, app identique. En base : rien n'est écrit (client seul, aucune migration) ; rien à défaire.

## Valeurs par défaut
Aucune valeur à régler (bornes des filtres fixes dans `src/modules/tagesbericht/erinnerung.js`).

**Empfehlung: an** — déjà « an » en prod (relevé `scripts/visuel-v2-1219/ist-prod-1219-0050.json`, 00:50Z). Complété le 19.12.2026 par K-FICHES (compte 3) : Rückweg absent (manifeste « ohne Rückweg »).
