# D2 → COORD · LES ANCRES CUITES — RELEVÉ REFAIT SUR LE SOCLE

## L'IDENTITÉ DE CETTE MESURE, SES TROIS COMPOSANTES, AVANT TOUT CHIFFRE

COORD a écrit la règle ; je l'applique en tête plutôt qu'en note :
**l'identité d'une mesure a trois composantes — l'arbre, le jeu de fichiers,
le prédicat.** Les voici, nommées et vérifiables :

| composante | valeur |
|---|---|
| **arbre** | `bc1a2bbbe` (le socle), et non mon arbre de travail |
| **jeu de fichiers** | `src/`, extensions `.js` et `.jsx`, **hors** `__tests__` et `node_modules` — le jeu de `quellenBaum()` |
| **prédicat** | `cuit(ligne, "data-anker")`, copie **verbatim** de `leser-anker-poser.mjs:258-264` : l'intérieur de `attr={…}` contient un **plus** ou un **accent grave** |

**« Cuite » ne veut donc PAS dire « l'ancre porte un id » : elle veut dire
**la valeur est CONSTRUITE**, avec ou sans id. C'était ma faute d'hier, et
c'est la raison pour laquelle cette ligne est en tête du relevé.

## POURQUOI CE RELEVÉ REMPLACE LE PRÉCÉDENT

Mon premier relevé était juste **sur mon arbre** (`8443aa488`). J'ai comparé les
deux populations ligne à ligne :

- **199 cuites sur mon arbre, 199 sur le socle** ;
- **0 ligne seulement chez moi, 0 ligne seulement au socle** → **c'est la MÊME
  population, pas deux totaux qui se ressemblent.** La stabilité est donc
  réelle : les poses de la journée (+121 ancres littérales) **n'ont ajouté
  aucune ancre cuite** ;
- **MAIS 39 des 199 ONT CHANGÉ DE NUMÉRO DE LIGNE** entre les deux arbres.
  **Mon premier relevé citait donc 39 lignes à la mauvaise place sur le
  socle** — et dans cette campagne un registre se cite `fichier:ligne`.
  C'est pour cela, et pour cela seulement, qu'il fallait le refaire.

**UN DÉTAIL QUE JE NE LISSE PAS** : les 199 lignes ne font que **198 clefs
distinctes** `(fichier, texte)`, parce que
`src/modules/unterkunft/components/UnterkunftParameterEditor.jsx` porte **deux fois
le même texte de ligne, en 84 et en 92**. Ce n'est pas un écart entre les deux
arbres : c'est une propriété du fichier, et elle fait que « 198 clefs communes »
et « 199 lignes » sont **tous les deux justes**. Je le dis parce qu'un lecteur
qui verrait 198 chercherait une ligne disparue qui n'existe pas.

## LES CHIFFRES, SUR `bc1a2bbbe`

| grandeur | valeur |
|---|---|
| **ancres cuites** | **199** |
| fichiers porteurs | **55** |
| `data-testid` cuits | **51** |
| dont de mon domaine (`ln/`, `lohn/`, `statistik/`, Büro, `abschluss/`) | **25** |

**Les 174 autres ne sont pas à moi et je ne les prends pas** — COORD les a routés
(`material/MaterialLageVerbrauch.jsx` → D3 ; `einsatzsteuerung` → la coordination,
sans appelant propriétaire ; `legacy/App.jsx` → le poseur).

**ET CE NE SONT PAS DES FAUTES.** L'instrument les compte à part, le poseur dit
pourquoi (`:320`) — mais **le classement ligne par ligne n'est dans le lot de
personne**, et certaines sont peut-être justes là où elles sont.

## LA LISTE — 199 LIGNES, 55 FICHIERS, NUMÉROTÉES SUR `bc1a2bbbe`

### `src/modules/einsatzsteuerung/components/AssistentPanel.jsx` — 18

- `:280` — `data-anker={'w4-filter-${code || f}'} aria-pressed={funktion === f}`
- `:301` — `data-anker={'w4-sektion-${id}'}`
- `:329` — `data-anker={'w4-vorschlag-${v.schluessel}'}>`
- `:339` — `? <div className="w4a-karte-namen" data-anker={'w4-vorschlag-namen-${v.schluessel}'}>`
- `:343` — `<div className="w4a-karte-basis" data-anker={'w4-vorschlag-basis-${v.schluessel}'}>`
- `:356` — `data-anker={'w4-vorschlag-refus-${v.schluessel}'}>{refus}</div> : null}`
- `:360` — `data-anker={'w4-vorschlag-uebernehmen-${v.schluessel}'}`
- `:365` — `data-anker={'w4-vorschlag-ablehnen-${v.schluessel}'}`
- `:396` — `data-anker={'w4-kandidat-gesperrt-${p.name}'}>`
- `:446` — `<div key={n} className="w4a-kandidat" data-anker={'w4-kandidat-${n}'}>`
- `:456` — `data-anker={'w4-kandidat-warum-${n}'} aria-expanded={auf}`
- `:461` — `data-anker={'w4-kandidat-einplanen-${n}'}`
- `:470` — `<div className="w4a-gruende" data-anker={'w4-kandidat-gruende-${n}'}>`
- `:496` — `<div key={k.code} className="w4a-warum-z" data-anker={'w4-warum-${k.code}'}>`
- `:555` — `<tr key={id} data-anker={'vorschau.bedarf.zeile.${id}'}>`
- `:560` — `data-anker={'vorschau.bedarf.warum.${id}'} aria-expanded={auf}`
- `:581` — `<tr key={'${id}-warum'} data-anker={'vorschau.bedarf.detail.${id}'}>`
- `:604` — `<div className="w4a-hinweis" data-anker={'vorschau.bedarf.schulung.${id}'}>`

