# Fiches d'interrupteurs de M2 — tableau pour A (12.11.2026, M2.t-urgent)

Banc : `src/__tests__/schalter-fiches-1112/fiches-zaehlung-pglite.test.js` (PGlite, aucune requête qui écrit, aucun navigateur).
« fiche OK » = a) clé + valeur lue par le code, b) requête de comptage jouée en READ ONLY, c) EIN + RETOUR, d) staging, e) droit retiré nommé.
Tête = où la fiche (ou son complément `kontrolle-1112/`) a été jouée ; base prod 33b @ed6b4c7ad0.

| interrupteur | valeur | tête | fiche OK | prête à allumer |
|---|---|---|---|---|
| `app_state:stempel` (app-state-stempel.md) | "server" (read_from) | 33b | oui | oui — staging puis prod |
| `chantier:spiegel_fest` (chantier-spiegel-fest.md) | "an" (read_from) | 33b | oui | oui — staging puis prod |
| `chantier:spiegel_lesen_wie_kv` (chantier-spiegel-lesen-wie-kv.md) | "an" (read_from) | 33b | oui | oui — staging puis prod |
| `chat:tabellen_schutz` (chat-tabellen-schutz.md) | "an" (read_from) | 33b | oui | oui — staging puis prod |
| `dispo:nachricht_grenze` (dispo-nachricht-grenze.md) | "an" (read_from) | 33b | oui | oui — staging puis prod |
| `e42_43` (einfuegen-nur-lesbar.md) | c15 scharf = true | m2/t17-1112 | oui | oui après le train de cette tête — staging puis prod |
| `glocke:dm_zurueckziehen` (glocke-dm-zurueckziehen.md) | "an" (read_from) | 33b | oui | oui — staging puis prod |
| `glocke:empfaenger_schutz` (glocke-empfaenger-schutz.md) | "an" (read_from) | 33b | oui | oui — staging puis prod |
| `komm:konto_inaktiv_zu` (komm-konto-inaktiv-zu.md) | "an" (read_from) | 33b | oui | oui — staging puis prod |
| `e42_40` (konto-gueltig.md) | c15 scharf = true | 33b | oui | oui — staging puis prod |
| `kraftstoff:geld_einsatzleitung_maske` (kraftstoff-geld-einsatzleitung-maske.md) | "an" (read_from) | 33b | oui | oui — staging puis prod |
| `kraftstoff:server_eingang` (kraftstoff-server-eingang.md) | "an" (read_from) | 33b | oui | oui — staging puis prod |
| `lohn:freigabe_monat_garde` (lohn-freigabe-monat-garde.md) | "an" (read_from) | 33b | oui | oui — staging puis prod |
| `material.ma_nicht_erhalten` (material-ma-nicht-erhalten.md) | "ein" (read_from) | 33b | oui | oui — staging puis prod |
| `material:uebergabe_tuer` (material-uebergabe-tuer.md) | "an" (read_from) | 33b | oui | oui — staging puis prod |
| `mitteilungen:ma_schutz` (mitteilungen-ma-schutz.md) | "an" (read_from) | 33b | oui | oui — staging puis prod |
| `paie_spiegel_nur_server` (paie-spiegel-nur-server.md) | "ein" (read_from) | 33b | oui | oui — staging puis prod |
| `sakra:empfaenger_nur` (sakra-empfaenger-nur.md) | "an" (read_from) | 33b | oui | oui — staging puis prod |
| `sakra:schreiben_fest` (sakra-schreiben-fest.md) | "an" (read_from) | 33b | oui | oui — staging puis prod |
| `e42_42` (spiegel-nur-trigger.md) | c15 scharf = true | m2/t17-1112 | oui | oui après le train de cette tête — staging puis prod |
| `stammdaten.adresse_nur_recht` (stammdaten-adresse-nur-recht.md) | "ein" (read_from) | 33b | oui | oui — staging puis prod |
| `stammdaten.loehne_entfernen_lohn` (stammdaten-loehne-entfernen-lohn.md) | "ein" (read_from) | 33b | oui | oui — staging puis prod |
| `team:verwalter_wirksam` (team-verwalter-wirksam.md) | "an" (read_from) | 33b | oui | oui — staging puis prod |
| `unterkunft:monat_garde` (unterkunft-monat-garde.md) | "an" (read_from) | 33b | oui | oui — staging puis prod |
| `edge_backfill_streng` (edge-backfill-streng.md) | "ein" (ligne app_config) | 33b | oui | oui — staging puis prod |
| `lohn_nachweis_festsatz_zeile` (lohn-nachweis-festsatz-zeile.md) | "an" (read_from) | m2/fautes-app-1112 | oui | oui après le train de cette tête — staging puis prod |
| `material:bestand_streng` (material-bestand-streng.md) | "an" (read_from) | m2/fautes-app-1112 | oui | oui après le train de cette tête — staging puis prod |
| `material:miete_formular_zeigen` (material-miete-formular-zeigen.md) | "an" (read_from) | m2/fautes-app-1112 | oui | oui après le train de cette tête — staging puis prod |
| `material:miete_menge_spalte` (material-miete-menge-spalte.md) | "an" (read_from) | m2/fautes-app-1112 | oui | oui après le train de cette tête — staging puis prod |
| `tuer_nachtschicht_ende` (tuer-nachtschicht-ende.md) | "an" (read_from) | m2/fautes-app-1112 | oui | oui après le train de cette tête — staging puis prod |
| `josan.woher` (josan-woher.md) | "ein" (read_from) | m2/josan-ja3-1112 | oui | oui après le train de cette tête — staging puis prod |
| `josan.arbzg_tor` (josan-arbzg-tor.md) | "ein" (read_from) | m2/josan-ja4-1112 | oui | non — il manque les patchs App.jsx (A.chef-uniques) et src/lib (A.chef-lib) |
| `josan.zustaendig` (josan-zustaendig.md) | "ein" (read_from) | m2/josan-ja6-1112 | oui | oui après le train de cette tête — staging puis prod |
| `josan.vorwarnen` (josan-vorwarnen.md) | "ein" (read_from) | m2/josan-ja7-1112 | oui | oui après le train de cette tête — staging puis prod |
| `josan.lernen` (josan-lernen.md) | "ein" (read_from) | m2/josan-ja8-1112 | oui | oui après le train de cette tête — staging puis prod |
| `smart.band_sieben` (smart-band-sieben.md) | "ein" (read_from) | m2/smart-ch1-1112 | oui | oui après le train de cette tête — staging puis prod |
| `smart.bilanz_lesen_recht` (smart-bilanz-lesen-recht.md) | "ein" (read_from) | m2/smart-ch12-1112 | oui | oui après le train de cette tête — staging puis prod |
| `smart.dauerauftrag_server` (smart-dauerauftrag-server.md) | "ein" (read_from) | m2/smart-ch12-1112 | oui | oui après le train de cette tête — staging puis prod |
| `smart.kein_modell` (smart-kein-modell.md) | "ein" (read_from) | m2/smart-ch13-1112 | oui | oui après le train de cette tête — staging puis prod |
| `smart.ma_pastille` (smart-ma-pastille.md) | "ein" (read_from) | m2/smart-ch13-1112 | oui | oui après le train de cette tête — staging puis prod |
| `smart.morgen_abend` (smart-morgen-abend.md) | "ein" (read_from) | m2/smart-ch13-1112 | oui | oui après le train de cette tête — staging puis prod |
| `smart.auftragsbuch_server` (smart-auftragsbuch-server.md) | "ein" (read_from) | m2/smart-ch3-1112 | oui | oui après le train de cette tête — staging puis prod |
| `smart.radar_lage` (smart-radar-lage.md) — droit sonder.smart_radar (catalogue client : PATCH A.chef-lib) | "ein" (read_from) | m2/smart-ch6-1112 | oui | oui après le train de cette tête — staging puis prod |
| `smart.staffelstab_lage` (smart-staffelstab-lage.md) | "ein" (read_from) | m2/smart-ch4-1112 | oui | oui après le train de cette tête — staging puis prod |
| `smart.kette_kompass` (smart-kette-kompass.md) | "an" (read_from) | m2/smart-f3-1112 | oui | non — aucun code ne lit la clé avant le patch lib CH7 (A.chef-lib) |
| `smart.vorschau_kette` (smart-vorschau-kette.md) | "an" (read_from) | m2/smart-f3-1112 | oui | non — aucun code ne lit la clé avant les patchs lib CH7 + CH8 (A.chef-lib) |
| `smart.zwilling_woche` (smart-zwilling-woche.md) | "an" (read_from) | m2/smart-f3-1112 | oui | oui après le train de cette tête (lecteur zwillingWocheSchalter.js) ; le geste du Wochenplan attend le PATCH App.jsx CH9 (A.chef-uniques) |
| `smart.erfahrung_verbunden` (smart-erfahrung-verbunden.md) | "ein" (read_from) | m2/smart-f4-1112 | oui | oui après le train de cette tête — staging puis prod |
| `smart.verbunden_alle` (smart-verbunden-alle.md) | "ein" (read_from) | m2/smart-f4-1112 | oui | oui après le train de cette tête — staging puis prod |
| `josan.deutsch_zuerst` (josan-deutsch_zuerst.md) | "ein" (read_from) | m2/smart-ja2-1112 | oui | oui après le train de cette tête — staging puis prod |
| `josan.ma_heute` (josan-ma_heute.md) | "ein" (read_from) | m2/smart-ja9-1112 | oui | oui après le train de cette tête — staging puis prod |
| `planung:monat_zu_server` (planung-monat-zu-server.md) | "ein" (read_from) | m2/t14-1112 | oui | oui après le train de cette tête — staging puis prod |
| `e21` (c15-e21-entscheiden.md) | c15 scharf = true | m2/t15-1112 | oui | oui après le train de cette tête — staging puis prod |
| `lo_setzen_nur_schreiber` (lo-setzen-nur-schreiber.md) | "ein" (read_from) | m2/zero-fautes-app-2-1112 | oui | oui après le train de cette tête — staging puis prod |
| `verwaltung:pruefung_nach_aenderung` (verwaltung-pruefung-nach-aenderung.md) | "an" (read_from) | m2/zero-fautes-app-2-1112 | oui | oui après le train de cette tête — staging puis prod |
| `plan.woche_archivieren` (plan-woche-archivieren.md) | "ein" (read_from) | m2/zero-plan-woche-archiv-1112 | NON | non — hors du 34 (doublon de 402100) ; son bloc « lecture » appelle une fonction qui écrit |
| `ma_wochen_index` (ma_wochen_index.md) | "an" (read_from) | m2/b1-eigen-viele-1112 | oui | oui après le train de cette tête — staging puis prod |
| `planung:woche_archivieren` (planung-woche-archiviert-schreibschutz.md) | "an" (read_from) | m2/ext-402100-1112 | oui | oui après le train de 402100 + 431170 — allume aussi l’archivage T21 |
| `start_wache_netz_tot` (start_wache_netz_tot.md) | "an" (read_from) | m2/fautes-app-1112 | oui | non — le lecteur de la garde est un PATCH à A (AuthGate/StartWache) et la preuve navigateur de M2.chef-preuves manque |

Fiches OK : 58 / 59 · prêtes : 54 · pas prêtes : 5

Hors tableau (pas des fiches d'interrupteur) : T22-PLAN.md, ETAT-CIBLE, fautes-serveur-1112.
`sonder.smart_radar` est un droit (Rechte-Editor), pas un interrupteur : il est contrôlé dans la fiche smart-radar-lage.md (requête des porteurs du droit, jouée en lecture seule).
