# VITE_RECHTE_RT_SITZUNG — fiche de préparation (aucun geste)

Lu dans /root/v41b (branche asm/train-44), 2026-11-16. Prod : variable non posée au build = AUS.
Fiche existante : `docs/schalter/rechte-rt-sitzung.md`.

## Où la clé est lue
- `src/lib/rechte.js:214` — `RT_SITZUNG = (VITE_RECHTE_RT_SITZUNG).toLowerCase() === "an"` ; setter `rechteRtSitzungSetzen` l.215.
- Utilisé dans `starteRechte` : `src/lib/rechte.js:123` (`nurMitSitzung`), `:165`, `:166`, `:170` ; canal `rtKanalAuf`/`rtKanalZu` l.217-228.
- Aucun lecteur dans `supabase/`.
- **Valeur qui allume : `an`** (casse indifférente).

## AUS → EIN
- AUS : le canal temps réel `rechte_rt` (role_permissions) s'ouvre au chargement, même sans session (pages anonymes = websocket ouvert).
- EIN : canal ouvert seulement à la connexion, retiré à la déconnexion. Connecté : même canal qu'avant.
- Qui le voit : personne à l'écran. Effet : moins de websockets anonymes (Realtime).

## Envoi / écriture ?
**NON.** Aucune écriture DB/app_state, aucun envoi (notification/push/mail). Change seulement QUAND un abonnement websocket s'ouvre (lecture).
→ R9 non requis. Contrôle staging conseillé : la requête de comptage `realtime.subscription` de la fiche existante (attendu EIN : 0 ligne `anon`).

## Allumer / revenir
- Variable de BUILD : `VITE_RECHTE_RT_SITZUNG=an` au moment du build, puis déploiement front. Ne passe PAS par `read_from` (et ne peut pas : la question se pose avant la session).
- Retour : rebuild SANS la variable (ou `aus`) et redéployer. Les onglets ouverts gardent l'ancien code jusqu'au rechargement.

## Banc
- `src/__tests__/m2-rechte-rt-1112/rechte-rt-sitzung.test.js` — lancé : **7/7 vert**.
- Aussi (non lancé) : `src/__tests__/m2-rechte-rt-1112/rechte-rt-echte-bibliothek.test.js`.

## Doutes
- La fiche existante dit « Vercel → … » pour d'autres clés ; la lecture M4 dit que les déploiements partent de wt-paie SANS `.env` : l'endroit exact où poser la variable au build est à confirmer par M6.
- La vraie poignée de main Realtime n'est pas jouée en banc (déclaré dans la fiche existante).
