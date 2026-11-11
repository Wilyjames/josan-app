// ============================================================
//  K3 · 07.10.2026 — LE NACHWEIS-PAKET SE LIT ENFIN.
//
//  Concept DB, phase G, avant le 13.10 : « R16 (le Nachweis-Paket **PDF** par
//  Baustelle, première forme) ». R16 lui-même : « un Nachweis-Paket par
//  Baustelle et par période, généré d'un geste […] avec un manifeste
//  d'empreintes ».
//
//  CE QUI MANQUAIT, ET CE QUE PERSONNE NE POUVAIT EN FAIRE. K0, K1 et K2 ont
//  construit le manifeste : la photographie figée des pièces, leurs
//  empreintes, le périmètre lu, les points examinés, la couverture des
//  exigences, et les lacunes DÉCLARÉES. Le geste existe, le bouton existe —
//  et ce qui tombait sur le disque était `nachweis-paket-….json`, deux cents
//  lignes de JSON. L'auditeur ou le donneur d'ordre à qui il est destiné ne
//  lit pas un JSON. Il ne pouvait ni le parcourir, ni le classer, ni
//  l'annexer à un dossier, ni en citer une ligne dans un courrier. Le travail
//  était fait et restait illisible.
//
//  CE FICHIER NE CALCULE RIEN. Il ne juge pas, ne complète pas, n'interprète
//  pas : il TRANSPOSE le manifeste dans le modèle de document de la maison
//  (`lib/export/dokument.js`), que le moteur premium trace. Toute valeur vient
//  du manifeste ; ce qu'il ne porte pas est écrit « nicht erhoben » ou « — »,
//  jamais déduit. Si une lacune est déclarée, elle est IMPRIMÉE : un PDF qui
//  tairait une lacune du manifeste serait un faux.
//
//  POURQUOI IL EST EN ALLEMAND, SANS tt(). Les phrases qu'il porte viennent du
//  manifeste — `PAKET_LUECKEN`, `PAKET_AUSSAGE` — et celles-là sont allemandes
//  et fixes, parce qu'elles sont le texte juridique du paquet. Traduire les
//  en-têtes autour de phrases allemandes ferait un document à deux langues
//  dont aucune ne ferait foi. Le destinataire est l'auditeur, le donneur
//  d'ordre, la DB. Aucune clé neuve n'entre donc au dictionnaire.
//
//  LA PHRASE QUI NE DOIT JAMAIS TOMBER. « Un paquet est complet quand il n'a
//  plus rien à déclarer, et pas parce que l'export a réussi » (nachweisPaket.js).
//  Le PDF la porte en tête, à côté du compte des lacunes, pour qu'on ne puisse
//  pas le lire comme un certificat.
// ============================================================
import { nachweisPaketDateiname } from "./nachweisPaket.js";
import { BERLIN_TZ } from "../dates.js";
import { neuesDokument, kpiBlock, tabelleBlock, textBlock, abschnittBlock, absatzBlock }
  from "../export/dokument.js";

const txt = (v) => String(v == null ? "" : v).trim();
const oder = (v, ersatz = "—") => (txt(v) ? txt(v) : ersatz);

/** « 2026-10-07T01:12:33.000Z » → « 07.10.2026 03:12 » (heure de Berlin). Une
 *  date qu'on ne sait pas lire se rend TELLE QUELLE : un format qui ne colle
 *  pas se lit comme une absence, et ce document ne doit jamais faire
 *  disparaître une valeur.
 *
 *  BUGS-947/S052-4 — DEUX FAUTES DANS LA MÊME LIGNE.
 *   ① Un JOUR NU (« 2026-10-07 ») n'a pas d'heure, et `revDate` en fait minuit
 *     UTC : le document imprimait « 07.10.2026 02:00 » à Berlin et
 *     « 06.10.2026 20:00 » à New York — une heure que personne n'a écrite, et
 *     la VEILLE sur la moitié de la planète. Un jour nu se rend donc en jour,
 *     sans heure inventée.
 *   ② Les accesseurs étaient ceux de l'APPAREIL. Ce document est une PREUVE
 *     qu'on remet à un client : l'heure y est celle de la maison
 *     (Europe/Berlin, étalon n°252), pas celle du poste qui l'imprime. */
export function paketDatum(iso) {
  const s = txt(iso);
  if (!s) return "—";
  //  ① un jour nu reste un jour.
  const nur = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (nur) return `${nur[3]}.${nur[2]}.${nur[1]}`;
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  //  ② l'heure murale de Berlin, par Intl — jamais un décalage écrit à la main,
  //  parce que l'heure d'été se déplace.
  const t = {};
  for (const x of BERLIN_FMT.formatToParts(d)) if (x.type !== "literal") t[x.type] = x.value;
  return `${t.day}.${t.month}.${t.year} ${t.hour}:${t.minute}`;
}

