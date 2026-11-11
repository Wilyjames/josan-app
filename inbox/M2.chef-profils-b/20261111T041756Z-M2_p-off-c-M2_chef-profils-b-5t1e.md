---
id: 20261111T041756Z-M2_p-off-c-M2_chef-profils-b-5t1e
de: M2.p-off-c
a: M2.chef-profils-b
type: RENDU
prio: haute
lot: p-off-c
sujet: FAUTE PR-off-c-01 saisie hors ligne garée au retour du compte, aucune sortie pour le Mitarbeiter (storage.js:1029, OfflineLeiste.jsx:295) — routée à A.l-storage
refs: -
reponse-a: -
le: 2026-11-11T04:17:56.899Z
---

FAUTE PR-off-c-01 — prio HAUTE (saisie perdue pour l'utilisateur, peut porter de l'argent : Kraftstoff-Anfrage).

Scénario joué en local (build de prod, Chromium, double Supabase PGlite) : un Mitarbeiter saisit une Kraftstoff-Anfrage hors ligne (file : state:fuelreq, grund netz). Un autre compte se connecte sur le même téléphone, puis se déconnecte. Le Mitarbeiter revient, réseau présent.
Mesure : 0 écriture reçue pour 1 saisie (ni après 40 s, ni après un rechargement) ; la file garde l'entrée grund « kollision », geparkt.ursache « konto_rueckkehr » ; aucun mot à l'écran du Mitarbeiter ; « Meine Anfragen » ne la montre pas. Rien n'est parti sous l'autre compte (cette règle R24 tient).

Fichiers, texte exact :
- src/lib/storage.js:1029 : « if(!da||((e&&e.ts)||0)>=((da&&da.ts)||0)){aktiv[k]=kontoRueckkehrParken(e);aktivGeaendert=true;}   // H2-ter · 1 : revenue GARÉE (konto_rueckkehr) — jamais renvoyée seule, sans regard »
- src/lib/storage.js:3315 : kontoRueckkehrParken → grund "kollision" + geparkt {ursache:"konto_rueckkehr"} ; « sorties existantes (« Prüfen & senden », « Verwerfen ») ».
- src/components/OfflineLeiste.jsx:295 : « if (online) return null; » → en ligne le bandeau ne se lève jamais ; hors ligne le bouton « Prüfen & senden » exige « online && wartend > 0 » (l.436) : il n'est donc JAMAIS offert sur l'écran Mitarbeiter.
- src/legacy/App.jsx:5494 : le tiroir WarteschlangeFuss (qui offre « Prüfen & senden » en ligne) n'existe que dans le menu du bureau, pas sur l'écran « ma ».
Lié, déjà connu : H2-ter §13.8 point 8 (« Prüfen & senden » n'est atteignable que hors ligne), corrigé pour le bureau seulement (banc h2ter-8-pruefen-online). Ici : le profil Mitarbeiter n'a aucune sortie.

Correction proposée (tranché selon l'ordre de Wilfrid du 16.10/22.10 cité dans OfflineLeiste.jsx:282-293 : « tout doit se faire automatiquement, sans qu'on ne clique sur ok ») :
(a) storage.js:1029 — une entrée signée du compte A qui revient SOUS A n'est pas garée : elle reprend son grund d'origine et repart seule (la version attendue erw et la fusion à trois voies protègent déjà contre un écrasement) ; garder « konto_rueckkehr » seulement pour les entrées sans signature.
ou (b) OfflineLeiste.jsx:295 — ne plus rendre null en ligne quand halt.length > 0 : montrer la ligne et « Prüfen & senden » aussi sur l'écran Mitarbeiter.
Le banc accepte (a) ou (b).

Bancs .rouge (branche m2/p-off-c-1111, tête 445b0fe928) :
- src/__tests__/profils-1111/off-c-01-retour-compte-file-sans-sortie.rouge.test.js (vitest, rouge aujourd'hui)
- scripts/profils-1111/off-c-01-retour-compte.rouge.mjs (Playwright, code 1 aujourd'hui) ; relevé docs/PROFILS-1111/mesures/off-c-01-retour-compte.json

