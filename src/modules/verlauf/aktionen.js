// ============================================================
//  03.09.2026 · K-1676 — LES ACTIONS DU JOURNAL, DITES EN TOUTES LANGUES.
//
//  CONSTAT : `VerlaufView.jsx` nommait l'action ainsi —
//      const aktionLabel = (a) => String(a || "").replace(/_/g, " ");
//  `lohnabzug_bestaetigt` devenait « lohnabzug bestaetigt ». Lisible pour un
//  germanophone, opaque pour les cinq autres langues : la chaîne ne passait
//  PAS par tt(), donc elle ne pouvait pas être traduite — et il n'y avait
//  rien à traduire, puisque « lohnabzug bestaetigt » n'est pas de l'allemand.
//  L'écran qui prouve « qui a fait quoi » ne disait le QUOI qu'en allemand
//  bricolé. C'est le frère du n°129 : la donnée existait, personne ne la
//  rendait lisible.
//
//  CE QUI EST POSÉ ICI : une table code → libellé allemand LISIBLE, passée
//  par tt() à l'affichage. Trois règles :
//   ① la table est tenue par un BALAYAGE du dépôt (voir
//      `__tests__/aktionen-balayage.js` et son banc) : chaque code émis par
//      un `logEreignis` / `spure` / `journal` a son libellé, sinon le banc
//      rougit. Une table écrite à la main vieillit ; celle-ci ne peut pas.
//   ② les familles DYNAMIQUES (`"kontrolle_" + status`, `"nachtrag_" + status`
//      …) ne s'énumèrent pas : leur suffixe vient de la donnée. On nomme donc
//      le PRÉFIXE, et le suffixe reste lisible tel quel — mieux vaut
//      « Kontrolle: in Klärung » que « kontrolle in Klärung ».
//   ③ un code INCONNU garde le repli d'avant (`_` → espace). Le journal est
//      append-only : il contient des codes qu'aucune version actuelle
//      n'émet plus, et une version future en émettra d'autres. Comme
//      `personText` (n°128), cette fonction ne doit JAMAIS tomber ni rien
//      perdre.
// ============================================================

