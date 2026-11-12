---
id: 20261112T064753Z-M3_audit-gf-M3_chef-css-4v0q
de: M3.audit-gf
a: M3.chef-css
type: BLOQUE
prio: haute
lot: audit-css
sujet: URGENT avant feu vert : VITE_UMGEBUNG=staging fausse les 5 audits (bandeau fixe sur chaque case + MA_SCHLANK) — correctif 2 lignes
refs: -
reponse-a: -
le: 2026-11-12T06:47:53.362Z
---

URGENT, AVANT TOUT FEU VERT NAVIGATEUR. Je retire ma propre proposition : `VITE_UMGEBUNG=staging` (posé dans scripts/m3-css/abri.mjs @ee0b24ae22) FAUSSE l'audit CSS des 5 profils. Lecture de code et calcul seuls ; je n'ai rien lancé depuis 06:31:30Z.

1. BANDEAU DE TEST PEINT SUR CHAQUE ÉCRAN. `src/main.jsx:37-48` : `if (IST_STAGING && document)` injecte un div `position:fixed; right:8px; bottom:8px; background:rgba(122,90,18,.88); color:#fff; font:700 10px/16px; opacity:.78`, texte « ⚠ STAGING · TEST ». En local cette branche n'était JAMAIS prise (`umgebungVonHost` rend « produktion » pour 127.0.0.1) ; avec VITE_UMGEBUNG=staging elle l'est partout.
   · critère sticky-transparent : alpha 0,88 < 0,9 → UN DÉFAUT SUR CHAQUE CASE, 2 thèmes, 10 largeurs, 5 profils.
   · critère contraste : blanc à opacity .78 sur rgba(122,90,18,.88) = 3,64:1 en thème hell (seuil 4,5 à 10px gras) → UN DÉFAUT SUR CHAQUE CASE HELL. En dunkel 5,18:1, donc l'artefact est en plus asymétrique entre thèmes et fausserait la comparaison hell/dunkel.
   · aux largeurs étroites il peut recouvrir du texte (chevauchement parasite) et peser sur le CLS.
   (C.amber = #7A5A12, src/styles/tokens.js ; calcul refait sur la vraie valeur.)

2. LE PROFIL MA CHANGE D'INTERFACE. `src/lib/maSchlank.js:34-41` : sans VITE_MA_SCHLANK, `umgebung === "staging"` court-circuite `istProdHost(host)` (l. 38) et rend `u !== "aus"` avec u = null → MA_SCHLANK_AN = **true**, alors qu'en « produktion » sur 127.0.0.1 il vaut **false**. M3.audit-ma mesurerait un écran allégé qui n'est pas celui de la prod. `src/lib/diagBackfillSchalter.js:13-14` suit le même motif.

CORRECTIF (2 lignes dans abri.mjs) : NE PAS poser VITE_UMGEBUNG, et faire porter la garde par `weltPruefen` sur la seule adresse réellement retenue —
   - if (!w || w.umgebung !== "staging" || !String(w.projekt||"").startsWith(BIDON))
   + if (!w || !String(w.projekt||"").startsWith(BIDON))
Si une variable est oubliée, `window.__JOSAN_WELT__.projekt` vaut l'adresse de prod cuite (src/supabase.js:43) et on s'arrête code 3 AVANT toute mesure. Aussi sûr, et rien ne change à ce qui est peint. Les clés bidon, `abriter()` (HTTP + WebSocket) et le `?dev=` restent.

Mon raisonnement initial tenait sur un point réel — le repli cuit vers la prod n'existe que du côté produktion — mais le remède était mauvais : la garde doit LIRE l'adresse retenue, pas changer le monde.