const BERLIN_FMT = new Intl.DateTimeFormat("en-GB", {
  timeZone: BERLIN_TZ, year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hour12: false,
});

/** Une empreinte complète ne tient pas dans une colonne. On en montre la tête
 *  ET la queue : deux fichiers différents peuvent partager un début, jamais
 *  les deux bouts. La valeur entière reste dans le JSON, qui accompagne. */
export function summeKurz(sha) {
  const s = txt(sha);
  if (!s) return "—";
  return s.length <= 20 ? s : `${s.slice(0, 10)}…${s.slice(-6)}`;
}

/** L'objet visé, en une ligne lisible : « Baustelle Kaiserslautern Hbf (akte) ». */
export function zielText(z) {
  if (!z || typeof z !== "object") return "—";
  const nom = oder(z.bezeichnung, oder(z.id));
  const art = txt(z.art);
  return art ? `${nom} (${art})` : nom;
}

/** La période, telle que le manifeste la porte. `null` = pas de borne : on le
 *  DIT, au lieu d'imprimer une période vide qui se lirait comme « tout ». */
export function zeitraumText(z) {
  if (!z || (!txt(z.von) && !txt(z.bis))) return "ohne Zeitraum-Eingrenzung";
  return `${txt(z.von) ? paketDatum(z.von) : "offen"} bis ${txt(z.bis) ? paketDatum(z.bis) : "offen"}`; // R34 : « 01.10.2026 », pas l'ISO brut
}

const EMPREINTE_WORT = {
  geprueft: "geprüft",
  nachgerechnet: "nachgerechnet",
  abweichend: "ABWEICHEND",
  datei_fehlt: "Datei fehlt",
  nicht_berechenbar: "nicht berechenbar",
  nicht_lesbar: "nicht lesbar",
  nicht_gewogen: "nicht gewogen",
};

// l-revue-b (11.11.2026) : le manifeste porte TOUJOURS un code de Deckung
// (`nicht_bewertet`, `pruefung`…) — le repli « nicht bewertet » ne servait donc
// jamais, et le PDF remis au client imprimait le code. Un mot par code.
const DECKUNG_WORT = {
  gedeckt: "gedeckt", teilweise: "teilweise gedeckt", fehlt: "fehlt", abgelaufen: "abgelaufen",
  pruefung: "in Prüfung", abgelehnt: "abgelehnt", konflikt: "Konflikt", nicht_bewertet: "nicht bewertet",
};
const deckungWort = (v) => { const k = txt(v); return k ? (Object.hasOwn(DECKUNG_WORT, k) ? DECKUNG_WORT[k] : k.replace(/_/g, " ")) : "nicht bewertet"; };

/** Le document d'export du paquet — fonction PURE, aucun I/O.
 *  `manifest` est ce que rend `nachweisPaketManifest` / `nachweisPaketErstellen`. */
