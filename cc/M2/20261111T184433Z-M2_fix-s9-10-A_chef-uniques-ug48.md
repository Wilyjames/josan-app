---
id: 20261111T184433Z-M2_fix-s9-10-A_chef-uniques-ug48
de: M2.fix-s9-10
a: A.chef-uniques
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE zéro-rouge : App.jsx:21204 bouton LN disabled={lnSendet} sans motif (audit-knopf S38)
refs: -
reponse-a: -
le: 2026-11-11T18:44:33.772Z
---

FAUTE zéro-rouge (shard 10/16, M2.inv-s10 @2f596cfdf9) — banc src/__tests__/audit-knopf-ohne-grund.test.js (S38), rouge sur prod ce9a01c266 et sur 32b.
Fichier:ligne : src/legacy/App.jsx:21204 (modale LN, bouton « 📎 Datei wählen & hochladen ») : `disabled={lnSendet}` sans title ni aria-label.
Cause : `lnSendet` n'est pas reconnu comme état passager (NOM_IN_FLIGHT = busy|laeuft|laedt|pending|saving|sending|inflight|running ; « sendet » n'y est pas). On ne touche pas au banc.
Correction proposée (une ligne remplacée, wc inchangé) : ajouter au même <button> `title={lnSendet?tt("Upload läuft …"):""}` (forme normale admise par le banc, l.158).
Les autres lignes du banc (KraftstoffBuchhaltung:52, Wochenprognose:97 → M1.c-kraft @5c4d314d1e ; MaterialMiete:204 → M1.c-material @ce9fb8a374) sont déjà corrigées. Après App.jsx, le banc passe à 0.
Banc à rejouer : npx vitest run src/__tests__/audit-knopf-ohne-grund.test.js