### `src/modules/einsatzsteuerung/components/NachweisPanel.jsx` — 17

- `:89` — `<span className="kauf-info nw-erkl" data-anker={"nw-erkl-" + feld} tabIndex={0} title={text} aria-label={text}>`
- `:313` — `<tr key={i} data-anker={"nw-material-z" + i} data-quelle={m.quelle || ""}>`
- `:326` — `<span className="nw-offen nw-mini" data-anker={"nw-material-offen" + i}>`
- `:344` — `? <span className="wchip slate" data-anker={"nw-material-ohne" + i}`
- `:354` — `data-anker={"nw-material-status" + i + "-oeffnen"}`
- `:361` — `<div className="chips nw-status-chips" data-anker={"nw-material-status" + i}>`
- `:373` — `data-anker={"nw-material-status" + i + "-" + x.replace(/\s+/g, "_")}`
- `:385` — `data-anker={"nw-material-status" + i + "-ohne"}`
- `:393` — `data-anker={"nw-material-status" + i + "-eigen"}`
- `:403` — `data-anker={"nw-material-status" + i + "-eigen-setzen"}`
- `:415` — `<button type="button" className="btn-danger nw-weg" data-anker={"nw-material-weg" + i}`
- `:492` — `<tr key={pid || "z" + i} data-anker={"nw-team-z" + i}>`
- `:501` — `<button type="button" data-anker={"nw-sakra-" + i}`
- `:518` — `data-anker={"nw-buchstabe-" + i}`
- `:563` — `<label key={i} className="field nw-meld-z" data-anker={"nw-meldung-" + i}>`
- `:568` — `data-anker={"nw-meldung-f" + i} ankerName={"nw-meldung-f" + i}`
- `:635` — `data-anker={"nw-vorschau-sp-" + s.id}>`

### `src/legacy/App.jsx` — 14

- `:5311` — `<button type="button" data-anker={"menue-favorit-"+i} className={f.pfad===ortPfad?"on":""} title={f.titel}`
- `:5314` — `{i>0&&<button type="button" className="nav-fav-hoch" data-anker={"menue-favorit-hoch-"+i}`
- `:5323` — `return(<div key={grp} data-anker={"menue-gruppe-"+grp} data-gruppe={grp}`
- `:5335` — `<button className="side-grp-h" data-anker={"menue-gruppe-kopf-"+grp}`
- `:5342` — `<button className="side-grp-pin no-print" data-anker={"menue-gruppe-pin-"+grp}`
- `:5383` — `return(<button key={id} data-view={id} data-anker={"menue-eintrag-"+id}`
- `:6231` — `return(<button key={id} data-view={id} data-anker={"mobbar-"+id}`
- `:9956` — `<button key={code} type="button" className="btn-ghost" data-anker={"kasten.spur-"+code}`
- `:11953` — `return(<div key={k} className="ueb-gruppe" data-anker={"kasten.uebertragen-"+k}>`
- `:14166` — `return(<div className="hint" data-anker={'lohn-zustaendig-${view}'}>`
- `:19139` — `<input type="radio" name="dokregel" data-anker={"verwaltung.dokumentregel."+r} checked={dokumentRegel(sd)===r}`
- `:19204` — `<input type="checkbox" data-anker={"schreibrecht."+b+"."+r} disabled={unentziehbar(b).includes(r)} checked={aktiv.includes(r)}`
- `:19867` — `<button key={id} className={tab===id?"on":""} data-anker={"ma-tab-"+id} onClick={()=>setTab(id)}>{ic}<span>{l}</span>`
- `:20907` — `data-anker={"ma-anwesenheit-"+s} data-schicht={e.id}`

### `src/modules/material/components/MaterialLageVerbrauch.jsx` — 13

