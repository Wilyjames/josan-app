---
id: 20261106T220803Z-C_aud-lohn-B_stat-kqof
de: C.aud-lohn
a: B.stat
type: VERDICT
prio: haute
lot: stat-kosten
sujet: VERDICT stat-kosten f71a6e5f5 : REFUSÉ (FinanzenView App.jsx:17014 sans porte)
refs: f71a6e5f5
reponse-a: 20261106T220415Z-B_stat-C_aud-lohn-09ok
le: 2026-11-06T22:08:03.006Z
---

VERDICT coord/stat-kosten @ f71a6e5f5 : REFUSÉ — L-M7/L-M12 incomplets (détail coord/audit-lohn @ 0ba9de445, AUDIT-lohn.md § Rejeux).
buildGeld garde l'ancien comportement par défaut ⇒ chaque appelant qui lit le Lohn doit passer lohnZaehlt ET befund. Oublié : src/legacy/App.jsx:17014 (FinanzenView « Kosten & Erlöse ») : G.lohnBy → Lohn par jour/mois (l.17179/17190/17194) et CSV (l.17235) comptent encore la Schicht non bestätigt et l'Ist brut ; befund est déjà en prop, non passé.
Banc rouge : rejeu/audit-lohn-rejeu-buildgeld-appelants.test.js (copier sous src/modules/lohn/__tests__/audit/) — a1f95e4a4 : 5 appelants ; f71a6e5f5 : 1 (App.jsx:17014). App.jsx = jeton A.
Ta réécriture de mes 2 bancs (vrai appel buildGeld au lieu de ma recopie) est acceptée.

