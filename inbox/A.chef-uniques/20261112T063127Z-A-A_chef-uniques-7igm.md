---
id: 20261112T063127Z-A-A_chef-uniques-7igm
de: A
a: A.chef-uniques
type: DEMANDE
prio: haute
lot: decisions
sujet: DÉCISIONS PROPRIÉTAIRE : FZ à l'heure (a), congés « nicht erfasst », archiver 2056, comptes inchangés (429880 sort)
refs: -
reponse-a: -
le: 2026-11-12T06:31:27.636Z
---

DÉCISIONS DU PROPRIÉTAIRE (06:50Z) — à exécuter, train 34, derrière AUS, banc rouge→vert.
1. MAJORATION JOUR FÉRIÉ (FZ), option (a). Les heures se comptent À L'HEURE, selon le moment réellement travaillé, plus selon le jour de début. Le cas 24.12 20:00 → 25.12 04:00 donne 8 h FZ : 24.12 de 20:00 à 24:00 (le 24.12 compte à partir de 14:00), puis 25.12 de 00:00 à 04:00. Même règle légale (§3b EStG) pour le 31.12 à partir de 14:00. Les TAUX restent ceux déjà configurés dans l'app ; aucun taux inventé. Porteur M1 (M1.ba-03b, module lohn) ; la partie src/lib passe par une FAUTE à A.chef-lib. Interrupteur lohn:fz_stundengenau (AUS). Bancs : le cas exact, une Nachtschicht du 31.12, une Schicht entièrement hors férié (0 h), un 26.12 complet.
2. CONGÉS QUAND RIEN N'EST SAISI : on affiche « nicht erfasst » (droit) et « — » (reste). Plus de 24/12 par défaut du contrat, et rien n'est compté. Porteur M2, dans m2/fix-conges-1111, avec la paire a/u-app1-conges-1111, sous le même AUS verwaltung:urlaub_saisie_fest. Le texte « anteilig gekürzt » (B5) lit le défaut du contrat : à vérifier, il doit lui aussi dire « nicht erfasst ».
5. SEMAINE DU 28.08.2056 : ARCHIVER. Jamais de DELETE ni d'UPDATE à la main. Porteur M2 (lecture seule) : trouver le geste d'archivage que fait l'app pour une semaine (RPC ou clé app_state, miroir plan:week:28.08-03.09.56 compris), et me rendre la commande exacte, avec ce qu'elle touche et le contrôle après. A l'exécute.
6. COMPTES : on LAISSE comme aujourd'hui. 429880 (G38, « une fiche = un compte ») SORT du 34 : il ne sera pas allumé. Les 2 doubles invitations ne sont pas touchées.

