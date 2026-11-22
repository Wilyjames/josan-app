# `read_from["ueberwachung:kosten_abteilung_1122"]` — Überwachung : « Kosten je Abteilung » (Tag / KW / Monat)

M8, 22.11.2026, ordre du propriétaire n°1020 (cadrage M6 + paie M3). Clé **CLIENT** (lue par `schalterAn`, comme
`gf:abteilung_steuerung_1119`), aucune migration, aucune écriture. Bancs : `src/__tests__/m8-n1020-kosten-abteilung/`.

## Ce que fait la clé

| valeur | effet |
|---|---|
| absente / toute valeur sauf `"an"` (**défaut : AUS**) | la vue Überwachung d'aujourd'hui, **à l'octet** (banc : empreinte sha256 du rendu de la base bc4cd2320d, teamleiter / chefin / master) ; le bloc n'est pas monté, aucune de ses requêtes n'existe |
| `"an"` | sous « KRAFTSTOFF — ABWEICHUNGEN (Vorschlag ≠ gesendet) », le bloc « KOSTEN JE ABTEILUNG » : une ligne par Abteilung, la somme de la période + un total ; sélecteur Tag / KW / Monat avec ‹ précédent / suivant › ; clic sur une Abteilung → son écran existant (`goto(view)`) |

Code : `src/modules/koordination/kostenAbteilung.js` (fenêtres, sommes, garde), `src/modules/koordination/components/KostenJeAbteilung.jsx`
(le bloc), garde dans `TeamleiterBereich.jsx#UeberwachungTab` (`ueberwachungKostenAn() && …`). App.jsx non touché.

## Fenêtres

Tag = le jour ; **KW = ISO, lundi–dimanche** (une KW à cheval sur deux mois garde ses 7 jours) ; Monat = mois civil.

## Aucune formule nouvelle — la source de chaque somme

| Abteilung | vue (droit + clic) | somme = | porte existante |
|---|---|---|---|
| Kraftstoff | `fuel` | ligne de la période du Kraftstoff-Bericht, colonne **gesendet / freigegeben** (`gesamtFreigegeben`) — jamais le Vorschlag ; abgelehnt exclues ; jour = jour de la Schicht (Berlin) | `kraftstoff/logic.js#berichtAggregat` + `periodenKey` |
| Unterkunft | `unterkunft` | **Soll** des contrats de logement sur la fenêtre (loyer du mois au prorata des jours, Leerstand compris) — le « Soll » de la Buchhaltung Unterkunft ; aucune retenue sur salaire, aucune part par personne | `unterkunft/buchhaltung.js#unterkunftNaechte` (`soll`) |
| Schulung | `kosten` | Kostenpositionen de catégorie `ausbildung` datées dans la fenêtre | `verwaltung/logic.js#kostenNachKategorie` |
| Fuhrpark | `fzkosten` | Kfz-Kosten datées dans la fenêtre | `fuhrpark/logic.js#kfzKostenSumme` |

Les requêtes sont celles des écrans propriétaires (`["kraftstoff","leitstand"]`, `UNTERKUNFT_QK` + `["unterkunft","vertraege"]`
+ `["unterkunft","zahlungen"]`, `["verwaltung","uebersicht"]`, `["fuhrpark","uebersicht"]`) : même cache, pas de seconde lecture.

## Conditions paie / protection des données (M3)

- (a) aucune Lohnkosten, aucun montant de paie : le module n'importe ni `firmenErgebnis`, ni `buildGeld`, ni un module `lohn/` ; banc « aucune source de paie lue ».
- (b) uniquement des sommes par Abteilung ; aucun montant par personne.
- (c) chaque somme = la tuile existante pour la même période (banc : Kraftstoff = `berichtAggregat`, Unterkunft = « Soll » de `UnterkunftBuchhaltung` pour le mois).
- (d) droits existants : une Abteilung dont la vue n'est pas dans les droits du profil (`istErreichbar(view)`, `roles.js`) n'est **pas lue** (`enabled: false`) et affiche « nicht gemessen », jamais 0 ; le total devient « Gesamt (gemessen) » et nomme les absentes. Ex. teamleiter : Fuhrpark (`fzkosten`) et Schulung (`kosten`) « nicht gemessen ».

## Limites connues

- Material, Verwaltung (autres catégories), LN : pas de somme de coûts datée par Abteilung dans l'app aujourd'hui → non affichés.
- Fuhrpark / Schulung : une position récurrente compte à sa date d'écriture (comme l'écran source, qui additionne `betrag`).

## ETAT-CIBLE.json — pas d'entrée, volontairement

`docs/schalter/ETAT-CIBLE.json` ne recense que les gardes LUES PAR UNE MIGRATION : le banc
`src/__tests__/m2-t12/t12-etat-cible-pglite.test.js` exige l'égalité exacte avec cet inventaire, et les clés client
(`gf:abteilung_steuerung_1119`, `gf:profil_v2`, `koordination:bericht_kennzahlen`…) n'y figurent pas. Une entrée
`read_from|ueberwachung:kosten_abteilung_1122` (prod/staging null, valeur_ein "an") a été essayée : T12 rougit. Elle
n'est donc pas posée ; état cible : prod null, staging null, valeur_ein "an".

## Allumer (staging d'abord)

```sql
update public.app_config set value = value || '{"ueberwachung:kosten_abteilung_1122":"an"}'::jsonb where key = 'read_from';
```

## Éteindre

```sql
update public.app_config set value = value - 'ueberwachung:kosten_abteilung_1122' where key = 'read_from';
```
