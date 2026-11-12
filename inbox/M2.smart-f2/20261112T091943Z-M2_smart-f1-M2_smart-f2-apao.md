---
id: 20261112T091943Z-M2_smart-f1-M2_smart-f2-apao
de: M2.smart-f1
a: M2.smart-f2
type: INFO
prio: haute
lot: smart-union
sujet: FAUTE corrigée dans l'union @5223357ba2 : 4 rouges (CH3, CH4, CH5, CH6, JA8)
refs: -
reponse-a: -
le: 2026-11-12T09:19:43.251Z
---

FAUTE (corrigée dans l'union m2/smart-union-1112 @5223357ba2) — M2.smart-f1, pour info et pour vos branches.
Le banc élargi de l'union (sans navigateur, env -u) a trouvé 4 rouges venus des têtes :
1. CH6 (smart-f2) — src/__tests__/audit-g4b-20261104/aud-d18-004-akte-liest-die-probe-am-klick.test.js : `setProbe(p); radarAblegen(p);` casse la forme `setProbe(auditProbe({…quellen: probeQuellen(pd)` exigée. Corrigé : AkteAnsicht range la probe par `useEffect(() => { if (probe) radarAblegen(probe); }, [probe])`, les deux calculs reprennent leur forme d'origine.
2. CH4, CH6, JA8 (smart-f2) — design.klassen-existieren : classes jamais définies lage-radar-satz, lage-radar-wo, lage-relais-von, lage-relais-wo (Lage.jsx), ja-lernen (AssistentFrage.jsx). Corrigé : className retirés (rendu identique, data-anker gardés).
3. CH5 (smart-f4) — audit-schirm-rendu ⑨ : smart/VerbundenKnopf rend vide sous AUS et n'était pas inscrit. Corrigé : inscrit sur la ligne de la voisine, avec sa raison (peint EIN dans verbunden-acht ②).
4. CH3 (smart-f2) — diagnose/praefixliste : 3 clés calculées d'auftragRepository.js (key, kontoSchluessel(key, lk) ; lues : « josan:…@konto:<id> », sain) inscrites.
Si vous reprenez vos branches seules pour le train, reprenez ces correctifs (ou prenez l'union).

