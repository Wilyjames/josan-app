# Train 34 — relecture droits et AUS des fichiers qui RETIRENT un droit (A.mig, 12.11.2026)

Base : PG16, prod 33a (FIGÉ-4 + 429600/429305/429310) + les 22 de la file du 34 dans l'ordre numérique. Rejeu : diff = 0.

| Fichier | Ce qu'il retire (si EIN) | AUS = aujourd'hui ? | Vérifié |
|---|---|---|---|
| 429200 mitarbeiter_delete_zu | tout DELETE REST sur mitarbeiter (policy RESTRICTIVE, TO authenticated) | oui : la fonction est fausse sans la clé, et la restrictive vaut true | lecture : aucun chemin légitime en src/ ni en SQL ; les DEFINER ne sont pas vus par la policy ; rollback écrit |
| 429520 werksreset nur_sonderrecht | Werksreset à la GF (config.write → sonder.werksreset, admin seul) | oui : la branche else = config.write mot pour mot | greffe marquée, rejouable ; sonder.werksreset = administrator seul dans role_permissions |
| 429840 Tausch nur Entscheider | décider un Tausch sans sonder.antrag_tausch (Lohn, Verwaltung) | oui : return new en 1re ligne | essai-429840-tausch.sql : AUS passe ; EIN sans droit → 42501 ; retrait, Vorschuss et « nein » du collègue passent |
| 429942 Monatsabschluss garde | rouvrir sans motif ni trace, effacer verlauf ou clé | oui : sortie avant toute lecture | essai-429942-garde.sql : clôture tracée (event_log, sans montant) ; réouverture sans motif → 42501 ; avec motif → passe et tracée ; DELETE → 42501. Greffe trg_05 : v_g calculé dans le declare ; value text = signature text ; le déclencheur passe en AUS |

Aucune migration n'allume un interrupteur. Aucun GRANT ni policy existante n'est réécrit.
