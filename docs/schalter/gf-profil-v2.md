# Interrupteur `read_from["gf:profil_v2"] = "an"` (M3.gf38, L1-L4)

13.11.2026. Profil Geschäftsführung restructuré : ordre du propriétaire du 13.11 (Aufgabenblick, résumé, contrôle par Abteilung).
Aucune migration, aucune écriture neuve. Lecteur : `schalterAn` (src/data/backendFlag.js), valeur **"an"** ; absent ou toute autre valeur = AUS.
État : **AUS partout** (aucune entrée).
Bancs : `src/modules/koordination/__tests__/gf38-abteilungs-kontrolle.test.js`, `src/modules/koordination/__tests__/gf38-aus-bit-genau.test.jsx`.

## AUS (défaut)
GfCockpit rend au bit près l'écran d'aujourd'hui, en chefin et en master (banc `gf38-aus-bit-genau`) : les vues `gfaufgaben` et `gfkontrolle` tombent dans `default` (Zahlen-Cockpit). Aucune lecture en plus (les données des tuiles étaient déjà calculées ; `kachelDaten` ne fait que les nommer).

## EIN (`"an"`)
- vue `gfaufgaben` → **Aufgabenblick** : Offene Entscheidungen (la file du profil), Meine Aufgaben, Neue Berichte, Ziele zu prüfen.
- vue `gfkontrolle` → **Lagebild** (Ampel globale, Gewinn, Abteilungen « handeln », décisions ouvertes) + **Abteilungen im Blick** : une Kachel par Abteilung (les 8 tuiles existantes + Projektmanagement si lu, Qualitätsmanagement, Unterkunft & Fahrten, Koordination), Ampel `im Plan / beobachten / handeln / nicht gemessen`, nombre de décisions ouvertes, bouton « Details ansehen » vers l'écran existant (lecture, seulement si la vue est atteignable).
- Les deux vues ne sont dans aucun menu tant que L6 (NAVG App.jsx + DISPO_ALLOW roles.js, jeton M1) n'est pas posé. Sans L6, l'interrupteur n'a aucun effet visible.

## Droits
Aucun droit retiré, aucun droit ajouté. Disposition et Kommunikation inchangées.

## Allumer (A seul, staging d'abord)
```sql
update public.app_config set value = value || '{"gf:profil_v2": "an"}'::jsonb where key = 'read_from';
```
Recette locale : surcharge `v2:read_from` (vite, `?demo=…`).

## Retour
```sql
update public.app_config set value = value - 'gf:profil_v2' where key = 'read_from';
```

## L6 · le menu GF (13.11.2026, réponse du propriétaire : « Oui sort tout du menu sauf Disposition et Kommunikation » ; réécrit le 14.11, décision M4 …44fl)
Avec "an", et pour le profil chefin seulement :
- en tête, GESCHÄFTSFÜHRUNG : une seule entrée, le cockpit (`gfcockpit`, écran d'arrivée). Il porte 4 ONGLETS (`GfReiter.jsx`) : Aufgabenblick (ouvert d'abord), Lagebild, Abteilungen im Blick, Steuerung & Leitlinien. Même vue, même droit `ansicht.gfcockpit` ;
- puis PLANUNG (Material et Kraftstoff y sont), KOMMUNIKATION, UNTERKUNFT & FAHRTEN : copiés de NAVG tels quels, dans l'ordre de NAVG ;
- tout le reste sort du MENU, mais pas des droits : on y arrive par « Details ansehen ».
- `DISPO_ALLOW` n'est PAS touché : aucune vue neuve, aucun droit neuf, aucune migration (la première version ajoutait 3 vues au roles.js l.223 : 3 droits sans libellé dans les Stammdaten même AUS, et 13 bancs rouges).
AUS : `gfNav` rend NAVG lui-même, donc le menu ne change pas ; l'écran d'arrivée reste la Lage ; GfCockpit rend le cockpit d'aujourd'hui (sans onglets).
Lignes : travail/M4/lignes/T41/GF-04.txt (App.jsx 7 lignes, roles.js 1 ligne : l'arrivée).
Banc : src/modules/koordination/__tests__/gf38-l6-menu.test.js.
