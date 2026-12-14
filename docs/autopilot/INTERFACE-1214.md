# AUTO-1214 · interface du lecteur unique (pour les sept fenêtres de domaine)

Une seule échelle : le réglage « Selbstständigkeit » 1–5 (Regler › Selbstständigkeit, réglé par la Geschäftsführung d'un « Ja »),
global, ou par domaine. **AUS** (clé maîtresse `zwilling:autopilot_1214` ou clé du domaine `autopilot:<domaine>_1214` ≠ « an »)
= le comportement d'aujourd'hui, à l'octet.

## Règle niveau → comportement

| Niveau | Ce que fait l'automatisme du domaine |
|---|---|
| 1–2 | il **propose** seulement (une carte, une cloche au bon profil) |
| 3 | il **prépare** et **attend un « Ja »** |
| 4–5 | il **agit seul**, avec le délai d'opposition déjà attaché à son geste (client / irréversible 24 Std., Lexoffice 3 jours, Weitergabe 3 jours) — ces délais ne sont PAS des réglages de la page |

Toujours : Lohn = 1 (aucun domaine « lohn » / « paie »), Projekte = 2 au départ (bereich `projekte`, réglable seulement d'un Ja explicite).

## Codes de domaine (fenêtre → bereich du réglage)

| code | fenêtre | bereich |
|---|---|---|
| `netz` | AUTO | `ablaeufe` (la maîtresse seule, pas de clé de domaine) |
| `plan` | AUTO-PLAN | `planung` |
| `terrain` | AUTO-TERRAIN | `terrain` |
| `ln` | AUTO-LN | `leistung` |
| `geld` | AUTO-GELD | `geld` |
| `res` | AUTO-RES | `ressourcen` |
| `verw` | AUTO-VERW | `konformitaet` |
| `komm` | AUTO-KOMM | `kommunikation` |

Le catalogue a en plus les bereiche `zentral` et `projekte` (pas de fenêtre ; réglables à la page).

## Serveur (SQL)

| Fonction | Rend | Droits | Migration |
|---|---|---|---|
| `public.autopilot_stufe(p_domaene text)` | `int` 1..5 (null : domaine inconnu) — bereich réglé, sinon global, sinon 2 | service_role | 20261214120200 |
| `public.autopilot_darf(p_domaene text, p_noetig int)` | `boolean` : maîtresse AN ∧ domaine AN ∧ `autopilot_stufe ≥ p_noetig` (p_noetig 1..5) | service_role | 20261214120400 |
| `public.autopilot_an(p_domaene text)` / `public.autopilot_tx(p_domaene text)` | `boolean` = `autopilot_darf(d, 4)` (tx : cache de l'instruction) | service_role | 20261214120000, redéfinis 120200 |
| `public.autopilot_stufen_lesen()` | `jsonb` `{ "netz": 4, "plan": 4, … }` ; `{}` clé AUS | authenticated (profil actif) | 20261214120400 |
| `public.zwilling_autonomie_stufe(katalog_id text)` | `int` : le niveau d'une ligne du catalogue (ligne explicite > bereich > global ; plafonds lohn 1, paie 2) | service_role | 20261214120200 |
| `public.netz_automatik_heute()` → clé `je_bereich` | sous la maîtresse : `{ "<bereich>": { "automatisch_heute": n, "einspruch": n } }` (bereich : ressourcen, planung, … ; « ablaeufe » pour un Ablauf sans ancre ; code → bereich par `autopilot_bereich(code)`) ; la somme = les totaux ; aucun nom | Leitung seule (42501 sinon), inchangé | 20261214120600 |

Usage dans une fonction de domaine : `if public.autopilot_darf('plan', 4) then … agir seul … elsif public.autopilot_darf('plan', 3) then … préparer, attendre le Ja … else … proposer (comme aujourd'hui) … end if;`

## Client (`src/lib/autopilot/autopilot.js`)

| Export | Rôle |
|---|---|
| `autopilotAn(domaene)` | maîtresse AN ∧ domaine AN (clés seulement) |
| `autopilotStufenLaden(rpc?)` | lit `autopilot_stufen_lesen` ; échec → null. Appelé UNE fois au centre : `autopilotKarteGekommen` (dans `backendFlag.konfigSetzen`) le lance quand la carte des clés arrive avec la maîtresse AN ; AUS : aucun appel. Une fenêtre ne l'appelle plus elle-même (sauf relire après un Ja) |
| `autopilotStufe(domaene)` | 1..5, ou null (clé AUS, non lu, inconnu) |
| `autopilotDarf(domaene, noetig = 4)` | `autopilotStufe(domaene) ≥ noetig` |
| `AUTOPILOT_REGEL` | `{ VORSCHLAG: 2, NACH_JA: 3, ALLEIN: 4 }` |

Null / faux = le comportement d'aujourd'hui. Un exécuteur navigateur n'agit seul que si `autopilotDarf(d, AUTOPILOT_REGEL.ALLEIN)`.

## Accroche : UN interrupteur de fenêtre sur la page de réglage

Pour un réglage propre à une fenêtre (ex. AUTO-TERRAIN « Eskalation an die GF », éteint par défaut, décision de la propriétaire).
**Convention de fichier (obligatoire)** : l'inscription vit dans `src/modules/<module>/autopilot*/selbst.js` (un dossier dont le nom
commence par `autopilot`, directement sous le module, et un fichier `selbst.js`), par exemple
`src/modules/terrain/autopilotTerrain/selbst.js`. La page la charge d'elle-même (`import.meta.glob("../../*/autopilot*/selbst.js",
{ eager: true })` dans SelbstWahl.jsx) : rien d'autre à brancher. Le fichier ne fait que s'inscrire (aucun effet de bord d'écran).
Contenu :

```js
import { selbstSchalterRegistrieren } from "../zwillingRegler/selbst/selbst.js";
selbstSchalterRegistrieren({
  id: "terrain:eskalation_gf",          // <code fenêtre>:<nom>, unique
  bereich: "terrain",
  titel: "Eskalation an die GF",
  satz: "Wenn niemand reagiert, geht es an die Geschäftsführung.",
  lesen: async () => false,             // la valeur posée (la fenêtre la lit chez elle ; false tant que rien n'est posé)
  setzen: async (an) => ({}),           // sa porte d'écriture (RPC de la fenêtre : garde GF, verlauf, versions) ; { fehler } en cas de refus
});
```

La page « Wie selbstständig arbeitet dein Zwilling? » le montre sous les cinq choix (clé maîtresse AN seulement), un clic de la
Geschäftsführung = un `setzen(!an)`. Le stockage, le droit et la trace restent chez la fenêtre (sa migration, sa clé de domaine).

## NK d'AUTO-VERW → Netz (20261214120700, DOK 14.12)

- Faits serveur, groupe « regel » (`tagesbericht_netz_ereignisse_regel`, clé de groupe `netz:regel_server_1204`) : `regel:nk_frist_ueberschritten`
  et `regel:nk_wirksamkeit_offen`, objet = l'id du dossier NK (forme `[A-Za-z0-9_.-]{1,80}` ; un id hors forme est écarté). Source :
  `verw_nk_offene_schritte` (AUTO-VERW 20261214180100), lue À L'APPEL seulement si elle existe ; hors de ses clés
  (`autopilot:verw_1214` + `zwilling:autopilot_1214`) elle rend `{lauf:"aus"}` → aucun fait. `netz_motor_fakt_da` juge les deux sortes
  (une proposition se ferme quand le fait disparaît).
- Liens (client et bord `netz-vorschlaege`, `src/lib/zwilling/drahtNkVerw1214.js`), sous les deux clés — une RELANCE (DOK 14.12) :
  R40 / R41 **meldet** l'étape #2 « Maßnahme umsetzen » / #3 « Wirksamkeit prüfen » de l'Ablauf `nichtkonformitaet` qui TOURNE pour ce
  dossier (netzLauf : un « melden » de règle seulement sur un Ablauf en cours) ; S110 / S111 **startet** seulement si aucun ne tourne,
  et jamais deux (les deux faits s'excluent pour un dossier). `T2_REGELN` porte les deux sortes.
- Non classés dans `netz_schutz_klassen` : ils restent « neu » (un humain) tant que la Leitung ne les classe pas. Le bord n'est pas
  redéployé (rien posé en staging ni en prod).

## Avertissement préalable : client et irréversible (DOK 14.12, délégation de la propriétaire)

Obligatoire avant toute action qui touche un client (`kunde`) ou qu'on ne peut pas défaire (`unumkehrbar`) : jamais « seul » d'emblée.
Netz : sous la clé, ces gestes sont plafonnés au niveau 2 (`netz_motor_stufe`, 120100) — l'annonce part, le délai d'opposition
(`einspruch_stunden`, 24 Std. par défaut) court, puis seulement le geste. Une fenêtre de domaine fait de même : `autopilot_darf(d, 4)`
ne suffit pas pour un tel geste ; elle annonce d'abord et attend le délai sans « Nein ». Argent hors paie : suit le niveau réglé ;
paie : toujours 1 (proposer). Étape morte : 14 jours.
