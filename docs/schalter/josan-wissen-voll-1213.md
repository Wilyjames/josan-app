# josan:wissen_voll_1213 — Josan voll (Z1, 13.12.2026)

**Ordre de la propriétaire (13.12.2026)** : « le Josan assistant n'est pas complet… il doit être voll… il ne lit pas tout ».
Concept Zwilling 1213, chapitre 7 (Josan-Assistent : « répond sur toute la boucle ») et raccordement 7 (« une seule voix »).

- **AN** : une phrase que les neuf familles d'hier ne reconnaissent pas passe par `lib/assistent/wissen/stellen.js`.
  Josan reconnaît le domaine de l'app nommé (six langues) et l'intention : combien, ouvert, quand, où, qui, risque, heures perdues, aperçu.
  Il vérifie le droit par la vue du menu (`ansichtenVon`), puis lit ce que l'app a déjà chargé :
  - le monde de la file : `fileWelt` ;
  - les données du plan : `welt.data` ;
  - les sources que `useWissenQuellen` lit une fois en lecture seule : `welt.wissen`.

  Sans domaine nommé, « Was ist offen? / Überblick » rassemble tous les domaines du profil. « Was kannst du? » nomme les domaines lisibles.
- **AUS** : le refus « nicht erkannt » d'hier, mot pour mot. Aucun appel de source.
- **Interdits** :
  - aucun montant ni taux de paie, aucune donnée de paie individuelle ; du Lohn, seuls le type d'anomalie et le rôle ;
  - aucune donnée de santé ;
  - aucune écriture : Josan écrit par les Aufträge, après « Ja ».
- **Retour** : `read_from["josan:wissen_voll_1213"]` ≠ « an ».

## Groupe kaufmaennisch

Fichiers : `src/lib/assistent/wissen/gruppe-kaufmaennisch.js` (16 domaines, lecteurs purs), `src/modules/assistent/wissen/quellen-kaufmaennisch.js` (8 sources en lecture seule, chargées à la demande, `undefined` sans la vue, `null` sur échec), banc `src/lib/assistent/wissen/__tests__/gruppe-kaufmaennisch-1213.test.js`.

| id | vue (droit) | source |
|---|---|---|
| `kf_projekte` — Projekte und Aufträge (statut, Besetzung, Fristen 14 j, LV-Alarm) | projekte | `kfProjekte` (projekteRepository.liste) · `projektIstRand(welt.data.weeks)` · `welt.file.lvAlarm` |
| `kf_nachtraege` — Nachträge (statuts, liegengeblieben) | projekte | `kfProjekte` (nachtraege) · `nachtragUebersicht` (comptes et durées seulement) |
| `kf_projektierung` — dossiers par Zustand, à prüfen, Geltung | projekte | `kfProjektierung` (projektierungRepository.auflisten) |
| `kf_anforderungen` — Anforderungen an Mitarbeiter (offen, überfällig) | showroom | `kfAnforderungen` (anforderungenRepository.lesen) · `anforderungenAnsicht` |
| `kf_ln` — LN fehlend, abgelehnt, zu prüfen | ln | `welt.file` (lnLeistungOhneNachweis, lnFehlt, lnAbgelehnt2x) · `welt.lnState` (mapStatus) |
| `kf_ln_postfach` — LN-Postfach et radar des LN attendus | ln | `welt.file` (les 7 sources du Postfach) |
| `kf_ln_pruefscore` — LN reçus qui s'écartent du plan | ln | `kfLnPruefscore` (constats `ln_pruefscore` de l'état Zwilling, mémoire de l'appareil) |
| `kf_monatsabschluss` — statut du mois et points bloquants, sans montant | lohnmonat | `kfAbschluss` (statut seul, jamais le Schnappschuss) · `welt.file.monatNichtAbschliessbar` |
| `kf_lohn_pruefung` — types d'anomalie et rôle responsable | lohn | `PRUEF_URSACHE` (sans `vorschuss_*`) · nombres de `welt.file` (lohnIstAbweichung, lohnAbrechnungUngesehen) |
| `kf_kennzahlen` — heures planifiées, faites, Abdeckung (entreprise, chantier) | monat, quartal | `welt.data.weeks` (weekEinsaetze) |
| `kf_notation` — Notenvorschläge, Schuldfragen, Stellungnahmen ouverts, sans nom | notation | `kfNotation` (notationRepository.uebersicht, aminci) |
| `kf_audit_probe` — dernières Audit-Proben (score, Lücken) | auditmappe, projekte | `kfAuditProbe` (radarLageLesen, sous `smart.radar_lage` et `sonder.smart_radar`) |
| `kf_pflichten` — Pflichten vor dem Einsatz non couvertes, sans personne ni pièce médicale nommée | dokumente, auditmappe, qmcockpit | `welt.file.pflichtVorEinsatz` |
| `kf_qm` — les espaces du QM (sans « Abweichungen », famille existante) | qmcockpit | `qmLage(welt.file)` |
| `kf_verlauf` — dernières actions sur 7 jours, sans le Lohn | verlauf | `kfVerlauf` (verlaufListe, aminci) |
| `kf_rechnungen` — chantiers actifs sans facture (statut seul) | finanzen, ln | `welt.file.rechnungFehlt` · `rechnungOffenListe` |

Non couvert : Lexoffice (ce sont les Tankbelege du Kraftstoff, hors de ce groupe) ; le LN-Prüfscore n'est lu que si l'état Zwilling (`zwilling:ein_zustand_1213`) est allumé et que le panneau l'a publié.
