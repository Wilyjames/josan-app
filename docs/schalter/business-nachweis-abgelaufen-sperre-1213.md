# business:nachweis_abgelaufen_sperre_1213 — pas de Schicht après l'échéance d'un Nachweis sans motif de la GF (Z1, lot N3, 13.12.2026)

**Constat (audit app-BUSINESS-1213, MOYEN « 2 Planung / Pflichten »)** : un justificatif périmé le jour de la Schicht ne faisait qu'avertir (`expiredCerts` : « avertit, ne bloque jamais »). Une pièce qui expire entre la planification et l'Einsatz ne donnait qu'une entrée orange. Le concept demande « aucune Schicht sans Nachweis valide ».

- **AN**, à l'envoi du plan (`planAnAlleSenden` ; les deux surfaces, le bouton du Wochenplan et l'écran Kommunikation) :
  - chaque Schicht à envoyer est jugée **au jour de la Schicht**, avec la règle de la maison (`expiredCerts`, identifiant d'abord ; un Schein renouvelé du même nom ne bloque plus) ;
  - **hors GF** : les Schichten touchées ne partent pas, ni Mitteilung ni cloche « bitte bestätigen ». L'écran les nomme (« Nicht gesendet — Nachweis abgelaufen: Name · Tag · Schein »). Le reste du plan part ;
  - **GF** (profil principal `chefin` ou `master`) : une boîte demande une « Begründung der Geschäftsführung » obligatoire. Avec un motif, tout part et le motif est écrit au Verlauf (`plan.nachweis_abgelaufen_freigegeben`, domaine `planung`). Sans motif (« Ohne diese Schichten »), les Schichten touchées ne partent pas ;
  - registre des Nachweise illisible : rien n'est bloqué, et l'écran le dit.
- **AUS** : rien n'est lu ; l'envoi d'hier, à l'octet.
- **Hors périmètre** : la Bestätigung d'une Schicht déjà envoyée n'est pas bloquée. Une Schicht qui n'a pas été envoyée ne peut pas être confirmée. Aucune paie n'est touchée.
- **Retour** : la clé ≠ « an ». Aucune migration.

Fichiers : `src/modules/einsatzsteuerung/nachweisSperre1213.js`, `src/modules/einsatzsteuerung/planSenden.js` (une ligne ajoutée, deux filtres étendus, un import en bas).
Banc : `src/__tests__/n3-circuits-1213/b-nachweis-abgelaufen-sperre.test.js`.

**23.12.2026 (ordre du Chef : « sans la Sperre il ne doit y avoir aucun blocage »)** : la garde ne lit plus `state:qualis`. Elle demande `sperreAktiv` (`src/modules/verwaltung/sperreFrage1223.js`) : une Schicht n'est retenue que si une Sperre est activée pour ce papier et la fonction de cette Schicht, au jour de la Schicht. Un papier absent ne retient que si la case dit « sperrt auch wenn fehlt » ; un papier pas encore contrôlé ne retient jamais.
