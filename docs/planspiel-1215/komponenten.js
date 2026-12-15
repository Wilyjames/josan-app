// ============================================================
//  Planspiel 1215 · maquette — les composants, nommés comme dans l'app future :
//  PlanspielSchema · KopfKacheln · PlanA (Kreis, KetteFries, Bedingungen) · PlanB · PlanC · AblaeufeSicht ·
//  UndWenn · MontagMorgen · FaehigkeitenOrgane · ModuleVerteilung · NichtImPlanspiel · Woher (registre).
//  Ils ne lisent QUE window.PlanspielAdapter. Aucun chiffre métier n'est calculé ici.
// ============================================================
(() => {
  const A = window.PlanspielAdapter;
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const schoen = (id) => { const s = String(id).replace(/_/g, " "); return s.charAt(0).toUpperCase() + s.slice(1); };
  const E = (x) => `<span class="zps-pille" data-ton="leer">${esc(x)}</span>`;
  const ERF = `<span class="zps-erf">erfunden</span>`;

  const S = { schicht: { abt: false, ablauf: false, signal: false }, modus: "jetzt", sel: null, ebenen: { orga: true, ablauf: true, dinge: false }, sicht: "ausnahmen", zoom: "unternehmen", projekt: 0, profil: "einsatzleiter", glied: 3, bed: null, ablauf: "abwesenheit_ersatz",
    sim: "abwesenheit", montag: 0, hell: [], bestaetigt: {}, modulBereich: null, netz: "netz" };

  // — Wo die Profile sitzen (Konzept §2, Tabellen Plan A) —
  const GLIED_PROFIL = { 1: ["projektmanager"], 2: ["einsatzleiter"], 3: ["einsatzleiter"], 4: ["einsatzleiter", "sakra"], 5: ["lnb"], 6: ["lohn"], 7: ["projektmanager", "statistiker"] };
  const GLIED_GRUPPE = { 1: "1 Beauftragt", 2: "2–3 Geplant / Bestätigt", 3: "2–3 Geplant / Bestätigt", 4: "4 Durchgeführt", 5: "5 Nachgewiesen", 6: "6 Freigegeben", 7: "7 Bilanz" };
  const BED_GRUPPE = { person_regel: "Person in Regel", einweisung: "Eingewiesen", fahrzeug: "Fahrzeug & Fahrer", unterkunft: "Unterkunft", material: "Material", kraftstoff: "Kraftstoff" };
  const PROFIL_EXTRA = { sakra: "Sakra vor Ort", mitarbeiter: "Mitarbeiter selbst" };
  const pname = (p) => A.profile()[p] || PROFIL_EXTRA[p] || p;
  const SCHUTZ = { abwesenheit_ersatz: "Lohn-Schritte geschützt", urlaub_antrag: "Lohn", monatsabschluss_lohn: "Lohn · sichtbar, nie simuliert", vorschuss: "Geld", arbeitsunfall: "direkter Alarm" };

  // — Dossiers in der Übungswelt (erfunden) —
  const DOSSIERS = [
    { ablauf: "abwesenheit_ersatz", schritt: 3, ton: "gefahr", grund: "Wartet auf einen Menschen", rest: "heute fällig" },
    { ablauf: "wochenplan_bestaetigung", schritt: 2, ton: "warn", grund: "Verspätet", rest: "1 Werktag drüber" },
    { ablauf: "ln_anforderung", schritt: 2, ton: "gefahr", grund: "Heute kein Träger da", rest: "2 Werktage" },
    { ablauf: "fahrzeug_nehmen", schritt: 1, ton: "ok", grund: "Läuft", rest: "3 Werktage" },
    { ablauf: "unterkunft_einzug", schritt: 2, ton: "warn", grund: "Wartet auf eine Tatsache", rest: "1 Werktag" },
    { ablauf: "neue_baustelle", schritt: 4, ton: "ok", grund: "Läuft", rest: "4 Werktage" },
    { ablauf: "tankbeleg", schritt: 1, ton: "ok", grund: "Läuft", rest: "2 Werktage" },
  ];
  const dossierVon = (id) => DOSSIERS.find((d) => d.ablauf === id);

  // ————————————————————————————————————————————— Woher? (registre élément → moteur)
  const woher = (id, extra = "") => { const m = A.motor(id); if (!m) return ""; return `<p class="zps-woher">Woher: <code>${esc(m.datei)}</code> · ${esc(m.funktion)} · Schirm: ${esc(m.schirm)}${extra ? ` · ${esc(extra)}` : ""}</p>`; };

  // ————————————————————————————————————————————— KopfKacheln (4 Kacheln, Konzept §11)
  function KopfKacheln() {
    const k = A.kette(), b = A.glied(k.engpass), w = A.welt();
    const punkte = DOSSIERS.filter((d) => d.ton !== "ok").length + A.bedingungen().filter((x) => x.offen > 0 && x.key !== "system").length;
    const k12 = A.korrektur(12);
    const kachel = (id, ziel, titel, zahl, fuss, ton = "") => `<button class="zps-kachel zps-klick" data-ton="${ton}" data-geh="${ziel}" data-woher="${id}"><span>${titel}</span><b>${zahl}</b><em>${fuss}</em></button>`;
    return `<div class="zps-kacheln">
      ${kachel("kacheln.offen", "plan-a", "Stunden, die auf dem Weg fehlen", `${A.zahl(k.luecke)} <small>Std.</small>`, `von ${A.zahl(A.glied(1).stunden)} Std. beauftragt · ${w.kw} · bis „${A.glied(5).label}“`)}
      ${kachel("kacheln.bremst", "plan-a", "Bremst am stärksten", esc(b.label), `${A.zahl(b.verlust)} Std. gehen hier verloren · ${w.kw}`, "gefahr")}
      ${kachel("kacheln.punkte", "ablaeufe", "Rote und orange Punkte", `${punkte}`, `Abläufe und Bedingungen · Stand ${w.stand}`)}
      ${kachel("kacheln.selbst", "faehigkeiten", "Heute selbst erledigt", "nicht gelesen", `${k12.text} · 765 Einträge, Ausführung nur mit Spur`, "leer")}
    </div>`;
  }

  // ————————————————————————————————————————————— PlanA
  function Kreis() {
    const el = [
      ["Ziel", "aus Fristen und LV", "planA.kreis"], ["Vergleich", "Ziel gegen Ist", "planA.kreis"], ["Steuerung", "der Zwilling, alle 15 Min.", "planA.kreis"],
      ["Hebel", "1535 Einträge im Katalog", "katalog"], ["Störungen", "Signale des Tages", "planB.link"], ["Schon angestoßen", "Autopiloten und Netz", "planA.vorsteuerung"], ["Schätzung", "nur wo „geschätzt“ steht", "planA.schaetzung"],
    ];
    return `<div class="zps-kreis">${el.map(([t, s, id]) => `<button class="zps-klick" data-woher="${id}"><b>${t}</b><span>${s}</span></button>`).join("")}</div>`;
  }

  function KetteFries(kette) {
    const gl = kette.glieder;
    return `<ol class="zps-fries" aria-label="Kette der Stunde">${gl.map((g, i) => {
      const n = gl[i + 1];
      const leer = !g.gemessen, lohn = g.nr === 6, bremst = g.nr === kette.engpass;
      const pfeilTon = !n ? "" : !n.gemessen ? "leer" : n.nr === kette.engpass ? "bremst" : n.verlust > 0 ? "verlust" : "ok";
      const k13 = A.korrektur(13);
      const pfeilText = !n ? "" : !n.gemessen ? "nicht <br>gemessen" : n.verlust > 0 ? (n.nr === 3 && !k13.fertig ? `<b>${A.zahl(n.verlust)} Std.</b><br>zu prüfen ⁽¹³⁾` : `<b>−${A.zahl(n.verlust)} Std.</b>`) : "kein Verlust";
      return `<li class="zps-gl" ${leer ? "data-leer" : ""} ${bremst ? "data-bremst" : ""} ${lohn ? "data-gesperrt" : ""} ${S.glied === g.nr ? 'aria-current="true"' : ""} ${S.hell.includes("g" + g.nr) ? "data-hell" : ""}>
        <button class="zps-pastille zps-klick" ${lohn ? 'disabled aria-disabled="true" title="Lohn: nur Fortschritt, kein Link"' : `data-glied="${g.nr}"`}>${g.nr}</button>
        <div><span class="zps-gl-name">${esc(g.label)}</span>
        <span class="zps-gl-zahl">${leer ? '<small>nicht gemessen</small>' : `${A.zahl(g.stunden)} <small>Std.</small>`}</span>
        <span class="zps-gl-wer">${GLIED_PROFIL[g.nr].map(pname).join(" · ")}${lohn ? " · Lohn: kein Link" : ""}</span></div>
        ${n ? `<span class="zps-pf" data-ton="${pfeilTon}"><span class="zps-pf-text">${pfeilText}</span></span>` : ""}
      </li>`;
    }).join("")}</ol>`;
  }

  function GliedDetail(nr) {
    const g = A.glied(nr), w = A.welt();
    const ab = (A.rattachement().tabelle[GLIED_GRUPPE[nr]] || []);
    const k13 = A.korrektur(13);
    const verlustText = g.verlust > 0 ? `${A.zahl(g.verlust)} Std. ${nr === 3 && !k13.fertig ? "zu prüfen — " + k13.text : "verloren"} · ${g.jeProjekt.map((p) => `${esc(p.projekt.replace(" (erfunden)", ""))}: ${A.zahl(p.verlust)}`).join(", ")}` : "kein Verlust";
    const f = (t, v) => `<div class="zps-frage"><span>${t}</span><p>${v}</p></div>`;
    return `<div class="zps-detail" aria-live="polite">
      <h3>${nr}. ${esc(g.label)} <span class="zps-pille">${esc(GLIED_PROFIL[nr].map(pname).join(" · "))}</span> ${nr === k3() ? '<span class="zps-pille" data-ton="gefahr">bremst am stärksten</span>' : ""}</h3>
      ${f("Was ist geplant?", nr === 1 ? `${A.std(g.stunden)} beauftragt (LV) ${ERF}` : `${A.std(A.glied(nr - 1).stunden)} kommen vom Glied davor`)}
      ${f("Was ist gemacht?", `${A.std(g.stunden)} · ${w.kw} · Stand ${w.stand}`)}
      ${f("Welche Belege?", g.quelle ? `aus „${esc(g.quelle)}“` : "nicht gelesen")}
      ${f("Was fehlt?", verlustText)}
      ${f("Welcher Schritt hilft?", ab.length ? ab.slice(0, 3).map(schoen).join(" · ") : "nicht gelesen")}
      ${woher("planA.glied", "Ist = Messung der Woche")}
    </div>`;
  }
  const k3 = () => A.kette().engpass;

  function Bedingungen() {
    return `<div class="zps-bed">${A.bedingungen().map((b) => {
      const ton = b.key === "system" ? "" : b.offen > 0 ? "warn" : "ok";
      const k9 = b.key === "kraftstoff" ? A.korrektur(9) : null;
      return `<button class="zps-klick" data-ton="${ton}" data-bed="${b.key}" ${S.hell.includes("b" + b.key) ? "data-hell" : ""}>
        <b>${esc(b.label)}</b><strong>${b.key === "system" ? "nicht gemessen" : b.offen}</strong>
        <span>${esc(b.einheit)} ${b.key === "system" ? "" : "· erfunden"}</span>
        <span>${esc(pname(b.profil))}${k9 ? ` · Betrag: unbekannt (${k9.text})` : ""}</span>
        <span>${b.inStunden ? "Stunden: nicht gemessen" : "keine Stunden — eigene Einheit"}</span></button>`;
    }).join("")}</div>`;
  }

  function PlanA() {
    const z = S.zoom, k = A.kette();
    let fries;
    if (z === "projekt") {
      const p = k.projekte[S.projekt];
      const gl = A.glieder ? null : null;
      fries = `<div class="zps-chips">${k.projekte.map((x, i) => `<button class="zps-chip zps-klick" data-projekt="${i}" ${i === S.projekt ? 'data-ton="gold"' : ""}>${esc(x.projekt)}</button>`).join("")}</div>
        ${KetteFries({ engpass: p.engpass, glieder: p.glieder.map((x) => ({ ...A.glied(x.nr), ...x })) })}
        <p class="zps-klein">Diese Baustelle: ${A.zahl(p.luecke)} Std. fehlen auf dem Weg · LV-Hülle und „Nachweis rechtzeitig“: nicht gelesen in der Maquette.</p>`;
    } else if (z === "schicht") fries = SchichtZoom();
    else fries = KetteFries(k);
    return `<section class="zps-karte zps-held" id="plan-a">
      <div class="zps-karte-kopf"><div><span class="zps-plan">Plan A · Die Stunde</span><h2>Wohin die Stunden gehen — und wo sie verloren gehen</h2></div>
      <p>Die sieben Glieder der Kette der Stunde, von links nach rechts. Auf jedem Pfeil steht, was verloren geht; der rote Pfeil bremst am stärksten. Ein grauer Strich heißt: nicht gemessen.</p></div>
      ${Kreis()}
      <div class="zps-fries-buehne">${fries}</div>
      ${z === "schicht" ? "" : GliedDetail(S.glied)}
      <h3>Die 8 Bedingungen, jede in ihrer eigenen Einheit</h3>
      ${Bedingungen()}
      ${S.bed ? BedDetail(S.bed) : ""}
    </section>`;
  }
  function BedDetail(key) {
    const b = A.bedingungen().find((x) => x.key === key);
    const ab = A.rattachement().tabelle[BED_GRUPPE[key]] || [];
    return `<div class="zps-detail"><h3>${esc(b.label)} <span class="zps-pille">${esc(pname(b.profil))}</span></h3>
      <div class="zps-frage"><span>Regeln der Liste</span><p>${b.regeln.length ? b.regeln.map(schoen).join(" · ") : "keine Regel"}</p></div>
      <div class="zps-frage"><span>Offen</span><p>${b.key === "system" ? "nicht gemessen" : `${b.offen} ${esc(b.einheit)} ${ERF}`}</p></div>
      <div class="zps-frage"><span>Abläufe darunter (Vorschlag)</span><p>${ab.length ? ab.map(schoen).join(" · ") : "keiner"}</p></div>
      ${woher("planA.bedingung")}</div>`;
  }
  function SchichtZoom() {
    const zeilen = [["Abgedeckt", "ja", "ok"], ["Bestätigt", "nein — wartet seit 2 Werktagen", "warn"], ["Person in Regel", "ja", "ok"], ["Eingewiesen", "ja", "ok"], ["Fahrzeug & Fahrer", "ja", "ok"], ["Fahrt", "neu zu bilden nach Planänderung", "warn"], ["Unterkunft", "Bett gebucht", "ok"], ["Material", "bereit", "ok"]];
    return `<div class="zps-detail"><h3>Eine Schicht: Mo 14.12., 06:00–14:00 · Baustelle B ${ERF}</h3>
      ${zeilen.map(([t, v, ton]) => `<div class="zps-frage"><span>${t}</span><p><i class="zps-punkt" data-ton="${ton === "ok" ? "" : ton}"></i> ${v}</p></div>`).join("")}
      <div class="zps-frage"><span>Ersatz, den die App schon vorschlägt</span><p>3 Personen (gezählt, nie benannt) · aus besetzungVorschlag</p></div>
      ${woher("undwenn.leitstand", "Ersatz: src/modules/projektierung/besetzungVorschlag.js")}</div>`;
  }

  // ————————————————————————————————————————————— PlanB
  function PlanB() {
    const t = A.rattachement().tabelle;
    const gruppen = Object.keys(t);
    const profileVon = (g) => { const nr = Object.entries(GLIED_GRUPPE).filter(([, v]) => v === g).map(([k]) => +k); if (nr.length) return [...new Set(nr.flatMap((n) => GLIED_PROFIL[n]))]; const b = Object.entries(BED_GRUPPE).find(([, v]) => v === g); return b ? [A.bedingungen().find((x) => x.key === b[0]).profil] : []; };
    const fn = A.funktionen();
    const ergaenzt = A.ablaeufe().filter((a) => a.ergaenzung).length;
    return `<section class="zps-karte" id="plan-b">
      <div class="zps-karte-kopf"><div><span class="zps-plan">Plan B · Die Organisation</span><h2>Wer hält was</h2></div>
      <p>15 Profile, dazu Mitarbeiter und Sakra vor Ort; 17 Funktionen; 53 Abläufe, jeder unter dem Glied oder der Bedingung, die er voranbringt.</p></div>
      <div class="zps-steuer"><div class="zps-seg" role="group" aria-label="Netz oder Abhängigkeiten">
        <button class="zps-klick" data-netz="netz" aria-pressed="${S.netz === "netz"}">Netz (Dinge)</button><button class="zps-klick" data-netz="abh" aria-pressed="${S.netz === "abh"}">Abhängigkeiten</button></div></div>
      <div class="zps-spalten">${gruppen.map((g) => `<div class="zps-spalte">
        <h3><span>${esc(g)}</span><span class="zps-klein">${t[g].length}</span></h3>
        <div class="zps-chips">${profileVon(g).map((p) => `<button class="zps-chip zps-klick" data-ton="gold" data-profil="${p}" ${S.hell.includes("p" + p) ? "data-hell" : ""}>${esc(pname(p))}</button>`).join("")}</div>
        <div class="zps-chips">${t[g].map((id) => { const d = dossierVon(id); return `<button class="zps-chip zps-klick" ${SCHUTZ[id] ? 'data-ton="schutz"' : ""} data-ablauf="${id}">${d ? `<i class="zps-punkt" data-ton="${d.ton === "ok" ? "" : d.ton}"></i>` : ""}${esc(schoen(id))}${SCHUTZ[id] ? ` <i>${esc(SCHUTZ[id])}</i>` : ""}</button>`; }).join("")}</div>
      </div>`).join("")}</div>
      <h3>Die 17 Funktionen des Netzes</h3>
      <div class="zps-chips">${fn.map((f, i) => `<span class="zps-chip">${esc(schoen(f.id))} <i>${f.abteilung ? esc(pname(f.abteilung === "einsatzleiter" ? "einsatzleiter" : f.abteilung)) : "ohne Profil"} · Vertretung ${i % 5 === 3 ? "fehlt" : "gesetzt"}</i></span>`).join("")}</div>
      <p class="zps-klein">Inhaber und Vertretung: gezählt, nie benannt · Vertretung ${ERF} · 2 Funktionen haben in der Datei kein Profil (siehe Abweichungen).</p>
      <h3>Die Verbindungen</h3>
      <div class="zps-raster">
        <div class="zps-feld"><b>startet — ${A.starter().filter((s) => s.wirkung === "startet").length} Signale starten einen Ablauf</b><span>${A.starter().map((s) => `${esc(s.quelle)} → ${esc(schoen(s.ablauf))} (${esc(s.wirkung)})`).join("<br>")}</span></div>
        <div class="zps-feld"><b>meldet — ${A.zaehler().signale.ist} Signaltypen</b><span>${A.signale().slice(0, 8).map((s) => esc(schoen(s.typ))).join(" · ")} …</span></div>
        <div class="zps-feld"><b>ergänzt — ${ergaenzt} Abläufe ergänzen eine Kette</b><span>${A.ablaeufe().filter((a) => a.ergaenzung).map((a) => esc(schoen(a.id))).join(" · ")}</span></div>
      </div>
      ${woher("planB.link")}
    </section>`;
  }

  // ————————————————————————————————————————————— PlanC
  const DINGE = [
    ["Baustellen und Projekte", 3, "mit 14 LV-Positionen", ["g1", "g7"]], ["Schichten der Woche", 41, "Mo–So", ["g2", "g3", "g4", "bperson_regel", "beinweisung", "bfahrzeug", "bfahrt", "bunterkunft", "bmaterial", "peinsatzleiter"]],
    ["Personen", 23, "gezählt, nie benannt", ["g4", "bperson_regel", "beinweisung", "pverwaltung"]], ["Fahrzeuge", 6, "2 mit TÜV in 30 Tagen", ["bfahrzeug", "pfuhrpark"]],
    ["Unterkünfte", 4, "19 Betten", ["bunterkunft", "punterkunft"]], ["Material", 38, "Artikel im Einsatz", ["bmaterial", "pmaterial"]],
    ["Nachweise", 57, "2 laufen bald ab", ["bperson_regel", "pverwaltung"]], ["Leistungsnachweise", 12, "diese Woche", ["g5", "plnb"]],
  ];
  function PlanC() {
    return `<section class="zps-karte" id="plan-c">
      <div class="zps-karte-kopf"><div><span class="zps-plan">Plan C · Die Dinge</span><h2>Was vor Ort ist, in diesem Moment</h2></div>
      <p>Tippe ein Ding an: seine Glieder, Bedingungen und Profile leuchten in Plan A und B auf.</p></div>
      <div class="zps-raster">${DINGE.map(([t, n, s, h], i) => `<button class="zps-feld zps-klick zps-ding" data-ding="${i}" ${S.ding === i ? "data-an" : ""}><b>${n} · ${t}</b><span>${s} · erfunden</span></button>`).join("")}</div>
      ${woher("planC.dinge")}
    </section>`;
  }

  // ————————————————————————————————————————————— AblaeufeSicht
  function AblaeufeSicht() {
    const t = A.rattachement().tabelle, R = A.rattachement();
    const a = A.ablaeufe().find((x) => x.id === S.ablauf) || A.ablaeufe()[0];
    const d = dossierVon(a.id);
    const probleme = DOSSIERS.filter((x) => x.ton !== "ok");
    const alle = Object.keys(t).length, ok = Object.keys(S.bestaetigt).length;
    return `<section class="zps-karte" id="ablaeufe">
      <div class="zps-karte-kopf"><div><span class="zps-plan">Sicht · Abläufe</span><h2>53 Abläufe, als Wege von Funktion zu Funktion</h2></div>
      <p>Jedes Dossier ist ein Punkt auf seinem Schritt. Grün läuft, orange ist verspätet, rot steht. Der Grund steht immer daneben. Verspätung bleibt in Tagen und Schritten — nie in Stunden umgerechnet.</p></div>
      <div class="zps-zeile4">
        <div class="zps-zahlbox"><b>${DOSSIERS.length}</b><span>Läuft gerade ${ERF}</span></div>
        <div class="zps-zahlbox"><b>${DOSSIERS.filter((x) => x.grund === "Wartet auf einen Menschen").length}</b><span>Wartet auf dich</span></div>
        <div class="zps-zahlbox"><b>${probleme.length}</b><span>Probleme: ${[...new Set(probleme.map((x) => x.grund))].join(", ")}</span></div>
        <div class="zps-zahlbox"><b>nicht gelesen</b><span>Der Zwilling macht gerade</span></div>
      </div>
      <div class="zps-detail"><h3>${esc(schoen(a.id))} ${SCHUTZ[a.id] ? `<span class="zps-pille" data-ton="warn">${esc(SCHUTZ[a.id])}</span>` : ""} ${a.ergaenzung ? '<span class="zps-pille">ergänzt eine Kette</span>' : ""}</h3>
        <div class="zps-pfad" style="grid-column:1/-1">${a.schritte.map((s, i) => `${i ? '<span class="zps-pfeil">→</span>' : ""}<span class="zps-schritt" ${d && d.schritt === s.nr ? "data-dossier" : ""}><b>${s.nr}. ${esc(schoen(s.f))}</b><span>Frist ${s.frist == null ? "—" : s.frist} Werktag${s.frist === 1 ? "" : "e"}</span>${d && d.schritt === s.nr ? `<span><i class="zps-punkt" data-ton="${d.ton === "ok" ? "" : d.ton}"></i> ${esc(d.grund)} · ${esc(d.rest)}</span>` : ""}</span>`).join("")}</div>
        <div class="zps-frage"><span>Vergleich mit dem Modell</span><p>Schritt übersprungen · verspätet · Inhaber ohne Vertretung · gemessene gegen erklärte Frist — wie die Ablauf-Kontrolle es heute macht</p></div>
        <div class="zps-frage"><span>Pro Schritt</span><p>Funktion, Frist, Ende-Bedingung, Handlung (vorbereiten, starten, weitergeben, erinnern, schließen), Stufe, Schutz — Ende-Bedingung und Stufe: nicht gelesen in der Maquette</p></div>
        ${woher("ablaeufe.dossier")}
      </div>
      <div class="zps-vorschlag"><b>Vorschlag — bitte bestätigen:</b> Welcher Ablauf sitzt unter welchem Glied oder welcher Bedingung? Das ist nur eine Zuordnung fürs Bild (Konzept §5). Alle 53 Abläufe des Codes haben einen Platz${R.imCodeAberNichtImKonzept.length ? "" : " — keiner fehlt, keiner ist zu viel"}. <b>${ok} von ${alle}</b> Zeilen bestätigt (nur in dieser Maquette gemerkt).</div>
      <div class="zps-scroll"><table class="stack"><thead><tr><th>Glied / Bedingung</th><th>Abläufe</th><th>Zahl</th><th></th></tr></thead><tbody>
      ${Object.entries(t).map(([g, ids]) => `<tr><td><b>${esc(g)}</b></td><td><div class="zps-chips">${ids.map((id) => `<button class="zps-chip zps-klick" data-ablauf="${id}" ${S.ablauf === id ? 'data-ton="gold"' : SCHUTZ[id] ? 'data-ton="schutz"' : ""}>${esc(schoen(id))}</button>`).join("")}</div></td><td class="n">${ids.length}</td>
        <td><button class="zps-knopf zps-klick" data-art="${S.bestaetigt[g] ? "" : "ghost"}" data-bestaetige="${esc(g)}">${S.bestaetigt[g] ? "Bestätigt ✓" : "Passt"}</button></td></tr>`).join("")}
      </tbody></table></div>
      <h3>Die 10 Ketten, die ein Ereignis weitergeben</h3>
      <div class="zps-chips">${A.ketten().map((k) => `<span class="zps-chip" title="${esc(k.schritte.join(" › "))}">${esc(schoen(k.code))} <i>${k.schritte.length} Schritte</i></span>`).join("")}</div>
      ${woher("ablaeufe.ketten")}
    </section>`;
  }

  // ————————————————————————————————————————————— UndWenn (§6) — jede Frage an IHREN Simulator
  let SIMS_C = null;
  const sims = () => SIMS_C || (SIMS_C = {
    frist: { t: "Eine Frist oder Vertretung ändern", sim: "simulieren (Frist, Vertretung, gemeinsam, gemischt, Q6)", reg: "undwenn.frist", geste: "Frist einstellen",
      zeilen: [["Bestätigt · Frist", "2 Werktage", "1 Werktag"], ["Abläufe verspätet", "2", "1"], ["Funktion ohne Vertretung", "1", "0"]] },
    plan: { t: "Den Wochenplan ändern, vor dem Speichern", sim: "Wirkung vor Speichern", reg: "undwenn.plan", geste: "Plan speichern",
      zeilen: [["Betroffene Personen", "—", "2 (gezählt)"], ["Geplant", A.std(A.glied(2).stunden), "nur der Unterschied wird gezeigt"], ["Fahrt neu zu bilden", "3", "4"]] },
    abwesenheit: { t: "Jemand ist krank", sim: "Kette Abwesenheit + Ersatz vorbereiten", reg: "undwenn.abwesenheit", geste: "Ersatz bestätigen",
      zeilen: [["Geplant", A.std(A.glied(2).stunden), "−8 Std. (1 Schicht, geschätzt)"], ["Bestätigt", A.std(A.glied(3).stunden), "unverändert, bis der Ersatz bestätigt"], ["Profile, die aufleuchten", "—", "Einsatzleitung, Lohnbuchhaltung, Fahrgemeinschaft, Unterkunft, LN-Management"], ["Ersatz vorgeschlagen", "—", "3 Personen (gezählt)"]] },
    baustelle: { t: "Neue Baustelle — wie wirkt der Bedarf?", sim: "q2 Neue Baustelle · Machbarkeit prüfen", reg: "undwenn.baustelle", geste: "Variante merken",
      zeilen: [["Personen pro Tag", "—", "jede Person einmal pro Tag (Korrektur 1)"], ["Betten Nacht für Nacht", "—", "Korrektur 2"], ["Material je Artikel", "—", "4 gebraucht, 2 frei — 2 fehlen (Korrektur 3)"]], hinweis: "Nur die Weitergabe eines schon angenommenen Auftrags. Nie „Können wir ihn annehmen?“." },
    ketten: { t: "Ein anderes Ereignis (TÜV, Führerschein, Baustellenende …)", sim: "die bestehende Kette des Ereignisses", reg: "undwenn.ketten", geste: "Kette starten",
      zeilen: [["Funktionen, die starten", "—", "je nach Kette (2 bis 6 Schritte)"], ["Abläufe, die starten", "—", "aus den 8 Startsignalen"]] },
    regler: { t: "Eine Einstellung auf 4 Wochen durchspielen", sim: "Durchspielen (Regler) und Rejeu", reg: "undwenn.regler", geste: "Einstellung übernehmen",
      zeilen: [["KW 48", "nicht gelesen", "nicht gelesen"], ["KW 49", "nicht gelesen", "nicht gelesen"], ["KW 50", "nicht gelesen", "nicht gelesen"], ["KW 51", A.std(A.kette().luecke) + " fehlen", "nicht gelesen"]] },
    uebung: { t: "Üben ohne Risiko", sim: "Übungswelt · Übung „Vorwoche“", reg: "undwenn.uebung", geste: "nichts wird behalten",
      zeilen: [["Was gespeichert wird", "—", "nichts"]] },
  });
  function UndWenn() {
    const SIMS = sims(), s = SIMS[S.sim];
    return `<section class="zps-karte" id="undwenn">
      <div class="zps-karte-kopf"><div><span class="zps-plan">Spielen · Und wenn …?</span><h2>Jede Frage geht an ihren eigenen Simulator</h2></div>
      <p>Die Simulatoren werden nicht vermischt. Eine Simulation schreibt nichts. Passt das Ergebnis, erscheint der Knopf der Geste, die es schon gibt — mit den heutigen Rechten und im Verlauf.</p></div>
      <div class="zps-zwei">
        <div class="zps-liste">${Object.entries(SIMS).map(([k, v]) => `<button class="zps-klick" data-sim="${k}" aria-pressed="${S.sim === k}"><b>${esc(v.t)}</b><span>${esc(v.sim)}</span></button>`).join("")}</div>
        <div class="zps-detail" style="align-content:start"><h3>${esc(s.t)} <span class="zps-pille">${esc(s.sim)}</span></h3>
          <div class="zps-scroll" style="grid-column:1/-1"><table><thead><tr><th>Was</th><th>heute</th><th>simuliert</th></tr></thead><tbody>
          ${s.zeilen.map(([a, b, c]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td><td><span class="zps-delta">${esc(c)}</span></td></tr>`).join("")}</tbody></table></div>
          ${s.hinweis ? `<p class="zps-vorschlag" style="grid-column:1/-1">${esc(s.hinweis)}</p>` : ""}
          <p class="zps-klein" style="grid-column:1/-1">Spalte „simuliert“: Beispielwerte der Übungswelt (erfunden), bis der Simulator angeschlossen ist.</p>
          <div style="grid-column:1/-1;display:flex;flex-wrap:wrap;gap:.5rem"><button class="zps-knopf" disabled>${esc(s.geste)}</button><span class="zps-klein" style="align-self:center">in der Maquette ohne Wirkung</span></div>
          ${woher(s.reg)}</div>
      </div>
      <p class="zps-klein">Mehrere Szenarien nebeneinander: der bestehende Reiter „Vergleich“.</p>
    </section>`;
  }

  // ————————————————————————————————————————————— MontagMorgen (ch. 16, in der Übungswelt)
  const MONTAG = [
    ["05:40", "Ein Sipo meldet sich krank", [["Meldung in der App des Mitarbeiters", true]]],
    ["05:40", "Was berührt ist", [["Schicht und Plan (Kette Abwesenheit, Schritt „Plan ersetzen“)", true], ["Fahrt und Bett (Schritt „Unterkunft und Fahrt“)", true], ["Leistungsnachweis unvollständig", false]]],
    ["05:41", "Ersatz vorbereiten", [["Ersatz-Vorschläge; bestätigte Schichten bleiben fest", true], ["drei Optionen nach Wirkung gereiht", false]]],
    ["05:43", "Eine Karte für die Einsatzleitung", [["Signal „Abwesenheit offen“ an die Einsatzleitung", true], ["eine einzige Karte mit Wirkung, Optionen und einem Knopf", false]]],
    ["05:44", "Alles wird gemeinsam aktualisiert", [["Schritte der Kette nach dem „Ja“, einer nach dem anderen", true], ["alles zugleich durch eine einzige Hand", false]]],
    ["05:52", "Zurück auf Grün", [["Ersatz bestätigt; der Leitstand liest beim nächsten Lauf (alle 15 Min.)", true], ["sofort grün; das Ereignis fließt in die Prognose", false]]],
  ];
  function MontagMorgen() {
    return `<section class="zps-karte" id="montag">
      <div class="zps-karte-kopf"><div><span class="zps-plan">Übungswelt · Kapitel 16</span><h2>Montagmorgen, Schritt für Schritt</h2></div>
      <p>Was der Zwilling wirklich tut, wird gespielt. Was er noch nicht tut, steht als „noch nicht programmiert“ da — nie vorgetäuscht.</p></div>
      <div class="zps-steuer"><button class="zps-knopf zps-klick" data-montag="weiter">${S.montag >= MONTAG.length ? "Nochmal von vorn" : S.montag === 0 ? "Abspielen" : "Nächster Schritt"}</button><span class="zps-klein">${Math.min(S.montag, MONTAG.length)} von ${MONTAG.length} Schritten · Baustelle B (erfunden)</span></div>
      <div class="zps-zeit">${MONTAG.map(([z, t, ps], i) => `<div class="zps-zt" ${i < S.montag ? "data-an" : ""}><b>${z}</b><div><h3>${esc(t)}</h3><ul class="zps-mo">${ps.map(([p, ja]) => `<li ${ja ? "data-ja" : ""}>${ja ? "" : '<span class="zps-mo-nein">noch nicht programmiert</span>'}${esc(p)}</li>`).join("")}</ul></div></div>`).join("")}</div>
      ${woher("montag.schritte")}
    </section>`;
  }

  // ————————————————————————————————————————————— FaehigkeitenOrgane (§7, §8)
  const FAEH = [["1", "Sehen", "Leitstand, Kette, Messung"], ["2", "Verstehen", "„Warum?“ wo die App ihn schon gibt"], ["3", "Ablauf prüfen", "Ablauf-Kontrolle"], ["4", "Vorausschauen", "Vorausblick, Abdeckung KW, Bedarfsprognose"],
    ["5", "Erkennen", "LN-Prüfscore, Lohn-Prüfassistent (nur Art), Kraftstoff-Wächter"], ["6", "Vorschlagen", "Netz-Vorschläge, Planungsassistent, Besetzung, Vertretung"], ["7", "Simulieren", "die Simulatoren von „Und wenn“"], ["8", "Optimieren", null],
    ["9", "Handeln", "Katalog (1535), Autopiloten, Entscheidungscenter"], ["10", "Nachspielen, belegen", "Verlauf, verlaufEhrlich, Rejeu"], ["11", "Lernen", "lernen.js, Q6 — oder „Noch zu wenig Verlauf“"], ["12", "Antworten, üben", "Frage an Josan, Übungswelt, Übung Vorwoche"]];
  const GESTEN = ["Zwilling-Band", "Wirkung vor Speichern", "Sortierung im Leitstand", "„Warum?“", "„Und wenn?“", "Faden des Objekts (Verlauf)"];
  const ORGANE = [["Sinne", "Kompass, Radar, LN-Prüfscore, Lohn-Prüfassistent, Kraftstoff, LV-Wächter"], ["Vorausschau", "Bedarfsprognose, Vorschau, Machbarkeit"], ["Vorschläge", "Planungsassistent, Fahrgemeinschaft, Netz"], ["Simulation", "Was wäre wenn, Vergleich, Einstellung testen, Übungswelt"],
    ["Hände", "Aufträge, Ketten, Daueraufträge, Netz-Stufen 0–3"], ["Gedächtnis", "Erfahrung, Gedächtnis, Dossier, Bilanz"], ["Stimme und Gesicht", "Josan-Knopf, Frage an Josan, Lage, Mein Zwilling"]];
  const ANSCHL = [["1", "Ein einziger Zustand", false, "zwilling:ein_zustand_1213 — noch nicht fertig"], ["2", "Alle Sinne schreiben hinein", true, "zwilling:alle_sinne_1213"], ["3", "Eine einzige Reihung", true, "zwilling:raccord_36_1213"], ["4", "Ein einziger Simulator", false, "nicht gebaut"],
    ["5", "Eine einzige Hand", false, "nur teilweise (alle_sinne)"], ["6", "Ein einziges Gedächtnis", true, "zwilling:raccord_36_1213"], ["7", "Eine einzige Stimme", true, "zwilling:raccord_7_1213"]];
  function FaehigkeitenOrgane() {
    return `<section class="zps-karte" id="faehigkeiten">
      <div class="zps-karte-kopf"><div><span class="zps-plan">Was der Zwilling kann</span><h2>12 Fähigkeiten, 6 Gesten, 7 Organe, 7 Anschlüsse</h2></div>
      <p>Nur was es schon gibt. Die Fähigkeit 8 hat keinen Baustein und ist deshalb nicht drin — gestrichelt.</p></div>
      <div class="zps-raster">${FAEH.map(([n, t, b]) => `<div class="zps-feld" ${b ? "" : "data-leer"}><b>${n}. ${t}</b><span>${b ? esc(b) : "kein Baustein — nicht im Planspiel"}</span></div>`).join("")}</div>
      <h3>6 Gesten auf jedem Punkt</h3><div class="zps-chips">${GESTEN.map((g) => `<span class="zps-chip" data-ton="gold">${esc(g)}</span>`).join("")}</div>
      <h3>7 Organe</h3><div class="zps-raster">${ORGANE.map(([t, b]) => `<div class="zps-feld"><b>${t}</b><span>${esc(b)}</span></div>`).join("")}</div>
      <h3>7 Anschlüsse — so wie heute</h3>
      <div class="zps-raster">${ANSCHL.map(([n, t, ja, k]) => `<div class="zps-feld" ${ja ? "" : "data-leer"}><b><span class="zps-strich" ${ja ? "" : "data-leer"}></span>${n}. ${t}</b><span>${ja ? "verbunden" : "noch nicht"} · ${esc(k)} · Schlüssel in Prod: nicht gelesen</span></div>`).join("")}</div>
      ${woher("organe.anschluesse")}
    </section>`;
  }

  // ————————————————————————————————————————————— ModuleVerteilung (§9, §10)
  function ModuleVerteilung() {
    const mod = A.module(), z = A.zaehler(), k = A.katalog(), sch = A.schalter();
    const bereiche = [...new Set(mod.map((m) => m.bereich))];
    const lad = Object.entries(k.ladungJeProfil).sort((a, b) => b[1] - a[1]);
    const max = lad[0][1];
    const offen = S.modulBereich || bereiche[0];
    return `<section class="zps-karte" id="module">
      <div class="zps-karte-kopf"><div><span class="zps-plan">Module, Katalog, Verteilung</span><h2>${z.module.ist} Module · ${z.katalog.ist} Einträge · ${A.zahl(sch.gesamt)} Schalter</h2><span class="zps-klein">gezählt im Code · Konzept: ${z.module.konzept} / ${A.zahl(z.schalter.konzept)}</span></div>
      <p>Die Einträge des Katalogs sind die Hebel. Jeder trägt seine Profile. Die Verteilung wird so gezeigt, wie sie heute läuft: vier Wege nebeneinander, nicht verschmolzen.</p></div>
      <div class="zps-zeile4">
        <div class="zps-zahlbox"><b>${k.nachArt.entscheidung}</b><span>Entscheidungen</span></div><div class="zps-zahlbox"><b>${k.nachArt.aktion}</b><span>Aktionen</span></div>
        <div class="zps-zahlbox"><b>${k.nachArt.meldung}</b><span>Meldungen</span></div><div class="zps-zahlbox"><b>${k.inhaberin}</b><span>von der Inhaberin gewählt</span></div>
      </div>
      <div class="zps-chips">${bereiche.map((b) => `<button class="zps-chip zps-klick" data-bereich="${esc(b)}" ${b === offen ? 'data-ton="gold"' : ""}>${esc(b)} <i>${mod.filter((m) => m.bereich === b).length}</i></button>`).join("")}</div>
      <div class="zps-raster">${mod.filter((m) => m.bereich === offen).map((m) => `<div class="zps-feld"><b>${esc(m.modul)}</b><span>${esc(m.satz)}</span><span class="zps-klein">Ansicht „${esc(m.view)}“${m.simulator ? " · " + esc(m.simulator) : ""}${m.schutz ? " · Lohn: nur Fortschritt" : ""}</span></div>`).join("")}</div>
      <div class="zps-zwei">
        <div><h3>Wie viele Einträge jedes Profil bekommt</h3><div class="zps-balken">${lad.map(([p, n]) => `<div class="zps-bz"><span>${esc(pname(p === "cockpit" ? "cockpit" : p) === "cockpit" ? "Alle Cockpit-Profile" : pname(p))}</span><i><s style="width:${(n / max) * 100}%"></s></i><em>${n}</em></div>`).join("")}</div>
          <p class="zps-klein">Gezählt aus dem Katalog. Ein Eintrag kann an mehrere Profile gehen. Ist ein Inhaber abwesend, gehen seine Einträge an die Vertretung.</p></div>
        <div><h3>Die 4 Wege der Verteilung, wie sie heute nebeneinander bestehen</h3>
          <div class="zps-raster">${["Kompass", "Band „Josan denkt mit“", "„Meine Schritte“", "Motor der Abläufe"].map((t) => `<div class="zps-feld"><b>${t}</b><span>eigener Weg · nicht verschmolzen</span></div>`).join("")}</div>
          <h3 style="margin-top:1rem">Schalter</h3><p>${A.zahl(sch.gesamt)} Schalter · ${sch.mitFiche} mit Fiche · ${sch.ohneFiche} ohne Fiche · ${sch.ohneRueckweg} ohne Rückweg</p>
          <h3 style="margin-top:1rem">15 Profil-Schleifen</h3><p class="zps-klein">Ziel, Ist, Abstand und Hebel je Profil kommen aus profilRegelkreis — in der Maquette nicht gerechnet. „Alles erledigt“ nur, wenn es stimmt (${A.korrektur(11).stand === "in Arbeit" ? "Korrektur 11 in Arbeit" : "Korrektur 11"}).</p></div>
      </div>
      ${woher("katalog")}
    </section>`;
  }

  function NichtImPlanspiel() {
    const raus = ["Ein Simulator für Plan, Unterkunft, Fahrten und Fristen auf einer Kopie der Minute", "Eine einzige Hand, die genau das Simulierte ausführt", "Eine einzige Verteilungstabelle", "Das Ende des „einen Zustands“ und der alten Karten",
      "Alle Abstände in Stunden, exakt addiert", "Wechselwirkungen zwischen Gliedern", "Sofort-Prognose: „was heute rot wird“", "Neue Erkennung von Auffälligkeiten", "Optimierung (Ersatz, Fahrt, Bett, Fahrzeug)", "Empfehlung nach freigemachten Stunden", "Messung der Wirkung jeder Geste"];
    return `<section class="zps-karte" id="nicht">
      <div class="zps-karte-kopf"><div><span class="zps-plan">Nicht in diesem Planspiel</span><h2>Auf Wunsch der Inhaberin herausgenommen</h2></div>
      <p>Diese Teile behalten ihren Platz auf demselben Bild, gestrichelt. Sie kommen später, mit eigener Entscheidung. Kein Machbarkeits-Motor, keine Service-Zusage, keine Simulation „Können wir einen Auftrag annehmen?“.</p></div>
      <div class="zps-raster">${raus.map((r) => `<div class="zps-raus">${esc(r)}</div>`).join("")}</div>
    </section>`;
  }

  // ————————————————————————————————————————————— PlanspielSchema (racine)
  function Sichtzeile() {
    if (S.sicht === "meinteil") return `<div class="zps-vorschlag"><b>Mein Teil</b> — das Planspiel, gefiltert auf ein Profil, mit denselben Daten wie „Mein Zwilling“.
      <div class="zps-chips" style="margin-top:.5rem">${Object.keys(A.profile()).map((p) => `<button class="zps-chip zps-klick" data-meinteil="${p}" ${S.profil === p ? 'data-ton="gold"' : ""}>${esc(pname(p))} <i>${A.katalog().ladungJeProfil[p] || 0}</i></button>`).join("")}</div></div>`;
    if (S.sicht === "regler") return `<div class="zps-vorschlag"><b>Regler</b> — die Stellschrauben: Frist pro Schritt, Schwelle pro Glied, Autonomie-Stufe pro Eintrag (Herkunft z. B. „aus Fristen“). Personen, Lohn, Unterschriften, Kunde, Geld und Unumkehrbares bleiben höchstens auf Stufe 1. Lexoffice nie automatisch.</div>`;
    return `<div class="zps-vorschlag"><b>Ausnahmen</b> — was der Leitstand zeigt: nur Rotes und Oranges, jedes mit Grund, Verantwortlichem und Knopf. Der direkte Alarm (Arbeitsunfall, Sicherheit) steht immer oben, bei der Geschäftsführung.</div>`;
  }

  // ————————————————————————————————————————————— SchemaSektion : le schéma vivant (cœur de la page)
  let G = null;
  const MONTAG_LICHT = [
    { licht: ["n.signale", "d.2", "r.stoer"], badges: { "n.signale": "05:40 Krankmeldung" } },
    { licht: ["n.signale", "g2", "g3", "b.fahrt", "b.unterkunft", "g5", "n.ketten"], badges: { g2: "Schicht offen", "b.fahrt": "Fahrt neu", "b.unterkunft": "Bett frei", g5: "LN: noch nicht programmiert" } },
    { licht: ["a.1", "g2", "g3", "p.einsatzleiter"], badges: { "a.1": "3 Ersatz-Vorschläge" } },
    { licht: ["r.steu", "p.einsatzleiter", "a.1"], badges: { "p.einsatzleiter": "Signal kommt an", "r.steu": "eine Karte: noch nicht" } },
    { licht: ["n.ketten", "g2", "b.fahrt", "b.unterkunft", "g5", "g6"], badges: { "n.ketten": "Schritt für Schritt", g6: "Lohn: nur Fortschritt" } },
    { licht: ["g3", "r.sum", "g7"], badges: { g3: "Ersatz bestätigt", "r.sum": "nächster Lauf (15 Min.)" } },
  ];
  const SIM_LICHT = {
    frist: { licht: ["r.ziel", "r.sum", "a.1", "g3"], badges: { "r.ziel": "Frist 2 → 1 Werktag", "a.1": "verspätet 2 → 1" } },
    plan: { licht: ["g2", "p.einsatzleiter", "b.fahrt", "b.unterkunft"], badges: { g2: "Wirkung vor Speichern", "b.fahrt": "Fahrten 3 → 4" } },
    abwesenheit: { licht: ["g2", "g3", "p.einsatzleiter", "p.lohn", "p.lnb", "b.fahrt", "b.unterkunft", "a.1", "n.ketten"], badges: { g2: "272,5 → 264,5 Std.", "a.1": "Ersatz: 3 Personen", "p.lohn": "nur Fortschritt" } },
    baustelle: { licht: ["g1", "b.person_regel", "b.unterkunft", "b.material", "a.0", "n.ketten"], badges: { g1: "Auftrag schon angenommen", "b.material": "4 gebraucht, 2 frei", "b.unterkunft": "Nacht für Nacht" } },
    ketten: { licht: ["n.ketten", "n.signale", "a.8", "a.6", "b.fahrzeug", "b.person_regel"], badges: { "n.ketten": "TÜV · Führerschein · …" } },
    regler: { licht: ["r.ziel", "r.sum", "r.steu", "g1", "g2", "g3", "g4", "g5"], badges: { "r.steu": "4 Wochen durchspielen" } },
    uebung: { licht: Object.keys({}), badges: {} },
  };
  function knotenDetail(id) {
    const n = G.N[id]; if (!n) return "";
    if (n.art === "glied") return n.lohn ? `<div class="zps-detail"><h3>6. Freigegeben <span class="zps-pille" data-ton="leer">Lohn · kein Link</span></h3><p>Nur der Fortschritt wird gezeigt, nie ein Betrag. Diese Woche: nicht gemessen (Monat nicht abgeschlossen).</p>${woher("planA.glied")}</div>` : GliedDetail(n.nr);
    if (n.art === "bed") return BedDetail(n.key);
    if (n.art === "ablauf") return `<div class="zps-detail"><h3>${esc(n.gruppe)} <span class="zps-pille">${n.n} Abläufe · Vorschlag</span></h3><div class="zps-chips" style="grid-column:1/-1">${n.ids.map((a) => `<button class="zps-chip zps-klick" data-ablauf="${a}" data-geh="ablaeufe" ${SCHUTZ[a] ? 'data-ton="schutz"' : ""}>${esc(schoen(a))}${SCHUTZ[a] ? ` <i>${esc(SCHUTZ[a])}</i>` : ""}</button>`).join("")}</div><p class="zps-klein" style="grid-column:1/-1">Verspätung in Tagen und Schritten, nie in Stunden. Ein Klick öffnet den Weg des Ablaufs.</p>${woher("planB.ablauf")}</div>`;
    if (n.art === "profil") { const p = n.id.slice(2); return `<div class="zps-detail"><h3>${esc(n.t)}</h3><div class="zps-frage"><span>Hält</span><p>${G.E.filter((k) => k.von === id).map((k) => esc(G.N[k.nach].t)).join(" · ")}</p></div><div class="zps-frage"><span>Einträge aus dem Katalog</span><p>${A.katalog().ladungJeProfil[p] || 0}</p></div><div class="zps-frage"><span>Ziel, Ist, Hebel</span><p>aus profilRegelkreis — in der Maquette nicht gerechnet</p></div>${woher("profilschleife")}</div>`; }
    return `<div class="zps-detail"><h3>${esc(n.t)}</h3><p style="grid-column:1/-1">${esc(n.s || "")}${n.n != null && n.art === "ding" ? ` · ${n.n} (erfunden, gezählt)` : ""}</p>${woher(n.woher)}</div>`;
  }
  function SchemaSektion() {
    if (!G) G = window.PlanspielSchemaBau(A);
    const m = S.modus === "montag" && S.montag > 0 ? MONTAG_LICHT[S.montag - 1] : S.modus === "undwenn" ? SIM_LICHT[S.sim] : null;
    const zs = { sel: S.sel, licht: m ? m.licht : S.hell.map((h) => h[0] === "g" ? h : h[0] === "b" ? "b." + h.slice(1) : "p." + h.slice(1)), badges: m ? m.badges : null, ebenen: S.ebenen };
    const eb = (k, t) => `<button class="zps-klick" data-ebene="${k}" aria-pressed="${!!S.ebenen[k]}">${t}</button>`;
    const mo = S.modus === "montag" && S.montag > 0 ? MONTAG[S.montag - 1] : null;
    return `<section class="zps-karte zps-schema" id="schema">
      <div class="zps-karte-kopf"><div><span class="zps-plan">Der Zwilling als ein Schema</span><h2>Wie alles zusammenhängt</h2></div>
      <p>Oben die Schleife, in der Mitte die Kette der Stunde, darüber wer sie hält, darunter die Bedingungen, die Abläufe und das Netz. Tippe ein Element an: seine Verbindungen leuchten auf.</p></div>
      <div class="zps-steuer">
        <div class="zps-seg" role="group" aria-label="Ebenen">${eb("orga", "Organisation")}${eb("ablauf", "Abläufe und Netz")}${eb("dinge", "Dinge")}</div>
        <div class="zps-seg" role="group" aria-label="Spielen">
          <button class="zps-klick" data-modus="jetzt" aria-pressed="${S.modus === "jetzt"}">Jetzt</button>
          <button class="zps-klick" data-modus="montag" aria-pressed="${S.modus === "montag"}">Montagmorgen</button>
          <button class="zps-klick" data-modus="undwenn" aria-pressed="${S.modus === "undwenn"}">Und wenn …?</button></div>
      </div>
      ${S.modus === "undwenn" ? `<div class="zps-chips">${Object.entries(sims()).map(([k, v]) => `<button class="zps-chip zps-klick" data-sim="${k}" ${S.sim === k ? 'data-ton="gold"' : ""}>${esc(v.t)}</button>`).join("")}</div>` : ""}
      <div class="ps-buehne"><div class="ps-scroll">${window.PlanspielSchemaSVG(A, G, zs)}</div></div>
      ${S.modus === "montag" ? `<div class="ps-leiste"><button class="zps-knopf zps-klick" data-montag="weiter">${S.montag >= MONTAG.length ? "Nochmal" : S.montag === 0 ? "Abspielen" : "Nächster Schritt"}</button>
        <div class="ps-leiste-t">${mo ? `<b>${mo[0]} · ${esc(mo[1])}</b><span>${mo[2].map(([p, ja]) => `${ja ? "✓ " : "◌ noch nicht programmiert: "}${esc(p)}`).join(" · ")}</span>` : "<b>Montag, 05:40, Übungswelt</b><span>Ein Sipo meldet sich krank. Spiele die sechs Schritte auf dem Schema ab.</span>"}</div>
        <div class="ps-punkte">${MONTAG.map((_, i) => `<i ${i < S.montag ? "data-an" : ""}></i>`).join("")}</div></div>` : ""}
      ${S.modus === "undwenn" ? `<div class="ps-leiste"><div class="ps-leiste-t"><b>${esc(sims()[S.sim].t)} → ${esc(sims()[S.sim].sim)}</b><span>Die Zahlen am Schema: heute → simuliert (erfunden), bis der Simulator angeschlossen ist. Eine Simulation schreibt nichts.</span></div><a class="zps-knopf" data-art="ghost" href="#undwenn">Tabelle</a></div>` : ""}
      ${S.sel ? knotenDetail(S.sel) : `<p class="zps-klein">Lesehilfe: durchgezogen = verbunden · gestrichelt = nicht gemessen oder noch nicht gebaut · roter Pfeil = bremst am stärksten · Punkte unter den Abläufen = Dossiers (grün läuft, orange verspätet, rot steht).</p>`}
    </section>`;
  }

  // ————————————————————————————————————————————— KarteSektion : la ville du Zwilling sur son réseau ferré
  const MONTAG_KARTE = [
    { pulse: [[47.5, 10]], sel: "bs.B", licht: ["bs.B"] },
    { pulse: [[47.5, 10], [17, 8], [28, 8], [37, 22.9], [31, 18.5], [40, 22]], sel: "g3", licht: ["bs.B", "g2", "g3", "g5", "abt.fahrgemeinschaft", "abt.unterkunft"] },
    { pulse: [[21, 2], [12, 14]], sel: "zug.z1", licht: ["zug.z1", "abt.einsatzleiter", "abt.verwaltung"] },
    { pulse: [[21, 2], [24, 17]], sel: "abt.einsatzleiter", licht: ["abt.einsatzleiter", "zw.turm", "rk.steuerung"] },
    { pulse: [[17, 8], [37, 22.9], [31, 18.5], [45, 21], [34, 30]], sel: null, licht: ["g2", "abt.fahrgemeinschaft", "abt.unterkunft", "abt.lnb", "abt.lohn", "org.haende"] },
    { pulse: [[28, 8], [24, 14]], sel: "g3", licht: ["g3", "rk.vergleich", "bs.B"] },
  ];
  const SIM_KARTE = {
    frist: { pulse: [[21, 17], [28, 8]], licht: ["rk.ziel", "g3", "zug.z2"] },
    plan: { pulse: [[21, 2], [17, 8], [37, 22.9]], licht: ["abt.einsatzleiter", "g2", "abt.fahrgemeinschaft", "org.sim"] },
    abwesenheit: { pulse: [[47.5, 10], [21, 2], [34, 30], [45, 21], [37, 22.9], [31, 18.5]], licht: ["bs.B", "abt.einsatzleiter", "abt.lohn", "abt.lnb", "abt.fahrgemeinschaft", "abt.unterkunft", "g2", "g3", "zug.z1"] },
    baustelle: { pulse: [[2, 14], [11, 14], [31, 18.5], [35, 14.5]], licht: ["abt.projektmanager", "abt.verwaltung", "abt.unterkunft", "abt.material", "g1", "zug.z6"] },
    ketten: { pulse: [[31, 14], [11, 14], [35, 14.5]], licht: ["abt.fuhrpark", "abt.verwaltung", "abt.material", "q.ablaeufe"] },
    regler: { pulse: [[21, 17], [24, 14], [27, 17], [24, 20]], licht: ["rk.ziel", "rk.vergleich", "rk.steuerung", "rk.hebel", "g2", "g3", "g4", "g5"] },
    uebung: { pulse: [[24, 17]], licht: ["zw.turm", "org.sim"] },
  };
  function kartenDetail(id) {
    const K = window.PlanspielKarte;
    if (!id) return null;
    const oeffnet = (t) => `<p class="kt-oeffnet">Öffnet in der App: <b>${esc(t)}</b></p>`;
    if (id.startsWith("q.")) { const q = K.QUARTIERE.find((x) => "q." + x.id === id); return `<h3><i class="kt-farbe" style="--c:${q.c}"></i>${esc(q.t)}</h3><p class="zps-muted">Ein Quartier der App. Die Häuser darin sind die Abteilungen, die hier arbeiten.</p>${oeffnet(q.schirm)}${woher("module")}`; }
    if (id.startsWith("abl.")) { const a = id.slice(4), g = Object.entries(A.rattachement().tabelle).find(([, v]) => v.includes(a)); const m = A.ablaeufe().find((x) => x.id === a);
      return `<h3>${esc(schoen(a))}</h3><p class="zps-muted">Ablauf · sitzt unter „${esc(g ? g[0] : "—")}“ (Vorschlag, von dir zu bestätigen)${SCHUTZ[a] ? " · " + esc(SCHUTZ[a]) : ""}</p>
        <div class="zps-pfad">${m.schritte.map((st, i) => `${i ? '<span class="zps-pfeil">→</span>' : ""}<span class="zps-schritt"><b>${st.nr}. ${esc(schoen(st.f))}</b><span>${st.frist == null ? "—" : st.frist} Werktag${st.frist === 1 ? "" : "e"}</span></span>`).join("")}</div>${oeffnet("Abläufe · Mein Zwilling")}${woher("planB.ablauf")}`; }
    if (id.startsWith("rk.")) { const r = K.RK.find((x) => x.id === id) || { t: "Die Schleife", s: "Ziel → Vergleich → Steuerung → Hebel → Unternehmen → Ist" }; return `<h3>${esc(r.t)}</h3><p class="zps-muted">${esc(r.s)}</p><p>Die Schleife des Zwillings: das Ziel wird mit dem Ist der Kette verglichen, die Steuerung wählt einen Hebel aus dem Katalog, der Hebel wirkt auf das Unternehmen, die Messung bringt das neue Ist zurück.</p>${oeffnet("Regler")}${woher("planA.kreis")}`; }
    if (id.startsWith("org.")) { const o = K.ORGANE.find((x) => x.id === id); return `<h3>${esc(o.t)} ${o.an ? '<span class="zps-pille" data-ton="ok">verbunden</span>' : '<span class="zps-pille" data-ton="leer">noch nicht verbunden</span>'}</h3><p>${esc(o.s)}</p><p class="zps-klein">${esc(o.ra)}</p>${woher("organe.anschluesse")}`; }
    if (id === "zw.turm") return `<h3>Der Zwilling</h3><p>Er sieht (Sinne), schaut voraus, schlägt vor, simuliert, handelt mit Stufe und Spur, erinnert sich und spricht. Optimieren kann er nicht — das ist nicht gebaut.</p>
        <div class="kt-zeile"><span>Letzter Lauf</span><b>nicht gelesen</b></div><div class="kt-zeile"><span>Heute selbst ausgeführt</span><b>${esc(A.korrektur(12).text)}</b></div><div class="kt-zeile"><span>Ein einziger Zustand</span><b>noch nicht fertig</b></div>${oeffnet("Leitstand · Zwilling-Steuerung")}${woher("planA.kreis")}`;
    if (/^g\d$/.test(id)) { const nr = +id.slice(1); return nr === 6 ? `<h3>6. Freigegeben</h3><p class="zps-muted">Lohnbuchhaltung · nur der Fortschritt, nie ein Betrag, kein Link. Diese Woche: nicht gemessen.</p>` : GliedDetail(nr); }
    if (id.startsWith("abt.")) {
      const a = K.ABT.find((x) => "abt." + x.id === id); const b = a.bed ? A.bedingungen().find((x) => x.key === a.bed) : null;
      const ab = b ? (A.rattachement().tabelle[BED_GRUPPE[b.key]] || []) : [];
      return `<h3><i class="kt-farbe" style="--c:${K.FARBE[a.id]}"></i>${esc(a.t)}</h3>${a.gesperrt ? "" : `<p class="kt-oeffnet">Öffnet in der App: <b>${esc(a.schirm)}</b></p>`}
        <div class="zps-frage"><span>Hält</span><p>${b ? `Bedingung „${esc(b.label)}“` : esc(a.halt)}</p></div>
        ${b ? `<div class="zps-frage"><span>Offen</span><p>${b.key === "system" ? "nicht gemessen" : `${b.offen} ${esc(b.einheit)} · erfunden`}</p></div>` : ""}
        <div class="zps-frage"><span>Einträge im Katalog</span><p>${A.katalog().ladungJeProfil[a.id] || 0}</p></div>
        ${(() => { const z = K.zuhause(A), f = z.fn[a.id] || [], g = z.sig[a.id] || []; return `${f.length ? `<div class="zps-frage"><span>Funktionen hier (${f.length})</span><div class="zps-chips">${f.map((x) => `<span class="zps-chip" data-fn="${x.id}">${esc(schoen(x.id))}${x.ohne ? " <i>ohne Abteilung in der Datei</i>" : ""}</span>`).join("")}</div></div>` : ""}${g.length ? `<div class="zps-frage"><span>Signale hier (${g.length})</span><div class="zps-chips">${g.map((x) => `<span class="zps-chip" data-sig="${x}">${esc(schoen(x))}</span>`).join("")}</div></div>` : ""}`; })()}
        ${ab.length ? `<div class="zps-frage"><span>Abläufe auf dieser Linie</span><div class="zps-chips">${ab.map((x) => `<span class="zps-chip">${esc(schoen(x))}</span>`).join("")}</div></div>` : ""}
        ${a.gesperrt ? '<p class="zps-vorschlag">Lohn: sichtbar, nie simuliert, kein Link.</p>' : ""}${woher(b ? "planA.bedingung" : "planB.profil")}`;
    }
    if (id.startsWith("bs.")) { const b = id.slice(3); return `<h3>Baustelle ${b} <span class="zps-erf">erfunden</span></h3>
        <div class="zps-frage"><span>Fehlt auf dem Weg</span><p>${A.zahl(A.kette().projekte[{ A: 0, B: 1, C: 2 }[b]].luecke)} Std. · ${esc(A.welt().kw)}</p></div>
        <div class="zps-frage"><span>Status der Schichten</span><p>${b === "B" ? "zu bestätigen" : "abgedeckt"}</p></div>
        <div class="zps-frage"><span>Personen</span><p>gezählt, nie benannt</p></div>${woher("planA.glied", "je Projekt: ketteSumme().projekte")}`; }
    if (id.startsWith("zug.")) { const z = K.ZUEGE.find((x) => "zug." + x.id === id); const a = A.ablaeufe().find((x) => x.id === z.ablauf);
      return `<h3><i class="zps-punkt" data-ton="${z.ton === "ok" ? "" : z.ton}"></i> ${esc(z.text)}</h3><p class="zps-muted">Ablauf „${esc(z.ablauf)}“ · ${esc(z.grund)} · erfunden</p>
        <div class="zps-pfad">${a.schritte.map((st, i) => `${i ? '<span class="zps-pfeil">→</span>' : ""}<span class="zps-schritt"><b>${st.nr}. ${esc(schoen(st.f))}</b><span>${st.frist == null ? "—" : st.frist} Werktag${st.frist === 1 ? "" : "e"}</span></span>`).join("")}</div>${woher("ablaeufe.dossier")}`; }
    return null;
  }
  // Tout ce qui correspond à l'élément cliqué, rangé et cliquable
  function Dazu(id) {
    const K = window.PlanspielKarte, ids = K.bezug(A, id).filter((x) => x !== id);
    if (!ids.length) return "";
    const name = (x) => { if (/^g\d$/.test(x)) return `${x[1]}. ${A.glied(+x[1]).label}`; if (x.startsWith("abt.")) return (K.ABT.find((a) => "abt." + a.id === x) || {}).t;
      if (x.startsWith("abl.")) return schoen(x.slice(4)); if (x.startsWith("zug.")) return (K.ZUEGE.find((z) => "zug." + z.id === x) || {}).text; if (x.startsWith("bs.")) return "Baustelle " + x.slice(3);
      if (x.startsWith("rk.")) return (K.RK.find((r) => r.id === x) || {}).t; if (x.startsWith("org.")) return (K.ORGANE.find((o) => o.id === x) || {}).t; if (x.startsWith("q.")) return (K.QUARTIERE.find((q) => "q." + q.id === x) || {}).t; if (x === "zw.turm") return "Der Zwilling"; return null; };
    const GR = [["Glieder der Kette", (x) => /^g\d$/.test(x)], ["Abteilungen", (x) => x.startsWith("abt.")], ["Baustellen", (x) => x.startsWith("bs.")], ["Abläufe", (x) => x.startsWith("abl.")], ["Züge, die gerade fahren", (x) => x.startsWith("zug.")], ["Der Zwilling", (x) => x.startsWith("rk.") || x.startsWith("org.") || x === "zw.turm"], ["Quartier", (x) => x.startsWith("q.")]];
    return `<div class="kt-dazu"><span class="zps-plan">Alles, was dazugehört</span>${GR.map(([t, f]) => { const l = ids.filter(f).filter((x) => name(x)); return l.length ? `<div class="zps-frage"><span>${t} (${l.length})</span><div class="zps-chips">${l.map((x) => `<button class="zps-chip" data-k="${x}">${esc(name(x))}</button>`).join("")}</div></div>` : ""; }).join("")}</div>`;
  }
  function KarteSektion() {
    const K = window.PlanspielKarte;
    const mo = S.modus === "montag" && S.montag > 0 ? MONTAG_KARTE[S.montag - 1] : null;
    const sk = S.modus === "undwenn" ? SIM_KARTE[S.sim] : null;
    const licht = mo ? mo.licht : sk ? sk.licht : S.sel ? K.bezug(A, S.sel) : [];
    const pulse = mo ? mo.licht : sk ? sk.licht : S.sel ? [S.sel] : [];
    let panel;
    if (S.modus === "undwenn") { const v = sims()[S.sim]; panel = `<span class="zps-plan">Und wenn …?</span><h3>${esc(v.t)}</h3><p class="zps-klein">Simulator: ${esc(v.sim)} · schreibt nichts</p>
        <div class="zps-scroll"><table><thead><tr><th>Was</th><th>heute</th><th>simuliert</th></tr></thead><tbody>${v.zeilen.map(([a, b, c]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td><td><b>${esc(c)}</b></td></tr>`).join("")}</tbody></table></div>
        ${v.hinweis ? `<p class="zps-vorschlag">${esc(v.hinweis)}</p>` : ""}<p class="zps-klein">„simuliert“ = Beispiel der Übungswelt (erfunden).</p>
        <div class="zps-chips">${Object.entries(sims()).map(([k, x]) => `<button class="zps-chip zps-klick" data-sim="${k}" ${S.sim === k ? 'data-ton="gold"' : ""}>${esc(x.t)}</button>`).join("")}</div>
        <button class="zps-knopf" disabled>${esc(v.geste)}</button>`; }
    else if (mo && !S.sel) { const m = MONTAG[S.montag - 1]; panel = `<span class="zps-plan">Montag · Übungswelt</span><h3>${m[0]} · ${esc(m[1])}</h3><ul class="zps-mo">${m[2].map(([p, ja]) => `<li ${ja ? "data-ja" : ""}>${ja ? "" : '<span class="zps-mo-nein">noch nicht programmiert</span>'}${esc(p)}</li>`).join("")}</ul>${mo.sel ? `<div class="kt-mehr">${kartenDetail(mo.sel) || ""}</div>` : ""}`; }
    else if (sel) panel = `<div class="kt-mehr">${kartenDetail(sel) || ""}</div>${Dazu(sel)}`;
    else if (S.zoom === "schicht") panel = `<span class="zps-plan">Zoom · Schicht</span>${SchichtZoom()}`;
    else if (S.zoom === "projekt") { const p = A.kette().projekte[S.projekt]; panel = `<span class="zps-plan">Zoom · Projekt</span><div class="zps-chips">${A.kette().projekte.map((x, i) => `<button class="zps-chip zps-klick" data-projekt="${i}" ${i === S.projekt ? 'data-ton="gold"' : ""}>${esc(x.projekt.replace(" (erfunden)", ""))}</button>`).join("")}</div>
        <h3>${esc(p.projekt)}</h3>${p.glieder.map((g) => `<div class="kt-zeile"><span>${g.nr}. ${esc(A.glied(g.nr).label)}</span><b>${g.gemessen ? `${A.zahl(g.stunden)} Std.${g.verlust > 0 ? ` <small style="color:var(--tbd-gefahr)">−${A.zahl(g.verlust)}</small>` : ""}` : "nicht gemessen"}</b></div>`).join("")}
        <p class="zps-klein">LV-Hülle und „Nachweis rechtzeitig“: nicht gelesen in der Maquette.</p>${woher("planA.glied", "ketteSumme().projekte")}`; }
    else if (S.sicht === "regler") panel = `<span class="zps-plan">Sicht · Regler</span><h3>Die Stellschrauben</h3><div class="kt-zeile"><span>Frist pro Schritt</span><b>aus Fristen</b></div><div class="kt-zeile"><span>Schwelle pro Glied</span><b>aus Verlauf</b></div><div class="kt-zeile"><span>Autonomie pro Eintrag</span><b>Stufe 1–5</b></div><p class="zps-klein">Personen, Lohn, Unterschrift, Kunde, Geld, Unumkehrbares: höchstens Stufe 1. Lexoffice nie automatisch.</p>${woher("undwenn.regler")}`;
    else { const b = A.glied(A.kette().engpass); panel = `<span class="zps-plan" style="color:var(--tbd-gefahr)">Bremst am stärksten</span><h3>„${esc(b.label)}“ — ${A.zahl(b.verlust)} Std.</h3>
        <p class="zps-muted">Zwischen „Geplant“ und „Bestätigt“ fehlen ${A.zahl(b.verlust)} Std. · ${esc(A.welt().kw)}. Zu prüfen, nicht verloren (Korrektur 13).</p>
        ${b.jeProjekt.map((p) => `<div class="kt-zeile"><span>${esc(p.projekt.replace(" (erfunden)", ""))}</span><b>${A.zahl(p.verlust)} Std.</b></div>`).join("")}
        <button class="zps-knopf zps-klick" data-modus="undwenn">Und wenn …? durchspielen</button><button class="zps-knopf zps-klick" data-art="ghost" data-montag="weiter">Montagmorgen abspielen</button>
        <p class="zps-klein">Tippe auf ein Gebäude, einen Bahnhof oder einen Zug.</p>`; }
    const zeiten = MONTAG.map((m) => m[0]);
    return `<section class="kt" id="schema">
      <div class="kt-karte">
        <div class="kt-buehne">
          <div class="kt-oben"><div class="kt-seg"><button class="zps-klick" data-modus="undwenn" aria-pressed="${S.modus === "undwenn"}">Und wenn …?</button></div><div class="kt-seg"><button class="zps-klick" data-karte="netz" aria-pressed="${S.karte !== "abh"}">Netz</button><button class="zps-klick" data-karte="abh" aria-pressed="${S.karte === "abh"}">Abhängigkeiten</button></div></div>
          <div class="kt-scroll">${K.svg(A, { karte: S.karte, pulse, licht })}</div>
          <div class="kt-legende"><span><i data-ton="ok"></i>Abgedeckt</span><span><i data-ton="warn"></i>Zu bestätigen</span><span><i data-ton="gefahr"></i>Steht · bremst</span><span><i data-ton="leer"></i>Nicht gemessen</span></div>
          <div class="kt-welt">Übungswelt · erfunden</div>
        </div>
        <div class="kt-zeit">
          <button class="kt-play zps-klick" data-montag="weiter" aria-label="Montagmorgen abspielen">${S.modus === "montag" && S.montag > 0 && S.montag < MONTAG.length ? "❚❚" : "▶"}</button>
          <div class="kt-achse">${zeiten.map((z, i) => `<button class="kt-tick zps-klick" data-schritt="${i + 1}" ${S.modus === "montag" && S.montag === i + 1 ? "data-an" : S.modus === "montag" && S.montag > i ? "data-war" : ""}><i></i><span>${z}</span></button>`).join("")}</div>
          <button class="kt-play zps-klick" data-modus="jetzt" aria-label="Zurück zu jetzt">⏭</button>
        </div>
      </div>
      <aside class="kt-panel">${panel}</aside>
    </section>`;
  }

  function PlanspielSchema() {
    const w = A.welt();
    const seg = (name, wert, label, aktiv) => `<button class="zps-klick" data-${name}="${wert}" aria-pressed="${aktiv}">${label}</button>`;
    return `<div class="zps">
      <header class="zps-kopf"><div class="zps-kopf-l"><span class="zps-marke">Zwilling-Steuerung · Planspiel</span><h1>Der Zwilling, lebendig</h1>
        <div class="zps-welt"><span class="zps-pille">${esc(w.name)}</span><span>${esc(w.kw)} · Stand ${esc(w.stand)}</span></div></div>
        <div class="zps-steuer"><div class="zps-seg" role="group" aria-label="Sicht">${seg("sicht", "ausnahmen", "Ausnahmen", S.sicht === "ausnahmen")}${seg("sicht", "meinteil", "Mein Teil", S.sicht === "meinteil")}${seg("sicht", "regler", "Regler", S.sicht === "regler")}</div>
        <div class="zps-seg" role="group" aria-label="Zoom">${["unternehmen", "projekt", "profil", "schicht"].map((x) => seg("zoom", x, schoen(x), S.zoom === x)).join("")}</div></div></header>
      ${KopfKacheln()}
      ${S.sicht === "meinteil" ? `<div class="zps-chips">${Object.keys(A.profile()).map((p) => `<button class="zps-chip zps-klick" data-meinteil="${p}" ${S.profil === p ? 'data-ton="gold"' : ""}>${esc(pname(p))}</button>`).join("")}</div>` : ""}
      ${KarteSektion()}
      <p class="zps-fuss">Ein Bild, das lebt: jede Zahl kommt aus dem Zwilling (Übungswelt, erfunden), jedes Element öffnet sein Schirm in der App. Kein Name, kein Lohnbetrag.</p>
    </div>`;
  }

  // ————————————————————————————————————————————— Ereignisse
  const app = document.getElementById("app");
  function zeichne(scroll) { const y = window.scrollY; app.innerHTML = PlanspielSchema(); if (!scroll) window.scrollTo(0, y); window.PlanspielKarte.animieren(app); }
  app.addEventListener("click", (e) => {
    const kn = e.target.closest("[data-k]");
    if (kn) { const id = kn.dataset.k; S.sel = S.sel === id ? null : id; if (S.modus !== "jetzt") S.modus = "jetzt"; zeichne(); return; }
    const b = e.target.closest(".zps-klick"); if (!b) return;
    const d = b.dataset;
    if (d.ablauf && d.geh) { S.ablauf = d.ablauf; zeichne(); document.getElementById(d.geh)?.scrollIntoView({ behavior: "smooth" }); return; }
    if (d.geh) { (document.getElementById(d.geh) || document.getElementById("schema"))?.scrollIntoView({ behavior: "smooth" }); return; }
    if (d.ebene) S.ebenen[d.ebene] = !S.ebenen[d.ebene];
    if (d.karte) S.karte = d.karte;
    if (d.schicht) S.schicht[d.schicht] = !S.schicht[d.schicht];
    if (d.schritt) { S.modus = "montag"; S.montag = +d.schritt; S.sel = null; zeichne(); return; }
    if (d.modus) { S.modus = d.modus; S.sel = null; S.hell = []; if (d.modus === "montag") S.montag = 0; }
    if (d.sicht) { S.sicht = d.sicht; if (d.sicht === "meinteil") S.zoom = "profil"; }
    if (d.zoom) { S.zoom = d.zoom; S.sel = null; S.modus = "jetzt"; if (d.zoom === "profil") { S.sicht = "meinteil"; S.sel = "abt." + S.profil; } }
    if (d.glied) S.glied = +d.glied;
    if (d.bed) S.bed = S.bed === d.bed ? null : d.bed;
    if (d.projekt) S.projekt = +d.projekt;
    if (d.ablauf) S.ablauf = d.ablauf;
    if (d.sim) { S.sim = d.sim; S.sel = null; }
    if (d.netz) S.netz = d.netz;
    if (d.bereich) S.modulBereich = d.bereich;
    if (d.meinteil) { S.profil = d.meinteil; S.sel = "abt." + d.meinteil; S.modus = "jetzt"; S.hell = ["p" + d.meinteil, ...Object.entries(GLIED_PROFIL).filter(([, v]) => v.includes(d.meinteil)).map(([k]) => "g" + k), ...A.bedingungen().filter((x) => x.profil === d.meinteil).map((x) => "b" + x.key)]; }
    if (d.profil) S.hell = ["p" + d.profil];
    if (d.ding) { const i = +d.ding; S.ding = S.ding === i ? null : i; S.hell = S.ding == null ? [] : DINGE[i][3]; }
    if (d.bestaetige) { if (S.bestaetigt[d.bestaetige]) delete S.bestaetigt[d.bestaetige]; else S.bestaetigt[d.bestaetige] = true; try { localStorage.setItem("zps-bestaetigt", JSON.stringify(S.bestaetigt)); } catch {} }
    if (d.montag) { S.modus = "montag"; S.sel = null; }
    if (d.montag) S.montag = S.montag >= MONTAG.length ? 0 : S.montag + 1;
    zeichne();
  });
  app.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.closest("[data-k]")) { e.preventDefault(); e.target.closest("[data-k]").dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
  try { S.bestaetigt = JSON.parse(localStorage.getItem("zps-bestaetigt") || "{}") || {}; } catch {}
  A.laden().then(() => zeichne(true)).catch((err) => { app.textContent = "Daten konnten nicht geladen werden: " + err.message; });
})();
