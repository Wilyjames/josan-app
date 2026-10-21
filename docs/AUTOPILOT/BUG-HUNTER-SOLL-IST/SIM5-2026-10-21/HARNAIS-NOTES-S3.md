# SIM5 · notes de harnais de la ligne S3 (droits)

Tenu par S3. Je n'écris pas dans `HARNAIS-NOTES.md` (fichier de S1) pour ne pas
entrer en collision avec elle : la coordination pliera ce qui mérite de l'être.
Jamais un secret, jamais une valeur de jeton.

## 21.10.2026 — le mot de passe de campagne est là

`JOSAN_V10_KAMPAGNE_PASSWORT` **est présent** dans cet environnement cloud
(longueur 29 ; la valeur n'est ni lue, ni écrite, ni journalisée).
`kampagneCoffreVorhanden()` rend `{ da: true, art: "umgebung" }`. Le blocage
qui avait arrêté ma jumelle ce matin est levé. Le `.env` minimal attendu par
`garde-reseau.mjs` (les deux hôtes Supabase, **aucune clé**) a été reposé : il
est gitignoré et ne part sur aucune branche.

Réseau du conteneur : le staging répond (`HTTP 200`, 6 032 octets) et
`sbiwnyrmfroabvnbjslj.supabase.co/auth/v1/health` répond `401` sans `apikey`,
ce qui est la bonne réponse. Chromium 141.0.7390.37 lance par
`resoudreCheminChromium()`, correctif K9 de S1 compris.

## 21.10.2026 — PIÈGE RÉEL : la porte conclut trop tôt, et accuse Josan à tort

**Symptôme.** `p-rolle-projektmanager` est refusé **de façon reproductible**
(deux fois sur deux) par `scripts/sim5/comptes.mjs#ouvrirCompte`, avec la
phrase « le formulaire de connexion TIENT : l'app n'a aucune session, quoi que
porte le jeton du disque ». C'est **faux**.

**Mesure.** `scripts/s3/porte-diag.mjs` (preuve
`evidence/S3-porte/projektmanager-diag-1.json`) :

- `POST /auth/v1/token` → **200** ; aucun autre appel `auth` en erreur ;
- bandeau `.jg-err` / `[role=alert]` : **aucun** ;
- quelques secondes plus tard, la maison est réellement posée :
  `{ chemin: "/lage", maison: true, formulaire: false }`.

**Cause, dans l'instrument.** `scripts/sim5/porte.mjs#connecter` juge l'après-
soumission avec `schirmUrteil()` **seul** : dès la PREMIÈRE lecture qui voit
`anmeldeformular`, le verdict est tenu pour définitif (ici à **12,4 s**).
`scripts/v10/gemeinsam.mjs#sitzungAmSchirm`, le lecteur patient de la maison,
exige au contraire que le formulaire **tienne** `haltenMs` (8 s) avant de
conclure — et c'est lui qui applique la règle écrite de la campagne
(CONSIGNES-SIM5 § 4 : « attends jusqu'à 45 s par demi-seconde avant de
conclure »).

**Remède posé, sans toucher aux fichiers de S1.**
`scripts/s3/porte-s3.mjs#ouvrirCompteS3` enveloppe `connecter` : quand le
verdict est « le formulaire tient », il redemande à `sitzungAmSchirm`
(45 s, `haltenMs` = 8 s) avant de conclure, puis réessaie une fois.
Résultat : `p-rolle-projektmanager` s'ouvre proprement, `état écrit`, menu
complet. Un VRAI refus reste un refus — le formulaire tient alors vraiment et
le juge patient le dit aussi.

**À vérifier par S1 :** `p-rolle-einsatzleiter`, décrit dans `PERIMETRES-SIM5.md`
comme « refuse la connexion de façon reproductible, cause non distinguée par le
bandeau », présente **exactement la même signature**. Avant de l'ouvrir comme un
constat sur Josan, il faut le rejouer avec un juge patient : ce peut être le
même défaut d'instrument, et non un compte malade.

## 21.10.2026 — l'essai de fumée de la ligne S3 : 3 / 3

Conformément à la correction de la coordination (« chaque ligne joue son propre
essai de fumée, sur ses seuls comptes »), et à elle seule :

| compte | verdict | note |
|---|---|---|
| `p-rolle-kraftstoff` | **ouvert** | aucune trace de la collision de jeton annoncée pour 11 h 45 - 11 h 54 ; reconnexion par la porte de la maison, sans incident |
| `p-rolle-statistiker` | **ouvert** | — |
| `p-rolle-projektmanager` | **ouvert** | seulement après le juge patient ci-dessus ; refusé deux fois sur deux par la porte telle quelle |

Aucun compte d'une autre ligne n'a été ouvert, ni « vite fait », ni pour voir.

## Ce que l'app écrit d'elle-même au chargement (à connaître pour X02)

Mesuré identiquement sur les trois comptes : au seul chargement, sans aucun
clic, l'app émet des écritures de **ménage** vers `app_state` —
`state:sentinelle`, `state:notifv2`, `state:eventlog`, `state:eventlog_stand`,
`state:dokumente` — et les RPC `glocke_senden` / `glocke_zurueckziehen` /
`plan_woche_lesen`. **Ce ne sont pas des mutations métier** : tout contrôle
X02 qui conclut « aucune mutation » doit les écarter nommément, et tout ce qui
n'est PAS dans cette liste est, lui, à nommer. (`state:dokumente` écrit par un
profil `kraftstoff` est l'un des trous déjà inventoriés par
`docs/AUTOPILOT/BUGS-947/RAPPORT-L15.md` — `dokumentAblage` ×5, constats sans
garde —, pas une découverte de cette campagne.)