- `:59` — `<span className={"mlv-zst mlv-zst-" + zustand} data-anker={"mlv-zst-" + zustand}>`
- `:71` — `<details className="mlv-herkunft" data-anker={"mlv-herkunft-" + zeile.schluessel}>`
- `:101` — `return <span className="mlv-ist" data-anker={"mlv-ist-" + zeile.schluessel}>{w.wert}</span>;`
- `:104` — `<span className="mlv-ist-offen" data-anker={"mlv-ist-offen-" + zeile.schluessel}`
- `:131` — `<span className="mlv-mini" data-anker={"mlv-einheit-konflikt-" + zeile.schluessel}>`
- `:136` — `<span className="mlv-mini" data-anker={"mlv-widerrufen-" + zeile.schluessel}>`
- `:150` — `<span className="mlv-mini" data-anker={"mlv-verbrauchsart-" + zeile.schluessel}`
- `:280` — `<tr key={z.schluessel} data-anker={"mlv-zeile-" + z.schluessel}>`
- `:313` — `data-anker={"mlv-fiche-" + z.schluessel}>`
- `:405` — `<tr key={v.id} data-anker={"mlv-verbrauch-" + v.id}>`
- `:409` — `<span className="mlv-mini" data-anker={"mlv-verbrauch-storno-" + v.id}>`
- `:426` — `data-anker={"mlv-storno-ok-" + v.id}`
- `:437` — `data-anker={"mlv-storno-" + v.id}`

### `src/modules/chat/components/MaChatSchichten.jsx` — 8

- `:211` — `<button key={f.konvId} data-anker={"ma-chat.fil." + f.konvId} className={"chat-abt-karte" + (f.ungelesen ? " neu" : "")}`
- `:232` — `<button key={f.konvId} data-anker={"ma-chat.fil." + f.konvId} className="chat-abt-karte archiv"`
- `:259` — `<button key={s.id} data-anker={"ma-chat.fil." + s.id} className="chat-schicht-karte" onClick={() => oeffneGruppe(s)}>`
- `:520` — `<div key={m.id} data-anker={"ma-chat.nachricht." + m.id} className={"bub" + (mine ? " me" : "")}>`
- `:536` — `<button className="linkbtn" data-anker={"ma-chat.nachricht-bearbeiten." + m.id} title={tt("Bearbeiten")}`
- `:538` — `<button className="linkbtn" data-anker={"ma-chat.nachricht-zurueckziehen." + m.id} title={tt("Löschen")}`
- `:552` — `<textarea className="inp cell chat-ta-ed" rows={2} data-anker={"ma-chat.nachricht-text." + m.id} value={entwurf} autoFocus`
- `:556` — `<button className="btn-ghost sm" data-anker={"ma-chat.nachricht-speichern." + m.id} onClick={() => speichereKorrektur(m.id)}>{tt("Speichern")}</button>`

### `src/modules/ln/components/LnNachweisListe.jsx` — 8 · **mon domaine**

- `:75` — `return <div className="k2-empty" data-anker={anker + ".ungelesen"}><span>{tt("Wird geladen, noch nichts gelesen.")}</span></div>;`
- `:78` — `return <div className="k2-empty" data-anker={anker + ".leer"}><span className="k2-empty-ic">📄</span><span>{leer}</span></div>;`
- `:86` — `<li key={d.id} data-anker={anker + ".zeile"} data-dokument={d.dokumentId || ""}>`
- `:100` — `<div className="fns" data-anker={anker + ".unterschriften"}>`
- `:106` — `<button type="button" className="btn-ghost" disabled={laedt === d.id} data-anker={anker + ".ansehen"}`
- `:108` — `<button type="button" className="btn-ghost" disabled={laedt === d.id} data-anker={anker + ".herunterladen"}`
- `:111` — `{(!datei || fehlt[d.id]) && <span className="fns" data-anker={anker + ".ohne-datei"}>`
- `:113` — `{d.dokumentId && <button type="button" className="btn-ghost" data-anker={anker + ".oeffnen"}`

### `src/modules/koordination/components/EntscheidungsSicht.jsx` — 6

- `:100` — `data-anker={ankerBasis ? '${ankerBasis}-fakt' : undefined}`
- `:115` — `data-anker={ankerBasis ? '${ankerBasis}-oeffnen' : undefined}`
- `:190` — `<div className="warnrow d4-warn" data-anker={ankerBasis ? '${ankerBasis}-ungelesen' : undefined}>`
- `:203` — `data-anker={ankerBasis ? '${ankerBasis}-leer' : undefined}>`
- `:215` — `<div className={listenKlasse} data-anker={ankerBasis ? '${ankerBasis}-liste' : undefined}>`
- `:232` — `<div className="d4-stummzeile" data-anker={ankerBasis ? '${ankerBasis}-stumm' : undefined}>`

### `src/modules/unterkunft/components/UnterkunftParameterEditor.jsx` — 6

- `:70` — `data-anker={"unterkunft-parameter-editor.feld." + feld}>`
- `:84` — `<label key={feld} className="upe-feld" data-anker={"unterkunft-parameter-editor.feld." + feld}>`
- `:92` — `<label key={feld} className="upe-feld" data-anker={"unterkunft-parameter-editor.feld." + feld}>`
- `:100` — `<label key={feld} className="upe-haken" data-anker={"unterkunft-parameter-editor.feld." + feld}>`
- `:108` — `<label key={g} className="upe-haken" data-anker={"unterkunft-parameter-editor.grund." + g}>`
- `:154` — `<fieldset key={g.id} className="upe-gruppe" data-anker={"unterkunft-parameter-editor.gruppe." + g.id}>`

