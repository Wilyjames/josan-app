// ============================================================
//  PROJEKTIERUNG · UN SIPLA INVENTÉ POUR LES BANCS
//
//  Rien ici ne vient d'un plan réel : la firme, les lieux, les numéros et les
//  km sont inventés. Seuls les LIBELLÉS du formulaire 132.0118V10 sont ceux
//  du vrai formulaire, parce que ce sont eux que le lecteur reconnaît.
//
//  Une ligne s'écrit comme le lecteur la rend : « a  |  b » pour deux
//  morceaux éloignés, « [X] » et « [ ] » pour les cases.
// ============================================================

/** Une ligne de texte courant ; les morceaux séparés par « | » sont éloignés. */
export function z(text) {
  let x = 30;
  const teile = String(text).split("  |  ").map((t) => {
    const teil = { x0: x, x1: x + t.length * 5, text: t };
    x = teil.x1 + 40;
    return teil;
  });
  return { y: 0, text, teile };
}

/** Une ligne de tableau : le libellé à gauche, les valeurs sous leurs colonnes. */
export function reihe(label, werte) {
  const teile = [{ x0: 33, x1: 33 + label.length * 5, text: label }];
  for (const [xm, text] of werte) teile.push({ x0: xm - text.length * 2.5, x1: xm + text.length * 2.5, text });
  teile.sort((a, b) => a.x0 - b.x0);
  return { y: 0, text: teile.map((t) => t.text).join("  |  "), teile };
}

const kasten = (an) => (an ? "[X]" : "[ ]");

export function kopf({ nummer = "XX9-26-00001", betra = "", ausgabe = "2.0" } = {}) {
  return [
    z("Eingangsdatum: 02.03.2026  |  Abschnitt 1 Nr.: TESTTEST001"),
    z(`Sicherungsplan Nr. ${nummer} zu Betra Nr.${betra ? ` ${betra}` : ""}`),
    z("Sicherungsplan"),
    z("In Kraft ab 09.03.2026  |  um  |  08:00  |  Uhr,"),
    z("Außer Kraft ab 20.03.2026  |  um  |  17:00  |  Uhr"),
    ausgabe === "2.0"
      ? z("Seite 1  |  132.0118V10 Sicherungsplan (Muster), Version 2.0  |  Gültig ab: 01.05.2026")
      : z("Seite 1  |  132.0118V10 Sicherungsplan  |  Gültig ab: 16.01.2023"),
  ];
}

