# tagesbericht:stand_monat_erster_1201 — « Tagesbericht · Stand » : Dieser Monat le 1er

**Pourquoi.** Le filtre « Dieser Monat » couvre du 1er à aujourd'hui, et le serveur ne compte que jusqu'à hier. Le 1er du mois, il ne reste donc AUCUN jour dû : tout le monde apparaît « Auf dem Laufenden », même quelqu'un qui n'a rien saisi depuis des jours. C'est le même défaut que « Diese Woche » un lundi (corrigé par `tagesbericht:stand_letzte_7_tage_1201`). Connu depuis le 30.11.

**Ce que fait la clé (client seul, aucune migration).**
| Valeur | Effet |
|---|---|
| absente / autre que `"an"` | comme hier : « Dieser Monat » = du 1er du mois d'aujourd'hui à aujourd'hui |
| `"an"` | le filtre prend le mois d'HIER. Le 1er : le mois précédent entier (du 1er du mois précédent à aujourd'hui, le serveur compte jusqu'à hier), libellé « Letzter Monat ». Du 2 à la fin du mois : identique à hier. « Diese Woche » / « Letzte 7 Tage » et « Letzte 30 Tage » sont inchangés. |

Rien ne change côté serveur (`tagesbericht_stand`, `tagesbericht_soll_tage`) ni côté rappels. Indépendante de `tagesbericht:stand_letzte_7_tage_1201` (les deux peuvent être AN ensemble).

**Allumer.** `update public.app_config set value = value || '{"tagesbericht:stand_monat_erster_1201":"an"}'::jsonb where key = 'read_from';`
**Zurück.** `update public.app_config set value = value - 'tagesbericht:stand_monat_erster_1201' where key = 'read_from';`

**Bancs.** `src/modules/tagesbericht/__tests__/stand-monat-erster.test.js` ; stand-letzte-7-tage, erfassungs-stand et design3b-ecrans inchangés.

**Profil** : jedes Profil, das „Tagesbericht · Stand“ sieht (Büro); nur der Zeitraum des Filters „Dieser Monat“ am 1. ändert sich, keine Rechte.

**Rückweg** : clé absente ou ≠ "an" (commande « Zurück » ci-dessus) → le filtre d'hier, app identique. En base : rien n'est écrit (client seul, aucune migration) ; rien à défaire.

## Valeurs par défaut
Aucune valeur à régler (bornes des filtres fixes dans `src/modules/tagesbericht/erinnerung.js`).

**Empfehlung: an** — déjà « an » en prod (relevé `scripts/visuel-v2-1219/ist-prod-1219-0050.json`, 00:50Z). Complété le 19.12.2026 par K-FICHES (compte 3) : Rückweg absent (manifeste « ohne Rückweg »).