### `src/modules/einsatzsteuerung/components/NamensWahl.jsx` — 5

- `:208` — `data-anker={'${anker}-feld'}`
- `:246` — `id={listenId} data-anker={'${anker}-liste'} role="listbox"`
- `:253` — `data-anker={'${anker}-zeile'}`
- `:270` — `<span className="nwahl-marke" data-anker={'${anker}-marke'}`
- `:283` — `<span className="nwahl-refus" data-anker={'${anker}-refus'} role="status">{refusText}</span>`

### `src/modules/einsatzsteuerung/components/PlanKonflikte.jsx` — 5

- `:146` — `<li className="pk-fall" key={k.pfad} data-anker={'plan-konflikt-${i}'}>`
- `:157` — `<div className="pk-seite" data-anker={'plan-konflikt-${i}-meins'}>`
- `:161` — `data-anker={'plan-konflikt-${i}-nimm-meins'}`
- `:168` — `<div className="pk-seite" data-anker={'plan-konflikt-${i}-server'}>`
- `:172` — `data-anker={'plan-konflikt-${i}-nimm-server'}`

### `src/modules/schale/components/SchirmKopf.jsx` — 5

- `:46` — `<h2 id={id} className="schirm-lese" data-anker={'${a}-titel'}>`
- `:49` — `&& <i className="schirm-n" data-anker={'${a}-zaehler'}`
- `:54` — `&& <i className="schirm-n schirm-n-unbekannt" data-anker={'${a}-zaehler-unbekannt'}`
- `:57` — `{sub ? <p className="schirm-sub" data-anker={'${a}-sub'}>{tt(sub)}</p> : null}`
- `:59` — `{aktionen ? <div className="schirm-akt" data-anker={'${a}-aktionen'}>{aktionen}</div> : null}`

### `src/modules/schale/components/SeitenGruppe.jsx` — 5

- `:72` — `data-anker={'schale-gruppe-${anker}'}`
- `:80` — `data-anker={'schale-gruppe-${anker}-kopf'}`
- `:86` — `&& <i className="grp-alert" data-anker={'schale-gruppe-${anker}-zaehler'}`
- `:95` — `data-anker={'schale-gruppe-${anker}-items'}>`
- `:101` — `data-anker={'schale-eintrag-${id}'}`

### `src/modules/statistik/components/Wirtschaft.jsx` — 5 · **mon domaine**

- `:89` — `<div className="wis-schaetzung" data-anker={anker + ".schaetzung"}>`
- `:93` — `<div className="wis-vorbehalt" role="note" data-anker={anker + ".vorbehalt"}>`
- `:97` — `aria-expanded={offen} data-anker={anker + ".herkunft-schalter"}`
- `:103` — `<ul className="wis-belege" data-anker={anker + ".herkunft"}>`
- `:109` — `data-anker={anker + ".beleg"} data-beleg-art={t.art} data-beleg-id={t.id || ""}>`

### `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx` — 5

- `:527` — `<li key={m.feld} data-anker={"unterkunft-entscheidung.parameter." + m.feld}>`
- `:630` — `data-anker={"unterkunft-entscheidung.filter." + o.replace(/_/g, "-")}`
- `:945` — `data-anker={"unterkunft-entscheidung.fall.suche." + l.key}>`
- `:1238` — `data-anker={"unterkunft-entscheidung.fall.rueckblick." + key}`
- `:1283` — `data-anker={"unterkunft-entscheidung.fall.wahl." + w}`

### `src/modules/ketten/components/AufgabenKetteBlock.jsx` — 4

- `:29` — `<div className="kf-item-g" data-anker={'kette.${code}.lage-stumm'}>{tt("nicht gemessen")}</div>);`
- `:83` — `<div className="kf-item blau" data-anker={'kette.${code}.lage'}>`
- `:104` — `<section className="kf-liste" data-anker={'kette.${code}.block'}>`
- `:106` — `? <button type="button" className="btn-ghost" data-anker={'kette.${code}.oeffnen'}`

### `src/modules/lohn/components/BueroKalender.jsx` — 4 · **mon domaine**

- `:302` — `data-anker={"bk-art-" + a}`
- `:331` — `<div key={f.was} className="bk-warn" data-anker={"bk-fehlt-" + f.was}>{f.text}</div>))}`
- `:372` — `data-anker={"bk-tag-" + t.datum}`
- `:397` — `<span key={a} className="bk-lg" data-anker={"bk-lg-" + a}>`

### `src/modules/material/components/MaterialVerbrauchsart.jsx` — 4

- `:101` — `aria-label={tt("Verbrauchsart")} data-anker={anker + "-wahl"}`
- `:109` — `{art == null && <span className="wchip amber" data-anker={anker + "-offen"}>{tt("zählt als dauerhaft")}</span>}`
- `:114` — `<> <span className="mlv-mini" data-anker={anker + "-ausgebucht"}>`
- `:116` — `{fehler && <> <span className="wchip red" role="alert" data-anker={anker + "-fehler"}>{tt(fehler)}</span></>}`

