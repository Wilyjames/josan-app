# hotfix:chiffres_einsatz_1215 — captures du Wochenplan (Einsatzleitung)

Monde factice (vite dev, `?dev=dispo`, profil Einsatzleitung), carte des clés de prod du 15.12 (avec
`hotfix:einsatz_ruhig_1215` AN, comme en prod), horloge figée mardi 15.12.2026 14:30 Europe/Berlin, 127.0.0.1 seulement
(0 requête ailleurs). Données inventées. Script : `node scripts/chiffres-einsatz-1215/captures.mjs`. Mesures : `mesures.json`.

| élément | clé AUS (prod d'aujourd'hui) | clé AN |
|---|---|---|
| bande · Stunden im Spiel | 197,5 Std. | 171,5 Std. · « für 13 von 17 Punkten » (chaque Schicht une fois) |
| bande · Prognose | « Prognose: KW 51 fehlen 22 (SA, HELFER) · 2 Wochen mit Lücke » (dépôt de la Lage, contredit la carte juste dessous : 9) | « Prognose: KW 51 ab Di 15.12.: 9 Schichttage noch nicht besetzt (SA, BÜP) » |
| Plan noch nicht gesendet | « Plan noch nicht gesendet (3) » | « Plan KW 51 noch nicht gesendet (3 Personen) » |
| Abdeckung / Ablauf (lignes compactes) | inchangées dans ce monde (vraie lacune, 2 étapes) | inchangées |
| pastille « Leute bestätigt » | « 137:00 Std. » | identique (App.jsx non touché) |

Mise en page : aucune règle changée. À 1440, le Wochenplan descend de 0,94 rem : la phrase « Prognose » plus longue
(période « ab Di 15.12. ») passe sur deux lignes. À 390 : 0 rem. Pas de défilement horizontal (largeur = fenêtre).

- `plan-<1440|390>-<clair|sombre>-<aus|an>.png` : l'écran à l'ouverture.
