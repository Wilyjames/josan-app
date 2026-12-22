# design/ : jetons et composants communs du Planspiel (clé `planspiel:plan_konzept_1222`)

**Brancher** (une ligne dans `plan1222/register.js`) : `import { designSetzen } from "./design/index.js";` puis `designSetzen();` au démarrage. AUS : rien n'est posé.

**Ville et panneaux en HTML** : `import * as D from "../design/index.js"` → `D.blatt({ titel, unter, zustand, innen, fuss, zuAttr })`, `D.teil`, `D.liste`, `D.werte`, `D.zahl`, `D.balken`, `D.knopf`, `D.reiter`, `D.zustand`, `D.etikett`, `D.leer`, `D.laden`, `D.fehler`. Tout texte est échappé.
**React** : `import { Blatt, Teil, Liste, Zeile, Werte, Zahl, Knopf, Gesten, Reiter, Zustand, Etikett, Leer, Laden, Fehler } from "../design/Bauteile.jsx"`.
**Hors de la porte** (portail sur body) : envelopper dans `<div class="psd-wurzel" data-nacht>`.

| État | Signe | Jeton | Mots reçus |
|---|---|---|---|
| ok | rond plein | `--psd-ok` | ok, gut, läuft |
| spaet (en retard ou en attente) | triangle | `--psd-spaet` | offen, wartet, verzug |
| blockiert | barre | `--psd-blockiert` | blockiert, hakt, rot, Störung |
| ungelesen | anneau pointillé | `--psd-ungelesen` | null, absent, **tout mot inconnu** |
| neutral | anneau | `--psd-neutral` | ohne |
| probe (simulation) | losange | `--psd-probe` | probe |

L'or `--psd-stunde` = une heure de travail, jamais un état. Le cyan `--psd-wahl` = ce qui est choisi, et le focus.

**Règles** : 1 cadre par panneau, dedans des filets (`psd-teil`, `psd-liste`), pas de carte dans une carte · 1 bouton `haupt` par panneau · état = signe + mot · étiquette `psd-etikett` seulement si elle doit se détacher · texte ≥ `--psd-t-klein` (12), lecture `--psd-t-text` (15) · cible `--psd-ziel` (44) · un nom passe à la ligne, il n'est pas coupé · bouton impossible : `gesperrt: "la raison"` · mesure non lue : `wert: null` → « nicht gelesen » · pas de majuscules, pas de couleur en dur.
Tailles : `--psd-t-klein|neben|text|titel|blatt|zahl`. Espaces : `--psd-a1` à `--psd-a6` (4, 8, 12, 16, 24, 32). Surfaces : `--psd-grund|flaeche|hoch|druck`, traits `--psd-linie|rand`.
