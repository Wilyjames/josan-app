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

## Banc
`src/modules/v2/ansicht/mz/__tests__/mz-a53-1219.test.jsx` (AUS : liens d'hier ; AN : v2fall:2 lu, ligne affichée ; parcours tuile → dossier + période + retour pour Bett prüfen, Material bereitstellen, Posten besetzen).