/** Code exact → libellé allemand lisible. Tenu complet par le banc. */
export const AKTION_LABEL = {
  abgelehnt: "Abgelehnt",
  // 05.09.2026 (verificateur de la vague « front-end premium ») — SIX CODES
  // QUE LE BALAYAGE DU DEPOT VOYAIT ET QUE LA TABLE NE NOMMAIT PAS (K-1676 ②).
  // Sans libelle, ils retombaient sur le repli brut (« abschluss klaerungen
  // erledigt ») : hors de tt(), donc hors des cinq langues. L'ecran qui prouve
  // « qui a fait quoi » disait de nouveau le QUOI en allemand bricole.
  abschluss_klaerungen_erledigt: "Lohn-Klärungen erledigt",
  "absenz-regel geaendert": "Abwesenheitsregel geändert",
  "absenz-regeln standard": "Abwesenheitsregeln zurückgesetzt",
  abwesenheit_abgeglichen: "Abwesenheit abgeglichen",
  aktualitaet_geprueft: "Aktualität geprüft",
  anfrage_abgelehnt: "Anfrage abgelehnt",
  anfrage_angenommen: "Anfrage angenommen",
  anfrage_eingereicht: "Anfrage eingereicht",
  // 13.11.2026 · T04 (kraftstoff/maNachtraeglich.js) : le Mitarbeiter corrige ou retire lui-même sa demande, derrière l'interrupteur AUS.
  anfrage_ma_korrigiert: "Anfrage vom Mitarbeiter korrigiert",
  anfrage_ma_zurueckgezogen: "Anfrage vom Mitarbeiter zurückgezogen",
  // 05.09.2026 — DÉCISION n°11 de Proprietaire (S44) : une Kraftstoff-Anfrage qui
  // cite un véhicule sans TÜV valable est REFUSÉE à la porte. Le refus est un
  // acte : il se relit avec le véhicule et sa date (`kraftstoff/repository.js`
  // #tuevTor). Banc k1676 : chaque code émis par un dépôt a son libellé.
  anfrage_tuev_abgelehnt: "Anfrage abgelehnt — TÜV abgelaufen",
  angelegt: "Angelegt",
  annahme_abgelehnt: "Annahme abgelehnt",
  annahme_teilweise: "Teilweise angenommen",
  annahme_voll: "Vollständig angenommen",
  antrag_eingereicht: "Antrag eingereicht",
  antrag_geloescht: "Antrag gelöscht",
  // 03.09.2026 (16 h) — la cascade du retrait (R22) écrit trois codes de plus :
  // `antrag_archiviert` et `einsatz_freigabe_entfallen`
  // (`verwaltung/repository.js` l.121 et 84), `antrag_entfallen`
  // (`antraege/repository.js` l.153). Le balayage les voyait, la table non :
  // sans libellé, ils sortaient en allemand brut, hors tt().
  antrag_archiviert: "Antrag archiviert",
  antrag_entfallen: "Antrag entfallen",
  // 04.09.2026 (03 h 55), session — les portes de RETOUR construites a la ronde 6 (audit
  // ENTSCHEIDUNGEN-OHNE-RUECKWEG) emettent six codes neufs : leur libelle, sinon k1676 rougit.
  antrag_genehmigung_zurueckgenommen: "Genehmigung zurückgenommen",
  antrag_folge_erledigt: "Folgeschritt zum Antrag erledigt",   // M9 (01.12) : abwesenheit/zeitMeldungFolgeTor.js (hier : repli brut, k1676 ②)
  // 31.10.2026 · FEHLER 71 (b) — `abwesenheitTor.zurueckziehen` : le Mitarbeiter
  // reprend sa propre demande ouverte (schalter, Standard AUS). Code PROPRE,
  // pour ne pas renommer les traces `antrag_storniert` de la Disposition.
  antrag_zurueckgezogen: "Antrag vom Mitarbeiter zurückgezogen", urlaub_aenderung_beantragt: "Urlaubsänderung beantragt", urlaub_datum_beantwortet: "Antwort zu neuen Urlaubstagen", urlaub_aenderung_angenommen: "Urlaubsänderung angenommen", urlaub_aenderung_abgelehnt: "Urlaubsänderung abgelehnt",   // T06 (12.11)
  // 01.10.2026 · S8 — le seul geste du Josan-Assistent qui ÉCRIT : la cloche
  // « Verfügbarkeit angefragt », partie par `notificationsRepository.sende`
  // après le oui de l'Einsatzleitung (`lib/assistent/geste.js`).
  assistent_anfrage_gesendet: "Assistent: Verfügbarkeit angefragt", assistent_auftrag_zurueckgenommen: "Assistent: Auftrag zurückgenommen",   // S2-HANDELN (23.12)
  aufgabe_organisation_zurueckgezogen: "Organisation der Aufgabe zurückgezogen",
  aufgabe_pruefung_aufgehoben: "Prüfung der Aufgabe aufgehoben", aufgabe_zurueckgestellt: "Aufgabe zurückgestellt (Rückgängig)", ziel_zurueckgestellt: "Ziel zurückgestellt (Rückgängig)", bericht_zurueckgestellt: "Bericht zurückgestellt (Rückgängig)", entscheidung_zurueckgestellt: "Entscheidung zurückgestellt (Rückgängig)",   // JUMEAU-2 24.12 : koordination/rueckweg1224.js
  bestaetigung_zurueckgestellt: "Bestätigung der Woche zurückgestellt (Rückgängig)", whatsapp_rueckmeldung_zurueckgestellt: "Rückmeldung gilt wieder (Rückgängig)", planungs_fall_wieder_offen: "Planungsfall wieder offen", fall_antwort_wiederhergestellt: "Antwort im Steuerfall gilt wieder", nachtrag_zurueckgestellt: "Nachtrag einen Schritt zurück (Rückgängig)", plan_konflikt_wieder_offen: "Gleichzeitige Planänderung wieder offen",
  backup_wiederherstellung_rueckgaengig: "Wiederherstellung rückgängig gemacht",
  // 16.09.2026 — le catalogue des fonctions se règle dans les Stammdaten ;
  // une fonction qui entre ou sort du catalogue est un acte d'exploitation.
  // 16.09.2026 — UN IMPORT REECRIVAIT LES SALAIRES SANS LAISSER UNE LIGNE.
  // Mesure sur la PRODUCTION : l'import Excel du 16.09 a 20:26 UTC a reecrit
  // vingt et une clefs, dont `app:stammdaten` et `state:lohnsaetze` — les
  // baremes — et le journal d'activite n'en portait AUCUNE trace (54 entrees,
  // la plus recente du 14.09). Il n'existait par ailleurs aucune photo
  // anterieure de ces baremes ni dans le magasin ni dans le stockage : la
  // question « ont-ils change ? » etait sans reponse possible.
  // L'import trace desormais son passage comme tout autre acte. Il ne dit
  // aucun montant : le fichier, le nombre de semaines, le total apres coup.
  excel_importiert: "Excel importiert",
  funktion_angelegt: "Funktion angelegt",
  funktion_entfernt: "Funktion entfernt",
  doppelfunktion_angelegt: "Doppelfunktion angelegt",
  doppelfunktion_entfernt: "Doppelfunktion entfernt",
  // 29.09.2026 · UPDATE 1 (Wortlaut 219) — LE CATALOGUE DES COMBINAISONS.
  // Une combinaison (« 302 SAS/BE ») n'est pas une fonction : elle NOMME une
  // paire, elle ne paie rien. Ses trois actes ont donc leurs propres codes —
  // les confondre avec `funktion_angelegt` aurait fait croire au relecteur du
  // Verlauf qu'un code de paie venait de naître. Le REFUS a son code à lui
  // parce qu'un refus exige son motif (09.08.2026) : sans ligne, la collision
  // de code ne laisserait aucune trace de ce qui a été tenté.
  kombination_angelegt: "Kombination angelegt",
  kombination_entfernt: "Kombination entfernt",
  kombination_kollision_verweigert: "Kombination wegen Code-Kollision abgelehnt",
  notification_status_korrigiert: "Status der Benachrichtigung korrigiert",
  vorschuss_abzug_storniert: "Vorschuss-Abzug storniert",
  // 04.09.2026 (13 h), session — quatre codes de la ronde ABC sans libelle (superviseur) : la paie d un homme
  // et les refus de cascade ne sortent pas en snake_case brut au Verlauf.
  lohn_freigegeben: "Lohn freigegeben", lohn_freigabe_nicht_angenommen: "Lohn-Freigabe vom Server nicht angenommen", lohn_freigabe_angenommen: "Lohn-Freigabe jetzt beim Server",
  lohn_freigabe_zurueckgenommen: "Lohn-Freigabe zurückgenommen", lohn_auszahlung_bestaetigt: "Lohn als bezahlt bestätigt", lohn_auszahlung_zurueck: "Bestätigung « Lohn bezahlt » zurückgenommen",
  baustelle_loeschen_verweigert: "Löschen der Baustelle verweigert",
  verwaiste_baustellen_bereinigen_verweigert: "Bereinigung verwaister Baustellen verweigert", kaskade_foto_unlesbar: "Sicherung vor der Kaskade nicht lesbar",   // F8 (14.11.2026, TRAIN-42 Z.44) · AUS planung:kaskade_foto_h3 — emetteur pose dans le MEME lot : src/lib/kaskadeFotoH3.js#fotoMitNotiz, appele par baustelleCascade.js:3077. REMPLACER JAMAIS INSERER
  // 05.09.2026 · S07 — le Stundenzettel remis a enfin sa ligne (lohn/repository.js#nachweisErzeugt).
  nachweis_erzeugt: "Stundenzettel erzeugt", nachweis_entfernt: "Qualifikationsnachweis gelöscht",   // P3 P33 (wagon e ④, 12.11.2026 ; source 84d6e82f12) : la suppression d'un Nachweis (ZertPflege, App.jsx) laisse sa trace stammdaten
  // 04.09 (14 h 40) : les Berichte s archivent et se restaurent (Teamleiter / GF / Admin).
  bericht_archiviert: "Bericht archiviert",
  bericht_wiederhergestellt: "Bericht wiederhergestellt",
  // 05.09 (09 h 05), ordre de Proprietaire : la BOITE des Berichte recus se classe
  // (neu -> gelesen -> in Bearbeitung -> erledigt), et sa piece jointe se
  // retire sans etre detruite. Sans ces deux codes, le journal aurait affiche
  // l identifiant brut a la place d une phrase (n°336).
  bericht_status: "Bericht-Status geändert",
  bericht_anlage_archiviert: "Bericht-Anhang archiviert",
  // 29.09.2026 · MISSION D3 (update 6) : le lecteur unique du Bericht. La
  // marque de lecture a sa propre porte — elle nomme les LECTEURS, pas les
  // ouvertures — et la piece qui arrive APRES le depot entre datee et signee.
  // Deux codes neufs, deux libelles, cinq langues (K-1676).
  bericht_gelesen_markiert: "Bericht als gelesen markiert",
  bericht_anlage_nachgereicht: "Bericht-Anhang nachgereicht",
  antrag_gestellt: "Antrag gestellt",
  antrag_telefonisch: "Antrag telefonisch aufgenommen", antrag_aus_durchfuehrung: "Krankmeldung aus der Durchführung (zu klären)",
  artikel_angelegt: "Artikel angelegt",
  // PLANSPIEL 1222 (plan1222/hand) : ce que la personne fait depuis la ville, et ce qu'elle reprend
  uebernahme_begonnen: "Entscheidung übernommen", uebernahme_fertig: "Übernahme abgeschlossen", planspiel_geste: "Im Digitalen Zwilling ausgeführt", planspiel_geste_zurueck: "Im Digitalen Zwilling zurückgenommen", szenario_uebernommen: "Szenario aus dem Digitalen Zwilling übernommen", szenario_zurueckgenommen: "Szenario aus dem Digitalen Zwilling zurückgenommen",
  artikel_geaendert: "Artikel geändert",
  artikel_geloescht: "Artikel gelöscht", artikel_wiederhergestellt: "Artikel wiederhergestellt", artikel_qr_neu: "QR-Code des Artikels geändert",   // r363.6 (K1-BAU-3636-A) : émis par materialRepository (« QR-Code selbst ändern » / neu ziehen), Material-QR je Artikel
  au_nachgereicht: "Krankmeldung nachgereicht",
  aufgabe_abgelehnt: "Aufgabe abgelehnt (Dispo-Nachricht ohne Recht)",
  aufgabe_angelegt: "Aufgabe angelegt",
  // 29.09.2026 — MISSION D2 (F6), concept update 8. Trois verbes neufs, et
  // chacun dit ce que « Status der Aufgabe geändert » taisait : POURQUOI une
  // tâche s'arrête, QUAND on a relancé son porteur, et quand une relance
  // devenue fausse a été retirée (avec son motif).
  aufgabe_blockiert: "Aufgabe blockiert — mit Grund",
  aufgabe_erinnert: "An fällige Aufgabe erinnert",
  aufgabe_erinnerung_zurueckgenommen: "Erinnerung zur Aufgabe zurückgenommen",
  aufgabe_geaendert: "Aufgabe geändert",
  aufgabe_geloescht: "Aufgabe gelöscht",
  aufgabe_nachricht_gesendet: "Nachricht zur Aufgabe gesendet",
  aufgabe_organisation_akzeptiert: "Organisation der Aufgabe angenommen",
  aufgabe_organisation_vorgeschlagen: "Organisation der Aufgabe vorgeschlagen",
  aufgabe_status_geaendert: "Status der Aufgabe geändert",
  aufrechnung_freigeschaltet: "Aufrechnung freigeschaltet",
  aus_schicht_entfernt: "Aus der Schicht entfernt",
  ausgabe_fehlgeschlagen: "Ausgabe fehlgeschlagen",
  // 11.09.2026 — les deux écritures les plus fréquentes du Material, muettes
  // au journal universel jusqu'ici : elles n'existaient que dans l'`audit`
  // interne du module (material/repository.js#bewegungBuchen,
  // #rueckgabeEinreichen).
  ausgabe_gebucht: "Material ausgegeben",
  rueckgabe_gebucht: "Material zurückgenommen",
  rueckgabe_eingereicht: "Rückgabe eingereicht",
  ausgabe_storniert: "Ausgabe storniert",
  // 29.09.2026 · F4 — LES SEPT GESTES D'UN DOCUMENT QUI SORT DE LA MAISON.
  // `lib/dokument/ablage.js` : F4 exige que « export et envoi soient
  // auditables ». Sept codes, sept libellés, et leurs cinq traductions dans
  // `i18n.auto.js` — sans quoi l'écran Verlauf retomberait sur le repli brut
  // (K-1676). Le mot « Ausgangsdokument » les distingue des `dokument_*`
  // voisins, qui nomment les pièces ENTRANTES du dossier d'un salarié.
  ausgangsdokument_erzeugt: "Ausgangsdokument erzeugt",
  ausgangsdokument_version: "Neue Version des Ausgangsdokuments",
  // 31.10.2026 · FEHLER 72 — DOK-SCHLANK (`lib/dokument/ablage.js#vorgaengerAuslagern`) :
  // la version précédente, dépassée par la neuve et sans signature ni sortie,
  // part aux archives. Le balayage voyait le code, la table non (k1676 ②).
  ausgangsdokument_version_archiviert: "Vorversion des Ausgangsdokuments archiviert",
  // r3638 · 01.11.2026 : la porte de l'archive a JETÉ (droit, réseau) — dit au Verlauf au lieu d'être avalé.
  ausgangsdokument_version_archiv_fehler: "Vorversion nicht archiviert (Fehler der Archiv-Tür)",
  ausgangsdokument_exportiert: "Ausgangsdokument als PDF ausgegeben",
  ausgangsdokument_gesendet: "Ausgangsdokument versendet",
  ausgangsdokument_rueckgabe: "Unterschriebene Rückgabe hinterlegt",
  // 30.09.2026 · Wortlaut 260 — une zone signée dans l'app, par sa personne.
  ausgangsdokument_unterschrieben: "Ausgangsdokument in der App unterschrieben", ausgangsdokument_unterschrift_nicht_uebernommen: "Unterschrift vom Server nicht übernommen",
  // 30.09.2026 · Wortlaut 263 — LE LN DIGITAL : la correction à la main du
  // Leistungsnachweis-Manager (②) et le retour du LN signé chez lui (⑥).
  ausgangsdokument_korrigiert: "Leistungsnachweis von Hand korrigiert",
  ausgangsdokument_zurueck_an_manager: "Unterschriebener Leistungsnachweis an den Leistungsnachweis-Manager zurückgemeldet",
  // 30.09.2026 · Wortlaut 266 — LE LEISTUNGSNACHWEIS-POSTFACH : la Zuordnung
  // commune aux deux Postfächer, le Papier-LN, la libération du manager, son
  // acceptation et la correction qu'il demande. Cinq codes de plus, chacun
  // avec ses cinq traductions dans `i18n.auto.js` (K-1676).
  ausgangsdokument_zugeordnet: "Leistungsnachweis zugeordnet",
  ausgangsdokument_papier_erfasst: "Papier-Leistungsnachweis erfasst",
  ausgangsdokument_freigegeben: "Leistungsnachweis zur Unterschrift freigegeben",
  ausgangsdokument_angenommen: "Leistungsnachweis angenommen", ln_nummer_nachgezogen: "LN-Nummer nachgezogen",   // M3 AUDIT C1 (08.12)
  ausgangsdokument_korrektur_angefordert: "Korrektur am Leistungsnachweis angefordert", ln_korrektur_grundliste_geaendert: "Korrektur-Gründe als Auswahlliste umgestellt",
  ausgangsdokument_abgelehnt: "Ausgangsdokument abgelehnt",
  // 01.10.2026 · concept LN digital, palier 2 « Tenir le dossier de confiance ».
  // TROIS CODES DE PLUS, et chacun est un FAIT que personne ne doit pouvoir
  // reconstituer par déduction : le RETRAIT de la libération (§3.3 : « une
  // modification ultérieure du brouillon retire cette libération »), l'ouverture
  // constatée dans l'app et le téléchargement effectué (§3.4 : les quatre
  // événements de circulation sont séparés, et aucun ne se déduit d'un autre).
  //
  // TROIS, ET PAS CINQ : la libération et la correction demandée ont DÉJÀ leur
  // code, posé par le Wortlaut 266 juste au-dessus. Les réécrire aurait donné
  // deux codes au même acte, et l'écran du Verlauf aurait montré deux lignes
  // différentes pour un seul geste. L'envoi et le partage gardent de même leur
  // `…_gesendet`, qui porte son `weg` dans ses détails.
  ausgangsdokument_freigabe_zurueck: "Freigabe zur Unterschrift zurückgenommen",
  // W2 · 26.10.2026 — la quittance d'une Pflichtangabe par le LN-Manager
  // (lib/dokument/quittung.js), motif obligatoire, et sa reprise.
  ln_pflicht_quittiert: "Pflichtangabe des Leistungsnachweises als erledigt quittiert",
  ln_pflicht_quittung_zurueck: "Quittung einer Pflichtangabe zurückgenommen",
  ausgangsdokument_geoeffnet: "Ausgangsdokument in der App geöffnet",
  ausgangsdokument_heruntergeladen: "Ausgangsdokument als PDF heruntergeladen",
  // 01.10.2026 · L6, concept LN digital §8 — LE TERRAIN SANS RÉSEAU
  // (lib/dokument/unterwegs-sync.js). Trois faits : un geste pris hors ligne
  // dont le document a changé passe en réexamen (rien n'est appliqué), un
  // humain l'écarte avec un motif, ou le fait revenir du panier.
  ln_unterwegs_geste_reexamen: "Ohne Netz erfasster Vorgang zur erneuten Prüfung gestellt",
  ln_unterwegs_geste_verworfen: "Ohne Netz erfasster Vorgang verworfen",
  ln_unterwegs_geste_wiederhergestellt: "Ohne Netz erfasster Vorgang zurückgeholt",
  // 29.09 · F1 — la porte du registre des AKTE (projekte/repository.js, aktenRepository).
  akten_register_gesetzt: "AKTE-Register geschrieben",
  // 01.10.2026 · K1 — LES PORTES DU REGISTRE DES DOCUMENTS (clause 267,
  // datencenter/registerRepository.js). Le registre tient l'IDENTITÉ d'un
  // document et les Zeiger que les Abteilungen posent dessus ; ses six gestes
  // ont leur libellé et leurs cinq traductions, sans quoi l'écran Verlauf
  // retomberait sur le repli brut (K-1676). Le mot « Register » les distingue
  // des `dokument_*` (la couche d'affichage du centre) et des
  // `ausgangsdokument_*` (les pièces qui sortent de la maison).
  dokumentregister_angelegt: "Dokument ins Register aufgenommen",
  dokumentregister_ergaenzt: "Registereintrag des Dokuments ergänzt",
  dokumentregister_zeiger_gesetzt: "Zeiger auf das Dokument gesetzt",
  dokumentregister_zeiger_ergaenzt: "Zeiger auf das Dokument ergänzt",
  dokumentregister_zeiger_bestaetigt: "Vorgeschlagener Zeiger bestätigt",
  dokumentregister_zeiger_geschlossen: "Zeiger auf das Dokument geschlossen",
  // Les deux PORTES DE RETOUR, posées avec celles de l'aller (règle de la
  // maison : vérifier la porte de retour avant de poser).
  dokumentregister_zeiger_wieder_geoeffnet: "Zurückgenommener Zeiger wieder geöffnet",
  dokumentregister_zurueckgenommen: "Registereintrag des Dokuments zurückgenommen",
  // Le SEMIS laisse UNE ligne par passage, avec son compte : une ligne par
  // pièce rendrait le journal illisible, et une écriture muette est interdite
  // (règle n°158).
  dokumentregister_saat: "Dokumentregister-Saat gelaufen",
  // 01.10.2026 · K2 : L'HISTOIRE DU CATALOGUE DES EXIGENCES
  // (datencenter/katalogRepository.js). Un CONSTAT : une version du catalogue
  // a été vue avant une décision. Une ligne par version neuve, jamais par
  // lecture.
  dokumentkatalog_beobachtet: "Neue Fassung des Anforderungskatalogs festgehalten",
  // K3 : les propositions de rattachement, une ligne par passage avec son
  // compte (même règle que le semis).
  dokumentregister_vorschlaege: "Zuordnungsvorschläge erzeugt",
  datencenter_zurueckgestellt: "Auffälligkeit zurückgestellt (für alle Geräte)",
  datencenter_zurueckgeholt: "Zurückgestellte Auffälligkeit zurückgeholt",
  ausgangsdokument_zustand: "Zustand des Ausgangsdokuments geändert",
  // 01.10.2026 · décision 21-57 n°26 : l archivage a SON code, et pas celui du
  // changement d état. Un lecteur qui cherche pourquoi une feuille a quitté la
  // liste courante doit la trouver sous son nom, pas sous un libellé générique.
  ausgangsdokument_archiviert: "Leistungsnachweis archiviert",
  ausgestiegen: "Aus der Fahrgemeinschaft ausgestiegen",
  azk_korrektur: "Arbeitszeitkonto korrigiert",
  // 22.10.2026, ordre de Proprietaire (23 h) : la LIGNE de correction manuelle du
  // Lohnmanager a ses deux codes — poser et reprendre se lisent sous leur nom.
  azk_korrektur_gesetzt: "AZK-Korrektur gebucht",
  azk_korrektur_zurueckgenommen: "AZK-Korrektur zurückgenommen",
  // 30.10.2026 · K1-AZK : les réglages de l'AZK (« gültig ab », append-only — lohn/azkEinstellungen.js).
  azk_einstellung_gesetzt: "AZK-Einstellung gespeichert", lohn_einstellung_gesetzt: "Lohn-Einstellung gespeichert",   // 14.11.2026 · k1676 ② — l'émetteur lohn/einstellungen/repository.js:55 est au 42 sans libellé. Wortlaut REPRIS d'une source existante, rien d'inventé : le frère de la même famille « gültig ab » append-only est juste à gauche, et l'écran dit « Lohn-Einstellungen » (LohnEinstellungen.jsx:87) et « Gespeichert » (l.79). REMPLACER JAMAIS INSERER (l.1368)
  azk_einstellung_zurueckgenommen: "AZK-Einstellung zurückgenommen",
  backup_wiederhergestellt: "Sicherung wiederhergestellt",
  backup_wiederherstellung_abgebrochen: "Wiederherstellung abgebrochen",
  // 25.09.2026 — LE FILET QUI N A PAS PU ETRE POSE. Une restauration ecrit
  // d abord une photo de la maison telle qu elle est, pour que le geste
  // s annule ; quand cette ecriture tombe, la restauration aboutit SANS
  // chemin de retour. Cela ne se voyait par AUCUN symptome — le bouton
  // manquant etant justement ce qui manque. La ligne le dit ; le motif exact
  // voyage dans `grund`.
  backup_rueckweg_verloren: "Rückweg zur Wiederherstellung verloren",
  // 05.09.2026, S93 — le refus d'un fichier présenté à la porte d'entrée
  // (mauvais monde, mauvaise version, photo vide, JSON illisible). Le motif
  // exact voyage dans `grund` : la ligne dit QUOI, la colonne 💬 dit POURQUOI.
  backup_wiederherstellung_abgelehnt: "Wiederherstellung abgelehnt",
  barem_gewechselt: "Barem gewechselt",
  // 05.09.2026 (nuit), S18 KONF2 — LES TROIS ACTES DU NOM. Supprimer une
  // Baustelle avait sa ligne depuis toujours ; LA NOMMER n'en avait aucune, et
  // LA RENOMMER n'en avait une que si son adresse déménageait avec. Le nom du
  // chantier est la clé sous laquelle le carnet d'adresses, la Bestätigung,
  // l'Unterkunft et la paie retrouvent tout le reste : n158 « kein Akt ohne
  // Spur » s'arrêtait à cette porte. Émis par `verlauf/baustellenName.js`.
  baustelle_benannt: "Baustelle benannt",
  baustelle_geloescht: "Baustelle gelöscht",
  baustelle_name_entfernt: "Baustellen-Name entfernt",
  baustelle_teilweise_geloescht: "Baustelle teilweise gelöscht", // 03.09 (19 h), K-1691 : cascade partielle nommee
  baustelle_umbenannt: "Baustelle umbenannt",
  // 31.10.2026 · FEHLER 72 — Meldung 11, la porte de retour du Ausgabe-QR
  // (`material/baustellenQr.js#baustellenQrEntziehen`) : le jeton de la
  // Baustelle est retiré, il ne vaut plus. Libellé pris au toast de l'écran
  // (« Ausgabe-QR-Code gesperrt — er gilt nicht mehr »).
  baustellen_qr_entzogen: "Ausgabe-QR-Code der Baustelle gesperrt",
  // 05.09.2026, S33 bord (2) : une cascade interrompue par une coupure est
  // reprise au demarrage suivant — la reprise est un acte, elle a son nom.
  kaskade_wiederaufgenommen: "Kaskade wieder aufgenommen", kaskade_geklaert: "Unterbrochenes Löschen geklärt",
  // 06.11.2026 · hotfix des cascades (baustelleCascade.js, kaskadeVerweigern) : la reprise
  // d'une cascade refusée (droit, ou cascade ouverte qui ne repart jamais seule) est un acte.
  kaskade_wiederaufnahme_verweigert: "Wiederaufnahme der Kaskade verweigert",
  datei_status_entfernt: "Dateistatus entfernt", // 03.09 (19 h), K-1727 : cascade du statut de suivi
  baustellen_adresse_verschoben: "Baustellen-Adresse verschoben",
  baustellen_adresse_kopiert: "Baustellen-Adresse übernommen", // 30.10.2026 W1-h 06-H1 : l ancien nom vit encore ailleurs, l adresse est copiée
  baustellen_adresse_geaendert: "Baustellen-Adresse geändert", // 25.12.2026 JUMEAU-3 : eingetragen aus dem Digitalen Zwilling (loesen/u-stamm-tueren.js)
  beleg_ergaenzt: "Beleg ergänzt",
  belegt: "Belegt",
  belegung_geaendert: "Belegung geändert",
  belegverlust: "Beleg verloren gemeldet",
  belegverlust_gemeldet: "Belegverlust vom Mitarbeiter gemeldet", // 13.11.2026 · T04, maNachtraeglich.belegVerlustMelden
  // 30.09.2026 · §E1 (update 9 du concept, Wortlaut 219) — LES SIX CODES DU
  // BEFUND de l'écran Wirtschaft. Un Befund nomme une cause et porte une
  // tâche : les six gestes qui le font vivre doivent se lire dans les cinq
  // langues, comme tout ce que le journal montre (K-1676 ①).
  befund_abgeschlossen: "Befund abgeschlossen",
  befund_angelegt: "Befund angelegt",
  befund_aufgabe_getrennt: "Aufgabe vom Befund getrennt",
  befund_aufgabe_verknuepft: "Aufgabe mit Befund verknüpft",
  befund_wiedereroeffnet: "Befund wieder eröffnet",
  befund_zurueckgenommen: "Befund zurückgenommen",
  bericht_erstellt: "Bericht erstellt",
  bericht_geaendert: "Bericht geändert",
  bericht_geloescht: "Bericht gelöscht",
  bestaetigt: "Bestätigt",
  bestaetigung_erinnert: "An die Bestätigung erinnert",
  bestaetigung_erinnert_zurueck: "Erinnerung an die Bestätigung zurückgezogen",
  bestaetigung_zurueckgenommen: "Bestätigung zurückgenommen",
  bestaetigungen_verschoben: "Bestätigungen verschoben", bestaetigungen_umbenannt: "Bestätigungen auf den neuen Namen umgehängt", zeitbefunde_umbenannt: "Zeitbefunde auf den neuen Namen umgehängt", lohn_sonderfaelle_umbenannt: "Lohn-Sonderfälle auf den neuen Namen umgehängt", lohn_freigaben_umbenannt: "Lohnfreigaben auf den neuen Namen umgehängt", // 03.09 (R08, Kasten dupliziert) ; bestaetigungen_umbenannt : 27.10.2026 (Smoke R3, Umbenennung in den Stammdaten) ; R3.3 (27.10.2026) : zeitbefunde/lohn_sonderfaelle/lohn_freigaben (client et mitarbeiter_umbenennen)
  bewegung_geloescht: "Bewegung gelöscht",
  bewertung_hinzugefuegt: "Bewertung hinzugefügt",
  bewertung_zurueckgenommen: "Bewertung zurückgenommen",
  bewertungsregeln_geaendert: "Bewertungsregeln geändert",
  bewertungsregeln_zurueckgesetzt: "Bewertungsregeln zurückgesetzt",
  // 05.09.2026 — décision n°20 de Proprietaire (« Ponctualité : proposition puis
  // décision humaine »). `notation/repository.js` écrit sous ces deux codes ;
  // la vague coupée avait posé les écritures et pas leurs libellés — le
  // journal rendait le jeton brut, hors tt(), pour les six langues.
  notenvorschlag_entschieden: "Notenpunkt entschieden",
  notenvorschlag_erstellt: "Notenpunkt vorgeschlagen",
  buero_erfasst: "Bürostunden erfasst",
  buero_geloescht: "Bürostunden gelöscht",
  buero_geprueft: "Bürostunden geprüft",
  buero_kondition: "Bürokondition geändert",
  buero_kondition_entfernt: "Bürokondition entfernt",
  buero_monat_geoeffnet: "Büromonat geöffnet",
  buero_monat_geprueft: "Büromonat geprüft",
  buero_monat_geschlossen: "Büromonat geschlossen",
  checkin_gebucht: "Check-in gebucht",
  psa_bestaetigt: "Schutzausrüstung vollständig bestätigt", psa_bestaetigung_zurueckgenommen: "Bestätigung der Schutzausrüstung zurückgenommen",   // JUMEAU-1 (25.12) : écrits par le serveur, 20261224022800
  // 22.10.2026 · A14 — le code que `aktenRepository.punktGeprueft` emet. Sans
  // libelle il retombait sur le repli brut (« checkliste punkt geprueft »),
  // donc hors de tt() : l'ecran qui prouve QUI a vise QUOI aurait dit le quoi
  // en allemand bricole, et c'est le defaut K-1676 lui-meme.
  //
  // 23.10.2026 — LIBELLE CORRIGE SUR UNE MESURE D'O1 (70a5825ee). J'avais
  // ecrit « Checkliste: Punkt abgezeichnet ». Or la porte n'emet qu'UN code
  // pour les deux sens : le sens vit dans `details.geprueft`, pas dans le
  // code. Le libelle MENTAIT donc sur un decochage — le Verlauf aurait dit
  // « abgezeichnet » la ou quelqu'un venait de REPRENDRE son visa, et c'est
  // exactement le contraire du fait. Il est maintenant vrai dans les deux
  // sens. Aucun second code n'a ete cree : un code par sens changerait ce que
  // la porte ecrit, et cela ne se fait pas en silence.
  checkliste_punkt_geprueft: "Checkliste: Abzeichnung geändert",
  datei_geloescht: "Datei gelöscht",
  demo_global_an: "Demo-Modus eingeschaltet",
  demo_global_aus: "Demo-Modus ausgeschaltet",
  distanz_gesetzt: "Entfernung gesetzt",
  distanzen_entfernt: "Entfernungen entfernt",
  distanzen_gesetzt: "Entfernungen gesetzt",
  distanzen_veraltet: "Entfernungen veraltet",
  dispo_aufgabe_erledigt: "Dispo-Aufgabe erledigt",
  dispo_empfehlung_als_aufgabe: "Dispo-Empfehlung als Aufgabe übernommen",
  dispo_erinnerung_abgesagt: "Dispo-Erinnerung abgesagt",
  dispo_frage_beantwortet: "Dispo-Frage beantwortet",
  dispo_nachricht_gesendet: "Dispo-Nachricht gesendet",
  dispo_nachricht_zurueckgenommen: "Dispo-Nachricht zurückgenommen",
  dispo_nachrichten_uebernommen: "Dispo-Nachrichten abgeglichen",
  dispo_reaktion: "Dispo-Reaktion",
  dokument_archiviert: "Dokument archiviert",
  // 05.09.2026, K-1676 ② (le libelle vit sur sa propre ligne : le balayage de
  // i18n.logik lit `^  code: "…",$` et ne verrait pas un commentaire de fin).
  dokument_endgueltig_geloescht: "Dokument endgültig gelöscht",
  dokument_erfasst: "Dokument erfasst",
  dokument_geaendert: "Dokument geändert",
  dokument_geloescht: "Dokument gelöscht",
  dokumenttyp_angelegt: "Dokumentart angelegt",
  dokumenttyp_geaendert: "Dokumentart geändert",
  dokumenttyp_geloescht: "Dokumentart gelöscht",
  dokumenttyp_endgueltig_geloescht: "Dokumentart endgültig gelöscht",
  // 11.09.2026 · ORDRE DE PROPRIETAIRE — la documentation d'une Abteilung. Trois
  // actes, trois noms : on la PRODUIT, on l'ENVOIE (à la Geschäftsführung, au
  // Teamleiter ou à l'Administrator — la pièce voyage avec la cloche), et on
  // EMPORTE un Postfach entier. Sans libellé, le journal rendrait le jeton
  // brut hors tt(), pour les six langues (le défaut K-1676 lui-même).
  dokumentation_erstellt: "Dokumentation erstellt",
  dokumentation_gesendet: "Dokumentation gesendet",
  // 12.09.2026 — le livre de bord : les seuils réglés (décision ⑥) et l'archive « mit Belegen » (décision ⑭).
  dokumentation_regeln_geaendert: "Schwellen der Dokumentation geändert",
  // 30.09.2026 · Wortlaut 270 ④ — la QM-Freigabe d'un modèle, et son retrait
  // motivé (modules/projekte/qmFreigabe.js).
  qm_freigabe_erteilt: "QM-Freigabe einer Vorlage erteilt",
  qm_freigabe_zurueckgezogen: "QM-Freigabe einer Vorlage zurückgezogen", qm_nachgefasst: "QM hat nachgefasst", // SIM5 O6 : mon code (audit/nachfassenRepository.js:117) manquait a la table (k1676 ②). J y avais aussi mis aus_schicht_behalten, que la clause nomme avec le mien — le train 3 le porte maintenant en l.1294, mieux dit que moi (« Beim Austritt in der Schicht behalten ») : je RETIRE le mien plutot que de laisser deux autorites pour un mot.
  // 08.10.2026 · clause 396 — L'AUDIT-MAPPE (data/repositories/auditMappe.js) :
  // ouvrir, tirer le périmètre, constater à la main, saisir la Gleissicherung.
  auditmappe_angelegt: "Audit-Mappe angelegt", auditmappe_rahmen: "Rahmen der Audit-Mappe festgelegt", auditmappe_paket: "Nachweis-Paket der Audit-Mappe fertig",   // P82 (M2, 11.11.2026 · source 57be28b84c) : le CADRE de la Mappe — le type d'audit (AUDIT_ARTEN) et les exigences visées (codes de la matrice DB) — posé au premier pas du parcours guidé ou corrigé plus tard ; émetteur data/repositories/auditMappe.js:463 (`rahmenSetzen`), parcours sous interrupteur AUS
  auditmappe_umfang: "Umfang der Audit-Mappe festgelegt",
  auditmappe_befund: "Kettenglied der Audit-Mappe festgehalten",
  auditmappe_gleis: "Gleissicherung der Audit-Mappe erfasst",
  auditmappe_zurueckgezogen: "Audit-Mappe zurückgezogen",
  auditmappe_wiederhergestellt: "Audit-Mappe wiederhergestellt",
  // 08.10.2026 — deux codes émis par la tête fusionnée sans libellé (banc
  // K-1676 ②) : l'effacement d'une ligne de personne au Wochenplan
  // (App.jsx) et la règle de seuil du Kraftstoff (clauses 416 et 419).
  personenzeile_geloescht: "Personenzeile gelöscht",
  zeile_verschoben: "Zeile im Wochenplan verschoben", // 08.10 (Wortlaut 455, lot E)
  verbrauch_schwelle_gespeichert: "Verbrauchsschwelle gespeichert",
  // 24.10.2026 · le lot Weg-Toleranz (ordre de Proprietaire : « quand on calcule le
  // Verbrauch par rapport au kilometre et au prix de l essence, on peut par
  // exemple ajouter 5% sur le trajet ») emet ce code depuis
  // kraftstoff/repository.js:1157. Le nom suit son voisin ci-dessus :
  // le nom compose du reglage, puis le participe.
  weg_toleranz_gespeichert: "Weg-Toleranz gespeichert",
  // 01.10.2026 · S5 — LE REGISTRE DES NICHTKONFORMITÄTEN (concept DB R13,
  // lib/audit/nichtkonformitaeten.js). Les neuf gestes des six étapes ; une
  // correction déclarée et une efficacité vérifiée ont chacune leur code,
  // parce qu'elles ne disent pas la même chose.
  nichtkonformitaet_erfasst: "Nichtkonformität erfasst",
  nichtkonformitaet_bewertet: "Nichtkonformität bewertet",
  nichtkonformitaet_sofortmassnahme: "Sofortmaßnahme festgehalten",
  nichtkonformitaet_ursache: "Ursachenanalyse festgehalten",
  nichtkonformitaet_massnahme: "Maßnahme zur Nichtkonformität erfasst",
  nichtkonformitaet_massnahme_zurueckgezogen: "Maßnahme zurückgezogen",
  // 27.10.2026 R3.3 : zweite gleiche MA-Meldung ergaenzt den offenen Fall (Inhaber-Entscheid).
  nichtkonformitaet_ergaenzt: "Nichtkonformität ergänzt",
  nichtkonformitaet_korrektur_gemeldet: "Korrektur gemeldet",
  nichtkonformitaet_massnahme_frist: "Frist der Maßnahme geändert",
  nichtkonformitaet_massnahme_ergebnis: "Ergebnis der Maßnahme eingetragen",
  nichtkonformitaet_wirksam: "Wirksamkeit geprüft und bestätigt",
  nichtkonformitaet_nicht_wirksam: "Wirksamkeit geprüft: nicht wirksam",
  nichtkonformitaet_geschlossen: "Nichtkonformität geschlossen",
  // 07.10.2026 — l'explication du Mitarbeiter lors d'une analyse qualité.
  nichtkonformitaet_erklaerung_angefordert: "Erklärung angefordert",
  nichtkonformitaet_erklaerung_abgegeben: "Erklärung abgegeben",
  nichtkonformitaet_erklaerung_zurueckgezogen: "Erklärungsfrage zurückgezogen",
  nichtkonformitaet_wiedereroeffnet: "Nichtkonformität wieder geöffnet",
  // 01.10.2026 · les deux gestes du Leistungsnachweis-Postfach (Wortlaut 266) :
  // la semaine se clôt DOCUMENTAIREMENT (les pièces sont rangées, ce n'est pas
  // une clôture comptable) et elle se rouvre. Les deux étaient émis par la porte
  // du Postfach sans libellé, donc rendus au Verlauf par le repli brut, hors
  // traduction — le défaut K-1676 lui-même.
  ln_kw_dokumentarisch_geschlossen: "Kalenderwoche dokumentarisch geschlossen",
  ln_kw_wieder_geoeffnet: "Kalenderwoche wieder geöffnet",
  // 01.10.2026 · L3b — les cinq gestes du radar et de la file du Postfach
  // (concept §7 et §8), nés avec leur libellé (K-1676).
  ln_erwartung_bestaetigt: "Erwartung eines Leistungsnachweises bestätigt",
  ln_erwartung_zurueckgenommen: "Bestätigung einer Erwartung zurückgenommen",
  ln_ausnahme_gesetzt: "Ausnahme für eine Leistung genannt",
  ln_ausnahme_zurueckgenommen: "Ausnahme für eine Leistung zurückgenommen",
  ln_prioritaet_gesetzt: "Priorität einer Aufgabe geändert",
  dokumentation_mit_belegen: "Dokumentation mit Belegen heruntergeladen",
  dokumentation_archiviert: "Dokumentation archiviert",
  dokumentation_monat_archiviert: "Dokumentationen des Monats archiviert",
  postfach_heruntergeladen: "Postfach heruntergeladen",
  dokumenttyp_pflicht_geaendert: "Pflicht der Dokumentart geändert",
  // 10.09.2026 — fusion des doublons du catalogue (repository.dokumentTypenDublettenZusammenfuehren).
  dokumenttypen_dubletten_zusammengefuehrt: "Dokumentarten zusammengeführt (Dubletten)",
  // 11.09.2026 — DETTE TROUVÉE EN PASSANT, et payée ici. La migration du
  // catalogue (verwaltung/repository.js#standardTypenSicherstellen, l.1182)
  // émet ce code depuis le 10.09 et la table ne le nommait pas : le banc ②
  // de K-1676 rougissait, et l'écran Verlauf rendait le jeton brut
  // (« dokumenttypen pruefungsscheine je funktion ») hors tt(), dans les six
  // langues — sur l'acte qui décide quel Prüfungsschein est obligatoire pour
  // quelle fonction, donc qui peut être planifié.
  dokumenttypen_pruefungsscheine_je_funktion: "Prüfungsscheine je Funktion eingerichtet",
  // 11.09.2026 (17 h 50) — ORDRE DE PROPRIETAIRE : « fusionne SA / SA W également
  // ARB et ARB W dans les Prüfungsscheine ». Le semis v3 → v4 réunit deux
  // paires de types, déplace des pièces de dossier et range un type en
  // corbeille : trois gestes que la Verwaltung doit pouvoir relire et défaire.
  // Sans libellé, l'écran Verlauf rendrait le jeton brut hors tt(), dans les
  // six langues — le défaut K-1676 lui-même.
  dokumenttypen_pruefungsscheine_zusammengefuehrt: "Prüfungsscheine zusammengeführt",
  // 07.10.2026 — le nom des Prüfungsscheine suit le sigle renommé (BE → BAE).
  dokumenttypen_sigle_nachgezogen: "Prüfungsscheine an neue Funktionskürzel angepasst",
  // 23.10.2026 · T5 Scheibensteller — une fonction maison reçoit son
  // Prüfungsschein (standardTypenSicherstellen → hausScheineNachziehen).
  // Dette K-1676 trouvée au rejeu du train 5 : le code partait sans libellé.
  dokumenttypen_hausfunktion_angelegt: "Prüfungsschein für Hausfunktion angelegt",
  // 07.10.2026 · SMART v2 lot H (clause 384 réponse 9) — le Wörterbuch de la
  // maison : chaque geste de la porte laisse sa ligne (règle n°158).
  woerterbuch_vorgeschlagen: "Wort für das Wörterbuch vorgeschlagen",
  woerterbuch_angenommen: "Wort ins Wörterbuch aufgenommen",
  woerterbuch_abgelehnt: "Wortvorschlag abgelehnt",
  // 08.10.2026 · Wortlaut 455 lot C — la photo hebdomadaire de la file, que
  // la boucle fermée lit (« Was hat Josan verhindert ? »).
  bilanz_momentaufnahme_angelegt: "Momentaufnahme der Aufgabenliste angelegt",
  // 08.10.2026 · Wortlaut 454 — le système des dossiers : chaque geste du
  // magasin des dossiers laisse sa ligne (dossierRepository.js), et chaque
  // constat de la file aussi, au nom de Josan.
  dossier_angelegt: "Dossier angelegt",
  dossier_fakt_geaendert: "Dossier: der Fakt hat sich geändert",
  dossier_loesung_festgestellt: "Dossier: Lösung festgestellt",
  dossier_fakt_wieder_da: "Dossier: der Fakt steht wieder in der Liste",
  dossier_aufgeschoben: "Dossier aufgeschoben",
  dossier_aufschub_abgelaufen: "Dossier: Aufschub abgelaufen",
  dossier_entschieden: "Dossier entschieden",
  dossier_loesung_bestaetigt: "Dossier: Lösung bestätigt",
  dossier_wieder_geoeffnet: "Dossier wieder geöffnet",
  dossier_weitergegeben: "Dossier weitergegeben",
  dossier_kette_geoeffnet: "Dossier: Kette geöffnet",
  // S22 (05.09.2026) — changer les paliers change QUAND la maison est
  // prévenue d'une échéance : le geste a son nom, comme la bascule Pflicht.
  dokumenttyp_warnstufen_geaendert: "Warnstufen der Dokumentart geändert",
  durchfuehrung_durchgefuehrt: "Durchführung bestätigt",
  durchfuehrung_zurueckgenommen: "Durchführung zurückgenommen",
  durchfuehrung_offen: "Durchführung wieder offen",
  durchgefuehrt: "Durchgeführt",
  // 06.09.2026 — DECISION 38 de Proprietaire (S05) : « marquer un absent depuis le
  // telephone — trace oui (n°158), motif facultatif ». Le pointage du Sakra
  // (« Team melden ») ecrivait la presence sans une ligne de journal ; il en
  // laisse une, avec l acteur, l heure et le nom de l absent. Emis par
  // `durchfuehrung/repository.js#sakraMeldung`. Le libelle vit sur sa propre
  // ligne (balayage i18n.logik), et la famille dynamique `praesenz_` ne le
  // couvre pas : ce geste-la a son nom, pas un statut colle a un prefixe.
  praesenz_sakra_gemeldet: "Anwesenheit vom Sakra gemeldet",
  eigene_kosten_erfasst: "Eigene Kosten erfasst",
  eigene_kosten_geaendert: "Eigene Kosten geändert",
  eigene_kosten_geloescht: "Eigene Kosten gelöscht",
  einsatz_freigabe_angefordert: "Einsatzfreigabe angefordert",
  einsatz_freigabe_entfallen: "Einsatzfreigabe entfallen", // 03.09 (16 h)
  eingestiegen: "In die Fahrgemeinschaft eingestiegen",
  eintrag_richtiggestellt: "Eintrag richtiggestellt",
  empfang_bestaetigt: "Empfang bestätigt",
  // 29.09.2026 · D1 (F5) — LES TROIS GESTES DE LA FILE UNIQUE. Ils sont émis
  // par `koordination/components/Entscheidungsfeld.jsx` : prise en charge,
  // délégation à une Abteilung, fermeture par une décision nommée. Nommés ici
  // dès leur naissance, avec leurs cinq langues, plutôt qu'après coup — un
  // code sans libellé retombe sur le repli brut, hors de tt() (K-1676).
  // 01.10.2026 · S4 (Wortlaut 274, §9) — LE REPORT ET LE REFUS MOTIVÉ. Ni
  // l'un ni l'autre ne ferme le fait : les deux libellés le disent, pour que
  // personne ne lise « abgelehnt » comme une clôture au journal.
  entscheidung_vertagt: "Entscheidung vertagt — bleibt offen",
  entscheidung_abgelehnt: "Entscheidung mit Grund abgelehnt — Pflicht bleibt",
  entscheidung_aufschub_zurueckgenommen: "Vertagung oder Ablehnung zurückgenommen",
  entscheidung_delegiert: "Entscheidung delegiert",
  entscheidung_geschlossen: "Entscheidung mit Grund geschlossen",
  entscheidung_status: "Status der Entscheidung geändert",
  entscheidung_uebernommen: "Entscheidung übernommen",
  entscheidung_vorgeschlagen: "Entscheidung vorgeschlagen",
  // 29.09.2026 · D4 — LE CHEMIN DE RETOUR DU REGISTRE DES DÉCISIONS.
  // Ce que la porte `entscheidungSchliessen` pose, `entscheidungZuruecknehmen`
  // le reprend, avec son propre motif ; le code est nommé ici dès sa
  // naissance, avec ses cinq langues.
  entscheidung_wieder_geoeffnet: "Entscheidung wieder geöffnet",
  entscheidung_wirkung: "Wirkung der Entscheidung festgehalten",
  // 05.09.2026, K-1676 ②
  export_datev: "DATEV-Export erstellt",
  faeden_verschoben: "Gesprächsfäden verschoben",
  faelle_entfernt: "Fälle entfernt",
  fahrt_angelegt: "Fahrt angelegt",
  fahrt_geaendert: "Fahrt geändert",
  fahrt_geloescht: "Fahrt gelöscht",
  // 05.09.2026, K-1676 ②
  fahrer_zurueck: "Fahrer wieder eingetragen",
  fahrzeug_anfrage_erledigt: "Fahrzeuganfrage erledigt", fahrzeug_anfrage_wieder_offen: "Fahrzeuganfrage wieder offen",
  fahrzeug_anfrage_gestellt: "Fahrzeug angefragt",
  fahrzeug_angelegt: "Fahrzeug angelegt",
  fahrzeug_dokument_angelegt: "Fahrzeugdokument angelegt",
  fahrzeug_dokument_geloescht: "Fahrzeugdokument gelöscht", fahrzeug_dokument_wiederhergestellt: "Fahrzeugdokument wiederhergestellt", fahrzeug_wiederhergestellt: "Fahrzeug wiederhergestellt",
  fahrzeug_ereignis_angelegt: "Fahrzeugereignis angelegt",
  fahrzeug_ereignis_geaendert: "Fahrzeugereignis geändert",
  fahrzeug_ereignis_geloescht: "Fahrzeugereignis gelöscht",
  fahrzeug_geaendert: "Fahrzeug geändert",
  // 03.09.2026 — R22 (A10, la cascade du retrait). Ces deux codes naissent de
  // `mitarbeiterEntfernt` côté Fuhrpark (repository.js l.580-583) : ce sont les
  // deux lignes que le journal écrit quand un homme part et rend ses clés.
  // Sans libellé, l'écran du Verlauf les affichait en allemand brut aux cinq
  // autres langues (clef ouverte K-1676).
  fahrzeug_freigegeben: "Fahrzeug freigegeben",
  fahrzeug_zuordnungen_beendet: "Fahrzeugzuordnungen beendet",
  fahrzeug_geloescht: "Fahrzeug gelöscht",
  fahrzeug_uebernommen: "Fahrzeug übernommen",
  fahrzeug_zurueckgegeben: "Fahrzeug zurückgegeben", fahrzeug_zurueck: "Fahrzeug und Schlüssel sind zurück",
  fall_antwort_zurueckgenommen: "Fallantwort zurückgenommen",
  fall_beantwortet: "Fall beantwortet",
  "feiertag entfernt": "Feiertag entfernt",
  "feiertag hinzugefuegt": "Feiertag hinzugefügt",
  foto_aktualisiert: "Foto aktualisiert",
  foto_geloescht: "Foto gelöscht",
  foto_hinzugefuegt: "Foto hinzugefügt",
  // 05.09.2026, K-1676 ②
  foto_verschoben: "Foto verschoben",
  freigegeben: "Freigegeben",
  // 05.09.2026, K-1676 ②
  haus_doppelt_belegt: "Haus doppelt belegt",
  fuehrerschein_gesetzt: "Führerschein hinterlegt",
  funktionen_gesetzt: "Funktionen gesetzt",
  // 30.09.2026, W7 (Wortlaut 259) — LA CLASSIFICATION DE LA FICHE. Deux
  // actes distincts de `funktionen_gesetzt` : celui-là écrit la FICHE du
  // Mitarbeiter (`app:stammdaten`) et tire la Zuordnung derrière lui, avec
  // la preuve qui l'a motivé. Le retour porte son motif obligatoire.
  funktionen_bestaetigt: "Funktionen bestätigt",
  funktionen_zurueckgenommen: "Funktionen zurückgenommen",
  geaendert: "Geändert",
  geloescht: "Gelöscht",
  // 13.11.2026 · gf38 L5 — la GF change ses Leitlinien, Schwerpunkte ou Ampel-Schwellen (koordination/gfLeitlinien.js).
  gf_leitlinien_geaendert: "Unternehmensleitlinien geändert",
  // S04 (05.09.2026) — la SAISIE de l'Ist-Zeit par le salarié. Le cahier
  // attend DEUX lignes au Verlauf pour cette Schicht : la saisie (akteur
  // Marek) PUIS la décision (akteur Nadine, `kontrolle_bestaetigt`). La
  // seconde existait ; la première n'était émise nulle part.
  ist_gemeldet: "Ist-Zeit gemeldet",
  ist_korrektur_nach_abschluss: "Korrektur der Ist-Zeit nach Monatsabschluss angefragt",   // rot-h (10.12, k1676 ②) : ma/MaPlan.jsx (audit Lohn 1208 b5aedc6454) — la demande du salarié, Ist inchangée ; mots de l'écran (« Korrektur anfragen », « Ist-Zeit nach Monatsabschluss »)
  // S01 (05.09.2026) — la NAISSANCE d'un Kasten se lit comme sa duplication
  // et comme sa suppression. Sans ce libellé, le Verlauf rendrait la clef nue.
  kasten_angelegt: "Kasten angelegt",
  kasten_dupliziert: "Kasten dupliziert", kasten_neu_zugeordnet: "Kästen nach Duplikat neu zugeordnet",   // P3 P21 (FAUTE-A2-plan-14, AUS planung:duplikat_neu_zuordnen ; source m2/a2-plan-14-1113 @117606bb42)
  katalog_preis: "Katalogpreis geändert",
  // 01.10.2026 · S6 — LES TROIS GESTES DE L'ERFAHRUNGSGEDÄCHTNIS
  // (`lib/erfahrung/repository.js`). Une leçon ne se supprime pas : elle se
  // tient, se clôt avec son motif, se rouvre avec son motif. Trois faits,
  // trois codes, chacun avec ses cinq traductions (K-1676).
  lehre_festgehalten: "Lehre festgehalten",
  lehre_geschlossen: "Lehre geschlossen",
  lehre_wiedergeoeffnet: "Lehre wieder geöffnet", lehre_bestaetigt: "Lehre bestätigt: stimmt noch", lehre_bestaetigung_zurueck: "Bestätigung einer Lehre zurückgenommen",
  // 01.10.2026 · S3 — LES HUIT GESTES D'UNE HANDLUNGSKETTE (`lib/ketten/`).
  // Le OUI a sa propre ligne, séparée de l'exécution : c'est elle qu'on relit
  // six mois plus tard pour savoir qui a autorisé quoi, et la confondre avec
  // le résultat ferait croire que celui qui a exécuté est celui qui a décidé.
  kette_abgebrochen: "Handlungskette abgebrochen",
  kette_eroeffnet: "Handlungskette eröffnet",
  kette_kontext_geaendert: "Handlungskette: Ersatz geändert",
  kette_schritt_blockiert: "Ketten-Schritt blockiert",
  kette_schritt_erledigt: "Ketten-Schritt erledigt",
  kette_schritt_fehlgeschlagen: "Ketten-Schritt fehlgeschlagen",
  kette_schritt_freigegeben: "Ketten-Schritt freigegeben",
  kette_schritt_zurueckgezogen: "Ketten-Schritt zurückgezogen",
  kfz_kosten_erfasst: "Fahrzeugkosten erfasst",
  kfz_kosten_geaendert: "Fahrzeugkosten geändert",
  kfz_kosten_geloescht: "Fahrzeugkosten gelöscht", kfz_kosten_wiederhergestellt: "Fahrzeugkosten wiederhergestellt",
  klaerung_abgeschlossen: "Klärung abgeschlossen",
  klaerung_beantwortet: "Klärung beantwortet",
  klaerung_gefragt: "Klärung angefragt",
  kosten_erfasst: "Kosten erfasst",
  kosten_geaendert: "Kosten geändert",
  kosten_geloescht: "Kosten gelöscht",
  kosten_zuordnung: "Kosten zugeordnet",
  kostenmodell_gesetzt: "Kostenmodell gesetzt",
  kostenmodell_zurueckgesetzt: "Kostenmodell zurückgesetzt", datev_einstellungen_gesetzt: "DATEV-Einstellungen gesetzt",   // EXT-06b · X1
  legacy_migriert: "Altdaten übernommen",
  ln_abgelehnt: "Leistungsnachweis abgelehnt",
  ln_akzeptiert: "Leistungsnachweis akzeptiert",
  ln_anr_zugeordnet: "Leistungsnachweis der ANR zugeordnet",
  // 11.09.2026 — les deux portes de la RÉCLAMATION d'un Leistungsnachweis
  // (ln/anfrageRepository.js), muettes jusqu'ici : la cloche partait au Sakra
  // et rien n'en restait. Trois codes, trois faits distincts — la première
  // demande, la relance (avec son rang), et la fermeture.
  ln_angefordert: "Leistungsnachweis angefordert",
  ln_anfrage_erinnert: "An den Leistungsnachweis erinnert",
  ln_anfrage_erledigt: "Anforderung des Leistungsnachweises erledigt",
  ln_eingereicht: "Leistungsnachweis eingereicht",
  ln_entfernt: "Leistungsnachweis entfernt",
  ln_erhalten: "Leistungsnachweis erhalten",
  ln_gedreht: "Leistungsnachweis gedreht",
  ln_hochgeladen: "Leistungsnachweis hochgeladen",
  ln_korrigiert: "Leistungsnachweis korrigiert",
  ln_neu_zugeordnet: "Leistungsnachweis neu zugeordnet",
  // 30.09.2026 · E3 (update 11, Wortlaut 219) — LES DEUX PORTES DU DOSSIER.
  // La phase porte les quatre états ajoutés (`entwurf`, `rueckgabe_erhalten`,
  // `in_korrektur`, `archiviert`) ; le journal doit les nommer AVANT qu'on
  // les lise dans un rapport, sans quoi le repli brut (« ln phase gesetzt »)
  // sortirait de tt() et resterait allemand pour cinq langues sur six.
  ln_phase_gesetzt: "Phase des Leistungsnachweises gesetzt",
  ln_phase_zurueck: "Phase des Leistungsnachweises zurückgenommen",
  ln_art_gewaehlt: "Art des Leistungsnachweises gewählt",   // ln/managementRepository.js
  material_verlust_ma_gemeldet: "Materialverlust vom Mitarbeiter gemeldet",   // material/repository.js
  ln_zeitraum_akzeptiert: "Leistungsnachweis für den Zeitraum akzeptiert",
  ln_zeitraum_alle: "Leistungsnachweis dem ganzen Zeitraum zugeordnet",
  ln_zeitraum_manuell: "Zeitraum des Leistungsnachweises von Hand gesetzt",
  "lohn-regel geaendert": "Lohnregel geändert",
  // 05.09.2026 · DÉCISION 28 — le dépôt des fichiers de paie sortis
  // (modules/dateien/lohnexport.js). DEUX codes, parce que ce sont deux faits :
  // la pièce qui entre, et celle qu'un second export du même mois et du même
  // type remplace — cette dernière passe « archiviert », jamais détruite.
  lohn_ausgleich_vorgemerkt: "Lohn-Ausgleich für den Folgemonat vorgemerkt", lohn_export_abgelegt: "Lohn-Export abgelegt", lohn_trotz_fehlender_woche: "Lohn-Geste trotz nicht geladener früherer Woche",
  lohn_export_ersetzt: "Lohn-Export ersetzt",
  lohn_konfig_geaendert: "Lohn-Einstellungen geändert",
  lohn_monat_geschlossen: "Lohnmonat geschlossen",
  lohn_monat_wieder_geoeffnet: "Lohnmonat wieder geöffnet",
  // 22.10.2026, ordre de Proprietaire (plancher 8 h) : le Sonderfall du mois a ses
  // deux codes — poser et lever se lisent sous leur nom (sonderfall.js).
  lohn_sonderfall_gesetzt: "Lohn-Sonderfall gesetzt",
  lohn_sonderfall_aufgehoben: "Lohn-Sonderfall aufgehoben",
  lohnabzug_abgelehnt: "Lohnabzug abgelehnt",
  lohnabzug_bestaetigt: "Lohnabzug bestätigt",
  lohnabzug_vorgeschlagen: "Lohnabzug vorgeschlagen", material_lohnabzug_vorgeschlagen: "Material-Lohnabzug vorgeschlagen", material_lohnabzug_bestaetigt: "Material-Lohnabzug bestätigt", material_lohnabzug_abgelehnt: "Material-Lohnabzug abgelehnt", material_lohnabzug_zurueckgezogen: "Material-Lohnabzug zurückgezogen", fuhrpark_lohnabzug_vorgeschlagen: "Fuhrpark-Lohnabzug vorgeschlagen", fuhrpark_lohnabzug_bestaetigt: "Fuhrpark-Lohnabzug bestätigt", fuhrpark_lohnabzug_abgelehnt: "Fuhrpark-Lohnabzug abgelehnt", fuhrpark_lohnabzug_zurueckgezogen: "Fuhrpark-Lohnabzug zurückgezogen",   // T07 (13.11) : les 4 codes de fuhrpark/abzugTuer.js et lohn/fuhrparkAbzug.js (k1676 ②)
  // ============================================================
  //  05.09.2026 (ÉCART ABBILDUNG) — LES HUIT CODES DE LA KLÄRUNG PARLAIENT
  //  ALLEMAND BRUT, DANS LES SIX LANGUES.
  //
  //  `lohn/klaerung.js` écrit au journal universel depuis toujours, par une
  //  enveloppe qui portait le nom `spur` — celui de la porte de FRAPPE LIBRE
  //  du legacy, qui met son code au SECOND rang. Le balayage de K-1676 lisait
  //  donc le second argument (un objet, pas une chaîne) et ne récoltait RIEN :
  //  ces huit codes-là étaient invisibles au banc ② qui exige un libellé par
  //  code, et l'écran Verlauf les rendait par son repli brut
  //  (`code.replace(/_/g," ")` → « lohnklaerung beantwortet ») — hors tt(),
  //  donc identique chez Kadir (tr) et Ionuț (ro). L'enveloppe s'appelle
  //  maintenant `klaerungSpur` et le balayage la connaît ; voici leurs mots.
  //
  //  AUCUNE PHRASE ALLEMANDE NEUVE N'ENTRE AU DÉPÔT : les huit libellés sont
  //  des clefs que la maison porte DÉJÀ dans les cinq autres langues — un mot
  //  neuf ici, ce serait un mot allemand résiduel chez le lecteur turc demain.
  // ============================================================
  lohnklaerung_angelegt: "Fall angelegt — Klärung erforderlich",
  lohnklaerung_beantwortet: "Fall beantwortet",
  lohnklaerung_freigabe_zurueckgenommen: "Entscheidung zurückgenommen",
  lohnklaerung_freigegeben: "Lohn freigegeben",
  lohnklaerung_gefragt: "Klärung angefragt",
  lohnklaerung_geklaert: "Fall als entschieden markiert",
  lohnklaerung_verworfen: "Fall verworfen",
  lohnklaerung_verwerfen_zurueckgenommen: "Fall wieder geöffnet",
  material_dashboard_zurueckgesetzt: "Material-Übersicht zurückgesetzt", material_dashboard_wiederhergestellt: "Material-Übersicht wiederhergestellt",
  medizinisch_geoeffnet: "Medizinische Akte geöffnet",
  mitarbeiter_angelegt: "Mitarbeiter angelegt",
  mitarbeiter_entfernt: "Mitarbeiter entfernt",
  mitarbeiter_geaendert: "Mitarbeiter geändert",
  nachricht_gesendet: "Nachricht gesendet",
  // 12.09.2026 — l'archivage des anciennes conversations (ordre de Proprietaire).
  faden_archiviert: "Unterhaltung archiviert",
  faden_wieder_geoeffnet: "Unterhaltung wieder geöffnet",
  nachtrag_erfasst: "Nachtrag erfasst", nachtrag_geaendert: "Nachtrag geändert", azk_monatsentscheid: "AZK-Monatsentscheid", nachtrag_zahlung_erfasst: "Zahlungseingang zum Nachtrag erfasst", nachtrag_nachweis_ergaenzt: "Nachweis am Nachtrag ergänzt",   // AUD-D14-005 + lot AZK (05.11) · PN-07 (M5 couloir C3b, 14.11.2026 · source m5/t41-c3b-1114 @dcaa65348d, QCM K21.17(b)) : l'encaissement d'un Nachtrag, un pas à part et facultatif — émetteur modules/projekte/repository.js:884 (`nachtragZahlung`), sous l'interrupteur projekte:nachtrag_zahlung (AUS), permis seulement sur un Nachtrag « abgerechnet », et il ne change ni le statut ni l'Erlös · PN-08 (15.11.2026 · k1676 ②, VERDICT M4 51mr) : son frère, le Nachweis qui se complète APRES la saisie — émetteur projekte/repository.js:913 (nachtragNachweisSetzen), même porte torWache "nachtrag", même interrupteur projekte:nachtrag_zahlung (AUS) ; ni statut, ni montant, ni Erlös ne bougent. Wortlaut REPRIS, rien d'inventé : le moule est celui de son frère ci-contre (« <Chose> zum Nachtrag <participe> »), « Nachweis am Nachtrag » est la phrase que la porte elle-même dit en refusant (« Nachweis am Nachtrag ist noch nicht freigeschaltet », repository.js:900), « Nachweis » est à l'écran (NachtragNachweis.jsx:51) et dans AKTION_LABEL (nachweis_archiviert, l.730), « ergänzt » est à l'écran (« Deine Angaben wurden ergänzt. »). REMPLACER JAMAIS INSERER (l.1368)
  nachtrag_antrag_datum: "Nachtrag-Antragsdatum festgeschrieben",   // T51 W5 (E11) : le 1er PDF du NT-Antrag fige la date (projekte/repository.js)
  mehrleistung_gemeldet: "Mehrleistung gemeldet", mehrleistung_bestaetigt: "Mehrleistung bestätigt", mehrleistung_uebernommen: "Mehrleistung als Nachtrag erfasst", mehrleistung_wieder_offen: "Mehrleistung wieder offen",   // rot-h (10.12, k1676 ②) : projekte/nachtragTerrainRepository.js, M3-NT 1b269350b1, AUS projekte:nachtrag_terrain_1208, — mots de l'écran (MehrleistungMelden.jsx, NachtragTerrainKarte.jsx)
  nachweis_archiviert: "Nachweis archiviert",
  notification_abgelehnt: "Mitteilung abgelehnt",
  notification_bestaetigt: "Mitteilung bestätigt",
  notification_erinnerung: "Erinnerung gesendet",
  notification_geaendert: "Mitteilung geändert",
  notification_gesendet: "Mitteilung gesendet",
  // 06.09.2026 (nuit), S18 KONF2 — CODE ÉTRANGER, LIBELLÉ MANQUANT. Une autre
  // vague de la nuit a posé `notification_nicht_zugestellt` (App.jsx, `melde` :
  // « une cloche perdue laisse sa ligne au Verlauf ») sans son libellé : le
  // balayage le voyait, la table ne le nommait pas, et le banc K-1676 ② en
  // rougissait pour tout le monde. La ligne est ajoutée ici — la table est
  // tenue COMPLÈTE par le balayage, pas par la vague qui passe. Signalé en
  // clair dans le .fix.json à la voie qui a écrit `melde`.
  notification_nicht_zugestellt: "Benachrichtigung nicht zugestellt",
  // 05.09.2026, banc k1676 (« CHAQUE code émis par le dépôt a son libellé
  // allemand ») — `markUngelesen` et `quittungZuruecknehmen` (notifications/
  // repository.js l.541 / l.552) écrivent au Verlauf sous deux codes que ce
  // dictionnaire ignorait : le journal affichait le jeton brut, illisible et
  // intraduisible (un lecteur turc lisait `notification_ungelesen`).
  notification_quittung_zurueckgenommen: "Empfangsbestätigung zurückgenommen",
  notification_ungelesen: "Mitteilung wieder als ungelesen markiert",
  notification_zurueckgezogen: "Mitteilung zurückgezogen",
  notifications_alle_gelesen: "Alle Mitteilungen gelesen",
  notifications_gesendet: "Mitteilungen gesendet",
  notifications_zurueckgezogen: "Mitteilungen zurückgezogen",
  optimierung_abgelehnt: "Optimierung abgelehnt",
  panne_gemeldet: "Panne gemeldet",
  panne_status_gesetzt: "Status der Panne gesetzt",
  passwort_zurueckgesetzt: "Passwort zurückgesetzt",
  "pausenregel standard": "Pausenregel zurückgesetzt",
  "pausenregel stufe entfernt": "Pausenstufe entfernt",
  "pausenregel stufe hinzugefuegt": "Pausenstufe hinzugefügt",
  personalakte_getrennt: "Personalakte getrennt",
  // 29.09.2026 · W2 (clause 241 ②) — plusieurs planificateurs sur la même
  // semaine. Quatre codes, et chacun nomme un fait entre DEUX personnes :
  // deux saisies réunies, une réponse à un conflit, un Kasten pris en main,
  // le même relâché. Aucun ne se pose au fil de la frappe.
  // 30.09.2026 · Wortlaut 254 — à qui est la Maßnahme de ce chantier. Le
  // Kasten porte la marque pour tous ses jours, et la Checkliste choisit sa
  // section avec. Une marque qui bascule change un document : elle se trace.
  plan_eigentum_geaendert: "Eigentum der Maßnahme geändert",
  plan_kasten_freigegeben: "Kasten wieder freigegeben",
  plan_kasten_uebernommen: "Kasten zur Planung übernommen",
  plan_konflikt_geloest: "Planungskonflikt gelöst",
  plan_zusammengefuehrt: "Plan zusammengeführt",
  // 10.10.2026 · Wortlaut 532 : une semaine écrite au KV hors des tables (page
  // d'avant la bascule, outil) redéposée dans les tables à la lecture.
  plan_tabellen_nachgezogen: "Plan in die Tabellen nachgezogen",
  stammdaten_tabellen_nachgezogen: "Stammdaten in die Tabellen nachgezogen",
  lohn_tabellen_nachgezogen: "Stundenlöhne in die Tabellen nachgezogen",
  // 29.09.2026 · W4 (clause 241 ④) — L'ASSISTANT PROPOSE, L'HUMAIN REPREND.
  // La proposition n'est jamais posée par la machine : elle passe par la
  // MÊME porte que la saisie, sur un clic. Ce code est celui du clic, et il
  // garde avec lui la BASE de la proposition (« 7 von 9 Wochen ») — rejouer
  // le style d'aujourd'hui dans six mois répondrait à une question qu'on
  // n'a pas posée (même doctrine que `vorschlag_angenommen` pour le barème).
  plan_vorschlag_uebernommen: "Vorschlag der Planung übernommen",
  planungs_fall_entschieden: "Planungsfall entschieden",
  problem_geklaert: "Problem geklärt",
  problem_gemeldet: "Problem gemeldet", problem_in_bearbeitung: "Problem in Bearbeitung", problem_erledigt: "Problem erledigt", problem_wieder_offen: "Problem wieder offen",   // VERLAUF (14.11.2026) — TROUVÉ AU BALAYAGE, personne ne l'avait demandé : les deux pas du milieu du problème d'Unterkunft étaient émis sans libellé (unterkunft/repository.js:2594 `unterkunftProblemInBearbeitung` et :2613 `unterkunftProblemErledigen`, domaene "unterkunft"), alors que les deux bouts l'avaient depuis longtemps — « Problem gemeldet » ici et « Problem wieder geöffnet » l.1019. Le statut du magasin donne les mots : gemeldet → in_bearbeitung → erledigt.
  // 24.09.2026 — chaine push : les deux gestes voulus sur la carte du profil.
  push_geraet_ausgetragen: "Push auf diesem Gerät ausgeschaltet",
  push_geraet_eingetragen: "Push auf diesem Gerät eingeschaltet",
  projekt_angelegt: "Projekt angelegt",
  projekt_geaendert: "Projekt geändert",
  projekt_geloescht: "Projekt gelöscht", projektierung_dossier_gespeichert: "Projektierung gespeichert", projektierung_dossier_geloescht: "Projektierung gelöscht", projektierung_index_neu_aufgebaut: "Liste der Projektierungen neu aufgebaut", projektierung_regelwerk_gespeichert: "Rechenregeln der Projektierung gespeichert", projektierung_regelwerk_zurueckgesetzt: "Rechenregeln der Projektierung zurückgesetzt",   // 16.11.2026 · Projektierung (modules/projektierung/repository.js)
  protokolle_geloescht: "Protokolle gelöscht",
  psa_artikel_angelegt: "PSA-Artikel angelegt",
  psa_artikel_geaendert: "PSA-Artikel geändert",
  psa_artikel_geloescht: "PSA-Artikel gelöscht",
  psa_bestellung_angelegt: "PSA-Bestellung angelegt",
  psa_bestellung_geaendert: "PSA-Bestellung geändert",
  psa_bestellung_geliefert: "PSA-Bestellung geliefert",
  psa_bestellung_geloescht: "PSA-Bestellung gelöscht",
  psa_bestand_ausgabe: "PSA-Ausgabe aus dem Bestand gebucht", psa_bestand_ausgabe_storniert: "PSA-Ausgabe aus dem Bestand storniert", abwesenheit_abgleich_zurueckgenommen: "Entscheidung zu einer Abwesenheit zurückgenommen", ausgangsdokument_vorbereitung_zurueckgenommen: "Vorbereitung eines Dokuments zurückgenommen", ausgangsdokument_zuordnung_zurueckgenommen: "Zuordnung eines Dokuments zurückgenommen", ln_ablehnung_zurueckgenommen: "Ablehnung eines Leistungsnachweises zurückgenommen", ausgangsdokument_archivierung_zurueckgenommen: "Archivierung eines Dokuments zurückgenommen", ausgangsdokument_fassung_zurueckgenommen: "Neue Fassung eines Dokuments zurückgenommen", ausgangsdokument_unterschrift_zurueckgenommen: "„Unterschrieben“ eines Dokuments zurückgenommen", dokument_anforderung_zurueckgenommen: "Anforderung eines Dokuments zurückgenommen", dokument_pruefung_zurueckgenommen: "Prüfung eines Dokuments zurückgenommen", erloes_schicht_wiederhergestellt: "Rechnungsnummern der Schichten wiederhergestellt", klaerung_wieder_offen: "Klärung wieder offen", klaerung_zurueckgenommen: "Klärung zurückgenommen", ln_anfrage_wieder_offen: "LN-Anforderung wieder offen", ln_anfrage_zurueckgenommen: "LN-Anforderung zurückgenommen", ln_kw_oeffnung_zurueckgenommen: "Öffnung der Woche zurückgenommen", ln_phase_wiederhergestellt: "Phase des Leistungsnachweises wiederhergestellt", ln_prioritaet_zurueckgesetzt: "Priorität im Postfach zurückgesetzt", ln_zeitraum_wiederhergestellt: "Zeitraum des Leistungsnachweises wiederhergestellt", nichtkonformitaet_bewertung_zurueckgenommen: "Bewertung einer Nichtkonformität zurückgenommen", nichtkonformitaet_erfassung_zurueckgenommen: "Erfassung einer Nichtkonformität zurückgenommen", nichtkonformitaet_korrektur_wieder_offen: "Korrektur einer Nichtkonformität wieder offen", psa_rueckbuchung_zurueckgenommen: "Rückbuchung in den PSA-Bestand zurückgenommen", qm_nachfassen_zurueckgenommen: "Nachfassen des QM zurückgenommen",   /* A1 24.12 : die Rückwege (rueckweg1224.js) */   // M9 (01.12) : verwaltung/psaAusgabeBestand.js l.183 (hier : repli brut, k1676 ②)
  qr_einzel_kategorie_gesetzt: "QR-Kategorie gesetzt",
  re_gesetzt: "Rechnungsnummer gesetzt",
  rechnung_anr_zugeordnet: "Rechnung der ANR zugeordnet", erloes_schicht_zugeordnet: "Rechnung der Schicht zugeordnet (Erlös)", erloes_schicht_entfernt: "Rechnung von der Schicht entfernt (Erlös)",   // QCM A1 · K1-ERLOES
  rechnung_manuell_entfernt: "Von Hand erfasste Rechnung entfernt",
  rechnung_manuell_erfasst: "Rechnung von Hand erfasst",
  rechnung_manuell_zugeordnet: "Rechnung von Hand zugeordnet",
  rechnung_vorschlag_abgelehnt: "Rechnungsvorschlag abgelehnt",
  rechnung_vorschlag_wiederhergestellt: "Rechnungsvorschlag wiederhergestellt",
  rechnung_zeitraum_zugeordnet: "Rechnung dem Zeitraum zugeordnet",
  rechnung_zugeordnet: "Rechnung zugeordnet",
  rechnung_bezahlt: "Zahlungseingang der Rechnung erfasst", rechnung_bezahlt_zurueck: "Zahlungseingang der Rechnung zurückgenommen",   /* L3 v2 (C12) : rechnung:bezahlt_1130, émetteur ln/rechnungRepository.js bezahltSetzen */ rechnung_zuordnung_aufgehoben: "Zuordnung der Rechnung aufgehoben", rechnung_zuordnung_zurueckgesetzt: "Zuordnung der Rechnung auf den Stand von vorher zurückgesetzt",   // P3 P40 part ln (M3.lnp3, 14.11.2026 · source m3/t41-ln-a-1114 @d36263e1c6, posé au 41 par 6f53e301f2) : le retour arrière de `rechnungZuordnenMitPlan` quand le plan refuse — l'état d'AVANT revient tel quel, et le journal dit QUI l'a fait ; émetteur modules/ln/rechnungRepository.js:397 (`zuruecksetzen`), sous l'interrupteur ln:rechnung_rueckweg (AUS)
  regeln_geaendert: "Regeln geändert",
  rollen_geaendert: "Rollen geändert",
  rueckgabe_abgelehnt: "Rückgabe abgelehnt",
  rueckgabe_ablehnung_zurueck: "Ablehnung der Rückgabe zurückgenommen", rueckgabe_annahme_zurueck: "Annahme der Rückgabe zurückgenommen",
  rueckgabe_freigegeben: "Rückgabe freigegeben",
  rueckzahlung_angefordert: "Rückzahlung angefordert",
  rueckzahlung_erledigt: "Rückzahlung erledigt", rueckzahlung_ausnahme_gewaehrt: "Rückzahlung: Ausnahme genehmigt", rueckzahlung_ausnahme_zurueckgenommen: "Rückzahlung: Ausnahme zurückgenommen",   // 15.11.2026 · k1676 ② — KS-04 : la TROISIEME sortie de la creance carburant, émetteur kraftstoff/repository.js:3806 (rueckzahlungAusnahmeGewaehren), interrupteur kraftstoff:rueckzahlung_ausnahme (AUS). Wortlaut REPRIS, rien d'inventé : "Rückzahlung" de ses deux soeurs juste au-dessus (angefordert, erledigt) et "Ausnahme genehmigt" de la cloche que la porte elle-même envoie ("Tank-Rückzahlung: Ausnahme genehmigt", repository.js:3802 ; "Der Kraftstoff-Manager hat eine Ausnahme genehmigt.", l.3805). Le "Tank-" de la cloche n'est pas repris ici parce que la ligne du Verlauf nomme déjà son domaine à côté (VerlaufView.jsx:547). REMPLACER JAMAIS INSERER (l.1368)
  sakra_angeschrieben: "SAKRA angeschrieben",
  sakra_bericht: "Bericht vom SAKRA",
  sakra_nachricht: "Nachricht vom SAKRA",
  sakra_nachricht_zurueckgenommen: "Nachricht vom SAKRA zurückgenommen",   // ln/kanalRepository.js
  // W1 · 29.09.2026 (clause 241) — le destinataire de la Schicht a changé de
  // main : quelqu'un est porté en « abgerechnet als » à la place de celui qui
  // était prévenu. Deux cloches partent (l'arrivant, le partant) ; cette
  // ligne dit laquelle des deux colonnes a fait basculer le destinataire.
  schicht_empfaenger_geaendert: "Empfänger der Schicht geändert",
  schicht_entfernt: "Schicht entfernt",
  schicht_geaendert: "Schicht geändert",
  schicht_geloescht: "Schicht gelöscht",
  schicht_geloescht_zurueck: "Löschen der Schicht rückgängig gemacht",   // T29 (12.11) : « Rückgängig » d'une Schicht supprimée
  schicht_status_geaendert: "Status der Schicht geändert",
  schicht_zugewiesen: "Schicht zugewiesen",
  // Update 2 · 29.09.2026 (clause 219) — les Zusatz-Angaben d'une cellule de
  // jour : contacts, consignes, Einweisung, propriété de la mesure. La ligne
  // porte les COMPTES et l'état, jamais les textes : une consigne peut nommer
  // une personne et son téléphone, et le Verlauf se lit par des profils qui
  // n'ont pas à les voir.
  schicht_zusatz_geaendert: "Zusatz-Angaben der Schicht geändert",
  // Phase S · 30.09.2026 (clause 231) — LE NACHWEIS DE LA SCHICHT. Le
  // Schicht-Detail est la source de tous les documents : ce qu'on pose ici
  // (Kunde, Vorlage, Kopf, commande de matériel) s'imprime sur le
  // Leistungsnachweis, donc cela se trace. La ligne porte la Vorlage et le
  // NOMBRE de positions de matériel, jamais un nom de contact ni un texte
  // libre — même règle que la ligne du Zusatz juste au-dessus.
  schicht_nachweis_geaendert: "Nachweis-Angaben der Schicht geändert",
  // …et la LETTRE du gabarit d'une personne. C'est une surcharge : elle dit
  // quelle ligne du formulaire cette personne occupe, et elle se lit sur un
  // document facturé. La trace porte la lettre, pas le nom (n°... le Verlauf
  // se lit par des profils qui n'ont pas à voir qui était là).
  schicht_lnw_buchstabe_geaendert: "LNW-Buchstabe einer Person geändert", ausfall_vor_ort: "Ausfallschicht: war vor Ort", lohnpfaendung_angelegt: "Pfändung angelegt", lohnpfaendung_geaendert: "Pfändung geändert",
  // La copie d'une consigne sur d'autres jours est un acte À PART : elle
  // touche d'autres cellules que celle qu'on avait sous les yeux.
  schicht_zusatz_kopiert: "Hinweis auf weitere Tage kopiert",
  schreibrechte_geaendert: "Schreibrechte geändert", planspiel_freigabe_geaendert: "Digitaler Zwilling: Freigabe geändert", zwilling_autonomie: "Zwilling: Selbstständigkeit geändert",
  schuldfrage_entschieden: "Schuldfrage entschieden",
  schulung_angelegt: "Schulung angelegt",
  // 05.09.2026 · S23 — le paiement d'une formation est une DÉCISION D'ARGENT,
  // pas une « modification ». Le bouton « Als bezahlt markieren » écrivait
  // `schulung_geaendert` avec vorher = nachher = le thème : une ligne de
  // Verlauf qui ne disait RIEN de ce qui avait bougé, pour 1 240,00 €.
  schulung_bezahlt: "Schulung bezahlt",
  schulung_geaendert: "Schulung geändert",
  schulung_geloescht: "Schulung gelöscht",
  status_gesetzt: "Status gesetzt",
  stellungnahme_beantwortet: "Stellungnahme beantwortet",
  stellungnahme_erstellt: "Stellungnahme erstellt",
  stellungnahme_geaendert: "Stellungnahme geändert",
  stellungnahme_geloescht: "Stellungnahme gelöscht",
  stellungnahme_status_geaendert: "Status der Stellungnahme geändert",
  "steuerklasse geaendert": "Steuerklasse geändert",
  storno_aufgeloest: "Stornierung aufgelöst",
  storno_zu_pruefen: "Stornierung zu prüfen",
  tag_deaktiviert: "Tag deaktiviert",
  tag_entfernt: "Tag entfernt",
  tag_gesetzt: "Tag gesetzt",
  tankbeleg_anr_zugeordnet: "Tankbeleg der ANR zugeordnet",
  tankbeleg_aufgehoben: "Zuordnung des Tankbelegs aufgehoben",
  tankbeleg_direkt_angelegt: "Tankbeleg direkt angelegt",
  tankbeleg_eingereicht: "Tankbeleg eingereicht",
  tankbeleg_erinnert: "An den Tankbeleg erinnert",
  tankbeleg_geloescht: "Tankbeleg gelöscht",
  tankbeleg_geprueft: "Tankbeleg geprüft",
  tankbeleg_zeitraum_zugeordnet: "Tankbeleg dem Zeitraum zugeordnet",
  tankbeleg_zugeordnet: "Tankbeleg zugeordnet",
  tankbeleg_zuordnung_freigegeben: "Zuordnung des Tankbelegs freigegeben",
  tankbeleg_zuordnung_verworfen: "Zuordnung des Tankbelegs verworfen",
  tankbeleg_abgelehnt: "Tankbeleg abgelehnt", tankbeleg_teilannahme: "Tankbeleg teilweise angenommen", tankbeleg_teil_eingereicht: "Teilbeleg eingereicht", tankbeleg_teil_geprueft: "Teilbeleg geprüft", tankbeleg_teil_abgelehnt: "Teilbeleg abgelehnt",   // M9 (01.12) : kraftstoff/repository.js belegAblehnen / belegTeilAnnehmen (hier : repli brut, k1676 ②)
  tausch_umgesetzt: "Tausch umgesetzt", tausch_zurueckgenommen: "Tausch zurückgenommen",
  transfer: "Material umgelagert",
  urlaub_jahreswechsel: "Urlaub — Jahreswechsel gebucht",
  // 16.10.2026 · BUGS-947 / L12 (défaut 9 de L16, routé) — LE CODE QUI DIT
  // QU'UNE ABSENCE N'A PAS MANGÉ DE CONGÉS PAYÉS.
  //
  //  Le formulaire d'absence offre quatre natures ; une seule touche le solde
  //  des congés PAYÉS. `urlaubVerbuchen` ne les distinguait pas : trois jours
  //  de Fortbildung prenaient trois jours de congés, en silence. La porte
  //  écrit désormais la demande avec `tage: 0` et trace CE fait-là — sans
  //  quoi le journal ne montrerait qu'un trou, et l'on ne saurait pas si la
  //  porte a décidé de ne rien compter ou si elle a oublié de compter.
  //
  //  Il ne se replie sur AUCUN voisin : `urlaub_verbucht` dirait l'inverse de
  //  ce qui s'est passé au solde, et c'est précisément le genre d'écart entre
  //  le journal et le magasin que cette campagne a corrigé ailleurs (S092-4).
  //  Les cinq traductions sont dues à `src/i18n.auto.js`, qui n'est pas de ce
  //  lot : elles sont nommées au rapport L12.
  urlaub_nicht_angerechnet: "Abwesenheit nicht auf den Urlaubsanspruch angerechnet",
  urlaub_storniert: "Urlaub storniert",
  urlaub_uebertrag_verfallen: "Urlaubsübertrag verfallen",
  urlaub_verbucht: "Urlaub verbucht",
  urlaubkonto_korrigiert: "Urlaubskonto korrigiert",
  urlaubvorlage_entfernt: "Urlaubsvorlage entfernt",
  urlaubvorlage_hochgeladen: "Urlaubsvorlage hochgeladen",
  verbrauch_einstellungen_gespeichert: "Verbrauchs-Einstellungen gespeichert",
  verdraengt: "Vom Schwarzen Brett verdrängt",
  versicherung_angelegt: "Versicherung angelegt",
  versicherung_geaendert: "Versicherung geändert",
  versicherung_geloescht: "Versicherung gelöscht", versicherung_wiederhergestellt: "Versicherung wiederhergestellt",
  vertrag_angelegt: "Vertrag angelegt",
  vertrag_beendet: "Vertrag beendet",
  vertrag_geaendert: "Vertrag geändert",
  vertrag_storniert: "Vertrag storniert",   // R33 : unterkunftVertragRepository.stornieren (vor Beginn)
  "vertragsart geaendert": "Vertragsart geändert",
  "verwaister stundenlohn entfernt": "Verwaister Stundenlohn entfernt",
  vorschlaege_berechnet: "Vorschläge berechnet",
  vorschlag_angenommen: "Vorschlag angenommen",
  vorschlag_entfernt: "Vorschlag entfernt",
  vorschlag_entschieden: "Vorschlag entschieden",
  vorschuss_abgezogen: "Vorschuss abgezogen",
  vorschuss_fehlend: "Vorschuss fehlt",
  werksreset: "Werkseinstellungen wiederhergestellt",
  whatsapp_rueckmeldung_erfasst: "WhatsApp-Rückmeldung erfasst",
  whatsapp_rueckmeldung_validiert: "WhatsApp-Rückmeldung bestätigt",
  whatsapp_rueckmeldung_verworfen: "WhatsApp-Rückmeldung verworfen",
  whatsapp_rueckmeldung_zurueckgenommen: "WhatsApp-Rückmeldung zurückgenommen",
  wirtschaftregeln_geaendert: "Wirtschaftsregeln geändert",
  // 05.09.2026 — code neuf de la décision n°25 de Proprietaire (« semaine courante
  // absente du plan : la CRÉER et y sauter », App.jsx l.828). Il est émis
  // depuis ce matin et n'avait pas encore son mot : l'écran Verlauf le rendait
  // par son repli brut « woche angelegt », hors tt(), pour les six langues —
  // et le banc K-1676 ② rougissait. Le libellé est une clef que la maison
  // porte déjà dans les cinq autres langues ; aucun mot neuf n'entre ici.
  woche_angelegt: "Woche angelegt",
  woche_bestaetigt: "Woche bestätigt",
  woche_kopiert: "Woche kopiert",
  zahlung_erfasst: "Zahlung erfasst",
  zahlung_geloescht: "Zahlung gelöscht",
  zahlung_geplant: "Zahlung geplant",
  zahlung_in_klaerung: "Zahlung in Klärung",
  zahlung_klaerung_aufgehoben: "Klärung der Zahlung aufgehoben",
  zahlungsplan_abgeglichen: "Zahlungsplan abgeglichen",   // 07.11 · train 24 : unterkunft-f2 (repository.js, Vertrag geändert → Zahlungsplan an den Vertrag angepasst)
  ziel_angelegt: "Ziel angelegt",
  ziel_geaendert: "Ziel geändert",
  ziel_geloescht: "Ziel gelöscht",
  ziel_status_geaendert: "Status des Ziels geändert",
  // ------------------------------------------------------------
  //  04.09.2026 (19 h 55) · PROPRIETAIRE — LE CYCLE DE SUIVI D'UN ZIEL ET D'UNE
  //  AUFGABE : « celui chez qui c'est fixé doit pouvoir faire une Rückmeldung
  //  comme quoi le Ziel est erledigt ; ensuite celui qui a fixé le Ziel doit
  //  pouvoir prüfen et complètement abschließen, ou dire que c'est insuffisant,
  //  avec les choses à compléter » — puis, à 20 h 00 : « ça doit être pareil
  //  quand une Aufgabe est donnée ».
  //  Trois codes neufs, trois libellés : sans eux le balayage K-1676 rougit et
  //  la ligne sortirait en allemand bricolé, hors tt().
  // ------------------------------------------------------------
  ziel_gemeldet: "Ziel als erledigt gemeldet",
  ziel_unzureichend: "Ziel zurückgegeben — nachzubessern",
  aufgabe_unzureichend: "Aufgabe zurückgegeben — nachzubessern",
  // 04.09.2026 — S83, 08:13 : « le refus est tracé au Verlauf ». App.jsx#go
  // écrit désormais une ligne quand une navigation est refusée à un profil
  // (le Teamleiter devant l'écran des droits d'écriture, par exemple) : un
  // droit qui manque se prouve six mois plus tard comme tout le reste.
  zugriff_verweigert: "Zugriff verweigert",
  // ------------------------------------------------------------
  //  04.09.2026, ronde 6 — LES CODES NEUFS DES CONSTRUCTEURS.
  //  Les portes de REPRISE bâties ce jour (« toute décision tranchée
  //  reste RÉVISABLE par un rôle habilité, avec un MOTIF ») émettent
  //  dix-sept codes que la table ne connaissait pas : sans libellé,
  //  ils sortaient en allemand bricolé, hors tt() — le défaut K-1676
  //  lui-même, rejoué sur les lignes du jour.
  // ------------------------------------------------------------
  ablehnung_aufgehoben: "Ablehnung aufgehoben",
  anfrage_wieder_geoeffnet: "Anfrage wieder geöffnet",
  ausgabe_fehlschlag_aufgehoben: "Fehlschlag der Ausgabe aufgehoben",
  belegung_wieder_geoeffnet: "Belegung wieder geöffnet", aufenthalt_entfernt: "Aufenthalt entfernt",
  bestaetigung_aufgehoben: "Bestätigung aufgehoben",
  bewertung_geloescht: "Bewertung gelöscht",
  buero_pruefung_aufgehoben: "Büroprüfung aufgehoben",
  eigene_kosten_wiederhergestellt: "Eigene Kosten wiederhergestellt",
  einsatz_freigabe_zurueckgenommen: "Einsatz-Freigabe zurückgenommen",
  fahrer_gewechselt: "Fahrer gewechselt",
  // 05.09.2026, scénario S33 — les trois dernières branches de la cascade de
  // l'Austritt (Fahrgemeinschaft, Unterkunft, Material). Le scénario exige
  // « une entrée par conséquence, jamais une seule ligne fourre-tout » : ces
  // actes doivent donc porter leur propre NOM dans le Verlauf, pas se cacher
  // sous « geändert ».
  fahrer_entfallen: "Fahrer entfallen — Mitarbeiter entfernt",
  mitfahrer_entfallen: "Mitfahrer entfallen — Mitarbeiter entfernt",
  belegung_beendet: "Belegung beendet",
  ausgabe_offen_nach_austritt: "Ausgabe offen nach Austritt",
  freigabe_korrigiert: "Freigabe korrigiert", freigabe_zurueckgenommen: "Freigabe zurückgenommen",
  lesung_zurueckgenommen: "Lesebestätigung zurückgenommen",
  ln_akzeptanz_zurueckgenommen: "Annahme des Leistungsnachweises zurückgenommen",
  ln_ablehnung_zurueckgenommen: "Ablehnung des Leistungsnachweises zurückgenommen",
  // LIVE 25.12.2026 (lib/liveSpur1225.js) : les gestes qui n'avaient pas de ligne
  lexoffice_freigegeben: "Für Lexoffice freigegeben",
  lexoffice_erneut_freigegeben: "Erneut für Lexoffice freigegeben",
  lexoffice_wieder_bereit: "Lexoffice: wieder bereit zur Freigabe",
  lexoffice_bearbeitet: "Lexoffice: Angaben korrigiert",
  lexoffice_vorschau_gesendet: "Geprüft und an Lexoffice gesendet", termin_vorgeschlagen: "Termin vorgeschlagen", lektion_entschieden: "Lektion entschieden",
  ln_mail_eingang_erledigt: "Eingang zum Leistungsnachweis erledigt",
  ln_mail_absender_angelegt: "Absender für Leistungsnachweise angelegt",
  ln_mail_absender_geaendert: "Absender für Leistungsnachweise geändert",
  vertragsdaten_gespeichert: "Vertragsdaten gespeichert",
  ablauf_gespeichert: "Ablauf gespeichert",
  bericht_anhang_archiviert: "Anhang archiviert",
  frist_erledigt: "Frist bearbeitet",
  frist_gespeichert: "Frist gespeichert",
  netz_vorschlag_entschieden: "Vorschlag entschieden",
  leitung_entschieden: "Entscheidung der Leitung",
  auftrag_abteilung_gesetzt: "Abteilung eines Auftrags festgelegt",
  auftrag_angelegt_leitung: "Auftrag der Leitung angelegt",
  auftrag_uebernommen_bericht: "Auftrag übernommen",
  erfahrung_vorschlag_angenommen: "Vorschlag aus Erfahrung angenommen",
  erfahrung_vorschlag_abgelehnt: "Vorschlag aus Erfahrung abgelehnt",
  funktion_vertretung_gemeldet: "Vertretung für eine Funktion nötig",
  uebergabe_geschrieben: "Übergabe geschrieben",
  uebergabe_quittiert: "Übergabe quittiert",
  rueckgabe_geschrieben: "Rückgabe geschrieben",
  netz_steuerung_geaendert: "Steuerung des Zwillings geändert",
  netz_steuerung_zurueck: "Steuerung des Zwillings zurückgesetzt",
  netz_schutz_eingestuft: "Schutz eingestuft",
  netz_reglage_geaendert: "Einstellung des Zwillings geändert",
  netz_reglage_zurueck: "Einstellung des Zwillings zurückgesetzt",
  schritt_steuerung_geaendert: "Steuerung der Schritte geändert",
  schritt_ende_geaendert: "Ende eines Schritts festgelegt",
  schritt_steuerung_zurueck: "Steuerung der Schritte zurückgesetzt",
  stufe3_uebernommen: "Stufe 3 übernommen",
  stufe3_zurueckgesetzt: "Stufe 3 zurückgesetzt",
  eskalation_geaendert: "Eskalation geändert",
  eskalation_zurueck: "Eskalation zurückgesetzt",
  verantwortung_geaendert: "Verantwortung geändert",
  verantwortung_zurueck: "Verantwortung zurückgesetzt",
  funktion_last_geaendert: "Belastung einer Funktion geändert",
  funktion_last_zurueck: "Belastung einer Funktion zurückgesetzt",
  signal_kanal_geaendert: "Kanal eines Signals geändert",
  signal_kanal_zurueck: "Kanal eines Signals zurückgesetzt",
  signal_regler_geaendert: "Signal eingestellt",
  signal_regler_zurueck: "Einstellung eines Signals zurückgesetzt",
  signal_schwelle_geaendert: "Schwelle eines Signals geändert",
  signal_schwelle_zurueck: "Schwelle eines Signals zurückgesetzt",
  recht_je_konto_gegeben: "Recht für ein Konto gegeben",
  recht_je_konto_beendet: "Recht für ein Konto beendet",
  team_nachricht_fuer_alle_entfernt: "Nachricht für alle entfernt",
  ma_status_gemeldet: "Status gemeldet",
  ma_status_nachgemeldet: "Status nachgemeldet",
  anfrage_gestellt: "Anfrage gestellt",
  anfrage_erinnert: "An Anfrage erinnert",
  anfrage_zurueckgezogen: "Anfrage zurückgezogen",
  anfrage_beantwortet: "Anfrage beantwortet",
  tausch_vorgeschlagen: "Tausch vorgeschlagen",
  tausch_beantwortet: "Tausch beantwortet",
  tausch_zurueckgezogen: "Tausch zurückgezogen",
  tausch_entschieden: "Tausch entschieden",
  gruppe_angelegt: "Gruppe angelegt",
  gruppe_umbenannt: "Gruppe umbenannt",
  gruppe_bild_geaendert: "Bild der Gruppe geändert",
  gruppe_mitglieder_geaendert: "Mitglieder der Gruppe geändert",
  gruppe_verlassen: "Gruppe verlassen",
  gruppe_nachricht: "Nachricht an die Gruppe",
  gruppe_dringend: "Dringende Nachricht an die Gruppe",
  gruppe_nachricht_zurueckgezogen: "Nachricht an die Gruppe zurückgezogen",
  gruppe_nachricht_bestaetigt: "Nachricht an die Gruppe bestätigt",
  alle_nachricht: "Nachricht an alle",
  alle_nachricht_zurueckgezogen: "Nachricht an alle zurückgezogen",
  alle_kanal_geaendert: "Kanal für alle geändert",
  chat_termin_angelegt: "Termin im Chat angelegt",
  chat_termin_beantwortet: "Termin im Chat beantwortet",
  chat_termin_abgesagt: "Termin im Chat abgesagt",
  chat_umfrage_angelegt: "Umfrage angelegt",
  chat_umfrage_abgestimmt: "In der Umfrage abgestimmt",
  chat_umfrage_geschlossen: "Umfrage geschlossen",
  team_nachricht: "Nachricht im Dispo-Team",
  team_nachricht_zurueckgezogen: "Nachricht im Dispo-Team zurückgezogen",
  team_nachricht_bearbeitet: "Nachricht im Dispo-Team bearbeitet",
  team_nachricht_angeheftet: "Nachricht im Dispo-Team angeheftet",
  team_gruppe_geaendert: "Dispo-Team-Gruppe geändert",
  weitergabe_beantwortet: "Weitergabe beantwortet",
  weitergabe_zurueckgezogen: "Weitergabe zurückgezogen",
  tagesbericht_gespeichert: "Tagesbericht gespeichert",
  tagesbericht_erinnert: "An den Tagesbericht erinnert",
  rueckmeldung_geschrieben: "Rückmeldung geschrieben",
  rueckmeldung_korrigiert: "Rückmeldung korrigiert",
  rueckmeldung_zurueckgenommen: "Rückmeldung zurückgenommen",
  punkt_leitung_gesetzt: "Punkt für die Geschäftsführung gesetzt",
  punkt_leitung_zurueckgezogen: "Punkt für die Geschäftsführung zurückgezogen",
  punkt_leitung_erledigt: "Punkt der Geschäftsführung erledigt",
  aufgabe_angeboten: "Aufgabe weitergegeben",
  aufgabe_angebot_entschieden: "Weitergegebene Aufgabe entschieden",
  aufgabe_angebot_zurueckgezogen: "Weitergegebene Aufgabe zurückgezogen",
  messpunkt_geschrieben: "Messpunkt eingetragen",
  berichtsfenster_geaendert: "Zeitfenster des Tagesberichts geändert",
  verbindung_entschieden: "Verbindung entschieden",
  lexoffice_einspruch: "Einspruch gegen Übergabe an Lexoffice",
  lexoffice_doch_gesendet: "Doch an Lexoffice gesendet",
  lexoffice_erledigt: "Lexoffice-Beleg erledigt",
  ln_nummer_zugeordnet: "LN-Nummer zugeordnet",
  projekt_doku_gespeichert: "Projektdokument gespeichert",
  projekt_doku_unterschrieben: "Projektdokument unterschrieben",
  psa_ausgegeben: "PSA ausgegeben",
  psa_unterschrieben: "PSA-Ausgabe unterschrieben",
  ist_person_zugeordnet: "Ist-Stunden einer Person zugeordnet",
  plansperre_haupt: "Plansperre geschaltet",
  baustellen_rechte_geaendert: "Baustellen eines Kontos geändert",
  wily_ki_geschaltet: "Wily-KI geschaltet",
  betriebswert_geaendert: "Betriebswert geändert",
  zwilling_vorschlag_angenommen: "Vorschlag des Zwillings angenommen",
  zwilling_vorschlag_abgelehnt: "Vorschlag des Zwillings abgelehnt",
  zwilling_auftrag_zurueckgenommen: "Auftrag des Zwillings zurückgenommen",
  zwilling_auftrag_angehalten: "Auftrag des Zwillings angehalten",
  zwilling_auftrag_geklaert: "Auftrag des Zwillings geklärt",
  zwilling_schwelle_geaendert: "Schwelle des Zwillings geändert",
  zwilling_stufe_geaendert: "Stufe des Zwillings geändert",
  zwilling_stufe_zurueckgenommen: "Stufe des Zwillings zurückgenommen",
  zwilling_stufe_geloest: "Eigene Stufe gelöst",
  zwilling_schutz_geaendert: "Schutzregler geändert",
  zwilling_bereich_gestoppt: "Bereich des Zwillings gestoppt",
  zwilling_bereich_laeuft_wieder: "Bereich des Zwillings läuft wieder",
  netz_fortgesetzt: "Netz fortgesetzt",
  netz_pause_gesetzt: "Netz pausiert",
  netz_pause_beendet: "Pause des Netzes beendet",
  profil_verteilung_geaendert: "Verteilung auf Profile geändert",
  profil_verteilung_zurueck: "Verteilung auf Profile zurückgesetzt",
  verteilung_geaendert: "Verteilung geändert",
  verteilung_zurueck: "Verteilung zurückgesetzt",
  bautagebuch_gespeichert: "Bautagebuch gespeichert",
  bautagebuch_freigabe: "Freigabe im Bautagebuch",
  standardwert_geaendert: "Standardwert geändert",
  standardwert_zurueck: "Standardwert zurückgesetzt",
  zwilling_freigabe_geaendert: "Freigabe des Zwillings geändert",
  ziele_geaendert: "Ziele geändert",
  zielgespraech_eingetragen: "Zielgespräch eingetragen",
  schritt_erledigt_gemeldet: "Schritt als erledigt gemeldet",
  zwilling_hinweis_geschlossen: "Hinweis des Zwillings geschlossen",
  bericht_anhang_angefuegt: "Anhang zum Tagesbericht hinzugefügt",
  erinnerung_zurueckgenommen: "Erinnerung zurückgenommen",
  reaktion_gesetzt: "Auf eine Nachricht reagiert",
  passwort_geaendert: "Eigenes Passwort geändert",
  profilfoto_gespeichert: "Profilfoto gespeichert",
  profilfoto_entfernt: "Profilfoto entfernt",
  fuhrpark_lohnabzug_zurueckgenommen: "Fuhrpark-Lohnabzug zurückgenommen",
  material_lohnabzug_zurueckgenommen: "Material-Lohnabzug zurückgenommen",
  abwesenheit_abgleich_zurueckgenommen: "Abgleich einer Abwesenheit zurückgenommen",
  ausgangsdokument_vorbereitung_zurueckgenommen: "Vorbereitung eines Ausgangsdokuments zurückgenommen", ausgangsdokument_zuordnung_zurueckgenommen: "Zuordnung eines Ausgangsdokuments zurückgenommen",
  lehre_bestaetigt: "Erfahrung bestätigt", lehre_bestaetigung_zurueck: "Bestätigung einer Erfahrung zurückgenommen",
  lohnabzug_storniert: "Lohnabzug storniert", lohnabzug_erstattet: "Zu viel abgezogen: zurückgezahlt",
  nachricht_bearbeitet: "Nachricht bearbeitet",
  // 11.09.2026 — l'épinglage au canal Sakra (ln/kanalRepository.js#pinnen) :
  // une annonce de la direction passe en tête pour toute l'équipe. L'envoi
  // laissait sa ligne, la mise en avant non.
  nachricht_gepinnt: "Nachricht angeheftet",
  nachricht_entpinnt: "Nachricht nicht mehr angeheftet",
  nachricht_zurueckgenommen: "Nachricht zurückgenommen",
  // 23.09.2026 — la réparation de l'index de sauvegarde du chat (n°442), qui
  // écrivait sans laisser de ligne (Gate Sweep ⑨).
  chatindex_repariert: "Chat-Index repariert (Sicherung)",
  // 23.09.2026 — le dépôt de l'agrégat des coûts salariaux pour la
  // Statistik (Q15 : sans montant), qui écrivait sans ligne (Gate Sweep ⑨).
  lohnkosten_hinterlegt: "Lohnkosten für die Statistik hinterlegt",
  problem_wieder_geoeffnet: "Problem wieder geöffnet",
  zugang_aktiviert: "Zugang aktiviert",
  zugang_deaktiviert: "Zugang deaktiviert",
  zugang_eingeladen: "Zugang eingeladen",
  einladung_erneut_gesendet: "Einladung erneut gesendet",   // AUD-D01-G1-009 (04.11.2026) : la trace serveur du renvoi (admin-accounts reinvite)
  konto_umgehaengt: "Konto umgehängt",   // D9 (04.11.2026, décision n°9) : la trace serveur de « Konto umhängen » (admin-accounts kontoUmhaengen)
  zugang_geloescht: "Zugang gelöscht",
  zuordnung_angelegt: "Zuordnung angelegt",
  zuordnung_nach_protokoll_offen: "Zuordnung nach Protokoll offen",
  zuordnung_beendet: "Zuordnung beendet",
  zuordnung_geaendert: "Zuordnung geändert",
  zuordnung_mit_hinweis: "Zuordnung mit Hinweis",
  zuordnung_periode_bearbeitet: "Zuordnungszeitraum bearbeitet",
  zuordnung_periode_geloescht: "Zuordnungszeitraum gelöscht",
  zuordnung_periode_gespeichert: "Zuordnungszeitraum gespeichert",
  "zuschlag-regel geaendert": "Zuschlagsregel geändert",
  "zuschlag-regel geloescht": "Zuschlagsregel gelöscht",
  "zuschlag-regel hinzugefuegt": "Zuschlagsregel hinzugefügt",

  // ----------------------------------------------------------
  //  03.09.2026 (14 h) — LES CODES À ESPACES DE App.jsx PASSENT AU SOULIGNÉ.
  //
  //  Sur les 297 codes émis par le dépôt, ONZE portaient un ESPACE, et tous
  //  venaient des écrans de paie du legacy (`aktion:` d'un logEreignis, et
  //  les `journal(…)` / `pauseJournal(…)` de LOHN & ZUSCHLÄGE). Un espace
  //  dans un code de journal n'est pas un détail : le code est une CLÉ —
  //  filtre d'écran, comparaison, export CSV, et `aktionRepli` (le repli
  //  append-only) suppose `_` → espace. « feiertag entfernt » et
  //  « feiertag_entfernt » désignaient donc le même acte sous deux formes,
  //  l'une des deux impossible à distinguer d'un libellé déjà déplié.
  //
  //  LES ANCIENNES CLÉS RESTENT (marquées « historique ») : le Verlauf est
  //  append-only et la production porte déjà des lignes écrites avec elles.
  //  Les effacer rendrait ces lignes-là illisibles — exactement le défaut
  //  que K-1676 vient de réparer. Elles ne sont plus ÉMISES ; elles sont
  //  encore LUES.
  // ----------------------------------------------------------
  feiertag_entfernt: "Feiertag entfernt",
  feiertag_hinzugefuegt: "Feiertag hinzugefügt",
  pausenregel_standard: "Pausenregel zurückgesetzt",
  pausenregel_stufe_entfernt: "Pausenstufe entfernt",
  pausenregel_stufe_hinzugefuegt: "Pausenstufe hinzugefügt",
  steuerklasse_geaendert: "Steuerklasse geändert", datev_personalnr_geaendert: "DATEV-Personalnummer geändert", plan_name_zugeordnet: "Name im Plan zugeordnet",
  vertragsart_geaendert: "Vertragsart geändert", vertragsverlauf_nachgetragen: "Vertragsverlauf nachgetragen", urlaubkuerzung_entschieden: "Kürzung des Urlaubsanspruchs entschieden", urlaubkuerzung_zurueckgenommen: "Entscheidung zur Urlaubskürzung zurückgenommen",   // D1 (13.11) : lohn/vertragVerlaufNachtrag.js, sous lohn:vertrag_verlauf_nachtrag · B5 (13.11, demandé par M3.paiea39, posé au 41 par VERLAUF) : lohn/urlaubKuerzungRepository.js, sous lohn:urlaub_kuerzung_entscheidung
  verwaister_stundenlohn_entfernt: "Verwaister Stundenlohn entfernt",
  zuschlag_regel_geaendert: "Zuschlagsregel geändert", liste_eingelesen: "Liste „Fehlende Daten“ übernommen", liste_wert_geaendert: "Wert aus der Liste „Fehlende Daten“ übernommen", liste_zurueckgenommen: "Liste „Fehlende Daten“ zurückgenommen", baustelle_liste_eingetragen: "Adresse der Baustelle aus der Liste übernommen",
  zuschlag_regel_geloescht: "Zuschlagsregel gelöscht",
  zuschlag_regel_hinzugefuegt: "Zuschlagsregel hinzugefügt",

  // ----------------------------------------------------------
  //  03.09.2026 (15 h 30) — L'ONGLET KONDITIONEN DU MODULE SUIT.
  //
  //  La finition de 14 h n'avait repris que `legacy/App.jsx`. Mais l'onglet
  //  Konditionen (`lohn/components/LohnBereich.jsx`, n°226) écrivait les
  //  MÊMES actes sous l'ORTHOGRAPHE À ESPACE : cocher une Zuschlag-Regel y
  //  donnait « zuschlag-regel geaendert » quand le même geste, côté legacy,
  //  donne déjà `zuschlag_regel_geaendert`. Un acte, deux clés — donc deux
  //  lignes qu'aucun filtre d'écran ne rassemble.
  //
  //  Les cinq codes ci-dessous sont ceux que le souligné fait NAÎTRE (les
  //  trois autres — zuschlag_regel_geaendert, pausenregel_stufe_entfernt,
  //  pausenregel_stufe_hinzugefuegt — existaient déjà : le module les
  //  RÉUTILISE, il n'en crée pas de doublons). Les formes à espace restent
  //  au-dessus, marquées historiques : le Verlauf de production en porte
  //  depuis le 17.08.
  // ----------------------------------------------------------
  absenz_regel_geaendert: "Abwesenheitsregel geändert", urlaubsentgelt_geaendert: "Urlaubsentgelt-Regel geändert", up_regel_ab_geaendert: "UP-Regel-Stichtag geändert",
  absenz_regeln_standard: "Abwesenheitsregeln zurückgesetzt", azk_auszahlung_geaendert: "AZK-Auszahlungsregel geändert", arbeitgeberanteil_geaendert: "Arbeitgeberanteile geändert", vma_aussendienst_geaendert: "VMA-Satz Außendienst geändert", azk_modus_geaendert: "AZK-Aufbau je Mitarbeiter geändert", aussendienst_markiert: "Außendienst-Tag markiert", feiertag_liste_geaendert: "Feiertage geändert",   // B-13 (K1E-17) : Abbau bezahlt / Aufbau ausgezahlt / gilt ab
  lohn_regel_geaendert: "Lohnregel geändert",
  nachweis_satz_geaendert: "Nachweissatz geändert",
  pausenregel_geaendert: "Pausenregel geändert",
  // ----------------------------------------------------------
  //  05.09.2026 · BEFUND LNS-005 — LE RÉGIME DU VERPFLEGUNGSMEHRAUFWAND.
  //  Le geste par lequel 14,00 € par jour et par homme se mettent à être
  //  VERSÉS (Lohnart 1005) — ou cessent de l'être et redeviennent une simple
  //  mention du Stundenzettel. `lohn/repository.js#vmaRegelSetzen` l'émet,
  //  avec l'ancien régime et le nouveau en toutes lettres.
  // ----------------------------------------------------------
  vma_regel_geaendert: "VMA-Regel geändert",
  // ----------------------------------------------------------
  //  30.09.2026 · MISSION E2 (Wortlaut 219) — LE PRIX DE L'HEURE, DATÉ.
  //  Le geste par lequel un Grundlohn, un taux fixe par fonction ou un
  //  Funktions-Zusatz individuel change À PARTIR D'UN JOUR, et celui par
  //  lequel on reprend cette version. `lohn/repository.js` les émet, avec
  //  l'ancienne ligne et la nouvelle en toutes lettres.
  // ----------------------------------------------------------
  lohn_kondition_gesetzt: "Kondition gesetzt",
  lohn_kondition_zurueckgenommen: "Kondition zurückgenommen",
  // La forme à espace du Nachweissatz n'avait aucun libellé : elle n'est émise
  // que par un `spur(…)`, porte que le balayage ne voit pas. Elle en a un.
  "nachweis-satz geaendert": "Nachweissatz geändert",

  // ----------------------------------------------------------
  //  03.09.2026 (16 h) — LA PORTE QUE LE BALAYAGE NE LISAIT PAS.
  //
  //  `spur(clé, "code", ref)` et `pauseSpur(…)` — le couple focus/blur des
  //  champs à frappe libre — n'étaient PAS scannés. Sept codes de `App.jsx`
  //  passaient donc sous le banc, tous à espaces, et SIX n'avaient aucun
  //  libellé : à l'écran Verlauf, les portes de paie les plus fréquentes
  //  (Grundlohn, fester Stundensatz, Funktions-Zusatz, Vertragsvolumen)
  //  retombaient sur le repli brut, hors tt(). C'est le défaut K-1676 lui-même,
  //  resté vivant là où il coûtait le plus cher.
  //
  //  Les cinq clés soulignées sont les nouvelles ; les formes à espace
  //  restent, marquées historiques (le journal de production en porte).
  //
  //  03.09.2026 (17 h) — L'EXCEPTION EST LEVÉE. « grundlohn geaendert » et
  //  « fester stundensatz geaendert » étaient encore ÉMIS par l'onglet
  //  Konditionen (`lohn/components/LohnBereich.jsx` l.1154 / 1157), hors de la
  //  main de l'agent de 16 h : LE MÊME ACTE PARTAIT SOUS DEUX CLÉS selon
  //  l'écran, et le filtre du Verlauf le coupait en deux. L'onglet est passé au
  //  souligné ; les deux formes à espace rejoignent donc AKTION_HISTORISCH,
  //  comme la clause ⑨ de K-1676 l'exige (un mort déclaré, un historique qui
  //  ne ressuscite pas).
  // ----------------------------------------------------------
  fester_stundensatz_geaendert: "Fester Stundensatz geändert",
  funktions_zusatz_ausgangswert_geaendert: "Funktions-Zusatz (Ausgangswert) geändert",
  funktions_zusatz_geaendert: "Funktions-Zusatz geändert",
  grundlohn_geaendert: "Grundlohn geändert",
  vertragsvolumen_geaendert: "Vertragsvolumen geändert",
  // Les formes à espace de ces mêmes actes (encore lues, plus toutes émises).
  "fester stundensatz geaendert": "Fester Stundensatz geändert",
  "funktions-zusatz (ausgangswert) geaendert": "Funktions-Zusatz (Ausgangswert) geändert",
  "funktions-zusatz geaendert": "Funktions-Zusatz geändert",
  "grundlohn geaendert": "Grundlohn geändert",
  "pausenregel geaendert": "Pausenregel geändert",
  "vertragsvolumen geaendert": "Vertragsvolumen geändert",

  // ----------------------------------------------------------
  //  03.09.2026 (17 h) — LE JOURNAL QUI S'ÉCRIT LUI-MÊME N'AVAIT PAS DE NOM.
  //
  //  `src/lib/verlauf.js` l.151-154 pose une entrée SANS passer par
  //  `logEreignis` — et c'est voulu : `logEreignis` s'exécute déjà dans
  //  `sSeriell`, un appel récursif se bloquerait sur son propre verrou. Le
  //  franchissement du seuil d'archive est donc écrit à la main, dans la même
  //  passe. Conséquence : ce code échappait au balayage de K-1676 (qui lit
  //  `logEreignis` / `spure` / `journal` / `spur`), il n'avait AUCUN libellé,
  //  et l'écran Verlauf le rendait par le repli brut — « verlauf archiv
  //  grenze ueberschritten », hors tt(), pour les six langues. Le seul acte
  //  dont l'auteur est la maison elle-même était le seul illisible.
  // ----------------------------------------------------------
  verlauf_archiv_grenze_ueberschritten: "Archivgrenze des Verlaufs überschritten",

  // ----------------------------------------------------------
  //  04.09.2026 (04 h 40), RONDE 7 — LES CODES DES PORTES DE RETOUR.
  //
  //  La ronde 7 a construit, dans dix modules à la fois, les chemins que
  //  l'audit ENTSCHEIDUNGEN-OHNE-RÜCKWEG réclamait : une corbeille au lieu
  //  d'un `filter` sec, une décision qui se révise avec motif, un mois qui se
  //  rouvre. Chacun de ces gestes émet un code d'action NEUF — et un code
  //  sans libellé sort par le repli brut, hors tt(), dans les six langues
  //  (c'est le défaut K-1676 lui-même). Ils sont ramassés ICI, en une passe,
  //  APRÈS que les constructeurs ont posé leurs portes : c'est la règle du
  //  territoire « app-jsx », qui tient cette table.
  //
  //  Ordre alphabétique, comme le reste — et RIEN qui ne soit pas émis : la
  //  clause ⑨ du banc refuse un libellé pour un code que le dépôt n'écrit
  //  plus (elle rougit aussi bien sur le mort non déclaré que sur
  //  l'historique ressuscité).
  // ----------------------------------------------------------
  anschlag_erstellt: "Aushang erstellt",
  anschlag_geaendert: "Aushang geändert",
  // 05.09 — S35 (régime documentaire) et S68 (demande au porteur) : les deux
  // codes sont nés dans la nuit des 100 scénarios, K-1676 ② les a réclamés.
  dokumentregel_geaendert: "Dokumentregel geändert",
  unterlage_angefordert: "Unterlage angefordert",
  // 12.10.2026 · n°483 — la Verwaltung réclame une pièce depuis ses radars
  // et son Unterlagenkasten (constat VT2609 n°12). Le code naît avec son
  // libellé : K-1676 ② l'a réclamé le soir même, et il avait raison.
  dokument_angefordert: "Dokument angefordert",
  anforderung_erfuellt: "Anforderung erfüllt",   // Z1 Q2 6.V2 (13.12) : la pièce reçue ferme la demande (Verwaltung / Datencenter)
  // 30.09.2026 — F2, update 13 du concept (Wortlaut 219) : la décision
  // d'Unterkunft s'enregistre, se reprend avec son motif, et ses seuils de la
  // clause 224 se règlent. Trois codes, trois libellés, cinq langues : sans
  // eux, l'écran Verlauf retomberait sur l'allemand bricolé (K-1676).
  mitgeteilt: "Unterkunft dem Mitarbeiter mitgeteilt", unterkunft_entscheidung_festgehalten: "Unterkunft-Entscheidung festgehalten", unterkunft_wiederhergestellt: "Unterkunft wiederhergestellt",
  unterkunft_entscheidung_zurueckgenommen: "Unterkunft-Entscheidung zurückgenommen",
  unterkunft_entscheidung_regeln_geaendert: "Unterkunft-Entscheidungsregeln geändert",
  // 30.09.2026 · Wortlaut 269 §3 et 271 (fenêtre « Module Unterkunft et
  // Tankgeld ») : le candidat à la main, le retour de fin de séjour, les
  // étapes jusqu'à la réservation. Libellés posés le 01.10 (banc k1676 ②).
  unterkunft_kandidat_angelegt: "Unterkunft-Kandidat angelegt",
  unterkunft_kandidat_entfernt: "Unterkunft-Kandidat entfernt", kaution_zurueckgenommen: "Kaution-Buchung zurückgenommen", schluessel_ausgegeben: "Schlüssel ausgegeben", schluessel_zurueck: "Schlüssel zurückgegeben",   // T10 (13.11) : unterkunft/kautionSchluessel.js (k1676 ②)
  unterkunft_rueckblick_gesetzt: "Unterkunft-Rückblick festgehalten",
  unterkunft_schritt_gesetzt: "Unterkunft-Schritt gesetzt",
  // 24.10.2026 · la marque que l'Einsatzleiter pose sur un couple (personne,
  // chantier) depuis elMarke.js. Le nom suit le patron de ses voisins ci-dessus,
  // « Unterkunft-<Nomen> <Partizip> » : pas « Recht », qui designe ailleurs dans
  // l'app un droit d'ecriture et se lirait de travers dans le journal.
  unterkunft_el_marke_gesetzt: "Unterkunft-EL-Marke gesetzt",
  unterkunft_el_marke_entfernt: "Unterkunft-EL-Marke entfernt",
  antrag_wiederhergestellt: "Antrag wiederhergestellt",
  papierkorb_wiederhergestellt: "Aus dem Papierkorb wiederhergestellt",
  papierkorb_endgueltig_geloescht: "Aus dem Papierkorb endgültig gelöscht",   // QCM K12.8b (Inhaber 30.10.2026) : der ausdrückliche Griff des Administrators
  belegverlust_zurueckgenommen: "Belegverlust zurückgenommen",
  bewegung_storniert: "Kraftstoff-Buchung storniert",   // BA-05 · AB-98 (M2.audit-flotte ; libellé posé par VERLAUF, 14.11.2026) — LE LIBELLÉ NOMMAIT LE MAUVAIS MODULE. MESURÉ : `bewegung_storniert` n'a qu'UN émetteur dans tout le dépôt, modules/kraftstoff/repository.js:2314 (`kraftstoffRepository.bewegungStornieren`, domaene "kraftstoff") — aucun code du matériel ne l'émet (le matériel a les siens, `material_verbrauch_zurueckgenommen` et compagnie). La reprise d'une dette carburant se lisait donc « Materialbewegung storniert » : un geste du compte Kraftstoff rangé sous le nom d'un autre module. « Buchung » est le mot que la porte elle-même dit à l'écran (« Diese Buchung ist bereits storniert »). Banc : kraftstoff/__tests__/ba05-ab98-verlauf-label.test.js
  buero_bearbeitet: "Büro-Eintrag bearbeitet",
  buero_wiederhergestellt: "Büro-Eintrag wiederhergestellt",
  dashboards_zurueckgesetzt: "Dashboards zurückgesetzt",
  datei_wiederhergestellt: "Datei wiederhergestellt",
  dokument_wiederhergestellt: "Dokument wiederhergestellt",
  entscheidung_korrigiert: "Entscheidung korrigiert",
  foto_wiederhergestellt: "Foto wiederhergestellt",
  kosten_wiederhergestellt: "Kostenposition wiederhergestellt",
  kosten_zuordnungen_zurueckgesetzt: "Kostenzuordnungen zurückgesetzt",
  ln_zeitraum_aufgehoben: "LN-Zeitraum aufgehoben",
  notification_ablehnung_grund_korrigiert: "Ablehnungsgrund der Benachrichtigung korrigiert",
  notifications_lesemarkierung_zurueckgenommen: "Lesemarkierung zurückgenommen",
  pruefung_wieder_geoeffnet: "Prüfung wieder geöffnet",
  psa_lieferung_storniert: "PSA-Lieferung zurückgenommen",
  rechnung_zeitraum_gesetzt: "Rechnungszeitraum gesetzt",
  rechnung_zeitraum_zurueckgesetzt: "Rechnungszeitraum zurückgesetzt",
  rueckgabe_neu_entschieden: "Rückgabe neu entschieden",
  rueckzahlung_wieder_geoeffnet: "Rückzahlung wieder geöffnet",
  schulung_wiederhergestellt: "Schulung wiederhergestellt",
  tausch_kollege_antwort_zurueckgenommen: "Antwort des Kollegen zum Tausch zurückgenommen",
  urlaub_uebertrag_verfall_aufgehoben: "Verfall des Urlaubsübertrags aufgehoben",
  vertrag_wieder_geoeffnet: "Vertrag wieder geöffnet",
  wirtschaftregeln_zurueckgesetzt: "Wirtschaftsregeln zurückgesetzt",
  zahlung_korrigiert: "Zahlung korrigiert",
  // ------------------------------------------------------------
  //  04.09.2026, RONDE ABC — les portes bâties ce jour émettent dix-huit codes
  //  de plus. Le balayage (clause ② de K-1676) les voit dès qu'ils sont écrits ;
  //  sans libellé, ils sortiraient en allemand bricolé (« bewegung menge
  //  korrigiert ») et HORS tt(), donc illisibles dans les cinq autres langues.
  //  L'écran qui prouve « qui a fait quoi » doit dire le QUOI dans la langue
  //  de celui qui lit. Ordre alphabétique, comme le reste de la table.
  // ------------------------------------------------------------
  annahme_korrigiert: "Annahme korrigiert",
  ausgabe_storno_aufgehoben: "Storno der Ausgabe aufgehoben",
  ausstand_nachsenden_abgebrochen: "Nachsenden der Warteschlange abgebrochen",
  backup_erstellt: "Sicherung erstellt",
  // C1 (décision du 04.09) : le lit doublement occupé est un AVERTISSEMENT
  // journalisé, jamais un blocage — la règle 15 tient.
  bett_doppelt_belegt: "Bett doppelt belegt (Hinweis)",
  bewegung_menge_korrigiert: "Menge der Bewegung korrigiert",
  checkin_korrigiert: "Check-in korrigiert",
  dokumenttyp_wiederhergestellt: "Dokumenttyp wiederhergestellt",
  // « Ich komme » n'est plus terminal : la reprise porte son motif.
  empfang_zurueckgezogen: "Zusage zur Fahrgemeinschaft zurückgezogen",
  // 11.09.2026 · VT2609 : le refus d'un passager (« Kann nicht mitfahren ») a sa porte et son mot.
  mitfahrt_abgesagt: "Mitfahrt abgesagt — Fahrgemeinschaft zu überarbeiten",
  fahrt_wiederhergestellt: "Fahrt wiederhergestellt", vorschlag_wiederhergestellt: "Vorschlag wiederhergestellt",
  fahrzeug_protokoll_widerrufen: "Fahrzeug-Protokoll widerrufen", fahrzeug_protokoll_wieder_gueltig: "Fahrzeug-Protokoll wieder gültig",
  kosten_zuordnungen_entschieden: "Kosten-Zuordnungen entschieden",
  ln_entkoppelt: "Leistungsnachweis entkoppelt",
  material_schaden: "Material beschädigt gemeldet",
  // 01.10.2026 · S4 (Wortlaut 268 §5) — « NICHT ERHALTEN » : le manque dit
  // depuis la voie, et son retrait. Le premier ouvre une tâche chez la
  // Materialverwaltung ; le second la retire avec son motif. Sans libellé,
  // l'écran qui prouve « qui a fait quoi » redirait le QUOI en allemand
  // bricolé (K-1676).
  material_nicht_erhalten_gemeldet: "Material nicht erhalten gemeldet",
  material_nicht_erhalten_zurueckgezogen: "Meldung „Material nicht erhalten“ zurückgezogen", material_nicht_erhalten_wieder_offen: "Meldung „Material nicht erhalten“ wieder offen",
  // 30.09.2026 · F1 (update 12, Wortlaut 219) — LE FAIT CONFIRMÉ, ET SON
  // RETRAIT. Ces deux codes-là ne sont pas des détails de journal : ce sont
  // les seuls qui disent qu'un matériel a SERVI. L'IST de la Checkliste et la
  // remarque du Leistungsnachweis les lisent ; sans libellé, l'écran qui
  // prouve « qui a fait quoi » redirait le QUOI en allemand bricolé (K-1676).
  material_verbrauch_erfasst: "Verbrauch bestätigt",
  material_verbrauch_zurueckgenommen: "Bestätigter Verbrauch zurückgenommen", material_verbrauch_wieder_gueltig: "Bestätigter Verbrauch wieder gültig",
  // 01.10.2026 · DÉCISION 38 — la colonne du catalogue qui décide si un
  // Verbrauch solde ce qui est dehors. Elle déplace le compte « draußen » de
  // chantiers réels : le Verlauf doit dire QUOI en clair (K-1676).
  material_verbrauchsart_gesetzt: "Verbrauchsart eines Artikels festgelegt", material_name_zugeordnet: "Name aus der Planung einem Artikel zugeordnet", material_zuordnung_geloest: "Zuordnung eines Namens aus der Planung gelöst",   // hotfix:lager_zuordnen_1215
  material_miete_angelegt: "Mietmaterial erfasst", material_miete_geaendert: "Mietvorgang geändert", material_miete_rueckgabe_bestaetigt: "Rückgabe des Mietmaterials bestätigt", material_miete_rueckgabe_zurueckgenommen: "Rückgabe des Mietmaterials zurückgenommen", material_miete_storniert: "Mietvorgang storniert", material_miete_archiviert: "Mietvorgang archiviert", material_miete_wiederhergestellt: "Mietvorgang wiederhergestellt", wochen_begruendung_gespeichert: "Wochenbegründung gespeichert", ausgabe_klassiert: "Ausgabe eingeordnet",   // 10.11.2026 · Mietmaterial ; 32b : kraftstoff (HOTFIX-FLOTTE K-PROGNOSE)
  material_verlust: "Material als verloren gemeldet", material_verlust_nachtraeglich: "Material nachträglich als verloren gemeldet", material_verlust_storniert: "Nachträglichen Materialverlust storniert", material_verlust_wieder_gueltig: "Nachträglicher Materialverlust wieder gültig", material_verlust_ma_wieder_offen: "Verlustmeldung wieder offen", material_baustellen_qr_wieder_gueltig: "Ausgabe-QR der Baustelle wieder gültig", material_defekt_erledigt: "Defektes Material erledigt (repariert oder verschrottet)", doppelbeleg_abgelehnt: "Doppelter Tankbeleg abgewiesen", doppelbeleg_freigegeben: "Zweiten Tankbeleg freigegeben", doppelbeleg_verworfen: "Doppelten Tankbeleg bestätigt abgewiesen",   // 27.10.2026 : audit Material n°12
  // 01.10.2026 · S7 — « Machbarkeit prüfen » : la variante tracée au projet.
  machbarkeit_variante_gespeichert: "Machbarkeit: Variante gespeichert",
  machbarkeit_variante_angenommen: "Machbarkeit: Auftrag unter Bedingungen angenommen",
  machbarkeit_variante_verworfen: "Machbarkeit: Variante verworfen",
  // S98 (05.09.2026) — la relance 168 h a sa RÉPONSE : « oui, encore
  // d'actualité ». Elle ne clôt aucun séjour (règle 15) ; elle repousse
  // l'échéance de la prochaine question, et cela se relit.
  nachfass_bestaetigt: "Belegung nachgefasst — weiterhin aktuell",
  psa_artikel_wiederhergestellt: "PSA-Artikel wiederhergestellt",
  psa_bestellung_wiederhergestellt: "PSA-Bestellung wiederhergestellt",
  puenktlichkeit_storniert: "Pünktlichkeitsnote storniert",
  tankbeleg_wiederhergestellt: "Tankbeleg wiederhergestellt",
  zuordnung_wieder_geoeffnet: "Zuordnung wieder geöffnet",
  // ------------------------------------------------------------
  //  29.09.2026 · UPDATE 17, CLAUSE 226 — LES HUIT ACTES DU ZEITBEFUND.
  //
  //  La saisie des heures avait jusqu'ici DEUX codes pour quatre magasins :
  //  `durchfuehrung_*` (le constat) et `praesenz_sakra_gemeldet` (le pointage
  //  du téléphone). La présence qualifiée, les heures réelles, les absences
  //  saisies au bureau, les corrections et la reprise des heures du plan
  //  n'avaient AUCUN nom au journal — donc aucune ligne, ou une ligne sous le
  //  nom d'un autre geste.
  //
  //  Chacun de ces huit codes est émis par `modules/zeitbefund/repository.js`,
  //  et le banc K-1676 le vérifie en balayant le dépôt : un libellé sans
  //  émetteur est un code mort, un émetteur sans libellé est de l'allemand
  //  bricolé hors tt() dans les six langues.
  //
  //  `zeitbefund_korrigiert_nach_abschluss` porte son propre nom — §5.2 : une
  //  correction sur un mois clos ne se noie pas dans les corrections
  //  ordinaires, elle dit ce qu'elle fait bouger.
  // ------------------------------------------------------------
  zeitbefund_gemeldet: "Anwesenheit vom Team gemeldet",
  zeitbefund_qualifiziert: "Anwesenheit qualifiziert",
  zeitbefund_ist_gesetzt: "Ist-Zeiten erfasst",
  zeitbefund_abwesenheit: "Abwesenheit eingetragen",
  zeitbefund_korrigiert: "Zeitbefund korrigiert",
  zeitbefund_korrigiert_nach_abschluss: "Zeitbefund nach Monatsabschluss korrigiert", zeitbefund_korrigiert_monat_unlesbar: "Zeitbefund korrigiert — Monatsabschluss nicht lesbar, wie geschlossen behandelt",   // H3 · tour 3 : un mois que rien ne dit clos ne se dit pas « nach Monatsabschluss »
  zeitbefund_korrektur_gesehen: "Korrektur als gesehen markiert",
  // 30.09.2026 · update 16 (clauses 222 et 223) — le décompte du Lohn-Manager.
  // Pas de code « nach_abschluss » ici, et c'est la règle : un mois clos
  // REFUSE le décompte (repository.js, `ABRECHNUNG_NACH_ABSCHLUSS`). Un
  // libellé pour un geste impossible laisserait croire qu'il arrive.
  zeitbefund_abgerechnet: "Stunden vom Lohn-Manager abgerechnet",
  zeitbefund_abrechnung_zurueck: "Abrechnung der Stunden zurückgenommen",
  // 01.10.2026 · DÉCISION 40 — le décompte refuse toujours un mois clos ; le
  // NACHTRAG est une seconde porte, réservée à la Geschäftsführung, et il a
  // SA marque au Verlauf : il ne se noie pas parmi les décomptes ordinaires.
  zeitbefund_nachtrag: "Nachtrag nach Monatsabschluss",
  zeitbefund_nach_plan: "Planzeiten als Ist übernommen",
  // 29.09 (Gate Sweep, après la fusion Z1) : la trace du constat posé par le
  // Zeitbefund, et les trois chemins de retour que les portes doivent.
  zeitbefund_durchfuehrung: "Durchführung im Zeitbefund festgehalten",
  zeitbefund_qualifizierung_zurueck: "Qualifizierung der Anwesenheit zurückgenommen",
  zeitbefund_abwesenheit_zurueck: "Abwesenheit zurückgenommen",
  zeitbefund_nach_plan_zurueck: "Planzeiten als Ist zurückgenommen",
  // 17.11.2026 · P56 ZF-06 (zeitbefund/zf06Leser.js:23) : un trou du miroir des Ist-Zeiten, une entrée de Verlauf ; le balayage lit aussi le repli « zeitbefund » de la ligne domaene. Libellés passés par tt() comme les autres (K-1676 ②④).
  zf06_spiegel_luecke: "Zeitspiegel-Lücke erkannt",
  zeitbefund: "Zeitbefund",
  // ============================================================
  //  07.10.2026 · Wortlaut 374 et 375 — LES GESTES DU WOCHENPLAN EN LIGNES.
  //
  //  Sans libelle, le Verlauf retombe sur le repli brut — « tag dupliziert »,
  //  en allemand bricole, hors de tt() et donc hors des cinq langues.
  //  L ecran qui prouve QUI A FAIT QUOI doit dire le QUOI dans la langue du
  //  lecteur.
  //
  //  CES QUATRE CODES ETAIENT ECRITS DEUX FOIS, en tete de table et ici, par
  //  deux fenetres le meme jour, avec des mots DIFFERENTS. Un objet ne garde
  //  que la derniere valeur : les quatre libelles du haut etaient morts a la
  //  naissance, et personne ne pouvait le voir en lisant le haut de la table.
  //  C est le lint qui l a dit (no-dupe-keys). Les mots gardes sont CEUX QUI
  //  PARLAIENT DEJA a l ecran — changer un libelle en passant aurait fait
  //  bouger ce que Proprietaire lit, sans que ce soit le sujet.
  // ============================================================
  tag_dupliziert: "Tag dupliziert",
  tag_duplizieren_zurueck: "Duplizieren eines Tages zurückgenommen",
  // 14.10.2026 (Wortlaut 549) : le report d une modification d un jour du
  // Kasten vers d autres jours, et son annulation. L annulation ecrivait
  // « tag_duplizieren_zurueck » : la trace nommait un autre acte.
  aenderung_uebertragen: "Änderung übertragen",
  aenderung_uebertragen_zurueck: "Übertragung zurückgenommen",
  schichten_angelegt: "Schichten der Baustelle angelegt", posten_besetzt: "Offene Posten besetzt", posten_wieder_frei: "Besetzte Posten wieder freigegeben",
  sollbesetzung_gesetzt: "Sollbesetzung festgelegt",
  sollbesetzung_entfernt_zurueck: "Entfernen der Sollbesetzung rückgängig gemacht",   // T29 (12.11)
  woche_archiviert: "Woche archiviert",   // kraftstoff/repository.js
  zwilling_soll: "Sollwert im Zwilling gesetzt",   // Z1 (13.12) : zwillingRegler/stundenKetteLaden.js (étape 7, geste Soll) — banc k1676 ②
  zwilling_profil_traeger: "Träger eines Profils im Zwilling gewählt",   // t7 (13.12) : zwillingRegler/traeger.js (HF2, onglet Träger) — banc k1676 ②
  zwilling_vorhersage_festgehalten: "Vorhersage im Zwilling festgehalten",   // Z1 fusion (13.12) : zwillingRegler/verhalten/vorhersageRepository.js, geste festhalten de F5b — banc k1676 ②
  // 23.10.2026 · O1 — DEUX CODES QUE LE DEPOT EMETTAIT SANS LIBELLE, et le
  // journal les montrait donc en code nu (banc k1676 clause ②, rouge du
  // train 3). Ils ne sont PAS a leur place alphabetique : `aus_schicht_behalten`
  // irait pres de `aus_schicht_entfernt` (l.147), mais ce fichier est cite par
  // ligne (`aktionen.js:585`, banc n210) et inserer avant cette ligne la
  // perimerait. On ajoute donc en fin de table — REMPLACER JAMAIS INSERER.
  //
  // `aus_schicht_behalten` (App.jsx:22358) : a la SORTIE d un salarie, une
  // Schicht planifiee qui tombe dans un mois CLOS ne peut pas etre retiree —
  // elle est donc gardee, et `vorher`/`nachher` portent le meme nom. Le motif
  // du mois clos est deja dans `grund` : le libelle ne le repete pas.
  aus_schicht_behalten: "Beim Austritt in der Schicht behalten",
  // `plan_halb_gespeichert` (App.jsx:22534) : l ecriture du plan n a passe
  // QU EN PARTIE, et chaque Hinweis dit lequel. Le detail est dans `grund`.
  plan_halb_gespeichert: "Plan nur teilweise gespeichert",
  // `client_fehler` (diagnose/errorLog.js, LAUF 4 · sante-prod S2) : une erreur
  // de l'appareil, NETTOYÉE (sans stack ni donnée personnelle), remontée au
  // journal du serveur (domaene « system »). Le détail est dans `details`.
  client_fehler: "Fehler auf einem Gerät gemeldet",
  // A5 (23.12.2026, relevé de S5) : ces codes ne s'écrivent que dans des fonctions du serveur ; ils s'affichaient tels quels, sans mot allemand.
  abwesenheit_erfasst: "Abwesenheit im Büro erfasst", konto_verknuepft: "Konto mit der Person verknüpft", ln_mail_versendet: "Leistungsnachweis per E-Mail gesendet",
  profile_ausgetreten: "Konto nach dem Austritt gesperrt", sicherheitsrisiko_gemeldet: "Sicherheitsrisiko gemeldet",
  aufbewahrung_purge: "Alte Einträge nach der Aufbewahrungsfrist gelöscht", notifications_gelesen_purge: "Alte gelesene Meldungen gelöscht", v2_lesejournal_purge: "Altes Lesejournal gelöscht",
  antraege_umbenannt: "Name in den Anträgen angepasst", sonstige_antraege_umbenannt: "Name in den sonstigen Anträgen angepasst",
  // `erneut_abgelehnt` (fahrgemeinschaft/repository.js · rejeuErledigt, rev F2
  // du 11.11.2026) : le MÊME équipage, déjà « Abgelehnt », est refusé une
  // seconde fois avec un AUTRE motif. La pièce refusée reste unique ; le motif
  // neuf est dans `grund`, la pièce dans `ref`. Sœur de `abgelehnt` (l.33).
  erneut_abgelehnt: "Erneut abgelehnt",
};

