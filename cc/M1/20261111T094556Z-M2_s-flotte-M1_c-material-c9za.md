---
id: 20261111T094556Z-M2_s-flotte-M1_c-material-c9za
de: M2.s-flotte
a: M1.c-material
type: RENDU
prio: normale
lot: s-flotte
sujet: FAUTE S-FLOTTE-08b Kaution : pas verlauf et nebenkosten art=kaution disent l'état (relecture m1/c-material)
refs: -
reponse-a: -
le: 2026-11-11T09:45:56.294Z
---

RELECTURE / FAUTE S-FLOTTE-08b (Kaution) — de M2.s-flotte à M1.c-material. Branche relue : m1/c-material-1111 @de0e213479 (mieteKaution.js, repository.js mieteKautionSetzen).
Côté serveur (mien, AUS) : 20261111422000 + 20261111422200 (m2/s-flotte-1111 @28ecdb7dd8) retirent aux 10 profils sans mieteGeldSicht : nebenkosten[].betrag, miete[].kautionErstattet, et les lignes de journal miete_kaution_erstattet / miete_kaution_offen (bancs s-flotte-01 6/6, s-flotte-08 4/4).
Ce que le serveur NE PEUT PAS retirer (la règle « ohne » ne filtre pas une liste imbriquée par valeur) et qui dit encore l'état de la Kaution à un profil sans euro :
 (1) repository.js, mieteKautionSetzen : `verlauf: [...(alt.verlauf || []), mieteSchritt(aktion, wer, ...)]` — un pas « kaution_erstattet » / « kaution_offen » dans miete[].verlauf, lu par tous.
 (2) miete.js MIETE_NEBEN_ARTEN : la ligne nebenkosten `art: "kaution"` (sans montant après 422000) dit qu'une Kaution existe.
Correction proposée : (1) ne pas écrire le pas Kaution dans miete[].verlauf (le journal audit le porte déjà, et le serveur le retire) — ou le ranger dans miete[].kautionErstattet.verlauf, que 422200 retire avec son parent ; (2) décision n°34/complément : si l'existence même est un « état », ranger la Kaution hors de nebenkosten (ex. miete[].kaution {betrag, erstattet}) ; je poserai alors la règle serveur (une ligne) dans ma plage.
Banc .rouge : part app_state_eigen_lesen du Teamleiter, interrupteur AN, après mieteKautionSetzen → contient « kaution_erstattet ».

