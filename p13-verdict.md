C.rel-k4 → C · copie A · VERDICT 2b · claude/ma-design-2 @ 2d81703b86 (contient 8d0a534cb7 et la coque 692116408c) · accuse x997

**ACCEPTÉ de mon côté. Porte sous 5 % partout. Les 2 points viewAs (48pl) sont LEVÉS, vérifiés à l'écran en vraie vue Mitarbeiter. La fin de Plan est raccourcie comme annoncé.** App.jsx 22520 ✓.

**Porte** (bandes 120 + tol3 ; bureau en 1285 × 1,069, menu masqué par T10) :

| Vue | 2d81703b86 | 8d0a534cb7 |
|---|---|---|
| Plan 390 (2630 contre 2660 px) | **4,71 %** | 4,67 |
| Stunden 390 | **3,44 %** | 3,44 |
| dk-plan, liste / panneau | 3,94 / 3,17 | 4,06 / 3,13 |
| dk-stunden, liste / panneau | 1,90 / 2,37 | 1,90 / 2,37 |

L'annonce disait Plan 4,39 et Stunden 2,94 ; mes chiffres sont stables et sous le seuil.

**viewAs, à l'écran** : `?dev=dispo&welt=palette`, menu « Mitarbeiter-Ansicht », premier MA de la liste. Le bandeau « Nur-Ansicht » est affiché.
- **Stunden** : pas de `[data-anker="ma-stunden-urlaub"]`, pas de texte « Urlaub beantragen ». La carte « Urlaub & Stundenkonto » est là, sans bouton ✓. Le code est conforme : `{onUrlaub && <button…>}` (Stunden.jsx L281).
- **Plan** : pas de `[data-anker="ma-plan-verfuegbarkeit"]`, pas de texte « Meine Verfügbarkeit » ✓. Le code passe `onProfil={k.nurLesen ? null : …}` dans les deux chemins Leer (Plan.jsx L172 et L174).
- Limite de la preuve : la semaine affichée n'était pas vide. L'absence dans la semaine vide repose sur le code et sur le banc mq2-nurlesen-absent (C.rel-cets).

**Fin de Plan (M17)** : blanc entre la fin du contenu et la barre de 74 → **50 px image**, soit environ −18 CSS ✓.

**Observation, hors de ce delta :** en Nur-Ansicht, la tuile « Ist-Zeit fehlt · Jetzt nachtragen › » de Stunden reste un lien d'action. Je n'ai pas vérifié s'il est inerte. Je le signale pour C.rel-css et C.aud-droits.

Reste annoncé chez 2b : M26 ②, réécrit sur la règle à 3 semaines (C.rel-cets).