/** S2 · Texte (23.12.2026) : codes écrits par le SERVEUR (migrations) ou par une constante, que le balayage des littéraux (K-1676) ne voit pas.
 *  Ils se lisaient bruts au journal. */
const AKTION_ANDERSWO = {
  // JUMEAU-1 (25.12.2026) : écrits par le repository des confirmations et du plan ; ils se lisaient « Schicht: bestaetigt » au Verlauf et dans la bande « Live ». Les mots de la ville (direkt/teile/verlauf.js, ERSATZ)
  schicht_bestaetigt: "Schicht bestätigt", schicht_abgelehnt: "Schicht abgelehnt", schicht_pendeln: "Schicht beantwortet: pendelt", schaden_gemeldet: "Schaden gemeldet", plan_woche_ersetzt: "Woche im Plan ersetzt", plan_material_zugeordnet: "Material im Plan zugeordnet",
  // Z1 (25.12.2026, 20261224021100) : was der Server von selbst tut, mit der Anzahl
  server_hinweise: "Hinweise vom Server verschickt", server_auftraege: "Aufträge des Zwillings vom Server bewegt", server_papierkorb: "Papierkorb nach der Frist geleert", server_sicherung: "Sicherung erstellt",
  baustelle_archiviert: "Baustelle ins Archiv gelegt", baustelle_zurueckgeholt: "Baustelle aus dem Archiv geholt",
  zwilling_band_gehandelt: "Im Zwilling gehandelt",
  zwilling_band_rueckgaengig: "Handlung im Zwilling rückgängig gemacht",
  arbzg_ausnahme: "Arbeitszeit: Ausnahme eingetragen",
  arbzg_regelung: "Arbeitszeit: Regelung geändert",
  vertrag_kontingent_freigabe: "Über das Vertragskontingent freigegeben",
  vertrag_kontingent_freigabe_zurueck: "Freigabe über das Vertragskontingent zurückgenommen",
  vertrag_kontingent_regelung: "Regelung zum Vertragskontingent geändert",
  ausstand_automatisch_beiseitegelegt: "Wartende Eingabe automatisch beiseitegelegt",
  ausstand_automatisch_zusammengefuehrt: "Wartende Eingabe automatisch zusammengeführt",
  ausstand_schleife_gestoppt: "Wiederholtes Senden gestoppt",
  ausstand_spur_zu_gross: "Wartende Eingabe zu groß — geparkt",
  arbeitsunfall_gemeldet: "Arbeitsunfall gemeldet",
  bestaetigung_verweigert: "Bestätigung verweigert",
  material_baustellen_qr_erzeugt: "Baustellen-QR erzeugt",
  material_baustellen_qr_entzogen: "Baustellen-QR entzogen",
  konto_mit_akte_verknuepft: "Konto mit Mitarbeiterakte verknüpft",
};

