# planspiel:pupitre_probe_1218 — Pupitre · Probe vor dem Übernehmen (lot P-A de l'audit §09/§10 ; plan 1217, fenêtre P)

**Clé** : `read_from["planspiel:pupitre_probe_1218"] = "an"` — AUS par défaut (absente). Lue côté écran seulement par
`src/modules/planspiel1215/host/pupitre/probe.js` (`probeAn`). N'agit que dans le Steuerpult (`planspiel:pupitre_1217` AN) et ses
réglages (`planspiel:pupitre_regeln_1217`, `_motor_1217`, `_stopp_1217`). Aucune migration, aucune lecture serveur de plus.

**Profil** : Wer im Steuerpult einstellt oder stoppt (Geschäftsführung `chefin`) — sieht vor dem Übernehmen die Probe; andere Profile: nichts Neues. Rechte unverändert.

**Audit** : `docs/plan-1217/audit/AUDIT-09-10.md` (lot P-A ; concept 10.6 l. 812).

**Rückweg** : clé absente ou ≠ "an" → un clic sur une Stufe d'Ablauf, de Bereich ou de Kette pose directement, le Stopp garde son
dialogue d'hier (banc à l'octet `pupitre-probe-1218.test.jsx` ; Chromium : AUS = appel direct). Les hôtes `PultRegler.jsx`,
`MotorPult.jsx`, `StoppLeiste.jsx` n'ont que des lignes complétées.

## Ce que fait la clé
Avant qu'un niveau d'Ablauf, de Bereich, de Kette ou un Stopp ne soit posé, la **Probe** s'affiche dans le dialogue, AVANT tout
appel au serveur ; « Ja, übernehmen » pose ensuite par les portes existantes (Grund obligatoire, Rückgängig inchangé) :
- **Jetzt** : la règle actuelle (Stufe et sa source, ce que l'Ablauf fait) ; **Änderung** : la modification ;
- **Gerechnet mit** : ce que le pupitre a lu (Stufen je Ablauf, Selbstständigkeit, Aufträge, Netz-Steuerung : gelesen / nicht gelesen) ;
- **Was sich ändert** : Ablauf par Ablauf et pas par pas (mots existants `laeuftText`, `STUFE_NAME`), « gedeckelt » quand le code du pas
  borne ; un changement sans effet n'est pas compté ; les Aufträge ouverts de ces Abläufe ;
- **Grenzen**, en toutes lettres : « Kein Nachspielen: für diese Abläufe gibt es noch keinen Verlauf der letzten vier Wochen. »
  (le rejeu V1 rejoue les Abläufe du Tagesbericht ; le Netz-Motor du pupitre passe déjà par lui), plus les règles du serveur reprises
  telles quelles (Kette : ni « eigen » ni Lohn ; Stopp : tout le Bereich à 0, réglages gardés).

**Aucun nouveau moteur** : `probe.js` n'importe que la clé, le relevé du pupitre (`lesen/pupitre.js`) et `KETTEN`. **Paie** : jamais
réglée, jamais montrée autrement que « Lohn: manuell ». Rien n'est écrit par la Probe.

## Pose N — Empfehlung (DOSSIER, 19.12.2026, ordre COORD 08:38Z)

**Empfehlung: an** — ajoute une Probe AVANT tout réglage ou Stopp du Steuerpult ; rien n'est écrit par la Probe. Elle dit ce qui n'est pas lu (« gelesen / nicht gelesen ») et écrit ses limites en toutes lettres (« Kein Nachspielen … »). C'est un frein, pas un moteur ; hors R3.
**À allumer avec** : `planspiel:pupitre_1217` ; à allumer AVANT ou AVEC `planspiel:pupitre_regeln_1217`, `_motor_1217`, `_stopp_1217`.
**Rückweg** : `update public.app_config set value = value - 'planspiel:pupitre_probe_1218' where key = 'read_from';` (un clic pose directement, comme hier).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Paie montrée « Lohn: manuell » seulement.
