// Planspiel 1215 · la page : le schéma seul, sa bascule Netz / Abhängigkeiten, la ligne du temps et le panneau
// « Alles, was dazugehört » (ce qui correspond + l'écran existant qui s'ouvre). Aucune donnée calculée ici.
(() => {
  const A = window.PlanspielAdapter, Z = () => window.PlanspielZwilling;
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const schoen = (id) => { const s = String(id).replace(/_/g, " "); return s.charAt(0).toUpperCase() + s.slice(1); };
  const S = { ansicht: "netz", sel: null, zeitart: "nachmittag", schritt: -1, spielt: false };
  let app, timer = null;

  // ---------- Noms ----------
  function name(id) {
    const z = Z(), m = z.modell();
    if (/^g\d$/.test(id)) { const g = A.glied(+id[1]); return `${g.nr} · ${g.label}`; }
    if (id.startsWith("bed.")) return z.BNAME[id.slice(4)];
    if (id.startsWith("fn.")) return z.FNAME[id.slice(3)];
    if (id.startsWith("abl.")) return schoen(id.slice(4));
    if (id.startsWith("bs.")) return `Baustelle ${id.slice(3)} (erfunden)`;
    if (id.startsWith("prof.")) return A.profile()[id.slice(5)];
    if (id.startsWith("org.")) return (z.ORGANE.find((o) => o.id === id) || {}).t;
    return { "rk.ziel": "Ziel", "rk.vergleich": "Vergleich", "rk.zwilling": "Der Zwilling", "rk.hebel": "Hebel", "rk.beobachter": "Beobachter", "rk.stoerung": "Störungen", "rk.ist": "Ist", "sig.ohne": "Signale ohne Funktion" }[id] || id;
  }
  const ART = [["Glieder der Kette", /^g\d$/], ["Bedingungen", /^bed\./], ["Abteilungen", /^prof\./], ["Funktionen", /^fn\./], ["Abläufe", /^abl\./], ["Baustellen", /^bs\./], ["Regelkreis", /^rk\./], ["Organe", /^org\./]];
  const lohnId = (id) => ["g6", "fn.personal_lohn", "prof.lohn", "abl.monatsabschluss_lohn", "abl.vorschuss"].includes(id);
  const chip = (id) => lohnId(id) ? `<span class="zw-chip lohn" title="Lohn bleibt außen">${esc(name(id))}</span>` : `<button class="zw-chip" data-k="${id}">${esc(name(id))}</button>`;

  // ---------- Panneau ----------
  function inhalt(id) {
    const z = Z(), m = z.modell(), mo = A.motor(id) || {};
    let art = "", zust = "", fakten = [];
    if (/^g\d$/.test(id)) {
      const g = A.glied(+id[1]), zs = z.zustandGlied(g, m.k.engpass); art = "Glied der Kette der Stunde"; zust = zs;
      fakten.push(["Ist", g.gemessen ? `${A.zahl(g.stunden)} Std.` : "nicht gemessen"], ["Verlust zum Glied davor", g.gemessen ? `${A.zahl(g.verlust)} Std.` : "nicht gemessen"], ["Hält", A.profile()[g.profil]], ["Quelle", g.quelle || "nicht gelesen"]);
      if (g.nr === m.k.engpass) fakten.push(["Hinweis", "Engpass der Woche · 61 Std. zu prüfen (Korrektur 13)"]);
      const jp = m.baustellen.map((b) => { const q = b.glieder.find((x) => x.nr === g.nr); return q && q.verlust > 0 ? `${b.id.slice(3)}: ${A.zahl(q.verlust)} Std.` : null; }).filter(Boolean);
      if (jp.length) fakten.push(["Verlust je Baustelle", jp.join(" · ")]);
    } else if (id.startsWith("bed.")) {
      const b = m.bed.find((x) => "bed." + x.key === id), nr = z.BED_GLIED(b); art = "Bedingung · nächste 28 Tage"; zust = z.zustandBed(b);
      fakten.push(["Offen", b.key === "system" ? "keine Regel (nur unter q1_konzept)" : `${b.offen} ${b.key === "kraftstoff" ? "Fälle (nicht in Std.)" : "Fälle"}`], ["Gebundene Std.", b.stundenText || "nicht gemessen"], ["Hält fest", nr ? `Glied ${nr} · ${A.glied(nr).label}` : "kein Glied zugeordnet"], ["Regeln des Kompass", b.regeln.length ? b.regeln.map(schoen).join(" · ") : "keine"], ["Hält", A.profile()[b.profil]]);
    } else if (id.startsWith("fn.")) {
      const f = id.slice(3), sig = m.sigJe[f] || [], p = m.fAbt[f]; art = "Funktion im Netz";
      fakten.push(["Abteilung", p ? A.profile()[p] : "ohne Abteilung (siehe Abweichungen)"], ["Signale, die hier ankommen", sig.length ? sig.map((x) => schoen(x.typ)).join(" · ") : "keine"], ["Abläufe, die hier durchgehen", String(m.abl.filter((a) => a.seq.includes(f)).length)]);
    } else if (id.startsWith("abl.")) {
      const a = m.abl.find((x) => "abl." + x.id === id), roh = A.ablaeufe().find((x) => x.id === a.id); art = "Ablauf · Weg von Funktion zu Funktion";
      fakten.push(["Schritte", roh.schritte.map((s) => `${s.nr}. ${z.FNAME[s.f] || s.f} (${s.frist} Tag${s.frist === 1 ? "" : "e"})`).join(" → ")], ["Gehört zu", a.ziel.length ? a.ziel.map(name).join(" · ") : "noch nicht zugeordnet"], ["Zuordnung", "Vorschlag Konzept §5 — von der Inhaberin zu bestätigen"]);
    } else if (id.startsWith("bs.")) {
      const b = m.baustellen.find((x) => x.id === id); art = "Baustelle · Übungswelt (erfunden)"; zust = b.luecke > 0 ? "zb" : "ok";
      fakten.push(["Lücke", `${A.zahl(b.luecke)} Std.`], ["Engpass", `Glied ${b.engpass}`], ["Verlust je Glied", b.glieder.filter((q) => q.verlust > 0).map((q) => `${q.nr}: ${A.zahl(q.verlust)}`).join(" · ") + " Std."]);
    } else if (id.startsWith("prof.")) {
      art = "Abteilung · Profil der App"; fakten.push(["Farbe", "eigene Farbe auf Kette, Bedingungen und Funktionen"]);
    } else if (id.startsWith("org.")) {
      const o = z.ORGANE.find((x) => x.id === id); art = o.an ? "Organ · verbunden" : "Organ · noch nicht verbunden (gestrichelt)"; fakten.push(["Enthält", o.s]);
    } else if (id === "rk.hebel") { art = "Regelkreis"; fakten.push(["Katalog", "1535 Zeilen, je Profil verteilt"], ["Handlungsketten", A.ketten().map((k) => schoen(k.code)).join(" · ")], ["Netz", "Stufe 1: der Zwilling schlägt vor, ein Mensch sagt Ja"]); }
    else if (id === "sig.ohne") { art = "Signale ohne Funktion"; fakten.push(["Typen", (m.sigJe.ohne || []).map((x) => schoen(x.typ)).join(" · ")]); }
    else art = "Regelkreis";

    const rel = [...z.bezug(id)].filter((x) => x !== id && x !== "rk.ist");
    const gruppen = ART.map(([t, re]) => { const l = rel.filter((x) => re.test(x)); return l.length ? `<div class="zw-gruppe"><h4>${t} <span>${l.length}</span></h4><div class="zw-chips">${l.map(chip).join("")}</div></div>` : ""; }).join("");
    const oeffnet = mo.lohn || !mo.schirm
      ? `<div class="zw-oeffnet lohn"><b>${esc(mo.hinweis || "Kein Link.")}</b></div>`
      : `<div class="zw-oeffnet"><span class="zw-label">Öffnet in der App</span><b>${esc(mo.schirm)}</b><code>${esc(mo.route)}</code><code>${esc(mo.komponente)}</code>${mo.rollen ? `<span class="zw-klein-h">für: ${esc(mo.rollen)}</span>` : ""}${mo.modul ? `<span class="zw-klein-h">Modul: ${esc(mo.modul)}</span>` : ""}</div>`;
    return `<div class="zw-p-kopf"><div><span class="zw-label">${esc(art)}</span><h3>${esc(name(id))}</h3></div><button class="zw-zu" data-zu aria-label="Schließen">×</button></div>
${zust ? `<span class="zw-pille z-${zust}">${z.ZTEXT[zust]}</span>` : ""}
<dl class="zw-fakten">${fakten.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl>
${oeffnet}
<div class="zw-motor"><span class="zw-label">Rechnet</span><code>${esc(mo.datei || "—")}</code><span>${esc(mo.funktion || "")}</span></div>
<div class="zw-dazu"><span class="zw-label">Alles, was dazugehört · leuchtet im Schema</span>${gruppen || '<p class="zw-klein-h">Nichts weiter.</p>'}</div>`;
  }

  // ---------- Ligne du temps ----------
  function zeitZustand() {
    if (S.schritt < 0) return null;
    const sch = Z().ZEITEN[S.zeitart].schritte, zustand = {};
    for (let i = 0; i <= S.schritt; i += 1) Object.assign(zustand, sch[i].zustand || {});
    return { licht: sch[S.schritt].licht, zustand };
  }
  function Zeitleiste() {
    const z = Z().ZEITEN[S.zeitart], n = z.schritte.length, akt = z.schritte[S.schritt];
    return `<section class="zw-zeit" aria-label="Zeitleiste">
<div class="zw-zeit-kopf"><div class="zw-seg" role="group" aria-label="Zeitraum">${Object.entries(Z().ZEITEN).map(([k, v]) => `<button data-zeitart="${k}" aria-pressed="${S.zeitart === k}">${esc(v.titel)}</button>`).join("")}</div>
<button class="zw-spiel" data-spiel aria-pressed="${S.spielt}">${S.spielt ? "Anhalten" : "Abspielen"}</button><span class="zw-erf">Übungswelt · erfunden</span></div>
<div class="zw-spur"><input type="range" min="-1" max="${n - 1}" step="1" value="${S.schritt}" data-regler aria-label="Zeit" aria-valuetext="${akt ? akt.t : "jetzt"}">
<div class="zw-ticks">${z.schritte.map((s, i) => `<button data-schritt="${i}" class="${i === S.schritt ? "an" : i < S.schritt ? "war" : ""}" style="left:${((i + 1) / n) * 100}%">${s.t}</button>`).join("")}</div></div>
<p class="zw-zeit-text" aria-live="polite">${akt ? `<b>${akt.t}</b> ${esc(akt.text)}` : "Ziehen oder Abspielen: der Zwilling zeigt, was in dieser Stunde wo geschieht."}</p></section>`;
  }

  // ---------- Page ----------
  function zeichne() {
    const z = Z(), k = A.kette(), zt = zeitZustand();
    const bedOffen = A.bedingungen().reduce((a, b) => a + (b.key === "kraftstoff" ? 0 : b.offen), 0);
    const prof = Object.entries(A.profile());
    app.innerHTML = `<div class="zw">
<header class="zw-kopf"><div><span class="zw-label">Digitaler Zwilling · Planspiel</span><h1>Der Zwilling, lebendig</h1>
<p>Alles, was der Zwilling heute kann, auf einem Netz. Ein Klick auf einen Punkt zeigt alles, was dazugehört, und welches Fenster der App sich öffnet.</p></div>
<div class="zw-kz"><div><span>Lücke</span><b>${A.zahl(k.luecke)} Std.</b></div><div><span>Engpass</span><b>Glied ${k.engpass} · ${esc(A.glied(k.engpass).label)}</b></div><div><span>Bedingungen offen</span><b>${bedOffen} Fälle · Kraftstoff ${(A.bedingungen().find((b) => b.key === "kraftstoff") || {}).offen}</b></div></div></header>
<div class="zw-steuer"><div class="zw-seg" role="group" aria-label="Ansicht"><button data-ansicht="netz" aria-pressed="${S.ansicht === "netz"}">Netz</button><button data-ansicht="abh" aria-pressed="${S.ansicht === "abh"}">Abhängigkeiten</button></div>
<ul class="zw-legende" aria-label="Zustände"><li class="z-ok">gedeckt</li><li class="z-zb">zu bestätigen</li><li class="z-eng">Engpass</li><li class="z-nm">nicht gemessen</li><li class="z-blau">geschätzt / Störung</li></ul></div>
<div class="zw-buehne"><div class="zw-scroll" tabindex="0" aria-label="Schema, seitlich verschiebbar">${z.svg({ ansicht: S.ansicht, sel: S.sel, zeit: zt })}</div><p class="zw-wisch">← seitlich wischen →</p></div>
${Zeitleiste()}
<section class="zw-abt" aria-label="Abteilungen"><span class="zw-label">Abteilungen · ein Klick zeigt ihren Teil</span><div class="zw-chips">${prof.map(([p, t]) => p === "lohn" ? `<span class="zw-chip lohn" style="--c:var(--abt-${p})">${esc(t)}</span>` : `<button class="zw-chip farbig${S.sel === "prof." + p ? " gewaehlt" : ""}" data-k="prof.${p}" style="--c:var(--abt-${p})">${esc(t)}</button>`).join("")}</div></section>
<footer class="zw-fuss"><span>Zahlen: ${esc(A.welt().name)}, ${esc(A.welt().kw)}, gerechnet mit stundenKette.js · ketteSumme.</span><span>Im Code: ${A.zaehler().module ? A.zaehler().module.ist : 72} Module · ${A.schalter().gesamt} Schalter <em>(Konzept: 73 / 1017)</em></span><span>Lohn bleibt außen: grau, ohne Link. Personen werden gezählt, nie genannt.</span></footer>
<aside class="zw-panel${S.sel ? " offen" : ""}" aria-live="polite" aria-label="Alles, was dazugehört">${S.sel ? inhalt(S.sel) : ""}</aside></div>`;
  }

  function spielen() {
    clearInterval(timer); timer = null;
    if (!S.spielt) return;
    timer = setInterval(() => { const n = Z().ZEITEN[S.zeitart].schritte.length; S.schritt = S.schritt + 1 >= n ? -1 : S.schritt + 1; if (S.schritt === -1) { S.spielt = false; spielen(); } zeichne(); }, 2600);
  }

  function klick(e) {
    const t = e.target.closest("[data-k],[data-ansicht],[data-zeitart],[data-schritt],[data-spiel],[data-zu]");
    if (!t || !app.contains(t)) return;
    if (t.dataset.zu !== undefined) S.sel = null;
    else if (t.dataset.ansicht) S.ansicht = t.dataset.ansicht;
    else if (t.dataset.zeitart) { S.zeitart = t.dataset.zeitart; S.schritt = 0; S.sel = null; }
    else if (t.dataset.schritt) { S.schritt = +t.dataset.schritt; S.sel = null; }
    else if (t.dataset.spiel !== undefined) { S.spielt = !S.spielt; if (S.spielt) { S.sel = null; if (S.schritt < 0) S.schritt = 0; } spielen(); }
    else if (t.dataset.k) { S.sel = S.sel === t.dataset.k ? null : t.dataset.k; if (S.sel) { S.spielt = false; spielen(); S.schritt = -1; } }
    zeichne();
    if (t.dataset.k && S.sel) { const f = app.querySelector(`svg [data-k="${CSS.escape(S.sel)}"]`); if (f && f.focus) f.focus({ preventScroll: true }); }
  }

  async function start() {
    app = document.getElementById("app");
    await A.laden();
    zeichne();
    app.addEventListener("click", klick);
    app.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.matches("g[data-k],path[data-k]")) { e.preventDefault(); klick(e); } if (e.key === "Escape" && S.sel) { S.sel = null; zeichne(); } });
    app.addEventListener("input", (e) => { if (e.target.matches("[data-regler]")) { S.schritt = +e.target.value; S.sel = null; S.spielt = false; spielen(); zeichne(); const r = app.querySelector("[data-regler]"); if (r) r.focus(); } });
  }
  start();
})();
