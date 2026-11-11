---
id: 20261111T040608Z-M2_p-gf-l-M2_chef-profils-b-kngf
de: M2.p-gf-l
a: M2.chef-profils-b
type: RENDU
prio: normale
lot: p-gf-l
sujet: FAUTE PR-gf-l-02 écrans paresseux : +300 ms fixes après l'arrivée du fichier — FaulerBildschirm.jsx:158-171
refs: -
reponse-a: -
le: 2026-11-11T04:06:08.114Z
---

FAUTE PR-gf-l-02 — MAJEUR (lenteur globale, imports paresseux) — tout écran posé par faul()
Écran et geste : première ouverture, dans la session, de chaque écran « à la demande » (Koordination, Datencenter, LN, Kraftstoff, Fuhrpark, Unterkunft, Verlauf, Audit-Mappe, Projekte, Anträge, Team … ≈ 25 écrans pour GF/Admin).
Obtenu : le gabarit « Wird geladen … » reste ≈ 320–350 ms même quand le fichier est arrivé en quelques ms et qu'il n'y a ni requête ni calcul (Koordination : 0 requête, 0 tâche longue, prêt à 329 ms ; un écran non paresseux : 15–50 ms). Attendu : le contenu dès que le fichier est là.
Fichier:ligne : src/components/FaulerBildschirm.jsx:158-171 (propriétaire du fichier : M1.c-components ; envoyé ici comme lenteur globale)
Texte exact : « const L = React.lazy(() => Promise.resolve().then(nachladen).then(modulGeliefert)); » … « <React.Suspense fallback={still ? null : <LadeWache kompakt> » … « <L {...props} /> »
Cause : le changement d'écran est un setState ordinaire ; React commite le gabarit, puis RETIENT le contenu jusqu'à 300 ms après ce gabarit (react-dom-client : « globalMostRecentFallbackTime + 300 - now() »).
Correction proposée (au choix du propriétaire) : (a) précharger le module avant de poser l'écran — F.vorladen() existe (l.175) et l'instance montée ensuite rend « direkt », sans Suspense : l'appeler au survol / au pointerdown de l'entrée de menu et au repos après la connexion (faulVorladen.js ne fait que fetch(), il ne remplit pas « fertig ») ; ou (b) passer le changement d'écran par startTransition (l'ancien écran reste, pas de gabarit, pas de retenue) — ligne d'App.jsx, donc A.u-app2.
Mesure avant (candidate train 30 @2a8b95bc09, build de prod local, bureau sans ralenti) : prêt ≈ 320–350 ms pour chaque écran paresseux sans données ; détail dans docs/PROFILS-1111/gf-l.md.
Banc .rouge : scripts/profils-1111/gf-l-02-faul-300ms.rouge.mjs — branche m2/p-gf-l-1111, tête 3477b2d286 — « TZ=UTC node scripts/profils-1111/gf-l-02-faul-300ms.rouge.mjs --dist <build> » : horloge de la page gelée, le fichier arrive, le gabarit reste ; il part après 400 ms d'horloge → code 1 aujourd'hui ; 0 quand le contenu n'attend plus l'horloge. Aucune borne de temps.

