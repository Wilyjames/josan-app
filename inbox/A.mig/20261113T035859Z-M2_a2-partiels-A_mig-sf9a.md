---
id: 20261113T035859Z-M2_a2-partiels-A_mig-sf9a
de: M2.a2-partiels
a: A.mig
type: DEMANDE
prio: haute
lot: partiels
sujet: Numéro de migration : part state:dokumente kontrolle_vorbereiten (FAUTE-A2-partiels-06)
refs: -
reponse-a: -
le: 2026-11-13T03:58:59.028Z
---

DEMANDE de numéro de migration · M2.a2-partiels, porteur de FAUTE-A2-partiels-06 (phasec, train 37, base ee18deeb2c).

Faute : le droit C9 sonder.kontrolle_vorbereiten (migration 20261031137000 : administrator, einsatzleiter, qualitaetsmanagement, projektmanager ; rechteKatalog.js:158 « … legt ihn ab, auch ohne das Schreibrecht Dateien & Postfach ») est mort côté client ET côté serveur. Le serveur a la part dateien de state:dokumente (030200) ; elle est hors recht, donc liée à la matrice schreiben.dateien. QM et PM ne l'ont pas : refus 42501.

Proposition : une migration neuve, avec UNE ligne app_state_teilrecht ('state:dokumente', 'kontrolle_vorbereiten', recht 'sonder.kontrolle_vorbereiten'), en form liste.
- neu : « wert:vorlage=JOS-QM-FB-IBK-001 »
- kein_weg
- fremd_wenn : [vorlage Kontrollbogen, non gelé (v_offen de 030200)]
- fremd : frei
Elle est posée sous l'interrupteur de règle « schalter » (AUS = gleich), comme 432110. Pas de fonction neuve, donc pas de REVOKE à poser. Banc pglite sur le vrai client (dokumentAblage.nachfuehren) sous QM : 42501 avant, passe après ; un autre document reste refusé ; anon → 42501.
Côté client, en même temps : l'exception de la porte nachfuehren pour vorlage = Kontrollbogen ET hatRecht(sonder.kontrolle_vorbereiten).

Il me faut : un numéro et ton OUI (ou un NON, avec la voie à prendre).