/** Abschnitt 1. `art` : "fest" | "wandernd" | "punktuell". */
export function abschnitt1({ art = "wandernd", laengeM = "60,00", kmVon = "12,400", kmBis = "13,000", punkte = [], raeumzeit = "gesperrt", maschinen = [["1", "Messwagen", "0"]], bahnhof = false } = {}) {
  const zeilen = [
    z("1. Angaben des ausführenden Unternehmens zur Arbeitsstelle"),
    z("1.2 Art der Arbeiten"),
    z("Gleismessung (Banc)"),
    z("1.3 Lage der Arbeitsstelle siehe bemaßte Skizze einschließlich der Arbeitsbereiche für Maschinen/Geräte"),
  ];
  if (!bahnhof) zeilen.push(z("[X] Freie Strecke  |  [ ] Arbeiten neben dem Gleis"));
  // En gare, le formulaire nomme la Betriebsstelle et écrit « von km: » ;
  // en pleine voie, il nomme la VzG-Strecke et écrit « von km ».
  if (bahnhof) {
    zeilen.push(
      z("[X] Bahnhof  |  [ ] Arbeiten neben dem Gleis"),
      z("Betriebsstelle: Musterstadt Hbf"),
      z("Gleis(e)/Weiche(n)/Signal(e) Nr. Gleis 7 von A-Sig 7P bis A-Sig 7N"),
      z(`von km: ${kmVon}  |  bis km: ${kmBis}`),
    );
  } else {
    zeilen.push(
      z("VzG-Strecken Nr.: 9999-1 / VzG-Strecke: Musterstadt - Beispielheim"),
      z("Gleis (v./n. Bf.) / Weiche / Signal  |  Richtungsgleis zwischen den Signalen 11A und 22B"),
      z(`von km ${kmVon}  |  bis km ${kmBis}`),
    );
  }
  zeilen.push(z("Art der Arbeitsstelle:"));
  if (art === "fest") zeilen.push(z("[X] feste Arbeitsstelle"), z(`Länge der Arbeitsstelle (optional): ${laengeM} m`));
  if (art === "wandernd") {
    zeilen.push(
      z("[X] kontinuierlich wandernde Arbeitsstelle (z.B. Begehungen, durchlaufende Tätigkeiten),"),
      z("Arbeitsfortschritt: 300,00 m pro Std."),
      z(`Länge des wandernden Arbeitsbereiches ${laengeM} m`),
    );
  }
  if (art === "punktuell") {
    zeilen.push(z("[X] punktuelle Arbeitsstelle"));
    for (const p of punkte) zeilen.push(z(p.join("  |  ")));
  }
  zeilen.push(
    z("1.4 Dauer der Arbeiten einschließlich Vor- und Nacharbeiten sowie Auf- und Abrüstzeiten von"),
    z("Maschinen/Geräten innerhalb der Arbeitsstelle (am/von – bis, Datum, Uhrzeit)"),
    z("09.03.2026 / 08:00 Uhr - 20.03.2026 / 17:00 Uhr"),
    z("1.5 Beschreibung der Arbeitsstelle"),
    z("Gleichzeitig an der Arbeitsstelle anwesende Beschäftigte: 2"),
    z(`Räumzeit (Arbeitsgleis): ${raeumzeit}`),
    z("Anzahl  |  Maschine  |  Störschallpegel [dB(A)]"),
  );
  for (const m of maschinen) zeilen.push(z(`${m[0]} ${m[1]}  |  ${m[2]}`));
  return zeilen;
}

/** Bloc 2.1.x : mesures 1 et 2, sous-case « höchstens 20 km/h ». */
export function arbeitsgleis({ name = "9999-1, von Musterstadt nach Beispielheim", km = "von km 12,400 bis km 13,000", massnahme = 1, hoechstens20 = false, warnung = false } = {}) {
  return [
    z(`Arbeitsgleis (Freie Strecke von/nach; Bahnhof Gleis Nr.): ${name}`),
    z("Lage der Arbeitsstelle (km von/bis):"),
    z(km),
    z("Dauer der Arbeiten (am/von - bis, Datum, Uhrzeit):"),
    z("Sicherungsmaßnahme  |  Ausschlusskriterium"),
    z(`1 ${kasten(massnahme === 1)} es finden keine Fahrten statt  |  [ ] Belastung des Fahrdienstleiters`),
    z(`2 ${kasten(massnahme === 2)} es finden Fahrten im Arbeitsgleis statt  |  [ ] Baustellenspezifische Gründe`),
    z(`${kasten(warnung)} Warnung mittels ATWS/Sipo`),
    z(`${kasten(hoechstens20)} Fahren mit höchstens 20 km/h`),
    z(`3 ${kasten(massnahme === 3)} ATWS und Überwachungsposten  |  [ ] tGefährdung größer tBauzeit`),
    z(`4 ${kasten(massnahme === 4)} Sicherungsposten mit Handschalter für Warnsystem und  |  [ ] Baustellenspezifische Gründe`),
    z(`5 ${kasten(massnahme === 5)} Benachrichtigung von Arbeitsstellen auf der freien Strecke [ ] Gleis im Bahnhof`),
    z(`6 ${kasten(massnahme === 6)} persönliches Warngerät mit zusätzlichem Überwachungs- [ ] persönliche Warnung (derzeit nicht zugelassen)`),
    z(`7 ${kasten(massnahme === 7)} Sicherungsposten  |  [ ] keine Sicht auf den Beginn der Annäherungsstrecke`),
  ];
}

