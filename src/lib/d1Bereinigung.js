// ============================================================
//  QCM LOS-D1 (30.10.2026) — DIE BEREINIGUNG DER MITARBEITER-AKTEN.
//  Reine Funktionen. Kein Netz, kein Token, kein Schreiben: dieses Modul
//  RECHNET nur. Die Skripte unter `scripts/v10/daten/` sind dünne Hüllen,
//  und den LAUF macht der Deploy.
//
//  INHABER (QCM-2026-10-30.md), alle fünf Antworten "a":
//    C12   « Non : contrôle par le serveur, puis nettoyage des doublons
//            d'après une liste chiffrée »  → Server: Migration 20261031123800 ;
//            die bezifferte Liste: hier.
//    D1    « Les supprimer via la corbeille, après sauvegarde et aperçu »
//    D14   « Liste chiffrée pour vous (sans noms), puis correction à la main »
//    D15   « Supprimer après sauvegarde et aperçu de la liste »
//    D1.b  « Mettre le doublon à la corbeille (avec sauvegarde, réversible) ;
//            pour les doublons avec connexion, régler le compte d'abord »
//
//  WAS DARAUS FOLGT, UND WAS DIESES MODUL DESHALB GARANTIERT:
//   1. NICHTS WIRD HART GELÖSCHT. Was geht, geht in den Korb
//      (`papierkorb_ablegen`, 20261030270000) und ist mit
//      `papierkorb_wiederherstellen(id)` umkehrbar.
//   2. REIHENFOLGE: Liste → Sicherung → Vorschau → Lauf (Deploy) → Rückweg.
//   3. KEINE NAMEN in der Liste für den Inhaber (D14). `bezifferteListe`
//      gibt Zahlen und IDs. Namen dienen hier nur dem GRUPPIEREN und
//      verlassen die Funktion nicht.
//   4. VON HAND (D14): dieses Modul korrigiert nichts selbst. Es legt die
//      Liste vor; die Korrektur trifft ein Mensch.
//   5. LOGIN VOR AKTE (D1.b): eine Doublette mit Konto wird NICHT zum Korb
//      vorgeschlagen, solange das Konto nicht geregelt ist. Sie erscheint
//      als `gesperrt` mit dem Grund.
//   6. ANHALTEN, WENN DIE ZAHL ABWEICHT (ORGANISATION.md §8): `zahlStimmt`
//      vergleicht die Vorschau mit dem Stand im Augenblick des Laufs.
// ============================================================

/** Ein Feld gilt als gefüllt, wenn es nach dem Trimmen etwas trägt. */
const voll = (x) => String(x == null ? "" : x).trim() !== "";

