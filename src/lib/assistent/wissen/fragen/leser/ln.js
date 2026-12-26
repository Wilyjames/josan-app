// JOSAN · Fragen des Katalogs : LEISTUNGSNACHWEISE (ln-f1 … ln-f7). Les statuts sont ceux du LN-Management (lnManagementListe), les dossiers ceux de l'écran (lnWarteschlange), les Scans ceux du Postfach (postfachRechnen).
import { lnZahlenSatz } from "../../../../../modules/ln/lnZahlen1223.js";
import { lnManagementListe, lnBaustellenboxen, boxenBilanz, grundLabel } from "../../../../../modules/ln/management.js";
import { lnWarteschlange, dossierDarfRaus } from "../../../../../modules/ln/dossier.js";
import { postfachRechnen } from "../../../../../modules/ln/postfachLage.js";
import { isoDay, dayDate } from "../../../../dates.js";
import { isX } from "../../../../format.js";
import { tagGeplant } from "../../../../tagMarken.js";
import { lnKey } from "../../../../../modules/ln/logic.js";
import { istStorniert } from "../../../../istStorniert.js";
import { gehoertZuProjekt } from "../../../../../modules/projekte/logic.js";
import { ausPostfach } from "./dokumente.js"; import { istWoher, woherZeile } from "./lnWoher1226.js";
import { ding, tagDing, satz, zahlWort, zeitraum, wochenIn, inZeit, istOrt, istPerson, datum, plusTage, tagVon, spanne, tagWort, txt, liste, einmal, zaehlen, zeitpunkt, rueckfrage } from "../werkzeug.js";

const LNZ = { view: "ln" };
/** La porte de l'app ouvre ce Leistungsnachweis-là (App.jsx, `lnKey` : « semaine|Kasten|jour »). */
const genau = (e) => (e.gedecktVon || e.key ? { view: "ln", lnKey: e.gedecktVon || e.key, weekTag: String(e.gedecktVon || e.key).split("|")[0] } : LNZ);
const STATUS = { angefordert: "fehlt noch", eingereicht: "ist eingereicht, aber noch nicht geprüft", akzeptiert: "ist angenommen", abgelehnt: "ist abgelehnt", abgeleitet: "liegt zur Unterschrift bereit", unterschrieben: "ist unterschrieben, aber noch nicht geprüft" };
const statusWort = (s) => STATUS[s] || `hat den Stand „${txt(s).replaceAll("_", " ") || "unbekannt"}“`;
const ORT = (x) => (x.f.baustelle ? ` für ${x.f.baustelle}` : "");
const passt = (x, e) => istOrt(x, e.title) && (!x.f.kunde || txt(e.kunde).toLowerCase() === x.f.kunde.toLowerCase()) && (!x.f.auftrag || txt(e.anr).toUpperCase() === x.f.auftrag.toUpperCase());
/** Wer das LN-Management nicht hat, aber die Projekte, sieht dort den Stand der Leistungsnachweise (LnStandKarte) : Wily sagt genau diese, nicht mehr (Z0, 25.12. : „gehört nicht zu deinem Bereich“ auf die eigene Arbeit). */
const ausProjekt = (x, e) => x.nurProjekt ? gehoertZuProjekt(x.nurProjekt, { baustelle: e.title, anr: e.anr, pnr: e.pnr }) : !x.menu || x.menu.includes("ln") || liste((x.q.projekteListe || {}).projekte).some((p) => gehoertZuProjekt(p, { baustelle: e.title, anr: e.anr, pnr: e.pnr }));
export const auchImProjekt = (L) => ({ ...L, ansicht: ["ln", "projekte"], gern: [...(L.gern || []), "projekteListe"], gernNur: { ...L.gernNur, projekteListe: ["projektmanager", "statistiker"] }, leser(x) {
  if (!x.menu || x.menu.includes("ln")) return L.leser(x);
  const ziel = { view: "projekte" }; if (!x.q.projekteListe) return { gemessen: false, kopf: `${L.titel}: nicht gelesen.`, zeilen: [], ziel, grenze: "Die Projekte konnten gerade nicht gelesen werden. Das ist keine Null." };
  const a = L.leser(x); return a && !a.rueckfrage ? { ...a, ziel, zeilen: liste(a.zeilen).map((z) => ({ ...z, ziel })), grenze: [a.grenze, "Das sind die Baustellen aus den Projekten."].filter(Boolean).join(" ") } : a;
} });
/** Chaque jour de chantier avec le statut de son LN : la liste de l'écran, sur les semaines données. */
/** « <Woche>|<Kasten>|<Tag> » (lnKey) + le jour : la chose du registre des solutions. */
const lnDing = (e) => { const bi = txt(e.key).split("|").at(-2); return /^\d+$/.test(bi || "") ? ding(tagDing("ln", e.iso, Number(bi)), `${e.title}, ${tagWort(e.iso)}`) : {}; };
export const tage = (x, weeks) => weeks.flatMap((w) => lnManagementListe(w, x.q.lnMagazin.lnState, x.sd, x.q.lnMagazin.dokumente, x.jetzt)).map((e) => ({ ...e, iso: isoDay(e.dd) }))
  .filter((e) => e.nachweisPflichtig && passt(x, e) && ausProjekt(x, e)).sort((a, b) => a.iso.localeCompare(b.iso));
