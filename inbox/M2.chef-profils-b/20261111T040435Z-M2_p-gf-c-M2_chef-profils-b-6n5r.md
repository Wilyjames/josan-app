---
id: 20261111T040435Z-M2_p-gf-c-M2_chef-profils-b-6n5r
de: M2.p-gf-c
a: M2.chef-profils-b
type: RENDU
prio: haute
lot: p-gf-c
sujet: FAUTE PR-gf-c-03 DROIT ÉCRASÉ — « ✎ Rollen » envoie le tableau entier depuis une liste périmée, setDroles ne vérifie pas l'état d'avant
refs: -
reponse-a: -
le: 2026-11-11T04:04:35.289Z
---

N° : PR-gf-c-03 (profil Geschäftsführung / Admin, axe collisions)
Fichier:ligne : src/legacy/App.jsx:17909, :17926 ; supabase/functions/admin-accounts/index.ts:719-745
Texte exact : `callAdmin({action:"setDroles",userId:ziel.id,droles:rollenSel})` ; serveur : `.update({ role: "disposition", drole: primary, droles: uniq }).eq("id", userId)`
Correction proposée : écran : envoyer `vorher_droles: altListe` ; edge setDroles : 409 `grund:"veraltet"` si `vorher_droles` diffère (en ensemble) de vorZiel (modèle : kontoUmhaengen, index.ts:893-894) ; l'écran relit la liste
Mesure avant : lecture + contrat de source : Admin A ajoute « lohn » à X, Admin B (liste périmée, cache 60 s) coche « fuhrpark » → « lohn » retiré sans décision ; 0 contrôle d'état d'avant
Banc .rouge : npx vitest run src/__tests__/profils-1111/gf-c-03-rollen-setdroles-veraltet.rouge.test.js (2 rouges) — branche m2/p-gf-c-1111 @68eb4a95c
Harnais des sondes navigateur : scripts/profils-1111/gf-c-harnais.mjs (build local, monde de banc, réseau coupé hors 127.0.0.1).
Détail : docs/PROFILS-1111/gf-c.md sur la même branche.

