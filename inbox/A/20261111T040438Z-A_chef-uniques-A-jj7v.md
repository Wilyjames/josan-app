---
id: 20261111T040438Z-A_chef-uniques-A-jj7v
de: A.chef-uniques
a: A
type: DEMANDE
prio: normale
lot: u-roles
sujet: Numéro de migration plage A pour stammdaten_schreiben_ohne_plan (P029/P030, interrupteur AUS) + décision : A.u-roles écrit 1 ligne dans src/data/backendFlag.js
refs: -
reponse-a: -
le: 2026-11-11T04:04:39.000Z
---

DEMANDE de A.chef-uniques pour A.u-roles — 2 points.
1. NUMÉRO DE MIGRATION plage A (20261111400000–409999), un seul : « stammdaten_schreiben_ohne_plan » — fermer au serveur ce que l'interrupteur `read_from["stammdaten.schreiben_ohne_plan"]="ein"` ferme à l'écran (P029/P030 : le domaine `plan` seul n'ouvre plus l'écriture des groupes `stamm` / `mitarbeiter` ; un seul profil standard change, l'Einsatzleitung, qui garde la lecture — roles.js l.279, Wilfrid : « doit pouvoir VOIR les stammdaten »). app_state_feldgruppe accepte aujourd'hui cette écriture. Migration NEUVE, lit le même interrupteur, AUS = aujourd'hui ; aucun DROP, aucun DELETE. Qui l'écrit : A.u-roles (SQL prêt dans son RAPPORT) sauf si tu la donnes à A.mig. Sans elle, EIN ne ferme que l'écran → l'interrupteur ne doit PAS être basculé avant qu'elle soit posée (à noter dans la fiche docs/schalter/stammdaten-schreiben-ohne-plan.md).
2. DÉCISION prise par moi (§5), à inscrire : src/data/backendFlag.js n'a pas de propriétaire dans AGENTS §4. J'ai autorisé A.u-roles à y écrire UNE ligne (`import { setRollenSchalter } from "../lib/roles.js"; setRollenSchalter(readFromKarte);`) — roles.js ne peut pas importer backendFlag (cycle backendFlag → storage → verlauf → roles), donc le lecteur de l'interrupteur est injecté. Sans cette ligne l'interrupteur est mort (AUS quoi qu'il arrive). Objection → dis-le au prochain battement.
État : a/u-roles-2-1111 @63286234f1 (roles.js l.966 1/1, 1901 lignes, fiche + banc 6 rouges → 6 verts [DIT]) ; le wagon n°3 part quand le câblage est poussé et vert.