### `src/components/GlobalSearch.jsx` — 3

- `:121` — `<div key={art} className="suche-merk" data-anker={"schale-suche-" + art}>`
- `:124` — `<button key={e.pfad} type="button" className="team-pill suche-zeile" data-anker={"schale-suche-" + art + "-" + i}`
- `:140` — `data-anker={"schale-suche-treffer-" + i}`

### `src/modules/assistent/components/AssistentFrage.jsx` — 3

- `:204` — `data-anker={'assistent.verstanden-${x.feld}'}`
- `:301` — `data-anker={"assistent.geste-" + x.id}`
- `:603` — `data-anker={"assistent.reiter-" + id} aria-pressed={reiter === id} onClick={() => setReiter(id)}>`

### `src/modules/chat/components/DispoPosteingang.jsx` — 3

- `:137` — `<div key={f.konvId} data-anker={"postfach.fil." + f.konvId} className="chat-post-zeile">`
- `:153` — `? <button className="btn-ghost sm" data-anker={"postfach.fil-reaktivieren." + f.konvId} title={tt("Wieder in den Posteingang holen")}`
- `:155` — `: <button className="btn-ghost sm" data-anker={"postfach.fil-archivieren." + f.konvId} title={tt("Aus dem Posteingang nehmen — die Unterhaltung bleibt lesbar")}`

### `src/modules/einsatzsteuerung/components/KastenAuftrag.jsx` — 3

- `:54` — `<span className="kauf-info" data-anker={"kasten-auftrag.erkl." + feld} tabIndex={0} title={text}`
- `:127` — `<button key={k.typ} data-anker={"kasten-auftrag.kunde." + k.typ} type="button"`
- `:166` — `<button key={x} data-anker={"kasten-auftrag.vorlage." + x} type="button"`

### `src/modules/einsatzsteuerung/components/PlanungsPanel.jsx` — 3

- `:308` — `data-anker={"planung.reiter-" + id} aria-pressed={reiter === id} onClick={() => setReiter(id)}>`
- `:330` — `<div key={key} className="pa2-zeile" data-anker={"planung.zutun-" + p.art}>`
- `:404` — `<div key={"o" + z.bi} className="pa2-zeile pa2-gruppe" data-anker={"planung.zutun-" + ZU_TUN.OFFEN}>`

### `src/modules/koordination/components/TeamleiterBereich.jsx` — 3

- `:449` — `data-anker={'${D4_ANKER.koordination}-alle'}`
- `:1543` — `data-anker={'${D4_ANKER.abteilungen}-filter'}`
- `:1566` — `<div className="d4-abt" data-anker={'${D4_ANKER.abteilungen}-fakten'}>`

### `src/modules/ln/components/LnDossier.jsx` — 3 · **mon domaine**

- `:246` — `<button key={s} type="button" data-anker={'lnd-filter-${s}'}`
- `:382` — `<li key={c.code} data-anker={'lnd-check-${c.code}'}`
- `:461` — `<button key={z.id} type="button" data-anker={'lnd-zoom-${z.id}'}`

### `src/modules/projekte/components/MachbarkeitPanel.jsx` — 3

- `:250` — `<tr key={i} data-anker={'machbarkeit.zeile-${i}'}>`
- `:425` — `<button className="btn-dark" data-anker={'machbarkeit.annehmen-${i}'} onClick={() => annehmen(v)}>{tt("Unter Bedingungen annehmen")}</button>`
- `:429` — `<button className="btn-ghost sm no-print" data-anker={'machbarkeit.verwerfen-${i}'} onClick={() => verwerfen(v)}>{tt("Verwerfen")}</button>}`

### `src/modules/verwaltung/components/VerwaltungBereich.jsx` — 3

- `:387` — `data-anker={'vorschau.verwaltung.dossier.${d.id}'}`
- `:416` — `<div className="kf-item-g" data-anker={'vorschau.verwaltung.schichten.${d.id}'}>`
- `:434` — `data-anker={'vorschau.verwaltung.aktion.${a.code}.${d.id}'}`

### `src/modules/audit/components/NkRegister.jsx` — 2

- `:228` — `data-anker={'nk.filter.${f.code}'}`
- `:358` — `<span key={f} className="nk-fehlt-p" data-anker={'nk.fehlt.${f}'}>`

### `src/modules/dateien/components/BaustellenPostfach.jsx` — 2

- `:1350` — `<div key={f.id} data-anker={"bau-postfach.foto." + f.id}>`
- `:1360` — `<button className="linkbtn del pf-foto-akt" data-anker={"bau-postfach.foto-entfernen." + f.id}`

### `src/modules/datencenter/components/DatencenterView.jsx` — 2