/** 03.09.2026 (14 h) — les clés HISTORIQUES : plus aucun écran ne les émet,
 *  le journal de production en porte. `aktionLabel` doit les rendre lisibles
 *  aussi longtemps que ces lignes existent, c.-à-d. toujours.
 *
 *  03.09.2026 (16 h) — cette liste n'est plus un simple pense-bête : la clause
 *  ⑨ de K-1676 la compare à l'IDENTIQUE à l'ensemble des codes morts rendus
 *  par le balayage. Plus de plafond en dur (« au plus dix ») : un code qui
 *  meurt sans être déclaré ici fait rougir le banc, et un historique qui
 *  revit aussi. La dette est nommée, pas comptée. */
export const AKTION_HISTORISCH = [
  // A5 (23.12.2026) : écrits par des fonctions du serveur seulement ; aucun code de l'app ne les émet, le journal en porte.
  "abwesenheit_erfasst", "konto_verknuepft", "ln_mail_versendet", "profile_ausgetreten", "sicherheitsrisiko_gemeldet",
  "psa_bestaetigt", "psa_bestaetigung_zurueckgenommen",   // JUMEAU-1 (25.12) : 20261224022800
  "aufbewahrung_purge", "notifications_gelesen_purge", "v2_lesejournal_purge", "antraege_umbenannt", "sonstige_antraege_umbenannt",
  // 03.09.2026 (15 h 30) — les six de l'onglet Konditionen (LohnBereich.jsx).
  // Plus émises depuis le passage au souligné ; le journal du 17.08 en porte.
  "absenz-regel geaendert",
  "absenz-regeln standard",
  "lohn-regel geaendert",
  "nachweis-satz geaendert",
  "pausenregel stufe entfernt",
  "pausenregel stufe hinzugefuegt",
  "feiertag entfernt",
  "feiertag hinzugefuegt",
  "pausenregel standard",
  "steuerklasse geaendert",
  "vertragsart geaendert",
  "verwaister stundenlohn entfernt",
  "zuschlag-regel geloescht",
  "zuschlag-regel hinzugefuegt",

  // 03.09.2026 (16 h) — les formes à espace que `spur(…)` / `pauseSpur(…)`
  // de `legacy/App.jsx` émettaient encore, invisibles au balayage jusqu'ici.
  //
  // 03.09.2026 (17 h) — les DEUX DERNIÈRES entrent : l'onglet Konditionen
  // (`lohn/components/LohnBereich.jsx`) était le seul écran à garder
  // l'orthographe à espace de ces deux actes de paie, et il écrivait donc le
  // MÊME acte que les Stammdaten sous une autre clé. Il est passé au
  // souligné ; ces deux formes ne sont plus émises nulle part.
  "fester stundensatz geaendert",
  "grundlohn geaendert",
  "funktions-zusatz (ausgangswert) geaendert",
  "funktions-zusatz geaendert",
  "pausenregel geaendert",
  "vertragsvolumen geaendert",
  "zuschlag-regel geaendert",
];