/** Bloc 2.2.x : `massnahme` 1…8, ou une liste pour cocher deux mesures. */
export function nachbargleis({ name = "9999-2, von Beispielheim nach Musterstadt", km = "von km 12,400 bis km 13,000", massnahme = 5, erhoehung = false, sicherungsposten = false, asa = false, besondere = false } = {}) {
  const an = (n) => kasten(Array.isArray(massnahme) ? massnahme.includes(n) : massnahme === n);
  return [
    z(`Nachbargleis (Freie Strecke von/nach; Bahnhof Gleis Nr.): ${name}`),
    z("Betroffener Bereich des Nachbargleises (km von/bis):"),
    z(km),
    z("Die Arbeiten werden durchgeführt"),
    z("[X] im gesperrten Arbeitsgleis oder im Baugleis"),
    z(`${kasten(erhoehung)} Erhöhung der Sicherheitsfrist`),
    z(`${kasten(besondere)} siehe Abschnitt 2.13 (Besondere Sicherungsmaßnahme)`),
    z(`${kasten(asa)} Signalabhängige Arbeitsstellen-Sicherungsanlage (AKA L90 nur Strecken Ma-Stg und Han-Wü`),
    z(`1 ${an(1)} UV - Sperrung  |  [ ] Belastung des Fahrdienstleiters`),
    z(`2 ${an(2)} Feste Absperrung  |  [ ] Gleisabstand zu gering`),
    z(`3 ${an(3)} Feste Absperrung in Kombination mit ATWS  |  [ ] tGefährdung größer tBauzeit`),
    z(`4 ${an(4)} ATWS  |  [ ] Baustellenspezifische Gründe`),
    z(`5 ${an(5)} Sicherungsposten mit Handschalter für Warnsystem  |  [ ] Baustellenspezifische Gründe`),
    z(`6 ${an(6)} Benachrichtigung von Arbeitsstellen auf der freien Strecke [ ] Gleis im Bahnhof`),
    z(`7 ${an(7)} persönliches Warngerät mit zusätzlichem  |  [ ] persönliche Warnung derzeit nicht zugelassen`),
    z("8 Absperrposten oder Sicherungsposten (gleichberechtigte Sicherungsmaßnahmen)"),
    z(`${an(8)} Absperrposten  |  ${kasten(sicherungsposten)} Sicherungsposten`),
  ];
}

/** Les tableaux 2.8 et 2.9. `spalten` : [["agl1", xm], …] — l'ordre peut différer entre les deux. */
export function tabellen28und29({ spalten28, spalten29, vzul, v, fahrten }) {
  const titel = (k) => `${k.startsWith("agl") ? "Arbeitsgleis" : "Nachbargleis"} ${k.slice(3)}`;
  const kopfzeile = (spalten) => reihe("", spalten.map(([k, xm]) => [xm, titel(k)])).teile.slice(1);
  const mitKopf = (spalten) => { const teile = kopfzeile(spalten); return { y: 0, text: teile.map((t) => t.text).join("  |  "), teile }; };
  return [
    z("2.8 Zulässige Geschwindigkeit vzul (VzG, Betriebsstellenbuch, ...)"),
    mitKopf(spalten28),
    reihe("vzul [km/h]", spalten28.map(([k, xm]) => [xm, String(vzul[k])])),
    z("2.9 Für die Dauer der Arbeiten gilt"),
    mitKopf(spalten29),
    reihe("Fahrten", spalten29.map(([k, xm]) => [xm, fahrten[k]])),
    reihe("Geschwindigkeit [km/h]", spalten29.filter(([k]) => v[k] != null).map(([k, xm]) => [xm, String(v[k])])),
  ];
}

