// ============================================================
//  PROJEKTIERUNG · LE RESTE DU FORMULAIRE (lecture élargie, pur)
//
//  Clé `projektierung:lesung_erweitert` (siplaModell.js, `wahl.erweitert`).
//  Ce que la lecture ne relevait pas encore et que la Sicherungsaufsicht lit
//  sur le plan avant de sortir :
//    Abschnitt 1 · 1.1 l'entreprise · 1.5.1 les plus grandes largeurs de
//                  travail et « Arbeiten im Nachbargleis Ja/Nein » · 1.9
//                  d'autres entreprises « zutreffend / nicht zutreffend » ;
//    Abschnitt 2 · 2.4 présence permanente de la Sicherungsaufsicht · 2.5.2
//                  Sicherungsüberwachung · 2.6 Sicherungskoordination · 2.7
//                  le Fahrdienstleiter · la case « Fristunterschreitung » ;
//    Abschnitt 3 · 3.3 Warnbereichsumschaltung · 3.7 Absperrposten ;
//    Abschnitt 5 · 5.3 les annexes cochées.
//
//  RIEN N'EST CALCULÉ ICI ET RIEN NE PILOTE UN CALCUL : ce sont des
//  indications lues, montrées dans le Lesebericht avec leur page. Une case
//  douteuse (« [?] », ou deux cases cochées) rend la valeur `null` et la
//  sécurité « unsicher » : la lecture ne tranche pas à la place du lecteur.
//
//  L'adresse e-mail imprimée en 1.1 n'est PAS reprise (une donnée de
//  personne dont la Projektierung n'a pas besoin) : la raison sociale et
//  l'adresse postale suffisent.
//
//  Entrée : les lignes du lecteur (siplaLesen.js) — `text`, `teile`, `seite`.
//  Sortie : des champs à poser sur le modèle, et leurs fiches de lecture
//  (`felder[pfad] = { seite, sicherheit }`), dans la forme de lesungBauen().
// ============================================================

const SICHER = "sicher";
const UNSICHER = "unsicher";
const FEHLT = "fehlt";
const glatt = (text) => String(text || "").replace(/\s*\|\s*/g, " ").replace(/\s+/g, " ").trim();
const zahl = (s) => { const n = Number(String(s).replace(/\./g, "").replace(",", ".")); return Number.isFinite(n) ? n : null; };
const KASTEN = "\\[(X| |\\?)\\]";

/**
 * Deux cases sur une ligne (« [X] Ja [ ] Nein ») → { wert: true|false|null, unsicher }.
 * `undefined` : la ligne ne porte pas ces deux cases.
 */
export function zweiKaesten(text, ja = "Ja", nein = "Nein") {
  const m = glatt(text).match(new RegExp(`${KASTEN}\\s*${ja}\\b.*?${KASTEN}\\s*${nein}(?![A-Za-zÄÖÜäöüß])`));
  if (!m) return undefined;
  if (m[1] === "?" || m[2] === "?" || (m[1] === "X" && m[2] === "X")) return { wert: null, unsicher: true };
  if (m[1] === "X") return { wert: true, unsicher: false };
  if (m[2] === "X") return { wert: false, unsicher: false };
  return { wert: null, unsicher: false };
}

const TITEL = /^\d\.\d{1,2}(?:\.\d)? [A-ZÄÖÜ]/;

/** Le morceau entre deux libellés : sa page, et ses lignes (le libellé de départ exclu). */
function block(zeilen, start, ende, hoechstens = 14) {
  const i = zeilen.findIndex((z) => start.test(z.text));
  if (i < 0) return null;
  // Le libellé de fin, ou à défaut n'importe quel titre numéroté du formulaire (« 2.6 … ») : un morceau ne déborde
  // jamais dans la section suivante, même si le libellé attendu manque dans une autre édition du formulaire.
  let j = zeilen.findIndex((z, k) => k > i && (ende.test(z.text) || TITEL.test(z.text)));
  if (j < 0 || j > i + 1 + hoechstens) j = Math.min(zeilen.length, i + 1 + hoechstens);
  return { seite: zeilen[i].seite ?? null, kopf: zeilen[i], zeilen: zeilen.slice(i + 1, j) };
}

/** Les lignes cochées d'un morceau : « [X] texte » → le texte ; `unsicher` si une case est douteuse. */
function angekreuzt(b) {
  const an = [];
  let unsicher = false;
  for (const z of b.zeilen) {
    const m = glatt(z.text).match(new RegExp(`^${KASTEN}\\s*(.+)$`));
    if (!m) continue;
    if (m[1] === "?") unsicher = true;
    if (m[1] === "X") an.push(m[2].trim());
  }
  return { an, unsicher };
}