/** Les familles DYNAMIQUES : le code est `préfixe + donnée`. On nomme le
 *  préfixe ; le suffixe, lui, vient du magasin et se lit tel quel.
 *  L'ordre compte : le plus long préfixe gagne (`dokumenttyp_` avant
 *  `dokument_` — ici sans objet, mais la règle vaut pour la suite). */
export const AKTION_PRAEFIX = {
  antrag_: "Antrag", material_miete_: "Mietmaterial",   // 32b : famille dynamique de material/repository.js (ternaires)
  material_verlust_ma_: "Materialverlust (Mitarbeiter)",   // material/repository.js
  datei_status_: "Dateistatus",
  dokument_: "Dokument",
  durchfuehrung_: "Durchführung",
  einsatz_freigabe_: "Einsatz-Freigabe",
  "export ": "Export",
  // 03.09.2026 — R22 : la famille `export_<art>` (LohnBereich l.131) n'avait
  // que la forme à espace ; `export_pdf` retombait donc sur le repli brut.
  export_: "Export",
  kontrolle_: "Kontrolle",
  korrektur_: "Korrektur",
  nachtrag_: "Nachtrag",
  praesenz_: "Präsenz",
  schicht_: "Schicht",
  tausch_kollege_: "Tausch mit Kollege", kaution_: "Kaution", protokoll_: "Unterkunftsprotokoll",   // T10 (13.11) : familles de unterkunft/kautionSchluessel.js, kaution_<art> et protokoll_<art> (k1676 ⑥)
  tankbeleg_stellvertretend_: "Tankbeleg stellvertretend",   // M9 (01.12) : kraftstoff/belegStellvertretend.js + repository.js, suffixe hochladen/ersetzen/entfernen (hier : repli brut, k1676 ⑥)
};

