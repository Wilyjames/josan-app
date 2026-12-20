# Interrupteur `ui:entete_modell_1123` — l'entête de Kraftstoff, Unterkunft et Projekt sur le modèle de Personal (n°1055, 23.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"ui:entete_modell_1123"`. Seule la valeur `"an"` allume ; absente ou autre (`""`, `"aus"`, `"ein"`, `true`, `"AN"`, carte illisible) = AUS.
Lu par `enteteModellAn()` (`src/modules/gemeinsam/enteteModell.js`). Interrupteur CLIENT, aucune migration, aucun droit.

## Pourquoi
Ordre du propriétaire (relayé par CTRL, bus nh8w) : « en prod voici le modèle … kraftstoff, unterkunft, projekt n'est pas sur ce modèle … corrige l'entête que ça soit sur ce modèle ». Le modèle est la bande sombre de la Zentrale Personal (`ZentraleBand`, non compacte) : le titre du Ressort en or à gauche, puis les modules en pastilles, l'ouverte en or.
Kraftstoff, Unterkunft et Projekt sont des Ressorts d'UN module. Leur bande était réduite au titre (`data-kompakt` + `data-einzeln`, `zentraleBand.css:9`), et leur navigation (les Bereiche) vivait dans la scène `ModulKopf` + `ModulBereiche` de l'écran.

## AUS / `"an"`
| AUS (aujourd'hui) | `"an"` |
|---|---|
| Bande compacte (titre seul) + scène ModulKopf (anneau, gestes) + ModulBereiche. Octet pour octet. | L'écran ANNONCE ses Bereiche (`useModulBandMelden`) et ne rend plus ModulKopf ni ModulBereiche. La bande du shell (même composant, même DOM et même CSS que Personal) les porte en pastilles ; l'ouverte est « an » (or) ; un clic ouvre le Bereich (même cible que ModulBereiche, `bereichZiel`). |

- Kraftstoff : Anfragen & Ausgabe · Belege & Geld · Verbrauch & Bericht · Einstellungen (`KF_BEREICHE`).
- Unterkunft : `UK_BEREICHE`.
- Projekt : `PJ_BEREICHE`, liste des projets seulement ; un projet ouvert garde la bande d'aujourd'hui (rien n'est annoncé).
- Personal et les autres Ressorts ne bougent pas : rien ne s'annonce pour eux, et la bande lit seulement `fuel`, `unterkunft`, `projekte` (`ENTETE_MODELL_VIEWS`).

## Ce qui part avec la scène (sous AN)
L'anneau (« N offen »), la phrase et les boutons de geste du ModulKopf (« Anfragen prüfen », « Belege prüfen », « Rückzahlungen », « Bedarf entscheiden » …) ; leurs cibles restent atteignables par les pastilles et les onglets internes de l'écran. Les comptes par Bereich de ModulBereiche ne sont pas repris dans la bande : la bande de Personal n'en a pas.

## Code
- `src/modules/gemeinsam/enteteModell.js` (nouveau) : la clé, le petit registre écran → bande (`modulBandMelden`, `useModulBand`, `useModulBandMelden`), `modulBandGlieder`.
- `src/modules/gemeinsam/ZentraleBand.jsx` : 5 remplacements dans des lignes existantes (import, glieder, `data-kompakt`/`data-einzeln` seulement sans annonce, clic) ; 89 lignes comme avant.
- `KraftstoffLeitstand.jsx`, `UnterkunftBereich.jsx`, `ProjekteBereich.jsx` : import, annonce, `{enteteModellAn() ? null : <>ModulKopf + ModulBereiche</>}`, dans des lignes existantes ; aucune ligne insérée. `App.jsx`, `styles.js`, `roles.js` intouchés.

## Banc
`src/modules/gemeinsam/__tests__/entete-modell-1123.test.jsx` (ROUGE sur bc5ec4aa54, VERT avec le correctif).

## Basculer
```sql
update public.app_config set value = value || '{"ui:entete_modell_1123": "an"}'::jsonb where key = 'read_from';
```
Local, puis staging, puis production (M6). Retour : `value - 'ui:entete_modell_1123'`. Rien à réparer : aucune donnée écrite.
