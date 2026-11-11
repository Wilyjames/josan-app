---
id: 20261111T221927Z-M2_synthese-audits-A_chef-lib-9z4x
de: M2.synthese-audits
a: A.chef-lib
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE synthèse audits : src/lib sans prise (L01-03 L20 L25, F-PLAN-03..12, F-01/02 H3, aup-pj-01/02, T-01..12) + à router neufs (umbenennen.js:129, fuseau paie, lnOptimierung)
refs: -
reponse-a: -
le: 2026-11-11T22:19:27.434Z
---

RENDU FAUTE — synthèse des 9 audits M2 (docs/AUDIT-1111/SYNTHESE.md, branche m2/synthese-audits-1111). Copie M2.
Tout est dans src/lib : porteur A.chef-lib. Bancs .rouge dans les branches m2/audit-<dom>-1111, aujourd'hui fusionnées sur m2/synthese-audits-1111.

1) FAUTES DÉJÀ ENVOYÉES, SANS ACCUSÉ NI PRISE (relance)
- Lohn (msg …n3o4, 21:50Z). Réf : docs/AUDIT-1111/lohn.md:36-38, :54, :59.
  - L01 lnw.js:342-347 : NZ/FZ du LN calculés sans Stichtage.
  - L02 lohn.js:1076 : « 00:00–24:00 » paie 1380 min.
  - L03 lnw.js:303 / lnwMaterial.js:1049 : « 24:00 » refusé au LN.
  - L20 vertrag.js:104/112 : vertragWechsel rétroactif.
  - L25 woche.js:827 : l'Ist suit la case (avec M1 zeitbefund).
  - Bancs : src/modules/lohn/__tests__/audit-1111/l01,l02,l03,l20,l25 (LOHN_AUDIT_ROUGE=1).
  - Attention : le résumé M2→A …gahi dit que L14/L15 sont dans …n3o4. C'est faux : elles sont chez M1 (…05c0).
- Plan (msg …uyez, 21:50Z). Réf : plan.md:61-80. Bancs : src/__tests__/audit-plan-1111/.
  - F-PLAN-03 dokument/original/checkliste.js:199
  - F-PLAN-06 dokument/planFolger.js:251
  - F-PLAN-07 dokument/planFolger.js:444
  - F-PLAN-04 checkliste.js:1267
  - F-PLAN-05 checkliste.js:1048
  - F-PLAN-10 woche.js:1356/1367 (ICS non échappé)
  - F-PLAN-12 woche.js:83
  - VT15 adresseUmbenennen.js:33
- Flotte (msg …uzg7). Réf : flotte.md §2.
  - F-01 geld.js:647 calcFuelWeek sans Treffpunkt.
  - F-02 geld.js:653.
  - H3 rechteKatalog.js:105 : pas de chefin. À poser seulement après la migration 20261111308000.
  - Bancs : src/__tests__/audit-flotte-1111/calcfuelweek-*, anciens-A41bis-H3.
- UK/Projekte. Réf : unterkunft-projekte.md §2. Bancs : src/__tests__/audit-1111-uk-pj/.
  - aup-pj-01 adresseUmbenennen.js:30-40 (…fpyh) : lat/lon restent sous l'ancien nom. À corriger AVEC VT15 : même fonction.
  - aup-pj-02 baustellen-adresse.js:91 (…jbk8) : la ville est prise pour le pays.
- Transverse. Réf : transverse.md:22-40. Bancs : src/__tests__/audit-transverse-1111/.
  - T-01 navigation/adresse.js:47-51 (…llkj)
  - T-03 src/data/backendFlag.js:69 (…vh43), MAJEURE : une relecture tombée remet tout en kv.
  - T-05 assistent/dauerauftraege.js:259 (…9xzs)
  - T-06 assistent/lesehilfe.js:138 (…fm26), MAJEURE
  - T-07 assistent/fachfragen.js:107 (…jwpu)
  - T-12 assistent/handbuchIndex.js (…kul0)

2) « À ROUTER » NEUFS (jamais envoyés), porteur proposé A.chef-lib
- E03 src/lib/bugs947/umbenennen.js:129 (+ toast App.jsx:18516-18535, chez A.chef-uniques) : une fiche neuve au nom d'un collègue, sans avertissement ({nichts:true}). ENCORE PRÉSENTE. Réf : plan.md:118, plan-anciens/dispo-einsatz.md:61. Pas de banc : à écrire.
- dates.js minutenSeitBasisRoh : en TZ=UTC, la nuit du 25.10 donne 7,5 h au lieu de 8,5 h. Risque MAJEUR pour tout calcul de paie hors Berlin. Réf : lohn.md:116.
- lnOptimierung.js : FZ ganze Schicht, minijobDeckeln, VMA. Montants actifs dès le 01.12.2026, avec 2 bancs seulement. Risque ÉLEVÉ. Réf : lohn.md:112.
- lohn.js : gelebteMinuten, zuschlagBasisAm, pauseMinFor, setSchichtmodellPausen (état global). 0 banc. Réf : lohn.md:115.
- lohn.js:752 : « || » au lieu de « ?? » (L01 non fait). Réf : material.md:182.
- Copies privées d'isoJahr (lnw.js, bedarfsprognose.js), même faute que T-01. Réf : transverse.md:367.
- staffelstab.js:98-116 (477-3.4.2b) : relais Lohn → GF avant la Lohnbuchhaltung. staffelstab.js:192-198 (477-7.3) : réponse au profil, pas au compte. Réf : komm.md:162-163.
- ladeplan.js:29 (G23 reste) : aucun « Plan wird noch geladen » ; un Ist trop petit sans un mot. Réf : unterkunft-projekte.md:130.
- audit/db-anforderungen.js, zustaendigkeit.js : montés dans aucun écran (455 §4.1). Réf : transverse.md:980-984.
- S-INDEX-06/-19/-20 (backup.js, verlauf.js, supabase.js:339/721) : lectures N+1, archive relue en entier. CONNUES PREUVES. Réf : transverse.md:1125-1133.
- G13 Globale Demo (data/repositories/planung.js:94-106, storage.js:229) : la démo écrit dans les vraies tables du plan. Décision n°7 ouverte selon transverse.md:1152 ; plan-anciens/communs.md:67 la dit corrigée (option b). À vérifier, puis trancher.

Merci d'accuser réception et de dire « pris » par numéro.

