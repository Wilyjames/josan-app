# REGLES-ECRAN-APP — annexe : chaque ligne candidate, avec son auteur (I162, 19.12.2026)

Produite par un scan statique de `src/**` (4422 sources, tests exclus) sur la tête d'essai `reprise/pose-1218-n-essai`
@ 9cceb27ef3. Les chemins de paie sont écartés **par leur nom avant toute lecture**. « Auteur » = `git blame`.
Une ligne **candidate** n'est pas forcément un défaut : le rapport `REGLES-ECRAN-APP.md` dit lesquelles sont affichées.

### R-select — 14 lignes

| Fichier:ligne | Auteur (blame) | Commit | Propriétaire | Marque | Extrait |
|---|---|---|---|---|---|
| `src/legacy/App.jsx:14657` | Wilfrid | d60514a01d | C1 | épinglé, paie, hors balayage (importe la paie) | {/* BOUTON ② — le <select> du statut. Grisé, il reste LISIBLE : |
| `src/modules/anschlaege/components/SchwarzesBrett.jsx:420` | Wilfrid | 035690e512 | C1 | — | {/* Le MÊME <select> que la création (l.97) : une |
| `src/modules/antraege/components/MaSonstigeAntraege.jsx:284` | Wilfrid | a8c75c6088 | C1 | paie, hors balayage (importe la paie) | {/* 06.09.2026 · DÉCISION 37 (S29) — LES DEUX <select> N'OFFRENT PLUS |
| `src/modules/datencenter/components/DatencenterView.jsx:769` | Wilfrid | 76bf327989 | C1 | paie, hors balayage (importe la paie) | ʼ<select>ʼ d'à côté pose un état d'un clic ; ici |
| `src/modules/dispoteam/komm/kommRahmen.css:343` | Claude | 38f6e29885 | C1 | — | <select> natif ; la pastille porte déjà le cadre — le bouton de la liste s'y fond (pas de  |
| `src/modules/ln/components/EintragKarte.jsx:121` | M9 | 37721526ef | C1 | — | <select> sans motif, sans trace, sans rôle). Le document redevient |
| `src/modules/ln/components/LnPostfach.jsx:725` | M2 | a12030d918 | C1 | — | Proprietaire, ce <select> ouvrait le panneau gris d Android |
| `src/modules/material/components/MaterialVerfolgung.jsx:241` | Wilfrid | 9cb280721f | C1 | zone interdite, paie, hors balayage (importe la paie), vue MA | Le ʼ<select>ʼ d'état prend ʼw-kurzʼ (20ch) plutôt que le ʼw-textʼ |
| `src/modules/statistik/components/KostenInventar.jsx:163` | Wilfrid | a8c75c6088 | C1 | — | ouvrir une seconde). Un ʼ<select>ʼ ne porte pas de ʼ::beforeʼ : il vit |
| `src/modules/verlauf/components/VerlaufView.jsx:438` | Wilfrid | b480667d31 | C1 | paie, hors balayage (importe la paie) | du DOM ne change pas (le premier <select> est toujours celui des |
| `src/styles.js:19320` | Wilfrid | 03dc258ad7 | C1 | — | Un <select> natif ouvre la liste du SYSTEME, que nulle feuille ne peut |
| `src/styles.js:19329` | Wilfrid | 809805e43a | C1 | — | <select> natif ne fait pas cela ; sa largeur par defaut est AUTO, il se |
| `src/styles.js:19348` | Wilfrid | 809805e43a | C1 | — | c est exactement ce que faisait le <select> natif. */ |
| `src/styles.js:19366` | Wilfrid | 809805e43a | C1 | — | (calc(6.5em + 24px)) a ete taille pour un <select> natif, dont la fleche |

### R-h (candidats statiques) — 186 lignes

| Fichier:ligne | Auteur (blame) | Commit | Propriétaire | Marque | Extrait |
|---|---|---|---|---|---|
| `src/components/MaSchichtInfo.jsx:84` | Wilfrid | db3cf60dda | C1 | vue MA | <div key={"h" + i} className={h.kritisch ? "ma-warn" : "mc-hinweis"}>{h.kritisch ? "⚠️" :  |
| `src/legacy/App.jsx:6303` | Wilfrid | 9cb280721f | C1 | épinglé, paie, hors balayage (importe la paie) | for(const m of motifs)warns.push({t:ʼArbeitszeit: ${nm} am ${tt(DAYS[d])} — ${m===">10h"?t |
| `src/legacy/App.jsx:6814` | Wilfrid | 718b5c9cfb | C1 | épinglé, paie, hors balayage (importe la paie) | onClick={e=>{e.stopPropagation();onSpuren(L.kopf.bi,["F","S","N"]);}}><span className="wm- |
| `src/legacy/App.jsx:7793` | M6 | d2f9b123a1 | C1 | épinglé, paie, hors balayage (importe la paie) | const sigma=<span className="wchip" title={ʼ${tt("Auslastung diese Woche")} — ${tt("Refere |
| `src/legacy/App.jsx:11148` | Claude | 70bdcc54d4 | C1 | épinglé, paie, hors balayage (importe la paie) | <div className="conf-pill" title={tt("Nur grün bestätigte Schichten zählen in die bestätig |
| `src/legacy/App.jsx:11828` | Wilfrid | 4aede49403 | C1 | épinglé, paie, hors balayage (importe la paie) | title={ʼ${korrekturText(k,tt)}${kp.aktiv?ʼ · ${kp.roh} h → ${kp.korrigiert} hʼ:""}ʼ}> |
| `src/legacy/App.jsx:11829` | Wilfrid | 4aede49403 | C1 | épinglé, paie, hors balayage (importe la paie) | {kp.aktiv?ʼ✎ ${kp.roh} h → ${kp.korrigiert} hʼ:ʼ✎ ×${k.faktor}ʼ}</span>);})} |
| `src/legacy/App.jsx:14128` | Wilfrid | 58e88091d5 | C1 | épinglé, paie, hors balayage (importe la paie) | {VERTRAGSARTEN.map(v=><option key={v.id} value={v.id}>{v.label}{volumenVon(v)?ʼ → ${volume |
| `src/legacy/App.jsx:17541` | Claude | 41a4e5bc35 | C1 | épinglé, paie, hors balayage (importe la paie) | <Sec n="h" t="NETTO-STUNDEN JE WOCHE" sub="Geleistete Netto-Stunden (ohne Pausen) je gelad |
| `src/legacy/App.jsx:17561` | Wilfrid | cfe92246c2 | C1 | épinglé, paie, hors balayage (importe la paie) | <div className="drow"><span className="grow b">{tt("Storniert / unbezahlt (entgangene Arbe |
| `src/legacy/App.jsx:20335` | ASM-41-42 | f62eaafd35 | C1 | épinglé, paie, hors balayage (importe la paie) | :(handAn?null:<div className="hint">{tt("Aktuell bist du in keiner bestätigten Fahrgemeins |
| `src/legacy/App.jsx:21260` | Wilfrid | ea0f32012d | C1 | épinglé, paie, hors balayage (importe la paie) | <div className="gh-v">{fmtH(mNet)} h</div> |
| `src/legacy/App.jsx:21261` | Claude | 7f76fd4211 | C1 | épinglé, paie, hors balayage (importe la paie) | <div className="gh-m">{monat.length} {tt("Einsätze")}{mPlan>0&&<span data-testid="ma-stund |
| `src/legacy/App.jsx:21268` | Claude | 7f76fd4211 | C1 | épinglé, paie, hors balayage (importe la paie) | {seg==="tag"&&<>{proPlan.map(r=>(<div key={"p"+isoDay(r.date)} className="drow dim" data-t |
| `src/legacy/App.jsx:21271` | Claude | 7f76fd4211 | C1 | épinglé, paie, hors balayage (importe la paie) | <span className="b mono">{fmtH(r.net)} h</span></div>)):<Empty>{tt("Noch keine Einsätze.") |
| `src/legacy/App.jsx:21274` | Claude | 7f76fd4211 | C1 | épinglé, paie, hors balayage (importe la paie) | <span className="fns">{r.n} {tt("Einsätze")}{r.plan>0&&<span className="wchip">+{fmtH(r.pl |
| `src/legacy/App.jsx:21275` | K4-L-FEHLERTEXTE | 76f83cbab4 | C1 | épinglé, paie, hors balayage (importe la paie) | <span className="b mono">{fmtH(r.net)} h</span></div>)):<Empty quelle="plan:week:*">{tt("N |
| `src/legacy/App.jsx:21279` | Wilfrid | cfe92246c2 | C1 | épinglé, paie, hors balayage (importe la paie) | <span className="b mono">{fmtH(r.net)} h</span></div>)):<Empty>{tt("Noch keine Einsätze.") |
| `src/legacy/App.jsx:21282` | Wilfrid | ea0f32012d | C1 | épinglé, paie, hors balayage (importe la paie) | <div className="drow"><span className="grow b">{tt("Netto-Stunden")}</span><span className |
| `src/legacy/App.jsx:21374` | Claude | 014332e137 | C1 | épinglé, paie, hors balayage (importe la paie) | <span className="grow b" data-testid="stundenkonto-label">{tt("Stundenkonto —")} {skLbl}</ |
| `src/legacy/App.jsx:21375` | Claude | e3115e5edc | C1 | épinglé, paie, hors balayage (importe la paie) | <span className="b" style={{color:saldo>=0?"var(--green)":kvFarbe(C.red)}}>{saldo>=0?"+":" |
| `src/lib/aktionen.js:169` | Wilfrid | c4f2a71064 | C1 | — | gruende.push(ʼSchicht in ${Math.round(+m.schichtInStunden)} hʼ); |
| `src/lib/assistent/handbuchIndex.js:15` | M6 | 02bd302860 | C1 | — | export const HANDBUECHER = Object.freeze([{"h":"administrator","name":"Administrator","tit |
| `src/lib/assistent/handbuchIndex.js:16` | M6 | 02bd302860 | C1 | — | export const ABSCHNITTE = Object.freeze([{"h":"administrator","t":"Index par tâche","a":nu |
| `src/lib/assistent/handbuchIndexDeutsch.js:15` | M8 | 7e08abc873 | C1 | — | export const HANDBUECHER = Object.freeze([{"h":"administrator","name":"Administrator","tit |
| `src/lib/assistent/handbuchIndexDeutsch.js:16` | M8 | 7e08abc873 | C1 | — | export const ABSCHNITTE = Object.freeze([{"h":"administrator","t":"Index nach Aufgabe","a" |
| `src/lib/assistent/wissen/gruppe-kaufmaennisch.js:47` | Z1 | 9f2570cf4d | C1 | paie, hors balayage (importe la paie) | const stunden = (min) => ʼ${(Math.round(((+min \|\| 0) / 60) * 10) / 10).toLocaleString("de- |
| `src/lib/assistent/wissen/szenario.js:148` | Z1 | 94f9b5dedf | C1 | — | : ʼAusfall ${L}: ${L} hält kein Glied der Kette der Stunde${bed.length ? ʼ, aber ${bed.len |
| `src/lib/demoWeltRest.js:223` | Wilfrid | 2e73d39455 | C1 | — | betreff: "Funktion 100: 48 h geleistet, 40 h vereinbart", menge: 8, einheit: "h", betrag:  |
| `src/lib/format.js:235` | Claude | 5b211b05f1 | C1 | — | export const stunden=(h)=>ʼ${Number(h\|\|0).toFixed(1).replace(/^-(0\.0)$/,"$1").replace("." |
| `src/lib/format.js:334` | Wilfrid | 8b1c8df9fc | C1 | — | const l=activeLocale().slice(0,2),w={de:{i:"in",s:"seit",d:"Tag",ds:"Tagen",h:"Std",m:"Min |
| `src/lib/geld.js:677` | Wilfrid | 13b0abbbe8 | C1 | paie, hors balayage (importe la paie) | if(km.einheit==="h")soll+=betrag*(fnH[f]\|\|0); |
| `src/lib/hotfixChiffresC51217.js:18` | REPRISE | 9247ca4ff2 | C1 | — | if (!chiffresC5An()) return ʼ${String(stunden).replace(".", ",")} hʼ; |
| `src/lib/hotfixPruefenStattVerlust1215.js:157` | REPRISE | 14cf502b0b | C1 | — | ? { ...k, titel: "Stunden zu prüfen", wert: ph.zuPruefen, einheit: "h", ton: ph.zuPruefen  |
| `src/lib/konsequenzen.js:48` | Claude | fadbe3640f | C1 | — | P("lohn", ʼ${R2(w.lohnStunden) > 0 ? "+" : ""}${String(R2(w.lohnStunden)).replace(".", "," |
| `src/lib/planBild.js:237` | Wilfrid | 4f01632bb8 | C1 | — | const chips = [ʼ${P.anzahl} ${T("Einsätze")}ʼ, ʼ${P.stunden} h nettoʼ]; |
| `src/lib/planNachricht.js:395` | Claude | c5023313d2 | C1 | paie, hors balayage (importe la paie) | msg += ʼ*Deine Woche im Überblick:* ${P.anzahl} ${P.anzahl === 1 ? "Einsatz" : "Einsätze"} |
| `src/lib/planung/vertragsKontingent.js:131` | M3 | 5063b21cba | C1 | paie, hors balayage (importe la paie) | const kopf = u.monat ? monatKopf(u, wort, tt) : ʼ${stundenText(u.istMin)} h / ${stundenTex |
| `src/lib/planung/vertragsKontingent.js:391` | M3 | 5defd56959 | C1 | paie, hors balayage (importe la paie) | return ʼ · ${tt("Monat")} ${monatName(b.monat.schluessel)}: ${stundenText(b.monat.istMin)} |
| `src/lib/planung/vertragsKontingent.js:399` | M3 | 5defd56959 | C1 | paie, hors balayage (importe la paie) | return ʼ${tt("Freigabe nötig")}: ${wo} ${tt("sind")} ${stundenText(g.istMin)} h ${tt("gepl |
| `src/lib/planung/vertragsKontingent.js:407` | M3 | 5defd56959 | C1 | paie, hors balayage (importe la paie) | return ʼ${kopf}: ${stundenText(g.istMin)} h ${tt("geplant")} · ${stundenText(g.sollMin)} h |
| `src/lib/planung/vertragsKontingent.js:412` | M3 | 5063b21cba | C1 | paie, hors balayage (importe la paie) | return ʼ${tt("Woche")} ${stundenText(u.istMin)} h · ${tt("Monat")} ${m}.${j}: ${stundenTex |
| `src/lib/planung/wochenLots.js:34` | Wilfrid | 6d332ff09a | C1 | paie, hors balayage (importe la paie) | (minuten == null ? "" : ʼ${String(Math.round((minuten / 60) * 10) / 10).replace(".", ",")} |
| `src/lib/planungsAssistent.js:128` | Wilfrid | 5b567036e5 | C1 | paie, hors balayage (importe la paie) | if (mins > 600) { const k = arbzgSchluessel(nm, d); out[k] = out[k] \|\| []; if (!out[k].inc |
| `src/lib/planungsAssistent.js:135` | ASM-41-42 | d5f7997080 | C1 | paie, hors balayage (importe la paie) | const k = arbzgSchluessel(nm, d); out[k] = out[k] \|\| []; if (!out[k].includes("Nacht > 8h" |
| `src/lib/zwilling/machbarkeit.js:404` | REPRISE | f5912f9029 | C1 | paie, hors balayage (importe la paie) | const arbzgVorher = new Map(); const ruheVerletzt1215 = (name, code, nacht) => { const nk  |
| `src/modules/antraege/components/TauschPruefung1213.jsx:87` | Z1 | eef554c0ae | C1 | — | {urteil.hinweise.map((s, i) => <Punkt key={"h" + i} art={ein && i === urteil.hinweise.leng |
| `src/modules/bestaetigung/befehle.js:126` | Claude | f2b360ee70 | C1 | zone interdite | text: ʼ${(bilanz.minuten / 60).toLocaleString("de-DE", { maximumFractionDigits: 1 })} h zä |
| `src/modules/bestaetigung/rueck.js:113` | Wilfrid | 57df920244 | C1 | zone interdite, paie, hors balayage (importe la paie) | if (h < 48) return "vor " + h + " h"; |
| `src/modules/bestaetigung/versionierung.js:168` | Wilfrid | c4f2a71064 | C1 | zone interdite, paie, hors balayage (importe la paie) | text: ʼnoch ${Math.round(h)} h bis zum Start — ohne Bestätigungʼ, |
| `src/modules/bestaetigung/versionierung.js:172` | Wilfrid | c4f2a71064 | C1 | zone interdite, paie, hors balayage (importe la paie) | text: ʼnoch ${Math.round(h)} h — Einsatzleiter muss es wissenʼ, aktion: null }; |
| `src/modules/bestaetigung/versionierung.js:174` | Wilfrid | c4f2a71064 | C1 | zone interdite, paie, hors balayage (importe la paie) | text: ʼnoch ${Math.round(h)} h bis zum Startʼ, aktion: null }; |
| `src/modules/dateien/components/DokumentAnsicht.jsx:1243` | Wilfrid | 1f7afbee82 | C1 | — | const e = u.einheit === "m" \|\| u.einheit === "h" ? " " + u.einheit : ""; |
| `src/modules/dispoteam/komm/KommTeam.jsx:299` | Claude | 4c6d83ca18 | C1 | paie, hors balayage (importe la paie) | <div className="h"><Ic n="poll" />{tt(m.poll.geschlossen ? "Umfrage beendet" : m.poll.mehr |
| `src/modules/dokumentation/buecher/einsatzleitung.js:394` | Claude | 299f68a906 | C1 | paie, hors balayage (importe la paie) | bloecke.push(untertitel(tagMitWochentag(t), ʼ${anzahlText(aktiv.length, "Schicht", "Schich |
| `src/modules/dokumentation/buecher/einsatzleitung.js:503` | Wilfrid | 513b3b3d50 | C1 | paie, hors balayage (importe la paie) | ["Stunden geplant", fmtH(zaehlerB.soll) + " h"], |
| `src/modules/dokumentation/buecher/einsatzleitung.js:504` | Wilfrid | 513b3b3d50 | C1 | paie, hors balayage (importe la paie) | ...(kunde ? [] : [["Stunden Ist (erfasst)", zaehlerB.istN ? ʼ${fmtH(zaehlerB.ist)} h (${vo |
| `src/modules/dokumentation/buecher/einsatzleitung.js:558` | Wilfrid | 513b3b3d50 | C1 | paie, hors balayage (importe la paie) | { label: "Stunden geplant", wert: fmtH(zaehler.stdSoll) + " h" }, |
| `src/modules/dokumentation/buecher/einsatzleitung.js:559` | Wilfrid | 513b3b3d50 | C1 | paie, hors balayage (importe la paie) | ...(kunde ? [] : [{ label: "Stunden Ist (erfasst)", wert: zaehler.istFaellig ? ʼ${fmtH(zae |
| `src/modules/dokumentation/buecher/projekte.js:60` | Claude | 2375b95921 | C1 | — | objekte: Object.entries(ist.stunden).map(([code, h]) => ({ code, _std: ʼ${dez(rund2(h))} h |
| `src/modules/dokumentation/buecher/projekte.js:70` | Claude | 2375b95921 | C1 | — | ["Geleistete Stunden", ist && ist.gesamtStunden != null ? ʼ${dez(rund2(ist.gesamtStunden)) |
| `src/modules/einsatzsteuerung/components/KontingentMarke.jsx:58` | M6 | d2f9b123a1 | C1 | zone interdite | : ʼ${stundenText(urteil.istMin)} / ${stundenText(urteil.sollMin)} h${urteil.stufe === STUF |
| `src/modules/einsatzsteuerung/components/KontingentMarke.jsx:78` | M3 | 5defd56959 | C1 | zone interdite | <i>{kopf}</i>{stundenText(s.istMin)}<u>/ {stundenText(s.sollMin)} h</u> |
| `src/modules/einsatzsteuerung/components/KontingentPanel.jsx:68` | M6 | ff7f935a87 | C1 | zone interdite, paie, hors balayage (importe la paie) | <dt>{tt("Wochenkontingent")}</dt><dd>{urteil.sollMin != null ? ʼ${stundenText(urteil.sollM |
| `src/modules/einsatzsteuerung/components/KontingentPanel.jsx:70` | M6 | ff7f935a87 | C1 | zone interdite, paie, hors balayage (importe la paie) | <dt>{tt("Geplant")}</dt><dd>{stundenText(urteil.istMin)} h</dd> |
| `src/modules/einsatzsteuerung/components/KontingentPanel.jsx:101` | M3 | 5defd56959 | C1 | zone interdite, paie, hors balayage (importe la paie) | <span className="kt2-kopf"><b>{titel}</b><span>{stundenText(s.istMin)} h / {stundenText(s. |
| `src/modules/einsatzsteuerung/components/NachweisPanel.jsx:384` | Wilfrid | 675f8a7f32 | C1 | zone interdite | {m.menge == null ? tt(ZU_ERGAENZEN) : zahlSchreiben(m.menge) + (m.einheit === "m" ? " m" : |
| `src/modules/einsatzsteuerung/components/SchichtDetail.jsx:409` | Wilfrid | 02df052f5d | C1 | zone interdite | <div key={(h.id \|\| "h") + "-" + i} className={"sd-zeile sd-hinweis" + (h.kritisch ? " krit |
| `src/modules/einsatzsteuerung/planWirkung/wirkungRechnen.js:141` | Z1 | 5ab1e10905 | C1 | zone interdite, paie, hors balayage (importe la paie) | return ʼ${vorzeichen ? (h > 0 ? "+" : h < 0 ? "−" : "±") : h < 0 ? "−" : ""}${t} hʼ; |
| `src/modules/einsatzsteuerung/zusatz.js:655` | Wilfrid | 4a451f9e54 | C1 | zone interdite | const fabrik = typeof idFabrik === "function" ? idFabrik : (d) => ʼ${h.id \|\| "h"}-t${d}ʼ; |
| `src/modules/fuhrpark/fahrzeugAkte.js:153` | M6.FUHRPARK | 3b0fd4bf02 | C1 | — | if (t > 0) return ʼ${t} T ${h % 24} hʼ; |
| `src/modules/fuhrpark/fahrzeugAkte.js:154` | M6.FUHRPARK | 3b0fd4bf02 | C1 | — | if (h > 0) return ʼ${h} h ${min % 60} minʼ; |
| `src/modules/koordination/components/GfCockpit.jsx:725` | Wilfrid | ff18b1e88c | C1 | paie, hors balayage (importe la paie) | <td className="r mono" data-lbl={tt("Netto-Stunden")}>{String(m.stunden).replace(".", ",") |
| `src/modules/ln/components/LnPruefPanel.jsx:102` | Wilfrid | 39e056d76c | C1 | — | ʼ${tt("Stunden")}: ${p.stunden} hʼ |
| `src/modules/ln/components/LnPruefPanel.jsx:108` | Wilfrid | 39e056d76c | C1 | — | ? [ʼ${tt("Betrag")}: ${p.stunden} h × ${euro(stundensatz)} = ${euro(p.betrag)}ʼ] |
| `src/modules/ln/components/LnPruefPanel.jsx:201` | Wilfrid | ee953a29d0 | C1 | — | : <span className="kf-chip grau">{p.stunden} h</span>} |
| `src/modules/ln/components/LnwVorbereitung.jsx:78` | Wilfrid | 1f7afbee82 | C1 | — | const e = u.einheit === "m" \|\| u.einheit === "h" ? " " + u.einheit : ""; |
| `src/modules/ln/kastenNummern.js:80` | Claude | 787099f90e | C1 | — | const n = new Set(treffer.map((t) => t.key + "\|" + t.bezeichnung)).size; if (n === 1) retu |
| `src/modules/ln/pruefscore.js:105` | Wilfrid | a45eb8bdfc | C1 | — | ʼStunden: LN ${R2(lnH)} h ≠ erfasst ${R2(istH)} hʼ, true); |
| `src/modules/ln/pruefscore.js:200` | Wilfrid | a45eb8bdfc | C1 | — | g.anzahl ? ʼ${g.anzahl} erfolgreiche Schicht(en), ${g.stunden} h ohne LNʼ : "", |
| `src/modules/ln/pruefscore.js:201` | Wilfrid | a45eb8bdfc | C1 | — | g.mehrleistungStunden ? ʼ${g.mehrleistungStunden} h über Plan gearbeitetʼ : "", |
| `src/modules/ma/MaPlan.jsx:174` | M3 | b5aedc6454 | C1 | paie, hors balayage (importe la paie), vue MA | text:ʼ${name} · ${tagDeutsch(tagIso)} (${monthLabel(mon)}) · ${e.baustelle\|\|"—"} · Ist ${v |
| `src/modules/ma/MaPlan.jsx:357` | M2.s-maplan37 | ce1f161557 | C1 | paie, hors balayage (importe la paie), vue MA | <span className="ma-hsum">{eins.length} {eins.length===1?tt("Einsatz ·"):tt("Einsätze ·")} |
| `src/modules/ma/MaPlan.jsx:666` | M3 | ce9a17df45 | C1 | paie, hors balayage (importe la paie), vue MA | :<span className="fns">{tt(MA_IST_NICHT_ERFASST)}</span>}{lage&&lage.korrektur&&<span clas |
| `src/modules/ma-profil/ProfilMaquette.jsx:881` | M3.ma-a | c0f15b3abf | C1 | paie, hors balayage (importe la paie), vue MA | {fgHand.map((f) => <div className="mx-prof-fg" key={"h" + f.id} data-testid="ma-fg-handfah |
| `src/modules/maDesign2/plan/Plan.jsx:177` | M6 | 1c4da8546b | C1 | paie, hors balayage (importe la paie), vue MA | <small>{spanne(montag, sonntag)}{geplantN ? ʼ · ${geplantN} ${geplantN === 1 ? tt("Einsatz |
| `src/modules/maDesign2/stunden/Stunden.jsx:148` | Claude | 44ac268ef5 | C1 | paie, hors balayage (importe la paie), vue MA | <div className="mx-wleg"><span><i className="mx-b" />{tt("geleistet")}</span><span><i clas |
| `src/modules/maDesign2/stunden/Stunden.jsx:244` | Z1 | e75909c02d | C1 | paie, hors balayage (importe la paie), vue MA | const nichtGelesen = !!(uFehlt.antraege \|\| uFehlt.buero); const NG = tt("Nicht gelesen");  |
| `src/modules/maDesign2/stunden/Stunden.jsx:245` | Claude | 8606ce0923 | C1 | paie, hors balayage (importe la paie), vue MA | const vertrag = sk.fehlt ? ʼ${ziel} h/Wocheʼ : ʼ${String(sk.von).replace(".", ",")}${sk.bi |
| `src/modules/maDesign2/stunden/Stunden.jsx:248` | M9 | 4c3a08f745 | C1 | paie, hors balayage (importe la paie), vue MA | const vz = (m) => ʼ${m >= 0 ? "+" : "−"}${fmtH(Math.abs(m))} hʼ; |
| `src/modules/maDesign2/stunden/Stunden.jsx:254` | M9 | dd7bb6d82d | C1 | paie, hors balayage (importe la paie), vue MA | const sollTx = gruppen.length > 1 ? gruppen.map((g) => ʼ${g.n}${NB}×${NB}${stdTx(g.stunden |
| `src/modules/maDesign2/stunden/Stunden.jsx:255` | M9 | dd7bb6d82d | C1 | paie, hors balayage (importe la paie), vue MA | : ʼ${sk.wochen} ${tt(sk.wochen === 1 ? "Woche" : "Wochen")} ${tt("mit Einsatz")}${NB}×${NB |
| `src/modules/maDesign2/stunden/Stunden.jsx:257` | M9 | dd7bb6d82d | C1 | paie, hors balayage (importe la paie), vue MA | ʼ${tt("Berechnet")}: ${sollTx} = Soll ${fmtH(sk.sollMin)}${NB}h · ${tt("geleistet")} ${fmt |
| `src/modules/maDesign2/stunden/Stunden.jsx:258` | M9 | dd7bb6d82d | C1 | paie, hors balayage (importe la paie), vue MA | luecken.wartet > 0 \|\| luecken.ohneIst ? [luecken.wartet > 0 ? ʼ${tt("Noch nicht gezählt")} |
| `src/modules/maDesign2/stunden/Stunden.jsx:289` | Claude | a97b2e8c09 | C1 | paie, hors balayage (importe la paie), vue MA | <div className="mx-meta"><span>{done.length} {tt("Einsätze")}</span>{mBoden > 0 && <span d |
| `src/modules/maDesign2/stunden/Stunden.jsx:294` | Z1 | e75909c02d | C1 | paie, hors balayage (importe la paie), vue MA | <div className={"mx-kpi" + (saldo >= 0 ? " g" : "")}><small className="mx-q-titel">{trenne |
| `src/modules/maDesign2/stunden/Stunden.jsx:338` | Z1 | e75909c02d | C1 | paie, hors balayage (importe la paie), vue MA | <div className="mx-ur"><span>{tt("davon Gutschrift (Urlaub/Krank/Feiertag)")}</span><b dat |
| `src/modules/maDesign2/stunden/Stunden.jsx:372` | M9 | dd7bb6d82d | C1 | paie, hors balayage (importe la paie), vue MA | <small className="mx-q-umbruch">Soll {fmtH(w.soll)}{"\u00A0"}h · Ist {fmtH(w.ist)}{"\u00A0 |
| `src/modules/maDesign2/stunden/Stunden.jsx:373` | M9 | dd7bb6d82d | C1 | paie, hors balayage (importe la paie), vue MA | {w.wartet > 0 && <small className="mx-q-umbruch">{tt("wartet auf Prüfung")} {fmtH(w.wartet |
| `src/modules/maDesign2/stunden/Stunden.jsx:376` | Z1 | e75909c02d | C1 | paie, hors balayage (importe la paie), vue MA | <div className="mx-ur"><span>{tt("davon Gutschrift (Urlaub/Krank/Feiertag)")}</span><b>{ni |
| `src/modules/maDesign2/stunden/Stunden.jsx:405` | Claude | 07cafc6ca2 | C1 | paie, hors balayage (importe la paie), vue MA | <div className="mx-cmp">{rowsK.map(([a, b, n], i) => <div key={a} className={i === rowsK.l |
| `src/modules/notifications/glockeLinien.jsx:48` | DIAG | 59044936d9 | C1 | — | {tt("24 h")} |
| `src/modules/planspiel1215/host/planspiel.gen.js:1508` | Claude | 7efc8f5adc | C1 | zone interdite | const KAT_ZEILEN = [{"id":"9c0a071882","d":"terrain","m":"ma-einreichen","b":"MA-App › Ein |
| `src/modules/planspiel1215/host/planspiel.gen.js:2930` | Claude | 7efc8f5adc | C1 | zone interdite | { id: "spaeter", d: "später", t: "Am Horizont: noch nicht gebaut", s: "Ein Simulator für a |
| `src/modules/planspiel1215/host/planspiel.gen.js:3194` | Claude | 7efc8f5adc | C1 | zone interdite | function bOrt(o) { const [r, v] = o; return r === "h" ? [v, -6] : r === "r" ? [106, v] : r |
| `src/modules/planspiel1215/host/planspiel.gen.js:3460` | Claude | 7efc8f5adc | C1 | zone interdite | const lx = p.ort[0] === "l" ? x - 7 : p.ort[0] === "r" ? x + 3.8 : x, lz = p.ort[0] === "h |
| `src/modules/planspiel1215/host/planspiel.gen.js:3461` | Claude | 7efc8f5adc | C1 | zone interdite | add(G, lab(zeile(ʼ${esc(p.d)} ${p.ort[0] === "l" ? umbruch(p.t, 34) : "<br>" + umbruch(p.t |
| `src/modules/planspiel1215/host/planspiel.gen.js:16162` | Claude | 7efc8f5adc | C1 | zone interdite | const blick = (x) => ʼ<button class="pl-dz blick" data-geh="${esc(x.id)}"><i class="blick" |
| `src/modules/planspiel1215/host/planspiel.gen.js:16624` | Claude | 7efc8f5adc | C1 | zone interdite | { titel: "Wer den Bahnhof hält", text: ʼ${pn(e.profil)} hält „${e.label}“. Dorthin schickt |
| `src/modules/planspiel1215/lesen/wasWaere.js:220` | REPRISE | c2de3a94f4 | C1 | zone interdite | + ʼ${k.geaendert} ${k.geaendert === 1 ? "Schritt läuft" : "Schritte laufen"} anders · ${k. |
| `src/modules/projekte/components/MehrleistungMelden.jsx:55` | M3-NT | 1b269350b1 | C1 | zone interdite | const [form, setForm] = useState({ tag: heuteIso(), menge: "", einheit: "h", beschreibung: |
| `src/modules/projekte/components/MehrleistungMelden.jsx:77` | M3-NT | 1b269350b1 | C1 | zone interdite | setForm({ tag: heuteIso(), menge: "", einheit: "h", beschreibung: "" }); setFotos([]); |
| `src/modules/projekte/components/ProjekteBereich.jsx:187` | Wilfrid | 1d47eb2b46 | C1 | zone interdite, paie, hors balayage (importe la paie) | const [frei, setFrei] = useState({ betreff: "", menge: "", einheit: "h", betrag: "", begru |
| `src/modules/projekte/components/ProjekteBereich.jsx:1053` | Claude | 586e5fcd0c | C1 | zone interdite, paie, hors balayage (importe la paie) | setFreiOffen(false); setFrei({ betreff: "", menge: "", einheit: "h", betrag: "", begruendu |
| `src/modules/projekte/components/SollLvMatrix.jsx:22` | M3 | 3919ca1456 | C1 | zone interdite | const h = (x) => ʼ${DE.format(+x \|\| 0)} hʼ; |
| `src/modules/projekte/components/SollLvMatrix.jsx:105` | M3 | 3919ca1456 | C1 | zone interdite | return ʼ0 h · ${tt("nicht im LV")}ʼ; |
| `src/modules/projekte/components/SollLvMatrix.jsx:156` | M3 | 3919ca1456 | C1 | zone interdite | aria-label={ʼ${c} · ${tt("Soll (h)")} · ${tag}ʼ} defaultValue={sollIn[c] ?? ""} placeholde |
| `src/modules/projekte/lnStandMassgeblich.js:398` | M3 | 096738aaf0 | C1 | zone interdite, paie, hors balayage (importe la paie) | betreff: ʼMehrleistung laut LN · ${wer} · ${String(menge).replace(".", ",")} ${g.quelle == |
| `src/modules/projekte/lnStandMassgeblich.js:400` | M3 | 180da8582b | C1 | zone interdite, paie, hors balayage (importe la paie) | positionen: g.kandidat ? [{ nr: nrKey(g.kandidat), kurztext: ʼ${ABRUF_QUELLE[g.quelle] \|\|  |
| `src/modules/projekte/lnStandMassgeblich.js:401` | M3 | 096738aaf0 | C1 | zone interdite, paie, hors balayage (importe la paie) | betrag: 0, menge, einheit: g.quelle === "zss" ? "Tg." : "h", lnBelege: g.belege, ohnePreis |
| `src/modules/projekte/logic.js:454` | Claude | a3c4b9a971 | C1 | zone interdite, paie, hors balayage (importe la paie) | mach("st:" + code, "stunden", ʼFunktion ${code}: ${zahlDe(h)} h geleistet, ${zahlDe(sn)} h |
| `src/modules/projekte/logic.js:479` | Claude | cf79191032 | C1 | zone interdite, paie, hors balayage (importe la paie) | a.stunden, "h", a.betrag, a.datum, "zt:" + a.id); |
| `src/modules/projekte/logic.js:484` | Claude | cf79191032 | C1 | zone interdite, paie, hors balayage (importe la paie) | a.stunden, "h", a.betrag, a.datum, "af:" + a.id); |
| `src/modules/projekte/nachtrag.js:67` | Claude | a3c4b9a971 | C1 | zone interdite | F("mehrstunden", ʼ${de(iS)} h geleistet, ${de(pS)} h vereinbartʼ, ʼ${de(mehr)} hʼ, |
| `src/modules/projekte/ohneLvPosition1213.js:33` | Z1 | eef554c0ae | C1 | zone interdite | grund: ʼ${zahlDe(k.menge)} h geleistet — keine LV-Position (Nachtrag prüfen)ʼ, stand: "off |
| `src/modules/projekte/projektPremium.js:40` | M3 | 9a026069a0 | C1 | zone interdite | return ʼ${neg ? "-" : ""}${gruppiert(ganz)},${dez} hʼ; |
| `src/modules/projekte/sollLvGruppen1212.js:126` | M3 | 7517e28f03 | C1 | zone interdite | gruppen.push({ gruppe: null, art: "ohne", nr: null, titel: "Ohne LV-Position", einheit: "h |
| `src/modules/projekte/sollLvGruppen1212.js:159` | M3 | 7517e28f03 | C1 | zone interdite | out.push(["sp:" + g.gruppe, "stunden", ʼPool ${g.gruppe} ${g.titel} (${namen}): ${zahlDe(h |
| `src/modules/projekte/sollLvGruppen1212.js:166` | M3 | 7517e28f03 | C1 | zone interdite | if (h > f.soll) out.push(["st:" + code, "stunden", ʼFunktion ${code}: ${zahlDe(h)} h gelei |
| `src/modules/projekte/sollLvGruppen1212.js:168` | M3 | 7517e28f03 | C1 | zone interdite | out.push(["ff:" + code, "funktion_fremd", ʼFunktion ${code} ist nicht im Soll vereinbartʼ, |
| `src/modules/projektierung/components/KalkulationAbschnitt.jsx:75` | Projektierung | 13ce88f256 | C1 | — | <div className="kl">{tt("Schichten")}{e.basis.stunden != null ? <>{" · "}{zahl(e.basis.stu |
| `src/modules/projektierung/components/KalkulationAbschnitt.jsx:123` | Projektierung | 13ce88f256 | C1 | — | <tr key={z.art} data-anker={ʼprojektierung-kalkulation-zuschlag-${z.art}ʼ}><td colSpan={6} |
| `src/modules/projektierung/kalkulation.js:48` | Projektierung | 13ce88f256 | C1 | — | { id: "sicherungsaufsicht", gruppe: "personal", einheit: "h" }, |
| `src/modules/projektierung/kalkulation.js:49` | Projektierung | 13ce88f256 | C1 | — | { id: "aussenposten", gruppe: "personal", einheit: "h" }, |
| `src/modules/projektierung/kalkulation.js:50` | Projektierung | 13ce88f256 | C1 | — | { id: "zwischenposten", gruppe: "personal", einheit: "h" }, |
| `src/modules/projektierung/kalkulation.js:51` | Projektierung | 13ce88f256 | C1 | — | { id: "innenposten", gruppe: "personal", einheit: "h" }, |
| `src/modules/projektierung/kalkulation.js:52` | Projektierung | 13ce88f256 | C1 | — | { id: "ueberwachungsposten", gruppe: "personal", einheit: "h" }, |
| `src/modules/projektierung/kalkulation.js:53` | Projektierung | 13ce88f256 | C1 | — | { id: "handschalterposten", gruppe: "personal", einheit: "h" }, |
| `src/modules/projektierung/kalkulation.js:54` | Projektierung | 13ce88f256 | C1 | — | { id: "absperrposten", gruppe: "personal", einheit: "h" }, |
| `src/modules/projektierung/kalkulation.js:55` | Projektierung | 13ce88f256 | C1 | — | { id: "bediener", gruppe: "personal", einheit: "h" }, |
| `src/modules/projektierung/kalkulation.js:56` | Projektierung | 13ce88f256 | C1 | — | { id: "montage", gruppe: "montage", einheit: "h" }, |
| `src/modules/projektierung/kalkulation.js:57` | Projektierung | 13ce88f256 | C1 | — | { id: "demontage", gruppe: "montage", einheit: "h" }, |
| `src/modules/stammdaten/PlanungNachVertrag.jsx:201` | M6 | ff7f935a87 | C1 | zone interdite | {z.sollMin != null && <b>{stundenText(z.sollMin)} h</b>} |
| `src/modules/stammdaten/PlanungNachVertrag.jsx:205` | M6 | ff7f935a87 | C1 | zone interdite | <td data-lbl={tt("Geplant")}>{stundenText(z.istMin)} h</td> |
| `src/modules/stammdaten/StammdatenSchirm.jsx:817` | A.u-app1 | d03f5114bd | C1 | zone interdite, paie, hors balayage (importe la paie) | <button className="edp-del" title={tt("Stufe entfernen")} onClick={()=>{pauseJournal("paus |
| `src/modules/stammdaten/StammdatenSchirm.jsx:819` | A.u-app1 | d03f5114bd | C1 | zone interdite, paie, hors balayage (importe la paie) | <button className="btn-ghost" onClick={()=>{const cur=(sd.pausenregel&&sd.pausenregel.leng |
| `src/modules/stammdaten/StammdatenSchirm.jsx:820` | A.u-app1 | d03f5114bd | C1 | zone interdite, paie, hors balayage (importe la paie) | <button className="btn-ghost" onClick={()=>{const cur=(sd.pausenregel&&sd.pausenregel.leng |
| `src/modules/stammdaten/kontoFix1208.js:61` | M3 | 12ffd8151a | C1 | zone interdite | aus.push(ʼDas Konto ${txt(a.email)} hängt nur über die E-Mail an dieser Personalakte. Nach |
| `src/modules/statistik/wirtschaft.js:1154` | Wilfrid | 1c2592bd02 | C1 | — | formel: ʼ${stunden} h × (${euro(neu)} − ${euro(alt)}) = ${euro(delta)}ʼ }; |
| `src/modules/tagesbericht/digzwLage.js:8` | Z1 | 300c3979ba | C1 | — | const stunden = (h) => (h === null \|\| h === undefined ? null : ʼ${Number(h).toLocaleString |
| `src/modules/tagesbericht/signalKanal.js:271` | M10-A14 | e767651161 | C1 | — | if (r.neu.verschoben_median_h !== null) z.push({ key: "spaeter", text: ʼWartezeit bis zur  |
| `src/modules/tagesbericht/signalSchwelle.js:197` | M10 | 175fa7d43d | C1 | — | if (r.verzoegert.anzahl) z.push({ key: "spaeter", text: ʼSpäter gestartet: ${r.verzoegert. |
| `src/modules/tagesbericht/signalSchwelle.js:198` | M10 | 175fa7d43d | C1 | — | if (r.verzoegert.frueher) z.push({ key: "frueher", text: ʼFrüher gestartet: ${r.verzoegert |
| `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:422` | Claude | 36c4c14bcf | C1 | — | <span className="hint">{ʼ${deZahl(last.taeglichStunden)} h ${tt("am Steuer")} · ${tt("mit  |
| `src/modules/unterkunft/pruefung.js:958` | Claude | b7adda834d | C1 | paie, hors balayage (importe la paie) | return ʼZwei Schichten überschneiden sich um ${h.replace("-", "") === "0" ? "weniger als 0 |
| `src/modules/unterkunft/pruefung.js:959` | Wilfrid | e2fc8ed27e | C1 | paie, hors balayage (importe la paie) | return ʼRuhezeit zwischen zwei Schichten nur ${h} h (ArbZG: 11 h)ʼ; |
| `src/modules/unterkunft/repository.js:879` | Wilfrid | 629f83a27f | C1 | — | grund: ʼBelegung weiterhin aktuell — nächste Nachfrage nach ${NACHFASS_STUNDEN} hʼ, |
| `src/modules/unterkunft/repository.js:1227` | M8 | 02499d69f9 | C1 | — | + ʼSeit ${NACHFASS_STUNDEN} h nicht mehr nachgefragt (fällig seit ${datumDe(z.faelligAm)}) |
| `src/modules/v2/kern/appFaul.js:16` | REPRISE | 926377d969 | C1 | — | const F = (props) => { const X = k(); const h = appTorTeil("h"); return X && typeof h ===  |
| `src/modules/v2/recette/katalog.js:108` | REPRISE | f05fd75837 | C1 | zone interdite | f("R59", "18.4", "Niveaux 1–5, Lexoffice > 72 h, geste de paie", "Aucune transmission auto |
| `src/modules/v2/zeit/audit13.js:110` | COMPTE2 | 5563575f1d | c2 | — | if (k === "jetzt" \|\| k === "vergangen") k = "24h"; |
| `src/modules/verwaltung/urlaubOp.js:37` | ASM-41-42 | 55ca736f3f | C1 | — | s.uebertragHinweisAm == null ? "" : "h" + String(s.uebertragHinweisAm)].join(":"); |
| `src/modules/zeitMeldung/ZeitMeldung.jsx:59` | ASM-41-42 | 7e6cdbe0b0 | C1 | vue MA | <div className="mx-info mx-q-klein">{tt("Die Reklamation geht an die Lohnbuchhaltung. Sie  |
| `src/modules/zeitMeldung/ZeitMeldung.jsx:80` | ASM-41-42 | 7e6cdbe0b0 | C1 | vue MA | <small>{[a.baustelle \|\| (a.bezug && a.bezug.baustelle) \|\| "", a.gemeldetMin ? fmtH(a.gemel |
| `src/modules/zeitbefund/components/Zeiterfassung.jsx:1381` | Wilfrid | ad54b2fe10 | C1 | — | return ʼ${h} h ${String(r).padStart(2, "0")}ʼ; |
| `src/modules/zwillingRegler/etape5/WasWaerePanel.jsx:107` | REPRISE | 4a832222b9 | C1 | — | const e = z.einheit === "h" ? (chiffresEinsatzAn() ? ʼ ${tt(STD)}ʼ : " h") : "";   // hotf |
| `src/modules/zwillingRegler/leitstand/simulator.js:96` | Z1 | 24db52db0f | C1 | — | const zeilen = [1, 2, 3].map((nr) => ({ key: ʼglied:${nr}ʼ, label: ["Beauftragt", "Geplant |
| `src/modules/zwillingRegler/premium/BandPremium.jsx:57` | REPRISE | 4a832222b9 | C1 | — | {!lohn ? <ZpZahl label={tt("Stunden im Spiel")} wert={s.stunden != null ? String(s.stunden |
| `src/modules/zwillingRegler/premium/ProfilZieleVollPremium.jsx:26` | REPRISE | 5828aa18dd | C1 | — | : r.stunden == null && !offen ? (chiffres1216An() && r.ziele.some((x) => x.stand === "nich |
| `src/modules/zwillingRegler/premium/RegelkreisPremium.jsx:24` | REPRISE | e2facaede9 | C1 | — | : r.faelle === 0 ? { wert: "0", einheit: chiffresReglerAn() ? STD : "h", label: tt("nichts |
| `src/modules/zwillingRegler/premium/RegelkreisPremium.jsx:25` | REPRISE | e2facaede9 | C1 | — | : r.stunden != null ? { wert: zpStunden(r.stunden), einheit: chiffresReglerAn() ? STD : "h |
| `src/modules/zwillingRegler/premium/kachelHf1214.jsx:53` | Z1 | 7cf207837a | C1 | — | return { titel: ʼZeigt, an welchem Schritt die ${stundenKlar(k.wert)} hängen bleibenʼ, pfe |
| `src/modules/zwillingRegler/premium/zahlen.js:7` | Z1 | 2e7314f193 | C1 | — | export const STD = "Std."; export const einheitText = (e) => (e === "h" ? STD : e); export |
| `src/modules/zwillingRegler/q1Konzept/RegelSchleife.jsx:32` | REPRISE | f07db9f373 | C1 | — | const h = (x) => ʼ${(Math.round(x * 10) / 10).toLocaleString("de-DE")} ${chiffresLageAn()  |
| `src/modules/zwillingRegler/q1Konzept/rechnen.js:56` | Z1 | bf540ba383 | C1 | — | return { key: "organisation", profil: "teamleiter", gemessen: true, faelle: n, stunden: Ma |
| `src/modules/zwillingRegler/q2/neueBaustelle.js:67` | Z1 | ff49669a50 | C1 | — | { key: "glied:1", label: "Beauftragt", einheit: "h", heute: g(1), simuliert: g(1) == null  |
| `src/modules/zwillingRegler/q2/neueBaustelle.js:68` | Z1 | ff49669a50 | C1 | — | { key: "glied:2", label: "Geplant", einheit: "h", heute: g(2), simuliert: g(2), hoeherBess |
| `src/modules/zwillingRegler/q2/neueBaustelle.js:69` | Z1 | ff49669a50 | C1 | — | { key: "glied:3", label: "Bestätigt", einheit: "h", heute: g(3), simuliert: g(3), hoeherBe |
| `src/modules/zwillingRegler/q2rest/engpassTraeger.js:92` | Z1 | 216b8a446d | C1 | — | return ʼ${traegerName(erst)} hält ${zahlWort(Number(erst.offen) \|\| 0, "offenen Schritt", " |
| `src/modules/zwillingRegler/q6/HebelRejeu.jsx:32` | Z1 | cb7382a026 | C1 | — | <label className="zqe-feld"><input type="text" inputMode="decimal" value={wert} placeholde |
| `src/modules/zwillingRegler/reglerPremium/VergleichPremium.jsx:137` | REPRISE | 68ca6ae63c | C1 | — | <span className="zrv-feldname">{tt("Welcher Wert?")} <small>{tt("heute")}: {schraube(w.ele |
| `src/modules/zwillingRegler/reglerPremium/VergleichPremium.jsx:149` | REPRISE | 68ca6ae63c | C1 | — | <span className="zrv-feldname">{tt("Welcher Wert?")} <small>{tt("heute")}: {schraube(w.ele |
| `src/modules/zwillingRegler/reglerPremium/VergleichPremium.jsx:312` | Z1 | cb7382a026 | C1 | — | <span role="cell" className="zrv-v-name">{tt(z.profil ? DROLE_LABEL[z.label] \|\| z.label :  |
| `src/modules/zwillingRegler/reglerPremium/modellVoll.js:72` | Z1 | fc762f4713 | C1 | — | : ʼSzenario ${a > b ? "A" : "B"} hält mehr: besser in ${Math.max(a, b)} von ${z.length} Me |
| `src/modules/zwillingRegler/stundenKette.js:311` | Z1 | 42989c17b7 | C1 | paie, hors balayage (importe la paie) | stunden: bedingungInStunden(b, an) && verbunden ? R1(stunden) : null, einheit: bedingungIn |
| `src/styles/refonte/dispo.js:241` | Wilfrid | 84c8d9b7a6 | C1 | — | dans l'équipe, une pastille ne se coupe plus en deux (« ⚠ » sur une ligne, « >10h » sur l' |

### R-motif (candidats statiques) — 419 lignes

| Fichier:ligne | Auteur (blame) | Commit | Propriétaire | Marque | Extrait |
|---|---|---|---|---|---|
| `src/components/MaSearch.jsx:18` | M2 | 7b41b814fa | C1 | paie, hors balayage (importe la paie), vue MA | const norm = (s) => String(s \|\| "").toLowerCase(); const ANTRAG_TYP_TEXT = { urlaub: "Urla |
| `src/legacy/App.jsx:289` | ASM-40 | 434fb353dd | C1 | épinglé, paie, hors balayage (importe la paie) | import { siehtLohnJePerson, loehneOhneRecht, schreibRechteAktuell, stammGruppeDarf, DROLE_ |
| `src/legacy/App.jsx:403` | M3 | a93bfaee35 | C1 | épinglé, paie, hors balayage (importe la paie) | import { abwesenheitTor } from "../modules/abwesenheit/repository.js"; import { antragMitM |
| `src/legacy/App.jsx:3473` | Claude | 88a404309e | C1 | épinglé, paie, hors balayage (importe la paie) | ["PERSONAL & KOSTEN",[["dokumente","Dokumente & Befähigungen",I.doc],["schulungen","Schulu |
| `src/legacy/App.jsx:5891` | Claude | c3a0c6f5a9 | C1 | épinglé, paie, hors balayage (importe la paie) | {view==="lohnauto"&&<><LohnBetragHinweis drole={drole}/><UrlaubArbeitHinweis antraege={pro |
| `src/legacy/App.jsx:6276` | Wilfrid | 9cb280721f | C1 | épinglé, paie, hors balayage (importe la paie) | if(a)warns.push({t:ʼ${e.name} ist am ${tt(DAYS[e.tag])} ${a==="Krank"?"krankgemeldet":"abw |
| `src/legacy/App.jsx:10845` | M3 | 9f7d4058d7 | C1 | épinglé, paie, hors balayage (importe la paie) | chips={<><NichtGesendetMarke grund={ngS}/><ZuvorBestaetigtMarke conf2={best.conf2} week={w |
| `src/legacy/App.jsx:13147` | A.u-app1 | a1b3eede7b | C1 | épinglé, paie, hors balayage (importe la paie) | const ANTRAG_META={urlaub:{label:"Urlaub / Abwesenheit",ic:"🏖",c:C.blue},abwesend:{label: |
| `src/legacy/App.jsx:13148` | Wilfrid | d5b1fa9022 | C1 | épinglé, paie, hors balayage (importe la paie) | krank:{label:"Krankmeldung (AU)",ic:"🤒",c:C.red}, |
| `src/legacy/App.jsx:13288` | M3 | bd391de374 | C1 | épinglé, paie, hors balayage (importe la paie) | if(teDatum){toast(datumFehlerWort(teDatum),"err");return;}if(teTyp==="urlaub"&&urlaubImVer |
| `src/legacy/App.jsx:13408` | A.u-app1 | 548a762c5f | C1 | épinglé, paie, hors balayage (importe la paie) | if(a&&(a.typ==="urlaub"\|\|a.typ==="krank")&&((status==="genehmigt")!==(a.status==="genehmig |
| `src/legacy/App.jsx:13502` | Claude | 7088cf1e25 | C1 | épinglé, paie, hors balayage (importe la paie) | {limited&&darfEntscheiden("krank")&&<div className="hint" style={{marginBottom:12}}>{tt("E |
| `src/legacy/App.jsx:13505` | A.u-app1 | 548a762c5f | C1 | épinglé, paie, hors balayage (importe la paie) | sub={tt("Jemand ruft an (krank, verhindert)? Hier erfasst das Büro die Abwesenheit von–bis |
| `src/legacy/App.jsx:13515` | Wilfrid | cb4e8b99ff | C1 | épinglé, paie, hors balayage (importe la paie) | <option value="krank">🤒 {tt("Krankmeldung (AU)")}</option> |
| `src/legacy/App.jsx:13516` | Wilfrid | cb4e8b99ff | C1 | épinglé, paie, hors balayage (importe la paie) | <option value="urlaub">🏖 {tt("Urlaub / Abwesenheit")}</option> |
| `src/legacy/App.jsx:13595` | M3 | bd391de374 | C1 | épinglé, paie, hors balayage (importe la paie) | <button className="ok" disabled={locked} title={locked?tt("📎 zuerst öffnen"):""} onClick= |
| `src/legacy/App.jsx:13640` | Wilfrid | cfe92246c2 | C1 | épinglé, paie, hors balayage (importe la paie) | <div className="hint">{tt("Bestätigte Krankmeldungen und genehmigte Urlaube fließen automa |
| `src/legacy/App.jsx:14073` | Wilfrid | 68baf12787 | C1 | épinglé, paie, hors balayage (importe la paie) | sub="Der Zusatz hängt am MITARBEITER, nicht an der Funktion allein: er wird für jeden einz |
| `src/legacy/App.jsx:16734` | Claude | e98729ca0f | C1 | épinglé, paie, hors balayage (importe la paie) | {v.katBetrag>0&&<span className="wchip" style={{marginLeft:6}}>{tt("Abw. bez.")} {euro(v.k |
| `src/legacy/App.jsx:19752` | Wilfrid | 4fe8fb10d6 | C1 | épinglé, paie, hors balayage (importe la paie) | const ANTRAG_WORT={krank:"Krankmeldung",urlaub:"Urlaubsantrag", |
| `src/legacy/App.jsx:19764` | M3 | 2e71bc3fd2 | C1 | épinglé, paie, hors balayage (importe la paie) | toast(wartetInSchlange("state:antraege")?WARTET_TEXT:(FIX4()?tt(typ==="krank"?"Krankmeldun |
| `src/legacy/App.jsx:21350` | A.u-app1 | 4868773d5b | C1 | épinglé, paie, hors balayage (importe la paie) | <div className="drow"><span className="grow b">{tt("Urlaubsanspruch")} {yr}</span><span cl |
| `src/legacy/App.jsx:21372` | Claude | e3115e5edc | C1 | épinglé, paie, hors balayage (importe la paie) | <div className="drow"><span className="grow b">{tt("Resturlaub verfügbar")}</span><span cl |
| `src/legacy/App.jsx:21374` | Claude | 014332e137 | C1 | épinglé, paie, hors balayage (importe la paie) | <span className="grow b" data-testid="stundenkonto-label">{tt("Stundenkonto —")} {skLbl}</ |
| `src/legacy/App.jsx:21376` | Claude | 1ac7207c35 | C1 | épinglé, paie, hors balayage (importe la paie) | <div className="hint">{tt("Resturlaub aus dem Vorjahr gilt bis 31.03. — Stand aus der Urla |
| `src/legacy/App.jsx:21517` | Wilfrid | 4139268648 | C1 | épinglé, paie, hors balayage (importe la paie) | <button {...gesperrt} onClick={()=>setModal("urlaub")} data-testid="antrag-urlaub" data-an |
| `src/legacy/App.jsx:21518` | Wilfrid | 40508e75f1 | C1 | épinglé, paie, hors balayage (importe la paie) | <button {...gesperrt} onClick={()=>setModal("krank")} data-testid="antrag-krank">🤒<span>{ |
| `src/legacy/App.jsx:21730` | Claude | 49e1111a73 | C1 | épinglé, paie, hors balayage (importe la paie) | {ab.art==="Krank"?"🤒":ab.art==="Abwesend"?"📅":"🏖"} {tt(ab.art)} · {anzeigeTag(ab.von)}{ |
| `src/legacy/App.jsx:21851` | Wilfrid | cfe92246c2 | C1 | épinglé, paie, hors balayage (importe la paie) | <div className="hint" style={{marginTop:8}}>{tt("✓ frei · ✚ möchte gern zusätzlich arbeite |
| `src/legacy/App.jsx:21921` | Wilfrid | d5b1fa9022 | C1 | épinglé, paie, hors balayage (importe la paie) | const[art,setArt]=useState("Urlaub"); |
| `src/legacy/App.jsx:21946` | Claude | d0102ce0b3 | C1 | épinglé, paie, hors balayage (importe la paie) | if(dFehler)return setFehler(datumFehlerWort(dFehler));if(von&&bis&&String(bis)<String(von) |
| `src/legacy/App.jsx:21995` | Wilfrid | 1ffa39927f | C1 | épinglé, paie, hors balayage (importe la paie) | downloadDataUrl(vorlage.fname\|\|"Urlaubsantrag-Vorlage",f.data);}}> |
| `src/legacy/App.jsx:22001` | Wilfrid | 98917de54c | C1 | épinglé, paie, hors balayage (importe la paie) | const html="<!doctype html><html><head><meta charset=\"utf-8\"><title>Urlaubsantrag</title |
| `src/legacy/App.jsx:22006` | Wilfrid | 98917de54c | C1 | épinglé, paie, hors balayage (importe la paie) | +"</head><body><h1>Josan GmbH — Urlaubsantrag</h1><table>" |
| `src/legacy/App.jsx:22018` | Claude | 141d6608b6 | C1 | épinglé, paie, hors balayage (importe la paie) | }}><LinienIcon name="doc" size={16}/> {tt("Urlaubsantrag-Formular herunterladen / drucken" |
| `src/legacy/App.jsx:22021` | Claude | aae2db0af4 | C1 | épinglé, paie, hors balayage (importe la paie) | {["Urlaub","Unbezahlt frei","Fortbildung","Sonstiges"].map(a=><option key={a} value={a}>{t |
| `src/legacy/App.jsx:22032` | Claude | aae2db0af4 | C1 | épinglé, paie, hors balayage (importe la paie) | <div className="row2 antrag-spanne"><div><label className="lbl">{tt("Krank von")}</label>< |
| `src/lib/assistent/auftragKatalog.js:94` | Wilfrid | e49caf5763 | C1 | — | titel: "Urlaub beantragen", |
| `src/lib/assistent/auftragKatalog.js:97` | Wilfrid | e49caf5763 | C1 | — | "Den Urlaubsantrag öffnen; abgeschickt wird erst dort, mit deinem Ja"), |
| `src/lib/assistent/auftragKatalog.js:320` | M2 | 02c25e87c1 | C1 | — | titel: "Krankmeldung senden", |
| `src/lib/assistent/auftragKatalog.js:323` | M2 | 02c25e87c1 | C1 | — | "Die Krankmeldung öffnen; abgeschickt wird erst dort, mit deinem Ja"), |
| `src/lib/assistent/formulierung.js:290` | Wilfrid | adea91ebac | C1 | — | const art = t(x.typ === "krank" ? "Krank" : "Urlaub"); |
| `src/lib/assistent/formulierung.js:334` | Wilfrid | 0be508b285 | C1 | — | const art = t(x.typ === "krank" ? "Krank" : "Urlaub"); |
| `src/lib/assistent/handbuchIndex.js:16` | M6 | 02bd302860 | C1 | — | export const ABSCHNITTE = Object.freeze([{"h":"administrator","t":"Index par tâche","a":nu |
| `src/lib/assistent/handbuchIndexDeutsch.js:16` | M8 | 7e08abc873 | C1 | — | export const ABSCHNITTE = Object.freeze([{"h":"administrator","t":"Index nach Aufgabe","a" |
| `src/lib/assistent/wissen/gruppe-betrieb.js:249` | Z1 | 8415a913b3 | C1 | paie, hors balayage (importe la paie) | id: "abwesenheit", titel: "Abwesenheiten", ansicht: ["abwesenheiten", "urlaubverw"], quell |
| `src/lib/assistent/wissen/gruppe-betrieb.js:250` | Z1 | 8415a913b3 | C1 | paie, hors balayage (importe la paie) | beispiel: "Welche Urlaubsanträge sind offen?", |
| `src/lib/assistent/wissen/gruppe-betrieb.js:269` | Z1 | 8415a913b3 | C1 | paie, hors balayage (importe la paie) | const offenZeilen = [...offenUrlaub.map(urlaubZeile), ...(offenKrank ? [{ text: ʼKrankmeld |
| `src/lib/assistent/wissen/gruppe-betrieb.js:275` | Z1 | 8415a913b3 | C1 | paie, hors balayage (importe la paie) | const grenze = "Krankmeldungen nenne ich nur als Zahl, ohne Namen und ohne Grund."; |
| `src/lib/assistent/wissen/gruppe-betrieb.js:278` | Z1 | 8415a913b3 | C1 | paie, hors balayage (importe la paie) | urlaubHeute.map((a) => ({ text: ʼ${txt(a.name)}: Urlaub ${spanne(a.von, a.bis)}ʼ, ziel })) |
| `src/lib/assistent/wissen/gruppe-betrieb.js:283` | Z1 | 8415a913b3 | C1 | paie, hors balayage (importe la paie) | return antwort(ʼGenehmigte Urlaube ab heute: ${kommend.length}.ʼ, kommend.map((a) => ({ te |
| `src/lib/assistent/wissen/gruppe-betrieb.js:288` | Z1 | 8415a913b3 | C1 | paie, hors balayage (importe la paie) | return antwort(ʼAbwesenheiten: ${zahlWort(offen.length, "Antrag", "Anträge")} offen (${off |
| `src/lib/assistent/wissen/gruppe-betrieb.js:346` | Z1 | 8415a913b3 | C1 | paie, hors balayage (importe la paie) | beispiel: "Ist mein Urlaub genehmigt?", |
| `src/lib/assistent/wissen/gruppe-betrieb.js:365` | Z1 | 8415a913b3 | C1 | paie, hors balayage (importe la paie) | if (a.typ === "urlaub") return { text: ʼUrlaub ${spanne(a.von, a.bis)}: ${abwStatus(a.stat |
| `src/lib/assistent/wissen/gruppe-betrieb.js:369` | Z1 | 8415a913b3 | C1 | paie, hors balayage (importe la paie) | if (krank) zeilen.push({ text: ʼKrankmeldungen: ${krank}ʼ }); |
| `src/lib/assistent/wissen/vollHandeln.js:77` | Z1 | 94f9b5dedf | C1 | — | "urlaub-beantragen": { zeile: "9b376beb9c", e: "Antrag vorbereiten: Urlaub / Krankmeldung  |
| `src/lib/assistent/wissen/vollHandeln.js:88` | Z1 | 94f9b5dedf | C1 | — | "krank-melden": { zeile: "9b376beb9c", e: "Antrag vorbereiten: Urlaub / Krankmeldung / Mat |
| `src/lib/assistent/wissen/vollHandeln.js:89` | Z1 | 94f9b5dedf | C1 | — | "material-anfragen": { zeile: "9b376beb9c", e: "Antrag vorbereiten: Urlaub / Krankmeldung  |
| `src/lib/demo/kommWelt.js:178` | Claude | fcff9e5f7c | C1 | — | P(7, "verwaltung", "Verwaltung", "MA-11", "✅ Dein Urlaub 19.11.–20.11.2026 ist genehmigt.  |
| `src/lib/demo/kommWelt.js:188` | Claude | fcff9e5f7c | C1 | — | const A = (id, name, typ, status, ts, extra = {}) => ({ id: "komm-" + id, name, typ, statu |
| `src/lib/demo/kommWelt.js:190` | Claude | fcff9e5f7c | C1 | — | A("a1", "MA-17", "urlaub", "eingereicht", um(0, "06:58", jetzt), { von: "2026-12-23", bis: |
| `src/lib/demo/kommWelt.js:191` | Claude | fcff9e5f7c | C1 | — | A("a8", "MA-19", "krank", "eingereicht", um(0, "06:12", jetzt), { detail: "Krank seit Mo., |
| `src/lib/demo/kommWelt.js:192` | Claude | fcff9e5f7c | C1 | — | A("a2", "MA-15", "krank", "eingereicht", um(1, "18:40", jetzt), { detail: "Krank seit Fr., |
| `src/lib/demo/kommWelt.js:197` | Claude | fcff9e5f7c | C1 | — | A("a6", "MA-20", "urlaub", "genehmigt", um(3, "09:10", jetzt), { von: "2026-11-16", bis: " |
| `src/lib/demo/kommWelt.js:199` | Claude | fcff9e5f7c | C1 | — | A("a10", "MA-13", "urlaub", "genehmigt", um(3, "10:12", jetzt), { von: "2026-11-19", bis:  |
| `src/lib/demo/maquetteB1.demodata.js:59` | Claude | 86332b5fad | C1 | — | { id: "abt-pers", quelle: "abteilung", abteilung: "verwaltung", kurz: "VE", titel: "Verwal |
| `src/lib/demo/maquetteB1.demodata.js:86` | Claude | 86332b5fad | C1 | — | { art: "urlaub", titel: "Urlaubsantrag", an: "An Verwaltung", schritte: ["Gesendet", "In B |
| `src/lib/demoData.js:238` | M3.noms | f886462110 | C1 | paie, hors balayage (importe la paie) | {id:"demo1",typ:"urlaub",art:"Urlaub",name:"Linus Tannreich",status:"genehmigt",erstellt:i |
| `src/lib/demoData.js:239` | M3.noms | f886462110 | C1 | paie, hors balayage (importe la paie) | {id:"demo2",typ:"krank",name:"Sverre Morgental",status:"eingereicht",erstellt:iso2(heute), |
| `src/lib/demoData.js:245` | M3.noms | f886462110 | C1 | paie, hors balayage (importe la paie) | {id:"demo5",typ:"urlaub",art:"Urlaub",name:"Enno Sandmark",status:"eingereicht",erstellt:i |
| `src/lib/demoData.js:380` | M3.noms | f886462110 | C1 | paie, hors balayage (importe la paie) | demoAntrag:{id:"demo1",typ:"urlaub",art:"Urlaub",name:"Linus Tannreich",status:"genehmigt" |
| `src/lib/demoData.js:381` | Wilfrid | 0a57b509d8 | C1 | paie, hors balayage (importe la paie) | erstellt:new Date().toISOString(),von:isoDay(doNext),bis:isoDay(doNext),detail:"Urlaub – D |
| `src/lib/fehlerWortschatz.js:4` | Z1 | a0b5dde6bc | C1 | — | export const FEHLER_WORTSCHATZ = Object.freeze(["A","AAAA","AU","AUD","AUS","Abfrage","Abg |
| `src/lib/files.js:329` | Claude | 37e8f14ec9 | C1 | — | export const KRANK_AU_OHNE_NETZ_TEXT = "Krankmeldung gespeichert — sie wird gesendet, soba |
| `src/lib/funktionen.js:203` | Wilfrid | c8fd1191d9 | C1 | — | { id: "krank",    kuerzel: "Krank",   name: "Krank",                  bezahlt: true,  zusa |
| `src/lib/funktionen.js:204` | Wilfrid | c8fd1191d9 | C1 | — | { id: "urlaub",   kuerzel: "Urlaub",  name: "Urlaub",                 bezahlt: true,  zusa |
| `src/lib/rechteKatalog.js:42` | Claude | daf0a2ba8e | C1 | — | urlaubverw: ["Urlaub", "Personal & Kosten"], bestaetigungen: ["Bestätigungen (Personal)",  |
| `src/lib/rechteKatalog.js:138` | Claude | 2235804b23 | C1 | — | ["sonder.antrag_krank", "Kommunikation", "Krankmeldung entscheiden", "Entscheidet über Kra |
| `src/lib/rechteKatalog.js:139` | Claude | 60220d982e | C1 | — | ["sonder.antrag_urlaub", "Kommunikation", "Urlaubsantrag entscheiden", "Entscheidet über U |
| `src/lib/rechteKatalog.js:166` | ASM-41-42 | e4e6590e20 | C1 | — | ["lohn.urlaubkuerzung_entscheiden", "Lohn", "Kürzung des Urlaubsanspruchs entscheiden", "S |
| `src/lib/rechteKatalog.js:264` | M8 | e0f33edf69 | C1 | — | erklaerung: "Liest die AU-Dateien der Krankmeldungen; medizinische Dokumente der Personala |
| `src/lib/roles.js:82` | Wilfrid | 63c007717f | C1 | paie, hors balayage (importe la paie) | einsatzleiter:"Cockpit · Planung · Bilanz · Unterkunft & Fahrgemeinschaft · WhatsApp · Mit |
| `src/lib/roles.js:85` | Wilfrid | 73e9c8177d | C1 | paie, hors balayage (importe la paie) | verwaltung:"Mitarbeiter-Dossiers (inkl. medizinisch) · Schulungen · Urlaub-Verwaltung · Ko |
| `src/lib/roles.js:1540` | Wilfrid | 1f0173cbef | C1 | paie, hors balayage (importe la paie) | antraege: { label: "Anträge (Urlaub, Tausch, Vorschuss)", |
| `src/lib/roles.js:1746` | Claude | d9d2f52e2c | C1 | paie, hors balayage (importe la paie) | verwaltung: { label: "Personalakte & Verwaltung", standard: ["master", "chefin", "verwaltu |
| `src/lib/smart/beifahrerMitarbeiter.js:98` | Claude | 62d76fa719 | C1 | — | const ANTRAG_TYP_NAME = { urlaub: "Urlaub", krank: "Krankmeldung", abwesend: "Abwesenheit" |
| `src/lib/smart/katalog.js:118` | Wilfrid | 2a21d96a46 | C1 | — | E("plan-a9", "planung", ART.AUFTRAG, "Trag eine Krankmeldung ein.", "abwesenheiten"), |
| `src/lib/smart/katalog.js:134` | Wilfrid | 2a21d96a46 | C1 | — | E("pers-a4", "personen", ART.AUFTRAG, "Bereite die Genehmigung eines Urlaubs vor.", "urlau |
| `src/lib/smart/katalog.js:322` | Wilfrid | 2a21d96a46 | C1 | — | E("ma-f6", "mitarbeiter", ART.FRAGE, "Wie viel Urlaub habe ich noch?", null), |
| `src/lib/smart/katalog.js:329` | Wilfrid | e49caf5763 | C1 | — | E("ma-a4", "mitarbeiter", ART.AUFTRAG, "Beantrage Urlaub für mehrere Tage.", null, null, " |
| `src/lib/tutorial/kapitel/mitarbeiter.js:59` | Wilfrid | 4139268648 | C1 | — | fehler: ["Eine Angabe hier ist kein Urlaubsantrag. Urlaub stellst du unter Anträge."], |
| `src/lib/tutorial/kapitel/mitarbeiter.js:67` | Wilfrid | 4139268648 | C1 | — | { id: "verlauf", anker: null, geste: "lesen", satz: "Darunter findest du den Verlauf pro T |
| `src/lib/tutorial/kapitel/mitarbeiter.js:75` | Wilfrid | 4139268648 | C1 | — | wozu: "Urlaub, Krankmeldung und Tankbeleg gehen von hier direkt an das Büro.", |
| `src/lib/tutorial/kapitel/mitarbeiter.js:79` | M2.chef-37 | 9e0d3a17ff | C1 | — | { id: "auswahl", anker: "ma-einreichen.blatt", geste: "lesen", satz: "Hier wählst du Urlau |
| `src/lib/umzug/d7Zeilen.js:41` | Claude | ecd9efa9df | C1 | — | "state:antraege": "Überschneidung Urlaub/Abwesenheit je Person (abwesenheitUeberschneidung |
| `src/lib/vernetzung/ketten.gen.js:51` | REPRISE | 879a6f47af | C1 | zone interdite | "titel": "Krank gemeldet in der Durchführung — Krankmeldung zu klären", |
| `src/lib/vernetzung/ketten.gen.js:65` | REPRISE | 879a6f47af | C1 | zone interdite | "titel": "Mitarbeiter beantragt eine Änderung seines genehmigten Urlaubs", |
| `src/lib/vernetzung/ketten.gen.js:73` | REPRISE | 879a6f47af | C1 | zone interdite | "titel": "Verwaltung entscheidet die Urlaubsänderung", |
| `src/lib/vernetzung/ketten.gen.js:87` | REPRISE | 879a6f47af | C1 | zone interdite | "titel": "Krankmeldung (Mitarbeiter)", |
| `src/lib/vernetzung/ketten.gen.js:93` | REPRISE | 879a6f47af | C1 | zone interdite | "titel": "Urlaub beantragen (Mitarbeiter)", |
| `src/lib/vernetzung/ketten.gen.js:131` | REPRISE | 879a6f47af | C1 | zone interdite | "titel": "Einsatz-Freigabe für Urlaub entscheiden", |
| `src/lib/vernetzung/ketten.gen.js:139` | REPRISE | 879a6f47af | C1 | zone interdite | "titel": "Genehmigter Urlaub: buchen, Einsatz-Freigabe anfordern, Storno", |
| `src/lib/vernetzung/ketten.gen.js:172` | REPRISE | 879a6f47af | C1 | zone interdite | "titel": "Urlaubs- und sonstige Anträge entscheiden", |
| `src/lib/vernetzung/ketten.gen.js:181` | REPRISE | 879a6f47af | C1 | zone interdite | "titel": "Krankmeldung bestätigen", |
| `src/lib/vernetzung/ketten.gen.js:1237` | REPRISE | 879a6f47af | C1 | zone interdite | "titel": "Urlaub oder Ausfall ohne Grund -> Ersatzleute nach Wirkung zeigen", |
| `src/lib/vernetzung/ketten.gen.js:2733` | REPRISE | 879a6f47af | C1 | zone interdite | "titel": "Verfall des Urlaubsübertrags am 01.04", |
| `src/lib/vernetzung/ketten.gen.js:2741` | REPRISE | 879a6f47af | C1 | zone interdite | "titel": "Urlaubskonto führen: Jahreswechsel, Korrektur, Vorlage", |
| `src/lib/vernetzung/ketten.gen.js:2839` | REPRISE | 879a6f47af | C1 | zone interdite | "titel": "Krankmeldung ohne AU — Server-Erinnerungen 3/7/14 Tage", |
| `src/lib/vernetzung/wirkung/paie.js:28` | REPRISE | 8ce1892e09 | C1 | zone interdite | ["D4.verwaltung.einsatzFreigabe", "verwaltung.einsatzFreigabeEntscheiden", "Einsatz-Freiga |
| `src/lib/vernetzung/wirkung/paie.js:29` | REPRISE | 8ce1892e09 | C1 | zone interdite | ["D4.verwaltung.einsatzFreigabe", "verwaltung.einsatzFreigabeZurueckziehen", "Einsatz-Frei |
| `src/lib/vernetzung/wirkung/paie.js:40` | REPRISE | 8ce1892e09 | C1 | zone interdite | ["DL.lohn.abwesenheitHinweise", "lohn.abwesenheitHinweisZeigen", "Krank ab 7. Woche und Ur |
| `src/lib/vernetzung/wirkung/paie.js:41` | REPRISE | 8ce1892e09 | C1 | zone interdite | ["DL.lohn.abwesenheitHinweise", "lohn.krankSiebteWocheHinweis", "Krank ab 7. Woche und Url |
| `src/lib/vernetzung/wirkung/paie.js:162` | REPRISE | 8ce1892e09 | C1 | zone interdite | ["DL.lohn.urlaubKuerzungEntscheiden", "lohn.urlaubKuerzungEntscheiden", "Vorgeschlagene Ur |
| `src/lib/vernetzung/wirkung/paie.js:163` | REPRISE | 8ce1892e09 | C1 | zone interdite | ["DL.lohn.urlaubKuerzungEntscheiden", "lohn.urlaubKuerzungZuruecknehmen", "Vorgeschlagene  |
| `src/lib/vernetzung/wirkung/plan.js:40` | REPRISE | 4eb7942577 | C1 | zone interdite | const KRANK = "Eine Krankmeldung erfasst nur ein Mensch"; |
| `src/lib/vernetzung/wirkung/plan.js:50` | REPRISE | 4eb7942577 | C1 | zone interdite | ["abwesenheit.entscheiden", "abwesenheit.urlaubVerbuchen", "Genehmigten Urlaub verbuchen", |
| `src/lib/vernetzung/wirkung/plan.js:55` | REPRISE | 4eb7942577 | C1 | zone interdite | ["abwesenheit.krankAusDurchfuehrung", "abwesenheit.krankAusDurchfuehrungAnlegen", "Krankme |
| `src/lib/vernetzung/wirkung/plan.js:56` | REPRISE | 4eb7942577 | C1 | zone interdite | ["abwesenheit.krankAusDurchfuehrung", "abwesenheit.krankAusDurchfuehrungZuruecknehmen", "K |
| `src/lib/vernetzung/wirkung/plan.js:58` | REPRISE | 4eb7942577 | C1 | zone interdite | ["abwesenheit.maUrlaubAenderung", "abwesenheit.urlaubAenderungBeantragen", "Änderung des U |
| `src/lib/vernetzung/wirkung/plan.js:59` | REPRISE | 4eb7942577 | C1 | zone interdite | ["abwesenheit.urlaubAenderungEntscheiden", "abwesenheit.urlaubAenderungAnnehmen", "Urlaubs |
| `src/lib/vernetzung/wirkung/plan.js:107` | REPRISE | 1c721bc2b7 | C1 | zone interdite | ["app.krankmeldung", "app.krankmeldungBestaetigen", "Krankmeldung bestätigen", KRANK], |
| `src/lib/vernetzung/wirkung/plan.js:133` | REPRISE | 1c721bc2b7 | C1 | zone interdite | ["app.maKrank", "app.krankMelden", "Krank melden", MA], |
| `src/lib/vernetzung/wirkung/plan.js:147` | REPRISE | 1c721bc2b7 | C1 | zone interdite | ["app.maUrlaub", "app.urlaubBeantragen", "Urlaub beantragen", MA], |
| `src/lib/vernetzung/wirkung/planReprise.js:38` | REPRISE | 8a4c6e2958 | C1 | zone interdite | ART9: "Krankmeldungen sind Gesundheitsdaten (Art. 9 DSGVO): nur von Hand", |
| `src/lib/vernetzung/wirkung/terrainReprise.js:24` | REPRISE | c035709f90 | C1 | zone interdite | ZEITRAUM: "Eine Abwesenheit über einen Zeitraum ist ein Fakt; Krankheit sind Gesundheitsda |
| `src/lib/vernetzung/wirkung/verwUnfall.js:40` | REPRISE | 19cf6355e8 | C1 | zone interdite | { id: "unfall.krankVerknuepfen", ablauf: "D4.arbeitsunfall.melden", schritt: "arbeitsunfal |
| `src/lib/vernetzung/wirkung/verwUnfall.js:41` | REPRISE | 19cf6355e8 | C1 | zone interdite | entwurf: (c) => ({ id: c.id, tag: c.tag \|\| null }), deckel: 2, deckelGrund: "Die Verknüpfu |
| `src/lib/vernetzung/wirkung/verwVerwaltungDok.js:125` | REPRISE | e4503d6516 | C1 | zone interdite | nur("neueinstellung", "urlaubAnspruchAusFiche", "Urlaubsanspruch aus der Fiche übernehmen" |
| `src/lib/vernetzung/wirkung/verwVerwaltungKonten.js:34` | REPRISE | 872259a620 | C1 | zone interdite | const URLAUB = "Das Urlaubskonto ändert nur ein Mensch (Grundlage ist das Protokoll)"; |
| `src/lib/vernetzung/wirkung/verwVerwaltungKonten.js:52` | REPRISE | e3b04e168d | C1 | zone interdite | text: "Urlaubskonten auf Personentage umstellen", entwurf: () => ({}), deckel: 3, deckelGr |
| `src/lib/vernetzung/wirkung/verwVerwaltungKonten.js:77` | REPRISE | 872259a620 | C1 | zone interdite | nur("urlaubKonto", "urlaubJahrUebernehmen", "Urlaubsjahr übernehmen", SELBST), |
| `src/lib/vernetzung/wirkung/verwVerwaltungKonten.js:78` | REPRISE | 872259a620 | C1 | zone interdite | nur("urlaubKonto", "urlaubSpeichern", "Urlaubskonto korrigieren", URLAUB), |
| `src/lib/vernetzung/wirkung/verwVerwaltungKonten.js:79` | REPRISE | 872259a620 | C1 | zone interdite | nur("urlaubKonto", "urlaubVorlageSetzen", "Urlaubsvorlage hinterlegen", "Die Vorlage ist e |
| `src/lib/vernetzung/wirkung/verwVerwaltungKonten.js:80` | REPRISE | 872259a620 | C1 | zone interdite | nur("urlaubKonto", "urlaubVorlageEntfernen", "Urlaubsvorlage entfernen", MOTIF), |
| `src/lib/vernetzung/wirkung/verwVerwaltungKonten.js:88` | REPRISE | 872259a620 | C1 | zone interdite | nur("urlaubAntragWirkung", "urlaubVerbuchen", "Genehmigten Urlaub abbuchen", SELBST), |
| `src/lib/vernetzung/wirkung/verwVerwaltungKonten.js:90` | REPRISE | 872259a620 | C1 | zone interdite | nur("urlaubAntragWirkung", "urlaubStornieren", "Urlaub stornieren und Tage zurückbuchen",  |
| `src/lib/zwilling/drahtVorschlaege.js:35` | M9 | 619cd38d36 | C1 | — | s("S05", "glocke:antrag_neu", "abwesenheit_ersatz", { serverPruefbar: false, art: "krank", |
| `src/lib/zwilling/drahtVorschlaege.js:38` | M9 | 619cd38d36 | C1 | — | s("S08", "glocke:antrag_neu", "urlaub_antrag", { serverPruefbar: false, wenn: "Antragsart  |
| `src/modules/abwesenheit/aenderung.js:45` | Claude | c579275c77 | C1 | zone interdite | if (!antrag \|\| antrag.typ !== "urlaub") return "Nur ein Urlaub kann geändert werden."; |
| `src/modules/abwesenheit/aenderung.js:46` | Claude | c579275c77 | C1 | zone interdite | if (antrag.status !== "genehmigt") return "Nur ein genehmigter Urlaub kann geändert werden |
| `src/modules/abwesenheit/aenderung.js:51` | Claude | c579275c77 | C1 | zone interdite | if (h && aVon < h) return "Der Urlaub hat schon begonnen — vergangene Tage bleiben. Bitte  |
| `src/modules/abwesenheit/aenderung.js:62` | Claude | c579275c77 | C1 | zone interdite | for (const t of alt) if (t < h && !neu.has(t)) return "Vergangene Urlaubstage können nicht |
| `src/modules/abwesenheit/arbeitStattUrlaub.js:66` | Claude | d0102ce0b3 | C1 | zone interdite, paie, hors balayage (importe la paie) | export const URLAUB_VERGANGEN_TEXT = "Der Urlaub beginnt vor heute. An Tagen, an denen du  |
| `src/modules/abwesenheit/ausDurchfuehrung.js:29` | Claude | 8818eb740d | C1 | zone interdite | detail: "Durchführung: Krank gemeldet — zu klären" + (clean(baustelle) ? ʼ (${clean(bauste |
| `src/modules/abwesenheit/ausDurchfuehrung.js:36` | Claude | 1ac7207c35 | C1 | zone interdite | catch (e) { console.warn("[abwesenheit] Krank aus Durchführung", e); } |
| `src/modules/abwesenheit/ausDurchfuehrung.js:41` | Claude | 8818eb740d | C1 | zone interdite | titel: "Krank gemeldet (Durchführung) — Krankmeldung klären", |
| `src/modules/abwesenheit/ausDurchfuehrung.js:42` | Claude | 866bfff10b | C1 | zone interdite | text: ʼ${wer}: ${berlinDatum(t)} — die Schicht ist als „Krank gemeldet“ nicht durchgeführt |
| `src/modules/abwesenheit/ausDurchfuehrung.js:43` | Claude | 1ac7207c35 | C1 | zone interdite | + (angelegt ? "Die Krankmeldung wartet auf Bestätigung (erst dann Lohnfortzahlung, AU anfo |
| `src/modules/abwesenheit/ausDurchfuehrung.js:44` | Claude | 1ac7207c35 | C1 | zone interdite | : "Bitte die Krankmeldung erfassen (sie konnte nicht automatisch angelegt werden)."), |
| `src/modules/abwesenheit/ausDurchfuehrung.js:45` | Z1 | 7bb710d592 | C1 | zone interdite | ziel: { view: "antr" } }).then(() => true, (e) => { console.warn("[abwesenheit] Glocke Kra |
| `src/modules/abwesenheit/ausDurchfuehrung.js:54` | Claude | 01d992d8d2 | C1 | zone interdite | catch (e) { console.warn("[abwesenheit] Krank aus Durchführung zurück", e); return { ok: f |
| `src/modules/abwesenheit/components/MaAntragZurueckziehen.jsx:45` | Claude | c131e4629e | C1 | zone interdite | text: ʼ${tt(({ krank: "Krankmeldung", abwesend: "Abwesenheit", gespraech: "Mitarbeitergesp |
| `src/modules/abwesenheit/components/UrlaubAenderungen.jsx:56` | Claude | f8eea211cc | C1 | zone interdite | else if (r.wirkung && r.wirkung.ok === false) meld(tt(r.wirkung.satz \|\| "Änderung angenomm |
| `src/modules/abwesenheit/components/UrlaubArbeitHinweis.jsx:29` | Claude | bf1072846d | C1 | zone interdite, paie, hors balayage (importe la paie) | <b>⚠ {tt("Urlaub an Arbeitstagen — die Arbeit geht vor")} ({konflikte.length})</b> |
| `src/modules/abwesenheit/components/UrlaubArbeitHinweis.jsx:30` | Claude | bf1072846d | C1 | zone interdite, paie, hors balayage (importe la paie) | <div>{tt("An diesen Tagen hat der Mitarbeiter eine bezahlte Schicht: der Urlaubstag wird w |
| `src/modules/abwesenheit/components/UrlaubArbeitHinweis.jsx:35` | Claude | bf1072846d | C1 | zone interdite, paie, hors balayage (importe la paie) | ? tt("gearbeitet: Urlaubstag zählt nicht") |
| `src/modules/abwesenheit/components/UrlaubArbeitHinweis.jsx:36` | Claude | bf1072846d | C1 | zone interdite, paie, hors balayage (importe la paie) | : tt("Einsatz-Freigabe abgelehnt: die Schicht bleibt; wird sie gearbeitet, zählt der Tag n |
| `src/modules/abwesenheit/krankDfTexte.js:4` | Z1 | 7bb710d592 | C1 | zone interdite | export const KRANK_DF_GLOCKE_NICHT_GESENDET = "⚠ Benachrichtigung an die Verwaltung nicht  |
| `src/modules/abwesenheit/krankIst.js:71` | Claude | 62d76fa719 | C1 | zone interdite | teile.push("Die Krankmeldung wird bestätigt: der Mitarbeiter wird im Plan als abwesend gef |
| `src/modules/abwesenheit/krankOffenHinweis.js:25` | M9 | 1639e0a5a8 | C1 | zone interdite | export const KRANK_OFFEN_TEXT = "Krankmeldung offen"; |
| `src/modules/abwesenheit/logic.js:101` | Claude | 2d12092239 | C1 | zone interdite | ...(art === "Urlaub" ? { tage: urlaubTageOhneFeiertag(a, feiertage), ...(istUrlaubAnrechen |
| `src/modules/abwesenheit/logic.js:103` | ASM-41-42 | 23c0ec49d5 | C1 | zone interdite | ...(art === "Krank" && luAn(LU_SCHALTER.RESTURLAUB_SPALTE) ? { tage: kalendertage(a.von, a |
| `src/modules/abwesenheit/logic.js:109` | Wilfrid | 4bbd30fbb9 | C1 | zone interdite | const urlaub = genehmigt.filter((a) => a.typ === "urlaub").map((a) => mach(a, "Urlaub")); |
| `src/modules/abwesenheit/logic.js:110` | Wilfrid | 4bbd30fbb9 | C1 | zone interdite | const krank = genehmigt.filter((a) => a.typ === "krank").map((a) => mach(a, "Krank")); |
| `src/modules/abwesenheit/logic.js:346` | Wilfrid | d4762d1a65 | C1 | zone interdite | text: "Ohne AU bleibt die Krankmeldung unbelegt." }, |
| `src/modules/abwesenheit/logic.js:543` | Wilfrid | a52069d327 | C1 | zone interdite | if (!antrag) return "Krankmeldung nicht gefunden"; |
| `src/modules/abwesenheit/logic.js:544` | Wilfrid | a52069d327 | C1 | zone interdite | if (antrag.typ !== "krank") return "Nur eine Krankmeldung trägt eine AU-Bescheinigung"; |
| `src/modules/abwesenheit/logic.js:545` | Claude | da14cb8569 | C1 | zone interdite | if (antrag.fileId \|\| antrag.auVorhanden === true) return "Für diese Krankmeldung liegt ber |
| `src/modules/abwesenheit/maAntragListe.js:31` | ASM-41-42 | 00370fd0c7 | C1 | zone interdite | export function formularAusgeben(html, { oeffnen, herunterladen, dateiname = "Urlaubsantra |
| `src/modules/abwesenheit/repository.js:86` | Claude | bf256a0be5 | C1 | zone interdite | nachher: neu.status, grund: "Durchführung: Krank gemeldet — zu klären", |
| `src/modules/abwesenheit/rueckzugGlocke.js:27` | M9 | 1b488acf75 | C1 | zone interdite | const WORT = { urlaub: "Urlaubsantrag", krank: "Krankmeldung", gespraech: "Gesprächsantrag |
| `src/modules/abwesenheit/sucheQuellen.js:15` | Claude | a59ff4466d | C1 | zone interdite | ["urlaub", "Urlaub (genehmigt)"], ["krank", "Krank (bestätigt)"], |
| `src/modules/abwesenheit/urlaubFeiertageQuelle.js:49` | M3 | 1f730e12bd | C1 | zone interdite | export const URLAUB_FEIERTAGE_UNGELESEN_TEXT = "Feiertage aus den Lohn-Einstellungen nicht |
| `src/modules/abwesenheit/urlaubGenehmigung.js:59` | Claude | 7c463792db | C1 | zone interdite | if (v.art === "unbezahlt") return "Unbezahlt frei · nicht vom Urlaubskonto"; |
| `src/modules/abwesenheit/urlaubGenehmigung.js:60` | Claude | 7c463792db | C1 | zone interdite | if (v.art === "bezahltNichtVomKonto") return "⚠ Sonstiges/Fortbildung = bezahlt, nicht vom |
| `src/modules/abwesenheit/urlaubGenehmigung.js:61` | Claude | 6c37b894b3 | C1 | zone interdite | if (v.art === "ohneKonto") return "Kein Urlaubskonto — die Tage werden gezählt, ein Konto  |
| `src/modules/abwesenheit/urlaubGenehmigung.js:65` | Claude | 7c463792db | C1 | zone interdite | if (v.vorher == null) return ʼ${v.tage} Urlaubstag(e)${folge} · Rest unbekannt (kein Anspr |
| `src/modules/abwesenheit/urlaubGenehmigung.js:74` | Claude | 7c463792db | C1 | zone interdite | ? "Diese Tage werden bezahlt, aber NICHT vom Urlaubskonto abgezogen." |
| `src/modules/abwesenheit/urlaubGenehmigung.js:75` | Claude | 7c463792db | C1 | zone interdite | : "Unbezahlte Freistellung — nichts wird vom Urlaubskonto abgezogen.") + " Der Mitarbeiter |
| `src/modules/abwesenheit/urlaubGenehmigung.js:78` | Claude | 7c463792db | C1 | zone interdite | return "Die beantragten Tage werden vom Urlaubskonto abgezogen." + (zeile ? " " + zeile +  |
| `src/modules/abwesenheit/urlaubGenehmigung.js:114` | Claude | 7c463792db | C1 | zone interdite | return "Die Urlaubstage werden dem Konto wieder gutgeschrieben. Der Mitarbeiter wird benac |
| `src/modules/abwesenheit/wirkung.js:84` | Claude | 59a47408fd | C1 | zone interdite, paie, hors balayage (importe la paie) | if (!m) { sage(tt("Mitarbeiter nicht in Stammdaten — Urlaub nicht verbucht"), "err"); retu |
| `src/modules/abwesenheit/wirkung.js:96` | Claude | 59a47408fd | C1 | zone interdite, paie, hors balayage (importe la paie) | sage("Urlaubstage konnten NICHT vom Konto abgezogen werden", "err"); |
| `src/modules/abwesenheit/wirkung.js:99` | Claude | 6c37b894b3 | C1 | zone interdite, paie, hors balayage (importe la paie) | if (r.tage > 0) sage(r.kontoNeu ? ʼ🏖 ${r.tage} ${tt("Urlaubstag(e) gezählt — Urlaubskonto |
| `src/modules/abwesenheit/wirkung.js:102` | Claude | 59a47408fd | C1 | zone interdite, paie, hors balayage (importe la paie) | else if (r.schonGedeckt) sage(ʼ🏖 ${tt("Tage schon durch anderen Urlaub gezählt — 0 abgezo |
| `src/modules/abwesenheit/wirkung.js:114` | Claude | 59a47408fd | C1 | zone interdite, paie, hors balayage (importe la paie) | titel: tt("Urlaub genehmigt — Einsatz freigeben?"), |
| `src/modules/abwesenheit/wirkung.js:135` | Claude | 89a4b32799 | C1 | zone interdite, paie, hors balayage (importe la paie) | const txt = ʼ${a.name}: ${tage} ${tt("Urlaubstag(e) fallen in eine Krankmeldung")} (${tagD |
| `src/modules/abwesenheit/wirkung.js:136` | Claude | 59a47408fd | C1 | zone interdite, paie, hors balayage (importe la paie) | + (au ? tt("AU liegt vor — die Tage gehen aufs Urlaubskonto zurück.") |
| `src/modules/abwesenheit/wirkung.js:137` | Claude | 59a47408fd | C1 | zone interdite, paie, hors balayage (importe la paie) | : tt("Ohne AU zählen sie weiter als Urlaub — sobald die AU vorliegt, gehen sie aufs Konto  |
| `src/modules/abwesenheit/wirkung.js:141` | Claude | 59a47408fd | C1 | zone interdite, paie, hors balayage (importe la paie) | titel: tt("Krank im genehmigten Urlaub — Urlaubskonto prüfen"), |
| `src/modules/abwesenheit/wirkung.js:143` | Claude | 59a47408fd | C1 | zone interdite, paie, hors balayage (importe la paie) | sage(ʼ⚠ ${tage} ${tt("Urlaubstag(e) fallen in eine Krankmeldung — Urlaubskonto prüfen")}ʼ, |
| `src/modules/abwesenheit/wirkung.js:158` | Claude | 065bb238d8 | C1 | zone interdite, paie, hors balayage (importe la paie) | id: "antrag:" + a.id, titel: "Neu: Krankmeldung", |
| `src/modules/abwesenheit/wirkung.js:176` | ASM-41-42 | 7e6cdbe0b0 | C1 | zone interdite, paie, hors balayage (importe la paie) | id: "antrag:" + a.id, titel: tt("Krankmeldung zurückgenommen — wieder verfügbar"), |
| `src/modules/abwesenheit/wirkung.js:193` | Claude | 59a47408fd | C1 | zone interdite, paie, hors balayage (importe la paie) | akteur: akteur \|\| "Verwaltung", grund: clean(grund) \|\| "Antrag storniert — Urlaub zurückge |
| `src/modules/abwesenheit/wirkung.js:222` | Claude | c579275c77 | C1 | zone interdite, paie, hors balayage (importe la paie) | satz: ʼUrlaub verkürzt — ${d} ${tt("Urlaubstag(e) zurückgebucht")}ʼ }; |
| `src/modules/abwesenheit/wirkung.js:226` | Claude | c579275c77 | C1 | zone interdite, paie, hors balayage (importe la paie) | satz: "Urlaub verkürzt — die verbleibenden Tage konnten NICHT neu verbucht werden" }; |
| `src/modules/abwesenheit/wirkung.js:238` | Claude | 59a47408fd | C1 | zone interdite, paie, hors balayage (importe la paie) | const lbl = label \|\| (a.typ === "krank" ? "Krankmeldung (AU)" : a.typ === "urlaub" ? "Urla |
| `src/modules/antraege/logic.js:247` | Claude | bfe227150b | C1 | paie, hors balayage (importe la paie) | export const URLAUB_ARTEN = ["Urlaub", "Unbezahlt frei", "Fortbildung", "Sonstiges"]; /**  |
| `src/modules/antraege/logic.js:981` | Claude | aae2db0af4 | C1 | paie, hors balayage (importe la paie) | urlaub: "Urlaub beantragen", krank: "Krankmeldung senden", gespraech: "Gespräch anfragen", |
| `src/modules/arbeitsunfall/logic.js:30` | M1.ba-19 | 94b4747be5 | C1 | — | export const AU_HINWEIS = "Du bist arbeitsunfähig: bitte zusätzlich eine Krankmeldung schi |
| `src/modules/assistent/handeln.js:237` | M2 | 24ae038ff9 | C1 | — | zeilen: (von) => [["Antrag", "Urlaub"], ["Wann", von]].filter(([, w]) => w), |
| `src/modules/assistent/handeln.js:239` | M2 | 24ae038ff9 | C1 | — | id: "antrag-vorbereiten", titel: "Urlaubsformular öffnen", stufe: STUFE.AUSFUEHREN, |
| `src/modules/assistent/handeln.js:240` | M2 | 24ae038ff9 | C1 | — | schritte: [{ porte: ANTRAG_TUER, args: { art: "urlaub", zeit: l.zeit \|\| null }, text: "Das |
| `src/modules/assistent/handeln.js:241` | M2 | 24ae038ff9 | C1 | — | vorschau: ["Das Urlaubsformular öffnen", "Du trägst den Tag ein und schickst den Antrag se |
| `src/modules/assistent/handeln.js:246` | M2 | 24ae038ff9 | C1 | — | zeilen: (von) => [["Antrag", "Krankmeldung"], ["Ab", von]].filter(([, w]) => w), |
| `src/modules/assistent/handeln.js:248` | M2 | 24ae038ff9 | C1 | — | id: "antrag-vorbereiten", titel: "Krankmeldung öffnen", stufe: STUFE.AUSFUEHREN, |
| `src/modules/assistent/handeln.js:249` | M2 | 24ae038ff9 | C1 | — | schritte: [{ porte: ANTRAG_TUER, args: { art: "krank", zeit: l.zeit \|\| null }, text: "Die  |
| `src/modules/assistent/handeln.js:250` | M2 | 24ae038ff9 | C1 | — | vorschau: ["Die Krankmeldung öffnen", "Du trägst die Tage ein, fügst das AU-Foto an und sc |
| `src/modules/assistent/maHeute.js:51` | M2 | a3e1297faa | C1 | paie, hors balayage (importe la paie) | Object.freeze({ id: "mein_antrag", satz: "Urlaub beantragen" }), |
| `src/modules/audit/components/QmUebersicht.jsx:283` | Claude | 7be2a5759a | C1 | — | <b className="qmu-rest-t">{tt("Offene Urlaubsanträge")}</b> |
| `src/modules/audit/components/QmUebersicht.jsx:315` | Claude | 7be2a5759a | C1 | — | {tt("Kein offener Urlaubsantrag gelesen — ob die Liste leer ist oder nicht antwortet, sagt |
| `src/modules/chat/einreichen.js:40` | Claude | bfaa497ea1 | C1 | — | { id: "urlaub", label: "Urlaub", ikone: "🏖", vorlage: "Urlaubsantrag: ", formular: { moda |
| `src/modules/chat/einreichen.js:41` | Claude | bfaa497ea1 | C1 | — | { id: "krank", label: "Krankmeldung", ikone: "🤒", vorlage: "Krankmeldung: ", formular: {  |
| `src/modules/chat/gesendetAnsicht.js:17` | Claude | fb52ba59cc | C1 | paie, hors balayage (importe la paie) | const TITEL = { urlaub: "Urlaubsantrag", krank: "Krankmeldung", vorschuss: "Vorschuss", ko |
| `src/modules/chat/status.js:21` | Claude | 64177f48e3 | C1 | — | { emoji: "🌴", text: "Urlaub" }, |
| `src/modules/chat/teamRechte.js:27` | Claude | f7431a9575 | C1 | — | urlaub: "Urlaub beantragt", krank: "Krank gemeldet", abwesend: "Abwesenheit gemeldet", |
| `src/modules/dateien/SpeicherView.jsx:158` | ASM-41-42 | bf3d9a1ad9 | C1 | — | sub="Alle empfangenen Dateien (Krankmeldungen, Leistungsnachweise, Lohn) auf einmal lösche |
| `src/modules/datencenter/logic.js:46` | Wilfrid | 1ccdfa422d | C1 | — | { id: "au",          label: "Krank- & Urlaubsnachweise", ic: "🩺", ord: 65, rollen: ["verw |
| `src/modules/datencenter/logic.js:497` | Wilfrid | 1ccdfa422d | C1 | — | name: a.fname \|\| (a.typ === "krank" ? "Krankmeldung / AU" : "Nachweis"), |
| `src/modules/dispoteam/komm/KommRubriken.jsx:117` | DIAG | 786944e386 | C1 | — | <p className="rq-lead">{tt("Angemeldet als")} {tt(DROLE_LABEL[drole] \|\| drole \|\| "")}.{reg |
| `src/modules/dispoteam/komm/kommRubriken.js:72` | Claude | fcff9e5f7c | C1 | — | urlaub: { l: "Urlaub / Abwesenheit", i: "sun", c: "var(--tm-gold-mitte)" }, |
| `src/modules/dispoteam/komm/kommRubriken.js:73` | Claude | f33aba5e24 | C1 | — | krank: { l: "Krankmeldung (AU)", i: "med", c: "var(--km-antr-krank,var(--crit))" }, |
| `src/modules/dispoteam/komm/kommRubriken.js:148` | Claude | 54b82c6cde | C1 | — | const kurz = (k) => ({ urlaub: "Urlaub", krank: "Krankmeldung", sonstige: "Sonstiges" }[k] |
| `src/modules/dispoteam/modern.js:126` | Claude | 2cf3a1ca2d | C1 | — | { emoji: "🤒", text: "Krank" }, { emoji: "🌴", text: "Urlaub" }, |
| `src/modules/dokumentation/buecher/verwaltung.js:113` | Claude | 3c68ccf7d5 | C1 | — | .map((a) => (mitGesundheit \|\| a.art !== "Krank" ? a : { ...a, art: "Abwesend" })); |
| `src/modules/dokumentation/buecher/verwaltung.js:115` | Claude | 77097a8ab2 | C1 | — | const zeilen = meineAbw.map((a) => { const au = ohneAU.find((x) => x.id === (a.antragId \|\| |
| `src/modules/dokumentation/buecher/verwaltung.js:117` | Claude | 908ca4ad7d | C1 | — | for (const a of zeilen) { if (a.art === "Urlaub") { if (a.nichtVomKonto) freiTage += tageI |
| `src/modules/dokumentation/buecher/verwaltung.js:157` | Claude | 908ca4ad7d | C1 | — | { label: "Urlaubstage", wert: urlaubTage, ...(freiTage ? { sub: ʼ+ ${freiTage} ${NICHT_VOM |
| `src/modules/dokumentation/buecher/verwaltung.js:158` | Claude | 3c68ccf7d5 | C1 | — | ...(mitGesundheit ? [{ label: "Kranktage", wert: krankTage }] : []), |
| `src/modules/dokumentation/buecher/verwaltung.js:170` | Claude | 3c68ccf7d5 | C1 | — | if (!mitGesundheit) buch.hinweise.push("Fassung ohne Gesundheitsangaben: Krankheit, AU und |
| `src/modules/dokumentation/repository.js:1068` | Claude | 3c68ccf7d5 | C1 | paie, hors balayage (importe la paie) | if (ohneBetraegeLeser) buch.hinweise.push("Fassung ohne Beträge und ohne Gesundheitsangabe |
| `src/modules/durchfuehrung/bestaetigenPruefung.js:50` | Claude | 62d76fa719 | C1 | zone interdite | if (a && PRAESENT.has(txt(p.anwesend))) widerspruch.push({ name: p.name, typ: a.typ === "k |
| `src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx:589` | M1.a2-ma | 75f6f2d5b1 | C1 | zone interdite, paie, hors balayage (importe la paie) | <span data-anker="durchfuehrung.krank-df-zuruecknehmen">↩ {tt("Feststellung zurücknehmen") |
| `src/modules/durchfuehrung/krankZurueck.js:34` | ASM-41-42 | 7e6cdbe0b0 | C1 | zone interdite | titel: "Krank gemeldet zurückgenommen (Durchführung) — Krankmeldung prüfen", |
| `src/modules/durchfuehrung/krankZurueck.js:36` | ASM-41-42 | 7e6cdbe0b0 | C1 | zone interdite | + "Die automatisch eröffnete Krankmeldung dieses Tages bitte prüfen und gegebenenfalls abl |
| `src/modules/durchfuehrung/logic.js:50` | Wilfrid | 0c0535c443 | C1 | zone interdite, paie, hors balayage (importe la paie) | { id: "krank",            label: "Krank gemeldet" }, |
| `src/modules/durchfuehrung/repository.js:352` | Z1 | 7bb710d592 | C1 | zone interdite, paie, hors balayage (importe la paie) | let krankZurueck = null; if (status === "offen" && vorherSt === "nicht_durchgefuehrt" && ( |
| `src/modules/einsatzsteuerung/components/ImportVorschau.jsx:259` | Wilfrid | 99934b79ae | C1 | zone interdite | <div className="hint">{tt("Sie werden nicht ins Urlaubsmodul übernommen. Prüfe sie selbst, |
| `src/modules/einsatzsteuerung/logic.js:512` | Claude | 1841771ec3 | C1 | zone interdite, paie, hors balayage (importe la paie) | text: abw.typ === "krank" ? "Krank" : abw.typ === "abwesend" ? "Abwesend" : "Urlaub genehm |
| `src/modules/einsatzsteuerung/logic.js:1425` | Claude | 1841771ec3 | C1 | zone interdite, paie, hors balayage (importe la paie) | .map((a) => ({ art: a.typ === "krank" ? "Krank" : a.typ === "abwesend" ? "Abwesend" : "Url |
| `src/modules/gemeinsam/zentralen.js:137` | Claude | ed6a93ed82 | C1 | — | { view: "abwesenheiten", unter: "Urlaub, Krankheit, Abwesenheiten." }, |
| `src/modules/gemeinsam/zentralen.js:179` | Claude | ed6a93ed82 | C1 | — | satz: "Dokumente, Schulungen, Urlaub, PSA und medizinische Unterlagen der Mitarbeiter.", |
| `src/modules/gemeinsam/zentralen.js:183` | Claude | ed6a93ed82 | C1 | — | { view: "urlaubverw", unter: "Urlaub verwalten." }, |
| `src/modules/ma-einreichen/MaC2Antrag.jsx:19` | M3 | f62359f0df | C1 | vue MA | import KrankUnfallFeld, { KRANK_UNFALL_WAEHLEN } from "../arbeitsunfall/components/KrankUn |
| `src/modules/ma-einreichen/MaC2Antrag.jsx:90` | M1.ba-19 | 94b4747be5 | C1 | vue MA | if (unfallAn && unfall.an && unfall.id) { try { await arbeitsunfallRepository.krankVerknue |
| `src/modules/ma-einreichen/MaC2Einreichen.jsx:55` | Z1 | a15f969438 | C1 | vue MA | <b>Krank&shy;meldung</b> |
| `src/modules/ma-einreichen/MaC2Einreichen.jsx:66` | Claude | db39c76af7 | C1 | vue MA | <b>{"Urlaub & Abwesenheit"}</b> |
| `src/modules/ma-einreichen/MaC2Einreichen.jsx:175` | Claude | c2e1af4539 | C1 | vue MA | <div className="mx-sheet on" role="dialog" aria-modal="true" aria-label="Krankmeldung (AU) |
| `src/modules/ma-einreichen/MaC2Einreichen.jsx:189` | Claude | 2173374851 | C1 | vue MA | <b className="mx-xs">Krankmeldung (AU)</b> |
| `src/modules/ma-einreichen/ma-c2-verdrahtung.js:4` | M1.a2-ma | e51728cd16 | C1 | vue MA | export const EINREICHEN_ZURUECK_EVENT = "ma-einreichen:zurueck"; export function zurueckMe |
| `src/modules/ma-einreichen/ma-c2-verdrahtung.js:18` | Claude | 203555f811 | C1 | vue MA | export const ANTRAG_LABEL = Object.freeze({ krank: "Krankmeldung (AU)", gespraech: "Mitarb |
| `src/modules/ma-profil/ProfilMaquette.jsx:716` | Claude | 0faa7dc599 | C1 | paie, hors balayage (importe la paie), vue MA | <p className="mx-hint2">{tt("✓ frei · ✚ möchte gern zusätzlich arbeiten · ✕ nicht verfügba |
| `src/modules/maDesign2/stunden/Stunden.jsx:66` | Claude | 45c1c62925 | C1 | paie, hors balayage (importe la paie), vue MA | const tage = Object.entries(belegt \|\| {}).filter(([t, k]) => k === "Urlaub" && t > heuteIs |
| `src/modules/maDesign2/stunden/Stunden.jsx:326` | M6.diag | 95de196c34 | C1 | paie, hors balayage (importe la paie), vue MA | const buerotage = bueroAn ? <div className="mx-q-buero" data-anker="ma-stunden-buerotage"> |
| `src/modules/maDesign2/stunden/Stunden.jsx:329` | Claude | b49813f9b3 | C1 | paie, hors balayage (importe la paie), vue MA | <div className="mx-sec-h"><h3>{tt("Urlaub & Stundenkonto")}</h3></div> |
| `src/modules/maDesign2/stunden/Stunden.jsx:331` | M2 | 9798523aa4 | C1 | paie, hors balayage (importe la paie), vue MA | <div className="mx-ur"><span>{tt("Urlaubsanspruch")} {yr}</span><b>{anz.wert == null ? (ur |
| `src/modules/maDesign2/stunden/Stunden.jsx:336` | M9 | 4c3a08f745 | C1 | paie, hors balayage (importe la paie), vue MA | {erklAn && <p className="mx-hint2" data-testid="urlaub-stand-hinweis">{tt("Stand aus der U |
| `src/modules/maDesign2/stunden/Stunden.jsx:338` | Z1 | e75909c02d | C1 | paie, hors balayage (importe la paie), vue MA | <div className="mx-ur"><span>{tt("davon Gutschrift (Urlaub/Krank/Feiertag)")}</span><b dat |
| `src/modules/maDesign2/stunden/Stunden.jsx:343` | M9 | 4c3a08f745 | C1 | paie, hors balayage (importe la paie), vue MA | : <p className="mx-hint2">{tt("Stand aus der Urlaubs-Verwaltung, nicht neu berechnet. „Ver |
| `src/modules/maDesign2/stunden/Stunden.jsx:344` | Claude | 2d81703b86 | C1 | paie, hors balayage (importe la paie), vue MA | {onUrlaub && <button className="mx-btn line full" data-anker="ma-stunden-urlaub" onClick={ |
| `src/modules/maDesign2/stunden/Stunden.jsx:376` | Z1 | e75909c02d | C1 | paie, hors balayage (importe la paie), vue MA | <div className="mx-ur"><span>{tt("davon Gutschrift (Urlaub/Krank/Feiertag)")}</span><b>{ni |
| `src/modules/maTeamB1/seedPalette.maTeamB1.js:47` | Claude | 0c381b9707 | C1 | vue MA | letzterText: "✅ Dein Urlaub 19.11.–20.11.2026 ist genehmigt. 2 Tage vom Urlaubskonto abgeb |
| `src/modules/maTeamB1/seedPalette.maTeamB1.js:80` | Claude | 7617bc20aa | C1 | vue MA | "abt:verwaltung:ma-13": [{ von: "Verwaltung", text: "✅ Dein Urlaub 19.11.–20.11.2026 ist g |
| `src/modules/maTeamB1/seedPalette.maTeamB1.js:95` | Claude | 5df58a6d56 | C1 | vue MA | { id: "n3", titel: "Urlaub genehmigt", text: "19.11.–20.11.2026 · 2 Tage abgebucht", erste |
| `src/modules/mitteilungen/warteschlange.js:205` | Claude | 7c1388118d | C1 | — | const ANTRAG_WORT = { urlaub: "Urlaubsantrag", krank: "Krankmeldung", sonstige: "Antrag",  |
| `src/modules/notifications/repository.js:113` | Wilfrid | 81780682b2 | C1 | paie, hors balayage (importe la paie) | titel: "Neue Krankmeldung", created_at: vor(2), deadline: in_(4), |
| `src/modules/notifications/repository.js:114` | M3.noms | f886462110 | C1 | paie, hors balayage (importe la paie) | text: "Sverre Morgental hat sich krankgemeldet — Ersatz für Speyer Bf prüfen.", |
| `src/modules/planspiel1215/host/planspiel.gen.js:12` | Claude | 7efc8f5adc | C1 | zone interdite | window.PL_DATEI = { "daten.json": JSON.parse("{\"_quelle\":\"scripts/planspiel-1215/zahlen |
| `src/modules/planspiel1215/host/planspiel.gen.js:13` | Claude | 7efc8f5adc | C1 | zone interdite | "element-motor.json": JSON.parse("{\"_was\":\"Registre « point dessiné → moteur réel → écr |
| `src/modules/planspiel1215/host/planspiel.gen.js:14` | Claude | 7efc8f5adc | C1 | zone interdite | "stadt.json": JSON.parse("{\"_quelle\":\"scripts/planspiel-1215/stadt-daten.mjs — Profile  |
| `src/modules/planspiel1215/host/planspiel.gen.js:16` | Claude | 027b848095 | C1 | zone interdite | "katalog-1213.json": JSON.parse("{\"_quelle\":\"docs/ZWILLING-1213/KATALOG-1213.json (ohne |
| `src/modules/planspiel1215/host/planspiel.gen.js:17` | Claude | 027b848095 | C1 | zone interdite | window.PL_GEN = JSON.parse("{\"schluessel\":{\"_quelle\":\"scripts/planspiel-1215/schluess |
| `src/modules/planspiel1215/host/planspiel.gen.js:969` | Claude | 7efc8f5adc | C1 | zone interdite | satz: "Störungen kommen von außen in die Kette: Krankmeldung, Planänderung, Panne, ein Nac |
| `src/modules/planspiel1215/host/planspiel.gen.js:1508` | Claude | 7efc8f5adc | C1 | zone interdite | const KAT_ZEILEN = [{"id":"9c0a071882","d":"terrain","m":"ma-einreichen","b":"MA-App › Ein |
| `src/modules/planspiel1215/host/planspiel.gen.js:1556` | Claude | 7efc8f5adc | C1 | zone interdite | "stoer.krank": [["E-0038", "Krankmeldung (geschützt, nie Motiv, nie Name)"], ["E-0039", "A |
| `src/modules/planspiel1215/host/planspiel.gen.js:2853` | Claude | 7efc8f5adc | C1 | zone interdite | const TITEL = {"abwesenheit_ersatz":["Krankmeldung oder Absage: Ersatz und Folgen (Ergänzu |
| `src/modules/planspiel1215/host/planspiel.gen.js:2857` | Claude | 7efc8f5adc | C1 | zone interdite | const VH = {"V":{"band":{"c":true,"s":null,"t":"Was die Bande selbst zeigt","d":null,"m":[ |
| `src/modules/planspiel1215/host/planspiel.gen.js:2959` | Claude | 7efc8f5adc | C1 | zone interdite | { id: "ter.einreichen", t: "Einreichen (krank, Urlaub, Unfall)", satz: "Nach dem Senden si |
| `src/modules/planspiel1215/host/planspiel.gen.js:2977` | Claude | 7efc8f5adc | C1 | zone interdite | const EV_INV = { krank: ["S-002", "Propagation 1 — Krankmeldung"], planaenderung: ["S-003" |
| `src/modules/planspiel1215/host/planspiel.gen.js:4003` | REPRISE | d93623e857 | C1 | zone interdite | window.ZS_STELL = [{"k":"soll.gesamt","t":"Soll","g":"Soll","n":"Gesamt-Soll","art":"zahl" |
| `src/modules/planspiel1215/host/planspiel.gen.js:4013` | Claude | 7efc8f5adc | C1 | zone interdite | const PAARE = [{"inv":"I-0019","gruppe":"Regelkreis: Ist-Messung","was":"LN akzeptiert/unt |
| `src/modules/planspiel1215/host/planspiel.gen.js:4079` | Claude | 7efc8f5adc | C1 | zone interdite | { inv: "I073 · I050", name: "Ablauf ergänzt Kette · Abwesenheit", von: ["abl.abwesenheit_e |
| `src/modules/planspiel1215/host/planspiel.gen.js:4092` | Claude | 7efc8f5adc | C1 | zone interdite | { inv: "I163", name: "Krankmeldung startet die Ersatz-Kette", von: ["mod.abwesenheiten"],  |
| `src/modules/planspiel1215/host/planspiel.gen.js:4124` | Claude | 7efc8f5adc | C1 | zone interdite | { inv: "I010", name: "Vorsteuerung → Ersatz", von: ["rk.vorsteuerung", "zw.tuerme"], nach: |
| `src/modules/planspiel1215/host/planspiel.gen.js:4128` | Claude | 7efc8f5adc | C1 | zone interdite | { inv: "I167", name: "Einreichen → Büro", von: ["prof.mitarbeiter"], nach: [["mod.abwesenh |
| `src/modules/planspiel1215/host/planspiel.gen.js:4148` | Claude | 7efc8f5adc | C1 | zone interdite | ["I-0049","Störung → … → Profil (Krankmeldung)","sig.schicht_problem",["g3"],"an das Glied |
| `src/modules/planspiel1215/host/planspiel.gen.js:4149` | Claude | 7efc8f5adc | C1 | zone interdite | ["I-0053","Störung → … → Profil (Krankmeldung)","kat",["ver.master.chefin"],"Karte an das  |
| `src/modules/planspiel1215/host/planspiel.gen.js:4150` | Claude | 7efc8f5adc | C1 | zone interdite | ["I-0061","Störung → … → Profil (Krankmeldung)","stoer",["sig.pflicht_vor_einsatz"],"Stufe |
| `src/modules/planspiel1215/host/planspiel.gen.js:4189` | Claude | 7efc8f5adc | C1 | zone interdite | ["I-0252","Katalog → Profile (Verteilung)","prof.mitarbeiter",["rk.alarm"],"Antrag (Urlaub |
| `src/modules/planspiel1215/host/planspiel.gen.js:4220` | Claude | 7efc8f5adc | C1 | zone interdite | ["I-0348","Module (Kap. 6): Wechselwirkungen in den Vierteln","prof.mitarbeiter",["rk.alar |
| `src/modules/planspiel1215/host/planspiel.gen.js:4386` | Claude | 7efc8f5adc | C1 | zone interdite | { t: "Fr 06:10", text: "Krankmeldung am Freitag: eine Störung trifft die Schicht (erfunden |
| `src/modules/planspiel1215/host/planspiel.gen.js:4389` | Claude | 7efc8f5adc | C1 | zone interdite | { t: "Di 09:00", text: "Warum? LN zu spät ← Unterschrift fehlt ← Sakra gewechselt ← Krankm |
| `src/modules/planspiel1215/host/planspiel.gen.js:5007` | Claude | 7efc8f5adc | C1 | zone interdite | "uw.1": ["E-0790 Objekt Antrag (Abwesenheit, Urlaub) — Glied 2"], |
| `src/modules/planspiel1215/host/planspiel.gen.js:5202` | Claude | 7efc8f5adc | C1 | zone interdite | { t: "Krank", text: "Krankmeldung → „AU-Bescheinigung hochladen“ (Verwaltung) → Lohn frei  |
| `src/modules/planspiel1215/host/planspiel.gen.js:5234` | Claude | 7efc8f5adc | C1 | zone interdite | if (id === "zeit.montag") return { name: "▶ Montag 05:40 → 05:52", art: "Der Montagmorgen  |
| `src/modules/planspiel1215/host/planspiel.gen.js:11089` | Claude | 7efc8f5adc | C1 | zone interdite | wenn: "Antragsart Krankmeldung", |
| `src/modules/planspiel1215/host/planspiel.gen.js:11090` | Claude | 7efc8f5adc | C1 | zone interdite | frage: "Krankmeldung ist ein Abwesenheits-Signal: nur als Name" |
| `src/modules/planspiel1215/host/planspiel.gen.js:11096` | Claude | 7efc8f5adc | C1 | zone interdite | wenn: "Antragsart Urlaub" |
| `src/modules/planspiel1215/host/planspiel.gen.js:13822` | Claude | 7efc8f5adc | C1 | zone interdite | "chefin:entscheidung_2t": ["Urlaubsantrag genehmigen / ablehnen", "Vorschuss genehmigen /  |
| `src/modules/planspiel1215/host/planspiel.gen.js:13833` | Claude | 7efc8f5adc | C1 | zone interdite | "einsatzleiter:abwesenheit_tag": ["Krankmeldung bestätigen / ablehnen", "Anwesenheit quali |
| `src/modules/planspiel1215/host/planspiel.gen.js:13974` | Claude | 7efc8f5adc | C1 | zone interdite | h("Urlaubsantrag genehmigen / ablehnen", "6b630ac89e"), |
| `src/modules/planspiel1215/host/planspiel.gen.js:13996` | Claude | 7efc8f5adc | C1 | zone interdite | h("Krankmeldung bestätigen / ablehnen", "5366475675"), |
| `src/modules/planspiel1215/host/planspiel.gen.js:14004` | Claude | 7efc8f5adc | C1 | zone interdite | h("Urlaubskonto prüfen", "d89f26f139") |
| `src/modules/planspiel1215/host/planspiel.gen.js:14539` | Claude | 7efc8f5adc | C1 | zone interdite | const ANTRAG_WORT = { krank: "Krankmeldung", urlaub: "Urlaubsantrag", vorschuss: "Antrag a |
| `src/modules/planspiel1215/host/planspiel.gen.js:14585` | Claude | 7efc8f5adc | C1 | zone interdite | { id: "org.voraus", typ: "organ", name: "Vorausschau", kurz: "sieht, was kommt", wer: "zwi |
| `src/modules/planspiel1215/host/planspiel.gen.js:14603` | Claude | 7efc8f5adc | C1 | zone interdite | { id: "rk.stoerung", typ: "aussen", name: "Störungen", kurz: "kommen von außen", wer: "zwi |
| `src/modules/planspiel1215/host/planspiel.gen.js:14838` | Claude | 7efc8f5adc | C1 | zone interdite | "ma.band": { name: "„Dein Stand“ auf Heute (Mitarbeiter-App)", satz: "Die Person sieht auf |
| `src/modules/planspiel1215/host/planspiel.gen.js:16210` | Claude | 7efc8f5adc | C1 | zone interdite | const MELDUNG = { krank: "Krankmeldung", urlaub: "Urlaubsantrag", vorschuss: "Vorschuss",  |
| `src/modules/planspiel1215/host/planspiel.gen.js:16432` | Claude | 7efc8f5adc | C1 | zone interdite | const ANTRAG = { krank: "Krankmeldung", urlaub: "Urlaubsantrag", vorschuss: "Antrag auf Vo |
| `src/modules/planspiel1215/host/planspiel.gen.js:17107` | Claude | 7efc8f5adc | C1 | zone interdite | if (q.length < 2) { ziel.innerHTML = ʼ<p class="pl-hinweis">Suche in ${PL.zahl(INDEX.lengt |
| `src/modules/planspiel1215/lesen/geschichten.js:108` | REPRISE | 13b93ccaaa | C1 | zone interdite | { id: "krankmeldung", fakt: "ausfall", bild: "krank", name: "Ausfall (aus Krankmeldung)",  |
| `src/modules/planspiel1215/lesen/geschichten.js:127` | REPRISE | 13b93ccaaa | C1 | zone interdite | const ANTRAG = Object.freeze({ krank: "Krankmeldung", urlaub: "Urlaubsantrag", vorschuss:  |
| `src/modules/signale1216/signalPlan.js:268` | REPRISE | dcf975f9a4 | C1 | zone interdite | T("krankmeldung_neu", "Krankmeldung eingegangen", "d1_app_krankmeldung#1", ["einsatzleiter |
| `src/modules/stammdaten/StammdatenSchirm.jsx:1145` | M3.noms | f58b77e366 | C1 | zone interdite, paie, hors balayage (importe la paie) | <thead><tr><th>{tt("Name")}</th><th>{tt("Startpunkt")}</th><th>{tt("Telefon")}</th><th>{tt |
| `src/modules/stammdaten/StammdatenSchirm.jsx:1172` | M3.ma-b | 366182bf01 | C1 | zone interdite, paie, hors balayage (importe la paie) | <td data-lbl={tt("Urlaub/J.")}><GeduldigesFeld className="inp cell w-menge" disabled={!maD |
| `src/modules/stammdaten/StammdatenSchirm.jsx:1173` | M3 | 5c473d1e04 | C1 | zone interdite, paie, hors balayage (importe la paie) | pruefen={(v)=>zahlUrteil(v,{min:0,max:365,ganz:true})} onCommit={(v)=>{if(stammSchalterAn( |
| `src/modules/stammdaten/austrittLohnGlocke.js:33` | M3 | 0f77312bea | C1 | zone interdite | export const URLAUBSABGELTUNG_SATZ = " Urlaubsabgeltung prüfen."; |
| `src/modules/statistik/firmenkosten.js:44` | Claude | 7e8b6d789f | C1 | paie, hors balayage (importe la paie) | const p2 = (x) => String(x).padStart(2, "0"); const hat = (o, k) => Object.prototype.hasOw |
| `src/modules/tagesbericht/components/MonatKalender.jsx:33` | M8.ctrl | 9f194c8c9e | C1 | — | urlaub: "Urlaub", krank: "Krank", frei: "Frei", leer: "", |
| `src/modules/tagesbericht/components/MonatKalender.jsx:232` | M8.ctrl | 9f194c8c9e | C1 | — | <li><span className="tb-legende-punkt tb-monat-tag--urlaub" aria-hidden="true" /> {tt("Url |
| `src/modules/tagesbericht/components/MonatKalender.jsx:233` | M8.ctrl | 9f194c8c9e | C1 | — | <li><span className="tb-legende-punkt tb-monat-tag--krank" aria-hidden="true" /> {tt("Kran |
| `src/modules/tagesbericht/components/TeamCockpit.jsx:251` | M8.ctrl | 14e8857435 | C1 | — | { klasse: "tb-status-urlaub", label: "Urlaub" }, |
| `src/modules/tagesbericht/components/TeamCockpit.jsx:252` | M8.ctrl | 14e8857435 | C1 | — | { klasse: "tb-status-krank", label: "Krank" }, |
| `src/modules/tagesbericht/demo.js:367` | M8.ctrl | 6c5ec01997 | C1 | — | if (!istDatum(datum) \|\| datum < START \|\| datum > berlinTagPlus(heute, VORAUS_TAGE)) refus( |
| `src/modules/tagesbericht/demo.js:384` | M3 | 2ab97bf289 | C1 | — | if (datum > heute && (!["urlaub", "frei"].includes(status) \|\| von != null \|\| eintraege.som |
| `src/modules/tagesbericht/konstanten.js:20` | M8.ctrl | 6c621b0b56 | C1 | — | { key: "urlaub", label: "Urlaub" }, |
| `src/modules/tagesbericht/konstanten.js:21` | M8.ctrl | 6c621b0b56 | C1 | — | { key: "krank", label: "Krank" }, |
| `src/modules/tagesbericht/konstanten.js:134` | M8.ctrl | f393a55bc0 | C1 | — | + "Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO (Durchführung des Arbeitsverhältnisses); fü |
| `src/modules/tagesbericht/konstanten.js:207` | M8.ersatz-m3 | 7fcbaaf6bf | C1 | — | + "einer festen Liste — nie Inhalte, Namen oder Uhrzeiten, nie Lohn, Urlaub, Abwesenheit o |
| `src/modules/tagesbericht/konstanten.js:209` | M8.ersatz-m3 | 7fcbaaf6bf | C1 | — | + "Status Urlaub, Krank oder Frei wird nichts gelesen. Der Vorschlag wird nur gezeigt: Nic |
| `src/modules/tagesbericht/legende.js:20` | M3 | b4a13e9d56 | C1 | — | urlaub: Object.freeze({ zeichen: "U", label: "Urlaub" }), |
| `src/modules/tagesbericht/legende.js:21` | M3 | b4a13e9d56 | C1 | — | krank: Object.freeze({ zeichen: "K", label: "Krank" }), |
| `src/modules/tagesbericht/netzCockpit.js:36` | Z1 | 2a454d88e5 | C1 | — | export const WAS_TEXT_UNBEKANNT = "Hier siehst du alle Abläufe im Betrieb – zum Beispiel U |
| `src/modules/tagesbericht/netzCockpit.js:41` | M9 | 05e4c58f44 | C1 | — | was_text: "Hier siehst du alle Abläufe im Betrieb – zum Beispiel Urlaubsantrag, Krankmeldu |
| `src/modules/tagesbericht/netzCockpit.js:42` | M9 | 05e4c58f44 | C1 | — | was_text_fragt: "Hier siehst du alle Abläufe im Betrieb – zum Beispiel Urlaubsantrag, Kran |
| `src/modules/tagesbericht/netzCockpit.js:43` | M9 | 05e4c58f44 | C1 | — | was_text_test: "Hier siehst du alle Abläufe im Betrieb – zum Beispiel Urlaubsantrag, Krank |
| `src/modules/tagesbericht/netzCockpit.js:71` | M9 | ffca15d5db | C1 | — | { key: "auto", ic: "⚡", text: "Automatisch", beispiel: "z. B. Erinnerung an offenen Urlaub |
| `src/modules/tagesbericht/netzCockpit.js:79` | M9 | 9be684df3f | C1 | — | .map((x) => (x.key === "fragt" ? Object.freeze({ ...x, beispiel: "z. B. Krankmeldung weite |
| `src/modules/tagesbericht/netzCockpit.js:83` | M9 | ffca15d5db | C1 | — | { ic: "🧭", titel: "Was", text: "Ein Ablauf ist eine feste Reihe von Schritten, z. B. beim |
| `src/modules/tagesbericht/netzVorschlaege.js:173` | M3 | 26166af926 | C1 | — | ...g("Antrag", { antrag_neu: "Neuer Antrag", urlaub_storniert: "Urlaub storniert" }), |
| `src/modules/tagesbericht/netzVorschlaege.js:175` | M3 | 26166af926 | C1 | — | ...g("Krankmeldung", { au_eingegangen: "AU-Bescheinigung eingegangen", krank_aus_durchfueh |
| `src/modules/tutorial/kapitel/domaenen.js:82` | M3 | 0eada152e2 | C1 | — | grund: "Urlaub, Anträge und Abwesenheiten gehören einer anderen Arbeitslinie; dieses Lot s |
| `src/modules/verlauf/aktionen.js:75` | Claude | c579275c77 | C1 | — | antrag_zurueckgezogen: "Antrag vom Mitarbeiter zurückgezogen", urlaub_aenderung_beantragt: |
| `src/modules/verlauf/aktionen.js:135` | Claude | bf256a0be5 | C1 | — | antrag_telefonisch: "Antrag telefonisch aufgenommen", antrag_aus_durchfuehrung: "Krankmeld |
| `src/modules/verlauf/aktionen.js:139` | Wilfrid | b56f3d7061 | C1 | — | au_nachgereicht: "Krankmeldung nachgereicht", |
| `src/modules/verlauf/aktionen.js:898` | Wilfrid | b56f3d7061 | C1 | — | urlaub_jahreswechsel: "Urlaub — Jahreswechsel gebucht", |
| `src/modules/verlauf/aktionen.js:914` | Claude | 3f6916fa26 | C1 | — | urlaub_nicht_angerechnet: "Abwesenheit nicht auf den Urlaubsanspruch angerechnet", |
| `src/modules/verlauf/aktionen.js:915` | Wilfrid | b56f3d7061 | C1 | — | urlaub_storniert: "Urlaub storniert", |
| `src/modules/verlauf/aktionen.js:916` | Wilfrid | b56f3d7061 | C1 | — | urlaub_uebertrag_verfallen: "Urlaubsübertrag verfallen", |
| `src/modules/verlauf/aktionen.js:917` | Wilfrid | b56f3d7061 | C1 | — | urlaub_verbucht: "Urlaub verbucht", |
| `src/modules/verlauf/aktionen.js:918` | Wilfrid | b56f3d7061 | C1 | — | urlaubkonto_korrigiert: "Urlaubskonto korrigiert", |
| `src/modules/verlauf/aktionen.js:919` | Wilfrid | 11d7454402 | C1 | — | urlaubvorlage_entfernt: "Urlaubsvorlage entfernt", |
| `src/modules/verlauf/aktionen.js:920` | Wilfrid | b56f3d7061 | C1 | — | urlaubvorlage_hochgeladen: "Urlaubsvorlage hochgeladen", |
| `src/modules/verlauf/aktionen.js:1068` | ASM-41-42 | dd012644c6 | C1 | — | vertragsart_geaendert: "Vertragsart geändert", vertragsverlauf_nachgetragen: "Vertragsverl |
| `src/modules/verlauf/aktionen.js:1091` | Claude | dc14aa9e00 | C1 | — | absenz_regel_geaendert: "Abwesenheitsregel geändert", urlaubsentgelt_geaendert: "Urlaubsen |
| `src/modules/verlauf/aktionen.js:1241` | Wilfrid | 08ee83f21e | C1 | — | urlaub_uebertrag_verfall_aufgehoben: "Verfall des Urlaubsübertrags aufgehoben", |
| `src/modules/verwaltung/austrittDokumente.js:34` | Claude | 7cfbcd1080 | C1 | — | export const AUSTRITT_DOKUMENTE_TEXT = "Der Austritt wurde verbucht, aber die Verwaltungsd |
| `src/modules/verwaltung/components/UrlaubJahreswechselKnopf.jsx:51` | ASM-41-42 | 5f2233a2a4 | C1 | — | const ja = await frage({ titel: tt("Jahreswechsel für alle Urlaubskonten buchen?"), |
| `src/modules/verwaltung/components/UrlaubJahreswechselKnopf.jsx:69` | ASM-41-42 | 5f2233a2a4 | C1 | — | ⚠ {liste.length} {tt("Urlaubskonten stehen noch im Vorjahr. Die Liste zeigt sie schon im n |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:26` | ASM-41-42 | 5f2233a2a4 | C1 | paie, hors balayage (importe la paie) | import RueckwegKnopf from "./RueckwegKnopf.jsx"; import UrlaubJahreswechselKnopf from "./U |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:1773` | Wilfrid | 7a558b808a | C1 | paie, hors balayage (importe la paie) | await ansicht.oeffnen(a.fileId, a.fname \|\| tt("Urlaubsantrag")); |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:1790` | Wilfrid | 1ffa39927f | C1 | paie, hors balayage (importe la paie) | toast && toast("✓ " + tt("Urlaubsantrag-Vorlage hochgeladen")); |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:1795` | Wilfrid | 7a558b808a | C1 | paie, hors balayage (importe la paie) | await ansicht.oeffnen(v.fileId, v.fname \|\| tt("Urlaubsantrag-Vorlage")); |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:1903` | ASM-41-42 | 55ca736f3f | C1 | paie, hors balayage (importe la paie) | if (erg && erg.schonGetan) { toast && toast(tt("Bereits gebucht — nichts geändert"), "warn |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:1920` | Wilfrid | 1ffa39927f | C1 | paie, hors balayage (importe la paie) | <b>📄 {tt("Urlaubsantrag-Vorlage")}:</b> |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:1926` | Wilfrid | 11d7454402 | C1 | paie, hors balayage (importe la paie) | titel="Urlaubsantrag-Vorlage entfernen — Grund ist Pflicht" |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:1928` | Wilfrid | 11d7454402 | C1 | paie, hors balayage (importe la paie) | details="Die Mitarbeiter finden danach keine Vorlage mehr beim Urlaubsantrag, bis eine neu |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:1930` | Wilfrid | 11d7454402 | C1 | paie, hors balayage (importe la paie) | erfolg="Urlaubsantrag-Vorlage entfernt — im Verlauf dokumentiert" |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:1937` | M2 | 9798523aa4 | C1 | paie, hors balayage (importe la paie) | <div className="hint">{urlaubSaisieFestAn() ? tt("Wird beim Mitarbeiter angezeigt. Anspruc |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:1944` | Wilfrid | c5143a6ac2 | C1 | paie, hors balayage (importe la paie) | {tt("Urlaubs-Dossier je Mitarbeiter — Antrag, Formular, Entscheidung")} |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:2015` | Wilfrid | c5143a6ac2 | C1 | paie, hors balayage (importe la paie) | {!meine.length && <div className="hint" style={{ marginTop: 6 }}>{tt("Noch kein Urlaubsant |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:2040` | ASM-41-42 | 5f2233a2a4 | C1 | paie, hors balayage (importe la paie) | {urlaubQuelleOffen && <LeseFehlerHinweis fehler className="hint" onErneut={async () => { a |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:2097` | M9 | bb13ef754f | C1 | paie, hors balayage (importe la paie) | <td className="r" data-lbl={tt("Genommen")} style={urlaubZahlZelle()}><ZahlFeld className= |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:2103` | M3 | 8a42010c30 | C1 | paie, hors balayage (importe la paie) | <td className="r" data-lbl={tt("Anspruch")} data-anker="urlaub-anspruch" title={anspr.ausV |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:2120` | M2 | 9798523aa4 | C1 | paie, hors balayage (importe la paie) | <td title={restA.unbekannt ? (urlaubSaisieFestAn() ? tt("Urlaubsanspruch") + " " + tt(URLA |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:2153` | Wilfrid | 08ee83f21e | C1 | paie, hors balayage (importe la paie) | details="Die Marke „verfallen“ wird entfernt. Sie betrifft ALLE Urlaubskonten: nimm sie nu |
| `src/modules/verwaltung/logic.js:1164` | Wilfrid | 15048a3552 | C1 | — | const kuerzel = a.typ === "krank" ? "Krank" : a.typ === "urlaub" ? "Urlaub" : null; |
| `src/modules/verwaltung/logic.js:1192` | LOHN | 63bd64a3d1 | C1 | — | if (Array.isArray(einsaetze) && Object.values(out).includes("Urlaub")) for (const t of arb |
| `src/modules/verwaltung/logic.js:1213` | M3 | 1e415d5a45 | C1 | — | if (kat && kat !== "Urlaub" && !(halbe.has(tag) && kat === "Büro") && !(fest && kat === "F |
| `src/modules/verwaltung/repository.js:2001` | ASM-41-42 | 55ca736f3f | C1 | paie, hors balayage (importe la paie) | if (!maId) throw new Error("Mitarbeiter wählen"); if (!konto) throw new Error("Urlaubskont |
| `src/modules/verwaltung/repository.js:2058` | M3.w7 | 77a3edd5db | C1 | paie, hors balayage (importe la paie) | const basis = konto.basis \|\| null; const opId = luAn(LU_SCHALTER.OP_ID_EINMAL) ? urlaubOpW |
| `src/modules/verwaltung/repository.js:2361` | M8 | ecb874bb20 | C1 | paie, hors balayage (importe la paie) | ziel: { view: "abwesenheiten" } }); if (alt.maId) { try { await melde({ an: "ma:" + alt.ma |
| `src/modules/verwaltung/repository.js:2458` | Wilfrid | 1ffa39927f | C1 | paie, hors balayage (importe la paie) | const neu = { fileId, fname: clean(fname) \|\| "Urlaubsantrag-Vorlage", |
| `src/modules/verwaltung/repository.js:2772` | Wilfrid | b56f3d7061 | C1 | paie, hors balayage (importe la paie) | grund: "Urlaub storniert — keine Freigabe mehr nötig", |
| `src/modules/verwaltung/repository.js:2782` | Wilfrid | 1f0173cbef | C1 | paie, hors balayage (importe la paie) | titel: "Urlaub storniert", |
| `src/modules/verwaltung/repository.js:2837` | Wilfrid | 8b1c8df9fc | C1 | paie, hors balayage (importe la paie) | grund: "Urlaub storniert — keine Freigabe mehr nötig", |
| `src/modules/verwaltung/repository.js:2855` | Claude | 929520ba56 | C1 | paie, hors balayage (importe la paie) | titel: "Urlaub storniert", |
| `src/modules/verwaltung/repository.js:3608` | Claude | 96a9dd68f8 | C1 | paie, hors balayage (importe la paie) | je: { einsatzFreigabeAnfordern: "antraege" /* 24.10.2026 — la saisine suit le DECIDEUR de  |
| `src/modules/verwaltung/sucheQuellen.js:32` | Claude | 31410c9bb8 | C1 | — | { key: "urlaub", label: "Urlaub", view: "urlaubverw" }, |
| `src/modules/verwaltung/sucheQuellen.js:83` | Claude | 31410c9bb8 | C1 | — | return eintrag("urlaub", id, name(id), k.jahr ? "Urlaubskonto " + k.jahr : "Urlaubskonto", |
| `src/modules/verwaltung/urlaubAnspruch.js:33` | Claude | 7c463792db | C1 | — | return { wert: Number(eigen), quelle: "Stammdaten „Urlaub/J.“" }; |
| `src/modules/verwaltung/urlaubAnspruch.js:41` | M3.ma-b | c370da373f | C1 | — | if (ausRegel != null) return { wert: ausRegel, quelle: "der Urlaubsregel" }; |
| `src/modules/verwaltung/urlaubAnspruch.js:50` | M2 | 9798523aa4 | C1 | — | if (q.wert == null) return urlaubSaisieFestAn() ? ʼLeer = ${URLAUB_NICHT_ERFASST} (kein We |
| `src/modules/verwaltung/urlaubMinimum.js:89` | M3.ma-b | 59d5d2741c | C1 | — | if (!leer(roh)) return { wert: +roh \|\| 0, feld: FELD_KONTO, quelle: "Urlaubskonto" }; |
| `src/modules/verwaltung/urlaubMinimum.js:100` | M3.ma-b | 73d77ea7ae | C1 | — | const woher = feld === FELD_KONTO ? "im Urlaubskonto" |
| `src/modules/verwaltung/urlaubMinimum.js:101` | M3.ma-b | 73d77ea7ae | C1 | — | : feld === FELD_FICHE ? "aus „Urlaub/J.“ der Stammdaten" |
| `src/modules/zeitbefund/components/Zeiterfassung.jsx:634` | Claude | 4e514a531f | C1 | — | eingabe: { label: "Name; Urlaub\|Krank; 2026-09-21; 2026-09-25", pflicht: true, vorgabe: ab |
| `src/modules/zeitbefund/components/Zeiterfassung.jsx:659` | Claude | 9754e51a7a | C1 | — | sage(e && e.status === "eingereicht" ? tt("Urlaub als Antrag eingetragen — die Lohnbuchhal |
| `src/modules/zeitbefund/repository.js:1400` | Claude | 70f0e65368 | C1 | paie, hors balayage (importe la paie) | "Ist-Zeiten gehören zu einer Schicht — ohne Schicht gibt es keine Stunden"; export const I |
| `src/modules/zwillingMa/kette.js:217` | M3 | dc1caeeaa7 | C1 | zone interdite, vue MA | const ALT_TITEL = { urlaub: "Urlaub", krank: "Krankmeldung / AU", abwesend: "Abwesenheit", |
| `src/modules/zwillingRegler/etape4/profilRegelkreis.js:34` | Z1 | 98b99a1d33 | C1 | — | z("entscheidung_2t", "Keine Entscheidung länger als 2 Werktage offen (Urlaub, Vorschuss, S |
| `src/modules/zwillingRegler/etape5/impakt.js:117` | Z1 | 39e2e824a1 | C1 | — | punkte: [{ art: "ok", text: "Der Plan bleibt, wie er ist" }, { art: "info", text: "Der Mit |
| `src/modules/zwillingRegler/etape5/impakt.js:216` | Z1 | f506bfe005 | C1 | — | { modul: "abwesenheiten", geste: "Urlaubsantrag genehmigen (Verwaltung)", datei: "src/lega |
| `src/modules/zwillingRegler/etape5/impakt.js:217` | Z1 | 39e2e824a1 | C1 | — | { modul: "abwesenheiten", geste: "Einsatz freigeben / ablehnen (Urlaub trifft geplante Sch |
| `src/modules/zwillingRegler/leitstand/ziele.js:80` | Z1 | 5eeb9f8617 | C1 | — | chefin: [h("Urlaubsantrag genehmigen / ablehnen", "6b630ac89e"), h("Vorschuss genehmigen / |
| `src/modules/zwillingRegler/leitstand/ziele.js:83` | Z1 | 5eeb9f8617 | C1 | — | einsatzleiter: [h("Ersatz vorschlagen / Ersetzen", "7b53b1dddf"), h("Plan senden", "75626b |
| `src/modules/zwillingRegler/leitstand/ziele.js:84` | Z1 | 5eeb9f8617 | C1 | — | lohn: [h("Ist-Zeit „Freigeben“", "5bae7798e1"), h("Vorschuss genehmigen / ablehnen", "3924 |
| `src/modules/zwillingRegler/messung/ziele.js:23` | Z1 | d2c3633d10 | C1 | — | "lohn:au_3t": { quelle: "au_3t", text: "Quelle: Abwesenheiten (Krankmeldung ohne AU, ab 3  |
| `src/modules/zwillingRegler/messung/ziele.js:100` | Z1 | d2c3633d10 | C1 | — | teile.push(ʼ28 Tage: ${Number(f.abwesenheiten_28t)} ${Number(f.abwesenheiten_28t) === 1 ?  |
| `src/modules/zwillingRegler/q1Konzept/aktoren.js:59` | Z1 | cf706e34b1 | C1 | — | "chefin:entscheidung_2t": ["Urlaubsantrag genehmigen / ablehnen", "Vorschuss genehmigen /  |
| `src/modules/zwillingRegler/q1Konzept/aktoren.js:70` | Z1 | cf706e34b1 | C1 | — | "einsatzleiter:abwesenheit_tag": ["Krankmeldung bestätigen / ablehnen", "Anwesenheit quali |
| `src/modules/zwillingRegler/q2/abwesenheitPrognose.js:81` | Z1 | f8780cb94d | C1 | paie, hors balayage (importe la paie) | export const ABW_HINWEIS = "Nur bekannte Abwesenheiten: genehmigt oder beantragt. Krankhei |
| `src/modules/zwillingRegler/q2rest/PrognoseIstKarte.jsx:120` | Z1 | eef554c0ae | C1 | — | {v && !v.fehler ? <ZpFuss>{tt("Prognose = die zuletzt gespeicherte Vorhersage, 1 bis 4 Woc |
| `src/modules/zwillingRegler/verhalten/PersonalZwilling.jsx:46` | Z1 | 6eff5746c1 | C1 | paie, hors balayage (importe la paie) | urlaubverw: { ueber: "Zwilling · Urlaub", anker: "zwilling.urlaub" }, |
| `src/modules/zwillingRegler/verhalten/personalZwilling.js:324` | Z1 | 6eff5746c1 | C1 | — | warum: [...warum, "Vertretung: gleiche Funktion, laut Plan frei, kein genehmigter Urlaub;  |
| `src/modules/zwillingRegler/verhalten/personalZwilling.js:329` | Z1 | 6eff5746c1 | C1 | — | titel: !offen.length ? "Kein Urlaubsantrag wartet auf eine Entscheidung" : ohneVertretung  |
| `src/modules/zwillingRegler/verhalten/personalZwilling.js:331` | Z1 | 6eff5746c1 | C1 | — | ruhigText: "Kein Urlaubsantrag wartet auf eine Entscheidung", |
| `src/modules/zwillingRegler/verhalten/personalZwilling.js:339` | Z1 | 6eff5746c1 | C1 | — | listeLabel: "Urlaubsanträge gegen den Plan", |
| `src/modules/zwillingRegler/verhalten/register.js:68` | Z1 | 5a7adb768e | C1 | — | urlaub_wirkung: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalte |

### R-montant (candidats statiques) — 373 lignes

| Fichier:ligne | Auteur (blame) | Commit | Propriétaire | Marque | Extrait |
|---|---|---|---|---|---|
| `src/legacy/App.jsx:10454` | M2 | b637c80e0e | C1 | épinglé, paie, hors balayage (importe la paie) | {satz>0&&(!stammSchalterAn("plan:kandidat_lohn_nur_recht")\|\|rechtOderStandard("sonder.plan |
| `src/legacy/App.jsx:10520` | Wilfrid | 39b41eee3b | C1 | épinglé, paie, hors balayage (importe la paie) | La puce voisine dit un TAUX (EUR/h) ; celle-ci dit un |
| `src/legacy/App.jsx:10522` | Wilfrid | 39b41eee3b | C1 | épinglé, paie, hors balayage (importe la paie) | affichent 300 EUR ne se valent pas si l un ignore |
| `src/legacy/App.jsx:10534` | M3 | fb5a30d51f | C1 | épinglé, paie, hors balayage (importe la paie) | if(stammSchalterAn("plan:kandidat_lohn_nur_recht")&&!rechtOderStandard("sonder.plan_lohnsc |
| `src/legacy/App.jsx:10542` | Wilfrid | e3e3840358 | C1 | épinglé, paie, hors balayage (importe la paie) | nowrap : « CA. 165.00 EUR, OHNE FAHRZEUGANTEIL, |
| `src/legacy/App.jsx:11437` | Wilfrid | db23965281 | C1 | épinglé, paie, hors balayage (importe la paie) | {kostenText(ges,{tt,einheit:"EUR",dezimalen:2,gruende:false})}</span>} |
| `src/legacy/App.jsx:11584` | Wilfrid | f90002b994 | C1 | épinglé, paie, hors balayage (importe la paie) | title={tt("Weniger als 5 EUR pro gestörter Person")}> |
| `src/legacy/App.jsx:12472` | Claude | fa331703d2 | C1 | épinglé, paie, hors balayage (importe la paie) | <label className="lbl">{tt("Kraftstoffpreis €/l")}<ZahlFeld className="inp" punktIstDezima |
| `src/legacy/App.jsx:12473` | Claude | fa331703d2 | C1 | épinglé, paie, hors balayage (importe la paie) | onChange={e=>setStammdaten({...sd,preis:e.target.value===""?"":+e.target.value})}/></label |
| `src/legacy/App.jsx:14044` | Wilfrid | 40347221de | C1 | épinglé, paie, hors balayage (importe la paie) | return{L,satz:L.std!=null&&L.std!==""?ʼ${eurKurz(L.std)} €/hʼ:"—", |
| `src/legacy/App.jsx:14057` | Wilfrid | 9cb280721f | C1 | épinglé, paie, hors balayage (importe la paie) | details:ʼ${satz}${feste?ʼ · ${feste}× €/hʼ:""}${zus?ʼ · ±${zus}ʼ:""}\n${tt("Dieser Schritt |
| `src/legacy/App.jsx:14072` | Wilfrid | 68baf12787 | C1 | épinglé, paie, hors balayage (importe la paie) | <Sec n="+€" t="FUNKTIONSZUSATZ (€/H) — AUSGANGSWERT, KEIN ALLGEMEINER FALL" |
| `src/legacy/App.jsx:14080` | Wilfrid | 91497602d4 | C1 | épinglé, paie, hors balayage (importe la paie) | {...spur(ʼgz\|${code}ʼ,"funktions_zusatz_ausgangswert_geaendert",{funktion:f,einheit:"EUR/h |
| `src/legacy/App.jsx:14100` | Claude | d41b80141c | C1 | épinglé, paie, hors balayage (importe la paie) | {/* EXT-08b : la section se pose quand la page l approche (racine = la fenetre) ; deep-lin |
| `src/legacy/App.jsx:14142` | Claude | adc4a8a063 | C1 | épinglé, paie, hors balayage (importe la paie) | placeholder="—" {...beimVerlassen(()=>spur(ʼstd\|${m.id}ʼ,"grundlohn_geaendert",{mitarbeite |
| `src/legacy/App.jsx:14181` | Wilfrid | d1e284dddc | C1 | épinglé, paie, hors balayage (importe la paie) | :h.art==="fest"?ʼ${eurKurz(h.satz)} €/h · ${tt("fest")}ʼ |
| `src/legacy/App.jsx:14182` | Wilfrid | d1e284dddc | C1 | épinglé, paie, hors balayage (importe la paie) | :ʼ${eurKurz(h.satz)} €/h · ${eurKurz(h.grund)} € ${tt("geerbt")}ʼ |
| `src/legacy/App.jsx:14183` | Wilfrid | d1e284dddc | C1 | épinglé, paie, hors balayage (importe la paie) | +(h.zusatz?ʼ ${h.zusatz<0?"−":"+"} ${eurKurz(Math.abs(h.zusatz))} € ${tt(h.zusatzQuelle=== |
| `src/legacy/App.jsx:14188` | Claude | adc4a8a063 | C1 | épinglé, paie, hors balayage (importe la paie) | {...beimVerlassen(()=>spur(ʼfn\|${m.id}\|${f}ʼ,"fester_stundensatz_geaendert",{mitarbeiter:m |
| `src/legacy/App.jsx:14192` | Wilfrid | 68baf12787 | C1 | épinglé, paie, hors balayage (importe la paie) | ± {tt("Zusätze dieses Mitarbeiters (€/h) — leer = Ausgangswert oben")}:</td> |
| `src/legacy/App.jsx:14197` | Claude | adc4a8a063 | C1 | épinglé, paie, hors balayage (importe la paie) | {...beimVerlassen(()=>spur(ʼzu\|${m.id}\|${code}ʼ,"funktions_zusatz_geaendert",{mitarbeiter: |
| `src/legacy/App.jsx:14215` | Wilfrid | 40347221de | C1 | épinglé, paie, hors balayage (importe la paie) | <td className="r fns">{feste?ʼ${feste}× €/hʼ:"—"}</td> |
| `src/legacy/App.jsx:14258` | Wilfrid | 087986156d | C1 | épinglé, paie, hors balayage (importe la paie) | 15,00 à 16,50 € le 3 octobre changeait aussi SEPTEMBRE pour tout lecteur |
| `src/legacy/App.jsx:15314` | M3 | 866b8da978 | C1 | épinglé, paie, hors balayage (importe la paie) | <label className="lbl" style={{margin:0}}>{tt("Monats-Budget €")}<ZahlFeld className="inp" |
| `src/legacy/App.jsx:15852` | Wilfrid | 73e9c8177d | C1 | épinglé, paie, hors balayage (importe la paie) | <label className="lbl">{tt("Wert € / Einheit")} |
| `src/legacy/App.jsx:15867` | Wilfrid | 6cface286b | C1 | épinglé, paie, hors balayage (importe la paie) | <thead><tr><th>{tt("Artikel")}</th><th>{tt("Kategorie")}</th><th>{tt("Gruppe")}</th><th cl |
| `src/legacy/App.jsx:16020` | Claude | 1e73d44468 | C1 | épinglé, paie, hors balayage (importe la paie) | sub="Jede Regel: Satz in % vom Grundlohn (ab 01.11.2026 ; davor vom Stundensatz mit Funkti |
| `src/legacy/App.jsx:16033` | M3 | bd391de374 | C1 | épinglé, paie, hors balayage (importe la paie) | <td className="r zr-satz" data-lbl={tt("Satz")}>{r.einheit==="eur"?<ZahlFeld className="in |
| `src/legacy/App.jsx:16148` | Wilfrid | cfe92246c2 | C1 | épinglé, paie, hors balayage (importe la paie) | const eF=(n)=>(n\|\|0).toLocaleString(activeLocale(),{minimumFractionDigits:2,maximumFractio |
| `src/legacy/App.jsx:16692` | Wilfrid | d5b1fa9022 | C1 | épinglé, paie, hors balayage (importe la paie) | <Sec n="€" t={ʼLOHN-GRUNDLAGE ${monthLabel(mk).toUpperCase()} — ALLE MITARBEITERʼ} |
| `src/legacy/App.jsx:16695` | Wilfrid | d5b1fa9022 | C1 | épinglé, paie, hors balayage (importe la paie) | <thead><tr><th>{tt("Mitarbeiter")}</th><th className="r">{tt("Einsätze")}</th><th classNam |
| `src/legacy/App.jsx:16775` | Wilfrid | d1e284dddc | C1 | épinglé, paie, hors balayage (importe la paie) | return(<div className="fns" style={{opacity:.75}}>{eurKurz(h.satz)} €/h |
| `src/legacy/App.jsx:16777` | Wilfrid | d1e284dddc | C1 | épinglé, paie, hors balayage (importe la paie) | :<> · {eurKurz(h.grund)} € {tt("geerbt")} |
| `src/legacy/App.jsx:16778` | Wilfrid | d1e284dddc | C1 | épinglé, paie, hors balayage (importe la paie) | {h.zusatz?<> {h.zusatz<0?"−":"+"} {eurKurz(Math.abs(h.zusatz))} € {tt(h.zusatzQuelle==="ei |
| `src/legacy/App.jsx:16798` | Wilfrid | d1e284dddc | C1 | épinglé, paie, hors balayage (importe la paie) | Schicht du mois n'est confirmée n'y a pas une ligne à 0,00 € : il |
| `src/legacy/App.jsx:16872` | Wilfrid | d5b1fa9022 | C1 | épinglé, paie, hors balayage (importe la paie) | <thead><tr><th>{tt("Woche")}</th><th className="r">{tt("Einsätze")}</th><th className="r"> |
| `src/legacy/App.jsx:16879` | Wilfrid | d865d213bd | C1 | épinglé, paie, hors balayage (importe la paie) | <td className="r" data-lbl={tt("Zuschläge")}>{o.zu?euro(o.zu):"–"}</td><td className="r b" |
| `src/legacy/App.jsx:16974` | Wilfrid | cfe92246c2 | C1 | épinglé, paie, hors balayage (importe la paie) | <span className="cl-x">{tt("Balkenhöhe = € der Woche")}</span></div> |
| `src/legacy/App.jsx:17000` | Wilfrid | 9cb280721f | C1 | épinglé, paie, hors balayage (importe la paie) | {/* 04.09.2026, règle (3) : largeur nommée pour un montant € (w-betrag). */} |
| `src/legacy/App.jsx:17001` | M3 | 866b8da978 | C1 | épinglé, paie, hors balayage (importe la paie) | <ZahlFeld className="inp cell w-betrag" aria-label={tt("Betrag € netto")} placeholder={tt( |
| `src/legacy/App.jsx:17371` | Wilfrid | 4f5514bc3e | C1 | épinglé, paie, hors balayage (importe la paie) | connaissaient. Mesure du 12.08 : trois factures payees, 1800 EUR, |
| `src/legacy/App.jsx:17548` | M3 | 6528f3dd26 | C1 | épinglé, paie, hors balayage (importe la paie) | sub={ʼSelbstkosten €/h = (Lohn + Kraftstoff + Pauschalen + Ausgaben) ÷ Stunden — automatis |
| `src/legacy/App.jsx:17549` | Claude | bec0bbc675 | C1 | épinglé, paie, hors balayage (importe la paie) | <div className="table-scroll"><table className="tbl"><thead><tr><th>{tt("Funktion")}</th>< |
| `src/legacy/App.jsx:17588` | M3 | 866b8da978 | C1 | épinglé, paie, hors balayage (importe la paie) | <ZahlFeld className="inp" placeholder={tt("Betrag €")} value={nk.betrag} onChange={e=>setN |
| `src/legacy/App.jsx:17602` | Wilfrid | 402c0ba444 | C1 | épinglé, paie, hors balayage (importe la paie) | :<Empty>{tt("Noch keine Pauschalen — z. B. „PSA/Kleidung · 100 SI · 35 € · €/Monat je MA“. |
| `src/legacy/App.jsx:17604` | Claude | 873a2327c7 | C1 | épinglé, paie, hors balayage (importe la paie) | <Sec n="−€" t="Ausgaben (real)" sub="Kategorien mit Pauschale zählen nicht doppelt — sie s |
| `src/legacy/App.jsx:17628` | Claude | fa331703d2 | C1 | épinglé, paie, hors balayage (importe la paie) | <label className="lbl" style={{margin:0}}>{tt("Szenario Kraftstoffpreis €/l")}<ZahlFeld cl |
| `src/legacy/App.jsx:22061` | Wilfrid | cfe92246c2 | C1 | épinglé, paie, hors balayage (importe la paie) | <label className="lbl">{tt("Betrag (€)")}</label> |
| `src/legacy/App.jsx:22062` | M3 | 866b8da978 | C1 | épinglé, paie, hors balayage (importe la paie) | <div className="antrag-betrag"><ZahlFeld className="inp" min="0" value={betrag} onChange={ |
| `src/lib/demo/maquetteB1.demodata.js:70` | Claude | 86332b5fad | C1 | — | { gruppe: "Dringend", quelle: "kraftstoff", ref: "x33", titel: "Tankbeleg seit einer Woche |
| `src/lib/demo/maquetteB1.demodata.js:71` | Claude | 86332b5fad | C1 | — | { gruppe: "Dringend", quelle: "kraftstoff", ref: "x34", titel: "Tankbeleg fehlt noch", zei |
| `src/lib/demo/unterkunftPruefung.demodata.js:122` | Wilfrid | f5fc1b7d3c | C1 | — | annahmen: [ʼPreis pro Nacht ${preis},00 €ʼ], |
| `src/lib/dokument/suche.js:56` | Claude | 37353f065c | C1 | — | betrag: /^(\d{1,3}(?:\.\d{3})+\|\d{1,6})(?:[.,](\d{1,2}))?\s?€$\|^(\d{1,3}(?:\.\d{3})+\|\d{1, |
| `src/lib/dokument/suche.js:67` | Claude | 37353f065c | C1 | — | const re = /(AKTE-\d{4}-\d{3,5})\|(KW\s?\d{1,2}(?:[/.-]\d{2,4})?)\|([A-ZÄÖÜ]{1,3}-[A-Z]{1,2} |
| `src/lib/excel.js:40` | Claude | 0a98b2e201 | C1 | paie, hors balayage (importe la paie) | const t=clean(v==null?"":String(v)).replace(/\s/g,"").replace(/[€%]/g,""); |
| `src/lib/excel.js:591` | Claude | 8b8d400009 | C1 | paie, hors balayage (importe la paie) | return tt("Geldbeträge nicht gelesen — als 0 € übernommen, bitte in der Datei korrigieren" |
| `src/lib/export/brand.js:66` | Wilfrid | cfe92246c2 | C1 | — | return v.toLocaleString(activeLocale(), { minimumFractionDigits: 2, maximumFractionDigits: |
| `src/lib/export/datev.js:251` | Wilfrid | 15497df500 | C1 | — | T(s.wkz \|\| "EUR"), |
| `src/lib/export/datevBuchungsstapel.js:218` | Claude | 4f78268b67 | C1 | — | k[18] = 1; k[19] = 0; k[20] = 0; k[21] = "EUR"; k[26] = e.skr === "SKR04" ? "04" : "03"; |
| `src/lib/export/datevBuchungsstapel.js:223` | Claude | 4f78268b67 | C1 | — | f[I.umsatz] = datevBetrag(z.betragAbs); f[I.sh] = T(z.sollHaben); f[I.wkz] = T("EUR"); |
| `src/lib/export/excel.js:12` | Wilfrid | 9ca4c8a46b | C1 | — | euro: '#,##0.00" €"', |
| `src/lib/export/winansi.js:19` | Claude | b8d5120a02 | C1 | — | const CP1252 = new Set([..."€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ"]); |
| `src/lib/export/winansi.js:43` | Claude | fe8a63c28e | C1 | — | const ALLES_KODIERBAR = /^[\t\n\r\x20-\x7E\xA0-\xFF€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]*$/; |
| `src/lib/fehlerZaehler.js:105` | Z1 | 9329353013 | C1 | — | .replace(/[ \t\f\v\r\u00a0]*€/g, ""); |
| `src/lib/format.js:158` | Claude | 5b211b05f1 | C1 | — | export const euro=(n)=>ʼ${rund2(n).toFixed(2).replace(".",",").replace(/^(-?)(\d+)/,(m,sg, |
| `src/lib/geld.js:17` | Wilfrid | 13b0abbbe8 | C1 | paie, hors balayage (importe la paie) | export const KM_EINHEIT={h:"€/Stunde",tag:"€/Einsatztag",monat_ma:"€/Monat je MA",jahr_ma: |
| `src/lib/hotfixRest1215.js:63` | REPRISE | 616b16f090 | C1 | — | return "Schätzung 0,00 €"; |
| `src/lib/hotfixZahlen1215.js:27` | REPRISE | dc7c14b2f9 | C1 | — | const s = String(x == null ? "" : x).trim().replace(/\s\|€/g, ""); |
| `src/lib/hotfixZahlen1215.js:53` | REPRISE | dc7c14b2f9 | C1 | — | if (!zahlenAn()) return ʼ${x} €ʼ; |
| `src/lib/hotfixZahlen1215.js:56` | REPRISE | dc7c14b2f9 | C1 | — | } catch { return ʼ${x} €ʼ; } |
| `src/lib/ki/pseudonym.js:30` | Claude | 02ded5e31a | C1 | — | ["G", /(?:€\s?\d[\d.,]*\|\d[\d.,]*\s?(?:€\|(?:EUR\|Euro)\b))/giu], |
| `src/lib/planungsErklaerung.js:58` | Wilfrid | 96088c6393 | C1 | — | satz: "EUR/h", |
| `src/lib/rechteKatalog.js:88` | Claude | daf0a2ba8e | C1 | — | { recht: "sonder.verdienst_je_person", gruppe: "Lohn", label: "Verdienst € je Person sehen |
| `src/lib/rechteKatalog.js:91` | M2.s-droits37 | 124cebf467 | C1 | — | { recht: "sonder.verdienst_eigen", gruppe: "Lohn", label: "Eigenen Verdienst in € sehen (M |
| `src/lib/rechteKatalog.js:92` | M2.s-droits37 | 124cebf467 | C1 | — | erklaerung: "Ohne Wirkung : kein Bildschirm liest dieses Recht. Der Mitarbeiter sieht kein |
| `src/lib/roles.js:966` | Claude | 63286234f1 | C1 | paie, hors balayage (importe la paie) | export const BILANZ_SOCKEL=["01","02","03","05","09"]; export const MITARBEITER_WRITE_SERV |
| `src/lib/tutorial/kapitel/kraftstoff.js:78` | Wilfrid | f376bd2725 | C1 | — | id: "kf-salden", profil: P, modul: "Kraftstoff", ic: "€", sicht: "fuel", minuten: 2, |
| `src/modules/abschluss/components/MonatsAbschluss.jsx:390` | Wilfrid | 8b1c8df9fc | C1 | paie, hors balayage (importe la paie) | « 0,00 € » serait un mensonge ; le tiret dit qu'on n'a pas |
| `src/modules/abschluss/components/MonatsAbschluss.jsx:398` | Wilfrid | eb1bc4f3dd | C1 | paie, hors balayage (importe la paie) | <div className="kf-lt-b frei"><span className="lbl" style={{ margin: 0 }}>{tt("Auszahlung  |
| `src/modules/antraege/components/MaSonstigeAntraege.jsx:326` | Wilfrid | ff18b1e88c | C1 | paie, hors balayage (importe la paie) | Vorschüsse de 300,00 € pour un seul loyer. */} |
| `src/modules/antraege/components/MaSonstigeAntraege.jsx:524` | Wilfrid | 08e5d50659 | C1 | paie, hors balayage (importe la paie) | Ici le montant sortait brut (« 300 € », « 249.5 € ») alors |
| `src/modules/antraege/components/MaSonstigeAntraege.jsx:526` | Wilfrid | 08e5d50659 | C1 | paie, hors balayage (importe la paie) | (« 300,00 € »). Le Mitarbeiter lisait son avance autrement |
| `src/modules/assistent/antwortPremium/zahlen.js:20` | Z1 | 6e6170d094 | C1 | — | const ZAHL = /^(≈\s?\|ca\.\s\|rund\s\|über\s\|unter\s)?(\d{1,3}(?:\.\d{3})+(?:,\d+)?\|\d+(?:,\d |
| `src/modules/dateien/components/BaustellenPostfach.jsx:104` | Wilfrid | cfe92246c2 | C1 | paie, hors balayage (importe la paie) | const eur = (v) => (v == null \|\| v === "") ? "—" : (Math.round(+v * 100) / 100).toLocaleSt |
| `src/modules/dateien/components/BaustellenPostfach.jsx:177` | Claude | 39a2ba4175 | C1 | paie, hors balayage (importe la paie) | const s = clean(roh).replace(/€/g, "").trim(); |
| `src/modules/dateien/components/BaustellenPostfach.jsx:646` | Wilfrid | 2993c0e14a | C1 | paie, hors balayage (importe la paie) | {tt("Betrag (€)")} |
| `src/modules/diagnose/components/SystemLupe.jsx:102` | Wilfrid | 035690e512 | C1 | — | {u.lohnCent > 0 && <span>{tt("Summe der Abweichungen")}: <b>{u.centSumme.toFixed(2)} €</b> |
| `src/modules/diagnose/components/SystemLupe.jsx:120` | Wilfrid | 035690e512 | C1 | — | {k.art === "lohn_cent" && <span>{tt("Differenz")}: <b>{Number(k.diff \|\| 0).toFixed(2)} €</ |
| `src/modules/diagnose/components/SystemLupe.jsx:121` | Wilfrid | 035690e512 | C1 | — | {k.art === "lohn_cent" && <span>{tt("Brutto")}: {Number(k.brutto \|\| 0).toFixed(2)} €</span |
| `src/modules/diagnose/components/SystemLupe.jsx:122` | Wilfrid | 035690e512 | C1 | — | {k.art === "lohn_cent" && <span>{tt("Summe DATEV")}: {Number(k.summeZeilen \|\| 0).toFixed(2 |
| `src/modules/dokumentation/repository.js:826` | Claude | 3c68ccf7d5 | C1 | paie, hors balayage (importe la paie) | const EURO_BETRAG = /[-−]?\d[\d.\u00a0\u202f ]*(?:,\d+)?\s?€/g; |
| `src/modules/dokumentation/repository.js:828` | Claude | 3c68ccf7d5 | C1 | paie, hors balayage (importe la paie) | if (typeof x === "string") return x.includes("€") ? x.replace(EURO_BETRAG, "—") : x; |
| `src/modules/einsatzsteuerung/logic.js:3437` | Wilfrid | 39b41eee3b | C1 | zone interdite, paie, hors balayage (importe la paie) | export function kostenText(kosten, { tt = (x) => x, einheit = "EUR", dezimalen = 2, gruend |
| `src/modules/einsatzsteuerung/logic.js:4164` | Wilfrid | 5bf921d756 | C1 | zone interdite, paie, hors balayage (importe la paie) | "Der Stundensatz wiegt dreimal so schwer. Ein Unterschied von rund 56 €/h wiegt dann schwe |
| `src/modules/einsatzsteuerung/logic.js:5125` | Wilfrid | f0ebe467a6 | C1 | zone interdite, paie, hors balayage (importe la paie) | export function optimierungText(v, tt = (x) => x, waehrung = "EUR") { |
| `src/modules/fahrgemeinschaft/components/FgStatistik.jsx:87` | Wilfrid | b480667d31 | C1 | — | « 128.4 km · 9.63 L · 24,15 € » dans un SEUL ʼ<b>ʼ en --fs-3xl, |
| `src/modules/fahrgemeinschaft/components/FgStatistik.jsx:198` | Wilfrid | cdbf1471ef | C1 | — | <label>{tt("Kraftstoffpreis (€/L)")} |
| `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:286` | Wilfrid | b480667d31 | C1 | — | DE 34 CARACTÈRES. « −128.4 KM · 9.63 L · 24,15 € » tenait |
| `src/modules/fuhrpark/akteLot2.js:135` | M8 | 504c0c2274 | C1 | paie, hors balayage (importe la paie) | return s(text).replace(/-?\d[\d.\s]*(?:,\d{1,2})?\s?€\|€\s?-?\d[\d.,]*/g, "•••"); |
| `src/modules/fuhrpark/components/BussgeldTeil.jsx:134` | Claude | 3cf20ea49d | C1 | paie, hors balayage (importe la paie) | <label className="lbl">{tt("Betrag €")} |
| `src/modules/fuhrpark/components/BussgeldTeil.jsx:135` | Claude | 3cf20ea49d | C1 | paie, hors balayage (importe la paie) | <ZahlFeld className="inp w-betrag" min="0" geld placeholder={vorgabe != null ? String(vorg |
| `src/modules/fuhrpark/components/FuhrparkBereich.jsx:107` | M1.c-flotte | 3a6b9ffb67 | C1 | paie, hors balayage (importe la paie) | }; /* AUD-D10-302 (04.11.2026) — au-delà du seuil (logic.js), la boîte RÉPÈTE le chiffre l |
| `src/modules/fuhrpark/components/FuhrparkBereich.jsx:1826` | Wilfrid | 6ef908c174 | C1 | paie, hors balayage (importe la paie) | <label className="lbl">{tt("Kosten (€)")} |
| `src/modules/fuhrpark/components/FuhrparkBereich.jsx:1872` | Wilfrid | 9cb280721f | C1 | paie, hors balayage (importe la paie) | <label className="lbl">{tt("Kosten €")} |
| `src/modules/fuhrpark/components/FuhrparkBereich.jsx:1873` | Claude | 990fffbac5 | C1 | paie, hors balayage (importe la paie) | <ZahlFeld className="inp w-betrag" min="0" geld placeholder={tt("Kosten €")} |
| `src/modules/fuhrpark/components/FuhrparkBereich.jsx:2057` | Claude | 990fffbac5 | C1 | paie, hors balayage (importe la paie) | <label className="lbl">{tt("Beitrag (€)")}<ZahlFeld className="inp" min="0" geld value={fo |
| `src/modules/fuhrpark/components/FuhrparkBereich.jsx:2058` | Claude | 990fffbac5 | C1 | paie, hors balayage (importe la paie) | <label className="lbl">{tt("Beitrag bis Januar (€)")}<ZahlFeld className="inp" min="0" gel |
| `src/modules/fuhrpark/components/FuhrparkBereich.jsx:2157` | Claude | b373129cdd | C1 | paie, hors balayage (importe la paie) | <input className="inp" value={form.bezeichnung} onChange={(e) => setForm({ ...form, bezeic |
| `src/modules/fuhrpark/components/FuhrparkBereich.jsx:2158` | Wilfrid | 6ef908c174 | C1 | paie, hors balayage (importe la paie) | <label className="lbl">{tt("Betrag (€)")} * |
| `src/modules/koordination/components/GfCockpit.jsx:986` | Claude | 7d8fae2813 | C1 | paie, hors balayage (importe la paie) | « 160,00 € ». C'est le NOM de la grandeur qui dit si |
| `src/modules/koordination/logic.js:725` | Claude | 400a39591b | C1 | — | export const GELD_SCHLUESSEL = /€\|eur\|betrag\|umsatz\|kosten\|erloes\|erlös\|lohn\|preis\|summe/i |
| `src/modules/kraftstoff/buchhaltung.js:159` | Claude | e0c45121fd | C1 | — | "Grund", "Betrag EUR", "km", "Liter", "Tankbeleg fehlt", "Anfrage"]); |
| `src/modules/kraftstoff/buchhaltung.js:169` | Claude | e0c45121fd | C1 | — | z.push(zeileCsv(["KW", "Prognose EUR", "Toleranz %", "Grenze EUR", "Ist laut Plan EUR", "I |
| `src/modules/kraftstoff/buchhaltung.js:170` | Claude | e0c45121fd | C1 | — | "Ist nicht zugeordnet EUR", "Abweichung EUR", "Abweichung %", "Status", "Begründung", "Beg |
| `src/modules/kraftstoff/components/BelegStellvertretend.jsx:99` | Z1 | 18b9a27f83 | C1 | — | <label className="lbl" style={{ flex: "1 1 6.25rem" }}>{tt("Betrag €")} *<input className= |
| `src/modules/kraftstoff/components/BelegTeilannahme.jsx:51` | M3 | 00d4df2ee2 | C1 | — | <label className="lbl" htmlFor="kbt-betrag">{tt("Angenommener Betrag €")} *</label> |
| `src/modules/kraftstoff/components/KraftstoffBuchhaltung.jsx:47` | Claude | 2bcd2bd332 | C1 | — | <div className="sec-h"><span className="sec-n">€</span><span className="sec-t">{tt("BUCHHA |
| `src/modules/kraftstoff/components/KraftstoffBuchhaltung.jsx:86` | Claude | 2bcd2bd332 | C1 | — | {dim === "jeFahrzeug" && <><th className="r">€/km</th><th className="r">l/100 km</th></>}< |
| `src/modules/kraftstoff/components/KraftstoffNavigationsListe.jsx:91` | K4-KRAFTSTOFF-NAVI | 74cf8f7cca | C1 | — | demande coûte 24,87 € et sa voisine 13,00 €. */} |
| `src/modules/kraftstoff/components/LeitstandAnfragen.jsx:420` | Wilfrid | 634809d653 | C1 | — | value={betrag} placeholder={tt("Betrag €")} |
| `src/modules/kraftstoff/components/LeitstandAnfragen.jsx:459` | Wilfrid | 045716cc71 | C1 | — | value={revBetrag} placeholder={tt("Betrag €")} |
| `src/modules/kraftstoff/components/LeitstandBelege.jsx:225` | Wilfrid | 634809d653 | C1 | — | value={korrektur} placeholder={tt("Betrag €")} onChange={(e) => setKorrektur(e.target.valu |
| `src/modules/kraftstoff/components/LeitstandBelege.jsx:418` | Wilfrid | 08ee83f21e | C1 | — | platzhalter="z. B. Betrag falsch gelesen — 84,10 € statt 8,41 € …" |
| `src/modules/kraftstoff/components/LeitstandBelege.jsx:592` | Wilfrid | 634809d653 | C1 | — | <div className="sec-h"><span className="sec-n">€</span> |
| `src/modules/kraftstoff/components/LeitstandRueckzahlungen.jsx:215` | Wilfrid | 629f83a27f | C1 | — | réemployer ici ferait lire « occupé 87,43 € ». */} |
| `src/modules/kraftstoff/components/LexofficeStatus.jsx:210` | M9 | d3867296aa | C1 | — | <label className="lbl" style={FORM_BETRAG}>{tt("Betrag (€)")} |
| `src/modules/kraftstoff/components/LexofficeVorschauBlatt.jsx:111` | Z1 | ba3c696796 | C1 | — | {feld("brutto", "Bruttobetrag (€)", |
| `src/modules/kraftstoff/components/LexofficeVorschauBlatt.jsx:124` | Z1 | ba3c696796 | C1 | — | {feld("steuer", "MwSt-Betrag (€)", |
| `src/modules/kraftstoff/components/LexofficeVorschauBlatt.jsx:128` | Z1 | ba3c696796 | C1 | — | <span className="glv-titel">{tt("Nettobetrag (€)")}</span> |
| `src/modules/kraftstoff/components/MeineAnfragen.jsx:237` | Wilfrid | ea0f32012d | C1 | — | value={betrag} placeholder={tt("Betrag €")} onChange={(e) => setBetrag(e.target.value)} /> |
| `src/modules/kraftstoff/components/MeineAnfragen.jsx:413` | Wilfrid | 185c024748 | C1 | — | value={betrag} placeholder={tt("Betrag des Nachtrags €")} onChange={(e) => setBetrag(e.tar |
| `src/modules/kraftstoff/components/MeineAnfragen.jsx:432` | Wilfrid | 185c024748 | C1 | — | <div className="hint">{tt("Trage 0 € ein, wenn es nur ein weiteres Foto desselben Tickets  |
| `src/modules/kraftstoff/components/Teilbelege.jsx:110` | M3 | 313053bc8c | C1 | — | const ja = await frage({ titel: tt("Beleg mit 0 € senden?"), text: tt("Nur, wenn es ein we |
| `src/modules/kraftstoff/components/Teilbelege.jsx:138` | M9 | 9551c7cc6e | C1 | — | <ZahlFeld className="inp kf-betrag" min="0" geld value={betrag} placeholder={tt("Betrag €" |
| `src/modules/kraftstoff/components/Teilbelege.jsx:223` | M9 | 9551c7cc6e | C1 | — | <ZahlFeld className="inp kf-betrag" min="0" geld value={korr} placeholder={tt("Betrag €")} |
| `src/modules/kraftstoff/logic.js:664` | Wilfrid | ea0f32012d | C1 | paie, hors balayage (importe la paie) | const KEYWORD_RE = /(summe\|gesamt\|total\|betrag\|zu zahlen\|brutto\|zahlen\|eur\|€)/i; |
| `src/modules/kraftstoff/logic.js:761` | Claude | f297e9389f | C1 | paie, hors balayage (importe la paie) | const waehrung = /€\|\bEUR\b/i.test(t) ? "EUR" : /\bCHF\b/i.test(t) ? "CHF" : /\bPLN\b\|ZŁ/i |
| `src/modules/kraftstoff/repository.js:3268` | Wilfrid | ea0f32012d | C1 | paie, hors balayage (importe la paie) | refId: "kfb-demo-alt", notiz: "Beleg 18,60 € < gesendet 31,00 €", createdAt: vor(7 * 24) } |
| `src/modules/ln/components/EintragKarte.jsx:148` | M9 | 37721526ef | C1 | — | (data && data.stammdaten && data.stammdaten.schreibrechte) \|\| null)}>€ {tt("RE setzen ✓")} |
| `src/modules/ln/components/LnManagementView.jsx:928` | Wilfrid | b7727a0325 | C1 | — | JavaScript, donc « 7.35 € » au point là où toute la maison |
| `src/modules/ln/components/LnManagementView.jsx:929` | Wilfrid | b7727a0325 | C1 | — | écrit « 7,35 € » (c'est le n°90, sur un montant cette fois). */} |
| `src/modules/ln/components/NachtraegeAbrechenbar.jsx:55` | Claude | 1de0a3d323 | C1 | — | onClick={() => abrechnen(n)}>€ {tt("abrechnen …")}</button> |
| `src/modules/ln/components/RechnungAbgleich.jsx:430` | Claude | 787099f90e | C1 | — | {darfSchreiben && <button className="btn-mini" onClick={() => startPick(e)}>€ {tt("Rechnun |
| `src/modules/ln/components/RechnungAbgleich.jsx:455` | Claude | 787099f90e | C1 | — | {darfSchreiben && <button className="btn-mini" onClick={() => startPick(e)}>€ {tt("Rechnun |
| `src/modules/ln/components/RechnungAbgleich.jsx:471` | Wilfrid | d2bea2df66 | C1 | — | main — et l'écart reste nommé. Deux écrans montraient 250,00 €, |
| `src/modules/ln/components/RechnungAbgleich.jsx:506` | Claude | 787099f90e | C1 | — | {darfSchreiben && <button className="linkbtn" onClick={() => startPick(e)}>€ {tt("manuell  |
| `src/modules/ln/components/RechnungAbgleich.jsx:518` | Wilfrid | 8be5c6eaf9 | C1 | — | <div className="ln-panel-t">€ {tt("Rechnung für")} {e.title} {tt("wählen")}</div> |
| `src/modules/ln/dossier.js:560` | Wilfrid | 031fc900b2 | C1 | paie, hors balayage (importe la paie) | hinweis: "Keine Rechnung zugeordnet — Rechnung ausstehend, nicht 0 €." }; |
| `src/modules/ln/management.js:992` | Wilfrid | 4af0ea417f | C1 | paie, hors balayage (importe la paie) | re_gesetzt:        { label: "RE gesetzt", ic: "€", farbe: "green" }, |
| `src/modules/ln/management.js:995` | Wilfrid | 8be5c6eaf9 | C1 | paie, hors balayage (importe la paie) | rechnung_zugeordnet:          { label: "Rechnung bestätigt", ic: "€", farbe: "green" }, |
| `src/modules/ln/management.js:996` | Wilfrid | 8be5c6eaf9 | C1 | paie, hors balayage (importe la paie) | rechnung_manuell_zugeordnet:  { label: "Rechnung manuell zugeordnet", ic: "€", farbe: "blu |
| `src/modules/ln/management.js:997` | Wilfrid | 9e72145186 | C1 | paie, hors balayage (importe la paie) | rechnung_zeitraum_zugeordnet: { label: "Rechnung per Leistungszeitraum zugeordnet", ic: "€ |
| `src/modules/ln/management.js:998` | Wilfrid | a382fc25f7 | C1 | paie, hors balayage (importe la paie) | rechnung_anr_zugeordnet:      { label: "Rechnung per A-Nummer zugeordnet", ic: "€", farbe: |
| `src/modules/ln/management.js:1002` | Wilfrid | 8be5c6eaf9 | C1 | paie, hors balayage (importe la paie) | rechnung_zuordnung_aufgehoben:{ label: "Rechnungs-Zuordnung aufgehoben", ic: "€", farbe: " |
| `src/modules/ln/management.js:1003` | Wilfrid | 8533954ab8 | C1 | paie, hors balayage (importe la paie) | rechnung_vorschlag_abgelehnt: { label: "Rechnungs-Vorschlag abgelehnt", ic: "€", farbe: "s |
| `src/modules/ln/management.js:1004` | Wilfrid | 8533954ab8 | C1 | paie, hors balayage (importe la paie) | rechnung_vorschlag_wiederhergestellt: { label: "Rechnungs-Vorschlag wiederhergestellt", ic |
| `src/modules/ln/rechnung.js:560` | Wilfrid | 8be5c6eaf9 | C1 | paie, hors balayage (importe la paie) | rechnung_zugeordnet:          { label: "Rechnung bestätigt", ic: "€", farbe: "green" }, |
| `src/modules/ln/rechnung.js:561` | Wilfrid | 8be5c6eaf9 | C1 | paie, hors balayage (importe la paie) | rechnung_manuell_zugeordnet:  { label: "Rechnung manuell zugeordnet", ic: "€", farbe: "blu |
| `src/modules/ln/rechnung.js:562` | Wilfrid | a382fc25f7 | C1 | paie, hors balayage (importe la paie) | rechnung_zeitraum_zugeordnet: { label: "Rechnung per Leistungszeitraum zugeordnet", ic: "€ |
| `src/modules/ln/rechnung.js:563` | Wilfrid | a382fc25f7 | C1 | paie, hors balayage (importe la paie) | rechnung_anr_zugeordnet:      { label: "Rechnung per A-Nummer zugeordnet", ic: "€", farbe: |
| `src/modules/ln/rechnung.js:564` | Wilfrid | 8be5c6eaf9 | C1 | paie, hors balayage (importe la paie) | rechnung_zuordnung_aufgehoben:{ label: "Rechnungs-Zuordnung aufgehoben", ic: "€", farbe: " |
| `src/modules/ln/rechnung.js:565` | Wilfrid | 8533954ab8 | C1 | paie, hors balayage (importe la paie) | rechnung_vorschlag_abgelehnt: { label: "Rechnungs-Vorschlag abgelehnt", ic: "€", farbe: "s |
| `src/modules/ln/rechnung.js:566` | Wilfrid | 8533954ab8 | C1 | paie, hors balayage (importe la paie) | rechnung_vorschlag_wiederhergestellt: { label: "Rechnungs-Vorschlag wiederhergestellt", ic |
| `src/modules/ma-design/vorschau/heuteSeed.js:37` | Claude | 50a35a8903 | C1 | zone interdite, vue MA | tank1: z("tankbeleg", 1, "Tankbeleg seit einer Woche offen", "KA-118 · 68,40 € gesendet am |
| `src/modules/ma-design/vorschau/heuteSeed.js:38` | Claude | 50a35a8903 | C1 | zone interdite, vue MA | tank0: z("tankbeleg", 0, "Tankbeleg seit einer Woche offen", "KA-118 · 68,40 € gesendet am |
| `src/modules/ma-einreichen/MaC2Einreichen.jsx:450` | Claude | c2e1af4539 | C1 | vue MA | <input id="wf-betrag" type="text" inputMode="decimal" placeholder="Betrag in €" autoComple |
| `src/modules/ma-einreichen/MaC2Einreichen.jsx:451` | Claude | db39c76af7 | C1 | vue MA | <b>€</b> |
| `src/modules/ma-einreichen/ma-c2-verdrahtung.js:106` | Claude | 85a3005fbc | C1 | vue MA | const t = String(eingabe == null ? "" : eingabe).replace(/[\s\u00a0\u202f€]/g, "").replace |
| `src/modules/maB3/TankBlattBeleg.jsx:138` | Claude | 7927bc7ee5 | C1 | vue MA | <p className="mx-nk-h">{nach ? tt("Weiteres Ticket später gefunden? Trage 0 € ein, wenn es |
| `src/modules/maB3/TankBlattBeleg.jsx:169` | Claude | 7927bc7ee5 | C1 | vue MA | <label className="mx-fld">{nach ? tt("Betrag des Nachtrags €") : tt("Betrag €")} |
| `src/modules/maB3/TankBlattBeleg.jsx:171` | Claude | fa58e309d4 | C1 | vue MA | {nullFrage && <div className="mx-sd-warn sm" role="alert" data-a="nullFrage"><span>{tt("Wi |
| `src/modules/maB3/TankBlattBeleg.jsx:188` | M3 | f4e3327e5f | C1 | vue MA | {busy ? (nach ? tt("Wird nachgereicht …") : tt("Wird gesendet …")) : vorbereitung > 0 ? tt |
| `src/modules/maB3/TankNachtraeglich.jsx:81` | Claude | 81eb111854 | C1 | vue MA | <label className="mx-fld">{tt("Betrag €")}<input inputMode="decimal" value={betrag} onChan |
| `src/modules/maB3/TankNachtraeglich.jsx:110` | Claude | 81eb111854 | C1 | vue MA | const d = await frage({ titel: tt("Anfrage korrigieren"), text: tt("Neuer Betrag in € (lee |
| `src/modules/maB3/TankNachtraeglich.jsx:111` | Claude | 81eb111854 | C1 | vue MA | eingabe: { label: tt("Betrag €"), platzhalter: a.betragVorschlag != null ? euro(a.betragVo |
| `src/modules/maHeute/aufgabenQuellen.js:157` | Claude | 7587b5ce0a | C1 | vue MA | const betrag = Number.isFinite(Number(t0.betrag)) && t0.betrag !== null && t0.betrag !== " |
| `src/modules/maHeute/components/DeinStand.jsx:50` | Z1 | 6d22575082 | C1 | paie, hors balayage (importe la paie), vue MA | const BETRAG = /€\|\bEUR\b/; |
| `src/modules/material/components/MaterialMiete.jsx:268` | Claude | 2f6bf5badd | C1 | zone interdite, paie, hors balayage (importe la paie), vue MA | {geld && <label className="lbl">{tt(MIETE_PREIS_FELD[entwurf.preisArt] \|\| "Preis (€)")} |
| `src/modules/material/components/MaterialMiete.jsx:280` | Claude | 848c081340 | C1 | zone interdite, paie, hors balayage (importe la paie), vue MA | <input className="inp" inputMode="decimal" aria-label={tt("Betrag (€)")} placeholder="0,00 |
| `src/modules/material/logic.js:123` | Claude | f6548e101f | C1 | zone interdite, paie, hors balayage (importe la paie), vue MA | } /** P084-04 : le juge STRICT d'un champ numérique — tout le texte doit être UN nombre (« |
| `src/modules/material/miete.js:132` | Claude | 2f6bf5badd | C1 | zone interdite, vue MA | export const MIETE_PREIS_FELD = Object.freeze({ tag: "Preis je Stück (€)", woche: "Preis j |
| `src/modules/notifications/repository.js:122` | M3.noms | f886462110 | C1 | paie, hors balayage (importe la paie) | text: "Transaktion vom Montag (62,40 €) ohne Beleg — Enno Sandmark erinnern.", |
| `src/modules/notifications/repository.js:142` | Wilfrid | 81780682b2 | C1 | paie, hors balayage (importe la paie) | text: "Nr. 26010 · Kaiserslautern Hbf — 3.808 € eingegangen.", |
| `src/modules/notifications/repository.js:179` | Wilfrid | 81780682b2 | C1 | paie, hors balayage (importe la paie) | text: "Transaktion Speyer Bf (62,40 €) — bitte Tankbeleg fotografieren und Betrag eintrage |
| `src/modules/planspiel1215/host/planspiel.gen.js:13` | Claude | 7efc8f5adc | C1 | zone interdite | "element-motor.json": JSON.parse("{\"_was\":\"Registre « point dessiné → moteur réel → écr |
| `src/modules/planspiel1215/host/planspiel.gen.js:15` | Claude | 027b848095 | C1 | zone interdite | "zahlen-register.json": JSON.parse("{\"stand\":\"2026-12-15\",\"basis\":\"reprise/train-12 |
| `src/modules/planspiel1215/host/planspiel.gen.js:16` | Claude | 027b848095 | C1 | zone interdite | "katalog-1213.json": JSON.parse("{\"_quelle\":\"docs/ZWILLING-1213/KATALOG-1213.json (ohne |
| `src/modules/planspiel1215/host/planspiel.gen.js:678` | Claude | 027b848095 | C1 | zone interdite | const AS = [{"id":"J1","n":"Josan-Knopf","o":"STI","s":"ja","a":"7","f":"src/modules/smart |
| `src/modules/planspiel1215/host/planspiel.gen.js:2936` | Claude | 7efc8f5adc | C1 | zone interdite | 7: "Abdeckung −53 gegen „6 offen machbar“. Gleicher Nenner: sagen, was gezählt wird (Poste |
| `src/modules/planspiel1215/host/planspiel.gen.js:4003` | REPRISE | d93623e857 | C1 | zone interdite | window.ZS_STELL = [{"k":"soll.gesamt","t":"Soll","g":"Soll","n":"Gesamt-Soll","art":"zahl" |
| `src/modules/planspiel1215/host/planspiel.gen.js:14953` | Claude | 7db6a592a9 | C1 | zone interdite | const MENGE = /(?:[~≈±+−-]\s*)?\d[\d.,]*\s*(?:%\|Std\.?\|Stunden\|h\b\|Fälle\|Fall\|Werktage?n?\| |
| `src/modules/planspiel1215/lesen/innen/ansicht/InnenAnsicht.jsx:153` | REPRISE | 1341927234 | C1 | zone interdite | if (GELD.test(k)) return ʼ${zahlText(v, 2)} €ʼ; |
| `src/modules/planspiel1215/lesen/innen/mitarbeiter.js:51` | REPRISE | 887cfbde8f | C1 | zone interdite | const PAIE = /lohn\|gehalt\|vorschuss\|abschlag\|zahlung\|auszahl\|verdienst\|stundensatz\|pr[äa]m |
| `src/modules/postfachDomaenen/quellen.js:18` | M3 | de184d96ab | C1 | — | ? Number(n).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 } |
| `src/modules/postfachDomaenen/quellen.js:120` | Z1 | 3452e44bf1 | C1 | — | const m = { ...e, objekt: null, titel: String(e.titel \|\| "").replace(/\s*-?[\d.]+,\d{2}\s* |
| `src/modules/projekte/components/LvDbPanel.jsx:248` | M3 | 305311e428 | C1 | zone interdite | <label><span className="lbl">{tt("EP €")}</span><input className="inp w-betrag" inputMode= |
| `src/modules/projekte/components/MachbarkeitPanel.jsx:158` | Wilfrid | 21ebd5ac87 | C1 | zone interdite | <label key={"fp" + c}>{tt("Fremdleistung €/Schicht")} · {c} |
| `src/modules/projekte/components/MachbarkeitPanel.jsx:163` | Wilfrid | 21ebd5ac87 | C1 | zone interdite | <label>{tt("Kosten ohne Mobilität (€)")} |
| `src/modules/projekte/components/MachbarkeitPanel.jsx:165` | Wilfrid | c99b7c5d39 | C1 | zone interdite | <label title={tt("Unterkunft €/Nacht (leer = aus dem Angebot)")}>{tt("Unterkunft €/Nacht") |
| `src/modules/projekte/components/MachbarkeitPanel.jsx:376` | Wilfrid | 21ebd5ac87 | C1 | zone interdite | {" · "}{tt("Unterkunft €/Nacht")}: {w.preisProNacht == null ? "—" : euro(w.preisProNacht)} |
| `src/modules/projekte/components/NachtragModellPanel.jsx:114` | M11 | f771c74510 | C1 | zone interdite | <Kopf kurz="NT-Nr." lang="NT-Nr." /><Kopf kurz="Los" lang="Los" /><Kopf kurz="Pos." lang=" |
| `src/modules/projekte/components/NachtragModellPanel.jsx:126` | M11 | f771c74510 | C1 | zone interdite | <td className="r tnum nm-mehr-sp" data-lbl={tt("Preis €")}>{euro(z.preis)}<div className=" |
| `src/modules/projekte/components/NachtragModellPanel.jsx:137` | M11 | f771c74510 | C1 | zone interdite | <div><dt>{tt("Preis €")}</dt><dd className="tnum">{euro(z.preis)} · {tt(z.preisFix ? "fest |
| `src/modules/projekte/components/NachtragZahlung.jsx:45` | ASM-41-42 | 1b48a85839 | C1 | zone interdite | <label className="lbl">{tt("Betrag (€)")} |
| `src/modules/projekte/components/ProjekteBereich.jsx:471` | Wilfrid | afc18f2900 | C1 | zone interdite, paie, hors balayage (importe la paie) | <label>{tt("Budget (€, vom Kunden)")} |
| `src/modules/projekte/components/ProjekteBereich.jsx:542` | M11 | bb0816939a | C1 | zone interdite, paie, hors balayage (importe la paie) | au-dessus — AUD-D14-002 : sans prix et sans rien de mesuré, « — », pas « 0,00 € ». */} |
| `src/modules/projekte/components/ProjekteBereich.jsx:633` | Wilfrid | b480667d31 | C1 | zone interdite, paie, hors balayage (importe la paie) | <b className="kf-item-t">{tt("Preiskatalog je Kunde (€/h Verkauf)")}</b> |
| `src/modules/projekte/components/ProjekteBereich.jsx:638` | M11 | 9e1c2988e6 | C1 | zone interdite, paie, hors balayage (importe la paie) | {katalogKunde && <div className="pj-sm pj-kat-raster"><div className="pj-sm-raster" role=" |
| `src/modules/projekte/components/ProjekteBereich.jsx:645` | Wilfrid | 40508e75f1 | C1 | zone interdite, paie, hors balayage (importe la paie) | se chiffrer à 4 €/h. Les voisins de cet écran (Budget, |
| `src/modules/projekte/components/ProjekteBereich.jsx:650` | M11 | 9e1c2988e6 | C1 | zone interdite, paie, hors balayage (importe la paie) | <div className="pj-sm-spalte pj-sm-legende" aria-hidden="true"><span className="pj-sm-kopf |
| `src/modules/projekte/components/ProjekteBereich.jsx:653` | M11 | 9e1c2988e6 | C1 | zone interdite, paie, hors balayage (importe la paie) | <label className="pj-sm-zelle" data-zeile="preis"><span className="pj-sm-mlbl">{tt("Preis  |
| `src/modules/projekte/components/ProjekteBereich.jsx:842` | Wilfrid | afc18f2900 | C1 | zone interdite, paie, hors balayage (importe la paie) | <label>{tt("Budget (€, vom Kunden)")} |
| `src/modules/projekte/components/ProjekteBereich.jsx:880` | M11 | aa77814913 | C1 | zone interdite, paie, hors balayage (importe la paie) | <div className="pj-sm-spalte pj-sm-legende" aria-hidden="true"><span className="pj-sm-kopf |
| `src/modules/projekte/components/ProjekteBereich.jsx:892` | M11 | cf65dcc511 | C1 | zone interdite, paie, hors balayage (importe la paie) | <label className="pj-sm-zelle" data-zeile="preis"><span className="pj-sm-mlbl">{tt("Preis  |
| `src/modules/projekte/components/ProjekteBereich.jsx:893` | M3 | 13d3a44576 | C1 | zone interdite, paie, hors balayage (importe la paie) | aria-label={ʼ${c} · ${tt("Preis €/h")}ʼ} defaultValue={(projekt.preise \|\| {})[c] ?? ""} pl |
| `src/modules/projekte/components/ProjekteBereich.jsx:1042` | Wilfrid | 1d47eb2b46 | C1 | zone interdite, paie, hors balayage (importe la paie) | <label>{tt("Betrag €")} |
| `src/modules/projekte/components/ProjekteBereich.jsx:1179` | Claude | 252d9fed04 | C1 | zone interdite, paie, hors balayage (importe la paie) | <label>{tt("Betrag €")} |
| `src/modules/projekte/components/SollLvMatrix.jsx:21` | M3 | 3919ca1456 | C1 | zone interdite | const EUR = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 2, maximumFractionDigi |
| `src/modules/projekte/components/SollLvMatrix.jsx:103` | M3 | 3919ca1456 | C1 | zone interdite | if (f.art === "zulage") return ʼ${tt("Zulage")} ${f.nr} · ${DE.format(f.zulage.menge)} ${f |
| `src/modules/projekte/components/SollLvMatrix.jsx:116` | M3 | 3919ca1456 | C1 | zone interdite | <span className="pj-sl-meta"><span><b>{tt("Pool")} {h(g.menge)}</b></span>{g.preis != null |
| `src/modules/projekte/components/SollLvMatrix.jsx:121` | M3 | 3919ca1456 | C1 | zone interdite | <div className="pj-sl-band" data-art="zulage" title={ʼ${g.nr} ${g.titel}: ${DE.format(g.me |
| `src/modules/projekte/components/SollLvMatrix.jsx:123` | M3 | 3919ca1456 | C1 | zone interdite | <span className="pj-sl-meta"><span><b>{tt("Zulage")}</b></span><span>{DE.format(g.menge)}  |
| `src/modules/projekte/components/SollLvMatrix.jsx:157` | M3 | 3919ca1456 | C1 | zone interdite | <label className="pj-sl-zelle" data-zeile="preis"><span className="pj-sl-mlbl">{tt("Preis  |
| `src/modules/projekte/components/SollLvMatrix.jsx:158` | M3 | 3919ca1456 | C1 | zone interdite | aria-label={ʼ${c} · ${tt("Preis €/h")}ʼ} defaultValue={preisIn[c] ?? ""} placeholder={prei |
| `src/modules/projekte/components/SollLvMatrix.jsx:175` | M3 | 3919ca1456 | C1 | zone interdite | <div className="pj-sl-legende" aria-hidden="true"><span /><span /><span /><span>{tt("Soll  |
| `src/modules/projekte/components/TrackerCockpit.jsx:35` | Claude | bd6487751b | C1 | zone interdite | <Kachel testid="trk-rest" label="Rest-Budget" wert={euro(c.restNetto)} unter={ʼ${tt("nach  |
| `src/modules/projekte/components/TrackerCockpit.jsx:38` | Claude | bd6487751b | C1 | zone interdite | <Kachel testid="trk-pos-alarm" label="Positionen im Alarm" wert={String(c.posAlarm)} unter |
| `src/modules/projekte/components/TrackerLos.jsx:71` | Z1 | 52079cb91b | C1 | zone interdite | const KOPF_STAND = ["Position", "Kurztext", "Preis €", "Menge LV", "Menge NT", "Menge gesa |
| `src/modules/projekte/components/TrackerLos.jsx:172` | Claude | bd6487751b | C1 | zone interdite | {["Position", "Kurztext", "Preis €", "Menge LV", "Menge NT", "Menge gesamt", "Betrag gesam |
| `src/modules/projekte/components/TrackerLoseVergleich.jsx:41` | M11 | f855c957b7 | C1 | zone interdite | const euroAchse = (v) => (Math.abs(v) >= 1000 ? ʼ${Math.round(v / 1000).toLocaleString("de |
| `src/modules/projekte/components/TrackerLv.jsx:37` | Claude | 27380017a6 | C1 | zone interdite | <th>{tt("Position")}</th><th>{tt("Kurztext")}</th><th className="r">{tt("Preis €")}</th> |
| `src/modules/projekte/components/TrackerMengeGenehmigt.jsx:11` | Claude | 8db63a3f29 | C1 | zone interdite | const eur = (x) => (x == null ? "—" : (+x).toLocaleString("de-DE", { minimumFractionDigits |
| `src/modules/projekte/components/TrackerParameter.jsx:73` | Claude | 27380017a6 | C1 | zone interdite | {feld("toleranzEur", "Toleranz RE – LN (€)", zahl(TRACKER_STANDARD.toleranzEur))} |
| `src/modules/projekte/components/TrackerRegister.jsx:20` | Claude | 8088023821 | C1 | zone interdite | const eur = (x) => (x == null ? "—" : (+x).toLocaleString("de-DE", { minimumFractionDigits |
| `src/modules/projekte/components/TrackerRegister.jsx:89` | M11 | bc307cb069 | C1 | zone interdite | {kopf("Los", "Los")}{kopf("NT-Nr.", "NT-Nr.")}{kopf("Pos.", "Position")}{kopf("Kurztext",  |
| `src/modules/projekte/components/TrackerRegister.jsx:97` | M11 | bc307cb069 | C1 | zone interdite | <td data-lbl={tt("NT-Nr.")}>{z.nr}{z.nrKunde ? ʼ · ${z.nrKunde}ʼ : ""}</td><td data-lbl={t |
| `src/modules/projekte/components/TrackerRegister.jsx:106` | M11 | bc307cb069 | C1 | zone interdite | <div><dt>{tt("Preis €")}</dt><dd className="tnum">{z.preis == null ? "—" : eur(z.preis)}</ |
| `src/modules/projekte/export.js:141` | Claude | 0b36b1d8fb | C1 | zone interdite | kopf: [tt("Position"), tt("Kurztext"), tt("Preis €"), tt("Menge gesamt"), tt("bezahlt"), t |
| `src/modules/projekte/lvDb.js:51` | M3 | 305311e428 | C1 | zone interdite | const t = clean(v).replace(/[€\s]\|EUR/gi, ""); |
| `src/modules/projekte/lvImport.js:35` | Claude | 1e19737c6a | C1 | zone interdite | const t = clean(v).replace(/[€\s]/g, ""); |
| `src/modules/projekte/nachtrag.js:167` | Claude | 18f2c365de | C1 | zone interdite | return "Nachtrag über 0,00 € — erst den Betrag eintragen („Bearbeiten“) oder den Grund der |
| `src/modules/projektierung/blatt.js:21` | Projektierung | a2b734165b | C1 | — | return String(text ?? "").replace(/→/g, "->").replace(/[^\x20-\x7E\xA0-\xFF–—„“”‘’€…]/g, " |
| `src/modules/projektierung/components/KalkulationAbschnitt.jsx:21` | Projektierung | 13ce88f256 | C1 | — | const euro = (x) => (x == null ? "—" : ʼ${zahl(x, 2)} €ʼ); |
| `src/modules/projektierung/components/KalkulationAbschnitt.jsx:103` | Projektierung | 13ce88f256 | C1 | — | <th className="r">{tt("Satz [€ je Einheit]")}</th><th className="r">{tt("Betrag")}</th></t |
| `src/modules/projektierung/dossierPdfTeile.js:47` | Projektierung | 13ce88f256 | C1 | — | const WINANSI_OBEN = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ"; |
| `src/modules/stammdaten/StammdatenSchirm.jsx:788` | A.u-app1 | d03f5114bd | C1 | zone interdite, paie, hors balayage (importe la paie) | <Sec n="€" t="PARAMETER"><fieldset disabled={!stammDarf} className="nur-lesen param-grid"> |
| `src/modules/stammdaten/StammdatenSchirm.jsx:793` | M2 | 1e3993190c | C1 | zone interdite, paie, hors balayage (importe la paie) | <label className="lbl">{tt("Kraftstoffpreis €/l")}<ZahlFeld className="inp" nachkomma={3}  |
| `src/modules/stammdaten/StammdatenSchirm.jsx:1296` | A.u-app1 | d03f5114bd | C1 | zone interdite, paie, hors balayage (importe la paie) | « Anja Weber ouvre Datencenter > Stammdaten et saisit 15,00 €/h » — |
| `src/modules/statistik/components/KostenInventar.jsx:149` | Wilfrid | a8c75c6088 | C1 | — | « 3 Position(en) · 600,00 € » : neuf montants noyés dans neuf |
| `src/modules/statistik/components/StatistikBereich.jsx:90` | Claude | a66e7d633b | C1 | paie, hors balayage (importe la paie) | export const zahl = (s) => { const t = clean(String(s ?? "")); if (t === "") return null;  |
| `src/modules/statistik/components/StatistikBereich.jsx:1283` | Wilfrid | dd82e48827 | C1 | paie, hors balayage (importe la paie) | qu'il arrive. Mesuré : 18 741,38 € annoncés sous cette clé |
| `src/modules/statistik/components/StatistikBereich.jsx:1284` | Wilfrid | dd82e48827 | C1 | paie, hors balayage (importe la paie) | alors que 2 000 € suivaient « nach Schichten » et |
| `src/modules/statistik/components/StatistikBereich.jsx:1630` | Wilfrid | f4e20f5b77 | C1 | paie, hors balayage (importe la paie) | <label>{tt("Satz")} (€) |
| `src/modules/statistik/components/StatistikBereich.jsx:1639` | Wilfrid | f4e20f5b77 | C1 | paie, hors balayage (importe la paie) | <label>{tt("Betrag")} (€) |
| `src/modules/statistik/components/StatistikBereich.jsx:1758` | Wilfrid | e53a16c510 | C1 | paie, hors balayage (importe la paie) | Mesuré en production, 1 000 € posés quatre fois de suite : |
| `src/modules/statistik/components/StatistikBereich.jsx:1858` | Wilfrid | 25efd9fce8 | C1 | paie, hors balayage (importe la paie) | de 99,90 € posée côté Fuhrpark n'apparaissait nulle part ici, |
| `src/modules/statistik/components/StatistikBereich.jsx:1959` | Wilfrid | b8cf6233fd | C1 | paie, hors balayage (importe la paie) | sélecteur affichait « ▲ FINALTEST-BAU-003 (-3348,26 €) » — |
| `src/modules/statistik/components/StatistikBereich.jsx:1978` | Wilfrid | b8cf6233fd | C1 | paie, hors balayage (importe la paie) | ✅ Profitabel — Gewinn -3570,24 € |
| `src/modules/statistik/components/StatistikBereich.jsx:2108` | M3 | 3aab8f456e | C1 | paie, hors balayage (importe la paie) | <LeseFehlerHinweis fehler onErneut={st.refresh} text={tt("Die Kosten konnten nicht gelesen |
| `src/modules/statistik/components/WirtschaftCockpit.jsx:840` | Wilfrid | ce741108dc | C1 | — | <label>{tt("Ersparnis-Potenzial €/Monat")} |
| `src/modules/statistik/components/WirtschaftCockpit.jsx:843` | Wilfrid | ce741108dc | C1 | — | <label>{tt("Mehrerlös-Potenzial €")} |
| `src/modules/statistik/components/WirtschaftCockpit.jsx:846` | Wilfrid | 2da41d8226 | C1 | — | <label>{tt("Aktuelle Kosten des Problems €")} |
| `src/modules/statistik/components/WirtschaftCockpit.jsx:885` | Wilfrid | 9cb280721f | C1 | — | <label className="lbl">{tt("Betrag")} (€) |
| `src/modules/statistik/components/WirtschaftCockpit.jsx:886` | Claude | 990fffbac5 | C1 | — | <ZahlFeld className="inp w-betrag" geld placeholder="€" |
| `src/modules/statistik/components/WirtschaftCockpit.jsx:959` | Claude | 1013237fc4 | C1 | — | const a1 = await frage({ titel: tt("Erreichte ERSPARNIS in € (nach Messzeitraum)?"), |
| `src/modules/statistik/components/WirtschaftCockpit.jsx:960` | Claude | 1013237fc4 | C1 | — | eingabe: { label: tt("Ersparnis €"), vorgabe: "0" }, okLabel: tt("Weiter") }); |
| `src/modules/statistik/components/WirtschaftCockpit.jsx:964` | Claude | 1013237fc4 | C1 | — | const a2 = await frage({ titel: tt("Erreichter MEHRERLÖS in €?"), |
| `src/modules/statistik/components/WirtschaftCockpit.jsx:965` | Claude | 1013237fc4 | C1 | — | eingabe: { label: tt("Mehrerlös €"), vorgabe: "0" }, okLabel: tt("Erfassen") }); |
| `src/modules/statistik/firmenkosten.js:44` | Claude | 7e8b6d789f | C1 | paie, hors balayage (importe la paie) | const p2 = (x) => String(x).padStart(2, "0"); const hat = (o, k) => Object.prototype.hasOw |
| `src/modules/statistik/logic.js:1799` | ASM-41-42 | 9b602a3815 | C1 | paie, hors balayage (importe la paie) | export const LOHN_UNBEKANNT_EXPORT_SCHALTER = "statistik.lohn_unbekannt_export"; export fu |
| `src/modules/statistik/logic.js:1908` | Wilfrid | 883d15066e | C1 | paie, hors balayage (importe la paie) | }) + " €"; |
| `src/modules/statistik/logic.js:1984` | Wilfrid | f4e20f5b77 | C1 | paie, hors balayage (importe la paie) | return ({ einsatztag: "€ / Einsatztag", einsatz: "€ / Einsatz" })[e] \|\| "€ / Einsatztag"; |
| `src/modules/statistik/wirtschaft.js:595` | Wilfrid | 1c2592bd02 | C1 | — | return +p.wert === 0 ? "0 € real" : euro(p.wert); |
| `src/modules/statistik/wirtschaft.js:1012` | Wilfrid | 1c2592bd02 | C1 | — | erloes: "je 100 € Erlös", absolut: "absolut (ohne Nenner)", |
| `src/modules/tagesbericht/lernen.js:55` | M3 | e5c92dde04 | C1 | — | betrag_waehrung: /\d[\d.,' ]*\s*(?:€\|\beur\b\|\beuro\b)/i, |
| `src/modules/tagesbericht/lernen.js:56` | M3 | e5c92dde04 | C1 | — | waehrung_betrag: /(?:€\|\beur\b\|\beuro\b)\s*\d/i, |
| `src/modules/tagesbericht/repository.js:461` | M3 | e5c92dde04 | C1 | — | if (/€\|\d\s*(eur\|euro)\b\|\b(eur\|euro)\s*\d\|\d,\d{2}(?!\d)/i.test(t)) return demoRefus("Tit |
| `src/modules/tagesbericht/zwillingLernen.js:61` | M10 | c873ef4e85 | C1 | — | const GELD_WORT = /geld\|zahlung\|zahlen\|bezahl\|erstatt\|rechnung\|kasse\|kosten\|auslage\|rückza |
| `src/modules/unterkunft/buchhaltung.js:190` | Claude | 9b3249da3f | C1 | — | const kopf = [titel, "Nächte", "Personen", "Betten", "Kosten €", "€ pro Nacht", "€ pro Per |
| `src/modules/unterkunft/buchhaltung.js:197` | Claude | 9b3249da3f | C1 | — | const kopf = ["KW", "Plan-Nächte", "Prognose €", "Ist-Nächte", "Ist €", "Abweichung €", "A |
| `src/modules/unterkunft/components/KautionSchluessel.jsx:87` | M2.chef-37 | 83abfe2313 | C1 | — | <input className="inp" inputMode="decimal" placeholder={tt("Betrag €")} value={k.betrag} o |
| `src/modules/unterkunft/components/UnterkunftBedarf.jsx:120` | Claude | 68d1f00a61 | C1 | — | <div className="ukb-unter">{h.adresse \|\| tt("Adresse fehlt")}{h.eigentuemer ? ʼ · ${tt("Ve |
| `src/modules/unterkunft/components/UnterkunftBedarf.jsx:177` | Claude | 24ae9b919b | C1 | — | <td className="r tnum" data-label={tt("Preis/Monat")}>{u.kostenMonat ? ʼ${zahlDe(u.kostenM |
| `src/modules/unterkunft/components/UnterkunftBuchhaltung.jsx:13` | Claude | c15decf58c | C1 | — | const euro = (x) => (x == null ? "—" : ʼ${(+x).toLocaleString("de-DE", { minimumFractionDi |
| `src/modules/unterkunft/components/UnterkunftBuchhaltung.jsx:59` | Claude | c15decf58c | C1 | — | <table className="tbl"><thead><tr><th>{tt(BUCHHALTUNG_ACHSEN[achse].titel)}</th><th>{tt("N |
| `src/modules/unterkunft/components/UnterkunftHaeuser.jsx:132` | Wilfrid | 46098a24e7 | C1 | — | <label>{tt("€/Monat")} |
| `src/modules/unterkunft/components/UnterkunftHaeuser.jsx:469` | Wilfrid | a51aa03d5e | C1 | — | maison à 3 000 €/Monat par contrat n'affichait donc AUCUN |
| `src/modules/unterkunft/components/UnterkunftHaeuser.jsx:473` | Wilfrid | 8b1c8df9fc | C1 | — | €/Monat · 800,00 € je Kopf » sur une maison où personne ne |
| `src/modules/unterkunft/components/UnterkunftHaeuser.jsx:483` | Wilfrid | 8b1c8df9fc | C1 | — | repérage, qui dit « 800,00 €/Monat für niemanden ». */} |
| `src/modules/unterkunft/components/UnterkunftHaeuser.jsx:676` | Wilfrid | ff18b1e88c | C1 | — | déjà réglé à 900,00 € sur 1 600,00 € reproposait 1 600,00 € |
| `src/modules/unterkunft/components/UnterkunftHaeuser.jsx:829` | Wilfrid | 3829fbe657 | C1 | — | <label>{tt("Betrag €")} |
| `src/modules/unterkunft/components/UnterkunftUebersicht.jsx:548` | Wilfrid | b480667d31 | C1 | — | « 2300,00 €76,67 € pro Mitarbeiter und Nacht ». |
| `src/modules/unterkunft/components/UnterkunftUebersicht.jsx:595` | Wilfrid | b480667d31 | C1 | — | maison — l'écran écrivait « 7.14 % » à côté de « 2300,00 € ». */} |
| `src/modules/unterkunft/components/UnterkunftVertraege.jsx:149` | M8 | 4d7cf15cf5 | C1 | — | const a = await frage({ titel: tt("Gezahlter Betrag €?"), text: datumDe(z.monat), |
| `src/modules/unterkunft/components/UnterkunftVertraege.jsx:151` | Wilfrid | fffb270f0f | C1 | — | eingabe: { label: tt("Betrag €"), pflicht: true, |
| `src/modules/unterkunft/components/UnterkunftVertraege.jsx:211` | Wilfrid | 08ee83f21e | C1 | — | eingabe: { label: tt("Gezahlt € (Ist)"), pflicht: true, vorgabe: String(+z.betragIst \|\| 0) |
| `src/modules/unterkunft/components/UnterkunftVertraege.jsx:411` | Wilfrid | 3829fbe657 | C1 | — | <label>{tt("Miete €/Monat")} |
| `src/modules/unterkunft/components/UnterkunftVertraege.jsx:413` | Wilfrid | 3829fbe657 | C1 | — | <label>{tt("Nebenkosten €")} |
| `src/modules/unterkunft/components/UnterkunftVertraege.jsx:415` | Wilfrid | 3829fbe657 | C1 | — | <label>{tt("Kaution €")} |
| `src/modules/unterkunft/parameterFormular.js:74` | Wilfrid | 870a84c3a9 | C1 | — | kmSatzEuro: "Kilometersatz (€ je km)", |
| `src/modules/unterkunft/parameterFormular.js:76` | Wilfrid | 870a84c3a9 | C1 | — | preisEurL: "Kraftstoffpreis (€ je l)", |
| `src/modules/unterkunft/parameterFormular.js:77` | Wilfrid | 870a84c3a9 | C1 | — | weitereFahrtkostenEuro: "Weitere Fahrtkosten (€)", |
| `src/modules/unterkunft/tankgeld.js:80` | Wilfrid | d85c6bd388 | C1 | paie, hors balayage (importe la paie) | tankAufmerksamkeitAbEuro: "Tankgeld-Hinweis ab (€ je Woche)", |
| `src/modules/unterkunft/tankgeld.js:82` | Wilfrid | d85c6bd388 | C1 | paie, hors balayage (importe la paie) | tankHochAbEuro: "Tankgeld dringend ab (€ je Woche)", |
| `src/modules/v2/anschluss/sicht.js:87` | REPRISE | 1118ecc255 | C1 | zone interdite | const NIE = /(?:^\|[^\p{L}])(krank(?!\p{L})\|krankmeld\|krankschreib\|erkrank\|arbeitsunfähig\|a |
| `src/modules/v2/anschluss/sicht.js:119` | REPRISE | da0351a8bd | C1 | zone interdite | const BETRAG_TEXT = /(?:€\|\beuro?(?!\p{L}))\s?[+−-]?\d[\d.,]*\|[+−-]?\d[\d.,]*\s?(?:€\|euro? |
| `src/modules/v2/ansicht/geldKopie.js:12` | REPRISE | 0cf942c777 | C1 | — | const BETRAG = /[+−-]?\d[\d.,]*\s?(€\|eur(?!\p{L}))/giu; |
| `src/modules/v2/ansicht/krise/Krise1640.jsx:20` | REPRISE | 5e862dca70 | C1 | zone interdite | const eur = (n) => (n == null ? null : ʼ${Number(n).toLocaleString("de-DE")} €ʼ); |
| `src/modules/v2/ansicht/krise/Krise1640.jsx:21` | REPRISE | 5e862dca70 | C1 | zone interdite | const signiert = (n) => (n == null ? null : ʼ${n >= 0 ? "+" : "−"}${Math.abs(n).toLocaleSt |
| `src/modules/v2/ansicht/krise/Krise1640.jsx:123` | REPRISE | 0cf942c777 | C1 | zone interdite | return <>{el}{betragVerborgen() ? <Krise1640OhneGeld /> : <Krise1640 />}</>;   /* RECETTE  |
| `src/modules/v2/ansicht/krise/KriseBelastung.jsx:11` | REPRISE | 540bbc77ba | C1 | zone interdite | const eur = (n) => ʼ${Number(n).toLocaleString("de-DE")} €ʼ; |
| `src/modules/v2/ansicht/krise/uebung.js:38` | REPRISE | 5e862dca70 | C1 | zone interdite | faellig: { text: "90 € auch bei Storno fällig", storno: { id: "V-L-Storno", betrag: 90, qu |
| `src/modules/v2/ansicht/krise/uebung.js:110` | REPRISE | ce97de786c | C1 | zone interdite | angebot: (v, e) => ʼNeues Angebot für Bett C: ${e.betrag} € statt ${ANGEBOT.vorher} €. Abw |
| `src/modules/v2/ansicht/krise/uebung.js:175` | REPRISE | 540bbc77ba | C1 | zone interdite | if (id === "ea-weg") satz = ʼA und B zu schützen kostet jetzt ${z.P0.kosten} €; P2 liegt $ |
| `src/modules/v2/ansicht/krise/uebung.js:177` | REPRISE | 540bbc77ba | C1 | zone interdite | if (id === "s1-weg") satz = ʼA und B: ${z.P0.kosten} € für Verstärkungen; mit C, Mietwagen |
| `src/modules/v2/ansicht/libellen/modell.js:51` | REPRISE | 4b10c52394 | C1 | — | const s = summe(betraege.map((w) => messwert({ wert: Number.isFinite(w) ? w : null, einhei |
| `src/modules/v2/ansicht/libellen/modell.js:52` | REPRISE | 4b10c52394 | C1 | — | const nullen = s.nullen ? ʼ · ${s.nullen} × 0 € (erfasst)ʼ : ""; |
| `src/modules/v2/ansicht/libellen/modell.js:53` | REPRISE | 4b10c52394 | C1 | — | if (s.zustand === "vollstaendig") return { satz: ʼGesamtkosten ${de(s.summe, 2)} €ʼ, zahl: |
| `src/modules/v2/ansicht/libellen/modell.js:54` | REPRISE | 4b10c52394 | C1 | — | if (s.zustand === "teilweise") return { satz: "Gesamtkosten offen", zahl: ʼ${s.fehlen} ${s |
| `src/modules/v2/ansicht/terrain/leitungModell.js:13` | REPRISE | dae89c97e9 | C1 | — | const GELD = /€\|eur\b\|kosten\|preis/i; |
| `src/modules/v2/ansicht/vergleich.js:15` | REPRISE | 39e26e2653 | C1 | — | const eur = (n) => ʼ${String(Math.round(n * 100) / 100).replace(".", ",")} €ʼ; |
| `src/modules/v2/ansicht/zwilling/V2Zwilling.jsx:148` | REPRISE | 501ac3d18b | C1 | — | {OBERGRENZEN.map((g) => <button key={String(g)} type="button" aria-pressed={grenze === g}  |
| `src/modules/v2/ansicht/zwilling/V2Zwilling.jsx:203` | REPRISE | fdd0b7c3a4 | C1 | — | {betragVerborgen() ? null : <label className="v2e-leise">{tt("Kosten in €, wenn bekannt")} |
| `src/modules/v2/ansicht/zwilling/V2Zwilling.jsx:229` | REPRISE | 67287c9a67 | C1 | — | const eur = (n) => ʼ${Number(n).toLocaleString("de-DE")} €ʼ; |
| `src/modules/v2/ansicht/zwilling/V2Zwilling.jsx:250` | REPRISE | fdd0b7c3a4 | C1 | — | <div className="v2e-stapel" data-lesung="">{(zu ? b.lesung.filter((l) => !/€/.test(l)) : b |
| `src/modules/v2/ansicht/zwilling/kriseFinition.js:25` | REPRISE | fdd0b7c3a4 | C1 | — | const BETRAG = /[+−-]?\d[\d.,]*\s?(€\|eur(?![\p{L}]))/giu; |
| `src/modules/v2/ansicht/zwilling/kriseFinition.js:36` | REPRISE | fdd0b7c3a4 | C1 | — | const eur = (n) => ʼ${Number(n).toLocaleString("de-DE")} €ʼ; |
| `src/modules/v2/ansicht/zwilling/modell.js:121` | REPRISE | 67287c9a67 | C1 | — | ʼP1 kostet ${p2.kosten - p1.kosten} € weniger als P2.ʼ, |
| `src/modules/v2/ansicht/zwilling/modell.js:122` | REPRISE | 67287c9a67 | C1 | — | ʼDie ${p0.kosten} € Verstärkung braucht es schon in P0, um A und B zu halten: sie werden C |
| `src/modules/v2/arbeit/profile15.js:24` | COMPTE2 | 345e14b598 | c2 | — | ergebnis: [g("leistung_gehalten", "Gehaltene Leistungen"), g("reserve_std", "Reserve", "St |
| `src/modules/v2/arbeit/profile15.js:44` | COMPTE2 | 345e14b598 | c2 | — | ergebnis: [g("kosten_bekannt_eur", "Bekannte Kosten", "€"), g("km", "Kilometer", "km"), g( |
| `src/modules/v2/audit1820/naechtePreis.js:14` | COMPTE2 | 28be8e7cbc | c2 | — | const euroCent = (c) => ʼ${tausender(Math.trunc(c / 100))}${c % 100 ? ʼ,${String(c % 100). |
| `src/modules/v2/dossier/entscheidung.js:123` | REPRISE | ebc4e8f5b8 | C1 | — | ? { zustand: "neue_freigabe", ueber, text: ʼRahmen um ${ueber} € überschritten. Neue Freig |
| `src/modules/v2/gedaechtnis/profil.js:26` | REPRISE | dafbb29926 | C1 | — | const euro = (x) => ʼ${Math.round(x).toLocaleString("de-DE")} €ʼ; |
| `src/modules/v2/gedaechtnis/wirtschaft.js:17` | REPRISE | fdc5a4ec58 | C1 | — | const euroText = (c) => (c == null ? NICHT_GEMESSEN : ʼ${(c / 100).toLocaleString("de-DE", |
| `src/modules/v2/l0/messung.js:41` | Claude | c1d199ed01 | C1 | — | const st = m.einheit === "€" ? 2 : 1; |
| `src/modules/v2/l0/messung.js:61` | Claude | c1d199ed01 | C1 | — | const st = einheit === "€" ? 2 : 1; |
| `src/modules/v2/modell/messung.js:128` | REPRISE | f29976eb86 | C1 | — | const e = (x) => ʼ${x.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionD |
| `src/modules/v2/modell/tafel64.js:115` | COMPTE2 | e7b537b7e0 | c2 | — | const euro = (x) => ʼ${x >= 0 ? "+" : "−"}${Math.abs(x).toLocaleString("de-DE", { minimumF |
| `src/modules/v2/recette/katalog.js:53` | Claude | fb183280b1 | C1 | zone interdite | f("R07", "18.1", "90 nuits à 50 € pour une personne", "4 500 € si toute la période est cal |
| `src/modules/v2/recette/katalog.js:58` | REPRISE | f05fd75837 | C1 | zone interdite | f("R12", "18.1", "P0, P1, P2 du ch. 09", "320 €, 465 €, 545 € ; 145 € marginaux", "T-B", Z |
| `src/modules/v2/recette/katalog.js:59` | REPRISE | f05fd75837 | C1 | zone interdite | f("R13", "18.1", "S1 retiré, deux renforts", "720 € A+B, 865 € avec C", "T-B", ZIEL, ZT), |
| `src/modules/v2/recette/katalog.js:66` | REPRISE | f05fd75837 | C1 | zone interdite | f("R19", "18.2", "Lit 55 € → 70 € après accord", "+15 €, 480 €, mandat vérifié", "T-B", ZI |
| `src/modules/v2/recette/katalog.js:109` | REPRISE | f05fd75837 | C1 | zone interdite | f("R60", "18.4", "Location, lit 70 €, plafond 470 €", "480 €, +10 €, +15 € ; repli 320 € o |
| `src/modules/v2/resilienz/anwendung.js:73` | REPRISE | e351040c53 | C1 | — | text: p.art === "betrag" ? ʼ${rid}: bereits gebucht (${p.betrag} €, Quelle ${p.quelle}) —  |
| `src/modules/v2/resilienz/kosten.js:35` | REPRISE | e351040c53 | C1 | — | const fmt = (n) => ʼ${String(Math.round(n * 100) / 100).replace(".", ",")} €ʼ; |
| `src/modules/v2/szenario/krise.js:24` | Claude | 307762086e | C1 | — | const eur = (n) => (n == null ? "nicht gemessen" : ʼ${String(Math.round(n * 100) / 100).re |
| `src/modules/v2/zeit/zahlen.js:134` | Claude | 8865ff3eb3 | C1 | — | return messwert({ wert: va == null \|\| vb == null ? null : vb - va, einheit: "€" }); |
| `src/modules/v2/ziel/kosten.js:19` | REPRISE | 1fca69c515 | C1 | — | return ʼ${s} €ʼ; |
| `src/modules/v2/ziel/rahmen.js:27` | COMPTE2 | 494af229ab | c2 | — | const EURO = /[+−-]?\d+(?:,\d+)?\s?€/g; |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:1610` | Wilfrid | 424d2ffb54 | C1 | paie, hors balayage (importe la paie) | <label className="lbl">{tt("Kosten (€)")} |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:2304` | Wilfrid | 9cb280721f | C1 | paie, hors balayage (importe la paie) | {/* audit des champs (R1 + R8) : un montant € s'aligne à droite |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:2307` | Wilfrid | b480667d31 | C1 | paie, hors balayage (importe la paie) | aria-label={tt("Betrag (€)")} title={tt("Betrag (€)")} |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:2308` | Wilfrid | f5a52433aa | C1 | paie, hors balayage (importe la paie) | value={vpf[b] \|\| ""} placeholder="€" onChange={(e) => setVpf((x) => ({ ...x, [b]: e.target |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:2330` | Wilfrid | 424d2ffb54 | C1 | paie, hors balayage (importe la paie) | <label className="lbl">{tt("Betrag (€)")} * |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:2881` | Wilfrid | 73e9c8177d | C1 | paie, hors balayage (importe la paie) | <label className="lbl">{tt("Betrag (€)")} |
| `src/modules/verwaltung/logic.js:1400` | Claude | faca268969 | C1 | — | if (+x.betrag < 0) return "Betrag darf nicht negativ sein"; if (x.kategorie === "verpflegu |
| `src/modules/verwaltung/logic.js:1403` | Claude | faca268969 | C1 | — | } /** 04.11.2026 · AUD-D17-002 — la Verpflegung porte le JOUR DE LA PRESTATION : le pannea |
| `src/modules/zwillingMa/kette.js:87` | M3 | dc1caeeaa7 | C1 | zone interdite, vue MA | const betragDe = (n) => (Number.isFinite(Number(n)) && n !== null && n !== "" ? ʼ${Number( |
| `src/modules/zwillingRegler/verhalten/geldZwilling.js:24` | Z1 | 6eff5746c1 | C1 | — | export const eur0 = (n) => ʼ${Math.round(+n \|\| 0).toLocaleString("de-DE")}\u00a0€ʼ;   // e |
| `src/modules/zwillingRegler/verhalten/kraftstoffZwilling.js:23` | Z1 | 5cc00ebf83 | C1 | — | const eur = (n) => ʼ${r2(n).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFra |
| `src/styles/qualitaet.js:105` | Claude | 3472089bdc | C1 | — | daneben (« Monatslohn (€) », « Arbeitstage je Woche ») — zwei Ordnungen in |
| `src/styles/qualitaet.js:145` | Claude | 18171195b8 | C1 | — | ihre Nachbarinnen (641,53 € mit 79–153 px leerer Fläche). Sie steht jetzt |
| `src/styles/refonte/fuhrpark.js:100` | Claude | b3e7db8d78 | C1 | — | rognaient « 5.850,00 € » (scrollWidth 144 > 117) ; elles passent à la ligne deux par deux  |
| `src/styles/refonte/personal.js:49` | Claude | a83aebb640 | C1 | — | coupaient « 3.791,00 / € » en deux lignes */ |
| `src/styles/responsive-gesamt.js:164` | ASM-41-42 | 011eb31885 | C1 | — | Dasselbe für .wchip (Lohn-Monat, Lohn automatisch : « Abw. bez. 355,20 € » |
| `src/styles/responsive-gesamt.js:176` | ASM-41-42 | 011eb31885 | C1 | — | Erläuterung der Abzüge (« −137,00 € · Vorschuss · Vorschuss-Grund … », |
| `src/styles.js:343` | Wilfrid | e3e3840358 | C1 | — | « CA. 165.00 EUR, OHNE FAHRZEUGANTEIL, UNTERKUNFT, KRAFTSTOFF ». Une phrase |
| `src/styles.js:3022` | Wilfrid | 48bc0548e0 | C1 | — | signale rien, il colle simplement « 1417,09 €Brutto gesamt ». Une classe |
| `src/styles.js:3031` | Wilfrid | 6ba47d6b55 | C1 | — | tableau, la classe ne faisait rien : le Lohn affichait « −116,84 € » de |
| `src/styles.js:3080` | Wilfrid | a8c75c6088 | C1 | — | grise — « 3 Position(en) · 600,00 € » — a gauche, en graisse 400, colle a un compte. Neuf |
| `src/styles.js:13948` | Wilfrid | 769a7b56b2 | C1 | — | CE QU ON NE FAIT PAS, ET POURQUOI. La phrase « 936,00 EUR Kosten |
| `src/styles.js:17609` | Wilfrid | 83a7630261 | C1 | — | " Wirtschaftlichkeitsgrenze: 24,87 EUR pro Nacht ", dont un mot fait 159 px |

### R-px — 11853 lignes ≠ 1px, par dossier

| Dossier | Lignes | Auteurs (blame) |
|---|---|---|
| `src/styles.js` | 3539 | Wilfrid 3399, Claude 90, M8 14, ASM-41-42 10, M3 9, M2 4, M13 2, M2.s-maplan37 2, M6 1, M6.diag 1, M3.ma-b 1, M12 1, Z1 1, ASM-40 1, A.chef-uniques 1, Hotfix 1, M6.ASM-41-42 1 |
| `src/styles/refonte` | 1413 | Claude 1233, Wilfrid 76, M1 24, M2.s-maplan37 22, M9 16, M4.hotfix-ln-css 10, M12 9, M4 5, M2 4, Z1 3, M4.r-paie-39 2, ASM-40 2, M3 2, M1.ba-24 1, M8 1, ADR 1, A 1, M4.hotfix-ausgabe-art 1 |
| `src/modules/zwillingRegler` | 926 | Z1 925, ULTRA 1 |
| `src/styles/team.js` | 724 | Claude 716, M2 6, M3 2 |
| `src/styles/ma-app.js` | 671 | Claude 665, AGENT 3, M8 2, ASM-41-42 1 |
| `src/modules/dispoteam` | 616 | Claude 406, Wilfrid 96, M6.DIAG 85, Z1 9, M2 hotfix-team-css 6, DIAG 5, M2.ouv-profils 2, M4.hotfix-sakra-team 2, M6 1, M2 1, A 1, ASM-41-42 1, A.hotfix-dispo 1 |
| `src/modules/projektierung` | 482 | Projektierung 418, PROJEKTIERUNG 64 |
| `src/styles/tagesbericht.js` | 433 | M3 301, M8.ctrl 77, M8.tb2 48, M9 3, M40-R17 3, M8.ersatz-m3 1 |
| `src/modules/ln` | 280 | M3 192, M6.DIAG 39, AGENT 25, M3.ln-ordre 7, Wilfrid 6, Claude 5, M9 4, M8 1, DIAG 1 |
| `src/styles/dispoTeam.js` | 207 | Claude 207 |
| `src/modules/projekte` | 196 | M3 120, M40-W2 23, M12 22, Claude 17, Z1 13, M11 1 |
| `src/styles/projektFormat.js` | 131 | M11 131 |
| `src/styles/baustellenChat.js` | 105 | Claude 104, ASM-41-42 1 |
| `src/modules/tagesbericht` | 92 | Z1 30, M3 21, M10 14, M9 12, M10-V5 6, M10-A13 4, M10-A14 2, M10-A16c 1, M10-A3 1, M8.ctrl 1 |
| `src/styles/zentraleV2.js` | 89 | Claude 89 |
| `src/styles/modulPremium.js` | 83 | Claude 81, M11 2 |
| `src/styles/lnModul.js` | 81 | Claude 45, M9 25, M13 11 |
| `src/modules/ma-design` | 80 | Claude 71, A hotfix-ma 6, M2.s-maplan37 2, Z1 1 |
| `src/styles/wochenplan.js` | 77 | Claude 76, Hotfix 1 |
| `src/styles/maPremium.js` | 76 | Claude 74, Z1 2 |
| `src/lib/komm12-ma-premium.css` | 71 | Claude 59, Wilfrid 11, M8 1 |
| `src/modules/kraftstoff` | 69 | M3 46, M9 9, Claude 8, A 5, Wilfrid 1 |
| `src/legacy/App.jsx` | 66 | Wilfrid 52, Claude 12, M3 1, M8 1 |
| `src/modules/fuhrpark` | 61 | M6.FUHRPARK 49, Wilfrid 6, M3 3, Claude 2, M12 1 |
| `src/modules/gemeinsam` | 58 | Claude 33, M6.DIAG 12, M4.hotfix-ln-css 10, M3 2, Wilfrid 1 |
| `src/AuthGate.jsx` | 57 | Wilfrid 39, Claude 17, A hotfix-ma 1 |
| `src/modules/stammdaten` | 56 | Z1 31, M3 18, REPRISE 3, Claude 2, M6 2 |
| `src/modules/notifications` | 54 | Z1 28, DIAG 26 |
| `src/styles/mitteilungen.js` | 51 | Wilyjames 48, Claude 3 |
| `src/App.css` | 43 | Wilfrid 43 |
| `src/styles/ma-start.js` | 41 | Claude 40, K1-BAU-MAPLAN2 1 |
| `src/styles/startseiteReal.js` | 41 | Claude 41 |
| `src/modules/antraege` | 38 | Z1 37, Claude 1 |
| `src/styles/maPlanFein.js` | 38 | Claude 37, M8 1 |
| `src/modules/chat` | 37 | Claude 33, M6.a11y-tuto 2, M3.lent 1, ASM-41-42 1 |
| `src/styles/hautDeGamme.js` | 37 | Claude 37 |
| `src/styles/kopfPremium.js` | 36 | Claude 36 |
| `src/styles/responsive-gesamt.js` | 35 | ASM-41-42 35 |
| `src/styles/startseite.js` | 31 | Claude 31 |
| `src/styles/unterkunft-bedarf.js` | 31 | Claude 31 |
| `src/styles/bueroEcrans.js` | 28 | Claude 25, ASM-40 3 |
| `src/styles/wochenplanPremium.js` | 28 | Claude 28 |
| `src/modules/dateien` | 26 | M3 20, ASM-41-42 2, M3-HF 2, M2.chef-37 1, DIAG 1 |
| `src/modules/einsatzsteuerung` | 25 | Z1 18, Wilfrid 4, M3 2, M8 1 |
| `src/styles/menueZentralen.js` | 25 | Claude 25 |
| `src/index.css` | 21 | Wilfrid 21 |
| `src/modules/zwillingMa` | 20 | M3 10, Z1 10 |
| `src/styles/maWoche.js` | 20 | Claude 20 |
| `src/styles/startseiteFein.js` | 18 | Claude 18 |
| `src/styles/lnZentrale.js` | 17 | Claude 17 |
| `src/modules/maTabbar` | 16 | Claude 9, A hotfix-ma 4, M3.ma-b 3 |
| `src/modules/material` | 16 | Z1 5, Claude 3, Wilfrid 3, M9 3, M4.hotfix-ausgabe-art 2 |
| `src/styles/qualitaet.js` | 16 | Claude 16 |
| `src/lib/iphone17.js` | 14 | M3-UI 14 |
| `src/modules/navigation` | 14 | ASM-40 11, M3 3 |
| `src/styles/breiteFein.js` | 12 | Claude 12 |
| `src/styles/mobilA.js` | 12 | M3 12 |
| `src/lib/tastaturRand.js` | 11 | M3 11 |
| `src/styles/mitteilungenChat.js` | 11 | Claude 11 |
| `src/modules/maB3` | 10 | Claude 9, Z1 1 |
| `src/modules/verwaltung` | 10 | Wilfrid 4, Claude 4, M9 2 |
| `src/styles/mobilFein.js` | 10 | Claude 10 |
| `src/styles/material-ux.js` | 9 | Claude 9 |
| `src/modules/ma-profil` | 8 | Claude 7, M8 1 |
| `src/modules/pwa` | 8 | Claude 8 |
| `src/modules/smart` | 8 | M2 5, Z1 3 |
| `src/components/QrCode.jsx` | 7 | Wilfrid 7 |
| `src/components/profilWahlStil.js` | 7 | Claude 7 |
| `src/modules/anschlaege` | 7 | Claude 6, ASM-41-42 1 |
| `src/modules/assistent` | 7 | Z1 7 |
| `src/modules/maHeute` | 7 | Claude 5, K2 1, A hotfix-ma 1 |
| `src/modules/rechte` | 7 | Claude 6, M2 1 |
| `src/components/zeitFeld.css` | 6 | Claude 6 |
| `src/modules/datencenter` | 6 | Wilfrid 4, M3 2 |
| `src/modules/statistik` | 6 | M3 4, Claude 1, Wilfrid 1 |
| `src/modules/zeitbefund` | 6 | M3.css 5, ASM-41-42 1 |
| `src/styles/maPlanV22Karte.js` | 6 | Claude 6 |
| `src/components/bestaetigenDesign.js` | 5 | M9 5 |
| `src/modules/anforderungen` | 5 | Claude 5 |
| `src/modules/maDesign2` | 5 | Claude 2, DIAG 2, M4 1 |
| `src/modules/todo` | 5 | Wilfrid 5 |
| `src/styles/ma-app-tokens.js` | 5 | Claude 5 |
| `src/styles/signatur-quer.js` | 5 | Claude 5 |
| `src/lib/startWache.js` | 4 | Claude 3, Z1 1 |
| `src/main.jsx` | 4 | Wilfrid 3, Z1 1 |
| `src/modules/bestaetigung` | 4 | M40-BV1 4 |
| `src/styles/maV21.js` | 4 | Claude 4 |
| `src/styles/tutorialSeite.js` | 4 | Claude 4 |
| `src/components/NetzBand.jsx` | 3 | Wilfrid 3 |
| `src/ma/MaSchlank.jsx` | 3 | Claude 2, ASM-41-42 1 |
| `src/modules/geraet` | 3 | M8 3 |
| `src/modules/ma-einreichen` | 3 | Claude 3 |
| `src/modules/maTeamB1` | 3 | Claude 2, A hotfix-ma 1 |
| `src/styles/cssSweep0411.js` | 3 | Claude 3 |
| `src/styles/scrollFein.js` | 3 | Claude 3 |
| `src/components/Hinweis.jsx` | 2 | M3 2 |
| `src/components/kaskadeListe.css` | 2 | DIAG 2 |
| `src/lib/feldPassung.js` | 2 | Claude 2 |
| `src/modules/abschluss` | 2 | M3 2 |
| `src/modules/koordination` | 2 | ASM-41-42 1, M3 1 |
| `src/modules/ma` | 2 | M2.s-maplan37 2 |
| `src/styles/assistentModul.js` | 2 | M13 2 |
| `src/styles/maV22.js` | 2 | Claude 2 |
| `src/styles/responsiveGesamtFein.css` | 2 | DIAG 2 |
| `src/styles/tablet.js` | 2 | Claude 2 |
| `src/components/DateiAusgabeHost.jsx` | 1 | M3 1 |
| `src/components/DatumZeitFeld.jsx` | 1 | Z1 1 |
| `src/components/LadeWache.jsx` | 1 | Claude 1 |
| `src/components/MaSearch.jsx` | 1 | Wilfrid 1 |
| `src/components/SichtAnker.jsx` | 1 | Claude 1 |
| `src/components/SichtbarBlock.jsx` | 1 | Claude 1 |
| `src/components/SichtbarZeilen.jsx` | 1 | Claude 1 |
| `src/components/StabilesFeld.jsx` | 1 | Claude 1 |
| `src/components/kaskadeLeiste.js` | 1 | DIAG 1 |
| `src/lib/maSchlank.js` | 1 | Claude 1 |
| `src/lib/planung` | 1 | Wilfrid 1 |
| `src/lib/sichtBeobachten.js` | 1 | Claude 1 |
| `src/lib/startSchlank.jsx` | 1 | REPRISE 1 |
| `src/lib/ui-schrift.js` | 1 | Claude 1 |
| `src/modules/audit` | 1 | M3 1 |
| `src/modules/diagnose` | 1 | M1.a2-outils 1 |
| `src/modules/durchfuehrung` | 1 | Wilfrid 1 |
| `src/modules/erfahrung` | 1 | M9 1 |
| `src/modules/maTeamB2` | 1 | Claude 1 |
| `src/modules/mitteilungen` | 1 | M3 1 |
| `src/modules/schale` | 1 | Wilfrid 1 |
| `src/modules/telPremium` | 1 | REPRISE 1 |
| `src/styles/maPlanV22.js` | 1 | Claude 1 |
| `src/styles/todoModul.js` | 1 | M13 1 |
| `src/supabase.js` | 1 | Z1 1 |

### Écrans qui importent un fichier de paie (294 fichiers) — « paie, hors balayage »

- `src/components/MaSearch.jsx`
- `src/data/backendFlag.js`
- `src/data/repositories/planung.js`
- `src/data/schichtTor.js`
- `src/hooks/useC2Quellen.js`
- `src/legacy/App.jsx`
- `src/lib/aenderungUebertragen.js`
- `src/lib/arbzg.js`
- `src/lib/arbzgSchreiben.js`
- `src/lib/assistent/assistCtx.js`
- `src/lib/assistent/faktenraum.js`
- `src/lib/assistent/planTuer.js`
- `src/lib/assistent/wissen/gruppe-betrieb.js`
- `src/lib/assistent/wissen/gruppe-kaufmaennisch.js`
- `src/lib/assistent/wissen/gruppe-ressourcen.js`
- `src/lib/baustelleCascade.js`
- `src/lib/bedarfsprognose.js`
- `src/lib/checkliste.js`
- `src/lib/datevPersonalnr.js`
- `src/lib/demo/hostMagazine.demodata.js`
- `src/lib/demo/kontrolle.demodata.js`
- `src/lib/demo/palette.demodata.js`
- `src/lib/demo/smart.demodata.js`
- `src/lib/demoData.js`
- `src/lib/dispo/wocheErsetzenPlan.js`
- `src/lib/dispo/wocheLeeren.js`
- `src/lib/dispo/wocheUmschluesseln.js`
- `src/lib/dispoImport.js`
- `src/lib/dokument/maKatalog.js`
- `src/lib/dokument/maPlanSig.js`
- `src/lib/dokument/sakraAendern.js`
- `src/lib/erfahrung/lesen.js`
- `src/lib/excel.js`
- `src/lib/feiertagListe.js`
- `src/lib/feiertageLand.js`
- `src/lib/funktionsliste.js`
- `src/lib/geld.js`
- `src/lib/homonymRestMaId.js`
- `src/lib/kontrolle.js`
- `src/lib/lnAbgleich.js`
- `src/lib/lnOptimierung.js`
- `src/lib/lnw.js`
- `src/lib/lnwMaterial.js`
- `src/lib/maKennungen.js`
- `src/lib/planMerge.js`
- `src/lib/planNachricht.js`
- `src/lib/planStand.js`
- `src/lib/planung/kontingentDurchgehend.js`
- `src/lib/planung/kontingentWoche.js`
- `src/lib/planung/notizenWochenwechsel.js`
- `src/lib/planung/personenIdentitaet.js`
- `src/lib/planung/planSatz.js`
- `src/lib/planung/vertragsKontingent.js`
- `src/lib/planung/wochenLots.js`
- `src/lib/planung/wochenVorschlag.js`
- `src/lib/planungsAssistent.js`
- `src/lib/planungsVorschlaege.js`
- `src/lib/planungsstil.js`
- `src/lib/rechte.js`
- `src/lib/reparatur/r7IstMaId.js`
- `src/lib/roles.js`
- `src/lib/sakra-mappe.js`
- `src/lib/sakraMaId.js`
- `src/lib/schichtSpuren.js`
- `src/lib/sentinelle.js`
- `src/lib/smart/beifahrerPlan.js`
- `src/lib/smart/lageMitarbeiter.js`
- `src/lib/smart/qmQuellen.js`
- `src/lib/smart/startTag.js`
- `src/lib/smart/verbunden.js`
- `src/lib/tutorial/kapitel/index.js`
- `src/lib/urlaubRegel.js`
- `src/lib/vertrag.js`
- `src/lib/vorschau/fuhrpark.js`
- `src/lib/vorschauAblauf.js`
- `src/lib/weekEinsaetzeCache.js`
- `src/lib/zwilling/machbarkeit.js`
- `src/modules/abschluss/components/MonatsAbschluss.jsx`
- `src/modules/abschluss/repository.js`
- `src/modules/abwesenheit/arbeitStattUrlaub.js`
- `src/modules/abwesenheit/components/UrlaubArbeitHinweis.jsx`
- `src/modules/abwesenheit/useIstFuerUrlaub.js`
- `src/modules/abwesenheit/useUrlaubVorschau.js`
- `src/modules/abwesenheit/wirkung.js`
- `src/modules/anforderungen/checklisteVorSchicht.js`
- `src/modules/antraege/components/MaSonstigeAntraege.jsx`
- `src/modules/antraege/logic.js`
- `src/modules/antraege/repository.js`
- `src/modules/antraege/tauschSchichten.js`
- `src/modules/assistent/maHeute.js`
- `src/modules/assistent/vorwarnen.js`
- `src/modules/audit/maMeldung.js`
- `src/modules/audit/mappePaket.js`
- `src/modules/audit/mappeQuellen.js`
- `src/modules/bestaetigung/absenz.js`
- `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx`
- `src/modules/bestaetigung/erinnerungenWoche.js`
- `src/modules/bestaetigung/hooks.js`
- `src/modules/bestaetigung/logic.js`
- `src/modules/bestaetigung/planTor.js`
- `src/modules/bestaetigung/repository.js`
- `src/modules/bestaetigung/rueck.js`
- `src/modules/bestaetigung/rueckMaId.js`
- `src/modules/bestaetigung/versionierung.js`
- `src/modules/bestaetigung/zurueckGlocke.js`
- `src/modules/chat/gesendetAnsicht.js`
- `src/modules/chat/logic.js`
- `src/modules/chat/pultAntwort.js`
- `src/modules/chat/repository.js`
- `src/modules/dateien/components/BaustellenPostfach.jsx`
- `src/modules/dateien/index.js`
- `src/modules/datencenter/components/DatencenterView.jsx`
- `src/modules/datencenter/deckungLage.js`
- `src/modules/datencenter/repository.js`
- `src/modules/datencenter/vorschlagLauf.js`
- `src/modules/dispoteam/komm/KommTeam.jsx`
- `src/modules/dispoteam/komm/kommNachStunden.js`
- `src/modules/dokumentation/buecher/einsatzleitung.js`
- `src/modules/dokumentation/repository.js`
- `src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx`
- `src/modules/durchfuehrung/components/PraesenzKontrolle.jsx`
- `src/modules/durchfuehrung/hooks.js`
- `src/modules/durchfuehrung/kontrolle.js`
- `src/modules/durchfuehrung/logic.js`
- `src/modules/durchfuehrung/repository.js`
- `src/modules/einsatzsteuerung/components/KontingentPanel.jsx`
- `src/modules/einsatzsteuerung/ersatzListe.js`
- `src/modules/einsatzsteuerung/logic.js`
- `src/modules/einsatzsteuerung/meineSchicht.js`
- `src/modules/einsatzsteuerung/personen.js`
- `src/modules/einsatzsteuerung/planSenden.js`
- `src/modules/einsatzsteuerung/planSendenGespeichert.js`
- `src/modules/einsatzsteuerung/planWirkung/wirkungRechnen.js`
- `src/modules/einsatzsteuerung/saat.js`
- `src/modules/einsatzsteuerung/wochePruefen.js`
- `src/modules/erfahrung/lageQuellen.js`
- `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx`
- `src/modules/fahrgemeinschaft/logic.js`
- `src/modules/fahrgemeinschaft/menue.js`
- `src/modules/fuhrpark/abzugTuer.js`
- `src/modules/fuhrpark/akteLot2.js`
- `src/modules/fuhrpark/components/BussgeldTeil.jsx`
- `src/modules/fuhrpark/components/FuhrparkBereich.jsx`
- `src/modules/fuhrpark/planBedarf.js`
- `src/modules/fuhrpark/repository.js`
- `src/modules/fuhrpark/teamDerWoche.js`
- `src/modules/koordination/components/GfCockpit.jsx`
- `src/modules/koordination/components/TeamleiterBereich.jsx`
- `src/modules/koordination/kachelKennzahlen.js`
- `src/modules/kraftstoff/components/MitAutoRecap.jsx`
- `src/modules/kraftstoff/hooks.js`
- `src/modules/kraftstoff/logic.js`
- `src/modules/kraftstoff/repository.js`
- `src/modules/kraftstoff/schaetzQuellen.js`
- `src/modules/kraftstoff/verbrauchSchaetzung.js`
- `src/modules/kraftstoff/wochenPrognose.js`
- `src/modules/ln/components/SakraKanal.jsx`
- `src/modules/ln/dossier.js`
- `src/modules/ln/hooks.js`
- `src/modules/ln/inKorrekturGlocke.js`
- `src/modules/ln/kanal.js`
- `src/modules/ln/klaerung.js`
- `src/modules/ln/leistungszeitraumZuordnung.js`
- `src/modules/ln/logic.js`
- `src/modules/ln/management.js`
- `src/modules/ln/managementRepository.js`
- `src/modules/ln/planzeitStand.js`
- `src/modules/ln/postfachLage.js`
- `src/modules/ln/rechnung.js`
- `src/modules/ln/repository.js`
- `src/modules/ln/zeitbefundLn1214.js`
- `src/modules/ma-design/MaHeute.jsx`
- `src/modules/ma-design/seedPalette.heute.js`
- `src/modules/ma-design/seedPalette.js`
- `src/modules/ma-profil/ProfilMaquette.jsx`
- `src/modules/ma/MaPlan.jsx`
- `src/modules/ma/lnZiel.js`
- `src/modules/ma/maPlanSchirm.jsx`
- `src/modules/ma/meineUnterschriften.js`
- `src/modules/maDesign2/paletteVersen.js`
- `src/modules/maDesign2/plan/Plan.jsx`
- `src/modules/maDesign2/plan/vorbei.js`
- `src/modules/maDesign2/seedPalette.plan.js`
- `src/modules/maDesign2/seedPalette.stunden.js`
- `src/modules/maDesign2/stunden/Stunden.jsx`
- `src/modules/maDesign2/stunden/stundenNachFiche.js`
- `src/modules/maHeute/components/DeinStand.jsx`
- `src/modules/maHeute/components/TabBadges.jsx`
- `src/modules/maHeute/logic.js`
- `src/modules/maHeute/planPastilleN1.js`
- `src/modules/material/components/MaterialMaBereich.jsx`
- `src/modules/material/components/MaterialMiete.jsx`
- `src/modules/material/components/MaterialVerfolgung.jsx`
- `src/modules/material/components/MaterialVorschlaege.jsx`
- `src/modules/material/logic.js`
- `src/modules/mitteilungen/MsgsView.jsx`
- `src/modules/notation/antwortIdentitaet.js`
- `src/modules/notifications/aufraeumen.js`
- `src/modules/notifications/ereignisse.js`
- `src/modules/notifications/notfallSakra.js`
- `src/modules/notifications/repository.js`
- `src/modules/projekte/components/AkteAnsicht.jsx`
- `src/modules/projekte/components/ProjekteBereich.jsx`
- `src/modules/projekte/lnStandMassgeblich.js`
- `src/modules/projekte/logic.js`
- `src/modules/projekte/projektDoku1214.js`
- `src/modules/projektierung/besetzung.js`
- `src/modules/projektierung/wochenplan.js`
- `src/modules/rueckgaengig/monatGarde.js`
- `src/modules/rueckgaengig/wiederMelden.js`
- `src/modules/stammdaten/StammdatenSchirm.jsx`
- `src/modules/stammdaten/baustellenAdressen.js`
- `src/modules/statistik/components/KundenAuswertung.jsx`
- `src/modules/statistik/components/StatistikBereich.jsx`
- `src/modules/statistik/firmenkosten.js`
- `src/modules/statistik/firmenkostenGruppe.js`
- `src/modules/statistik/istStunden.js`
- `src/modules/statistik/logic.js`
- `src/modules/statistik/repository.js`
- `src/modules/statistik/useFirmenErgebnisse.js`
- `src/modules/tagesbericht/components/DigZwLage.jsx`
- `src/modules/tagesbericht/components/MeineVertretung.jsx`
- `src/modules/tagesbericht/components/UngedecktKachel.jsx`
- `src/modules/tagesbericht/components/Vertretungsplan.jsx`
- `src/modules/tagesbericht/digzwBefund.js`
- `src/modules/unterkunft/components/UnterkunftBereich.jsx`
- `src/modules/unterkunft/glocken.js`
- `src/modules/unterkunft/kwBelegung.js`
- `src/modules/unterkunft/menue.js`
- `src/modules/unterkunft/planBedarf.js`
- `src/modules/unterkunft/planKreis.js`
- `src/modules/unterkunft/pruefung.js`
- `src/modules/unterkunft/tankgeld.js`
- `src/modules/verlauf/components/VerlaufView.jsx`
- `src/modules/verlauf/repository.js`
- `src/modules/verlauf/sicht.js`
- `src/modules/verwaltung/bestaetigungenAkte.js`
- `src/modules/verwaltung/components/VerwaltungBereich.jsx`
- `src/modules/verwaltung/funktionenRepository.js`
- `src/modules/verwaltung/mitarbeiterAnlegen.js`
- `src/modules/verwaltung/nichtPlanbarRueckzug.js`
- `src/modules/verwaltung/repository.js`
- `src/modules/verwaltung/schulungPose.js`
- `src/modules/zeitbefund/abrechnung.js`
- `src/modules/zeitbefund/adapter.js`
- `src/modules/zeitbefund/einbindung.js`
- `src/modules/zeitbefund/istDurchfuehrung.js`
- `src/modules/zeitbefund/istMaId.js`
- `src/modules/zeitbefund/istOhnePerson.js`
- `src/modules/zeitbefund/istSchritte.js`
- `src/modules/zeitbefund/leser.js`
- `src/modules/zeitbefund/maIstHinweis.js`
- `src/modules/zeitbefund/maRecht.js`
- `src/modules/zeitbefund/repository.js`
- `src/modules/zeitbefund/spiegel.js`
- `src/modules/zeitbefund/zbMaId.js`
- `src/modules/zeitbefund/zeitTag.js`
- `src/modules/zeitbefund/zeiterfassung.js`
- `src/modules/zwillingMa/quellen.js`
- `src/modules/zwillingRegler/conceptReste/plan.js`
- `src/modules/zwillingRegler/conceptReste/premium.js`
- `src/modules/zwillingRegler/conceptReste/vorplan.js`
- `src/modules/zwillingRegler/kettePremium/lnFakten.js`
- `src/modules/zwillingRegler/kettePremium/lvBeobachter.js`
- `src/modules/zwillingRegler/kettePremium/vertrag.js`
- `src/modules/zwillingRegler/kettePremium/wahrheit.js`
- `src/modules/zwillingRegler/leitstand/kette.js`
- `src/modules/zwillingRegler/leitstandPremium/chiffresLage1215.js`
- `src/modules/zwillingRegler/q2/abwesenheitPrognose.js`
- `src/modules/zwillingRegler/q2/aushangRisiko.js`
- `src/modules/zwillingRegler/q3/abdeckung.js`
- `src/modules/zwillingRegler/q3/schichtLv.js`
- `src/modules/zwillingRegler/r36/bilanzGemessen.js`
- `src/modules/zwillingRegler/raccord7/MaZwilling.jsx`
- `src/modules/zwillingRegler/raccord7/stimme.js`
- `src/modules/zwillingRegler/stundenKette.js`
- `src/modules/zwillingRegler/verhalten/AppZwilling.jsx`
- `src/modules/zwillingRegler/verhalten/AushangVorSchicht.jsx`
- `src/modules/zwillingRegler/verhalten/FuhrparkGeldZwilling.jsx`
- `src/modules/zwillingRegler/verhalten/GeldZwilling.jsx`
- `src/modules/zwillingRegler/verhalten/PersonalZwilling.jsx`
- `src/modules/zwillingRegler/verhalten/UnterkunftZwilling.jsx`
- `src/modules/zwillingRegler/verhalten/appZwilling.js`
- `src/modules/zwillingRegler/verhalten/aufgabenZwilling.js`
- `src/modules/zwillingRegler/verhalten/aushangVorSchicht.js`
- `src/modules/zwillingRegler/verhalten/dispoNachStunden.js`
- `src/modules/zwillingRegler/verhalten/msgsZwilling.js`
- `src/modules/zwillingRegler/verhalten/periodeZwilling.js`
- `src/modules/zwillingRegler/verhalten/planZwilling.js`
- `src/modules/zwillingRegler/verhalten/projekteLvZuordnung.js`
- `src/modules/zwillingRegler/verhalten/projekteZwilling.js`
- `src/modules/zwillingRegler/verhalten/uhrzeitOffen1215.js`
- `src/modules/zwillingRegler/vorSpeichern/impaktSchnell1216.js`
- `src/styles/refonte/index.js`
