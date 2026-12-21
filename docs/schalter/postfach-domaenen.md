# Interrupteur `read_from["postfach:domaenen"]` — la boîte commune par domaine (T39)

M3.allumage37, 13.11.2026, à partir du code de T39 (branche `m3/t39-37-1113` @58f7132906, monté au train 37).
Concept : `docs/KONZEPT-POSTFACH-PRO-PROFIL-2026-10-09.md` (§3, §4, §5). **Aucune migration, aucun Edge : client seul.**
**Ce document ne bascule rien.** Seul A bascule, sur preuve, staging d'abord, puis prod.

## Où la clé est lue

- Constante : `src/modules/postfachDomaenen/logik.js:21` (`POSTFACH_SCHALTER = "postfach:domaenen"`).
- Lecture : `src/modules/datencenter/components/DatencenterView.jsx:478`, `<DomaenenPostfach an={schalterAn(POSTFACH_SCHALTER)} />`.
- `schalterAn` (`src/data/backendFlag.js:169-172`) : `konfig[cle] === "an"`. **Valeur EIN = `"an"`.** Absente ou toute autre valeur = AUS.
- Point de montage : `src/modules/postfachDomaenen/DomaenenPostfach.jsx:117-118` : `if (!an) return null;`.

## Ce que fait chaque valeur

| Valeur | Comportement |
|---|---|
| absente / tout sauf `"an"` (**Standard : AUS**) | Comme aujourd'hui. Rien n'est monté. Aucune source n'est importée ni lue. |
| `"an"` | Au Datencenter, au-dessus des « Blicke » : un volet repliable « 📥 Postfach ». Il a un onglet par domaine que le profil **ouvre déjà**, et trois lectures : « Zu erledigen » (par urgence), « Nach Zeitraum » (Tag, Woche, Monat, Jahr), « Abdeckung » (Kraftstoff et Material seulement). |

Les domaines et leurs sources (`src/modules/postfachDomaenen/quellen.js`) passent par la même porte de lecture que leur écran :

| Domaine | Vue qui l'ouvre | Source |
|---|---|---|
| Kraftstoff-Postfach | `fuel` | `kraftstoffRepository.leitstand()` |
| Material-Postfach | `material` | `materialRepository.uebersicht().miete` |
| Lohn-Postfach | `lohn` | `kraftstoffRepository.lohnabzuege()` |

- Un domaine dont le profil n'ouvre pas l'écran n'est **ni montré ni lu** (`sichtbareDomaenen`, `ansichtenVon` : matrice des droits comprise).
- L'écran **n'écrit rien** et ne possède aucune donnée. Chaque entrée renvoie à l'écran qui la traite (`zuSchirm`). Une entrée sans écran a son bouton grisé, avec le titre « Kein Ziel zum Öffnen ».
- Une source qui échoue s'affiche comme muette, avec son motif. Elle n'est jamais comptée comme un zéro.
- Montants : les titres Kraftstoff et Lohn citent un montant (Tankgeld proposé, Lohnabzug). Seuls les profils qui ouvrent déjà `fuel` ou `lohn`, et donc lisent déjà ces montants, les voient.

## Qui perd quoi

**Personne ne perd rien.** Aucun droit n'est retiré ni donné. Aucun geste ni aucune vue d'aujourd'hui ne change. C'est une vue de lecture en plus, dans un volet fermé par défaut.
Coût : sous EIN, un profil qui a `fuel`, `material` ou `lohn` lit ces sources à l'ouverture du Datencenter. Les lectures se font même volet fermé, car le contenu est monté dans le `<details>`. Ce sont les lectures que ses écrans font déjà.

**Classe : A (affichage).**

## Banc

`src/modules/postfachDomaenen/__tests__/t39-domaenen-postfach.test.jsx` : ① domaines = vues du profil ; ② source invisible jamais lue ; ③ à ⑤ les trois lectures ; ⑥ source muette ≠ zéro ; ⑦ profil Material : boîte Material seule ; ⑧ AUS : rien n'est monté.

## Allumer (A, après la preuve)

```sql
update public.app_config set value = value || jsonb_build_object('postfach:domaenen','an') where key = 'read_from';
```
Preuve : `select coalesce((select value ->> 'postfach:domaenen' from public.app_config where key = 'read_from'), '∅') as wert` → `an`.
Le cache `read_from` se relit toutes les 5 minutes. Aucun déploiement n'est nécessaire.

## Retour arrière

```sql
update public.app_config set value = value - 'postfach:domaenen' where key = 'read_from';
```
Effet en 5 minutes au plus. Rien n'a été écrit, donc il n'y a rien à défaire.

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „datencenter“ (Standard: alle Büro-Profile; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:5931` (`view==="datencenter"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
