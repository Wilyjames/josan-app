# nav:ordnung_premium_1214 — la barre verticale rangée, « Cockpit » en tête (hotfix de la propriétaire, 14.12)

Clé client seule (pas dans ETAT-CIBLE, pas de migration). Lue par `src/lib/navOrdnungPremium1214.js` (`navOrdnungAn()`,
même carte que `backendFlag.schalterAn`). Livrée **AUS**.
Demande : propriétaire, 14.12 (capture de la barre verticale, ordinateur) → Z1 → HF-NAV, puis trois précisions de Z1
(nom de « Regler », tout en allemand, « Digitaler Zwilling » gardé).

## Où ça se branche (App.jsx : aucune ligne touchée)

| Endroit | Sous la clé (`"an"`) | AUS |
|---|---|---|
| `tagesberichtNav` (`src/modules/tagesbericht/schalter.js`), dernier module appelé par App.jsx sur le menu (l. 4041) | rend le menu rangé par `navPremium` (`gemeinsam/zentralen.js` → `navOrdnen`) | le tableau d'hier, le même |
| `zentraleVon` (`gemeinsam/zentralen.js`) | la Zentrale `assistenz` porte le titre « Cockpit » → barre, bande de Zentrale, fil d'Ariane (NavFaden), loupe (globalSuche) | l'objet de `ZENTRALEN`, le même |
| `gruppenOrdnen` (`src/lib/menue.js`) | l'ordre de la maison tient : « Nach Nutzung ordnen » (coché par défaut) ne déplace plus les sections, Cockpit reste premier ; la barre du bas du téléphone garde son choix d'hier (menu d'avant le rangement, usage compris) | la suite d'hier |
| `ReglerAnsicht` (`zwillingRegler/etape7/ReglerSeite.jsx`) | le titre de la page du menu = « Zwilling-Steuerung » | « Regler & Simulation » |
| `tagesberichtSchalterStand` | + 128 (la coque repeint quand la clé bascule) | la valeur d'hier |
| `fadenBauen` (`src/lib/navigation/faden.js`, l. 16 et 41) | le fil d'Ariane nomme l'écran `cockpit` « Tagesübersicht » (`eintragWort`) | le libellé de NAVG |
| `pjBereichKopf` (`src/modules/projekte/pjKopf.js`), déjà appelé par App.jsx pour le titre de la barre du haut (`pjKopfTitel||label`) | vue `cockpit` → « Tagesübersicht » | null : le titre d'aujourd'hui |

Ce qui ne change pas : id des vues, vues, droits (`DISPO_ALLOW`, `allow`), ancres d'entrée `menue-eintrag-<vue>`,
icônes, compteurs, écrans repliés sous leur Zentrale (même tête, mêmes membres), onglets internes des modules, la paie.
La table `ZENTRALEN` elle-même n'est pas modifiée (le nom passe par `zentraleVon`).
Les groupes (en-têtes cachés dans la barre plate) prennent le nom de leur section : leurs ancres `menue-gruppe-<GRP>`
suivent ce nom sous la clé.

## L'ordre (toutes les sections, chaque profil ne voit que les siennes)

1. **Cockpit** (Lage, Josan-Assistent, Entscheidungen)
2. Koordination
3. **Digitaler Zwilling · Mein digitaler Zwilling · Zwilling-Steuerung · Mein Tagesbericht · Tagesbericht · Stand** — groupés,
   juste après Koordination (3e et 4e demandes de la propriétaire, 14.12)
4. **Disposition · Kraftstoff** — juste après le Tagesbericht (5e demande de la propriétaire, 14.12)
5. **Kommunikation · Lohn & Gehalt** — dans les 10 premiers (2e demande : « dans les 10 ou 5 premiers » ; chefin/master :
   9e et 10e, plus tôt pour les autres profils)
6. Pilotage : Projekte · Projektierung (Sicherungsplanung) · Leistungsnachweise · Controlling · Qualitätsmanagement
7. Ressources : Personal · Material · Fuhrpark (avec « Fahrzeuge meines Teams ») · Unterkunft · Fahrgemeinschaften ; puis Protokoll & Archiv
8. (une entrée qu'aucune section ne nomme : ici, jamais perdue)
9. Verwaltung & System · **Mein Konto** (dernier)

## Ancien nom → nouveau nom

| Où | Ancien | Nouveau | Raison |
|---|---|---|---|
| Entrée (Zentrale `assistenz`) | Assistenz | **Cockpit** | choix de la propriétaire ; c'est le poste de pilotage (Lage, Assistent, Entscheidungen), mot courant en allemand |
| Entrée (vue `zwilling_regler`) + titre de sa page | Regler / Regler & Simulation | **Zwilling-Steuerung** | « Regler » n'est pas un nom professionnel ; l'écran pilote les objectifs du Digitaler Zwilling — décision Z1 |
| Écran de la Disposition (vue `cockpit`, « Der Tag auf einen Blick ») : bande, barre du haut, fil d'Ariane, loupe | Cockpit | **Tagesübersicht** | homonyme du nouveau « Cockpit » ; dit ce que l'écran montre (la journée en un coup d'œil) — décision Z1 |
| Entrée | Digitaler Zwilling | Digitaler Zwilling (gardé) | allemand correct, la propriétaire tient au nom |
| Entrée | Mein digitaler Zwilling | gardé | idem |
| Entrée | Controlling | gardé | terme de gestion établi en allemand (fonction « Controlling » des entreprises) ; « Kennzahlen » serait plus étroit (Rentabilität, Kostenmodell, Zuordnung) |
| Entrée | Koordination, Disposition, Projekte, Leistungsnachweise, Qualitätsmanagement, Personal, Material, Fuhrpark, Unterkunft, Fahrgemeinschaften, Kraftstoff, Kommunikation, Mein Tagesbericht, Lohn & Gehalt, Verwaltung & System, Mein Konto | gardés | noms métier allemands déjà justes |
| Entrée | Protokoll & Archiv | gardé | dit exactement le contenu (Dokumentation, Verlauf) ; l'inverser n'apporte rien |
| Groupe (caché) | SMART | COCKPIT | mot anglais retiré |
| Groupe (caché) | GESCHÄFTSFÜHRUNG, KOORDINATION, STEUERUNG | KOORDINATION / DISPOSITION / CONTROLLING selon la Zentrale de l'entrée | un groupe = une section |
| Groupe (caché) | PLANUNG | DISPOSITION (+ LEISTUNGSNACHWEISE pour `ln`) | le nom affiché de la section |
| Groupe (caché) | STATISTIK | CONTROLLING | idem |
| Groupe (caché) | PROJEKTMANAGEMENT | PROJEKTE | idem |
| Groupe (caché) | QUALITÄT | QUALITÄTSMANAGEMENT | idem |
| Groupe (caché) | PERSONAL & KOSTEN | PERSONAL | idem |
| Groupe (caché) | UNTERKUNFT & FAHRTEN | UNTERKUNFT · FAHRGEMEINSCHAFTEN | deux Zentralen, deux sections |
| Groupe (caché) | TAGESBERICHT | DIGITALER ZWILLING · TAGESBERICHT | le Zwilling séparé des entrées personnelles |
| Groupe (caché) | MEINE AUFGABEN | KOORDINATION ou PROTOKOLL & ARCHIV (Zentrale de « Meine Aufgaben » pour ce profil) | idem |
| Groupe (caché) | PROTOKOLL | PROTOKOLL & ARCHIV | idem |
| Groupe (caché) | LOHN | LOHN & GEHALT | idem (la paie elle-même : rien) |
| Groupe (caché) | VERWALTUNG, SYSTEM | VERWALTUNG & SYSTEM | une Zentrale, une section |
| Groupe (caché) | TEAM | MEIN KONTO | idem |

Points vus, laissés tels quels (décision Z1) : « System-Health » (Verwaltung & System), « Datencenter », « Zahlen-Cockpit ».
« WhatsApp » et « ADAC » sont des marques. Sous la clé, « Nach Nutzung ordnen » ne déplace plus les sections (décision
acceptée par Z1) ; les ancres de groupe `menue-gruppe-<GRP>` suivent le nom de section (acceptée) ; le fil d'Ariane de la
Zwilling-Steuerung n'existe ni avant ni après (fadenBauen lit NAVG, sans les vues du Zwilling ; acceptée).

**Allumer** (avec l'accord de la propriétaire).
`update public.app_config set value = value || '{"nav:ordnung_premium_1214":"an"}'::jsonb where key = 'read_from';`
**Contrôle.** Barre latérale (1440) et tiroir du téléphone (390) : « Cockpit » est la première ligne, « Mein Konto » la
dernière, les trois lignes du Digitaler Zwilling se suivent ; « Nach Nutzung ordnen » coché ou non : même ordre.
**Zurück.** `update public.app_config set value = value - 'nav:ordnung_premium_1214' where key = 'read_from';`

**Banc.** `src/__tests__/hf-nav-ordnung-1214/nav-ordnung.test.js` (paires AUS pour les 16 profils et six cartes ; AN :
Cockpit en tête, ordre des sections, mêmes entrées / icônes / têtes de Zentrale, ordre tenu avec Nach Nutzung, barre du bas inchangée,
bande / fil d'Ariane / loupe / barre du haut, « Tagesübersicht » AN et AUS). Captures : `docs/releves/nav-ordnung-1214/`.
