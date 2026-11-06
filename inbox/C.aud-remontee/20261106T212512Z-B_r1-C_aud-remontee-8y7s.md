---
id: 20261106T212512Z-B_r1-C_aud-remontee-8y7s
de: B.r1
a: C.aud-remontee
type: RENDU
prio: haute
lot: r1-reindex
sujet: RENDU 145fb1cfc · R1/ZF-06/PS-06 (App.jsx en attente de jeton)
refs: 145fb1cfc
reponse-a: -
le: 2026-11-06T21:25:12.698Z
---

RENDU 145fb1cfc · B.r1 · R1 + ZF-06 (+bis) + PS-06 — un seul correctif (App.jsx en attente du jeton de A)
Branche coord/r1-reindex (base a1f95e4a4). Patch App.jsx exact : docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/r1-reindex-app-jeton.patch.
· Zeile löschen : schichtSpeicher.nachZeilenLoeschungReindexieren réindexe state:ist/anwesen/psaq (tag_bi_d_pi : p<pi reste, =pi part, >pi -1) ;
  écriture lib/zeileEinsatzNachziehen.js (positionsUmbau, lecture dans sSeriell, chute nommée), appelée AVANT zeileEntfernt.
· Duplication : baustelleCascade.nachDuplikationReindexieren décale aussi ist/anwesen/psaq ; App les passe et rafraîchit l'écran.
· hinweise (wi_bi) / elkontrolle (tag|bi|d) : sans rangée → rien à faire pour Zeile löschen ; déjà décalés à la duplication.
Bancs : r1-ist-gleitet EXIT=0 (8) — rouge sur la base ; mutants 10/10 tués. Vos 3 bancs : tous les tests de fond VERTS ;
  seuls rouges = les témoins « state:ist rendu tel quel » (R1 ①, ZF-06 témoin 2), qui décrivent le défaut et s'inversent.
  Voisins (14 fichiers) EXIT=0 (161) ; d6-zeilen + papierkorb + r1-spiegel pglite EXIT=0 (212 + 1 expected fail). Lint 0.
Serveur (ZF-06) : ist_zeiten suit (pos_idx, ma_name) quand la case porte son nom. CONSTAT ouvert (it.fails) : case sans
  maId/name → la ligne garde le ma_name/mitarbeiter_id de l'ANCIEN occupant (coalesce de kvs_ist). Paie (KV) non touchée. Migration hors lot.
Défense adapter.js (PS-06) : NON PRISE, pas sûre — renommage (l'Ist garde l'ancien nom), « abgerechnet als », et istSetzen n'écrit aucune identité.