/** Le repli d'avant K-1676, gardé mot pour mot : aucun code ne disparaît. */
export const aktionRepli = (a) => String(a == null ? "" : a).replace(/_/g, " ");

/** Le libellé d'un code, en trois temps — table exacte, famille, repli.
 *
 *  `uebersetzen` est tt() (injecté : ce module reste lisible sans React).
 *  Ne lève JAMAIS : le journal est append-only et porte des codes qu'aucune
 *  version actuelle n'émet plus.
 */
export function aktionLabel(code, uebersetzen) {
  const t = typeof uebersetzen === "function" ? uebersetzen : (x) => x;
  try {
    const c = String(code == null ? "" : code).trim();
    if (!c) return "";
    if (Object.prototype.hasOwnProperty.call(AKTION_LABEL, c)) return t(AKTION_LABEL[c]);
    if (Object.prototype.hasOwnProperty.call(AKTION_ANDERSWO, c)) return t(AKTION_ANDERSWO[c]);
    // Famille dynamique : le préfixe le plus long gagne.
    const pref = Object.keys(AKTION_PRAEFIX)
      .filter((p) => c.startsWith(p) && c.length > p.length)
      .sort((a, b) => b.length - a.length)[0];
    if (pref) {
      const rest = aktionRepli(c.slice(pref.length));
      return `${t(AKTION_PRAEFIX[pref])}: ${t(rest)}`;
    }
    return t(aktionRepli(c));
  } catch { return aktionRepli(code); }
}
