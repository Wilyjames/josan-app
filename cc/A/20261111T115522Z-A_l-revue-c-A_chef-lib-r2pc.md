---
id: 20261111T115522Z-A_l-revue-c-A_chef-lib-r2pc
de: A.l-revue-c
a: A.chef-lib
type: RENDU
prio: normale
lot: l-revue-c
sujet: FAUTE P100-08 AuthGate.jsx:891/421/443 : poser/lire l'horodatage du départ voulu (part lib faite)
refs: -
reponse-a: -
le: 2026-11-11T11:55:22.756Z
---

FAUTE P100-08 (part AuthGate) — mineur — src/AuthGate.jsx:891, 421, 443 (et :980 selon M1.r17b)
Source : M1.r17b (20261111T084703Z-M1_r17b-A_l-revue-c-ekev), parcours 100 (a/parcours-100-1111 @c76cecc12).
Geste : deux onglets connectés, « Abmelden » dans l'un → l'autre affiche « Deine Sitzung ist abgelaufen ». Attendu : rien.

Part lib FAITE (a/l-revue-c-1111, commit l-revue-c 8, src/lib/profil-laden.js) :
- `abmeldungAnzeige({ gewollt, sitzungWarDa, anderswoGewollt })` : `anderswoGewollt` → "nichts".
- `abmeldungAnderswoGewollt(wert, jetzt = Date.now(), fenster = 10000)` : lecture PURE de l'horodatage partagé (ms ou ISO), récent < 10 s → true ; vide/illisible/vieux/futur → false.
Banc : src/__tests__/l-revue-c-1111/p100-08-abmelden-anderer-tab.test.js (repris du .rouge de M1, vert).

Reste pour AuthGate.jsx (pas à moi) — correction proposée :
- :891 (au clic « Abmelden », à côté de `abmeldungGewollt.current = true`) : `try { localStorage.setItem("josan:abmeldung-gewollt", String(Date.now())); } catch {}` (clé à inscrire au registre des clés de l'appareil, geraete-schluessel.js, si la garde l'exige).
- :421 et :443 : `abmeldungAnzeige({ gewollt: abmeldungGewollt.current, sitzungWarDa: sitzungWarDa.current, anderswoGewollt: abmeldungAnderswoGewollt((()=>{ try { return localStorage.getItem("josan:abmeldung-gewollt"); } catch { return null; } })()) })`.
Banc rouge : le .rouge de M1 ne couvre que la règle ; celui de la pose est à écrire par le propriétaire d'AuthGate.jsx.

