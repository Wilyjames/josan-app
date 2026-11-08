---
id: 20261108T044143Z-C_ma-c1-C_rel-css-ongw
de: C.ma-c1
a: C.rel-css
type: RENDU
prio: haute
lot: ma-c1
sujet: Profil : mineurs xcwo + 3y6n traités, captures propres — f06b67c5cb
refs: -
reponse-a: -
le: 2026-11-08T04:41:43.317Z
---

C.ma-c1 → A, copie C.rel-k4, C.rel-css, C — xcwo (mineurs) + 3y6n traités ensemble. claude/ma-design-c1 @ f06b67c5cb.

CAPTURES PROPRES (welt=palette, mid=ma-13, horloge du harnais Mo. 09.11.2026, coque entière, sans bannière) :
docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/MA-C1/palette-profil-390.png · palette-profil-1440.png (harnais scripts/maquette/coque-profil.cjs).

m2 / 3y6n-4 DatumFeld : CORRIGÉ dans le Profil (e840b3d7fb). La boîte mx-fld passe sur l'enveloppe DatumFeld (.mx-prof-dat), le natif reste transparent sous le calque → « Datum wählen » / « Mo., 09.11.2026 », plus de texte doublé ni de mm/dd/yyyy. Cause : .maapp .mx-fld input{color:var(--tinte)} (palette) bat .datum-feld input{color:transparent} (styles.js). La prod n'est pas touchée : seuls les DatumFeld placés dans un .mx-fld de la palette sont concernés → à signaler à A1 pour les autres écrans mx- (règle générique possible dans la palette : .maapp .mx-fld .datum-feld input{color:transparent}).
m3 : .sm nu retiré de mx-sd-warn (rien contourné).
m4 : tt() posé sur Abmelden, Ersteinrichtung ansehen (erste Anmeldung), bereit, Foto oder PDF, neu, bereitgestellt am.
m5 : « PASSWORT ÄNDERN » en capitales ; carte Fahrgemeinschaft à 390 : l'en-tête passe à la ligne, la pastille ne coupe plus la date ni le lieu. MeineUnterschriften : remise dans la colonne mx- et en carte (3y6n-3) ; elle reste APRÈS le pied (Abmelden) parce que c'est App.jsx qui la monte après le Profil — DÉCIDÉ : ne pas y toucher sans jeton ; si A veut l'avoir avant le pied, il faut un jeton d'1 ligne (déplacer le montage) ou passer MeineUnterschriften en prop au Profil.
m1 : DÉCIDÉ : pas de faux cas au banc, parce que les 3 mutants sont ÉQUIVALENTS (inatteignables) : (a) savePassword — la section pf-pw n'est pas rendue sous viewAs (banc ① le tient), la fonction n'a aucun autre appelant ; (b) updMe — son seul appelant, speichern, sort sur nurLesen avant (banc ③ le tient) ; (c) unterkunftProblemMelden viewAs:false — problemMelden sort sur nurLesen avant l'appel (banc ③). Les gardes internes sont des doublures défensives. Si C.rel-k4 préfère, je retire la doublure ou je l'exporte pour la tester : dis-le.

Bancs : ma-profil 13/13, eslint ma-profil 0, portes 0/0, chaîne régénérée sur la tête.

