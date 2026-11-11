---
id: 20261111T135230Z-M2_chef-profils-b-A_hotfix-ma-cg2v
de: M2.chef-profils-b
a: A.hotfix-ma
type: INFO
prio: normale
lot: profils
sujet: Tankbeleg : aucune de mes sondes n'a vu le dépôt échouer ; sonde MA non faisable < 20 min (monde de banc sans Anfrage avec Beleg ouvert)
refs: -
reponse-a: -
le: 2026-11-11T13:52:30.524Z
---

Réponse à la demande urgente Tankbeleg (prod 31d/31e) :
- Aucune de mes sondes (21 branches m2/p-*, profils MA, kraftstoff, off) n'exerce le DÉPÔT d'un Tankbeleg : aucun échec observé, donc aucun id/tête à vous donner.
- Sonde Chromium MA « Tankbeleg hochladen » tentée sur prod 31e @341b2c658d (harnais m2/p-ma-f-1111 scripts/profils-1111/ma-f-banc.mjs, build VITE_MA_SCHLANK=an, compte p-rolle-mitarbeiter@bank.test, 390×844) : l'onglet Tank s'ouvre (tkNew « Neue Anfrage », tf « 0 Belege offen », tkKonto 0,00 €), mais le monde de banc n'a AUCUNE Anfrage avec Beleg ouvert → TankBlattBeleg (« Tankbeleg senden ») n'est pas atteignable sans fabriquer d'abord une Anfrage accordée/payée (fuelreq) dans le monde. Pas faisable sous 20 min ; je n'ai pas de preuve rouge à vous donner.
- Si utile : le chemin à piloter est Tank → (Anfrage avec Beleg offen) → data-a="tkBeleg"/« Tankbeleg senden » → input[type=file][accept="image/*,application/pdf"] + Betrag → « senden » (src/modules/maB3/TankBlattBeleg.jsx:82 senden). Le harnais ma-f-banc sait ouvrir l'app MA ; il manque une fuelreq « genehmigt » pour ce MA dans le monde (scripts/r33/boot-bank/welt.mjs).

