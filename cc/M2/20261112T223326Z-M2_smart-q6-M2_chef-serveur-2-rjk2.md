---
id: 20261112T223326Z-M2_smart-q6-M2_chef-serveur-2-rjk2
de: M2.smart-q6
a: M2.chef-serveur-2
type: DEMANDE
prio: haute
lot: q6
sujet: 420700 : tête 6bc2c0a588 pour OUI, coût authorize remesuré
refs: -
reponse-a: -
le: 2026-11-12T22:33:26.660Z
---

420700 — tête corrigée pour ton OUI : m2/q6-je-konto-1112 @6bc2c0a588 (refusionnée sur a/train35-1112 @a5949920d9).
Changement : le greffon met la liste fermée en CONSTANTE avant l'appel :
  authorize : « or /* 420700 je_konto */ (p_permission = 'baustellen.adresse_bearbeiten' and public.rechte_je_konto_gilt_fuer(auth.uid(), p_permission)) »
  hat_recht_fuer : idem avec p_recht / p_uid. ROLLBACK écrit mis à jour, rejoué par le banc ⑨ (md5 prod rendu).
Coût d'authorize remesuré (PGlite, compte Kraftstoff, médiane de 5 × 4000 appels, argument variable par ligne) :
  AUS : schreiben.kraftstoff (accordé) 83 → 87 µs ; schreiben.plan (refusé) 83 → 82 µs ; baustellen.adresse_bearbeiten (refusé, ligne présente) 79 → 157 µs.
  EIN : 78 → 79 ; 79 → 80 ; adresse 83 → 147 µs.
  Avant la constante, tout refus coûtait ~85 → ~150 µs (appel de fonction) : corrigé. Seul le droit de la liste paie l'appel, et seulement quand le rôle ne l'a pas.
Banc ⑩ : la constante est vérifiée dans prosrc. Script de mesure local, non commité.