- `:589` — `<tr key={d.id} data-anker={"datencenter.dokument." + d.id}>`
- `:603` — `<JosanWahl className="inp sm" data-anker={"datencenter.stand." + d.id} value={d.bearbStatus || "neu"}`

### `src/modules/ketten/components/ErsatzVorbereiten.jsx` — 2

- `:145` — `data-anker={KETTEN_KANDIDAT_ANKER + k.rang}>`
- `:193` — `data-anker={"kette.schritt-" + s.code}>`

### `src/modules/koordination/components/BerichtLeser.jsx` — 2

- `:101` — `<p className="blr-luecke" data-anker={anker + "-luecke"}>`
- `:537` — `data-anker={"bericht-leser-status-" + s}`

### `src/modules/koordination/components/GfCockpit.jsx` — 2

- `:506` — `data-anker={'${D4_ANKER.digest}-zuerst'}`
- `:555` — `<div className="d4-ausser" data-anker={'${D4_ANKER.digest}-ausserhalb'}>`

### `src/modules/lohn/components/LohnabzuegeTab.jsx` — 2 · **mon domaine**

- `:463` — `<tr key={a.id} data-anker={"lohn-abzuege.vorschuss." + a.id} data-antrag-id={a.id}>`
- `:572` — `onClick={() => { setStoFuer(a.id); setStoIndex(i); setStoGrund(""); }} data-anker={"lohn-abzuege.storno-oeffnen." + a.id + "." + i}>`

### `src/modules/pflichten/components/PflichtenDeckung.jsx` — 2

- `:210` — `data-anker={"pflichten.zeile-" + i}>`
- `:252` — `<button className="btn-ghost sm" data-anker={"pflichten.geste-" + i}`

### `src/modules/smart/components/KatalogSchirm.jsx` — 2

- `:103` — `<section className="kat-gruppe" key={g.id} data-anker={'katalog-domaene-${g.id}'}>`
- `:112` — `<li className={klassen} key={e.id} data-anker={'katalog-satz-${e.id}'}>`

### `src/modules/todo/components/AufgabePanel.jsx` — 2

- `:474` — `data-anker={'aufgabe-panel-filter-${f.id}'}`
- `:487` — `<label key={f.id} className="aufg-tf" data-anker={'aufgabe-panel-filter-${f.id}'}>`

### `src/modules/zeitbefund/components/Zeiterfassung.jsx` — 2

- `:782` — `<button key={f.id} type="button" data-anker={'ze-filter-${f.id}'}`
- `:1421` — `data-anker={'ze-abr-blick-${r}'}`

### `src/modules/antraege/components/SonstigeAntraegeBereich.jsx` — 1

- `:164` — `<div className={"kf-item " + st.farbe} data-anker={"antrag." + a.id}>`

### `src/modules/einsatzsteuerung/components/BaustelleEigentum.jsx` — 1

- `:81` — `aria-pressed={wert === w ? "true" : "false"} data-anker={"baustelle-eigentum.wahl." + w}`

### `src/modules/einsatzsteuerung/components/ImportVorschau.jsx` — 1

- `:300` — `data-anker={"import-vorschau.unbekannt.ziel." + ziel}`

### `src/modules/einsatzsteuerung/components/PlanPraesenz.jsx` — 1

- `:48` — `<span key={e.sitzung || i} className="wchip blue pp-chip" data-anker={'plan-praesenz-${i}'}`

### `src/modules/einsatzsteuerung/components/SchichtDetail.jsx` — 1

- `:546` — `data-anker={"schicht-detail.einweisung.wahl." + st}`

### `src/modules/gemeinsam/JosanWahl.jsx` — 1

- `:212` — `onKeyDown={taste} data-anker={anker ? anker + ".blatt" : undefined}>`

### `src/modules/ketten/anker.js` — 1

- `:47` — `*  ('data-anker={"kette.schritt-" + s.code}'), parce que le juge du registre lit`

### `src/modules/koordination/components/Entscheidungsfeld.jsx` — 1

- `:285` — `<div className="ef-betroffen" data-anker={'vorschau.betroffen.${e.regel}'}>`

### `src/modules/kraftstoff/components/KraftstoffAnfrage.jsx` — 1

- `:471` — `data-anker={"kraftstoff.motiv-" + m.id} aria-pressed={on ? "true" : "false"}`

### `src/modules/ln/components/LnPostfach.jsx` — 1 · **mon domaine**

- `:927` — `data-anker={"ln-postfach.achse-" + a} aria-pressed={achse === a}`

### `src/modules/lohn/components/PruefassistentPanel.jsx` — 1 · **mon domaine**

- `:186` — `className={"chip-pick" + (nach === k ? " on" : "")} data-anker={"lohn-pruef-nach-" + k}`

### `src/modules/navigation/NavFaden.jsx` — 1

- `:35` — `: <button type="button" className="nav-faden-teil" data-anker={"nav.faden-" + t.art}`

### `src/modules/notifications/components/NotificationCenter.jsx` — 1

- `:256` — `<button key={a.key} data-anker={"glocke.aktion-" + a.kind} data-id={n.id} data-wert={a.stunden}`

