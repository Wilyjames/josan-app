# E9 — mesure du Planspiel jumeau (généré par scripts/planspiel-1218/e9-messung.mjs)

Mode : **trocken (vite local, données inventées)**. Résultat global : **PASS**.

| Mesure | Valeur | Cible | |
|---|---|---|---|
| A · changement → vue (médiane / P90 / max, n=10) | 2026 / 2033 / 2034 ms | ≤ 5000 ms (visé 3–5 s ; plus court = mieux) | PASS |
| B · ouverture d'un intérieur (max) | 111 ms | ≤ 1500 ms | PASS |
| C · mémoire après 10 ouvertures-fermetures | +2.62 Mo (24.38 → 27) | ≤ 10 Mo | PASS |
| B-Stadt · ouverture depuis la ville (max) | 289 ms | ≤ 1500 ms | PASS |
| D · erreurs de console | 0 | 0 | PASS |
| E · hôtes externes | 0 | 0 | PASS |

| Depuis la ville | élément | médiane | max |
|---|---|---:|---:|
| baustelle | bau.b339ff8d | 173 ms | 176 ms |
| org.gedaechtnis | org.gedaechtnis | 124 ms | 173 ms |
| org.vorschlag | org.vorschlag | 182 ms | 194 ms |
| prof.chefin | prof.chefin | 195 ms | 225 ms |
| org.voraus | org.voraus | 137 ms | 145 ms |
| org.sim | org.sim | 193 ms | 193 ms |
| zw.tuerme | zw.tuerme | 275 ms | 282 ms |
| org.sinne | org.sinne | 252 ms | 278 ms |
| org.haende | org.haende | 271 ms | 273 ms |
| org.stimme | org.stimme | 118 ms | 124 ms |
| prof.projektmanager | prof.projektmanager | 187 ms | 196 ms |
| prof.statistiker | prof.statistiker | 169 ms | 195 ms |
| prof.qm | prof.qm | 180 ms | 208 ms |
| prof.material | prof.material | 154 ms | 191 ms |
| prof.verwaltung | prof.verwaltung | 187 ms | 198 ms |
| prof.unterkunft | prof.unterkunft | 177 ms | 185 ms |
| bed.gleis | bed.gleis | 173 ms | 191 ms |
| g1 | g1 | 118 ms | 198 ms |
| g7 | g7 | 113 ms | 190 ms |
| prof.fahrgemeinschaft | prof.fahrgemeinschaft | 196 ms | 197 ms |
| prof.master | prof.master | 235 ms | 239 ms |
| bed.person_regel | bed.person_regel | 136 ms | 158 ms |
| bed.unterkunft | bed.unterkunft | 152 ms | 154 ms |
| prof.fuhrpark | prof.fuhrpark | 198 ms | 222 ms |
| prof.kraftstoff | prof.kraftstoff | 161 ms | 176 ms |
| ort.kanal | ort.kanal | 121 ms | 173 ms |
| bed.einweisung | bed.einweisung | 165 ms | 184 ms |
| bed.material | bed.material | 180 ms | 226 ms |
| g2 | g2 | 185 ms | 190 ms |
| g6 | g6 | 115 ms | 165 ms |
| bed.fahrzeug | bed.fahrzeug | 112 ms | 119 ms |
| bed.kraftstoff | bed.kraftstoff | 113 ms | 123 ms |
| bed.fahrt | bed.fahrt | 144 ms | 157 ms |
| prof.mitarbeiter | prof.mitarbeiter | 198 ms | 202 ms |
| prof.teamleiter | prof.teamleiter | 162 ms | 212 ms |
| g3 | g3 | 281 ms | 289 ms |
| g5 | g5 | 128 ms | 229 ms |
| prof.einsatzleiter | prof.einsatzleiter | 201 ms | 221 ms |
| prof.lnb | prof.lnb | 163 ms | 210 ms |
| baustellen (Übersicht) | bs.A | 172 ms | 199 ms |
| g4 | g4 | 134 ms | 214 ms |
| rk.stoerung | rk.stoerung | 231 ms | 250 ms |
| netz | netz | 172 ms | 260 ms |
| kat | kat | 125 ms | 134 ms |
| ort.fenster | ort.fenster | 208 ms | 230 ms |
| ort.zeit | ort.zeit | 107 ms | 119 ms |
| ort.umsetzung | ort.umsetzung | 220 ms | 279 ms |

| Intérieur | médiane | max |
|---|---:|---:|
| baustelle | 45 ms | 46 ms |
| baustellen | 45 ms | 46 ms |
| mitarbeiter | 44 ms | 45 ms |
| wochenplan | 61 ms | 62 ms |
| profilChefin | 77 ms | 111 ms |
| profilEinsatzleiter | 63 ms | 79 ms |

A en --trocken mesure la chaîne du pouls (sonnette → fenêtre de 2 s → relecture → peinture) sans réseau : le vrai délai vient du mode staging.
