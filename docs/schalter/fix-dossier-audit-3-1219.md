# fix:dossier_audit_3_1219 — Posteingang, Datencenter-Dossiers, LN-Dossier, Team-Kontakte : eine nicht gelesene Quelle ist kein « leer »

**Clé** : `read_from["fix:dossier_audit_3_1219"] = "an"` — AUS par défaut (absente). Client seulement, aucune migration,
aucune écriture, aucun réseau en plus. Lecteur pur : `src/lib/dossierAudit3_1219.js` (`dossierAudit3An`, `leerText`, `auditQuellen`).
Même méthode que `fix:dossier_audit_1219` (DOSSIER, compte 2) : registre Lesefehler (`lib/leseFehler.js`) ou requête en
erreur → « nicht gelesen ». Audit des six écrans que DOSSIER n'avait pas vus (compte 3, K-DOSSIER-AUDIT-3, 19.12.2026, prod 96a863913d).

**Profil** : Disposition, Einsatzleitung, Unterkunft, Verwaltung und die anderen Abteilungen mit Posteingang (Team · Postfach) ; Geschäftsführung, Verwaltung, Administrator (Datencenter · Dossiers) ; LN-Management (LN-Dossier) ; Team Dispo (Kontakte). Rechte unverändert, kein Lohn, aucun montant, aucun motif.

**Empfehlung: an** — même règle que `fix:dossier_audit_1219` et `fix:kein_falsches_gruen_1219` (« rien d'inventé »).

## Ce que fait la clé AN (lignes complétées, aucune ligne ajoutée)

| Écran | Avant (lecture tombée) | Après (AN) |
|---|---|---|
| Team · Postfach (`chat/components/DispoPosteingang.jsx`) | index `state:chatindex` ou un fil d'Abteilung (`chat:konv:a_…`) non lu, ou la requête en erreur → « Noch keine Nachricht von einem Mitarbeiter an deine Abteilung. » | « Nachrichten nicht gelesen — die Liste ist also nicht unbedingt leer. » (aussi au lieu de « Von diesem Mitarbeiter liegt hier nichts Offenes. ») |
| Dispo-Faden (`chat/components/DispoChatFaeden.jsx`, `DispoFaden`) | le fil non lu (`chat:konv:<id>`, ou la requête en erreur) → « Noch keine Nachricht » / « … schreib die erste! » | **NON corrigé** : fichier gardé par `ma-chat-sprache-ui` ⑥ (« Team DISPO non touché » : seul le brouillon y passe). Le faux vide est constaté ; le corriger demande d'abord que l'auteur de la garde l'étende. Le texte `NICHT_GELESEN.faden` est prêt. |
| Datencenter · Dossiers (`datencenter/components/DatencenterDossiers.jsx`, prop posée par `DatencenterView.jsx`) | documents non lus (`dz.quellenFehler`) → « Noch keine Dokumente einem Objekt zugeordnet. » | « Dokumente nicht gelesen — die Liste ist also nicht unbedingt leer. » |
| LN-Dossier (`ln/components/LnDossier.jsx`) | Nachweise non lus (`state:ln`) → « Keine Fassung eingetragen. » et « Nichts hält dieses Dossier auf. » (vert) | « Fassungen nicht gelesen. » ; « Nachweise nicht gelesen — die Checkliste ist nicht geprüft. » (plus de vert) |
| Team Dispo · Kontakte (`dispoteam/komm/KommTeam.jsx`) | comptes non lus (`dispoKontenLesen` → `fehler`) ou `state:dispoprofiles` non lu → « Keine Kontakte » | « Kontakte nicht gelesen. » |
| Smart · Dossier (`smart/components/DossierSchirm.jsx`) | audité : chaque section porte déjà « nicht gelesen » et son motif ; « Entscheidungen » n'apparaît qu'avec un dossier lu | **inchangé** |

Non couvert (dit, pas contourné) : la lecture des Stammdaten dans le Posteingang et la liste « Neuer Chat » de Team (sa clé
de magasin est déclarée dans un fichier de paie, que ce lot n'ouvre ni n'importe) ; « Keine Chats » des archives (liste locale).
La garde `ma-chat-sprache-ui` ⑥ (« Team DISPO non touché ») reste verte : `DispoChatFaeden.jsx` et l'audio de Team ne
sont pas touchés (aucune garde affaiblie).

**Rückweg** : clé absente ou ≠ « an » (« aus », « AN », « ja », « true », vide) → `leerText` rend le texte d'hier mot pour
mot, `auditQuellen` rend null (rien n'est écouté), aucun état n'est posé : l'app d'hier à l'octet (banc : 20 rendus relevés
sur 96a863913d AVANT le lot, avec et sans panne, + contre-épreuve). Rien n'est écrit : après l'arrêt de la clé, rien ne reste.

**Standardwerte** : aucune valeur à poser (seule la clé compte ; Quelle : `src/lib/dossierAudit3_1219.js`).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets, Aufträge ou Nachträge.

**Bancs** (UTC + Europe/Berlin, sous le surveillant de paie) : `src/__tests__/c3-dossier-audit-3-1219/dossier-audit-3-aus-1219.test.jsx`
(AUS à l'octet + contre-épreuve) et `src/__tests__/c3-dossier-audit-3-1219/dossier-audit-3-1219.test.jsx` (lecteur, écrans AN, gardes).
