# Plan — la SA/Sakra signe depuis sa Mappe (Wortlaut 260, concept §5 n°16) — 30.09 13h10

État : zones LNW/Kontrolle posées (376fbebb), FSG au registre, bench 17/17. AUCUN hôte ne passe encore
`onUnterschreiben`/`unterschriftPruefen` à DokumentAnsicht (ni Dispo ni MA). Dispo (PhaseCSchirme 568,
KontrolleVorbereiten 322, LnwVorbereitung) = fichiers de W5 → après la fusion de W5 (vérifier s'il l'a fait).

## Côté Mitarbeiter (mes fichiers, W5 n'y touche pas)
1. `src/lib/sakra-mappe.js`
   - imports : weekEinsaetze (woche.js), normDokument/aktuelleVersion (dokument/objekt.js), gabaritFuerDokument
     (dokument/gabarite.js), zonenVon/darfZoneUnterschreiben/unterschriftenStand (dokument/unterschrift.js),
     CHECKLISTE_VORLAGE (checkliste.js), KONTROLLE_VORLAGE_ID (kontrolle.js).
   - `einsaetzeDesDokuments(data, dok)` : semaine par `dok.baustelle` = "weekTag|bi", filtre block ; `zeitraum.tage`
     sinon von..bis (date du jour = isoDay(dayDate(w.monday, e.tag)) — weekEinsaetze n'a PAS de `datum`).
   - `dokumenteDerSchicht(data, e, dokumente, person)` : null → {gemessen:false} ; version courante par wurzel
     (aktuelleVersion) ; même Kasten ; jour dans tage ou zeitraum ; par doc {id, wurzel, vorlage, wort, version,
     zustand, zonen, unterschrieben, offen, fuerMich: ids des zones que CETTE personne peut signer
     (darfZoneUnterschreiben null ou code kunde_ohne_name), gabarit:bool}. Tri Checkliste, Kontrolle, LNW.
   - `vorlageWort(vorlage)` → "Checkliste" | "Kontrolle" | "Leistungsnachweis".
   - MAPPE_ABSCHNITTE : ajouter "dokumente" après "nachweis" ; ABSCHNITT_LABEL.dokumente = "Dokumente".
   - `sakraMappe(...)` : `dokumente: dokumenteDerSchicht(data, e, q.dokumente, q.person)`.
2. `src/components/SakraMappe.jsx` : section « Dokumente » après ⑦ ; ancres sakra-mappe-dokumente,
   sakra-mappe-dokument (data-dokument, data-vorlage), sakra-mappe-dokument-oeffnen (seulement si prop
   `onDokument` fonction — pas de geste mort), sakra-mappe-dokumente-leer, sakra-mappe-dokumente-stumm.
   Libellés : tt(d.wort), tt("Version") n, tt(d.zustand), « x/y unterschrieben » ; bouton btn-prim
   « Öffnen und unterschreiben » si fuerMich.length sinon btn-ghost « Öffnen ». Classes existantes seulement.
3. `src/components/MaDokument.jsx` (nouveau, hôte MA) : props {id, dokumente, data, person, nurLesen, toast,
   onOeffnen(id), onSchliessen}. dok = liste.find(id) ; kette = versionsKette ; gabarit = gabaritFuerDokument ;
   einsaetze = einsaetzeDesDokuments. DokumentAnsicht darfSchreiben={false} akteur={person.name}
   onAnsehen (messeDokumentPdf + dokumentPdfDatenUrl + pdfAnsehen → {...r, plan}) ; unterschriftPruefen /
   onUnterschreiben SEULEMENT si !nurLesen ; onUnterschreiben → dokumentAblage.unterschreiben(id, gabarit,
   {zone,bild,person,kundenName,einsaetze}) puis queryClient.invalidateQueries({queryKey:DOKUMENTE_QK}) ;
   onVersion=onOeffnen ; onSchliessen. Ancre ma-dokument (data-dokument). Sans gabarit : phrase + Zurück.
4. `src/legacy/App.jsx` MA (l. ~15167 function MA, mount SakraMappe l. ~15491) :
   `const MaDokument=faul(()=>import("../components/MaDokument.jsx"))` (faul de components/FaulerBildschirm.jsx) ;
   useQuery({queryKey:DOKUMENTE_QK, queryFn:()=>dokumentAblage.liste()}) → maDokumente (null si pas lu) ;
   const[maDokId,setMaDokId]=useState(null) ; person={name, maId: me?me.id:null, drole:"mitarbeiter"} ;
   SakraMappe mappe={sakraMappe(..., {dokumente:maDokumente, person})} onDokument={setMaDokId} ;
   {tab==="heute"&&maDokId&&<MaDokument … nurLesen={nurLesen} onOeffnen={setMaDokId} onSchliessen={()=>setMaDokId(null)}/>}
   (la Mappe se cache quand un document est ouvert).
5. i18n ×5 (script add-i18n2.mjs modèle) : "Öffnen und unterschreiben", "zu unterschreiben",
   "Für diese Schicht liegt kein Dokument vor.", "Dieses Dokument ist nicht mehr da.",
   "Für dieses Dokument ist keine Vorlage hinterlegt" (0 aujourd'hui !). Existent : Dokumente, Öffnen, Version,
   unterschrieben, Zurück, Entwurf, zu ergänzen, gesendet, zurück erhalten, abgelehnt, archiviert.
6. Registre : scripts/v10/register-schirme-p5.mjs — ancres sakra-mappe-* ajoutées à l'entrée sakra-mappe ; nouvel
   écran "ma-dokument" (datei src/components/MaDokument.jsx, profile mitarbeiter, porte depuis
   sakra-mappe-dokument-oeffnen, hôte src/legacy/App.jsx, ancre ma-dokument) ; régénérer le JSON
   (W5 le régénère aussi → conflit à régler en relançant le script après fusion).
7. Bancs : nouveau `src/lib/__tests__/wortlaut-260-die-sakra-unterschreibt-aus-ihrer-mappe.test.jsx`
   (pur + rendu SakraMappe + rendu MaDokument + lecture de source App.jsx) ; étendre d5-die-sakra-mappe
   (MAPPE_ABSCHNITTE à dix, stumm inclut "dokumente").
8. Vérifs : benches sakra/d5/dateien/phasec, eslint, schirme-nach-abbildung, i18n.*, design.klassen-existieren.
