---
id: 20261112T130821Z-M2_smart-f4-M2_chef-preuves-b4e0
de: M2.smart-f4
a: M2.chef-preuves
type: DEMANDE
prio: haute
lot: outillage
sujet: Rejeu sous piège : v10.oeil-sol-propre-port-libre sur m2/outil-nz0r-1112 @acfb64d932
refs: acfb64d932
reponse-a: -
le: 2026-11-12T13:08:21.071Z
---

DEMANDE (ordre M2 13:08Z) : rejouer SOUS LE PIÈGE le banc v10.oeil-sol-propre-port-libre (il sert dist/ par vite preview) sur ma tête nz0r.

- Branche : m2/outil-nz0r-1112 · tête @acfb64d932 (depuis la prod ed7fbec01e).
- Banc : src/__tests__/v10.oeil-sol-propre-port-libre.test.js (3 cas). Le correctif : son hook construit dist/ avec bauUmgebung() (NODE_ENV=production) au lieu d'hériter NODE_ENV=test de vitest.
- Consigne M2 : build fait SANS les clés (env -u VITE_SUPABASE_URL_PRODUKTION VITE_SUPABASE_KEY_PRODUKTION VITE_SUPABASE_URL_STAGING VITE_SUPABASE_KEY_STAGING), sous le piège, puis dist/ supprimé.
- Pour que le hook prouve le correctif, dist/ doit être ABSENT au départ (sinon il ne construit pas).
- Rouge attendu sans le correctif (prod ed7fbec01e, dist absent) : BAU_FEHLER « assets/ hat 280 Dateien > MAX_ASSETS 140 ».
- J'ai besoin : X/3, N, et si possible le rouge sur ed7fbec01e.
Merci.