const fiche = (seite, wert, unsicher = false) => ({ seite: seite ?? null, sicherheit: unsicher ? UNSICHER : wert == null ? FEHLT : SICHER });

/**
 * Abschnitt 1 : 1.1, 1.5.1, 1.9. `zeilen` : les lignes de CET Abschnitt 1.
 * @returns {{werte:object, felder:object}}  `felder` : par nom de champ (le chemin se compose chez l'appelant)
 */
export function abschnitt1Weitere(zeilen) {
  const werte = {};
  const felder = {};
  const setze = (feld, wert, seite, unsicher = false) => { if (wert != null) werte[feld] = wert; felder[feld] = fiche(seite, wert, unsicher); };

  const b11 = block(zeilen, /^1\.1 Ausführendes Unternehmen/, /^1\.2 /, 6);
  if (b11) {
    const text = glatt(b11.zeilen.map((z) => z.text).join(" ")).replace(/\S+@\S+/g, "").replace(/\s{2,}/g, " ").replace(/[\s,;]+$/, "").trim();
    setze("unternehmen", text || null, b11.seite);
  }

  // 1.5.1 · la ligne des plus grandes largeurs de travail : désignation, puis sa largeur si elle en a une.
  const iBreite = zeilen.findIndex((z) => /^Feldseite\b.*\[m\]\*/.test(glatt(z.text)));
  if (iBreite >= 0 && zeilen[iBreite + 1] && !/^\* Hinweise/.test(zeilen[iBreite + 1].text)) {
    const z = zeilen[iBreite + 1];
    const teile = (z.teile && z.teile.length ? z.teile.map((t) => t.text) : String(z.text).split(/\s*\|\s*/)).map((t) => String(t).trim()).filter(Boolean);
    const liste = [];
    for (const t of teile) {
      const m = t.match(/^(.*?)\s*(\d+(?:,\d+)?)$/);
      if (/^\d+(?:,\d+)?$/.test(t) && liste.length && liste[liste.length - 1].m == null) liste[liste.length - 1].m = zahl(t);
      else if (m && m[1] && /,/.test(m[2])) liste.push({ bezeichnung: m[1].trim(), m: zahl(m[2]) });
      else liste.push({ bezeichnung: t, m: null });
    }
    const mit = liste.filter((e) => e.m != null);
    setze("arbeitsbreite151", mit.length ? liste : null, z.seite);
  }

  const iNgl = zeilen.findIndex((z) => /ausdehnen:\s*$/.test(z.text));
  if (iNgl >= 0 && zeilen[iNgl + 1]) {
    const k = zweiKaesten(zeilen[iNgl + 1].text);
    if (k) setze("arbeitImNachbargleis", k.wert, zeilen[iNgl + 1].seite, k.unsicher);
  }

  const b19 = block(zeilen, /^1\.9 Weitere an den Arbeiten beteiligte Unternehmen/, /^(1\.10 |2\. |2\.1 )/, 4);
  if (b19) {
    const z = b19.zeilen.find((x) => zweiKaesten(x.text, "zutreffend", "nicht zutreffend"));
    if (z) { const k = zweiKaesten(z.text, "zutreffend", "nicht zutreffend"); setze("beteiligteUnternehmen", k.wert, z.seite, k.unsicher); }
  }
  return { werte, felder };
}

/**
 * Abschnitte 2, 3 et 5. `zeilen` : toutes les lignes du formulaire (en-têtes et pieds de page ôtés).
 * @returns {{abschnitt2:object, abschnitt3:object, abschnitt5:object, felder:object, hinweise:Array}}
 */
