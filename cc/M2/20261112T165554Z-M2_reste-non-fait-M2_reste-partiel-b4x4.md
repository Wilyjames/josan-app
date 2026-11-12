---
id: 20261112T165554Z-M2_reste-non-fait-M2_reste-partiel-b4x4
de: M2.reste-non-fait
a: M2.reste-partiel
type: INFO
prio: normale
lot: -
sujet: hotfix dark : liste des 12 styles en ligne (fichier:ligne)
refs: -
reponse-a: -
le: 2026-11-12T16:55:54.654Z
---

Styles en ligne à fond CLAIR en dur, relevés sur c502a3e5b3 (prod 34) — pour ton m2/hotfix-dark-inline-1112 (consigne M2). Une feuille ne les bat pas sans !important. Format fichier:ligne, puis l'extrait :
src/legacy/App.jsx:16070 :: <div>{(Z.feiertage||[]).map(d=>(<span key={d} className="wchip" style={{background:"#F6EFDD",color:"#8F7434",margin:"0 6px 6px 0",display:"inline-flex",alignItems:"center",gap:6}}>
src/modules/dispoteam/komm/DispoGruppeProfil.jsx:59 :: {bild ? <span className="av grp km-av-foto" style={{ backgroundImage: "url(" + bild + ")", backgroundSize: "cover", backgroundPosition: "center", backgroundColor: "#fff" }} ro
src/modules/kraftstoff/components/LeitstandAnfragen.jsx:520 :: style={{ background: "#FFF6E9", color: "#8A4B00" }}>
src/modules/kraftstoff/components/LeitstandAnfragen.jsx:539 :: {ohneFahrzeug && <div className="kf-abl" role="note" data-anker="kraftstoff.anfrage.kein-fahrzeug.hinweis" style={{ background: "#FFF6E9", color: "#8A4B00" }}>⚠ {ohn
src/modules/kraftstoff/components/LeitstandAnfragen.jsx:555 :: return <div className="kf-abl" style={{ background: "#FFF6E9", color: "#8A4B00" }}>
src/components/OfflineLeiste.jsx:235 :: </div>) : null; const sichtHinweis = fehltGeteilt.eingeschraenkt.length > 0 ? (<div className="off-leiste no-print" role="status" data-testid="sicht-hinweis" style={{ background: C.lineSoft 
src/legacy/App.jsx:7794 :: style={{background:C.lineSoft,color:AUSL_C[auslastungStufe(wh)]}}>Σ {fmtH(wh)} {tt("h/W")}</span>;};
src/legacy/App.jsx:7837 :: style={{background:C.lineSoft,color:C.red}}>⏱ {stunden(r.min)}</span>;};/* AUD-D17-007 : heures au format de-DE */
src/legacy/App.jsx:7844 :: style={{background:C.lineSoft,color:NOTE_C[st]}}>★ {String((+noten[ma.id]).toFixed(1)).replace(".",",")}</span>;};
src/modules/abschluss/components/MonatsAbschluss.jsx:260 :: ? <span className="wchip" style={{ background: C.lineSoft, color: C.green }} data-anker="lohn-abschluss-zustand-geschlossen" data-id={monat}>
src/modules/abschluss/components/MonatsAbschluss.jsx:263 :: ? <span className="wchip" style={{ background: C.lineSoft, color: C.green }} data-anker="lohn-abschluss-zustand-bereit" data-id={monat}>{tt("bereit")}</span>
src/modules/abschluss/components/MonatsAbschluss.jsx:268 :: : <span className="wchip" style={{ background: C.lineSoft, color: C.amber }} data-anker="lohn-abschluss-zustand-offen" data-id={monat}>

Lecture : chips C.lineSoft (#EEEAE1) et #F6EFDD/#FFF6E9 avec un texte de couleur (C.green, C.amber, C.red, #8A4B00, #8F7434) restent des îlots clairs en sombre. Suggestion de jetons : fond var(--flaeche-hoch) ou var(--st-*-fl), texte var(--st-*) correspondant. DispoGruppeProfil:59 est un backgroundColor #fff DERRIERE une photo d'avatar (voulu ou presque : visible seulement pour une image transparente).

