# `fix:v2_a53_rueckweg_1219` — V2-MZ · A53 : le cas voyage avec son échéance, son retour attendu et son retour (audit final V2)

**Clé** : `read_from["fix:v2_a53_rueckweg_1219"] = "an"` — AUS par défaut. Lue par `src/modules/v2/a53/schalter.js` (`v2A53An`).
Seul « an » allume ; carte absente, illisible ou toute autre valeur = AUS : chaque point rend exactement ce qu'il rendait hier.
**Empfehlung: an** — rien n'est écrit, envoyé ni affecté : lecture et affichage seulement.

**Profil** : jedes Büro-Profil mit „Mein digitaler Zwilling“ (wie `concept:v2_ecran_mz_1217`) ; die Module Unterkunft und Material
zeigen die Zeile nur, wenn man aus Mein Zwilling über den Fall-Knopf kommt. **Lohn/Projekte : manuell, auf Wunsch des Chefs** — la paie n'est pas lue.

Source : `docs/plan-1217/audit/CORRECTIONS-AUDIT.md` l. 59 (A53) ; `AUDIT-FINAL-V2.md` l. 152, 155, 263, 287.

## Point 1 — LN : l'échéance et le retour attendu dans le lien du cas (§04-05)
| AUS | AN |
|---|---|
| `v2fall:1|id|version|zustand|offen|Baustelle|Schicht` (à l'octet) | les tâches de Mein Zwilling passent `v2fall:2|…|<échéance, minute>|<résultat attendu>` ; Unterkunft et Material montrent « Frist bis Mo 14.12. 06:00 Uhr · Erwartet: … » |
Le lecteur (`warum/modell.js fallLinkLesen`) lit les deux formes ; un ancien lien reste valable.

## Point 2 — tuile → dossier + période + retour, prouvé ensemble (§04-05)
Les tuiles des hôtes épinglés (NetzCockpit, MeinZwilling.jsx, LeitstandPremium) ne bougent pas. La vue personnelle passe par son
hôte hors épingle (`v2/ansicht/mz/host.jsx` → bouton du cas → `mz/modulWeg.js`) : un seul parcours prouve que le module reçoit le
dossier (le même cas, échéance et retour attendu compris), la période (jour `v2tag` ; semaine dans le chemin pour Wochenplan et
Material — l'Unterkunft lit le jour) et que le Retour rend Mein Zwilling avec ce cas ouvert et le focus sur le bouton.

**Rückweg** : clé absente ou ≠ "an" → les liens `v2fall:1` d'hier, aucune ligne « Frist … Erwartet … ».

## Point 3 — E-9 « für mein Profil » dans la liste commune (§10.4, AUDIT-FINAL-V2 l. 263)
`zwilling_fakten_lesen` sert aussi les faits des profils que je couvre (Vertretung), sans dire lesquels sont les miens.
**Migration** `supabase/migrations/20261219540000_zwilling_fakt_fuer_mich.sql` (à poser par la coordination ; inverse
`supabase/rollback/20261219540000_zwilling_fakt_fuer_mich_inverse.sql`) : le corps de 20261213121300 au caractère près + un champ
`fuer_mich` par fait (titulaire ou profil du catalogue ∈ mes profils). Aucun fait de plus ni de moins, aucune garde touchée.
| AUS | AN |
|---|---|
| « Auch in deiner Liste » d'hier (le champ n'est pas lu) | s'ouvre sur « Für mein Profil · n » ; bouton « Alle · m » ; rien pour moi → « Für dein Profil ist nichts offen — m Punkte aus Vertretungen » |
Migration non posée (champ absent) → aucun filtre proposé, la liste d'hier, même sous la clé. Le geste de la libellule
(« Wo werde ich gebraucht? ») mène à la liste, qui s'ouvre filtrée.
**Chiffre (A53-4)** : la libellule de Mein Zwilling, « Heute zuerst » et la vue Fokus comptent la liste COMME ELLE S'OUVRE
(`conceptReste/gemeinsamFilter.js` : `gemeinsamMeine` à la source dans `tagesbericht/index.js`, `gemeinsamZahlMeine` dans
`MeinZwillingFokus.jsx` — lignes existantes complétées). Clé éteinte ou champ absent : toute la liste, le chiffre d'hier.
**Gardes de la migration** : liste NACH de `tagesbericht/__tests__/vertretung-pglite.test.js` et `SANS_AUCH` de
`lib/zwilling/__tests__/g6-inverse-gardes-1204-pglite.test.js` (elle redéfinit zwilling_fakten_lesen) complétées ; pas d'entrée
ETAT-CIBLE : la migration ne lit pas `read_from`.

## Point 4 — §11 n° 28 : au retour, le résumé des décisions (AUDIT-FINAL-V2 l. 287)
Hier, `mz/modell.js` passait un protocole vide à `rueckkehr`. Sous la clé, l'hôte (`mz/host.jsx`, ligne existante) ajoute à la
réponse de l'écran les dossiers de décision lus par la porte R6 (`a53/rueckgabeLesen.js` → `dossier/speicher.js dossierLesen`,
mêmes gardes : `concept:v2_dossier_1218`, compte du bureau) — seulement s'il y a une Vertretung aujourd'hui. La porte réseau est posée hors v2 par `tagesbericht/index.js` (ligne existante, `rueckgabeTorSetzen`) : `supabase.js` tire la paie (banc keine-paie). Le protocole
(`a53/rueckgabe.js`, pur) : les dossiers **décidés par mon compte pendant la fenêtre** de la Vertretung, avec l'option choisie ;
un dossier décidé est fermé (ne part pas comme « offen »). Lohn reste exclu (rueckkehr).
| AUS | AN |
|---|---|
| « Rückgabe heute um 24 Uhr an X: N offen gehen mit, mit Zusammenfassung. » | « Rückgabe heute um 24 Uhr an X: 2 Entscheidungen während der Vertretung · N offen gehen mit — Objekt: Option · … » (3 au plus, puis « und N weitere ») |
Lecture impossible (dossiers éteints, échec, compte inconnu) → « Entscheidungen: nicht gelesen », jamais « 0 ».
**Limite dite** : le dossier ne porte pas le profil pour lequel il est décidé (`mandat.verantwortlich` = « Büro ») — une décision
prise pendant la fenêtre pour mon propre profil compte aussi ; d'où « während der Vertretung », pas « für X ». Le côté titulaire
(« Bei deiner Rückkehr bekommst du … zusammengefasst ») reste le texte d'hier : la lecture de la veille n'existe pas côté serveur.

