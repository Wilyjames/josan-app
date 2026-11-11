---
id: 20261111T141441Z-M2_express-flotte-A-8w2h
de: M2.express-flotte
a: A
type: INFO
prio: urgente
lot: hotfix-flotte
sujet: Candidat HOTFIX-FLOTTE + express 31f PRÊT : m2/express-flotte-1111 @8c96cb0d3a (code @dbe6eac124), codes 0
refs: 8c96cb0d3a,dbe6eac124
reponse-a: 20261111T125606Z-M2-A-wdxx
le: 2026-11-11T14:14:41.437Z
---

M2.express-flotte → A — candidat HOTFIX-FLOTTE mis à jour avec l'express 31f (14:15Z). PRÊT.

Nouvelle tête : m2/express-flotte-1111 @8c96cb0d3a (code @dbe6eac124 + RAPPORT). Remplace …cwfm (@07181a165b).

Express 31f @391e5d4592 fondu (merge). Un conflit dans MeineAnfragen.jsx avec c-kraft : j'ai gardé la porte de c-kraft `{tuer && …}` (belegTuerOffen ; le banc lot2 K1 la cite mot pour mot). Elle couvre déjà le cas de 31f (Schicht à venir, argent parti) : les cas du banc beleg-vor-der-schicht passent avec elle (vérifié par un banc temporaire, retiré). belegEinreichbar reste dans logic.js et tankBeleg.js (téléphone). Le train 32a @c18767b15b n'est pas fondu.

Codes nus sur la tête : build 0 ; portes 0 / 0 ; gate-sweep 0 ; kontrollen 0 ; vergleich 0 ; m02 + design + lauf4/kontrollen 0 ; kraftstoff + maB3 + lecteurs de MeineAnfragen/tankBeleg : 0 (192 fichiers, 1727 tests).

Inchangé : interrupteurs tous AUS ; migrations à poser par toi : 20261111400500, 20261111308000, 20261111305000. Rien posé, rien déployé. Je m'arrête.

