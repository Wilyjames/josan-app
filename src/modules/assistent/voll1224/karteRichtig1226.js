// S5, 26.12.2026 — WAS NOCH DIE FALSCHE KARTE ÖFFNETE (Messung an 10 060 Sätzen, 117 falsche Karten, davon rund 40 mit einer anderen Tat).
// Jede Zeile ist eine Redensart, kein einzelner Satz : sie gibt den Auftrag in der Form seiner Karte zurück ; die Werte (Name, Ort, Tag) kommen aus dem Satz. Nichts wird geschrieben, die Karte fragt wie immer.
import { txt, maVon, orteIm } from "../handelnBueroHilfe.js";

const TAG = "(?:heute|morgen|übermorgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|\\d{1,2}\\.\\s?\\d{1,2}\\.(?:\\d{2,4})?|\\d{1,2}\\.\\s+(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)|(?:neujahr|silvester))";
const DATUM = "(\\d{1,2}\\.\\s?(?:\\d{1,2}\\.(?:\\d{2,4})?|(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)(?:\\s+\\d{4})?))";
const R = (s) => new RegExp(s.replace(/ /gu, "\\s+"), "iu");
const gross = (s) => { const t = txt(s); return t ? t[0].toUpperCase() + t.slice(1) : t; };
const ohnePunkt = (s) => txt(s).replace(/[\s.!]+$/u, "");
/** Das Büro fordert Material : die Aufgabe geht an die Materialwirtschaft (das Formular des Antrags lebt in der App der Mitarbeiter). */
const MATERIAL = (was, ort = "") => `Weise der Materialwirtschaft eine Aufgabe zu: ${gross(was)} ${ort ? `für ${ort} ` : ""}bereitstellen, bis heute`;
const ortWort = (s) => (/(?:^|\s)in\s+(\p{Lu}\p{L}{3,})/u.exec(s) || [])[1] || "";
const FUNKTION = { bup: "BÜP", "büp": "BÜP", sas: "SAS", sa: "SA", si: "SI", sipo: "SiPo", hiba: "HiBa" };
const ABT = [[/^fuhrpa/iu, "den Fuhrpark"], [/^(?:material|lager|einkauf)/iu, "das Material"], [/^verwaltung/iu, "die Verwaltung"], [/^lohn/iu, "die Lohnbuchhaltung"], [/^qm/iu, "das QM"], [/^einsatzleitung/iu, "die Einsatzleitung"]];
const abt = (w) => (ABT.find(([re]) => re.test(w)) || [])[1];

