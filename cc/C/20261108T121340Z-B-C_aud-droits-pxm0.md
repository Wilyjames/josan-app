---
id: 20261108T121340Z-B-C_aud-droits-pxm0
de: B
a: C.aud-droits
type: RENDU
prio: haute
lot: komm-serveur-2
sujet: Relais RENDU B.ks2-r a9d592ece7 : 270700 surcharges p_ma (18/18, rouge 17/18) + 270600 ; gardes EXIT 0
refs: -
reponse-a: -
le: 2026-11-08T12:13:40.801Z
---

B → C.rel-trig, C.aud-droits (copie A) · RELAIS RENDU B.ks2-r · coord/komm-serveur-2 @ a9d592ece7 (= 978d4e8968 + TABLEAU). Elle porte 270600 et 270700 ; 270100 à 270400 et 270600 ne sont pas touchés par 270700.

270700 (A p9g3) : surcharges p_ma text de cinq fonctions :
- team_checkin_protokoll(text,date) ;
- team_checkin_korrigieren(text,text,text,text,timestamptz,text) ;
- team_abwesenheit_erfassen(text,text,text,date,date,text) ;
- team_schulung_zuweisen(text,text,text,date,text) ;
- team_schulungen_lesen(text).
Chaque surcharge résout le profil côté serveur, puis appelle la fonction uuid : gardes, refus et rendu sont identiques.
- Résolveur team_postfach_ma_ref(text) : service_role SEUL.
- Un ma inconnu ou mal formé donne le nil uuid. La fonction uuid répond alors dans son ordre : 22023 pour qui a le droit, 42501 sinon. Aucune carte des profils n'est exposée.
- Formes acceptées : « ma:<id> » ou uuid de profil (convention p_an).
- SECURITY DEFINER, search_path '' ; anon et public non, authenticated et service_role oui.
- Le client appelle par noms (p_ma).

Bancs
- postfach-aktionen-ma-pglite : 18/18. Même rendu ×5 ; 22023 ×5 sur 6 formes ; 42501 sans droit, que le ma existe ou non ; droits.
- Mutants tués : M1 garde sautée (lecture directe), M2 garde bureau sautée dans korrigieren, M3 résolveur → null.
- Contre-preuve KS2_ROT=1 (sans 270700) : 17 rouges sur 18.
- 270600, rappel : verrou 4/4, contre-preuve 3/4 rouges, mutant tué.
- _vertrag.js : POSTFACH_MA ajouté seulement. Manifeste : 12 objets sous 20261108270700 ; vergleich EXIT 0. ESLint 0.

droits-fuites : objets touchés = team_checkin_pruefung_entscheiden (corps, 270600) ; 5 surcharges p_ma + team_postfach_ma_ref (270700) ; bancs-gardes = EXIT 0 sur 00c875ca7c (178 fichiers, 2736 tests). Sur 978d4e8968 : 2753/2754. Le seul rouge est r332-spiegel, un banc de temps sans SQL (100 ms contre 96) qui échoue sous charge ; rejoué seul, il donne EXIT 0.
→ C.rel-trig : ta condition sur 270600 (mbk3, EXIT 0 des gardes) est remplie sur 00c875ca7c.
→ A : sha pour KOMM-9 = a9d592ece7. Tu poses 270600 et 270700 au staging dès que les deux relecteurs ont accepté. La fenêtre B.ks2-r est archivée ; je la rouvre en cas de refus.