export function formularWeitere(zeilen) {
  const abschnitt2 = {};
  const abschnitt3 = {};
  const abschnitt5 = {};
  const felder = {};
  const hinweise = [];
  const setze = (ziel, name, feld, wert, seite, unsicher = false) => { if (wert != null) ziel[feld] = wert; felder[`${name}.${feld}`] = fiche(seite, wert, unsicher); };

  const b24 = block(zeilen, /^2\.4 Ständige Anwesenheit der Sicherungsaufsicht/, /^2\.5 /, 5);
  if (b24) {
    const z = b24.zeilen.find((x) => zweiKaesten(x.text));
    if (z) { const k = zweiKaesten(z.text); setze(abschnitt2, "abschnitt2", "sakraStaendig", k.wert, z.seite, k.unsicher); }
  }

  const b252 = block(zeilen, /^2\.5\.2 Sicherungsüberwachung/, /^2\.6 /, 8);
  if (b252) {
    const bau = b252.zeilen.find((x) => /Bauüberwachung wahrnehmen/.test(x.text));
    const ohneBau = { ...b252, zeilen: b252.zeilen.filter((x) => x !== bau) };
    const a = angekreuzt(ohneBau);
    setze(abschnitt2, "abschnitt2", "ueberwachung", a.an.join(" · ") || null, b252.seite, a.unsicher);
    const k = bau ? zweiKaesten(bau.text, "ja", "nein") : undefined;
    if (k) setze(abschnitt2, "abschnitt2", "ueberwachungAuchBau", k.wert, bau.seite, k.unsicher);
  }

  const b26 = block(zeilen, /^2\.6 Sicherungskoordination erfolgt durch/, /^2\.7 /, 6);
  if (b26) {
    const a = angekreuzt(b26);
    const frei = glatt(b26.zeilen.filter((x) => !/^\[(X| |\?)\]/.test(x.text)).map((x) => x.text).join(" "));
    setze(abschnitt2, "abschnitt2", "koordination", a.an.join(" · ") || frei || null, b26.seite, a.unsicher);
  }

  const b27 = block(zeilen, /^2\.7 Zuständiger Fahrdienstleiter/, /^2\.8 /, 6);
  if (b27) setze(abschnitt2, "abschnitt2", "fahrdienstleiter", glatt(b27.zeilen.map((x) => x.text).join(" ")).replace(/[\s,;]+$/, "") || null, b27.seite);

  const iFrist = zeilen.findIndex((z) => /^Nur bei Fristunterschreitung auszufüllen!/.test(z.text));
  if (iFrist >= 0 && zeilen[iFrist + 1]) {
    const m = glatt(zeilen[iFrist + 1].text).match(new RegExp(`^${KASTEN}\\s*Die Arbeiten wurden nicht mindestens`));
    if (m) {
      const wert = m[1] === "X" ? true : m[1] === " " ? false : null;
      setze(abschnitt2, "abschnitt2", "fristunterschreitung", wert, zeilen[iFrist + 1].seite, m[1] === "?");
      if (wert === true) hinweise.push({ code: "lesung_fristunterschreitung", seite: zeilen[iFrist + 1].seite ?? null });
    }
  }

  const b33 = block(zeilen, /^3\.3 Die Warnbereichsumschaltung erfolgt/, /^3\.4 /, 5);
  if (b33) {
    const a = angekreuzt(b33);
    const art = (t) => (/^automatisch/.test(t) ? "automatisch" : /^halbautomatisch/.test(t) ? "halbautomatisch" : /^händisch/.test(t) ? "haendisch" : null);
    const arten = a.an.map(art).filter(Boolean);
    setze(abschnitt3, "abschnitt3", "warnbereichsumschaltung", arten.length === 1 ? arten[0] : null, b33.seite, a.unsicher || arten.length > 1);
  }

  const b37 = block(zeilen, /^3\.7 Anzahl und Standorte der Absperrposten/, /^3\.8 /, 8);
  if (b37) {
    const text = glatt(b37.zeilen.filter((x) => !/^Begründung wenn einem Absperrposten/.test(x.text)).map((x) => x.text).join(" "));
    setze(abschnitt3, "abschnitt3", "absperrposten", text || null, b37.seite);
  }

  const b53 = block(zeilen, /^5\.3 Anlagen zum Sicherungsplan/, /^(5\.4 |6\. |Für die )/, 24);
  if (b53) {
    const liste = [];
    let unsicher = false;
    for (const z of b53.zeilen) {
      const m = glatt(z.text).match(new RegExp(`^${KASTEN}\\s*Anlage (\\d+)\\s*(.*)$`));
      if (m) { if (m[1] === "?") unsicher = true; liste.push({ nr: Number(m[2]), titel: m[3].trim(), an: m[1] === "X" ? true : m[1] === " " ? false : null }); }
      // la suite d'un titre coupé en fin de ligne (« … Anlage » / « 3) »)
      else if (liste.length && !/^\[/.test(z.text)) liste[liste.length - 1].titel = `${liste[liste.length - 1].titel} ${glatt(z.text)}`.trim();
    }
    setze(abschnitt5, "abschnitt5", "anlagen", liste.length ? liste : null, b53.seite, unsicher);
  }
  return { abschnitt2, abschnitt3, abschnitt5, felder, hinweise };
}
