// ============================================================
//  Planspiel · TEMPO 1222 (clé planspiel:tempo_1222) — les quatre vitesses, la boucle du mois et le curseur de temps, dans la ville.
//  Données : PL_APP.tempo (accesseur non énumérable, host/tempo1222.js, lecteur pur lesen/tempo1222.js) — les chaînes du Leitstand.
//  Le panneau « Zeit und Tempo » (PL_SEITE.frage("tempo"), ouvert par la barre du temps, la fiche « Zeit » et le « Regler ») :
//   · la frise des semaines : 12 en arrière, 4 en avant ; toucher une semaine déplace le Zeitregler de la ville (lecture seule) ;
//   · « Verlauf » (audit du Chef §3 bis) : les faits de la semaine rejoués à l'heure où l'app les a reçus. L'heure rejouée reste visible
//     en haut du panneau ; lecture, pause, pas suivant, vitesse, retour au direct ; début et fin écrits ; une répétition s'annonce.
//     Sur la carte : des points CREUX. Les chiffres des gares restent ceux du direct. Panneau fermé : la relecture se termine ;
//   · une semaine close : ce qu'on pouvait attendre avant elle, contre ce qui est arrivé ; à venir : la fourchette attendue ;
//   · les quatre vitesses, l'une sous l'autre : le Soll descend, chaque vitesse dit son Ist, son levier et ce qui manque ;
//   · la boucle du mois : prévision contre réel, et le Soll proposé — « Übernehmen » en deux touches, « Jetzt » et Leitung seulement.
//  Clé AUS : PL_APP n'a pas de champ « tempo » → chaque enveloppe rend la fonction d'hier.
// ============================================================
(() => {
  const PL = window.PL;
  if (!PL || !PL.app) return;
  const esc = PL.esc, NG = "nicht gelesen";
  const da = () => { const a = window.PL_APP; return !!a && typeof a === "object" && "tempo" in a; };
  const M = () => { if (!da()) return null; let v = null; try { v = window.PL_APP.tempo; } catch (e) { v = null; } return v && typeof v === "object" ? v : null; };
  const zahl = (n) => (n == null ? "—" : PL.zahl(n)), std = (n) => (n == null ? NG : `${PL.zahl(n)} Std.`);
  const pz = (a) => (a == null ? NG : `${PL.zahl(Math.round(a * 1000) / 10)} %`);
  const proz = (n, max) => (n == null || !(max > 0) ? 0 : Math.max(0, Math.min(100, Math.round((n / max) * 1000) / 10)));
  const ruhig = () => { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return true; } };
  const WTAG = { Mo: "Montag", Di: "Dienstag", Mi: "Mittwoch", Do: "Donnerstag", Fr: "Freitag", Sa: "Samstag", So: "Sonntag" };
  const ZZ = { haelt: ["✓", "hält das Soll"], unter: ["!", "unter dem Soll"], offen: ["○", NG] };

  let FRAGT = false, MELDUNG = null, OFFEN = null;   // la proposition attend un « Ja » ; la réponse du serveur ; la vitesse dépliée

  function stil() {
    const w = window.PL_WURZEL; if (!w || !w.querySelector || w.querySelector("style[data-pl-tempo]")) return;
    const s = document.createElement("style"); s.setAttribute("data-pl-tempo", "1");
    s.textContent = (".pl-tp{display:grid;gap:1rem}.pl-tp section{display:grid;gap:.5rem;min-width:0}.pl-tp .pl-h4{margin:0}.pl-tp p.pl-satz,.pl-tp p.pl-hinweis,.pl-tp p.pl-quelle,.pl-tp p{margin:0}.pl-tp p.pl-satz{font-size:.875rem;line-height:1.45}"
      + ".pl-tp-band{display:grid;grid-template-columns:repeat(17,minmax(0,1fr));gap:.125rem;align-items:end;height:6.5rem}"
      + ".pl-tp-w{display:grid;grid-template-rows:minmax(0,1fr) 1.25rem;align-items:end;height:100%;min-width:0;min-height:0;padding:0;border:0;border-radius:.375rem;background:transparent;color:inherit;font:inherit;cursor:pointer}"
      + ".pl-tp-w:hover{background:var(--flaeche-hoch)}.pl-tp-w[aria-pressed=true]{background:var(--akzent-weich);box-shadow:inset 0 0 0 1px var(--akzent)}.pl-tp-w:focus-visible,.pl-tp-t:focus-visible{outline:.125rem solid var(--akzent);outline-offset:.0625rem}"
      + ".pl-tp-s{position:relative;display:block;width:70%;margin:0 auto;border:1px solid var(--linie);border-bottom:0;border-radius:.1875rem .1875rem 0 0;background:var(--flaeche-hoch)}.pl-tp-s i{position:absolute;left:0;right:0;bottom:0;background:var(--st-ok);border-radius:.125rem .125rem 0 0}"
      + ".pl-tp-w[data-art=vorschau] .pl-tp-s{border-style:dashed;background:transparent}.pl-tp-w[data-art=vorschau] .pl-tp-s i,.pl-tp-w[data-art=jetzt] .pl-tp-s i{background:var(--st-info)}.pl-tp-w[data-urteil=unter] .pl-tp-s i{background:var(--st-warn)}"
      + ".pl-tp-w small{font-size:.6875rem;line-height:1.25rem;text-align:center;color:var(--tx-muted)}.pl-tp-w[data-leer] .pl-tp-s{height:.25rem;border:0;background:var(--linie)}"
      + ".pl-tp-legende{display:flex;flex-wrap:wrap;gap:.25rem .875rem;font-size:.75rem;color:var(--tx-muted)}.pl-tp-legende i{display:inline-block;width:.625rem;height:.625rem;margin-right:.3125rem;border-radius:.125rem;vertical-align:-.0625rem}"
      + ".pl-tp-tage{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:.25rem}.pl-tp-t{display:grid;justify-items:center;min-height:2.75rem;padding:.25rem 0;border:1px solid var(--linie);border-radius:.625rem;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:.8125rem;font-weight:700;cursor:pointer}"
      + ".pl-tp-t small{font-size:.6875rem;font-weight:500;color:var(--tx-muted)}.pl-tp-t[aria-pressed=true]{background:var(--akzent-weich);border-color:var(--akzent)}"
      + ".pl-tp-g{display:grid;grid-template-columns:minmax(5.75rem,auto) minmax(0,1fr) auto;gap:.25rem .625rem;align-items:center;font-size:.8125rem}.pl-tp-g b{font-weight:600}.pl-tp-g em{font-style:normal;font-variant-numeric:tabular-nums;text-align:right}"
      + ".pl-tp-l{position:relative;height:.625rem;border-radius:999rem;background:var(--flaeche-hoch);box-shadow:inset 0 0 0 1px var(--linie)}.pl-tp-l i{position:absolute;left:0;top:0;bottom:0;border-radius:999rem;background:var(--st-ok);transition:width .4s ease}.pl-tp-l i[data-z=unter]{background:var(--st-warn)}.pl-tp-l u{position:absolute;top:-.1875rem;bottom:-.1875rem;width:.125rem;background:var(--tinte)}"
      + ".pl-tp-v{display:grid;gap:.375rem;padding:.75rem;border:1px solid var(--linie);border-left:.25rem solid var(--linie);border-radius:.75rem;background:var(--flaeche)}.pl-tp-v[data-z=haelt]{border-left-color:var(--st-ok)}.pl-tp-v[data-z=unter]{border-left-color:var(--st-warn)}"
      + ".pl-tp-v header{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:.125rem .75rem}.pl-tp-v header b{font-size:.9375rem;font-weight:800}.pl-tp-v header span{font-size:.8125rem;font-weight:700}.pl-tp-v[data-z=haelt] header span{color:var(--st-ok)}.pl-tp-v[data-z=unter] header span{color:var(--st-warn)}"
      + ".pl-tp-v p{font-size:.8125rem;line-height:1.4}.pl-tp-pfeil{justify-self:center;margin:-.625rem 0;font-size:1rem;line-height:1;color:var(--tx-muted)}.pl-tp-kn{display:flex;flex-wrap:wrap;gap:.5rem}.pl-tp-kn .pl-kn{min-height:2.75rem}.pl-tp-ruf{padding:.75rem;border-radius:.75rem;border:1px solid var(--akzent);background:var(--akzent-weich);display:grid;gap:.5rem}"
      + ".pl-tp-li{list-style:none;margin:0;padding:0 0 0 .75rem;border-left:1px solid var(--linie);font-size:.8125rem}.pl-tp-li li{padding:.25rem 0}.pl-tp-li small{display:block;color:var(--tx-muted)}"
      + ".pl-tp-uhr{position:sticky;top:0;z-index:2;align-self:start;display:flex;flex-wrap:wrap;align-items:baseline;gap:.125rem .75rem;padding:.625rem .75rem;border:1px solid var(--st-info);border-radius:.75rem;background:var(--flaeche-hoch)}.pl-tp-uhr[hidden]{display:none}.pl-tp-uhr span{font-size:.8125rem;font-weight:700}.pl-tp-uhr b{font-size:1.125rem;font-variant-numeric:tabular-nums}.pl-tp-uhr small{font-size:.75rem;color:var(--tx-muted)}"
      + ".pl-tp-strecke{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:.5rem;align-items:center}.pl-tp-strecke small{font-size:.75rem;color:var(--tx-muted);font-variant-numeric:tabular-nums}.pl-tp-l i[data-z=verlauf]{background:var(--st-info);transition:none}.pl-tp [data-tp-live],.pl-tp [data-tp-stunden],.pl-tp [data-tp-knoepfe]{display:grid;gap:.5rem}.pl-tp-fakten time{color:var(--tx-muted);font-variant-numeric:tabular-nums}.pl-tp-li small.pl-tp-korr{color:var(--st-warn)}"
      + ".pl-tp-tempo{align-items:center;font-size:.8125rem}.pl-tp-kn .pl-kn[aria-pressed=true]{background:var(--akzent-weich);border-color:var(--akzent)}.pl-tp-kn .pl-kn[aria-pressed=true]::before{content:\"✓\";margin-right:.375rem}.pl-tp-kn .pl-kn:disabled{opacity:.5}"
      + "@media (prefers-reduced-motion:reduce){.pl-tp-l i{transition:none}}@media (max-width:47.5rem){.pl-tp-w small[data-g]{visibility:hidden}}").replace(/(^|[{},])\.pl-tp/g, "$1.ps1215 .pl-tp");   // la feuille de la ville est préfixée : même force, plus un cran
    w.appendChild(s);
  }

  // ---------- la frise des semaines ----------
  const URTEIL = { unter: "weniger als erwartet", ueber: "mehr als erwartet", wie_erwartet: "wie erwartet" };
  function wocheText(w) {
    const kopf = `${w.kw || "Woche"} ab ${w.datum}`;
    if (!w.gelesen) return `${kopf}: ${NG}.`;
    if (w.art === "vergangenheit") return `${kopf}: ${std(w.ist)} von ${std(w.auftrag)} angekommen${w.erwartet ? `; erwartet waren ${zahl(w.erwartet.tief)} bis ${zahl(w.erwartet.hoch)} Std.${w.urteil ? ` — ${URTEIL[w.urteil]}` : ""}` : "; für eine Erwartung gab es davor zu wenige Wochen"}.`;
    return `${kopf}: ${std(w.auftrag)} im Plan, ${std(w.bestaetigt)} bestätigt${w.erwartet ? `; geschätzt kommen ${zahl(w.erwartet.tief)} bis ${zahl(w.erwartet.hoch)} Std. an (aus ${w.erwartet.wochen} abgeschlossenen Wochen)` : "; für eine Schätzung gibt es zu wenige abgeschlossene Wochen"}.`;
  }
  function bandHtml(m) {
    const B = m.band; if (!B || !B.wochen.length) return `<section><h4 class="pl-h4">Wochen</h4><p class="pl-satz">${NG}.</p></section>`;
    const wahl = B.wochen.find((w) => w.gewaehlt) || null;
    const stab = (w) => { const leer = !w.gelesen || w.auftrag == null, voll = w.art === "vergangenheit" ? w.ist : w.bestaetigt;
      return `<button type="button" class="pl-tp-w" data-tp-woche="${esc(w.wert)}" data-art="${esc(w.art)}"${w.urteil ? ` data-urteil="${esc(w.urteil)}"` : ""}${leer ? " data-leer" : ""} aria-pressed="${w.gewaehlt}" aria-label="${esc(wocheText(w))}" title="${esc(wocheText(w))}"${m.mitZeit ? "" : " disabled"}><span class="pl-tp-s" ${leer ? "" : `style="height:${Math.max(4, proz(w.auftrag, B.max))}%"`}>${leer ? "" : `<i style="height:${proz(voll, w.auftrag)}%"></i>`}</span><small${w.n % 2 ? ' data-g=""' : ""}>${esc(w.n === 0 ? "jetzt" : String(w.kw || "").replace(/^KW\s*/, ""))}</small></button>`; };
    return `<section><h4 class="pl-h4">Wochen zurück und voraus</h4><div class="pl-tp-band" role="group" aria-label="Woche wählen"${B.wochen.length < 17 ? ` style="grid-template-columns:repeat(${B.wochen.length},minmax(0,1fr))"` : ""}>${B.wochen.map(stab).join("")}</div>`
      + `<div class="pl-tp-legende"><span><i style="background:var(--st-ok)"></i>angekommen${B.bisLabel ? ` (bis „${esc(B.bisLabel)}“)` : ""}</span><span><i style="background:var(--st-warn)"></i>weniger als erwartet</span><span><i style="background:var(--st-info)"></i>bestätigt</span></div>`
      + `${wahl ? `<p class="pl-satz" role="status" aria-live="polite">${esc(wocheText(wahl))}</p>` : ""}${m.verlaufGelesen ? "" : `<p class="pl-hinweis">Der Verlauf der Wochen: ${NG}.</p>`}${m.mitZeit ? "" : `<p class="pl-hinweis">Der Zeitregler der Stadt ist ausgeschaltet: nur diese Woche.</p>`}</section>`;
  }

  // ---------- « Verlauf » : les faits rejoués à leur heure ----------
  const VL = () => { try { return da() ? window.PL_APP.tempoVerlauf || null : null; } catch (e) { return null; } };
  const BEREICH = { personal: ["Personal und Schichten", "#7FF0B4"], material: ["Material", "#F2C45A"], fahrzeuge: ["Fahrzeuge und Kraftstoff", "#FF9A5A"], unterkunft: ["Unterkunft", "#D6A0FF"], fristen: ["Fristen und Dokumente", "#FF7A8A"], freigaben: ["Freigaben", "#5FA8FF"], auftraege: ["Aufgaben und Nachrichten", "#9FEAFF"], projekte: ["Projekte", "#C9E27A"], autopilot: ["Autopilot", "#F4F7FA"] };
  const ortName = (b) => { const o = PL.flussOrt ? PL.flussOrt(b) : null, i = o && PL.info ? PL.info(o) : null; return i && i.name ? i.name : b === "@netz" ? "Netz" : b === "@haende" ? "Hände" : ""; };
  const zeitVon = (t) => { try { return new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(t)); } catch (e) { return ""; } };
  const faktHtml = (f) => { const a = ortName(f.von), b = ortName(f.nach); return `<li><time>${esc(zeitVon(f.t))}</time> <b>${esc(f.wort)}</b><small>${esc(`${(BEREICH[f.bereich] || ["Weiteres"])[0]}${a && b ? ` · ${a} → ${b}` : ""}`)}</small>${f.korrektur ? `<small class="pl-tp-korr">↺ ${esc(f.korrekturText)}</small>` : ""}</li>`; };
  /** L'heure rejouée, collée en haut du panneau tant que la relecture est ouverte. */
  const uhrInnen = (s) => `<span>↶ Verlauf · ${esc(s.titel)}</span><b>${esc(s.uhr || "")}</b><small>${esc(s.fertig ? "Ende erreicht" : s.laeuft ? `1 Sekunde = ${(s.tempi.find((x) => x.min === s.min) || {}).wort}` : "angehalten")}</small>`;
  function liveHtml(s) {
    return `<div class="pl-tp-strecke"><small>${esc(zeitVon(s.von))}</small><span class="pl-tp-l"><i data-z="verlauf" style="width:${Math.round(s.anteil * 1000) / 10}%"></i></span><small>${esc(zeitVon(s.bis - (s.bis % 86400000 ? 0 : 60000)))}</small></div>`
      + `<p class="pl-satz">${esc(`${s.n} von ${s.gesamt} ${s.gesamt === 1 ? "Ereignis" : "Ereignissen"}${s.runde > 1 ? ` · Wiederholung ${s.runde}: das lief gerade schon einmal` : ""}`)}</p>`
      + `${s.zuletzt.length ? `<ul class="pl-tp-li pl-tp-fakten">${s.zuletzt.map(faktHtml).join("")}</ul>` : ""}`;
  }
  function stundenHtml(m, iso) {
    const S = m.spiel; if (!S) return `<p class="pl-hinweis">Stunden dieser Woche: ${NG}.</p>`; if (S.leer) return `<p class="pl-hinweis">In dieser Woche steht keine Schicht im Plan.</p>`;
    const t = S.tage.find((x) => x.iso === iso) || S.tage.find((x) => x.iso === m.tag) || S.tage[0], voll = Math.max(...S.tage.map((x) => x.bisher[1] || 0));
    const zeile = (g) => { const v = t.bisher[g.nr], neu = t.je[g.nr]; return `<b>${esc(g.label)}</b><span class="pl-tp-l"><i style="width:${proz(v, voll)}%"></i></span><em>${v == null ? (g.gelesen ? "kommt noch" : NG) : `${zahl(v)} Std.${neu ? ` <small>+${zahl(neu)}</small>` : ""}`}</em>`; };
    return `<p class="pl-satz">${esc(`Stunden seit Montag bis ${WTAG[t.wt]}, ${t.datum}${t.stand === "heute" ? " (heute)" : t.stand === "kommt" ? " (kommt noch)" : ""}`)}</p><div class="pl-tp-g">${S.glieder.map(zeile).join("")}</div><p class="pl-hinweis">${esc(S.satz)}</p>`;
  }
  const knoepfe = (s) => (s.gesamt ? `<div class="pl-tp-kn"><button type="button" class="pl-kn haupt" data-tp-spiel="${s.laeuft ? "halt" : ruhig() ? "schritt" : "los"}">${s.laeuft ? "❚❚ Anhalten" : ruhig() ? "Nächstes Ereignis" : s.fertig ? "↻ Wiederholen" : s.an ? "▶ Weiter" : "▶ Abspielen"}</button>${ruhig() ? "" : `<button type="button" class="pl-kn leise" data-tp-spiel="schritt"${s.fertig ? " disabled" : ""}>Nächstes Ereignis</button>`}${s.an ? `<button type="button" class="pl-kn leise" data-tp-spiel="ende">Zurück zu Jetzt</button>` : ""}</div>`
    + (ruhig() ? "" : `<div class="pl-tp-kn pl-tp-tempo" role="group" aria-label="Geschwindigkeit: so viel Zeit vergeht je Sekunde"><span>1 Sekunde =</span>${s.tempi.map((x) => `<button type="button" class="pl-kn klein" data-tp-tempo="${x.min}" aria-pressed="${x.min === s.min}">${esc(x.wort)}</button>`).join("")}</div>`) : "");
  function verlaufHtml(m, s) {
    const T = m.spiel && !m.spiel.leer ? m.spiel.tage : null, nJe = (iso) => { const d = s.tage.find((x) => x.iso === iso); return s.gelesen && d ? d.n : null; };
    const iso = s.tag || (s.an && s.letzter ? s.letzter.iso : m.tag), WTK = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"], L = T || s.tage.map((d, i) => ({ iso: d.iso, wt: WTK[i], datum: d.iso.split("-").reverse().join("."), stand: "da", schichten: null }));
    const tage = L.length ? `<div class="pl-tp-tage" role="group" aria-label="Tag wählen">${L.map((x) => { const n = nJe(x.iso); return `<button type="button" class="pl-tp-t" data-tp-tag="${esc(x.iso)}" aria-pressed="${x.iso === (s.tag || (s.kommt ? m.tag : null))}" aria-label="${esc(`${WTAG[x.wt]}, ${x.datum}${n == null ? "" : `: ${n} ${n === 1 ? "Ereignis" : "Ereignisse"}`}${x.schichten == null ? "" : `, ${x.schichten} ${x.schichten === 1 ? "Schicht" : "Schichten"}`}${x.stand === "heute" ? ", heute" : ""}`)}">${esc(x.wt)}<small>${n == null ? (s.kommt && x.schichten != null ? zahl(x.schichten) : "–") : zahl(n)}</small></button>`; }).join("")}</div>` : "";
    const satz = s.kommt ? "Diese Woche kommt noch. Abspielen lässt sich nur, was schon geschehen ist. Unter den Tagen: die geplanten Schichten." : s.liest ? "Der Verlauf wird gelesen …" : !s.gelesen && !s.gesamt ? `Der Verlauf dieser Woche: ${NG}.` : !s.gesamt ? "In dieser Zeit hat die App nichts aufgezeichnet." : `Was die App aufgezeichnet hat, zur Uhrzeit, als es bei ihr ankam. Spätere Korrekturen kommen erst, wenn sie kamen.`;
    return `<section class="pl-tp-vl"><h4 class="pl-h4">Verlauf · ${esc(m.kw || "")}</h4>${s.kommt ? "" : `<div class="pl-tp-kn"><button type="button" class="pl-kn klein" data-tp-tag="alle" aria-pressed="${!s.tag}">Ganze Woche</button></div>`}${tage}<p class="pl-hinweis">${esc(satz)}</p>`
      + `<div data-tp-knoepfe>${s.kommt ? "" : knoepfe(s)}</div><div data-tp-live>${s.an ? liveHtml(s) : ""}</div>`
      + `${s.abgeschnitten ? `<p class="pl-hinweis">Sehr viele Einträge: der Anfang der Woche fehlt.</p>` : ""}${!s.kommt && !s.liest && !s.netzGelesen ? `<p class="pl-hinweis">Autopilot in dieser Woche: ${NG}.</p>` : ""}<div data-tp-stunden="${esc(iso || "")}">${stundenHtml(m, iso)}</div></section>`;
  }

  // ---------- les quatre vitesses ----------
  function taktHtml(t, i) {
    const z = ZZ[t.zustand] || ZZ.offen, max = Math.max(t.soll || 0, t.ist || 0), auf = OFFEN === t.key;
    const wert = (n) => (n == null ? NG : t.einheit === "Schichten" ? `${zahl(n)} ${n === 1 ? "Schicht" : "Schichten"}` : `${zahl(n)} Std.`);
    const zeile = (x) => (t.key === "schicht" ? `<li>${esc(`${x.uhrzeit || "ohne Uhrzeit"} · ${x.name}`)}<small>${esc(`${x.anzahl} ${x.anzahl === 1 ? "Schicht" : "Schichten"} noch nicht bestätigt`)}</small></li>` : `<li>${esc(x.name)}<small>${esc(x.soll == null ? x.wort : `Soll ${std(x.soll)} · Ist ${std(x.ist)}${x.fehlt ? ` · es fehlen ${std(x.fehlt)}` : ""}${t.key === "projekt" ? ` · ${x.wort}` : ""}`)}</small></li>`);
    const L = t.zeilen || [];
    return `${i ? `<span class="pl-tp-pfeil" aria-hidden="true">↓</span>` : ""}<article class="pl-tp-v" data-takt="${esc(t.key)}" data-z="${esc(t.zustand)}"><header><b>${esc(`${t.wort} · ${t.rhythmus}`)}</b><span>${esc(`${z[0]} ${z[1]}`)}</span></header>`
      + `<p>${esc(t.setzt)}</p>${max > 0 ? `<span class="pl-tp-l" role="img" aria-label="${esc(`Soll ${wert(t.soll)}, Ist ${wert(t.ist)}`)}"><i data-z="${esc(t.zustand)}" style="width:${proz(t.ist, max)}%"></i>${t.soll == null ? "" : `<u style="left:calc(${proz(t.soll, max)}% - .125rem)"></u>`}</span>` : ""}`
      + `<p><b>${esc(`Soll ${wert(t.soll)} · Ist ${wert(t.ist)}`)}</b>${t.gilt && t.ist < t.soll ? esc(` · am meisten fehlt: ${t.gilt}`) : ""}${t.zeitraum ? esc(` · ${t.zeitraum}`) : ""}</p>${t.hinweis ? `<p class="pl-hinweis">${esc(t.hinweis)}</p>` : ""}${t.gezaehltBis ? `<p class="pl-hinweis">${esc(t.gezaehltBis)}</p>` : ""}`
      + `<p class="pl-hinweis">${esc(`Hebel: ${t.hebel}. Wirkt ${t.wirkt}.`)}</p>`
      + `<div class="pl-tp-kn">${L.length ? `<button type="button" class="pl-kn klein" data-tp-auf="${esc(t.key)}" aria-expanded="${auf}">${auf ? "Weniger" : t.key === "schicht" ? `Offene Schichten · ${L.reduce((s, x) => s + x.anzahl, 0)}` : t.key === "projekt" ? `Baustellen · ${L.length}` : `Profile · ${L.length}`}</button>` : ""}${t.ort ? `<button type="button" class="pl-kn klein leise" data-tp-geh="${esc(t.ort)}">In der Stadt zeigen</button>` : t.key === "projekt" && PL.appBaustellen && PL.appBaustellen() ? `<button type="button" class="pl-kn klein leise" data-tp-frage="baustellen">In der Stadt zeigen</button>` : ""}</div>`
      + `${auf && L.length ? `<ul class="pl-tp-li">${L.slice(0, 12).map(zeile).join("")}</ul>${L.length > 12 ? `<p class="pl-hinweis">${esc(`und ${L.length - 12} weitere`)}</p>` : ""}` : ""}</article>`;
  }
  const HERKUNFT = { leitung: "von der Leitung gesetzt", vertrag: "aus dem Vertrag", gesamt: "aus dem Gesamt-Ziel", historie: "aus den besten Wochen", start: "Startwert" };
  function takteHtml(m) {
    return `<section><h4 class="pl-h4">Vier Geschwindigkeiten</h4><p class="pl-satz">${esc(m.anteil == null ? "Noch kein Gesamt-Ziel gelesen." : `Gesamt-Ziel ${pz(m.anteil)} (${HERKUNFT[m.herkunft] || "Herkunft nicht gelesen"}). Jede Geschwindigkeit gibt der nächsten ihr Soll.`)}</p>${m.takte.map(taktHtml).join("")}</section>`;
  }

  // ---------- la boucle du mois ----------
  const ART = { erstes: "Erstes Gesamt-Ziel", anziehen: "Ziel anziehen", zuruecknehmen: "Ziel zurücknehmen" };
  function schleifeHtml(m) {
    const l = m.schleife;
    if (!l) return `<section><h4 class="pl-h4">Was der Monat lehrt</h4><p class="pl-satz">${m.verlaufGelesen ? "Noch kein abgeschlossener Monat gespeichert." : `Verlauf: ${NG}.`}</p></section>`;
    const V = l.vorschlag, zeile = (x) => `<li>${esc(`${x.name}: ${pz(x.ist)} angekommen`)}<small>${esc(x.prognose == null ? "Davor gab es zu wenige Wochen für eine Vorhersage." : `Vorhersage ${pz(x.prognose)} · ${x.abweichung_pkt > 0 ? "+" : x.abweichung_pkt < 0 ? "−" : "±"}${PL.zahl(Math.abs(x.abweichung_pkt))} Punkte · ${x.getroffen ? "getroffen" : "nicht getroffen"}`)}</small></li>`;
    return `<section><h4 class="pl-h4">Was der Monat lehrt</h4><p class="pl-satz">${esc(`Jeden Monat vergleicht der Zwilling seine Vorhersage mit dem, was kam${l.geprueft ? `: ${l.treffer} von ${l.geprueft} getroffen` : ""}. Gezählt bis „${l.bisLabel}“.`)}</p><ul class="pl-tp-li">${l.monate.map(zeile).join("")}</ul>`
      + `${l.engpass ? `<p class="pl-satz">${esc(`Am meisten verloren hat zuletzt „${l.engpass.label}“: ${PL.zahl(l.engpass.verlust_h)} Stunden.`)}</p>` : ""}`
      + (V ? `<div class="pl-tp-ruf"><p><b>${esc(`Der Zwilling schlägt vor: ${ART[V.art] || "Gesamt-Ziel"} — ${l.soll == null ? "" : `von ${pz(l.soll)} `}auf ${pz(V.wert)}`)}</b></p><p class="pl-hinweis">${esc(V.grund)}</p>`
        + (m.darfSoll ? (FRAGT ? `<p class="pl-satz">${esc(`Das Gesamt-Ziel gilt dann für alle: ${pz(V.wert)} der beauftragten Stunden. Du kannst es im Regler jederzeit ändern.`)}</p><div class="pl-tp-kn"><button type="button" class="pl-kn haupt" data-tp-soll="ja">Ja, übernehmen</button><button type="button" class="pl-kn leise" data-tp-soll="nein">Nein</button></div>` : `<div class="pl-tp-kn"><button type="button" class="pl-kn haupt" data-tp-soll="fragen">Übernehmen</button></div>`) : `<p class="pl-hinweis">Übernehmen geht nur in „Jetzt“.</p>`) + `</div>` : m.jetzt && l.soll != null ? `<p class="pl-satz">Kein neues Gesamt-Ziel nötig.</p>` : "")
      + `${MELDUNG ? `<p class="pl-satz" role="${MELDUNG.fehler ? "alert" : "status"}">${esc(MELDUNG.text)}</p>` : ""}</section>`;
  }

  function panel() {
    const m = M(); stil();
    if (!m || !m.gelesen) return `<div class="pl-echt"><p class="pl-satz">Der Wochenplan und der Verlauf: ${NG}.</p></div>`;
    const v = VL(); if (!v) return ""; hoeren(v); const s = v.woche(m.montag);
    return `<div class="pl-echt pl-tp"><div class="pl-tp-uhr" role="timer" aria-label="Gezeigte Uhrzeit"${s.an ? "" : " hidden"}>${s.an ? uhrInnen(s) : ""}</div>${bandHtml(m)}${verlaufHtml(m, s)}${takteHtml(m)}${schleifeHtml(m)}<p class="pl-quelle">Quelle: Wochenplan, Bestätigung, Durchführung, Leistungsnachweise und Verlauf der Wochen wie im Leitstand. Ohne Personennamen, ohne Beträge.</p></div>`;
  }
  const offen = () => { try { const s = window.PL_SEITE && window.PL_SEITE.stand(); return !!(s && s.frage === "tempo"); } catch (e) { return false; } };
  const malen = () => { if (offen()) window.PL_SEITE.frage("tempo", true); };
  const karte = () => { try { if (PL.karte && PL.karte.neuZeichnen) PL.karte.neuZeichnen(); } catch (e) { /* ville quittée */ } };

  // ---------- la relecture se dessine : points creux sur la carte, heure et liste dans le panneau ; les chiffres du direct ne bougent pas ----------
  let HOERT = null;
  const kartenLeer = () => { try { PL.karte.ebeneFx().querySelectorAll(".pl-vl-punkt,.sp-verlauf").forEach((x) => x.remove()); } catch (e) { /* ville quittée */ } };
  function punkt(f) {
    const K = PL.karte; if (!K || !K.lauf || !K.wo || !PL.flussOrt) return; const a = PL.flussOrt(f.von), b = PL.flussOrt(f.nach); if (!a || !b || a === b) return; const p = K.wo(a), q = K.wo(b); if (!p || !q) return;
    const x1 = p.x, y1 = p.y - p.h / 2, x2 = q.x, y2 = q.y - q.h / 2, d = `M${x1} ${y1}Q${(x1 + x2) / 2} ${Math.min(y1, y2) - 70} ${x2} ${y2}`, NS = "http://www.w3.org/2000/svg", farbe = (BEREICH[f.bereich] || ["", "#7FF0B4"])[1];
    K.lauf(d, (g) => { g.classList.add("pl-vl-punkt"); const c = document.createElementNS(NS, "circle"); [["r", 9], ["fill", "none"], ["stroke", farbe], ["stroke-width", 3.5]].forEach(([k, v]) => c.setAttribute(k, v)); const t = document.createElementNS(NS, "title"); t.textContent = `Verlauf, ${zeitVon(f.t)}: ${f.wort}`; g.appendChild(t); g.appendChild(c); }, { cls: "sp-verlauf", dauer: 1.6 });
  }
  function hoeren(v) {
    if (HOERT === v) return; HOERT = v;
    v.hoeren((art, d) => {
      if (window.PL_APP && VL() !== v) return;   // une autre ville a pris la suite
      if (!offen() || !(window.PL_WURZEL && window.PL_WURZEL.isConnected)) { if (v.stand().an) v.ende(); kartenLeer(); return; }
      const w = window.PL_WURZEL, P = w && w.querySelector(".pl-frage .pl-tp"); if (art === "neu" || art === "ende" || !P) { if (art === "ende") kartenLeer(); neu(); return; }
      const s = v.stand(), U = P.querySelector(".pl-tp-uhr"); U.hidden = !s.an; U.innerHTML = uhrInnen(s); P.querySelector("[data-tp-live]").innerHTML = liveHtml(s);
      const k = P.querySelector("[data-tp-knoepfe]"), sig = `${s.laeuft}${s.fertig}${s.an}`; if (k.dataset.sig !== sig) { k.dataset.sig = sig; mitFokus(() => { k.innerHTML = knoepfe(s); }); }
      const h = P.querySelector("[data-tp-stunden]"), iso = s.tag || (s.letzter ? s.letzter.iso : ""); if (iso && h.dataset.tpStunden !== iso) { const m = M(); if (m) { h.dataset.tpStunden = iso; h.innerHTML = stundenHtml(m, iso); } }
      if (art === "schritt") { if (ruhig()) kartenLeer(); d.fakten.forEach(punkt); }
    });
  }
  /** Repeindre sans perdre le bouton sous le clavier. */
  function mitFokus(f) {
    const a = document.activeElement, d = a && a.dataset, art = d ? ["tpWoche", "tpTag", "tpTempo", "tpSpiel", "tpAuf", "tpSoll"].find((k) => d[k] != null) : null, v = art ? d[art] : null; f();
    if (!art || document.contains(a)) return; const w = window.PL_WURZEL, sel = `[data-${art.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
    const z = w && (w.querySelector(`.pl-frage ${sel}="${CSS.escape(v)}"]`) || w.querySelector(`.pl-frage .pl-kn.haupt${sel}]`)); if (z) z.focus({ preventScroll: true });
  }
  const neu = () => mitFokus(malen);
  // le panneau fermé (croix, Échap, autre lieu) : la relecture se termine, la ville est au direct
  const pruefen = () => setTimeout(() => { const v = VL(); if (v && v.stand().an && !offen()) { v.ende(); kartenLeer(); } }, 0);

  // ---------- les portes : la question « tempo », la fiche « Zeit », le « Regler », « Überblick » ----------
  const tuer = (id) => { const m = M(); if (!m || !m.gelesen) return ""; stil(); const u = m.takte.filter((t) => t.zustand === "unter").length;
    return `<div class="pl-echt"><h4 class="pl-h4">${id === "zw.tuerme" ? "Vier Geschwindigkeiten · jetzt" : "Zeit und Tempo"}</h4><div class="pl-liste"><button type="button" class="pl-z pl-bau-z" data-tp-frage="tempo"><span class="pl-bau-n"><b>Zeit und Tempo öffnen</b><small>${esc(u ? `${u} von 4 Geschwindigkeiten unter dem Soll` : m.takte.every((t) => t.zustand === "haelt") ? "alle vier Geschwindigkeiten halten das Soll" : "Wochen abspielen, vier Geschwindigkeiten, was der Monat lehrt")}</small></span></button></div></div>`; };
  const blatt0 = PL.app.blatt;
  PL.app.blatt = (id, reiter) => { const b = blatt0(id, reiter); if (!da() || !b || (reiter && reiter !== "was") || (id !== "ort.zeit" && id !== "zw.tuerme")) return b; return { ...b, inhalt: `${tuer(id)}${b.inhalt || ""}`, keine: false }; };
  const frage0 = PL.app.frage;
  PL.app.frage = (f) => {
    if (f === "tempo" && da() && PL.app.an()) return ["Zeit und Tempo", "Aus der App", panel()];
    const r = frage0(f); if (f !== "ueberblick" || !da() || !Array.isArray(r)) return r;
    return [r[0], r[1], `${tuer("ueberblick")}${r[2] || ""}`];
  };
  PL.tempoOeffnen = () => { if (da() && window.PL_SEITE) window.PL_SEITE.frage("tempo", true); };

  const wurzel = window.PL_WURZEL;
  if (wurzel && wurzel.addEventListener) wurzel.addEventListener("keydown", (e) => { if (e.key === "Escape" && da()) pruefen(); });
  if (wurzel && wurzel.addEventListener) wurzel.addEventListener("click", (e) => {
    if (!da()) return; pruefen();
    const t = e.target && e.target.closest ? e.target.closest("[data-tp-woche],[data-tp-tag],[data-tp-spiel],[data-tp-tempo],[data-tp-auf],[data-tp-geh],[data-tp-frage],[data-tp-soll]") : null; if (!t) return;
    const A = window.PL_APP, d = t.dataset, S = window.PL_SEITE, v = VL();
    if (d.tpWoche) { if (v) v.ende(); FRAGT = false; MELDUNG = null; A.tempoTag(null); if (typeof A.zeitSetzen === "function") A.zeitSetzen(d.tpWoche === "jetzt" ? null : d.tpWoche); neu(); }
    else if (d.tpTag) { A.tempoTag(d.tpTag === "alle" ? null : d.tpTag); if (v) v.tag(d.tpTag === "alle" ? null : d.tpTag); neu(); }
    else if (d.tpTempo) { if (v) v.tempo(d.tpTempo); }
    else if (d.tpSpiel) { if (v && ["los", "halt", "schritt", "ende"].includes(d.tpSpiel)) v[d.tpSpiel](); if (d.tpSpiel === "ende" && A.zeit && A.zeit.jetzt === false && typeof A.zeitSetzen === "function") { A.tempoTag(null); A.zeitSetzen(null); } }   // « Jetzt » veut dire aujourd'hui : la semaine passée se quitte avec
    else if (d.tpAuf) { OFFEN = OFFEN === d.tpAuf ? null : d.tpAuf; neu(); }
    else if (d.tpGeh) { if (v) v.ende(); if (S) S.oeffne(d.tpGeh); }
    else if (d.tpFrage) { if (S) S.frage(d.tpFrage, true); }
    else if (d.tpSoll === "ja") { FRAGT = false; MELDUNG = { fehler: false, text: "Wird gespeichert …" }; neu(); A.tempoSoll().then((r) => { MELDUNG = r; neu(); }); }
    else if (d.tpSoll) { FRAGT = d.tpSoll === "fragen"; MELDUNG = null; neu(); }
  });
})();
