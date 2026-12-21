# `read_from["ueberwachung:kosten_material_1123"]` — Überwachung : « Kosten je Abteilung », ligne « Material » (Mietmaterial)

M8, 23.11.2026, ordre du propriétaire n°1065 (suite de n°1020). Clé **CLIENT** (lue par `schalterAn`, comme
`ueberwachung:kosten_abteilung_1122`), aucune migration, aucune écriture. Bancs : `src/__tests__/m8-n1065-kosten-material/`.

## Ce que fait la clé

| valeur | effet |
|---|---|
| absente / toute valeur sauf `"an"` (**défaut : AUS**) | le bloc « KOSTEN JE ABTEILUNG » d'aujourd'hui, **à l'octet** (banc : empreinte sha256 du bloc mesurée sur la base b2c249406d) : les 4 lignes Kraftstoff, Unterkunft, Schulung, Fuhrpark, les mêmes totaux ; aucune requête de plus (`useQueries` reçoit une liste vide, rien n'entre dans le cache) |
| `"an"` | une cinquième ligne « 🧰 Material » : le coût du **Mietmaterial** (matériel loué) dans la fenêtre choisie (Tag / KW / Monat) ; elle entre dans le total ; clic → l'écran Material (`goto("material")`) |

N'agit que si le bloc lui-même est allumé (`ueberwachung:kosten_abteilung_1122 = "an"`) : sans lui, rien n'est rendu ni lu.

Code : `src/modules/koordination/kostenAbteilung.js` (`kostenMaterialAn`, `materialKosten`, `KOSTEN_MATERIAL`),
`src/modules/koordination/components/KostenJeAbteilung.jsx` (la requête et la ligne), `TeamleiterBereich.jsx#UeberwachungTab`
(passe `drole={akteur}` au bloc). App.jsx non touché.

## Aucune formule nouvelle — la source

| Abteilung | vue (droit + clic) | somme = | porte existante |
|---|---|---|---|
| Material | `material` | part du loyer de chaque location **non archivée** qui tombe dans les jours de la fenêtre : loyer au jour le jour même, semaine de location commencée sur son premier jour, forfait et frais annexes au jour du Beginn ; **Kaution exclue** (hinterlegt) ; une location encore dehors compte jusqu'à aujourd'hui | `material/materialWoche.js#mieteKostenInTagen` |

Pourquoi cette porte : c'est la seule qui découpe le coût d'une location sur un ensemble de jours **libre**. `mietKosten`
(`miete.js`) rend le total sans fenêtre ; `kostenImMonat` / `mieteSummen(…, monat)` ne savent que le mois civil (ni le jour,
ni la KW à cheval sur deux mois). Mêmes règles que `kostenImMonat` : le banc vérifie que le mois = la Buchhaltung
Mietmaterial du même mois. Storniert / archiviert écartées, comme le Wochen-Recap (`mieteLaufendInWoche`) et la vue active
de la Buchhaltung (`mieteFiltern`, archiv=false).

Requête : celle de l'écran Mietmaterial, `material/hooks.js#useMaterial` (`["material","inventar"]`,
`materialRepository.uebersicht()`, tiroir `miete`) : même cache, pas de seconde lecture.

## L'argent et les droits

- **Montants** : la ligne n'a un montant que si le profil lit les montants du Mietmaterial — la règle de l'écran
  Mietmaterial, `miete.js#mieteGeldSicht(drole)` (droit `material.miete_geld`, semence `MIETE_GELD_ROLLEN`). Sinon
  « nicht gemessen » (grund `geld_verborgen`), jamais 0, et la requête reste éteinte (`enabled: false`).
  `geld_sicht.material` (`src/lib/geldSicht.js`, docs/schalter/geld-sicht.md) est l'interrupteur **serveur** qui retire ces
  champs des lignes livrées aux profils sans ce droit ; côté client il n'y a rien d'autre à lire que ce droit — un profil
  sans `material.miete_geld` n'a donc jamais de montant ici, que `geld_sicht.material` soit « ein » ou non.
- **Vue** : un profil qui n'ouvre pas la vue `material` (`istErreichbar("material")`) : « nicht gemessen » (grund
  `kein_recht`), requête éteinte.
- Aucune somme par personne, aucune donnée de paie : seul le tiroir `miete` est lu, sommé par fenêtre.

## Allumer (staging d'abord)

```sql
update public.app_config set value = value || '{"ueberwachung:kosten_material_1123":"an"}'::jsonb where key = 'read_from';
```

## Retour arrière : mettre « aus » par UPDATE — ne jamais retirer la clé

```sql
update public.app_config set value = value || '{"ueberwachung:kosten_material_1123":"aus"}'::jsonb where key = 'read_from';
```

Toute valeur autre que `"an"` vaut AUS : le bloc redevient celui à 4 lignes au prochain rafraîchissement de la carte,
sans déploiement. La clé reste dans `read_from` (trace de la décision) ; on ne la supprime pas.

## ETAT-CIBLE.json — pas d'entrée, volontairement

Comme `ueberwachung:kosten_abteilung_1122` : clé client, non lue par une migration ; le banc T12 exige l'égalité exacte
d'ETAT-CIBLE.json avec les gardes lues par une migration. État cible : prod null, staging null, valeur_ein "an".
