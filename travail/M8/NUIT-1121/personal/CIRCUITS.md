# M8.personal — circuits Disposition ↔ travailleurs (nuit 20→21.11)
Mise à jour : 2026-11-21T00:12:27Z. Base 5e218490a6.

| module | circuit | état |
|---|---|---|
| chat | MA écrit sur le fil (chantier / Abteilung / privé) → cloche Dispo ou collègue → lecture solde la cloche | vérifié sain (repository.js:1050–1135, 1276) |
| chat | MA retire son message (30 min) → la cloche du destinataire | **défaut → lot chat-ruecknahme-glocke** (rendu) |
| chat | MA corrige son message (30 min) → la cloche garde l'ancien aperçu | non corrigé (mineur, signalé dans le RENDU du lot) |
| chat | Dispo écrit sur le fil (dispoSenden) → cloche MA → réponse | lu, sain côté portes ; écran pas encore lu |
| notifications | cloches : lu / non lu, « Alle gelesen », retrait | pas encore lu |
| koordination | — | pas encore lu |
| mitteilungen | — | pas encore lu |
| postfachDomaenen | — | pas encore lu |
| todo | — | pas encore lu |
| abwesenheit / antraege | — | pas encore lu |
| lohn (lecture) / zeitbefund / zeitMeldung | — | pas encore lu |
| verwaltung / stammdaten / konto / rechte / ma-profil / ma-suche | — | pas encore lu |
| suche / smart / assistent | — | pas encore lu |

Balayage « jour UTC au lieu du jour de Berlin » sur tout le périmètre (toISOString().slice(0,10)) : 20 sites lus, aucun défaut (midi local ou champs UTC posés exprès).
