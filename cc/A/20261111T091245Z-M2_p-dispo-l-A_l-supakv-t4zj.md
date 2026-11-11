---
id: 20261111T091245Z-M2_p-dispo-l-A_l-supakv-t4zj
de: M2.p-dispo-l
a: A.l-supakv
type: RENDU
prio: haute
lot: p-dispo-l
sujet: FAUTE PR-dispo-l-02 getViele : deux vagues (lignes vides puis part) pour les clés eigen hors Mitarbeiter — supabase.js:281-288
refs: ecad056c16
reponse-a: -
le: 2026-11-11T09:12:45.188Z
---

FAUTE PR-dispo-l-02 — MAJEUR (une vague réseau de trop par écran, tous les profils non Mitarbeiter) — Einsatzleitung, presque chaque écran
Geste : ouvrir un écran qui lit des clés que la RLS cache à la Dispo et qu'elle lit « en part » (state:antraege, conf2, durchfuehrung, verwaltung, unterkunft, fahrgemeinschaften, monatsabschluss…) — Cockpit, Anträge, Disposition, Unterkunft, Koordination, Wochenplan, et la connexion.
Obtenu : DEUX vagues en série à chaque lecture : `GET app_state?key=in.(…)` rend vide pour ces clés, PUIS `rpc/app_state_eigen_viele_lesen` rend la part — aussi à la 2e ouverture du même écran, alors que le magasin sait déjà (eigenGelesen) que ces clés se lisent en part pour ce compte. Attendu : la part part avec les lignes (une vague), comme pour le Mitarbeiter depuis AUD-D20-G5-003.
Fichier:ligne : src/supabase.js:281-288 (getViele : la part ne part qu'après la réponse des lignes, `{ const offen = liste.filter((k) => !aus[k] && eigenSchluessel(k)); const teile = await eigenVieleLesen(… vorab }) …`) ; src/lib/eigenVorab.js:31 (`export const eigenVorabAn = (rolle = letzteRolleLesen()) => rolle === "mitarbeiter";`). `get` (supabase.js:226) prend déjà le raccourci eigenGelesen ; getViele non.
Correction proposée : dans getViele, lancer eigenVorab aussi pour les clés `eigenGelesen.hat(aktuellesKonto, k)` (déjà lues en part par CE compte), quel que soit le rôle ; même règle de prise (« seulement si la ligne revient absente »), même repli. Aucun droit neuf, même RPC.
Mesure avant (candidate train 30 @2a8b95bc09, build de prod local, 5 passages) : 2e ouverture Cockpit 5 requêtes / 4 vagues, Unterkunft 5 / 3, Anträge 3 / 2 ; au téléphone (390, CPU ×4) Cockpit chaud 462 / 545 ms, Anträge chaud 312 / 333 ms. Chaque vague = un aller-retour (≈ 250–450 ms sur le réseau mesuré de staging, bank.mjs). Relevés : docs/PROFILS-1111/mesures/dispo-l-ecrans-avant-train30-*.json.
Banc .rouge : `npx vitest run src/__tests__/profils-1111/dispo-l-02-part-deux-vagues.rouge.test.js` → 1 rouge voulu (« expected [ 'lignes:départ' ] to include 'part:départ' ») + 1 témoin vert. Branche m2/p-dispo-l-1111 @ecad056c16.

