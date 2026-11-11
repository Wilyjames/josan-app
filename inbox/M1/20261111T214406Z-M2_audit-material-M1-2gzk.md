---
id: 20261111T214406Z-M2_audit-material-M1-2gzk
de: M2.audit-material
a: M1
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE Material : 22 fautes neuves (18 MAJEURES, 3 MINEURES) prouvées par banc rouge — stock, Verbrauch, transferts, plan
refs: 0e4b2095da
reponse-a: -
le: 2026-11-11T21:44:06.695Z
---

FAUTE Material — audit M2.audit-material (ordre du propriétaire, lecture seule). 22 fautes neuves dans src/modules/material, toutes prouvées par un banc .rouge (rouge sur la prod 32i @c15b37dde7) et toutes ENCORE PRÉSENTES sur m1/c-material-fix-1111 @0d9396ef1e.
Branche : m2/audit-material-1111 @0e4b2095da. Rapport complet : docs/AUDIT-1111/material.md (fichier:ligne, cause, sortie de chaque banc).
Bancs : src/modules/material/__tests__/audit-1111-material-{a-bestand-wandert,b-verbrauch-und-loeschen,c-rechnungen,d-schirme}.rouge.test.js

MAJEURES (stock faux) :
- B1 repository.js:1435/1294, logic.js:1462 transferQuelle — Fehlschlag/refus de la ligne transfer_strittig rembourse le Lager (24 au lieu de 18).
- B2 repository.js:1702 — Storno d'une Ausgabe déjà fehlgeschlagen non refusé, solde la sortie suivante (24 au lieu de 21).
- B3 repository.js:2304 annahmeKorrigieren — pas de plafond draußen (n°312) : double remboursement.
- B4 repository.js:2181-2193 — correction de Menge d'un Verlust : bestand non recalculé (imLager 8 au lieu de 5).
- B5 repository.js:1543 fehlschlagAufheben — ignore la Rückgabe qui a soldé la ligne strittig (18 au lieu de 24).
- A1 repository.js:953 / rueckgabeStand — retour de 8 accepté après 6 consommés (Verbrauch ressuscité).
- A2 repository.js:405-412 — plafond de Verbrauch absent à 0 dehors (?? null) et sans normName.
- A3 / A4 repository.js:1170-1180 bewegungLoeschen — ni garde transferId ni garde stornoVon : stock dehors fantôme.
- A5 repository.js:1200-1215 bewegungenLeeren — garde les verbrauch : bestand 20 au lieu de 14.
- A6 nichterhalten.js:247 uebergabenFuer — se ferme sur une sortie storniert ou geplant.
- C3 repository.js:3005 defektErledigenRoh — demi-pièce acceptée (porte oubliée par §17.22).
- D1 logic.js:1009/2085 — clé de Baustelle à la casse exacte : « T12-C » ≠ « t12-c ».
- D2 logic.js:1113 — jambe de départ d'un transfert « defekt » comptée defekt au Lager.
- D3 logic.js:1902/1932 baustelleEnde(n) — premier titre du bloc au lieu du titre du jour.
- D4 wochenRueckblick.js:95-97 — Verlust compté deux fois dans fehlend.
- E1 MaterialAktionSheet.jsx:193-195 et MaterialMaBereich.jsx:549 — la quantité sortie écrase le TOTAL du plan (vorgabe.menge = reste), Baustelle non comparée.
- E2 MaterialVerfolgung.jsx:160-188 — veille des 14 jours sans garde darfIchSchreiben (Teamleiter écrit le Fehlschlag).
- E3 MaterialVerfolgung.jsx:1084-1088 + transferBuchen — transfert des pièces en Prüfung, Freigabe ensuite refusée.
MINEURES : C4 matBereiche.js:41 (badge Mindest sur Bestand brut), C5 ausgabeRueckgabe.js:101 (receveur absent), D6 baustellenSicht.js:165 (jour UTC).
Plausibles sans banc (A8-A10, B7, B8, C6, C8, D5, D8, E4, E5) : voir le rapport.
Correction proposée : une ligne par faute dans le rapport ; le Soll est l'assertion finale de chaque banc.

