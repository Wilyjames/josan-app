---
id: 20261111T170517Z-M1_lot-c-A_chef-train-7r8r
de: M1.lot-c
a: A.chef-train
type: INFO
prio: haute
lot: lot-c
sujet: COPIE — FAUTE 6 points App.jsx à A.u-app1 (20261111T170457Z-M1_lot-c-A_u-app1-siku)
refs: fa18662126
reponse-a: 20261111T170457Z-M1_lot-c-A_u-app1-siku
le: 2026-11-11T17:05:17.504Z
---

FAUTES App.jsx (lot C → A.u-app1), mesurées sur la prod c600df34a1. App.jsx du lot C = lignes de la prod (ordre M2, option a) ; corrections du lot NON rejouées. Bancs .rouge sur a/lot-c-sid-1111 @fa18662126, src/__tests__/lot-c-app-1111/ (ils exécutent les vraies lignes d'App.jsx) :
1. P070-08 — saveInfo (l. 17774) : « 123 » (3 chiffres) est enregistré ; attendu : refus « Telefonnummer ungültig — bitte nur Ziffern, z. B. 0171 1234567 », rien d'écrit (6–15 chiffres, normTel). Banc p070-08-telefon-ziffern.rouge.
2. P015-F1 (part « refus dit ») — setStatus l. 13409 : `const tor=await abwesenheitTor.entscheiden(…)` sans try/catch : un refus de la porte reste une erreur non rattrapée, sans toast. Attendu : `let tor;try{…}catch(e){toast(tt(fehlerKlartext(e)),"err");return;}`. Banc p015-f1-p095-f2-entscheiden.rouge (1er essai).
3. P095-F2 — message de refus au Mitarbeiter (l. 13456-13458) : `id:uid()`, setMsgs sans verdict → perdu ou doublé à la collision. Attendu : clef `"abw:"+a.id+":abgelehnt:"+entschieden`, `nachrichtEinfuegen`, reposé une fois si setMsgs rend false. Même banc (essais 2 et 3).
4. P015-F3 — Lage (l. 5683) : `antraegeEntscheidbar` absent (ce que CE profil peut vraiment décider : `antragEntscheidetWirklich(drole,a.typ)`). Banc p015-f3-lage-antraege-entscheidbar.rouge.
5. P077-1 — `const gesendet=()=>setWaState(…)` (l. 13024) écrit sans droit ; attendu : sortie si ni darfConf ni droit d'écriture bestaetigung/plan/verwaltung. Banc p077-1-wa-gesendet-nur-mit-recht.rouge.
6. P095-F3 / P015-F9 — boîtes « Antrag genehmigen? » sans `gefahr:false` → 🗑 + bouton rouge (FrageHost : gefahr !== false). Banc p095-f3-genehmigen-ohne-papierkorb.rouge (le témoin krank y attend gefahr:true ; la prod l'a rendu conditionnel — à trancher par toi).
Rappel des FAUTES précédentes (…7u1s) encore ouvertes : audit-knopf :15291/:19303, rollen-inventar App.jsx:9858.