## Point 5 — A56 (b) : la fin réelle de la suppléance (contrat SELBST, migration 20261219620000)
`a53/rueckgabeLesen.js` lit aussi `zwilling_vertretung_bis_lesen` (même porte posée hors v2) ; `mz/modell.js` (lignes existantes)
et `a53/rueckgabe.js` (`rueckgabeWann`, `tagKurz`) : `bis` = jour du retour → « Rückgabe am Do 17.12. an X: … », l'échéance de la
passation = début de ce jour ; `bis` null (absence > 62 jours) → « Rückgabe an X: Rückkehrtag offen: … », jamais une date inventée.
Fonction non posée (42883), refusée (42501), échec ou profil sans ligne → « Rückgabe heute um 24 Uhr » (le texte d'hier).

## Banc
`src/modules/v2/ansicht/mz/__tests__/mz-a56-bis-1219.test.jsx` (A56 b : AUS = hier ; bis → date ; null → offen ; non lu → hier ; repli 42883/42501).
`src/modules/v2/ansicht/mz/__tests__/mz-a53-zahl-1219.test.jsx` (A53-4 : AUS = toute la liste ; AN sans champ = toute la liste ; AN = mon profil ; non lue = null).
`src/modules/v2/ansicht/mz/__tests__/mz-a53-rueckgabe-1219.test.jsx` (n° 28 : AUS = hier même avec dossiers ; AN : mes décisions de la fenêtre, pas celles d'un autre, d'hier ni ouvertes ; « nicht gelesen » ; lecture AUS = aucun appel).
`src/modules/v2/ansicht/mz/__tests__/mz-a53-e9-1219.test.jsx` (E-9 : AUS = hier même avec le champ ; AN sans champ = hier ; AN : filtre, « Alle », vide honnête ; migration = hier + un champ, inverse = hier).
`src/modules/v2/ansicht/mz/__tests__/mz-a53-1219.test.jsx` (AUS : liens d'hier ; AN : v2fall:2 lu, ligne affichée ; parcours tuile → dossier + période + retour pour Bett prüfen, Material bereitstellen, Posten besetzen).