export function texte({ t210 = "Feldseitig, außerhalb des Gefahrenbereichs.", t211 = "Gleise sind zum Überqueren zu sperren.", t212 = "entfällt", t214 = "entfällt", t216 = "entfällt" } = {}) {
  return [
    z("2.10 Lage des Sicherheitsraums (z. B. Feldseite; ggf. Skizze):"), z(t210),
    z("2.11 Folgende Sicherungsmaßnahmen für den Weg zur und von der Arbeitsstelle bzw. für Baustellenlogistik im"),
    z("Gleisbereich werden angeordnet (Angaben im Abschnitt 1.6 beachten!):"), z(t211),
    z("2.12 Die Ausschaltung von einzelnen ATWS – Ketten ist aus Lärmschutzgründen wie folgt vorgesehen:"), z(t212),
    z("2.13 Besondere Sicherungsmaßnahme (aus Abschnitt 2.2)"), z("entfällt"),
    z("2.14 Zusätzliche Sicherungsmaßnahmen (z.B. Öffnen von FA, Überschreiten von Gleisen etc.)"), z(t214),
    z("2.15 Ergänzende Regelungen bei festen Absperrungen im Geschwindigkeitsbereich 121 km/h bis 160 km/h"), z("entfällt"),
    z("2.16 Weitere Angaben (z. B. Einsatz von Überwachungsposten erforderlich, Gleisbereich unter/über dem Gleis,"),
    z("zusätzliche Warnsignalgeber auf Fahrzeugen, zusätzliche Sicherungsmaßnahmen zu 2.1 und 2.2):"), z(t216),
    z("Nur bei Fristunterschreitung auszufüllen!"),
  ];
}

/** Une page de formulaire. */
export const seite = (nr, zeilen, mehr = {}) => ({ nr, breite: 595, hoehe: 842, drehung: 0, zeilen, bilder: [], pfade: 0, ...mehr });

/**
 * Le cas d'école : pleine voie, Arbeitsgleis sans circulation, une voie
 * voisine en mesure 5 à 110 km/h, une seconde en UV-Sperrung. Les colonnes
 * de 2.9 sont dans un autre ordre que celles de 2.8, comme sur les vrais plans.
 */
export function schulfall(mehr = {}) {
  return [
    seite(1, [...kopf(mehr.kopf), ...abschnitt1(mehr.abschnitt1)]),
    seite(2, [
      z("2.1 Sicherungsmaßnahmen vor Fahrten im Arbeitsgleis:"),
      ...arbeitsgleis(mehr.agl),
      z("2.2 Sicherungsmaßnahmen vor Fahrten im Nachbargleis:"),
      ...nachbargleis(mehr.ngl1),
      ...nachbargleis({ name: "9998-1, von Musterstadt nach Dorfhausen", massnahme: 1, ...mehr.ngl2 }),
      z("2.3 Durchführung der Sicherungsmaßnahme"),
      z("Banc Sicherung GmbH, Teststraße 1, 00000 Musterstadt"),
    ]),
    seite(3, tabellen28und29({
      spalten28: [["agl1", 250], ["ngl1", 400], ["ngl2", 550]],
      spalten29: [["agl1", 250], ["ngl2", 400], ["ngl1", 550]],
      vzul: { agl1: 120, ngl1: 120, ngl2: 80 },
      v: { agl1: 0, ngl1: 110, ngl2: 0 },
      fahrten: { agl1: "Nein", ngl1: "Ja, aus beiden", ngl2: "Nein" },
      ...mehr.tabellen,
    }), { breite: 842, hoehe: 595, drehung: 270 }),
    seite(4, texte(mehr.texte)),
    seite(5, [z("Anlage zu Abschnitt 1"), z("Lageplanskizze")], { bilder: [{ x: 40, y: 80, breite: 500, hoehe: 300 }] }),
  ];
}