### `src/modules/pflichten/anker.js` — 1

- `:40` — `*  ('data-anker={"pflichten.zeile-" + i}'), parce que le juge du registre`

### `src/modules/projekte/components/ProjekteBereich.jsx` — 1

- `:639` — `<td key={katalogKunde.trim() + "|" + c} className="r" data-anker={"projekte.preiskatalog." + katalogKunde.trim() + "." + c}><input className="inp cell w-betrag" type="num`

### `src/modules/schale/components/Mobbar.jsx` — 1

- `:45` — `data-anker={'schale-mobbar-${e.id}'}`

### `src/modules/smart/components/Herkunft.jsx` — 1

- `:50` — `<span className={'hk-stand hk-stand-${herkunft.stand}'} data-anker={'herkunft.stand-${herkunft.stand}'}>`

### `src/modules/statistik/components/WirtschaftCockpit.jsx` — 1 · **mon domaine**

- `:723` — `<div key={e.id} className="uk-karte" data-anker={"entscheidung." + e.id}>`

## LES 51 `data-testid` CUITS

- `src/modules/dateien/components/BaustellenPostfach.jsx:1364` — `data-testid={"foto-verschieben-" + f.id}`
- `src/modules/dateien/components/BaustellenPostfach.jsx:1371` — `<JosanWahl className="inp sm" data-testid={"foto-ziel-" + f.id}`
- `src/modules/dateien/components/BaustellenPostfach.jsx:1379` — `data-testid={"foto-umzug-ok-" + f.id}`
- `src/modules/dateien/components/BaustellenPostfach.jsx:1406` — `data-testid={"foto-zurueck-" + f.id}`
- `src/modules/dateien/components/DokumentAnsicht.jsx:1592` — `data-anker="dokument.version-oeffnen" data-testid={"dka-version-" + v.version}>`
- `src/modules/datencenter/components/DatencenterView.jsx:611` — `<div className="fns" data-testid={"stand-notiz-" + d.id}>✎ {d.bearbNotiz}</div>}`
- `src/modules/datencenter/components/DatencenterView.jsx:641` — `<button className="linkbtn" data-testid={"dokument-" + d.id}`
- `src/modules/datencenter/components/DatencenterView.jsx:655` — `<button className="linkbtn" data-testid={"pruefen-" + d.id}`
- `src/modules/datencenter/components/DatencenterView.jsx:670` — `<button className="linkbtn del" data-testid={"stand-weg-" + d.id}`
- `src/modules/datencenter/components/DokumentPruefDialog.jsx:153` — `<button className="btn-ghost" data-anker="verwaltung-datencenter-anfordern" data-id={dok.id} data-testid={"pruef-anfordern-" + dok.id}`
- `src/modules/diagnose/components/DiagnoseView.jsx:275` — `data-testid={"dg-reparieren-" + b.pruefung}`
- `src/modules/koordination/components/BerichtEingang.jsx:112` — `<button key={s} className="linkbtn" data-testid={"bericht-setz-" + s}`
- `src/modules/ln/components/LnwVorbereitung.jsx:384` — `data-testid={"lnwv-periode-" + v.periode.von}>`
- `src/modules/ln/components/LnwVorbereitung.jsx:388` — `data-testid={"lnwv-vorlage-fehlt-" + v.periode.von}>{tt(STAND_TEXT.vorlageFehlt)}</p>`
- `src/modules/ln/components/LnwVorbereitung.jsx:394` — `data-testid={"lnwv-periode-" + v.periode.von}>`
- `src/modules/ln/components/LnwVorbereitung.jsx:413` — `data-testid={"lnwv-stand-" + v.periode.von}`
- `src/modules/ln/components/LnwVorbereitung.jsx:428` — `data-testid={"lnwv-veraltet-" + v.periode.von}>`
- `src/modules/ln/components/LnwVorbereitung.jsx:434` — `data-testid={"lnwv-nachziehen-" + v.periode.von}>`
- `src/modules/ln/components/LnwVorbereitung.jsx:456` — `? <p className="lnwv-quelle" data-testid={"lnwv-unterschreitung-ungemessen-" + v.periode.von}>`
- `src/modules/ln/components/LnwVorbereitung.jsx:461` — `<div data-anker="lnwv.unterschreitung" data-testid={"lnwv-unterschreitung-" + v.periode.von}>`
- `src/modules/ln/components/LnwVorbereitung.jsx:502` — `data-testid={"lnwv-anlegen-" + v.periode.von}>`
- `src/modules/ln/components/LnwVorbereitung.jsx:507` — `data-testid={"lnwv-oeffnen-" + v.periode.von}>`
- `src/modules/ln/components/LnwVorbereitung.jsx:511` — `data-testid={"lnwv-senden-" + v.periode.von}`
- `src/modules/lohn/components/KonditionenGueltigAb.jsx:290` — `data-anker="kondition.serie-auf" data-testid={"kge-serie-" + serie.schluessel}`
- `src/modules/lohn/components/KonditionenGueltigAb.jsx:308` — `data-anker="kondition.zuruecknehmen" data-testid={"kge-zurueck-" + v.id}`
- `src/modules/projekte/components/KontrolleVorbereiten.jsx:358` — `data-testid={"kvb-umfang-" + art}`
- `src/modules/projekte/components/KontrolleVorbereiten.jsx:382` — `data-testid={"kvb-tag-" + t.tag}`
- `src/modules/unterkunft/components/UnterkunftHaeuser.jsx:482` — `<td className="b" data-label={tt("Wer")} data-testid={"uk-haus-zeile-" + b.id}>`
- `src/modules/unterkunft/components/UnterkunftHaeuser.jsx:497` — `<td data-label={tt("Bett")} data-testid={"uk-bett-zeile-" + b.id}>{b.bett`
- `src/modules/unterkunft/components/UnterkunftHaeuser.jsx:696` — `<JosanWahl className="inp" data-testid={"uk-bett-" + u.id} value={beleg.bett || ""}`
- `src/modules/unterkunft/components/UnterkunftZuordnungen.jsx:260` — `<button className="linkbtn" data-anker="unterkunft-zuordnung-wieder-oeffnen" data-id={z.id} data-testid={"zuordnung-wieder-" + z.id}`
- `src/modules/verwaltung/components/FunktionsListe.jsx:286` — `data-testid={"fnl-zeile-" + (z.maId || z.name)} data-anker="funktionsliste.zeile">`
- `src/modules/verwaltung/components/FunktionsListe.jsx:291` — `data-testid={"fnl-offen-" + (z.maId || z.name)}`
- `src/modules/verwaltung/components/FunktionsListe.jsx:309` — `data-testid={"fnl-weg-" + z.maId + "-" + c}`
- `src/modules/verwaltung/components/FunktionsListe.jsx:325` — `<p className="fnl-quelle" data-testid={"fnl-quelle-" + (z.maId || z.name)}>`
- `src/modules/verwaltung/components/FunktionsListe.jsx:336` — `data-testid={"fnl-vorschlag-" + (z.maId || z.name) + "-" + v.code}>`
- `src/modules/verwaltung/components/FunktionsListe.jsx:350` — `data-testid={"fnl-uebernehmen-" + (z.maId || z.name) + "-" + v.code}`
- `src/modules/verwaltung/components/FunktionsListe.jsx:361` — `<p className="fnl-nichts" data-testid={"fnl-nichts-" + (z.maId || z.name)}>`
- `src/modules/verwaltung/components/FunktionsListe.jsx:383` — `data-testid={"fnl-wahl-" + z.maId + "-" + f}`
- `src/modules/verwaltung/components/FunktionsListe.jsx:389` — `<p className="fnl-nichts" data-testid={"fnl-alle-" + z.maId}>`
- `src/modules/verwaltung/components/FunktionsListe.jsx:395` — `data-anker="funktionsliste.zuordnen" data-testid={"fnl-zuordnen-" + z.maId}`
- `src/modules/verwaltung/components/FunktionsListe.jsx:417` — `<p className="fnl-rueckweg-was" data-testid={"fnl-was-" + z.maId}>`
- `src/modules/verwaltung/components/FunktionsListe.jsx:426` — `data-testid={"fnl-grund-" + z.maId} data-anker="funktionsliste.grund" />`
- `src/modules/verwaltung/components/FunktionsListe.jsx:434` — `data-testid={"fnl-zurueck-ok-" + z.maId}`
- `src/modules/verwaltung/components/FunktionsListe.jsx:445` — `data-testid={"fnl-zurueck-" + z.maId}`
- `src/modules/verwaltung/components/FunktionsListe.jsx:468` — `<div key={z.maId} className="fnl-zeile fnl-zeile-aus" data-testid={"fnl-aus-" + z.maId}>`
- `src/modules/verwaltung/components/KundenStammdaten.jsx:353` — `<tr key={z.josanCode} data-testid={"kst-code-" + z.josanCode}>`
- `src/modules/verwaltung/components/KundenStammdaten.jsx:376` — `data-testid={"kst-code-feld-" + z.josanCode} />`
- `src/modules/verwaltung/components/VerwaltungBereich.jsx:727` — `<input type="checkbox" data-testid={"dokumenttyp-funktion-" + f.code}`
- `src/modules/verwaltung/components/VerwaltungBereich.jsx:786` — `&& <div className="fns" data-testid={"dokumenttyp-funktionen-" + t.id}>`
- `src/modules/verwaltung/components/VerwaltungBereich.jsx:791` — `<td data-lbl={tt("Warnung (Tage vor Ablauf)")} data-testid={"dokumenttyp-stufen-" + t.id}>`

---

**Mesuré par D2 le 15.10.2026. Arbre `bc1a2bbbe`, jeu de `quellenBaum()`,
prédicat `cuit` verbatim. Rien de posé : c'est une remise, pas un correctif.**
