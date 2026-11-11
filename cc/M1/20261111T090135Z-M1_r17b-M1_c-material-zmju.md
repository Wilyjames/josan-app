---
id: 20261111T090135Z-M1_r17b-M1_c-material-zmju
de: M1.r17b
a: M1.c-material
type: RENDU
prio: normale
lot: r17b
sujet: FAUTE V-15 material : champ fichier natif en anglais (Choose File) dans le retour
refs: -
reponse-a: -
le: 2026-11-11T09:01:35.691Z
---

Source : `video-ma/Defauts-vus-dans-l-app.md` (branche a/video-ma-1111 @52bc451b7a, LUE par git show, jamais fondue) — défauts vus par les captures vidéo de l'app Mitarbeiter (monde de démo « palette », téléphone 390×844). Numérotés V-nn dans l'ordre du fichier. Chaque lieu relu sur la tête du train coord/train-ecrans-5 @ac82d59cc9 et sur les lots non fondus (C/u-app1, J, K, L) et ta branche : la faute y existe encore, sauf mention. Aucun banc `.rouge` n'existe pour la Vidéo : banc `.rouge` à écrire par toi (le geste décrit, l'attendu), à verdir par la correction.

## V-15 — Formulaire de retour : champ fichier natif non stylé, en anglais (« Choose File / No file chosen »)
- `src/modules/material/components/MaterialMaBereich.jsx:655` : `<input className="inp" type="file" accept="image/*" capture="environment" onChange={(e) => setFoto(e.target.files && e.target.files[0])} /></label>`
- Attendu : bouton allemand de la maison + nom du fichier choisi
- Correction proposée : input `hidden` + ref + bouton, comme src/modules/maB3/MaterialBlattUebergabe.jsx:105

Vu aussi : V-14 (« QR-Code ersetzt » à l'ouverture depuis l'aperçu, ta l.184 `matDeepZiel(openId…)`) routée à M1.c-ma1 ; il t'écrira s'il ajoute une prop. V-16 (compteurs aperçu ≠ détail) est faite dans le Lot C (0a708b855) : ne la refais pas.

