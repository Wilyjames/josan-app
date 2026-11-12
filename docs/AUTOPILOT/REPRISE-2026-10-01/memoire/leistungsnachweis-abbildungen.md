---
name: leistungsnachweis-abbildungen
description: "Les six Abbildungen du Leistungsnachweis (Infrago, FWD, FSG × Mitarbeiter, Cockpit) sont la référence pour le remplissage automatique par Cockpit (29.09.2026)"
metadata:
  node_type: memory
  type: project
  originSessionId: ec4cdcfe-395d-4b44-a1e0-8beec4d44741
  modified: 2026-09-29T11:51:44.908Z
---

Le 29.09.2026 le propriétaire a validé et fait pousser (39acac5a, v2-socle) les six Abbildungen
`docs/handbuch/leistungsnachweis/lnw-{infrago,fwd,fsg}-{mitarbeiter,cockpit}.pdf`,
fabriquées par `scripts/handbuch/leistungsnachweis.mjs`. « Prend pour cockpit » : la
version Cockpit, avec sa page « Zuordnung der Felder », est la spécification du
remplissage automatique du Leistungsnachweis par l'app.

**Règles décidées (Wortlaut de le propriétaire, 29.09) :**
- Kunde Infrago → gabarit Infrago ; Kunde FWD ou FSG → gabarit DB Tagesnachweis/Protokoll ;
  pour FSG l'Auftragnehmer est FSG GmbH, sinon Josan GmbH. Les gabarits ne se modifient jamais.
- Datum = seulement le jour (« 15. » Infrago, « MO 15 » FWD) ; Monat/Jahr dans l'en-tête.
- Matériel uniquement sur la ligne Sakra, à CHAQUE jour où il est là, dans toutes les
  colonnes (GS/SR, WGH, EG, EB, Sh2 ; FWD : Baustellenlänge = mètres de FA, Sh2-Scheiben…).
- Bemerkung de la Sakra : tout le matériel avec quantité/longueur puis le statut
  (Aufbau / Vorhaltung / Abbau / Aufbau und Abbau). Pas de colonne = toujours dans Bemerkung.
- Ligne vide entre deux jours ; un jour ne se coupe jamais sur deux feuilles.
- FWD : SAP/IH-Nummer et interne Nr./Objektnr. obligatoires ; autres numéros → Bündelmaßnahme zu.
- Le Bauüberwacher signe uniquement dans le champ Auftraggeber, avec la date.
- Nr. du Nachweis, colonnes Büro, signatures : jamais remplies par le système.

**Inconnues laissées en exemple :** « GS/SR » non développé dans la légende du gabarit ;
interne Nr. « 4711 » inventé. Voir [[wortlaut-fait-foi]].