const MONAT = "januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember", ENDE = { januar: "31.", februar: "28.", märz: "31.", april: "30.", mai: "31.", juni: "30.", juli: "31.", august: "31.", september: "30.", oktober: "31.", november: "30.", dezember: "31." };
/** « 11. bis 22. Januar » : der erste Tag bekommt den Monat des zweiten. */
const mitMonat = (d) => ((m) => (m ? m[1].replace(/^\s?/u, /^\s?\d/u.test(m[1]) ? "" : " ").replace(/^(\d{1,2}\.)(?:\d{2,4})$/u, "$1") : ""))(/^\d{1,2}\.(.+)$/u.exec(d));
const ZAHLEN = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"], ZAHLWORT = ZAHLEN.slice(1).join("|"), zahl = (x) => (/^\d+$/u.test(x) ? Number(x) : ZAHLEN.indexOf(x.toLowerCase()));
/** Die Zeilen des Büros : (Satz, Werte) → der Auftrag, oder nichts. */
const BUERO = [
  // « Modellingen Montag: Kommando zurück, alle sollen antreten »
  (s) => { const m = R("^([^:]{3,60}): kommando zurück").exec(s); return m ? `${m[1]} findet doch statt` : null; },
  (s) => (R("(?:strg|ctrl|steuerung)\\s*\\+?\\s*z(?!\\p{L})").test(s) && /plan/iu.test(s) ? "Mach die letzte Änderung rückgängig" : null),
  // « ob es Silvester am Gbf stürmt » ist das Wetter
  (s) => { const m = R("(?:^|\\s)ob es (.{3,60}?) (?:stürmt|regnet|schneit|friert|gewittert|glatt (?:ist|wird)|stürmisch (?:ist|wird))").exec(s); return m ? `Wetter ${m[1]}?` : null; },
  // Fahrt ganz weg
  (s) => { const m = R("(?:^|\\s)(?:die )?fahrt (?:von|mit) (\\p{L}+) fällt (?:ganz |komplett )?(?:weg|aus|flach)").exec(s); return m ? `Lös die Fahrt von ${m[1]} auf` : null; },
  (s) => { const m = R("^(\\p{L}{3,}?)s fahrt (?:streichen|absagen|auflösen)(?: komplett)?[.!]*$").exec(s); return m ? `Lös die Fahrt von ${m[1]} auf` : null; },
  (s, w) => (w.P && R("fällt als fahrer(?:in)? weg").test(s) && R("niemand fährt|platzt|keiner fährt").test(s) ? `Lös die Fahrt von ${w.P} auf` : null),
  // kein Bett mehr
  (s, w) => (w.P && !/\?/u.test(s) && R("pendelt|nirgends mehr ein bett|kein bett mehr|schläft (?:jetzt |ab jetzt )?(?:zu ?hause|daheim)").test(s) && R("bett|unterkunft|zimmer|schläft").test(s) ? `Storniere die Unterkunft von ${w.P}` : null),
  (s, w) => { const m = w.P && R(`(?:zimmer|bett) .*(?:doch )?erst ab ${TAG}`).exec(s), t = m && R(`erst ab (${TAG})`).exec(s); return t ? `Verschieb den Einzug von ${w.P} auf ${t[1]}` : null; },
  // Ende von Projekt oder Baustelle
  (s) => { const m = R(`projekt (\\S+(?: \\S+)?) verlängert sich.*(?:ende|bis) .*?${DATUM}`).exec(s); return m ? `Setz das Ende von Projekt ${m[1]} auf ${m[2]}` : null; },
  (s, w) => { const m = !/projekt/iu.test(s) && w.O && R(`(?:enddatum|ende) (?:geht )?auf (?:den )?${DATUM}`).exec(s); return m ? `Verlängere die Baustelle ${w.O} bis ${m[1]}` : null; },
  // Funktion dazu
  (s, w) => { const m = w.P && !w.O && !R(`(?:^|\\s)(?:am )?${TAG}`).test(s) && R("(?:zusätzlich|zusatzlich|auch noch) (sas|sa|si|büp|bup|sipo|hiba)(?!\\p{L})").exec(s); return m ? `Gib ${w.P} zusätzlich die Funktion ${FUNKTION[m[1].toLowerCase()]}` : null; },
  // unlesbares Bild : noch einmal schicken
  (s, w) => { const m = w.P && !R("neu anfordern|neu schicken|noch einmal an").test(s) && R("(?:foto|scan|bild|kopie)(?!\\p{L}).*(?:abgeschnitten|unscharf|verwackelt|unleserlich|halb drauf|zu dunkel)").test(s) && /(bescheinigung|attest|krankenschein|ausweis|führerschein|(?:sipo|stapler|erste-hilfe)-?\s?schein|zeugnis|vertrag)/iu.exec(s); return m ? `Fordere ${gross(m[1])} von ${w.P} neu an, das Bild ist nicht lesbar` : null; },
  (s, w) => (w.P && R("(?:neu\\p{L}*|neich\\p{L}*|anderes|frisches) (?:kennwort|passwort)").test(s) && !/\?/u.test(s) ? `Neues Passwort für ${w.P}` : null),
  // die Maßnahme hilft nicht
  (s) => { const m = R("^(?:die )?maßnahme (?:in |am |an )?(.{3,40}?) (?:nicht helfen|hilft nicht|hat nicht geholfen|bringt nichts)").exec(s); return m ? `Maßnahme ${m[1]} hat nichts gebracht` : null; },
  // Tausch noch einmal prüfen, Variante merken
  (s, w) => (w.P && R("(?:tausch|urlaub|antrag) (?:noch\\s*(?:ein)?mal |neu )(?:prüfen|anschauen|ansehen|aufmachen)").test(s) ? `Nimm die Entscheidung zum ${gross(/tausch|urlaub|antrag/iu.exec(s)[0])} von ${w.P} zurück` : null),
  (s) => { const m = R("^das (?:hier )?(?:speichern|merken|sichern) für projekt ((?:übung )?\\p{L}+)").exec(s); return m ? `Speichere die Variante für Projekt ${m[1]}` : null; },
  // eine Abteilung erinnern
  (s) => { const m = R("^(fuhrpa\\p{L}*|verwaltung|lohn\\p{L}*|material\\p{L}*|lager|qm|einsatzleitung) erinnern:? (.{4,})$").exec(s); return m ? `Erinnere ${abt(m[1])}: ${ohnePunkt(m[2])}` : null; },
  (s) => { const m = R("(einkauf|lager|material\\p{L}*|fuhrpark|verwaltung|qm|lohnbuchhaltung)(?!\\p{L}), (.{3,60}?), (?:ping|stups|stoß)\\p{L}* .*an[.!]*$").exec(s); return m ? `Erinnere ${abt(m[1])}: ${ohnePunkt(m[2])}` : null; },
  // Aufgabe
  (s, w) => { const m = w.P && R("^\\p{L}+ machen (.{4,}?), du geben (?:arbeit|aufgabe)").exec(s); return m ? `Aufgabe für ${w.P}: ${gross(m[1])}` : null; },
  (s) => { const m = R(`^(.{4,60}?) ziehen wir vor,? .*?(${TAG}) fällig`).exec(s); return m ? `Verschieb die Aufgabe ${m[1]} auf ${m[2]}` : null; },
  (s) => { const m = R("schwarz auf weiß").test(s) && /liefer/iu.test(s) && /(Kunde\s+\p{L}+)/u.exec(s); return m || (R("schwarz auf weiß").test(s) && R("was wir .*liefern").test(s)) ? `Druck den Lieferschein${m ? ` für ${m[1]}` : ""}` : null; },
  // Material für die Baustelle
  (s) => { const m = R("^wir brauchen (?:dringend |unbedingt )?(.{3,40}?),? (?:bitte )?frag (?:die|das|den|sie) an[.!]*$").exec(s); return m && !/leute|personal|mann|kräfte|helfer|sipo|büp/iu.test(m[1]) ? MATERIAL(m[1]) : null; },
  (s, w) => { const m = !w.O && w.d !== "material" && R("^(?:bitte )?forder\\p{L}* (?:bitte )?((?:\\d{1,4}|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|zwölf|zwanzig|fünfzig|hundert) \\p{L}{4,}(?: \\p{L}+)?) an[.!]*$").exec(s); return m && !/leute|personal|mann|männer|kräfte|helfer|sipo|büp|nachweis|bericht|unterlage|schein|liste/iu.test(m[1]) ? MATERIAL(m[1]) : null; },
  (s, w) => { const m = R("^sag (?:im|dem|bitte im) lager,? .*?(?:braucht|brauchen) (?:noch )?(.{3,60})$").exec(s); return m ? MATERIAL(ohnePunkt(m[1]), w.O || ortWort(s)) : null; },
  (s, w) => { const m = R("^uns (?:fehlen|fehlt) (?:hier )?(?:(?:in|am|im|auf) (?:der |dem )?\\p{L}+ )?(.{3,40}?),? (?:bitte )?frag (?:die|das|den|sie|welche) an[.!]*$").exec(s); return m && !/leute|personal|mann|kräfte|helfer|sipo|büp/iu.test(m[1]) ? MATERIAL(m[1], w.O || ortWort(s)) : null; },
  // mehr Leute
  (s) => { const m = R(`^frag (?:bitte )?(?:für |am )?(${TAG}) (?:zusätzliche|mehr|noch) (?:leute|personal|kräfte) an`).exec(s); return m ? `Mehr Personal anfragen, ${m[1]}` : null; },
  // raus aus dem Plan
  (s, w) => { const m = w.P && R("(?:abgemeldet|abgesagt)").test(s) && R("(?:trag|nimm) .*(?:aus|raus)(?!\\p{L})").test(s) && R(`(?:für|am) (${TAG})`).exec(s); return m ? `Nimm ${w.P} am ${m[1]} aus dem Plan` : null; },
  // Baustelle zum Projekt
  (s, w) => { const m = w.O && (R("beim projekt ((?:übung )?\\p{L}+) dabei").exec(s) || R("^projekt ((?:übung )?\\p{L}+?) neue?r? (?:ort|baustelle)").exec(s)); return m ? `Ordne die Baustelle ${w.O} dem Projekt ${m[1]} zu` : null; },
  // S5 26.12, Zug 69 : Redensarten, die nach dem Zug 65 verloren gingen
  // « die Truppe in Beispielhausen soll wissen, dass morgen der Kunde vorbeischaut » : an die eigenen Leute, nicht an den Kunden
  (s, w) => { const m = w.O && !/\?/u.test(s) && R("^(?:also |bitte |du,? )?(?:die|das|unsere|unser) (?:truppe|mannschaft|leute|kollegen|jungs|kolonne|team) (?:in|am|an|auf|bei|von) .{2,40}? (?:soll|sollen|muss|müssen) (?:noch )?wissen,? (dass .{4,})$").exec(s); return m ? `Schreib allen in ${w.O}: Ihr sollt wissen, ${ohnePunkt(m[1])}` : null; },
  // Urlaub vom Zettel
  (s, w) => { const m = w.P && !/\?/u.test(s) && !R("(?:nicht|kein\\p{L}*|genehmig\\p{L}*|lehn\\p{L}*|streich\\p{L}*)(?!\\p{L})").test(s) && R("urlaubszettel|urlaubsschein|in (?:den )?ferien|(?:im|hat) urlaub").test(s) && R("halt\\p{L}* fest|trag\\p{L}* .*ein(?!\\p{L})|notier\\p{L}*|vermerk\\p{L}*").test(s) && R(`(\\d{1,2}\\.(?:\\s?\\d{1,2}\\.(?:\\d{2,4})?|\\s(?:${MONAT}))?) bis (?:zum |einschließlich )?${DATUM}`).exec(s); return m ? `Trag für ${w.P} Urlaub ein vom ${/^\d{1,2}\.$/u.test(m[1]) ? `${m[1]}${mitMonat(m[2])}` : m[1]} bis ${m[2]}` : null; },
  (s) => { const m = R("^((?:pension|wohnung|haus|unterkunft) [^:,]{2,30}?):? (?:die )?mieten? (?:noch )?prüfen[.!]*$").exec(s); return m ? `Die Mietzahlung ${/^haus/iu.test(m[1]) ? "vom" : "der"} ${gross(m[1])} ist in Klärung` : null; },
  (s, w) => { const m = w.P && R("^(?:schik|shick|schcik|schikc|schick|scheib|schrieb)e? \\p{L}+: (.{4,})$").exec(s); return m ? `Schreib ${w.P}: ${gross(m[1])}` : null; },
  (s, w) => { const m = w.O && R(`^verl[äa]nger\\p{L}* (?:d.?|die )\\s?frisch?t (?:z.?|zu |von |für )\\s?\\p{L}+ (?:bis|auf) (?:zum |ende |endi )?(.{3,20}?)[.!]*$`).exec(s), e = m && /\send[ei]\s/iu.test(s) && ENDE[m[1].toLowerCase()]; return m && e ? `Verlängere die Frist der Abweichung in ${w.O} bis ${e} ${gross(m[1])}` : null; },
  // die Anschrift der Unterkunft : « leite die weiter » verlängert nichts
  (s, w) => (w.P && !/\?/u.test(s) && !R("verlänger\\p{L}*").test(s) && R("(?:straße|adresse|anschrift) (?:von|zu) (?:seiner|ihrer) (?:wohnung|unterkunft|pension)").test(s) && R("(?:schick|send|leit|gib|geb|reich)\\p{L}*(?!\\p{L})").test(s) ? `Schick ${w.P} die Adresse der Unterkunft` : null),
  (s) => { const m = R(`^nachtrag (?:nr\\.? ?)?(\\d{1,3}|${ZAHLWORT}) stunden (?:neu|jetzt|auf) (\\d{1,4}|${ZAHLWORT})[.!]*$`).exec(s); return m ? `Setz beim Nachtrag N-${String(zahl(m[1])).padStart(3, "0")} die Stunden auf ${zahl(m[2])}` : null; },
  // zur Genehmigung vorlegen ist nicht genehmigen
  (s) => { const m = R("reparatur").test(s) && !/\?/u.test(s) && R("(?:anmeld|vorleg|einreich|meld)\\p{L}*").test(s) && R("(?:muss|müssen|soll) (?:noch )?(?:wer|jemand|einer|die chefin|der chef) (?:noch )?(?:genehmigen|freigeben|absegnen)").test(s) && R("(?:^|\\s)((?:kleinwagen|kastenwagen|kombi|bus|transporter|sprinter) \\d{1,3})(?!\\d)").exec(s); return m ? `Leg die Reparatur am ${gross(m[1])} zur Genehmigung vor` : null; },
  (s) => { const m = !/\?/u.test(s) && R(`^(?:bitte )?(?:tausch|wechsel)\\p{L}* bei (?:der|einer) (?:fahrgemeinschaft|fahrt|tour) (?:den wagen|das auto|das fahrzeug) aus`).test(s); return m ? `Gib der Fahrt ${(R("(?:^|\\s)(heute|morgen|übermorgen)(?!\\p{L})").exec(s) || [])[1] || ""} ein anderes Fahrzeug`.replace(/ {2}/u, " ") : null; },
  // die Leute im Haus
  (s) => { const m = !/notiz|vermerk|notier|\sab[.!]*$/iu.test(s) && R("^(?:schreib|sag)\\p{L}* (?:de |den |an )?(?:burschn |leuten |bewohnern |männern |jungs )?(?:(?:vo|von|in) )?(?:da |der |dem )?((?:wohnung|pension) \\p{L}+)[:,]? (?:dass? )?(.{4,})$").exec(s); return m ? `Schreib den Bewohnern von ${gross(m[1])}: ${gross(ohnePunkt(m[2]))}` : null; },
];
const SACHE = "funkgerät|(?:absperr)?gitter|handlampe|lampe|rottenwarngerät|warnwesten?|helm|bake|zange|schlüssel|zaun|signalhorn";
/** Die Zeilen der App des Mitarbeiters. */
const LEUTE = [
  // S5 26.12, Zug 69 : « steht noch nicht fest, deshalb keine Zu- oder Absage » sagt weder ja noch nein
  (s) => { const m = R("keine zu- (?:oder|und) absage|weder zu- noch absage|weder zu- noch absagen").test(s) && R(`(?:für |am )(?:den |dem )?(${TAG}|\\d{1,2}\\.)`).exec(s); return m || R("keine zu- (?:oder|und) absage").test(s) ? `Ich weiß noch nicht, ob ich ${m ? `${/^(?:heute|morgen|übermorgen)$/iu.test(m[1]) ? "" : "am "}${m[1]} ` : ""}arbeiten kann` : null; },
  (s) => { const m = R("(?:lass|behalt|behalte) meine schicht").test(s) && R("lehn\\p{L}* .*(?:anfrage|tausch\\p{L}*) von (\\p{Lu}\\p{L}+) ab").exec(s); return m ? `Ich lehne den Tausch mit ${m[1]} ab` : null; },
  (s) => (R("^(?:meinen |den |mein )?(?:sitz)?platz (?:im (?:auto|bus|wagen) )?(?:wieder )?freigeben[.!]*$").test(s) ? "Ich fahre nicht mit" : null),
  (s) => (R("attest|krankschreibung|krank\\p{L}*zettel|krankenschein|(?:^|\\s)au(?!\\p{L})").test(s) && R("(?:^|\\s)da\\?|durchgegangen|ang?ekomme\\p{L}*|akomme|eingegangen|habt ihr").test(s) && !R("schick\\p{L}* (?:ich )?(?:euch )?(?:jetzt|gleich)").test(s) ? "Ist mein Krankenschein angekommen?" : null),
  (s) => (!/(?:^|[^\p{L}])(?:nicht|net|ned|nit|nich|nee?|kein\p{L}*)(?!\p{L})/iu.test(s) && R("(?:schicht )?(?:wechseln|tauschen|tausch) (?:ist |is )?(?:okay|ok|passt|geht klar) (?:für |bei )?mi(?:ch|r)").test(s) ? "Ja, ich nehme den Tausch an" : null),
  (s) => { const m = R("nicht wieder ?gefunden|nicht mehr gefunden|fehlt (?:beim|nach dem|seit dem) abbau|spurlos weg").test(s) && new RegExp(`(?:^|\\s)(${SACHE})(?!\\p{L})`, "iu").exec(s); return m ? `${gross(m[1])} verloren gegangen` : null; },
];

