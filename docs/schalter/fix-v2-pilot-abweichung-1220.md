# fix:v2_pilot_abweichung_1220 — V2 · Pilot: eine einzige Korrekturregel (concept 17.4)

**Profil** : kein Bildschirm, kein eigenes Recht (Motor `src/modules/v2/pilot/pilot1218.js`) ; der Bildschirm „Pilot“ bleibt AUS, keine Zeile im Plan (Schlüssel `fix:`).

**Livrée : AUS.** Clé `read_from["fix:v2_pilot_abweichung_1220"] = "an"`, client seulement. Lue par `abweichungAn` (pilot1218.js).

**Rückweg** : clé absente ou ≠ "an" → `abweichungPruefen` et `passageEntscheiden` rendent exactement la sortie d'af681c95c5 (banc `src/modules/v2/pilot/__tests__/pilot-abweichung-1220.test.js` ①, toEqual). Rien n'est écrit, aucune migration.

## Ce que la clé AN fait (concept 17.4 : « Rejouer chaque correction avec le cas qui l'a révélée »)

Une correction (motifs `daten`, `regel`, `loesung`, `erklaerung`) n'est fermée que si le rejeu VERT porte sur le cas qui a révélé la différence (`ausloeser` de la fiche). Un rejeu vert sur un autre cas ne ferme plus la fiche : état « anderer fall », raison nommée, et `passageEntscheiden` compte la différence comme non expliquée. Sans `ausloeser` dans la fiche : règle d'hier. Rouge ou absent : inchangé.

Écart déclaré : `abweichungAnlegen` (plan.js) n'est pas modifiée ; elle reçoit déjà le cas de rejeu (`fall`) et ne connaît pas l'`ausloeser`.

Aucun montant, aucun nom, aucun motif d'absence.