/** Les points de la Prüfliste du dossier (fehlerCheckliste), en mots courts. Le modèle du client n'est pas lu ici : ce point ne se dit pas. */
const PUNKT = { ohne_baustelle: () => "der Name der Baustelle", ohne_kunde: () => "der Kunde im Plan", ohne_zeitraum: () => "der Leistungszeitraum", tage_ohne_datei: (n) => `eine Datei an ${zahlWort(n, "Tag", "Tagen")}`,
  nur_plan_haken: (n) => `eine Prüfung an ${zahlWort(n, "Tag", "Tagen")} (nur ein Haken im Plan)`, status_unbekannt: (n) => `ein bekannter Status an ${zahlWort(n, "Tag", "Tagen")}` };
const luecken = (d) => liste(d.checkliste).filter((c) => c.code !== "muster_unbekannt").map((c) => (PUNKT[c.code] ? PUNKT[c.code](c.anzahl) : txt(c.text)));
const warum = (e) => einmal([grundLabel(e.grundId), e.motiv]).join(": ") || "kein Grund genannt";
/** Sans période dite : toutes les semaines chargées. */
const wannDann = (x) => (x.f.zeit.genannt ? zeitraum(x.f) : null);
const imZeitraum = (x, z) => (z ? tage(x, wochenIn(x, z)).filter((e) => inZeit(e.iso, z)) : tage(x, x.weeks));

/** Z0 26.12 (COORD : Wily sagt, was der Schirm der Person zeigt) : die Einsatzleitung hat das LN-Management nicht, aber das Baustellen-Postfach ; dieselbe Rechnung wie dort (K7, dokumente.js). */
const elPostfach = (L) => ({ ...L, ansichtFrei: ["einsatzleiter"], brauchtFuer: { einsatzleiter: ["lnMagazin", "plan"] }, leser: (x) => (x.drole === "einsatzleiter" ? ausPostfach(x) : L.leser(x)) });

