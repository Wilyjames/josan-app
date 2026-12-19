# `perf:profil_merken_5min` — le Profil du salarié garde ses deux listes 5 min

* **Clé CLIENT.** Fiche seule : elle ne va PAS dans `docs/schalter/ETAT-CIBLE.json`
  (décision M4, 14.11 11:46Z — seules les clés serveur y entrent).
* **AUS par défaut**, et AUS veut dire : le comportement d'aujourd'hui, au bit près.
* Train 42, item H7 (registre : « Profil MA : Lohnabrechnungen et Unterweisungen
  gardées 5 min »), audit K3 04-11 / 04-12.
* Lue par `perfSchalterAn()` (`src/lib/imLeerlauf.js`), le lecteur posé par
  `src/data/backendFlag.js` (ligne demandée au bus en T41/H4.txt). Tant que cette
  ligne n'est pas posée, le lecteur rend `false` : donc AUS.

## Ce qui se passait
Chaque retour sur le Profil repartait au serveur :
* les **Unterweisungen** (`src/lib/eigene-unterweisungen.js`) n'étaient gardées
  nulle part ;
* les **Lohnabrechnungen** (`src/modules/lohn/meineAbrechnungen.js`) l'étaient
  déjà, mais 30 s (LOT M du 11.11, `geteiltLesen`).

## Ce que la clé change, allumée
| | AUS (aujourd'hui) | AN |
|---|---|---|
| Unterweisungen | relues à chaque passage | gardées 5 min |
| Lohnabrechnungen | gardées 30 s (`LESE_FRISCH_MS`) | gardées 5 min |

## Pourquoi `geteiltLesen` et pas une mémoire à nous
`src/data/leseGeteilt.js` (LOT M) **oublie tout au changement de compte et quand la
cloche reçoit du neuf** — `src/data/queryClient.js` fait les deux branchements. Une
`Map` écrite ici n'oublierait ni l'un ni l'autre : un téléphone qui change de main
montrerait les listes du salarié d'avant. C'est la raison pour laquelle le lot du
30.10 (`fix/k3-ma-dokumente @0e909c3260`, deux `Map` par compte) n'est PAS repris tel
quel : son mécanisme est antérieur à LOT M.

## Ce qui ne se garde JAMAIS, ni 30 s ni 5 min
* Unterweisungen : une réponse `ok:false` (« je n'ai pas pu regarder ») est oubliée
  aussitôt. Sinon l'app tiendrait son ignorance pour une réponse.
* Lohnabrechnungen : un `null` (serveur muet, migration pas posée, refus) de même.
  C'était un défaut du jour : 30 s d'ignorance gardée. Le banc le tient.

## Écran à vérifier
Profil du salarié (`/ma` → Profil ; `src/modules/ma-profil/ProfilMaquette.jsx`) :
Lohnabrechnungen et Unterweisungen. Y aller, en sortir, y revenir : les listes
doivent être LÀ, et justes. Changer de compte : elles doivent repartir de zéro.

## Banc
`src/__tests__/perf-h7-1114/h7-profil-garde-ses-deux-lectures.test.js`

**Profil** : nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20045` (`ProfilMaquette`).
