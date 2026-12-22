// ============================================================
//  PLANSPIEL 1215 — LE RENDU « DANS L'APP » (window.PL_APP présent). Hors app : rien (la maquette reste telle quelle).
//  Règle de sécurité (REPRISE, 15.12., « la Chefin ne doit plus jamais voir un chiffre faux ») : dans l'app, la ville ne
//  montre QUE ce que les lecteurs de l'app ont lu (window.PL_APP.lesen : O1 Abläufe, O2 Signale, O3 Regelkreis,
//  O4 Was wäre wenn, O8 Was läuft ; window.PL_APP.fiche(id) : O7). Tout chiffre ou attribution qui ne vient d'aucun
//  lecteur s'affiche « nicht gelesen ». Le dessin (la forme validée) ne change pas.
// ============================================================
(() => {
  const PL = window.PL;
  const APP = () => window.PL_APP || null;
  const NG = "nicht gelesen";
  // ---------- les mots de la ville (O11, REPRISE 16.12.) ----------
  // Dans l'app, la ville parle comme la maquette validée : ni « Soll », ni « Glied », ni « Regelkreis », « Engpass », « Lücke »,
  // « Totzeit », « Quelle », « Median », « Beobachter » ; et jamais un identifiant (clé, RPC, fichier) : il disparaît, et un
  // texte qui n'était qu'identifiant devient « nicht gelesen ». Appliqué à CHAQUE texte peint dans la ville (observateur plus bas).
  const VOKAB = [[/\bViertel Baustellen? [ABC]\b/g, "Viertel der Baustellen"], [/\bBaustellen A · B · C\b/g, "Projekte der Woche"], [/\bBaustellen? [ABC]\b/g, "Baustelle"],   // HOTFIX 16.12 : aucun chantier inventé nommé dans l'app
    [/\b[Dd]er Engpass\b/g, "die knappste Stelle"], [/\b[Dd]en Engpass\b/g, "die knappste Stelle"], [/\b[Dd]em Engpass\b/g, "der knappsten Stelle"], [/\b[Dd]es Engpasses\b/g, "der knappsten Stelle"],
    [/\b[Ee]in Engpass\b/g, "eine knappe Stelle"], [/\b[Ee]inen Engpass\b/g, "eine knappe Stelle"], [/\b[Ee]inem Engpass\b/g, "einer knappen Stelle"],
    [/\b([Dd])as Glied\b/g, "$1er Bahnhof"], [/\b([Jj])edes Glied\b/g, "$1eder Bahnhof"], [/\b([Ee])in Glied\b/g, "$1in Bahnhof"], [/\bBeobachtern?\b/g, "Zuschauer"],
    [/Gesamt-Soll/g, "Gesamt-Ziel"], [/\bSoll-Ist\b/g, "Ziel und Ist"], [/\bSoll(?:s|es)?\b/g, "Ziel"], [/\bGliedern\b/g, "Bahnhöfen"], [/\bGlieder\b/g, "Bahnhöfe"], [/\bGlieds\b/g, "Bahnhofs"], [/\bGlied\b/g, "Bahnhof"],
    [/\bRegelkreise[sn]?\b/g, "Kreisläufe"], [/\bRegelkreis(?:es)?\b/g, "Kreislauf"], [/\bEngpässe\b/g, "knappsten Stellen"], [/\bEngpass(?:es)?\b/g, "knappste Stelle"], [/\bLücken\b/g, "offene Stellen"], [/\bLücke\b/g, "offene Stelle"],
    [/\bTotzeit(?:en)?\b/g, "Wartezeit"], [/\bQuellen\b/g, "Herkünfte"], [/\bQuelle\b/g, "Herkunft"], [/\bMedian\b/g, "Mittelwert"], [/\bBeobachter\b/g, "Zuschauer"]];
  // PLAN 22.12 (planspiel:plan_konzept_1222, posé par l'hôte : PL_APP.plan1222) : le Chef dit « Regelkreis », « Soll », « Engpass » — ces mots restent ; AUS : traduits comme hier
  const CHEF_WORT = VOKAB.map(([re]) => /Regelkreis|Soll|Engp/.test(re.source)), chefWorte = () => { const A = APP(); return !!A && A.plan1222 === true; };
  const CODE_RE = /\b[a-z]{3,}(?:\.[a-z0-9_]+)+(?::[\w#.*]+)?|\b[a-z]+[A-Z][A-Za-z0-9]*\b|[a-zäöü][a-zäöü0-9]*(?:_[a-zäöü0-9]+)+|\b[A-Z]{2,}(?:_[A-Z0-9]+)+\b|\b[a-z]{3,}:[a-z][a-z_0-9#.*]+|\b[\w./-]+\.(?:jsx?|mjs|sql|json)\b/g;
  // KORREKTUR 16.12 (audit 4 §3.1) : les notes du chantier — chapitres de l'étude, numéros d'inventaire et de registre, « RPC »,
  // « Konzept », « programmiert », ancres de code (« x#y ») — ne se lisent jamais : retirées, ou dites avec les mots de la ville.
  const ENTWICKLUNG = [[/die Datei ist da und getestet, aber auf keinem Bildschirm eingebaut/g, "sie ist fertig, aber noch auf keinem Bildschirm zu sehen"], [/\b\w+ (?:json|jsx?|sql)#\S+(?: [a-zäöü]\w*)?/gi, ""], [/\s*\((?:im |siehe )?Kap\. ?\d+(?:\s*[–-]\s*\d+)?[^)]*\)/g, ""], [/\bKap\. ?\d+(?:\s*[–-]\s*\d+)?(?:\s*\+\s*Auftrag)?/g, ""],
    [/\s*\(?\b(?:[EIZ]|PH)-(?:[A-Z]{2,4}-)?\d{2,4}\b\)?/g, ""], [/\bRPC\s*/g, ""], [/\s*\(?\b[a-z][a-z0-9]{1,12}:„[^“]*“\)?/g, ""], [/\s*\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{10,40}\b/g, ""], [/^\s*[a-z]{1,8}\d?\.[A-Za-z0-9_.]+\s*$/g, ""], [/\s*\(?Korrektur(?:en)? \d+(?:\s+(?:offen|teilweise|in Arbeit|in der Produktion))?\)?/g, ""],
    [/\S*#\S*/g, ""], [/\s*\(Manifest\)/g, ""], [/\bNachbar-Crons\b/g, "Zeitpläne nebenan"], [/\bMigrationen\b/g, "Änderungen der Datenbank"], [/\btechnische Migration\b/g, "technische Umstellung"],
    [/Noch nicht gebaut \(im Konzept vorgesehen\)/g, "Noch nicht in der App"], [/\bnoch nicht gebaut\b/g, "noch nicht da"], [/\b([Nn])och nicht programmiert\b/g, "$1och nicht in der App"], [/\bnicht programmiert\b/g, "noch nicht in der App"],
    [/\bprogrammiert\b/g, "in der App"], [/\bist Konzept\b/g, "ist geplant"], [/\b[Ii]m Konzept vorgesehen\b/g, "geplant"], [/\b([Ii])m Konzept\b/g, "$1n der Planung"],
    [/\bKonzept · /g, "Geplant · "], [/\bKonzepts?\b/g, "Plan"], [/\bUmsetzungsschritte?\b/g, "Bauschritt"]];
  // une ligne de fiche dont l'ÉTIQUETTE est une chose du code (« Im Code », « Konzept sagt », « Datei », « Schalter »…) : retirée avec sa valeur
  const DEV_LABEL = /^(Im Code|Konzept sagt|Plan sagt|Datei|Dateien|Funktion|Funktion im Code|Schalter|Schlüssel|Register|Stand im Register|Inventar.*|Migration(en)?|Manifest|Für die Technik:?|Technik|Namen? im Code|Zeile|Modul|Tür|Draht|Drähte hinein.*)$/;
  function devZeilen(el) {
    if (!el || !el.querySelectorAll) return;
    el.querySelectorAll(".pl-tech, [data-fach=\"technik\"]").forEach((x) => (x.closest(".pl-fach") || x).remove());   // « Für die Technik » : jamais dans l'app
    el.querySelectorAll("dt").forEach((dt) => { if (DEV_LABEL.test((dt.textContent || "").trim())) { const dd = dt.nextElementSibling; if (dd && dd.tagName === "DD") dd.remove(); dt.remove(); } });
  }
  const wortSauber = (t) => {
    if (typeof t !== "string" || !t.trim()) return t;
    const chef = chefWorte(), v = VOKAB.reduce((x, [re, w], i) => (chef && CHEF_WORT[i] ? x : x.replace(re, w)), t);
    let s = ENTWICKLUNG.reduce((x, [re, w]) => x.replace(re, w), v);
    if (s !== v) { const vor = /^\s*/.exec(v)[0], nach = /\s*$/.exec(v)[0]; s = s.replace(/\(\s*\)/g, "").replace(/\s{2,}/g, " ").replace(/\s+([.,;:])/g, "$1").replace(/^[\s·,;:→›]+|[\s·,;→›]+$/g, ""); s = /[A-Za-zÄÖÜäöüß]{2}/.test(s) ? vor + s + nach : v.trim() ? NG : v; }
    if (CODE_RE.test(s)) { CODE_RE.lastIndex = 0; s = s.replace(CODE_RE, "").replace(/\(\s*\)/g, "").replace(/(\s*[·,;→›]\s*)+(?=[·,;→›]|$)/g, "").replace(/^\s*[·,;→›]\s*/, "").replace(/\s{2,}/g, " "); s = s.trim(); if (!/[A-Za-zÄÖÜäöüß]{2}/.test(s)) s = NG; }
    CODE_RE.lastIndex = 0; return s;
  };
  function textSauber(el) {
    if (!el) return;
    devZeilen(el);
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement && n.parentElement.closest("style,script") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    const l = []; while (w.nextNode()) l.push(w.currentNode);
    l.forEach((n) => { const t = wortSauber(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; });
  }
  // l'observateur : tout ce qui est peint dans la ville de l'app (fiches, questions, visites, étiquettes, O5) passe par wortSauber
  if (window.PL_APP && window.PL_WURZEL && typeof MutationObserver === "function") {
    const W = window.PL_WURZEL;
    const eins = (n) => { if (n.nodeType === 3) { const p = n.parentElement; if (p && p.closest("style,script")) return; const t = wortSauber(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; } else if (n.nodeType === 1) textSauber(n); };   // textSauber retire aussi les lignes de fiche à étiquette technique (devZeilen)
    // seulement les nœuds touchés (ajoutés, ou texte changé) : pas de parcours de toute la ville à chaque survol
    new MutationObserver((liste) => { for (const m of liste) { if (m.type === "characterData") eins(m.target); else m.addedNodes.forEach(eins); } }).observe(W, { subtree: true, childList: true, characterData: true });
    textSauber(W);
  }
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const txt = (x) => (x == null || x === "" ? NG : typeof x === "object" ? (x.text != null ? String(x.text) : NG) : String(x));
  const kn = (t, data, k) => `<button class="pl-kn ${k || ""}" ${Object.entries(data).map(([a, v]) => `data-${a}="${esc(v)}"`).join(" ")}>${esc(t)}</button>`;
  const dl = (z) => (z.length ? `<dl class="pl-dl">${z.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(txt(b))}</dd>`).join("")}</dl>` : "");
  const leer = (t) => `<p class="pl-hinweis">${esc(t || "In der App: nicht gelesen.")}</p>`;
  // ce qui manque : jamais un identifiant à l'écran (O11, REPRISE) — seulement les mots lisibles, sinon « nicht gelesen »
  const quelleZeile = (r) => { const n = r && Array.isArray(r.nichtGemessen) ? r.nichtGemessen : []; if (!n.length) return ""; const w = [...new Set(n.map((x) => (typeof x === "string" ? x : x && (x.was || x.text || ""))).map((t) => wortSauber(String(t || ""))).filter((t) => t && t !== NG && /\s/.test(t)))]; return `<p class="pl-hinweis">${w.length ? `Nicht gelesen: ${esc(w.slice(0, 4).join(" · "))}${w.length > 4 ? " …" : ""}` : "Ein Teil davon: nicht gelesen."}</p>`; };
  // FIX TEXTE 1219 (clé fix:planspiel_texte_1219, lue dans la carte read_from que l'hôte a déjà lue : PL_APP._q.karte ;
  // AUS ou absente : la ville d'avant, à l'octet) — audit 390 : complément = titre répété, lignes en double, « keins/keine »
  const TEXT_FIX = () => { try { const A = window.PL_APP, k = A && A._q && A._q.karte, v = k && typeof k === "object" ? k["fix:planspiel_texte_1219"] : null; return v === "an" || v === "ein"; } catch { return false; } };
  // un complément identique au titre (« Arbeitsunfall · Arbeitsunfall ») n'est pas répété (clé AN)
  const gleich = (a, b) => String(a == null ? "" : a).replace(/\s+/g, " ").trim().toLowerCase() === String(b == null ? "" : b).replace(/\s+/g, " ").trim().toLowerCase();
  const zeile = (e, extra) => { const ziel = e && (e.ziel || e.element); const t0 = txt(e && (e.text || e.titel || e.name)), t = esc(t0); const x0 = e && (e.extra || e.satz || e.grund), x = x0 && !(TEXT_FIX() && gleich(x0, t0)) ? x0 : null; return ziel ? `<button class="pl-z" data-geh="${esc(ziel)}"><span>${t}</span>${x ? `<em>${esc(x)}</em>` : ""}</button>` : `<div class="pl-z"><span>${t}</span>${x ? `<em>${esc(x)}</em>` : extra || ""}</div>`; };
  // HOTFIX 16.12 : un renvoi vers un chantier inventé (bs.A/B/C) devient le vrai projet de la semaine, ou disparaît
  const bsEcht = (e) => { const m = e && typeof e.ziel === "string" ? /^bs\.([ABC])$/.exec(e.ziel) : null; if (!m && !(e && /\bBaustellen? [ABC]\b/.test(String(e.text || "")))) return e; const P = PL.appProjekte ? PL.appProjekte() : null, pr = m && P ? P["ABC".indexOf(m[1])] : null; return pr ? { ...e, text: pr.name } : null; };
  const doppelt = (L) => { const g = new Set(); return L.filter((e) => { const k = [txt(e && (e.text || e.titel || e.name)), e && (e.extra || e.satz || e.grund)].map((x) => String(x == null ? "" : x).replace(/\s+/g, " ").trim().toLowerCase()).join("|"); if (g.has(k)) return false; g.add(k); return true; }); };   // clé AN : une ligne qui S'AFFICHE à l'identique (texte, complément) une seule fois
  const liste = (l) => { const L0 = (l || []).map(bsEcht).filter(Boolean), L = TEXT_FIX() ? doppelt(L0) : L0; return L.length ? `<div class="pl-liste">${L.map((e) => zeile(e)).join("")}</div>` : ""; };
  // Un texte de la MAQUETTE (relevé, visite, étiquette) : ses quantités ne sont pas lues dans l'app → « nicht gelesen ».
  // Restent : les numéros de structure (Bahnhof 3, Glied 3, Stufe 2, Schritt 2 von 5 d'une visite), les noms.
  const MENGE = /(?:[~≈±+−-]\s*)?\d[\d.,]*\s*(?:%|Std\.?|Stunden|h\b|Fälle|Fall|Werktage?n?|Tage?n?|Wochen?|Schichten|Schicht|Abläufe|Ablauf|Schritte|Signale|Zeilen|Einstellungen|Personen|Mitarbeiter(?:innen)?|Hebel|Ziele|offen|Uhr|€|Euro|Belege|Fahrzeuge|Baustellen|Profile|Regeln|Drähte|Mal)\b|\b\d{1,2}\.\d{1,2}\.(?:\d{2,4})?|\b\d{1,2}:\d{2}\b/g;
  // les mots de la maquette que l'app dit autrement (audit befund-profile, décision Lohn du 15.12.)
  const WORTE = [[/nie gespielt und nie einstellbar/g, "hier nie gespielt und hier nicht eingestellt"], [/\bnie einstellbar\b/g, "hier nicht eingestellt"], [/rechnet ab · bleibt außen/g, "rechnet ab"],
    [/\bSakra vor Ort\b/g, "SAKRA der Schicht"], [/gilt nie als erreicht/g, "wird in der App gemessen"], [/holt den Auftrag, zieht Bilanz/g, "Projekte und ihr Ziel"]];
  const worte = (s) => (typeof s === "string" ? WORTE.reduce((t, [re, w]) => t.replace(re, w), s) : s);
  // une phrase de l'Übungswelt (chiffres inventés) n'a rien à faire dans l'app
  const ohneUebung = (s) => (typeof s === "string" ? s.replace(/([.!?])\s+/g, "$1\n").split("\n").filter((x) => !/Übungswelt|\(erfunden\)/.test(x)).join(" ") : s);
  // les valeurs de la maquette qui diffèrent de la prod (audit) : la phrase qui en porte une est retirée ; tout retiré → NG
  // un motif est une chaîne, ou { m, nicht } : « nicht » = ce qui ne doit PAS précéder (l'ancien lookbehind de tête, sorti par app-bauen :
  //  pas de lookbehind dans le code livré, Safari iOS < 16.4 ne le compile pas — banc src/__tests__/hf-ios)
  const VB = [...(window.PL_VERBOTEN || []), "Übungswelt", "\\(erfunden\\)"].map((x) => { const m = typeof x === "string" ? x : x && x.m; const nicht = (x && x.nicht) || []; try { return { re: new RegExp(m, "g"), nicht }; } catch { return null; } }).filter(Boolean);
  const trifft = ({ re, nicht }, t) => { re.lastIndex = 0; let m; while ((m = re.exec(t))) { const vor = t.slice(0, m.index); if (!nicht.some((n) => vor.endsWith(n))) return true; if (!m[0]) re.lastIndex += 1; } return false; };
  const verboten = (t) => VB.some((v) => trifft(v, String(t)));
  const ohneVerboten = (s) => { if (typeof s !== "string" || !verboten(s)) return s; const r = s.replace(/([.!?:;])\s+/g, "$1\n").split(/\n+| · /).filter((x) => !verboten(x)).join(" ").trim(); return r && !verboten(r) ? r : NG; };
  const ohneZahl = (s) => (typeof s === "string" ? ohneVerboten(worte(s)).replace(MENGE, NG) : s);
  /** Un panneau rendu par la MAQUETTE (Einstellen, visites) : chaque nœud de texte sans quantité non lue ; `.pl-echt` = lu dans l'app. */
  function textOhneZahl(el) {
    if (!el || !APP()) return;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement && n.parentElement.closest(".pl-echt") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    const l = []; while (w.nextNode()) l.push(w.currentNode);
    l.forEach((n) => { const t = ohneZahl(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; });
  }
  const stOhneZahl = (st) => (st && typeof st === "object" ? { ...st, text: ohneZahl(st.text), titel: ohneZahl(st.titel), ...(st.ent ? { ent: { ...st.ent, satz: ohneZahl(st.ent.satz) } } : {}) } : st);
  // les étiquettes de la carte : Bahnhof → l'Ist lu (O3) et le Ziel lu (Steuerung) ; ailleurs, aucune ligne chiffrée
  function chip(id, o, I) {
    const A = APP(); if (!A) return;
    // PLANSPIEL 1222 (host/plan1222/ville-module) : ce que Josan a trouvé dans les modules de ce bâtiment, une pastille à côté de l'étiquette (p3-karte.js, modulPillen) ; clés AUS : A.villeModul absent → rien
    if (typeof A.villeModul === "function") I.modul = A.villeModul(id);
    // PLAN 1222 : l'étiquette vient de l'état commun (host/plan1222/bild/stadt.js) ; AUS : planStadt = null, rien ne change
    const P = PL.planStadt(), c = P && P.chips[id];
    if (c) { I.name = worte(c.name || I.name || ""); I.zeilen = c.zeilen.map(([t, k]) => [worte(t), k || ""]); I.kurz = c.kurz ? worte(c.kurz) : ""; I.knapp = c.knapp || ""; I.art = c.art || ""; if (c.marke) I.marke = c.marke; if (c.farbe) I.farbe2 = c.farbe; if (c.mein) I.mein = true; return; }
    const m = /^g(\d)$/.exec(id);
    if (m) {
      // VISUEL 1219 (audit 390) : une gare montrée SANS nom (vue lointaine, ou serrée par ses voisines) n'a que son numéro —
      // ses lignes (« Ist nicht gelesen », « Lohn · nur sichtbar ») étaient dessinées hors de la pastille de 34 unités
      if (!I.name) { I.zeilen = []; return; }
      const n = +m[1], rk = A.lesen && A.lesen.regelkreis, ist = rk && (rk.eintraege || []).find((e) => e.id === `rk.ist.glied.${n}`), w = A.werte || {};
      const ziel = Object.prototype.hasOwnProperty.call(w, `soll.glied.${n}`) ? `Ziel ${String(w[`soll.glied.${n}`]).replace(".", ",")} %${w.herkunft && w.herkunft[`soll.glied.${n}`] ? ` · ${w.herkunft[`soll.glied.${n}`]}` : ""}` : null;   // C2-PS-EING 1b : l'origine (AUS : w.herkunft absent)
      I.zeilen = [[`Ist ${ist ? ist.wert : NG}`, ""], ...(ist && ist.offen ? [[`+ ${ist.offen} offen`, ""]] : []), ...(ziel ? [[ziel, ""]] : [])];   // KORREKTUR 16.12 (audit 1 B2) : l'Ist prouvé du Leitstand, l'offen à part
      if (n === 6) I.zeilen = [["Lohn · nur sichtbar", ""]];
      return;
    }
    I.zeilen = (I.zeilen || []).filter((z) => !/\d/.test(String(z && z[0]))).map((z) => [ohneVerboten(worte(String(z[0]))), z[1]]).filter((z) => z[0] !== NG);
    if (I.name) I.name = worte(I.name);
    if (I.marke && I.marke.t && /\d/.test(I.marke.t) && !(o && o.art === "bahnhof")) I.marke = { b: "punkt" };
  }

  // ---------- la fiche (O7) ----------
  // la fiche lue (O7), passée au crible : sans phrase d'Übungswelt, avec les mots de l'app
  const sauber = (x) => (typeof x === "string" ? ohneVerboten(worte(ohneUebung(x))) : Array.isArray(x) ? x.map(sauber) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === "ziel" || k === "id" || k === "element" || k === "ort" ? v : sauber(v)])) : x);
  function fiche(id) { const A = APP(); if (!A || typeof A.fiche !== "function") return null; try { const f0 = A.fiche(id), f = A.heute && typeof A.heute.fiche === "function" ? A.heute.fiche(id, f0) : f0; return f ? sauber(f) : null; } catch { return null; } }
  // PLANSPIEL A5 17.12. : le miroir lu par l'hôte (clé planspiel:spiegel_1217) — envois d'un signal, faits ouverts de la file.
  // Sans miroir (clé AUS) : rien, la fiche d'hier.
  function spiegel(id) {
    const A = APP(); if (!A || typeof A.spiegelZeilen !== "function") return "";
    let z = null; try { z = A.spiegelZeilen(id); } catch { z = null; }
    if (z === null) return `<h4 class="pl-h4">Aus der App gelesen</h4>${dl([["Gesendet und offen", "nicht gemessen"]])}`;
    return z.length ? `<h4 class="pl-h4">Aus der App gelesen</h4>${dl(z)}` : "";
  }
  // ouvert reste ouvert : la fiche est redessinée à chaque lecture
  // le clic (souris, doigt, Entrée, Espace) est retenu tout de suite : « toggle » arrive plus tard et se perd quand la fiche est repeinte entre les deux
  if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("click", (e) => { const z = e.target && e.target.closest && e.target.closest("details.pl-herkunft>summary"); if (z) PL.herkunftAuf = z.parentNode.open ? null : z.parentNode.dataset.herkunft; }, true);
  function wasIst(f, id) {
    const w0 = (f.reiter && f.reiter.was) || {}, T = [], P = PL.planStadt(), Q = (P && P.fiche && P.fiche[id]) || null;
    // PLAN 1222 : la fiche dit les mêmes valeurs que l'étiquette (état commun) ; ses propres lignes restent, sauf celles qu'il mesure. AUS : Q = null
    const w = Q ? { ...w0, kreis: { ...(w0.kreis || {}), ...Q.kreis }, fakten: (w0.fakten || []).filter(([a]) => !Q.ersetzt.includes(a)) } : w0;
    T.push(`<p class="pl-satz">${esc(w.satz || NG)}</p>`);
    if (w.schutz) T.push(`<p class="pl-schutz">${esc(w.schutz)}</p>`);
    if (w.kreis) T.push(`<div class="pl-kreis app">${dl([["Ziel", w.kreis.ziel], ["Gemessen", w.kreis.gemessen], ...(w.kreis.abstand ? [["Abstand", w.kreis.abstand]] : []), ...(Q && !w.kreis.werHandelt ? [] : [["Wer handelt", w.kreis.werHandelt]]), ...(Q ? Q.zeilen.map(([a, b]) => [worte(a), worte(b)]) : [])])}${w.kreis.schutz ? `<p class="pl-schutz">${esc(w.kreis.schutz)}</p>` : ""}</div>`);
    // audit du Chef § 5 : la valeur ouvre sa source, ses jours, sa population, son responsable ; et l'origine de l'objectif
    if (Q && Q.nachweis) T.push(`<details class="pl-herkunft" data-herkunft="${esc(id)}"${PL.herkunftAuf === id ? " open" : ""}><summary>Woher kommt diese Zahl?</summary><h4 class="pl-h4">Die Zahl</h4>${dl(Q.nachweis.zahl)}<h4 class="pl-h4">Das Ziel</h4>${dl(Q.nachweis.ziel)}${Q.nachweis.wege ? `<h4 class="pl-h4">Wo die Stunden fehlen</h4>${dl(Q.nachweis.wege)}` : ""}</details>`);
    if (w.heim && w.heim.ziel) T.push(`<p class="pl-ortim">Sein Haus steht im Viertel ${kn(w.heim.text || w.heim.ziel, { geh: w.heim.ziel }, "klein")}</p>`);
    // les « fakten » du relevé de la maquette : un chiffre n'y est pas lu dans l'app → « nicht gelesen »
    T.push(dl([["Stand", w.stand], ...((w.fakten || []).map(([a, b]) => [a, /\d/.test(String(b)) ? NG : b]))]));
    // « Für die Technik » (fenêtres, clés, fichiers) : jamais dans l'app (O11 : aucun identifiant à l'écran)
    T.push(quelleZeile(f));
    return T.join("");
  }
  function passiert(f, id) {
    const p = (f.reiter && f.reiter.passiert) || {}, T = [];
    (p.abschnitte || []).forEach((a) => { T.push(`<h4 class="pl-h4">${esc(a.titel || "")}</h4>${liste(a.eintraege || [])}${a.hinweis ? leer(a.hinweis) : ""}`); });
    (p.verbunden || []).forEach((g) => { T.push(`<h4 class="pl-h4">${esc(g.titel || "Verbunden")}</h4>${liste(g.eintraege || [])}`); });
    if (PL.inv && PL.inv.an()) T.push(PL.inv.hierher(id, (p.verbunden || []).flatMap((g) => (g.eintraege || []).map((e) => e.ziel)), (l) => liste(sauber(l))));   // planspiel:inventar_1222 : le lien de retour
    if (!T.join("")) T.push(leer(p.hinweis || "Für dieses Element ist nichts weiter hinterlegt."));
    T.push(quelleZeile(f));
    return T.join("");
  }
  // « Was wäre, wenn? » : les entrées d'O4 (leviers de l'app, Probe des gestes) ; rien d'autre
  function wennListe() {
    const A = APP(), r = A && A.lesen && A.lesen.wasWaere;
    if (!r) return leer();
    // CORRECTIF 19.12 (PLANSPIEL-2, capture du Chef en prod à 390) : chaque entrée est un bloc empilé (.pl-wenn-k : titre, phrase, lignes),
    // non plus l'en-tête en ligne du Spiel (.pl-sp-k : titre tronqué, phrase et pastilles côte à côte, défilement horizontal) ; la ligne
    // (.pl-wenn-z) met le changement SOUS son texte, pleine largeur : « vorher » barré → « nachher » en gras, retour à la ligne, jamais coupé
    // WENN-EINS 22.12 (planspiel:wenn_eins_1222) : l'hôte pose wennSim.liste, clé AN seulement (sans les Hebel sans effet) ; AUS : la liste d'hier
    const R = A.wennSim && A.wennSim.liste ? A.wennSim.liste(r) : r;
    const T = (R.eintraege || []).map((e) => `<div class="pl-wenn-k"><b>${esc(e.titel || "")}</b>${e.satz ? `<p>${esc(e.satz)}</p>` : ""}${(e.zeilen || []).length ? `<div class="pl-liste">${e.zeilen.map((z) => `<div class="pl-z pl-wenn-z"><span>${esc(z.text || "")}</span>${z.vorher != null || z.nachher != null ? `<p class="pl-wenn-w" aria-label="vorher ${esc(txt(z.vorher))}, nachher ${esc(txt(z.nachher))}"><s>${esc(txt(z.vorher))}</s><i aria-hidden="true">→</i><b>${esc(txt(z.nachher))}</b></p>` : ""}</div>`).join("")}</div>` : ""}${e.grau ? `<p class="pl-schutz">${esc(e.grau === true ? "Bleibt grau." : e.grau)}</p>` : ""}</div>`);
    return (T.length ? T.join("") : leer(R !== r && (r.eintraege || []).length ? "Zum Durchspielen: unten auf „Wenn?“ tippen." : "Für dein Profil: nichts gelesen.")) + quelleZeile(R);
  }
  /** planspiel:inventar_1222 : même sans fiche lue, une chose dit qui la nomme et pourquoi elle ne se joue pas. AUS : rien de plus. */
  function ohneFiche(id, reiter) { const I = PL.inv, i = PL.info && PL.info(id); return !I || !I.an() || !i || i.lohn || PL.ORT.has(id) ? "" : reiter === "passiert" ? I.hierher(id, [], (l) => liste(sauber(l))) : reiter === "wenn" ? I.wennNicht(id, PL.heim(id)) : ""; }
  /** La fiche dans l'app : [famille, titre, court, pille, contenu] ou null (pas de fiche lue → « nicht gelesen »). */
  function blatt(id, reiter) {
    const bs = /^bs\.([ABC])$/.exec(id);
    if (bs) {   // HOTFIX 16.12 : un chantier = un vrai projet de la semaine (Leitstand) ; jamais « Baustelle A/B/C »
      const P = PL.appProjekte(), pr = P ? P["ABC".indexOf(bs[1])] : null;
      if (!pr) return { familie: "Projekt der Woche", name: P ? "Kein Projekt" : "Projekte der Woche", kurz: "", pille: null, inhalt: leer(P ? "Diese Woche ist hier kein Projekt geplant." : undefined), keine: true };
      const zeile = (g) => [(PL.A && PL.A.glied && PL.A.glied(g.nr) ? PL.A.glied(g.nr).label : `Bahnhof ${g.nr}`), g.nr === 6 ? "Lohn · nur sichtbar" : g.gemessen && g.wirksam != null ? `${PL.zahl(g.wirksam)} Std.${g.verlust ? ` · es fehlen ${PL.zahl(g.verlust)} Std.` : ""}` : "nicht gemessen"];
      return { familie: "Projekt der Woche", name: pr.name, kurz: "aus dem Leitstand", pille: null, inhalt: reiter === "was" ? `<div class="pl-echt">${dl(pr.glieder.map(zeile))}</div>` : leer(), keine: reiter !== "was" };
    }
    const f = fiche(id);
    if (!f) { const n = sauber(String((PL.info && PL.info(id) && PL.info(id).name) || "")); return { familie: "", name: n && n !== NG ? n : NG, kurz: "", pille: null, inhalt: `${leer()}${ohneFiche(id, reiter)}`, keine: true }; }   // KORREKTUR 16.12 (lot 3) : sans fiche lue, même le nom passe au crible (jamais un nom de la maquette)
    const inhalt = reiter === "was" ? wasIst(f, id) + spiegel(id) : reiter === "passiert" ? passiert(f, id) : reiter === "wenn" ? (PL.inv && PL.inv.an() && !f.lohn && !PL.ORT.has(id) ? PL.inv.wennNicht(id, PL.heim(id)) : wennListe()) : null;
    return { familie: f.familie || "", name: f.name || id, kurz: f.kurz || "", pille: f.pille || null, lohn: !!f.lohn, inhalt };
  }

  // ---------- les questions (O8, O1, O2, O3) ----------
  function laeuft() {
    const A = APP(), r = A && A.lesen && A.lesen.laeuft;
    if (!r) return ["Was läuft?", "Aus der App", leer()];
    const E = r.eintraege || [], L = E.filter((e) => e.art === "laeuft"), S = r.stand || {};
    const kopf = dl([["Läuft gerade", S.laeuft ?? S.laufend ?? (L.length || null)], ...(S.vorgaenge != null ? [["Vorgänge insgesamt", S.vorgaenge]] : [])]);
    const zeilen = L.map((e) => `<div class="pl-z"><span>${esc(e.name || "Ablauf")}</span><em>${esc(e.fertig != null && e.gesamt != null ? `${e.fertig} von ${e.gesamt} Schritten` : NG)}</em></div>`).join("");
    const zu = E.filter((e) => e.art === "zusehen").slice(0, 30).map((e) => `<div class="pl-z${/^Lohn/.test(e.titel || "") ? " lohn" : ""}"><span>${esc(e.name || "")} · ${esc(e.titel || "")}</span><em>${esc(e.text || e.stand || "")}</em></div>`).join("");
    const G = A.lesen && A.lesen.geschichten, gm = G ? (G.eintraege || []).filter((g) => g.fuerMich).slice(0, 12) : [];
    const gesch = G ? `<h4 class="pl-h4">Geschichten, die zu dir führen</h4>${gm.length ? liste(gm.map((g) => ({ text: g.titel, extra: g.ausloeser && g.ausloeser.text }))) : leer("Keine Geschichte führt heute zu dir, oder es wurde nicht gelesen.")}` : "";
    return ["Was läuft?", "Aus der App", `${gesch}${kopf}${zeilen ? `<h4 class="pl-h4">Läuft gerade</h4><div class="pl-liste">${zeilen}</div>` : leer("Gerade läuft nichts, oder es wurde nicht gelesen.")}${zu ? `<h4 class="pl-h4">Zusehen</h4><div class="pl-liste">${zu}</div>` : ""}${quelleZeile(r)}`];
  }
  function platz() {
    const A = APP(), r = A && A.lesen && A.lesen.laeuft, a = A && A.lesen && A.lesen.ablaeufe;
    const P = r && (r.eintraege || []).find((e) => e.art === "platz");
    const T = [];
    if (P) T.push(dl([["Profil", P.name], ["Kette der Stunde", (P.glieder || []).map((g) => (typeof g === "object" ? g.label || g.name || `Bahnhof ${g.nr}` : `Bahnhof ${g}`)).join(", ") || (TEXT_FIX() ? NG : "keins")], ["Bedingungen", (P.bedingungen || []).map((b) => (typeof b === "object" ? b.label || b.key : b)).join(", ") || (TEXT_FIX() ? NG : "keine")], ["Schritte", Array.isArray(P.schritte) ? P.schritte.length : P.schritte], ["Abläufe", Array.isArray(P.ablaeufe) ? P.ablaeufe.length : P.ablaeufe]]));
    else T.push(leer());
    const dran = A && A.meineSchritte;
    // tes pas réels, lus au serveur comme « Mein Zwilling » (PL_APP.meineSchritte) : même bloc que la maquette ; un clic ramène à Mein Zwilling
    const datum = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(String(iso || "")) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.` : "");
    T.push(`<section class="pl-dran echt pl-echt"><h4>Deine offenen Schritte · aus der App<em>${Array.isArray(dran) ? dran.length : "?"}</em></h4>${!Array.isArray(dran) ? `<p class="pl-hinweis">Nicht gelesen.</p>` : !dran.length ? `<p class="pl-hinweis">Im Moment wartet kein Schritt auf dich.</p>`
      : `<div class="pl-liste">${dran.slice(0, 8).map((z) => `<button class="pl-dz" data-mz="1"><i class="zug"></i><span><b>${esc(z.titel || z.name || "Schritt")}</b><span>${esc(z.name || "")}${z.nr ? ` · Schritt ${esc(z.nr)} von ${esc(z.anzahl)}` : ""}${z.frist ? ` · Frist ${esc(datum(z.frist))}` : ""}</span></span></button>`).join("")}${dran.length > 8 ? `<p class="pl-hinweis">Weitere in Mein Zwilling.</p>` : ""}</div>`}</section>`);
    if (a) T.push(quelleZeile(a));
    return ["Mein Platz", "Aus der App", T.join("")];
  }
  function ueberblick() {
    const A = APP(), L = (A && A.lesen) || {}, T = [];
    const s = L.signale, k = L.regelkreis;
    const sig = s ? (s.eintraege || []).filter((e) => e.art === "signal") : [], gelesen = sig.some((e) => Array.isArray(e.an));
    const meine = sig.filter((e) => e.fuerMich);
    T.push(`<h4 class="pl-h4">Signale an dich</h4>${!s || !gelesen ? leer("Wer welches Signal bekommt: nicht gelesen.") : meine.length ? liste(meine.map((e) => ({ text: e.name || e.id, extra: e.geschuetzt ? "Lohn · nur sichtbar" : "" }))) : leer("Heute geht kein Signal an dich.")}`);
    const BER = [["regelkreis", "Der Regelkreis"], ["selbst", "Wie selbstständig"], ["fristen", "Fristen"], ["eskalation", "Eskalation"], ["draehte", "Drähte"], ["regeln", "Regeln"]];
    if (k) BER.forEach(([b, t]) => { const l = (k.eintraege || []).filter((e) => e.bereich === b); if (l.length) T.push(`<h4 class="pl-h4">${esc(t)}</h4>${liste(l.slice(0, 30).map((e) => ({ text: e.titel || e.id, extra: typeof e.wert === "string" || typeof e.wert === "number" ? String(e.wert) : "" })))}`); });
    else T.push(`<h4 class="pl-h4">Der Regelkreis</h4>${leer()}`);
    T.push(quelleZeile(s) + quelleZeile(k));
    return ["Überblick", "Aus der App", T.join("")];
  }
  function frage(f) {
    const A0 = APP(); if (!A0) return null;
    if (f === "laeuft") return laeuft();
    if (f === "platz") return platz();
    if (f === "ueberblick") return ueberblick();
    // WENN-SIMULATION 21.12 (planspiel:wenn_simulation_1221, Chef : « où fait-on les simulations ? ») : l'hôte pose PL_APP.wennSim
    //  (non énumérable) clé AN seulement ; la ville lui laisse un conteneur en tête, l'hôte y monte la Probe. AUS : la liste d'hier.
    if (f === "wenn") return ["Was wäre, wenn?", "Aus der App", (A0 && A0.wennSim ? `<div class="pl-wenn-sim" data-wenn-sim="1"></div>` : "") + wennListe()];
    return null;   // « Einstellen » : les réglages (valeurs lues seulement, cf. p2-motor), via les gestes existants
  }
  // KORREKTUR 16.12 (INHALT) : la couleur des gares, la voie et l'anneau du goulot = la chaîne du Leitstand lue (O3), jamais
  // l'Übungswelt. Gare non mesurée (ou Regelkreis non lu) → grise ; pas de goulot mesuré → pas d'anneau rouge.
  // PLAN 1222 (planspiel:plan_konzept_1222) : l'hôte pose PL_APP.planStadt (clé AN seulement) = la ville vue par l'état commun :
  //  { kette, bed, chips }. AUS, hors app ou en erreur : null, la ville d'hier.
  PL.planStadt = () => { const A = APP(); if (!A || typeof A.planStadt !== "function") return null; try { return A.planStadt() || null; } catch { return null; } };
  PL.appKette = () => {
    const A = APP(); if (!A) return null;
    { const P = PL.planStadt(); if (P && P.kette) return P.kette; }
    const e = (A.lesen && A.lesen.regelkreis && A.lesen.regelkreis.eintraege) || [], eng = e.find((x) => x.id === "rk.engpass");
    const glieder = [1, 2, 3, 4, 5, 6, 7].map((n) => { const x = e.find((y) => y.id === `rk.ist.glied.${n}`), ist = x && x.gemessen && typeof x.istStd === "number" ? x.istStd : null;
      return { nr: n, gemessen: ist != null, ist, verlust: x && typeof x.verlust === "number" ? x.verlust : 0 }; });
    return { engpass: eng && eng.gemessen && Number.isFinite(eng.nr) ? eng.nr : null, glieder };
  };
  // PLAN 1222 (planspiel:plan_konzept_1222) : l'état commun (host/plan1222/stunde, app.stunde) — la plage de jours, le Ziel en heures avec
  //  son origine, « noch nicht fällig », le temps mort. Clé AUS : app.stunde n'existe pas → null, la ville d'hier à l'octet.
  PL.appStunde = () => { try { const A = APP(), s = A && A.stunde; return s && Array.isArray(s.glieder) && s.fenster ? s : null; } catch (e) { return null; } };
  // HOTFIX 16.12 (Chefin : « pourquoi est-elle figée ? ») : la vie de la ville = ce que l'app a lu. Les dossiers EN ROUTE (lecteur
  // « Was läuft? », ablaufRepository.liste) : une pastille par Ablauf actif devant le profil qui a le pas, couleur par état
  // (läuft · wartet · überfällig), et qui roule vers le profil du pas suivant. Lohn : jamais. Liste non lue → aucune pastille
  // (« nicht gelesen » dans « Was läuft? »), jamais les dossiers inventés de l'Übungswelt.
  // HOTFIX 16.12 (Chefin) : plus aucun chantier inventé — les vrais projets de la semaine (Leitstand), null = pas lu
  PL.textFix = TEXT_FIX;   // FIX TEXTE 1219 : la même lecture de la clé pour la fiche (p4-blatt)
  PL.appProjekte = () => { const A = APP(); return A ? (Array.isArray(A.projekte) ? A.projekte : null) : undefined; };
  // BAUSTELLEN 1218 (clé planspiel:baustellen_1218) : toutes les Baustellen réelles, KW par KW (lesen/baustellen.js) ; undefined = clé
  // AUS ou hors app (l'hôte ne pose jamais le champ) : la ville d'hier, à l'octet ; null = posé mais pas lu (« nicht gelesen »)
  PL.appBaustellen = () => { const A = APP(); if (!A || !Object.prototype.hasOwnProperty.call(A, "baustellen")) return undefined; return A.baustellen && typeof A.baustellen === "object" ? A.baustellen : null; };
  // DESIGN PREMIUM 1218 (planspiel:design_premium_1218) : l'hôte pose sa feuille (host/design.js) AVANT le démarrage, clé AN
  //  seulement ; la ville la voit au démarrage et se dessine d'emblée en premium (forme seulement). Clé AUS : false, rien ne change.
  PL.design = (() => { try { const s = document.getElementById("ps1215-design"); return !!(APP() && s && s.getAttribute("data-design") === "premium"); } catch (e) { return false; } })();
  PL.appLeben = () => {
    const A = APP(); if (!A || !A.lesen) return null;
    const L = A.lesen.laeuft, st = L && L.stand, hat = (p) => !!p && PL.ORT.has(`prof.${p}`);
    const erstes = (s) => (s && Array.isArray(s.profile) ? s.profile.find((p) => p !== "lohn" && hat(p)) || null : null);
    const zuege = (L && Array.isArray(L.laeuft) ? L.laeuft : []).filter((d) => d && !d.lohn && d.jetzt && erstes(d.jetzt)).slice(0, 24)
      .map((d) => ({ key: String(d.key || ""), nr: d.jetzt.nr, seit: d.seit || null, id: `prof.${erstes(d.jetzt)}`, name: sauber(String(d.name || "Ablauf")), von: erstes(d.jetzt), nach: erstes(d.naechster), zustand: d.zustand === "ueberfaellig" ? "eng" : d.zustand === "wartet" ? "zb" : "ok",
        text: d.zustand === "ueberfaellig" ? "überfällig" : d.zustand === "wartet" ? "wartet" : "läuft", ort: `prof.${erstes(d.jetzt)}` }));
    return { gelesen: !!(st && st.gelesen && st.gelesen.liste), zuege, autopilot: st && typeof st.autopilot === "boolean" ? st.autopilot : null };
  };
  // FLUX 21.12 (Chef : « on ne voit aucune interaction entre les éléments ») : les flux RÉELS que l'hôte calcule
  //  (host/fluss1221.js, accesseur non énumérable PL_APP.fluss) posés sur les bâtiments de la ville. Un bout est un profil,
  //  un domaine du catalogue 1217 (« d:plan ») ou un organe (« @sinne »…). Domaine → quartier : le profil qui tient le
  //  domaine (Planung → Einsatzleitung, Konformität → Verwaltung …) ; Lohn : jamais. Hors app ou rien posé : null.
  const FLUSS_ORT = { "@sinne": "org.sinne", "@zeit": "ort.zeit", "@tuerme": "zw.tuerme", "@haende": "org.haende", "@netz": "netz", "@gedaechtnis": "org.gedaechtnis",
    "d:plan": "prof.einsatzleiter", "d:terrain": "prof.teamleiter", "d:ln": "prof.lnb", "d:res": "prof.material", "d:verw": "prof.verwaltung", "d:komm": "ort.kanal",
    "d:netz": "netz", "d:projekte": "prof.projektmanager", "d:geld": "prof.chefin", "d:notation": "prof.qm" };
  PL.flussOrt = (b) => { const s = String(b || ""); if (s === "lohn" || s === "d:lohn") return null; const id = FLUSS_ORT[s] || (/^[a-z_]+$/.test(s) ? `prof.${s}` : null); return id && PL.ORT.has(id) ? id : null; };
  PL.appFluss = () => { const A = APP(); if (!A) return null; let F = null; try { F = A.fluss; } catch { F = null; } return F && typeof F === "object" ? F : null; };
  // FIDÉLITÉ 16.12 : la ville ne bouge que sur un FAIT observé entre deux lectures (un dossier passe au pas suivant, démarre ou
  // se termine), avec son heure ; jamais en boucle. L'heure : celle du dernier pas fait (tâche lue), sinon l'heure à laquelle
  // la relecture l'a vu, dite « erkannt ».
  let ZUVOR = null;
  const uhr = (iso) => { try { const d = new Date(iso); return Number.isFinite(d.getTime()) ? new Intl.DateTimeFormat("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }).format(d) : null; } catch { return null; } };
  PL.appFakten = () => {
    const L = PL.appLeben ? PL.appLeben() : null; if (!L || !L.gelesen) return [];
    const jetzt = new Map(L.zuege.map((z) => [z.key, z])), F = [];
    if (ZUVOR) {
      for (const [k, z] of jetzt) { const v = ZUVOR.get(k), zeit = z.seit ? `um ${uhr(z.seit)}` : `erkannt um ${uhr(new Date().toISOString())}`;
        if (!v) F.push({ art: "start", von: null, nach: z.von, z, text: `${z.name} · Schritt ${z.nr} · ${zeit}` });
        else if (v.nr !== z.nr || v.von !== z.von) F.push({ art: "weiter", von: v.von, nach: z.von, z, text: `${z.name} · Schritt ${z.nr} · ${zeit}` }); }
      for (const [k, v] of ZUVOR) if (!jetzt.has(k)) F.push({ art: "ende", von: v.von, nach: null, z: v, text: `${v.name} · nicht mehr unterwegs · erkannt um ${uhr(new Date().toISOString())}` });
    }
    ZUVOR = jetzt; return F;
  };
  // PLANSPIEL A5 17.12. : un pont (Bedingung) mesuré dans la file du Kompass ; null = pas lu (le pont reste gris « nicht gemessen »)
  PL.appBruecke = (id) => { const A = APP(), B = A && A.bruecken, m = /^bed\.(.+)$/.exec(String(id || "")), b = B && m ? B[m[1]] : null; return b && Number.isInteger(b.offen) ? b : null; };
  PL.sauber = (el) => { if (APP() && el) textSauber(el); };   // le même nettoyage, tout de suite (fiche, question, visite)
  // HOTFIX 19.12. (clé fix:planspiel_keine_fakezahlen_1219, posée par l'hôte dans PL_APP.lesen.ohneFakezahlen) : dans l'app, le
  // nombre « offen » d'une Bedingung n'est JAMAIS celui du monde factice (daten.json) : seulement le compte LU par le miroir
  // A5 (PL.appBruecke, s'il existe), sinon null — aucun nombre (« liefert », « misst », « nicht gemessen »). AUS : b.offen d'hier.
  PL.ohneFakezahlen = () => { const A = APP(); return !!A && (A.ohneFakezahlen === true || !!(A.lesen && A.lesen.ohneFakezahlen === true)); };   // A.ohneFakezahlen : posée par l'hôte AVANT les lectures
  // BODEN 1219 (clé fix:planspiel_boden_1219, lue comme TEXT_FIX dans la carte read_from déjà lue par l'hôte : PL_APP._q.karte ;
  // "an"/"ein" = AN) : les 4 textes du sol passent sur une rue libre (p3-karte.js bodenSetzen). AUS ou hors app : false, rien ne change.
  PL.bodenFix = () => { try { const A = window.PL_APP, k = A && A._q && A._q.karte, v = k && typeof k === "object" ? k["fix:planspiel_boden_1219"] : null; return v === "an" || v === "ein"; } catch { return false; } };
  PL.bedOffen = (b) => { if (!PL.ohneFakezahlen()) return b.offen; const r = PL.appBruecke ? PL.appBruecke(`bed.${b.key}`) : null; return r && Number.isInteger(r.offen) ? r.offen : null; };
  PL.app = { an: () => !!APP(), blatt, frage, fiche, chip, ohneZahl, stOhneZahl, textOhneZahl, wortSauber, textSauber, NG };
})();