export const LN = {
  "ln-f1": elPostfach(auchImProjekt({
    titel: "Fehlende Leistungsnachweise", quelle: "Wochenplan und LN-Management", braucht: ["plan", "lnMagazin"], gern: ["lnDeckung"], gernNicht: (n, f) => n === "lnDeckung" && !istWoher(f),
    leser(x) {
      if (/(?:^|\s)(?:alte|älte)|rückst|ruckst/i.test(x.f.text || "")) {   // « älter als eine Woche » : ce qui manque depuis plus de sept jours, dans tout le plan chargé
        const bis = plusTage(x.heute, -7), l = tage(x, x.weeks).filter((e) => e.needsLn && e.lnStand === "fehlt" && e.iso < bis), seit = x.weeks.map((w) => isoDay(dayDate(w.monday, 0))).filter(Boolean).sort()[0];
        return satz(l.length ? `${zahlWort(l.length, "Leistungsnachweis fehlt", "Leistungsnachweise fehlen")} seit mehr als einer Woche${ORT(x)}.` : `Kein Leistungsnachweis${ORT(x)} fehlt seit mehr als einer Woche.`,
          l.map((e) => ({ text: `${e.title}, ${tagWort(e.iso)}${e.lnStatus === "abgelehnt" ? ", abgelehnt" : ""}${e.sakra ? `, zuständig: ${e.sakra}` : ", kein Verantwortlicher im Plan"}`, ziel: LNZ, ...lnDing(e) })), { ziel: LNZ, ...(seit ? { grenze: `Gesehen ist der geladene Plan, ab ${datum(seit)}.` } : {}) });
      }
      const z = zeitraum(x.f), alle = tage(x, wochenIn(x, z)).filter((e) => inZeit(e.iso, z));
      if (!alle.length) return satz(`${z.wort}${ORT(x)}: Es ist kein Tag geplant, der einen Leistungsnachweis braucht.`, [], { ziel: LNZ });
      // Les mots et les nombres du LN-Management (lnZahlen1223.js, décision du Chef) : offen = fehlen + zu prüfen + kommen noch. La Lage ne montre que la part « fehlen ».
      const offen = alle.filter((e) => e.needsLn), im = (s) => offen.filter((e) => e.lnStand === s), fehlt = im("fehlt"), ab = fehlt.filter((e) => e.lnStatus === "abgelehnt");
      const pruefen = alle.filter((e) => !e.needsLn && e.lnStatus !== "akzeptiert").length, ganz = !(x.f.baustelle || x.f.kunde || x.f.auftrag) && z.art === "woche";
      // Un jour planifié sans personne ne doit pas de Nachweis (LN-Management), mais la Lage le compte : il se nomme, l'écart s'explique.
      const leer = ganz ? wochenIn(x, z).reduce((n, w) => n + (w.blocks || []).reduce((m, b, bi) => m + ((b && b.days) || []).filter((d, i) => tagGeplant(d) && !istStorniert(d.status) && !isX(d.ln) && !alle.some((e) => e.key === lnKey(w.tag, bi, i))).length, 0), 0) : 0;
      const beimKunden = alle.filter((e) => e.lnStatus === "abgeleitet" && !e.lnStand).length, grenze = [beimKunden ? `Dazu ${beimKunden === 1 ? "liegt" : "liegen"} ${beimKunden} zur Unterschrift beim Kunden.` : "", pruefen ? `Dazu ${pruefen === 1 ? "ist" : "sind"} ${zahlWort(pruefen, "Leistungsnachweis", "Leistungsnachweise")} da, aber noch nicht geprüft.` : "", leer ? `${zahlWort(leer, "geplanter Tag hat", "geplante Tage haben")} noch keine Person und ${leer === 1 ? "zählt" : "zählen"} hier nicht mit.` : ""].filter(Boolean).join(" ") || null;
      // „Fehlend“ de l'écran compte des Baustellen : sa fonction, sur la semaine entière seulement.
      const kaesten = !ganz ? 0 : wochenIn(x, z).reduce((n, w) => n + boxenBilanz(lnBaustellenboxen(w, x.q.lnMagazin.lnState || {}, x.sd, x.q.lnMagazin.dokumente)).ohneLn, 0);
      const zeile = (e) => ({ text: `${e.title}, ${tagWort(e.iso)}${e.lnStatus === "abgelehnt" ? ", abgelehnt" : ""}${e.sakra ? `, zuständig: ${e.sakra}` : ", kein Verantwortlicher im Plan"}`, ziel: LNZ, ...lnDing(e) });
      if (!offen.length) return satz(`${z.wort}${ORT(x)}: Kein Leistungsnachweis ist offen.`, [], { ziel: LNZ, grenze });
      if (/#jekunde/u.test(x.f.text || "")) {   // S1 26.12 : « Bei welchem Kunden hängen die meisten Zettel? »
        const je = [...offen.reduce((m, e) => m.set(txt(e.kunde) || "ohne Kunde im Plan", (m.get(txt(e.kunde) || "ohne Kunde im Plan") || 0) + 1), new Map())].sort((p, q) => q[1] - p[1] || p[0].localeCompare(q[0])), oben = je.filter(([, n]) => n === je[0][1]).map(([k]) => k);
        return satz(`${z.wort}: ${oben.join(" und ")} ${oben.length === 1 ? "hat" : "haben"} die meisten offenen Leistungsnachweise${oben.length === 1 ? "" : ", je"} ${je[0][1]}.`.replace(/nachweise (\d+)/u, "nachweise, $1"), je.map(([k, n]) => ({ text: `${k}: ${n} offen`, ziel: LNZ })), { ziel: LNZ, grenze: "Offen heißt: fehlt, ist noch zu prüfen oder kommt noch." });
      }
      const teile = lnZahlenSatz({ fehlen: fehlt.length, pruefen: im("pruefen").length, kommen: im("kommt").length, abgelehnt: ab.length }).replaceAll(" · ", ", ");   // la même phrase que l'écran, à voix haute : « 18 … sind offen, 6 davon fehlen (1 abgelehnt), 2 zu prüfen, 10 kommen noch »
      return satz(`${z.wort}${ORT(x)}${fehlt.length ? ", Leistungsnachweise" : ""}: ${fehlt.length ? `${offen.length} ${offen.length === 1 ? "ist" : "sind"} offen, ${teile.replace(/^(\S+) /, "$1 davon ")}` : teile.replace(/^0 [a-z]+/, "Kein Leistungsnachweis fehlt")}.${kaesten ? ` Zusammen betrifft das ${zahlWort(kaesten, "Baustelle", "Baustellen")}.` : ""}`, [...[...fehlt.filter((e) => !ab.includes(e)), ...ab].map(zeile), ...(fehlt.length ? woherZeile(x) : [])], { ziel: LNZ, grenze });
    },
  })),
  "ln-f2": auchImProjekt({
    titel: "Abgelehnte Leistungsnachweise", quelle: "LN-Management (Prüfung mit Grund)", braucht: ["plan", "lnMagazin"],
    leser(x) {
      const z = wannDann(x), P = x.f.person, l = imZeitraum(x, z).filter((e) => e.lnStatus === "abgelehnt" && (!P || (txt(e.sakra) && istPerson(x, e.sakra)))), wo = `${P ? `${P}, ` : ""}${z ? `${z.wort}` : "Im geladenen Plan"}${ORT(x)}`;
      return satz(l.length ? `${wo}: ${zahlWort(l.length, "Leistungsnachweis ist", "Leistungsnachweise sind")} abgelehnt und noch nicht ersetzt.` : `${wo}: Kein Leistungsnachweis ist abgelehnt.`,
        l.map((e) => ({ text: `${e.title}, ${tagWort(e.iso)}: ${warum(e)}${e.anzahlAblehnungen > 1 ? ` (${e.anzahlAblehnungen}-mal abgelehnt)` : ""}`, ziel: genau(e) })), { ziel: LNZ });
    },
  }),
  "ln-f3": {
    titel: "Scans ohne Baustelle", quelle: "Postfach der Leistungsnachweise", braucht: ["plan", "lnMagazin", "lnPostfach"],
    leser(x) {
      const { lnState, dokumente } = x.q.lnMagazin, { stand, zeiger } = x.q.lnPostfach, ziel = { view: "postfach" };
      const l = postfachRechnen({ dokumente, lnState, weeks: x.weeks, stand, zeiger }).quellen.lnScanOhneZuordnung;
      if (!Array.isArray(l)) return { gemessen: false, kopf: "Scans ohne Baustelle: nicht gelesen.", zeilen: [], ziel, grenze: "Das Postfach konnte die Zuordnung gerade nicht prüfen. Das ist keine Null." };
      return satz(l.length ? `${zahlWort(l.length, "Scan ist", "Scans sind")} noch keiner Baustelle oder keinem Zeitraum sicher zugeordnet.` : "Alle Scans sind einer Baustelle zugeordnet.",
        l.map((s) => ({ text: `${txt(s.titel) || txt(s.name) || "Scan ohne Namen"}${zeitpunkt(s.zeit || NaN) ? `, eingegangen ${zeitpunkt(s.zeit)}` : ""}${txt(s.grund) ? `: ${txt(s.grund)}` : ""}`, ziel })), { ziel });
    },
  },
  "ln-f4": auchImProjekt({
    titel: "Stand der Leistungsnachweise", quelle: "Wochenplan und LN-Management", braucht: ["plan", "lnMagazin"],
    leser(x) {
      const z = zeitraum(x.f), alle = imZeitraum(x, z);
      if (!x.f.baustelle && !x.f.auftrag && !x.f.kunde) {
        const orte = einmal(alle.map((e) => e.title));
        return orte.length ? rueckfrage(`${z.wort}: Welche Baustelle meinst du?`, orte) : satz(`${z.wort}: Es ist keine Baustelle geplant.`, [], { ziel: LNZ });
      }
      const wer = x.f.baustelle || x.f.auftrag || x.f.kunde;
      if (!alle.length) return satz(`${wer}, ${z.wort}: Es ist kein Tag geplant, der einen Leistungsnachweis braucht.`, [], { ziel: LNZ });
      const je = zaehlen(alle, (e) => e.lnStatus);
      const kopf = je.length === 1 ? `${wer}, ${z.wort}: Der Leistungsnachweis ${statusWort(je[0][0])} (${zahlWort(alle.length, "Tag", "Tage")}).`
        : `${wer}, ${z.wort}: ${alle.filter((e) => e.lnStatus === "akzeptiert").length} von ${zahlWort(alle.length, "Tag", "Tagen")} angenommen${[["fehlen", alle.filter((e) => e.lnStatus === "angefordert" && e.lnStand === "fehlt").length], ["abgelehnt", alle.filter((e) => e.lnStatus === "abgelehnt").length]].filter((p) => p[1]).map(([w, n]) => `, ${n} ${w === "fehlen" && n === 1 ? "fehlt" : w}`).join("")}.`;
      return satz(kopf, alle.map((e) => ({ text: `${tagWort(e.iso)}${x.f.baustelle ? "" : `, ${e.title}`}: ${e.lnStand === "kommt" && e.lnStatus === "angefordert" ? "kommt noch, die Schicht ist nicht fertig" : statusWort(e.lnStatus)}${e.lnStatus === "abgelehnt" ? ` (${warum(e)})` : ""}`, ziel: LNZ })), { ziel: LNZ });
    },
  }),
  "ln-f5": {
    titel: "Entwürfe der Leistungsnachweise", quelle: "LN-Dossier (Prüfliste vor dem Versand)", braucht: ["plan", "lnMagazin"],
    leser(x) {
      const z = x.f.zeit.genannt || !(x.f.baustelle || x.f.auftrag) ? zeitraum(x.f) : null;
      const l = lnWarteschlange(z ? wochenIn(x, z) : x.weeks, x.q.lnMagazin.lnState, { stammdaten: x.sd }).filter((d) => passt(x, { title: d.titel, kunde: d.kunde, anr: d.anr }) && !["akzeptiert", "archiviert"].includes(d.status));
      const wo = [x.f.baustelle || x.f.auftrag || x.f.kunde, z && z.wort].filter(Boolean).join(", ");
      if (!l.length) return satz(`${wo}: Es gibt keinen offenen Entwurf.`, [], { ziel: LNZ });
      const offen = l.map((d) => ({ d, darf: dossierDarfRaus(d).darf, fehlt: luecken(d) })), zu = offen.filter((o) => !o.darf);
      const sagt = (o) => (o.fehlt.length ? `es fehlt: ${o.fehlt.join(", ")}` : "alles da");
      const kopf = l.length === 1 ? `${l[0].titel}: ${offen[0].fehlt.length ? `Dem Entwurf fehlt ${offen[0].fehlt.join(", ")}. ${zu.length ? "So geht er nicht hinaus." : "Der Versand ist trotzdem möglich."}` : "Dem Entwurf fehlt nichts, er kann hinausgehen."}`
        : `${wo}: ${zu.length ? `${zahlWort(zu.length, "Entwurf kann", "Entwürfe können")} noch nicht hinausgehen (${l.length} offen).` : offen.some((o) => o.fehlt.length) ? `${zahlWort(l.length, "Entwurf ist", "Entwürfe sind")} offen, bei ${offen.filter((o) => o.fehlt.length).length} fehlt noch etwas.` : `${zahlWort(l.length, "Entwurf ist", "Entwürfe sind")} offen, es fehlt nichts.`}`;
      return satz(kopf, offen.map((o) => ({ text: `${o.d.titel}${o.d.zeitraum ? `, ${spanne(o.d.zeitraum.von, o.d.zeitraum.bis)}` : ""}: ${sagt(o)}`, ziel: LNZ })), { ziel: LNZ, grenze: "Ob das Formular des Kunden passt, prüfe ich hier nicht." });
    },
  },
  "ln-f6": {
    titel: "Ablehnungen je Kunde", quelle: "LN-Management (Ablehnungen im geladenen Plan)", braucht: ["plan", "lnMagazin"],
    leser(x) {
      const z = wannDann(x), l = imZeitraum(x, z).filter((e) => !e.gedecktVon && (e.anzahlAblehnungen > 0 || e.lnStatus === "abgelehnt")), je = new Map(), wort = z ? z.wort : "Im geladenen Plan";
      for (const e of l) { const k = txt(e.kunde) || "ohne Kunden im Plan", a = je.get(k) || { n: 0, g: [] }; a.n += Math.max(e.anzahlAblehnungen, 1); a.g.push(e.motiv || e.grundId ? warum(e) : ""); je.set(k, a); }
      const s = [...je].sort((a, b) => b[1].n - a[1].n || a[0].localeCompare(b[0])), grenze = "Gezählt je Tag im Plan. Ein Grund ist nur bekannt, solange der Nachweis abgelehnt ist.";
      if (!s.length) return satz(`${wort}: Kein Kunde hat einen Leistungsnachweis abgelehnt.`, [], { ziel: LNZ });
      const erste = s.filter((e) => e[1].n === s[0][1].n);
      return satz(`${wort}: Am häufigsten ${erste.length === 1 ? "lehnt" : "lehnen"} ${erste.map((e) => e[0]).join(" und ")} ab (${s[0][1].n}-mal).`,
        s.map(([k, a]) => ({ text: `${k}: ${zahlWort(a.n, "Ablehnung", "Ablehnungen")}${einmal(a.g).length ? `, ${zaehlen(a.g, (g) => g)[0][0]}` : ""}`, ziel: LNZ })), { ziel: LNZ, grenze });
    },
  },  "ln-f7": {   // eingegangen, zu prüfen, geprüft : l'heure du dépôt (rec.ts) et celle de la Prüfung (rec.pruefTs)
    titel: "Leistungsnachweise prüfen", quelle: "LN-Management (Eingang und Prüfung)", braucht: ["plan", "lnMagazin"],
    leser(x) {
      const t = x.f.text || "", l0 = tage(x, x.weeks), je = new Map(); for (const e of l0) { const k = e.gedecktVon || e.key; if (e.rec && !je.has(k)) je.set(k, e); }   // un Nachweis qui couvre plusieurs jours compte une fois
      const l = [...je.values()], zeile = (e, wann) => ({ text: `${e.title}, ${tagWort(e.iso)}${wann ? `, ${wann}` : ""}`, ziel: genau(e) }), z = zeitraum(x.f, "tag"), grenze = "Gezählt sind die Leistungsnachweise im geladenen Plan.";
      if (/eingegangen|eingang/i.test(t)) {
        const da = l.filter((e) => inZeit(tagVon(e.rec.ts), z)), ohne = l.filter((e) => !tagVon(e.rec.ts)).length;
        return satz(`${z.wort}: ${da.length ? zahlWort(da.length, "Leistungsnachweis ist", "Leistungsnachweise sind") : "Kein Leistungsnachweis ist"} eingegangen.`, da.map((e) => zeile(e, `eingegangen ${zeitpunkt(e.rec.ts)}`)), { ziel: LNZ, grenze: `${grenze}${ohne ? ` Bei ${ohne} fehlt der Tag des Eingangs.` : ""}` });
      }
      if (/geprüft|gepruft/i.test(t) && !/nicht/i.test(t)) {
        const w = zeitraum(x.f), da = l.filter((e) => inZeit(tagVon(e.rec.pruefTs), w)), ja = da.filter((e) => e.lnStatus === "akzeptiert").length, nein = da.filter((e) => e.lnStatus === "abgelehnt").length;
        return satz(`${w.wort}: ${da.length ? zahlWort(da.length, "Leistungsnachweis wurde", "Leistungsnachweise wurden") : "Kein Leistungsnachweis wurde"} geprüft${da.length ? ` (${[ja ? `${ja} angenommen` : "", nein ? `${nein} abgelehnt` : ""].filter(Boolean).join(", ") || "Ergebnis offen"})` : ""}.`, da.map((e) => zeile(e, `geprüft ${zeitpunkt(e.rec.pruefTs)}`)), { ziel: LNZ, grenze: `${grenze} Haken nur im Plan haben keinen Prüftag und zählen nicht.` });
      }
      const p = (x.f.zeit.genannt ? l0.filter((e) => inZeit(e.iso, zeitraum(x.f))) : l0).filter((e) => e.rec && ["eingereicht", "unterschrieben"].includes(e.lnStatus)).sort((a, b) => txt(a.rec.ts).localeCompare(txt(b.rec.ts)));   // compté par jour, comme le LN-Management
      const w = zeitraum(x.f, "woche"), hier = p.filter((e) => inZeit(e.iso, w)).length, davon = !x.f.zeit.genannt && hier && hier < p.length ? `, ${hier} davon aus dieser Woche` : "";   // 26.12. : « KW 52: … 4 zu prüfen » und darunter « 11 warten auf deine Prüfung » lasen sich wie ein Widerspruch
      return satz(p.length ? `${zahlWort(p.length, "Leistungsnachweis wartet", "Leistungsnachweise warten")} auf deine Prüfung${ORT(x)}${davon}.`.replace("deine", x.drole === "lnb" ? "deine" : "die") : `Kein Leistungsnachweis${ORT(x)} wartet auf die Prüfung.`, p.map((e) => zeile(e, tagVon(e.rec.ts) ? `eingegangen ${zeitpunkt(e.rec.ts)}` : "")), { ziel: LNZ, grenze });
    },
  },
};