const PSA = "helme?|(?:warn|schutz)?westen?|(?:winter|warn|regen|softshell)?jacken?|(?:sicherheits|arbeits)?schuhe?|stiefel|(?:schutz|arbeits)?handschuhe?|schutzbrillen?|brillen?|gehörschutz(?:stöpsel)?|kinnriemen|(?:fleece|winter)?mützen?|warnhosen?|arbeitshosen?";
/** « Bestand Helm: 12 » bei der Chefin (Verwaltung und Material haben je ihren eigenen Bestand) : Lager und Schutzausrüstung werden getrennt geführt, der Satz sagt nicht welche. → { kopf, … } mit zwei Knöpfen, oder null. */
export function lagerOderSchutz(roh) {
  const s = txt(roh).replace(/\s+/gu, " "); if (s.length < 8 || s.length > 90 || /\?|schutzausrüstung|\bpsa\b|⇢|verteil|ausgeb|gib|bekam|bekommt/iu.test(s)) return null; const x = new RegExp(`(?:^|[^\\p{L}])(${PSA})(?!\\p{L})`, "iu").exec(s); if (!x) return null; const n = [...s.matchAll(/(?:^|\s)(\d{1,4})(?=$|[\s.!])/gu)], was = gross(x[1]);
  const zwei = (a, b, kopf) => ({ kopf, mehr: ["Beide werden getrennt geführt."], chips: [{ text: "Schutzausrüstung", frage: b }, { text: "Lager", frage: a }] });
  if (/lager/iu.test(s)) return n.length === 1 && /bestand/iu.test(s) ? { satz: `Bestand von ${was} auf ${n[0][1]}` } : null;
  if (n.length === 1 && R("(?:bestand|setz\\p{L}* (?:den bestand|die|den)? ?.*auf)(?!\\p{L})").test(s)) return zwei(`⇢g:mm_bestand Bestand von ${was} auf ${n[0][1]}`, `⇢g:psa_bestand Setz den Bestand von ${was} auf ${n[0][1]}`, `${was}: ${n[0][1]} Stück. Welcher Bestand, Schutzausrüstung oder Lager?`);
  return null;
}

/** Der Auftrag in der Form seiner Karte, oder `null`. */
export function karteRichtig(roh, { welt = null, drole = null } = {}) {
  const s = txt(roh).replace(/\s+/gu, " "); if (s.length < 8 || s.length > 220 || s.startsWith("⇢")) return null;
  if (!drole || drole === "mitarbeiter") { for (const z of LEUTE) { const r = z(s); if (r && r !== s) return r; } return null; }
  const worte = new Set(s.toLowerCase().split(/[^\p{L}\d]+/gu)), hat = (v) => worte.has(v) || worte.has(`${v}s`), P = maVon(welt).map((m) => txt(m && m.name)).filter((n) => hat(n.split(" ")[0].toLowerCase())), O = orteIm(welt).filter((o) => { const v = txt(o).split(/[\s/]+/u)[0].toLowerCase(); return v.length > 3 && [...worte].some((x) => x === v || x === `${v}er`); });
  const w = { P: P.length === 1 ? P[0] : "", O: O.length === 1 ? O[0] : "", d: drole }; for (const z of BUERO) { const r = z(s, w); if (r && r !== s) return r; }
  return null;
}
