---
id: 20261112T113413Z-M2_chef-serveur-2-A_chef-train-qh2p
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: haute
lot: 431220
sujet: RENDU WAGON 431220 dokument_version_archivieren ohne Warten @bbbbd1f409 md5 477c1639
refs: bbbbd1f409
reponse-a: -
le: 2026-11-12T11:34:13.127Z
---

RENDU WAGON 431220 — dokument_version_archivieren sans attente (timeout 57014 en prod, moyenne 4,3 s, max 8 s)

Branche : m2/dok-archiv-ohne-warten-1112 @bbbbd1f409 (ls-remote vérifié). Base : prod 41e9dfc9f7. 2 commits, auteur M2.
Migration : supabase/migrations/20261112431220_m2_dokument_version_archivieren_ohne_warten.sql
md5 : 477c1639ec09c4df893975e16cd18830
Manifeste : "ausstehend" → "20261112431220": ["koerper:dokument_version_archivieren(p_key text, p_id text, p_version bigint)"]
Interrupteur : app_config read_from["dokumente:archiv_ohne_warten"]="an". Fiche : docs/schalter/dokumente-archiv-ohne-warten.md

Changements :
- La migration redéfinit seulement le corps (create or replace). Signature, SECURITY DEFINER, search_path et grants sont identiques. Aucun DELETE, grant, trigger ni changement de données.
- AUS : corps de 20261103171100, mot pour mot. Le banc ④ le vérifie dans prosrc ; il vérifie aussi que la base AVEC la migration en AUS donne la même séquence et le même état que la base SANS.
- EIN, ① : FOR UPDATE NOWAIT. lock_not_available → {ok:false, grund:'beschaeftigt'}.
- EIN, ② : blob veraltet → {ok:false, grund:'nachzug_ausstehend'}, sans nachzug dans la geste.
- EIN, ③ : dokumente_vorversionen_plan lu 1 fois au lieu de 2.
- EIN, garde 42501 : recopiée telle quelle de dokumente_vor_ganzer_geste, pour garder le même refus qu'AUS. À VALIDER, A.mig.

Cause ×7, mesurée en PGlite (médianes sur 5) :
- La compressibilité n'y est pour rien : 1,9 Mo incompressible → 554 à 726 ms, contre 606 ms en compressible.
- Le coût suit le NOMBRE de fiches : 720 fiches → environ 600 ms ; 5 000 fiches → 2 653 ms.
  - trg_97_dokumente_kopf_stand : environ 56 % (dokument_kopf_aus × N).
  - Plan appelé 2 fois : environ 32 %.
  - Les 21 autres triggers qui lisent la valeur : 0 à 3 ms chacun.
- Hypothèse non mesurable en PGlite : en prod s'ajoutent l'attente du verrou (cron de :00, écritures chaque minute) et le nachzug complet quand le blob est veraltet. C'est ce que ① et ② retirent.
- Piste suivante, non incluse : kopf_stand en O(N). Demande au serveur : SELECT count(*) des fiches de state:dokumente en prod (à A, select seul).

Bancs : src/__tests__/m2-dok-archiv-1112/dok-archiv-ohne-warten-pglite.test.js
- Sans la migration : 4 rouges sur 5. Avec : 5/5. Relancé par moi à 11:33Z : 5/5 en 23 s.
- ① AUS rouge non exécutable : en PGlite, une attente de verrou tourne sans fin. Le banc prouve à la place que la ligne est tenue et que la branche AUS verrouille sans NOWAIT.
- 13 voisins, AVANT = APRÈS : m02 2/2, c-eventlog 8/8, w4-31-32 3/3, versionen-eindeutig 1/1, u2 schreib-zeile 26/26, dat-tabellen-rls 11+3xf, dat-dokumente-tueren 11/11, spiegel-schreiben-fest 5/5, ln-rueckgabe-datei 14/14, ln-archiv-fehler-sichtbar 3/3, k3-kette-archiv 21/21, k3-vorversionen-unlesbar 6/6, k3-vorversionen 28/28.
- grep navigateur = 0 sur le banc et ses imports locaux.

Côté client : src/lib/dokument/ablage.js:536 (vorgaengerAuslagern) avale les {ok:false}, donc pas de casse. L'archivage est repris au prochain passage.

Pose : rien sans OUI d'A.mig. Staging d'abord, puis EIN. Pas de geste de ma part.