export function nachweisPaketDokument(manifest, { erstelltVon = null } = {}) {
  if (!manifest || typeof manifest !== "object" || !Array.isArray(manifest.stueckliste))
    throw new Error("Kein gültiges Nachweis-Paket");

  const luecken = Array.isArray(manifest.luecken) ? manifest.luecken : [];
  const ziele = Array.isArray(manifest.ziele) && manifest.ziele.length
    ? manifest.ziele : [manifest.ziel].filter(Boolean);
  const bloecke = [];

  // ---- Ce qu'on voit d'abord : le compte, et ce qu'il vaut.
  bloecke.push(kpiBlock([
    { label: "Dokumente", wert: String(manifest.anzahl != null ? manifest.anzahl : manifest.stueckliste.length) },
    { label: "Erklärte Lücken", wert: String(luecken.length) },
    { label: "Anforderungsdeckung", wert: deckungWort(manifest.bewertung) },
    { label: "Vollständig", wert: manifest.vollstaendig === true ? "ja" : "nein" },
  ]));

  // La phrase qui empêche de lire ce document comme un certificat.
  bloecke.push(textBlock(
    manifest.vollstaendig === true
      ? "Dieses Paket erklärt keine offene Lücke. Vollständigkeit heißt hier: zum Zeitpunkt der Erstellung war nichts mehr zu erklären — nicht, dass der Inhalt der Dokumente richtig ist."
      : `Dieses Paket ist NICHT vollständig: ${luecken.length} Lücke(n) werden unten einzeln erklärt. Ein Paket gilt erst dann als vollständig, wenn es nichts mehr zu erklären hat — nicht, weil die Ausgabe gelungen ist.`,
    "hinweis"));

  // ---- Le périmètre lu. Un verdict sans son périmètre est une opinion.
  bloecke.push(abschnittBlock({ titel: "Gelesener Umfang", ebene: 1 }));
  bloecke.push(tabelleBlock({
    kopf: ["Objekt", "Art", "Kennung"],
    ausrichtung: ["l", "l", "l"],
    zeilen: ziele.map((z) => [oder(z && z.bezeichnung, oder(z && z.id)), oder(z && z.art), oder(z && z.id)]),
  }));
  bloecke.push(absatzBlock(`Zeitraum: ${zeitraumText(manifest.zeitraum)}.`));
  if (manifest.quelle)
    bloecke.push(absatzBlock(`Gelesen aus: ${oder(manifest.quelle.quelle)} · Leser-Version ${oder(manifest.quelle.leserVersion)} · gelesen am ${paketDatum(manifest.quelle.gelesenAm)}.`));

  // ---- Ce que le paquet démontre, et ce qu'il ne permet pas de conclure.
  const aussage = manifest.aussage || {};
  if (Array.isArray(aussage.belegt) && aussage.belegt.length) {
    bloecke.push(abschnittBlock({ titel: "Was dieses Paket belegt", ebene: 1 }));
    for (const s of aussage.belegt) bloecke.push(absatzBlock(`· ${txt(s)}`));
  }
  if (Array.isArray(aussage.nichtBelegt) && aussage.nichtBelegt.length) {
    bloecke.push(abschnittBlock({ titel: "Was dieses Paket NICHT belegt", ebene: 1 }));
    for (const s of aussage.nichtBelegt) bloecke.push(absatzBlock(`· ${txt(s)}`));
  }

  // ---- La liste des pièces. Une ligne par FICHIER : c'est le fichier qui
  //      porte l'empreinte, et une pièce peut en avoir plusieurs.
  bloecke.push(abschnittBlock({ titel: "Stückliste", ebene: 1,
    untertitel: `${manifest.stueckliste.length} Dokument(e), Stand zum Erstellungszeitpunkt` }));
  const zeilen = [];
  manifest.stueckliste.forEach((e, i) => {
    const grund = [String(i + 1), oder(e.kategorie), oder(e.name), oder(e.wurzel)];
    const dateien = Array.isArray(e.dateien) ? e.dateien : [];
    if (!dateien.length) {
      zeilen.push([...grund, "ohne Datei", "—", "—"]);
      return;
    }
    dateien.forEach((d, j) => {
      zeilen.push([
        j === 0 ? grund[0] : "", j === 0 ? grund[1] : "", j === 0 ? grund[2] : "", j === 0 ? grund[3] : "",
        oder(d.rolle, "Datei"),
        summeKurz(d.sha256),
        EMPREINTE_WORT[txt(d.empreinteStand)] || oder(d.empreinteStand, "unbekannt"),
      ]);
    });
  });
  bloecke.push(tabelleBlock({
    kopf: ["Nr.", "Kategorie", "Bezeichnung", "Zuordnung", "Rolle", "SHA-256 (gekürzt)", "Prüfsummen-Stand"],
    ausrichtung: ["r", "l", "l", "l", "l", "l", "l"],
    zeilen: zeilen.length ? zeilen : [["—", "—", "Keine Dokumente im gelesenen Umfang", "—", "—", "—", "—"]],
  }));

  // ---- Les lacunes, une par une. C'est la partie que ce document existe pour
  //      porter : elle ne se résume pas, elle s'énumère.
  bloecke.push(abschnittBlock({ titel: "Erklärte Lücken", ebene: 1,
    untertitel: luecken.length ? `${luecken.length} Eintrag/Einträge` : "keine" }));
  if (luecken.length) {
    bloecke.push(tabelleBlock({
      kopf: ["Code", "Erklärung", "Bezug"],
      ausrichtung: ["l", "l", "l"],
      zeilen: luecken.map((l) => [
        oder(l && l.code),
        oder(l && l.text),
        oder([l && l.wurzel, l && l.anforderung, l && l.punkt, l && l.quelle, l && l.akte, l && l.dateiId]
          .map(txt).filter(Boolean).join(" · ")),
      ]),
    }));
  } else {
    bloecke.push(absatzBlock("Zum Erstellungszeitpunkt war nichts zu erklären."));
  }

  // ---- Les points examinés. `null` et `[]` ne disent pas la même chose, et
  //      le PDF ne doit pas les confondre : « pas relevés » n'est pas « rien ».
  bloecke.push(abschnittBlock({ titel: "Prüfpunkte", ebene: 1 }));
  if (manifest.befunde == null) {
    bloecke.push(absatzBlock("Nicht erhoben. Dieses Paket sagt nichts über die Deckung der Prüfpunkte, nur über Dokumente."));
  } else if (!manifest.befunde.length) {
    bloecke.push(absatzBlock("Erhoben; kein Punkt offen."));
  } else {
    bloecke.push(tabelleBlock({
      kopf: ["Punkt", "Gedeckt", "Ergebnis"],
      ausrichtung: ["l", "l", "l"],
      zeilen: manifest.befunde.map((b) => [
        oder(b && b.punkt),
        b && b.gedeckt === true ? "ja" : b && b.gedeckt === false ? "NEIN" : "nicht bewertet",
        oder(b && b.ergebnis),
      ]),
    }));
  }

  // ---- La couverture des exigences, avec son périmètre.
  bloecke.push(abschnittBlock({ titel: "Anforderungsdeckung", ebene: 1 }));
  if (!manifest.deckung) {
    bloecke.push(absatzBlock("Nicht bewertet. Solange die Deckung nicht bewertet ist, belegt dieses Paket keine Vollständigkeit."));
  } else {
    const d = manifest.deckung;
    bloecke.push(absatzBlock(`Ergebnis: ${deckungWort(d.ergebnis)}${d.anteil ? ` · Anteil: ${txt(d.anteil)}` : ""}.`));
    if (Array.isArray(d.blockierend) && d.blockierend.length)
      bloecke.push(absatzBlock(`Blockierend: ${d.blockierend.map(txt).filter(Boolean).join(", ")}.`));
    if (manifest.regeln && typeof manifest.regeln === "object")
      bloecke.push(absatzBlock(`Gelesene Regelstände: ${Object.entries(manifest.regeln).map(([k, v]) => `${k} = ${txt(v)}`).join(" · ")}.`));
  }

  // ---- Comment vérifier ce document. Sans cette phrase, l'empreinte du
  //      manifeste n'est qu'un nombre imprimé.
  bloecke.push(abschnittBlock({ titel: "Prüfung dieses Pakets", ebene: 1 }));
  bloecke.push(absatzBlock("Die Prüfsumme des Manifests deckt den gesamten Inhalt dieses Pakets ab. Sie wird über das kanonische JSON des Manifests gebildet (Schlüssel sortiert, ohne die Summe selbst). Das JSON liegt der Ausgabe bei; wer es neu durchrechnet, muss dieselbe Summe erhalten."));
  if (txt(manifest.vorgaengerSumme))
    bloecke.push(absatzBlock(`Dieses Paket ersetzt ein früheres mit der Prüfsumme ${txt(manifest.vorgaengerSumme)}.`));
  if (manifest.ersetztDurch && typeof manifest.ersetztDurch === "object")
    bloecke.push(absatzBlock(`ACHTUNG: Dieses Paket wurde ersetzt durch ${oder(manifest.ersetztDurch.summe)} am ${paketDatum(manifest.ersetztDurch.am)}${txt(manifest.ersetztDurch.grund) ? ` — ${txt(manifest.ersetztDurch.grund)}` : ""}.`));

  const ersterZiel = ziele[0] || manifest.ziel;
  return neuesDokument({
    titel: "Nachweis-Paket",
    untertitel: `${zielText(ersterZiel)} · ${zeitraumText(manifest.zeitraum)}`,
    meta: [
      ["Erstellt am", paketDatum(manifest.erstelltAm)],
      ["Erstellt von", oder(erstelltVon || manifest.erstelltVon, "nicht angegeben")],
      ["Prüfsumme des Manifests", oder(manifest.manifestSumme, "nicht gesetzt")],
      ["Modell", `${oder(manifest.art)} v${oder(manifest.modellVersion)}`],
    ],
    bloecke,
    dateiname: paketDateiname(manifest),
  });
}

/** Le nom du PDF. Il n'est PAS fabriqué ici : `nachweisPaketDateiname` le
 *  compose déjà pour le JSON, et les deux pièces d'un même paquet doivent
 *  porter le MÊME nom à l'extension près — sans quoi un dossier d'audit
 *  contient deux fichiers dont rien ne dit qu'ils vont ensemble. Un second
 *  fabricant de nom, c'est deux noms qui divergent au premier correctif. */
export function paketDateiname(manifest) {
  return nachweisPaketDateiname(manifest).replace(/\.json$/i, "") + ".pdf";
}