/** Der Vergleichsschlüssel eines Namens: nur zum GRUPPIEREN, nie zur Ausgabe. */
export function nameSchluessel(name) {
  return String(name == null ? "" : name)
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

/** Die Personalnummer, vergleichbar gemacht (führende Nullen zählen nicht). */
export function persNrSchluessel(nr) {
  const s = String(nr == null ? "" : nr).trim().replace(/^0+/, "");
  return s === "" ? "" : s.toLowerCase();
}

/** Die Felder, die eine Akte "nicht leer" machen. `id` und `name` zählen
 *  NICHT: eine Probe-Akte trägt genau die und sonst nichts. */
export const INHALT_FELDER = ["email", "tel", "telefon", "personalnummer", "persNr",
  "eintritt", "austritt", "vertrag", "funktion", "adresse", "geburtsdatum", "iban"];

/** D1 — die leeren Probe-Akten: Akte ohne jeden Inhalt und ohne Bezug.
 *  `bezug` sagt, welche IDs anderswo vorkommen (Schichten, Lohn, Konten …);
 *  eine Akte mit Bezug ist nie "leer", auch wenn ihre Felder leer sind. */
export function probeAkten(mitarbeiter = [], bezug = new Set()) {
  return (Array.isArray(mitarbeiter) ? mitarbeiter : [])
    .filter((m) => m && voll(m.id))
    .filter((m) => !INHALT_FELDER.some((f) => voll(m[f])))
    .filter((m) => !bezug.has(String(m.id)))
    .map((m) => ({ id: String(m.id), grund: "leere Akte, kein Bezug" }));
}

/** D1.b / D14 — Doubletten: zwei Akten, die denselben Namensschlüssel tragen.
 *  Rend je Gruppe die IDs, die ÄLTESTE zuerst (sie bleibt). */
export function doppelteAkten(mitarbeiter = []) {
  const nach = new Map();
  for (const m of (Array.isArray(mitarbeiter) ? mitarbeiter : [])) {
    if (!m || !voll(m.id) || !voll(m.name)) continue;
    const k = nameSchluessel(m.name);
    if (!k) continue;
    if (!nach.has(k)) nach.set(k, []);
    nach.get(k).push(String(m.id));
  }
  const out = [];
  let n = 0;
  for (const ids of nach.values()) {
    if (ids.length < 2) continue;
    n += 1;
    out.push({ gruppe: n, akten: ids.length, bleibt: ids[0], doubletten: ids.slice(1) });
  }
  return out;
}

/** D14 — doppelte Personalnummern. Dieselbe Nummer auf zwei Akten. */
export function doppeltePersonalnummern(mitarbeiter = []) {
  const nach = new Map();
  for (const m of (Array.isArray(mitarbeiter) ? mitarbeiter : [])) {
    if (!m || !voll(m.id)) continue;
    const k = persNrSchluessel(m.personalnummer != null ? m.personalnummer : m.persNr);
    if (!k) continue;
    if (!nach.has(k)) nach.set(k, []);
    nach.get(k).push(String(m.id));
  }
  let n = 0;
  const out = [];
  for (const ids of nach.values()) {
    if (ids.length < 2) continue;
    n += 1;
    out.push({ gruppe: n, akten: ids.length, akten_ids: ids });
  }
  return out;
}

/** D14 — Fälle ohne Bezug: ein Konto, dessen `mitarbeiter_id` auf keine Akte
 *  zeigt, und eine Akte, auf die kein Konto und nichts sonst zeigt. */
export function ohneBezug(mitarbeiter = [], profile = [], bezug = new Set()) {
  const akten = new Set((Array.isArray(mitarbeiter) ? mitarbeiter : [])
    .filter((m) => m && voll(m.id)).map((m) => String(m.id)));
  const kontoOhneAkte = (Array.isArray(profile) ? profile : [])
    .filter((p) => p && voll(p.mitarbeiter_id) && !akten.has(String(p.mitarbeiter_id)))
    .map((p) => ({ konto_id: String(p.id), zeigt_auf: String(p.mitarbeiter_id) }));
  const verknuepft = new Set((Array.isArray(profile) ? profile : [])
    .filter((p) => p && voll(p.mitarbeiter_id)).map((p) => String(p.mitarbeiter_id)));
  const akteOhneAlles = [...akten]
    .filter((id) => !verknuepft.has(id) && !bezug.has(id))
    .map((id) => ({ id }));
  return { kontoOhneAkte, akteOhneAlles };
}

/** D15 — Testkonten. `muster` sind die Merkmale, die ein Testkonto ausweisen
 *  (vom Aufrufer gesetzt, nicht geraten): Teile der E-Mail, kleingeschrieben. */
export function testKonten(profile = [], muster = []) {
  const m = (Array.isArray(muster) ? muster : []).map((x) => String(x).toLowerCase()).filter(Boolean);
  if (!m.length) return [];
  return (Array.isArray(profile) ? profile : [])
    .filter((p) => p && voll(p.id) && voll(p.email))
    .filter((p) => m.some((x) => String(p.email).toLowerCase().includes(x)))
    .map((p) => ({ konto_id: String(p.id), merkmal: m.find((x) => String(p.email).toLowerCase().includes(x)) }));
}

/** K1E-02 (Bauliste B-08) — das Standardmuster aus der Konfiguration
 *  (`scripts/v10/daten/d15-testkonten-muster.json`). Nur bauliche Merkmale
 *  einer E-Mail (eine Domäne `@…` oder ein Plus-Zusatz `+…`), NIE ein Name:
 *  alles andere wird verworfen und gemeldet. */
export function testMusterAusKonfig(konfig) {
  const roh = konfig && Array.isArray(konfig.muster) ? konfig.muster : [];
  const muster = [], verworfen = [];
  for (const x of roh) {
    const s = String(x == null ? "" : x).trim().toLowerCase();
    if (/^[@+][a-z0-9._+-]{3,}$/.test(s)) muster.push(s);
    else verworfen.push(String(x));
  }
  return { muster: [...new Set(muster)], verworfen };
}

/** K1E-02 (Bauliste B-08) — D15, DIE KANDIDATEN. Ein Konto ist nur dann
 *  Kandidat, wenn ALLE DREI Merkmale zutreffen; trifft eines nicht zu, BLEIBT
 *  es, mit Grund:
 *   1. es passt auf das Testkonto-Muster (`testKonten`);
 *   2. es hat KEINEN Bezug — keine Schicht, kein Lohn, keine Unterschrift,
 *      keine Geste, kein Dokument. `kontoBezug` sind die Konto-IDs bzw.
 *      E-Mails, die dort vorkommen (vom Export geliefert). `kontoBezug`
 *      `null` heißt UNGEPRÜFT: dann bleibt jedes Konto;
 *   3. es ist mit KEINER echten Personalakte verknüpft — weder über
 *      `mitarbeiter_id` noch über dieselbe E-Mail. Zeigt `mitarbeiter_id`
 *      irgendwohin und liegen keine Akten vor, gilt das als nicht geprüft.
 *  Diese Funktion löscht nichts; sie sagt nur, wer Kandidat wäre. */
export function testKontoKandidaten({ profile = [], muster = [], mitarbeiter = [], kontoBezug = null } = {}) {
  const treffer = testKonten(profile, muster);
  const nachId = new Map((Array.isArray(profile) ? profile : [])
    .filter((p) => p && voll(p.id)).map((p) => [String(p.id), p]));
  const akten = (Array.isArray(mitarbeiter) ? mitarbeiter : []).filter((m) => m && voll(m.id));
  const aktenIds = new Set(akten.map((m) => String(m.id)));
  const aktenMails = new Set(akten.filter((m) => voll(m.email)).map((m) => String(m.email).trim().toLowerCase()));
  const bezug = kontoBezug == null ? null
    : new Set([...kontoBezug].map((x) => String(x == null ? "" : x).trim().toLowerCase()).filter(Boolean));
  const kandidaten = [], bleiben = [];
  for (const t of treffer) {
    const p = nachId.get(t.konto_id) || {};
    const mail = String(p.email || "").trim().toLowerCase();
    const gruende = [];
    if (bezug == null) gruende.push("Bezug nicht geprüft (kontoBezug fehlt)");
    else if (bezug.has(t.konto_id.toLowerCase()) || (mail && bezug.has(mail)))
      gruende.push("hat Bezug (Schicht, Lohn, Unterschrift, Geste oder Dokument)");
    if (voll(p.mitarbeiter_id)) {
      if (!akten.length) gruende.push("Akte nicht geprüft (keine Akten im Export)");
      else if (aktenIds.has(String(p.mitarbeiter_id))) gruende.push("mit einer Personalakte verknüpft");
    }
    if (mail && aktenMails.has(mail)) gruende.push("E-Mail einer Personalakte");
    if (gruende.length) bleiben.push({ ...t, grund: gruende });
    else kandidaten.push(t);
  }
  return { kandidaten, bleiben };
}

/** C12 — Akten mit mehr als einem Konto. Spiegel von `c12_doppelte_konten()`,
 *  damit die Liste auch ohne Datenbank gerechnet werden kann. */
export function doppelteKonten(profile = []) {
  const nach = new Map();
  for (const p of (Array.isArray(profile) ? profile : [])) {
    if (!p || !voll(p.id) || !voll(p.mitarbeiter_id)) continue;
    const k = String(p.mitarbeiter_id);
    if (!nach.has(k)) nach.set(k, []);
    nach.get(k).push({ id: String(p.id), aktiv: p.aktiv !== false });
  }
  const out = [];
  for (const [maId, konten] of nach) {
    if (konten.length < 2) continue;
    out.push({ mitarbeiter_id: maId, konten: konten.length,
      aktive_konten: konten.filter((k) => k.aktiv).length,
      konto_ids: konten.map((k) => k.id) });
  }
  return out.sort((a, b) => b.konten - a.konten || a.mitarbeiter_id.localeCompare(b.mitarbeiter_id));
}

/** Ein kurzer, stabiler Verweis auf eine ID — OHNE den Klartext.
 *
 *  WARUM ES DEN BRAUCHT (gemessen, nicht vermutet): die IDs dieses Hauses sind
 *  aus dem Namen gebildet (`anna-a`, `bert-b`). Eine "Liste der IDs" trägt
 *  damit die Namen weiter, und D14 verlangt ausdrücklich eine Liste OHNE
 *  Namen. Die Liste für den Inhaber nennt deshalb Nummern und dieses Kürzel;
 *  die Zuordnung Nummer → ID steht getrennt in `schluesselTabelle` und bleibt
 *  im Haus, für die Korrektur von Hand.
 *
 *  KEIN GEHEIMNIS: das ist ein Etikett, kein Schutz. FNV-1a, damit das Modul
 *  rein bleibt und ohne `crypto` läuft. Wer die ID-Liste hat, kann es
 *  zurückrechnen — das ist in Ordnung, denn der Zweck ist nur, dass in der
 *  Liste, die das Haus verlässt, kein Name im Klartext steht. */
export function kuerzel(id) {
  let h = 0x811c9dc5;
  const s = String(id == null ? "" : id);
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return "K-" + h.toString(16).padStart(8, "0");
}

/** D14 — die Zuordnung Nummer/Kürzel → ID. SIE BLEIBT IM HAUS: sie ist das
 *  Gegenstück zur Liste des Inhabers und dient der Korrektur von Hand. */
export function schluesselTabelle(ids = []) {
  return [...new Set((Array.isArray(ids) ? ids : []).map((x) => String(x)).filter(Boolean))]
    .sort()
    .map((id, i) => ({ nr: i + 1, kuerzel: kuerzel(id), id }));
}

/** D14 (und C12 zweiter Teil) — DIE BEZIFFERTE LISTE FÜR DEN INHABER.
 *  Nummern, Zahlen und Kürzel. KEINE Namen, keine E-Mail, keine Telefonnummer
 *  und KEINE Klartext-ID (die IDs tragen hier Namen, siehe `kuerzel`). */
export function bezifferteListe({ mitarbeiter = [], profile = [], bezug = new Set(), testMuster = [], kontoBezug = null } = {}) {
  const doppel = doppelteAkten(mitarbeiter);
  const persNr = doppeltePersonalnummern(mitarbeiter);
  const ohne = ohneBezug(mitarbeiter, profile, bezug);
  const probe = probeAkten(mitarbeiter, bezug);
  // K1E-02 : Testkonten nur mit allen drei Merkmalen. `bezug` zählt für Konten
  // mit (enger, nie weiter). `kontoBezug` fehlt oder ist null = UNGEPRÜFT: dann
  // hält es alle (Standard null, Auflage R8 — kein Konto wird zu Unrecht Kandidat).
  const d15 = testKontoKandidaten({ profile, muster: testMuster, mitarbeiter,
    kontoBezug: kontoBezug == null ? null : [...kontoBezug, ...bezug] });
  const tests = d15.kandidaten;
  const konten = doppelteKonten(profile);
  const k = kuerzel;
  return {
    stand: { akten: mitarbeiter.length, konten: profile.length },
    zahlen: {
      doppelteAkten: doppel.length,
      betroffeneAkten: doppel.reduce((a, g) => a + g.akten, 0),
      doppeltePersonalnummern: persNr.length,
      kontenOhneAkte: ohne.kontoOhneAkte.length,
      aktenOhneAlles: ohne.akteOhneAlles.length,
      leereProbeAkten: probe.length,
      testKonten: tests.length,
      testKontenBleiben: d15.bleiben.length,
      aktenMitMehrerenKonten: konten.length,
    },
    // Ab hier nur Nummern und Kürzel: diese Liste darf das Haus verlassen.
    doppelteAkten: doppel.map((g) => ({ gruppe: g.gruppe, akten: g.akten,
      bleibt: k(g.bleibt), doubletten: g.doubletten.map(k) })),
    doppeltePersonalnummern: persNr.map((g) => ({ gruppe: g.gruppe, akten: g.akten,
      akten_ids: g.akten_ids.map(k) })),
    kontenOhneAkte: ohne.kontoOhneAkte.map((x, i) => ({ nr: i + 1, konto: k(x.konto_id), zeigt_auf: k(x.zeigt_auf) })),
    aktenOhneAlles: ohne.akteOhneAlles.map((x, i) => ({ nr: i + 1, akte: k(x.id) })),
    leereProbeAkten: probe.map((x, i) => ({ nr: i + 1, akte: k(x.id), grund: x.grund })),
    testKonten: tests.map((x, i) => ({ nr: i + 1, konto: k(x.konto_id), merkmal: x.merkmal })),
    testKontenBleiben: d15.bleiben.map((x, i) => ({ nr: i + 1, konto: k(x.konto_id), merkmal: x.merkmal, grund: x.grund })),
    aktenMitMehrerenKonten: konten.map((x, i) => ({ nr: i + 1, akte: k(x.mitarbeiter_id),
      konten: x.konten, aktive_konten: x.aktive_konten, konto_ids: x.konto_ids.map(k) })),
  };
}

/** Trägt die Liste irgendwo einen Namen oder eine Anschrift? Der Wächter zu
 *  Punkt 3 — die Bank hält ihn, und `d1-liste.mjs` bricht ab, wenn er zuschlägt. */
export function ohneNamen(liste, verboten = []) {
  const text = JSON.stringify(liste == null ? {} : liste);
  const treffer = (Array.isArray(verboten) ? verboten : [])
    .map((w) => String(w == null ? "" : w).trim()).filter((w) => w.length > 2)
    .filter((w) => text.toLowerCase().includes(w.toLowerCase()));
  return { sauber: treffer.length === 0, treffer };
}

/** D1 / D1.b / D15 — DIE VORSCHAU: was in den Korb wandert, und was nicht.
 *  `kontoVon` sagt, ob eine Akte ein Konto hat (D1.b: Login vor Akte). */
export function vorschau({ akten = [], profile = [], erwartet = null } = {}) {
  const mitKonto = new Map();
  for (const p of (Array.isArray(profile) ? profile : [])) {
    if (!p || !voll(p.mitarbeiter_id)) continue;
    const k = String(p.mitarbeiter_id);
    if (!mitKonto.has(k)) mitKonto.set(k, []);
    mitKonto.get(k).push({ id: String(p.id), aktiv: p.aktiv !== false });
  }
  const inDenKorb = [], gesperrt = [];
  for (const a of (Array.isArray(akten) ? akten : [])) {
    const id = String((a && a.id) || "");
    if (!id) continue;
    const konten = (mitKonto.get(id) || []).filter((k) => k.aktiv);
    if (konten.length) {
      gesperrt.push({ id, grund: "Konto zuerst regeln (D1.b)", konto_ids: konten.map((k) => k.id) });
    } else {
      inDenKorb.push({ id, grund: (a && a.grund) || "Bereinigung LOS-D1" });
    }
  }
  const v = { inDenKorb, gesperrt,
    zahlen: { inDenKorb: inDenKorb.length, gesperrt: gesperrt.length, gesamt: inDenKorb.length + gesperrt.length } };
  if (erwartet != null) {
    v.erwartet = erwartet;
    v.zahlStimmt = inDenKorb.length === Number(erwartet);
  }
  return v;
}

/** DIE SICHERUNG: die vollen Zeilen, die der Lauf anfassen würde, mit ihrem
 *  Stand. Sie ist die Grundlage des Rückwegs und wird VOR dem Lauf geschrieben. */
export function sicherung({ mitarbeiter = [], vorschau: v = null, schluessel = "app:stammdaten", version = null } = {}) {
  const ids = new Set(((v && v.inDenKorb) || []).map((x) => String(x.id)));
  const zeilen = (Array.isArray(mitarbeiter) ? mitarbeiter : [])
    .filter((m) => m && ids.has(String(m.id)));
  return {
    erzeugtAm: null,          // der Aufrufer setzt den Zeitstempel: reine Funktion
    schluessel, version,
    anzahl: zeilen.length,
    vollstaendig: zeilen.length === ids.size,
    fehlend: [...ids].filter((id) => !zeilen.some((m) => String(m.id) === id)),
    zeilen,
  };
}

/** DER RÜCKWEG: was man tun muss, um die Sicherung zurückzuholen. Er nennt
 *  den Weg über den Korb zuerst — er ist der kürzere und vom Server geführt. */
export function rueckwegPlan(sich) {
  const s = sich || {};
  return {
    weg1_korb: {
      wie: "papierkorb_wiederherstellen(id) je Zeile",
      hinweis: "Der Lauf legt jede Akte vorher mit papierkorb_ablegen ab; der Korb führt sie zurück.",
      anzahl: s.anzahl || 0,
    },
    weg2_sicherung: {
      wie: `die ${s.anzahl || 0} Zeilen aus der Sicherung in ${s.schluessel || "app:stammdaten"} zurückschreiben`,
      version_vorher: s.version == null ? null : s.version,
      hinweis: "Nur nötig, wenn der Korb nicht greift. Die Version muss die der Sicherung sein, sonst anhalten.",
    },
    vollstaendig: s.vollstaendig !== false,
  };
}

/** §8 — ANHALTEN, WENN DIE ZAHL ABWEICHT. Vergleicht die Vorschau mit dem
 *  Stand im Augenblick des Laufs. `true` = der Lauf darf gehen. */
export function zahlStimmt(v, jetzt) {
  const soll = ((v && v.inDenKorb) || []).map((x) => String(x.id)).sort();
  const ist = (Array.isArray(jetzt) ? jetzt : []).map((x) => String((x && x.id) || x)).sort();
  const fehlt = soll.filter((id) => !ist.includes(id));
  const neu = ist.filter((id) => !soll.includes(id));
  return { darfGehen: fehlt.length === 0 && neu.length === 0, soll: soll.length, ist: ist.length, fehlt, neu };
}
