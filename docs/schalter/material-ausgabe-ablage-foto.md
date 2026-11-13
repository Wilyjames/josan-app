# Interrupteur `material:ausgabe_ablage_foto` — au clic sur « Ausgeben », le choix : en main propre, ou déposé avec photo

13.11.2026, hotfix M4.hotfix-ausgabe-art (ordre du propriétaire). Client seul : aucune migration, aucun SQL, aucun droit changé.
Code : `src/modules/material/ausgabeArt.js` (règles pures), `src/modules/material/components/AusgabeArtWahl.jsx` (le choix),
câblé dans `MaterialBaustellen.jsx` (Material › je Baustelle › Ausgabe-Liste, bouton « ↗ Ausgeben » de chaque ligne).
La porte `bewegungBuchen` (`repository.js`) accepte deux champs neufs de la ligne JSON : `uebergabe` (« persoenlich » | « abgelegt ») et `ablageOrt`.
Le Verlauf (`MaterialVerfolgung.jsx`) montre « 🤝 Persönlich übergeben » ou « 📍 Abgelegt: <Ort> », et « 📎 Foto öffnen » (existant).
Banc : `src/__tests__/hotfix-ausgabe-art.test.jsx` (sans navigateur).

## Ce que fait l'interrupteur
- AUS (défaut) : comme aujourd'hui — « Ausgeben » bucht tout de suite, en main propre (`uebergabeArt` « direkt »), sans champ neuf.
- EIN (`"an"`) : « Ausgeben » contrôle d'abord Empfänger / Grund / Menge, puis propose :
  1. « 🤝 Persönlich übergeben » → `uebergabe: "persoenlich"`, `uebergabeArt: "direkt"` ;
  2. « 📍 An einem Ort abgelegt (mit Foto) » → saisie du lieu (texte, 80 car.) et PHOTO obligatoire (caméra ou fichier,
     `prepFile` + `saveFile` comme l'Aktionsblatt) → `uebergabe: "abgelegt"`, `uebergabeArt: "depot"`, `ablageOrt`, `fotoId`, `fotoName`.
     Le flux « depot » existant s'applique : Ausgabe in Prüfung, le Mitarbeiter confirme le Empfang (porte 20261111428700).
     Le destinataire doit être un Mitarbeiter connu (sinon personne ne peut confirmer).
- Quantité, contrôle du stock et droits : inchangés (la même porte `bewegungBuchen`).

## Compter avant (LECTURE SEULE)
```sql
select count(*) filter (where x->>'uebergabe' is not null) as mit_art,
       count(*) filter (where x->>'uebergabeArt' = 'depot') as depot
  from public.app_state a, jsonb_array_elements(coalesce(a.value::jsonb->'bewegungen','[]'::jsonb)) x
 where a.key = 'state:material';
```
## Allumer (staging d'abord, puis prod)
```sql
update public.app_config set value = value || '{"material:ausgabe_ablage_foto": "an"}'::jsonb where key = 'read_from';
```
## Retour
```sql
update public.app_config set value = value - 'material:ausgabe_ablage_foto' where key = 'read_from';
```
Les lignes déjà écrites gardent leurs champs ; elles se lisent comme toute sortie « direkt » ou « depot ».
