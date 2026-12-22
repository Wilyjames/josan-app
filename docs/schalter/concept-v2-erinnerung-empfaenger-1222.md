# concept:v2_erinnerung_empfaenger_1222 — V2 · jede Erinnerung beim richtigen Empfänger (Konzept §4.1, Zeile « Terrain »)

**Clé** : `read_from["concept:v2_erinnerung_empfaenger_1222"] = "an"` — **livrée AUS** (absente). Serveur seulement (`public.v2_erinnerung_empfaenger_an()`,
migration `20261222160000_v2_erinnerung_empfaenger_1222.sql`), appelée par le Takt existant `autopilot_terrain_1214_takt()` : aucun pg_cron neuf.

**Profil** : kein eigener Bildschirm — die Glocke von Mitarbeiter, Sakra, Einsatzleitung und den Profilen, die Anforderungen stellen: eine Erinnerung, die niemanden mehr betrifft, verschwindet; ist der Empfänger nicht da, bekommt sie seine Vertretung.

**Rückweg** : clé ≠ « an » → le Takt rend la même valeur qu'hier et rien d'autre n'est lu ni écrit. Restent en base : les cloches déjà retirées
(`zurueckgezogen_am`) ou transmises, et les lignes du journal ; rien n'est effacé. Inverse : `supabase/rollback/20261222160000_v2_erinnerung_empfaenger_1222_inverse.sql`.

**Empfehlung: an** — migration d'abord. À allumer avec `concept:v2_erinnerung_antwort_1222` (la réponse retire le rappel), qui fait l'autre moitié du §4.1 ; aucune des deux ne dépend de l'autre.

## Pourquoi (concept §4.1)
« Rattacher les rappels au même incident, vérifier le destinataire et contrôler l'issue après transfert. » Le destinataire était choisi à l'envoi, puis plus
jamais vérifié.

## Ce que fait la clé AN
- **La Schicht a changé** : la personne n'y est plus, ou la Schicht est annulée → son rappel « vor Ort » / « Feierabend », et l'alarme du Sakra ou de l'Einsatzleitung pour elle, partent. La nouvelle personne reçoit le sien par le chemin d'hier.
- **Le Sakra a changé** : l'ancien perd l'alarme ; le nouveau est prévenu par le chemin d'hier.
- **Celui qui a posé l'Anforderung est absent ou son compte est désactivé** : une cloche va à un collègue présent du même profil, sinon à la Vertretung réglée. L'Einspruch de 24 Std. la suit. Personne n'est réglé : rien n'est deviné, le Takt le compte (`ohne_vertretung`).
- **Après transfert** : quand la demande est réglée ou retirée, les deux cloches partent ensemble.

Semaine absente des tables du plan : la cloche reste. L'envoi (pas le retrait) demande l'Autopilot Terrain allumé.

## Standardwerte
Aucune valeur neuve. Plafonds du Netz : 10 cloches par passage, 3 par personne et par jour (`netz_motor_einstellungen`). Vertretung : `zwilling_vertretung`.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/propagation/__tests__/erinnerung-empfaenger-1222-pglite.test.js` — le vrai job pose les rappels et les vérifie.

Lohn/Projekte : manuell, auf Wunsch des Chefs. Aucune heure ni aucun montant n'est lu.
