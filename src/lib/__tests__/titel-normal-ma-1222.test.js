// ============================================================
//  C2-CSS-RESSOURCEN P8 (mission 3, 22.12.2026, compte 2) — banc de css:v2_titel_normal_ma_1222 : titres en MAJUSCULES de l'app MA
//  (Profil) et « DATENCENTER » en casse normale ; insigne « EINGEREICHT » (.st-chip) écrit tel quel dans l'app MA.
//  ① AUS (absente, « aus », « AN », true, vide, lecteur qui lève) : tt, ttSatz, normalTitel rendent chaque texte tel quel ;
//    titelMaCss() === "" ; la clé de P5 seule ne touche pas cette table, et réciproquement (deux tables disjointes) ;
//  ② AN : chaque titre en casse normale ; la table ne change QUE la casse ; chaque clé est un texte réel du code (pas d'entrée
//    morte) ; la feuille : .maapp seulement, aucun px ;
//  ③ les hôtes : ProfilMaquette.jsx et MaKopfTor.jsx, 2 lignes complétées chacun contre h90 ; legacy/App.jsx et
//    DatencenterView.jsx intouchés.
// ============================================================
import { HOTE } from "../../__tests__/c3-dossier-audit-3-1219/_hoteKomplemente.js";
import { ohneHerkunft } from "../../__tests__/c2-parcours-1222/_komplementeMaKopf1223.js";
import { describe, it, expect, afterEach } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { tt, ttSatz } from "../../i18n.js";
import { vorParcours } from "../../__tests__/c2-parcours-1222/_komplemente.js";   // V2 §4.2 (concept:v2_parcours_1222, AUS) : ses compléments nommés
import { ohneReiterEmoji } from "../../__tests__/c2-reiter-emoji-1222/_komplemente.js";
import { TITEL_V2, TITEL_NORMAL, TITEL_V2_MA, TITEL_NORMAL_MA, normalTitel, titelMaCss, _titelNormalZuruecksetzen, _titelNormalMaZuruecksetzen } from "../titelV2_1222.js";

const WURZEL = join(new URL(".", import.meta.url).pathname, "../../..");
const BASIS = "5f2a75edf24";   // prod h90
let karte = {};
const setzen = (k) => { karte = k; schalterLeserSetzen(() => karte); _titelNormalZuruecksetzen(); _titelNormalMaZuruecksetzen(); };
afterEach(() => setzen({}));
const git = (...a) => execFileSync("git", a, { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 28 });
const hatBasis = () => { try { git("cat-file", "-e", `${BASIS}^{commit}`); return true; } catch { return false; } };

describe("① AUS : tout tel quel", () => {
  for (const wert of [undefined, "aus", "AN", true, ""]) {
    it(`clé = ${JSON.stringify(wert)}`, () => {
      setzen(wert === undefined ? {} : { [TITEL_NORMAL_MA]: wert });
      for (const t of [...TITEL_V2_MA.keys(), "Menü schließen", "LÖSCHEN"]) { expect(tt(t)).toBe(t); expect(ttSatz(t)).toBe(t); expect(normalTitel(t)).toBe(t); }
      expect(titelMaCss()).toBe("");
    });
  }
  it("lecteur qui lève → tel quel", () => {
    schalterLeserSetzen(() => { throw new Error("kaputt"); }); _titelNormalMaZuruecksetzen();
    expect(normalTitel("PROFILFOTO")).toBe("PROFILFOTO"); expect(titelMaCss()).toBe("");
  });
  it("deux clés, deux tables disjointes : chacune ne commande que la sienne", () => {
    for (const k of TITEL_V2_MA.keys()) expect(TITEL_V2.has(k), k).toBe(false);
    setzen({ [TITEL_NORMAL]: "an" });
    for (const k of TITEL_V2_MA.keys()) expect(normalTitel(k)).toBe(k);
    expect(titelMaCss()).toBe("");
    setzen({ [TITEL_NORMAL_MA]: "an" });
    for (const k of TITEL_V2.keys()) expect(normalTitel(k)).toBe(k);
  });
});

describe("② AN", () => {
  it("chaque titre en casse normale (tt, ttSatz, normalTitel) ; tout autre texte tel quel", () => {
    setzen({ [TITEL_NORMAL_MA]: "an" });
    for (const [k, v] of TITEL_V2_MA) { expect(normalTitel(k)).toBe(v); expect(tt(k)).toBe(v); expect(ttSatz(k)).toBe(v); }
    expect(normalTitel("PROFILFOTO")).toBe("Profilfoto");
    expect(normalTitel("DATENCENTER")).toBe("Datencenter");
    for (const t of ["LÖSCHEN", "Menü schließen", "KW", ""]) expect(normalTitel(t)).toBe(t);
  });
  it("la table ne change QUE la casse", () => {
    for (const [k, v] of TITEL_V2_MA) { expect(v.toUpperCase(), k).toBe(k); expect(v).not.toBe(k); }
  });
  it("pas d'entrée morte : chaque clé est écrite telle quelle dans le code", () => {
    const quelle = git("grep", "-hIF", "-e", "\"", "--", "src", ":(exclude)**/__tests__/**", ":(exclude)src/lib/titelV2_1222.js");
    for (const k of TITEL_V2_MA.keys()) expect(quelle.includes(`"${k}"`), k).toBe(true);
  });
  it("la feuille (insigne ; carte « Meine Unterschriften ») : sous .maapp, casse et interlettrage seulement, aucun px", () => {
    setzen({ [TITEL_NORMAL_MA]: "an" });
    const c = titelMaCss();
    expect(c).toBe('.maapp.maapp .st-chip{text-transform:none}.maapp.maapp [data-anker="ma-profil.meine-unterschriften"] .sec-t{text-transform:none;letter-spacing:.06em}');
    expect(c).not.toMatch(/px|!important/);
  });
});

describe("③ les hôtes contre h90", () => {
  // 22.12 (h93) : d'autres lots ont complété ces hôtes depuis h90. LISTE FERMÉE de leurs compléments, chacun présent EXACTEMENT le nombre de
  // fois dit (sinon la garde tombe) ; une fois retirés, le fichier est celui de h90 plus les seules lignes de ce lot.
  //  · css:v2_ma_karten_1222 (e6142b04ce9) dans MaKopfTor.jsx ; fix:datum_jjjj_1222 (65889f6fc74) dans DatencenterView.jsx ;
  //  · css:v2_reiter_ohne_emoji_1222 (95832b2c3b4) dans App.jsx, par sa propre liste fermée (ohneReiterEmoji lève sur un inconnu).
  //  · ma:profil_ohne_akte_1223 (23.12., registre) dans ProfilMaquette.jsx : l'import et la garde devant « Profil nicht gefunden. ».
  const FREMD = {
    "src/modules/ma-profil/ProfilMaquette.jsx": [   // MA-TELEFON 25.12 (5799bb5b081) : « Meine Angaben » wieder sichtbar
      ["import MeineAngaben from \"./MeineAngaben.jsx\"; ", "", 1],
      [", unterschriften = null, antraege = null}", ", unterschriften = null}", 1],
      ["<MeineAngaben me={me} stammdaten={data && data.stammdaten} qualis={qualis} antraege={antraege} verf={verf} />", "", 1],
      
      // A4 (263dfa23bef, 23.12) : « Fahrzeug gesperrt » et sa raison sur la carte du trajet, même règle que le bureau
      [" import { wagenDerFahrt } from \"../fahrgemeinschaft/wagenDerFahrt1223.js\";", "", 1],
      [", wagen = lebt && fp && fp.geladen && !fp.lesefehler ? wagenDerFahrt({ bestand: fp, fg: f, fahrer: f.fahrer ? { id: f.fahrer.maId, name: f.fahrer.name } : null, datum: f.datum }) : null, zuFz = wagen && wagen.grund ? wagen : null;   // A4 23.12 : TÜV, atelier — la règle du bureau", ";", 1],
      ["zuFz ? [\"r\", tt(\"Fahrzeug gesperrt\")] : ", "", 1],
      ["\n            {zuFz && <small data-anker=\"ma-profil-fg-gesperrt\">{`⚠ ${zuFz.kennzeichen ? `${zuFz.kennzeichen}: ` : \"\"}${tt(zuFz.kurz)}. ${tt(\"So kann die Fahrt nicht stattfinden.\")}`}</small>}", "", 1],
      // MA-1 (24.12.2026) : le conducteur répond lui aussi « Ich komme »
      ['["g", (empfangen ? "✓ " : "") + tt("du fährst")]', '["g", tt("du fährst")]', 1],
      ['{!empfangen && lebt && !eigeneAbsage && <button className="mx-btn pri sm2" data-anker="ma-profil-fg-fahrer-komme" onClick={() => fgKomme(f)}>✓ {tt("Ich komme")}</button>}', "", 1],
      // MA-1 (24.12.2026, J2) : une Absage encore sur le téléphone ne dit plus « organisiert neu »
      [' import FgWartet from "../fahrgemeinschaft/components/FgWartet.jsx";', "", 1],
      ['(eigeneAbsage.grund ? ` (${eigeneAbsage.grund})` : "") + " — "}<FgWartet id={f.id}>{tt((absageWeiterAn() && eigeneAbsageWeiterText(fgQ.data, f, { maId: me.id, name: nm })) || "Die Einsatzleitung organisiert neu.")}</FgWartet></small>', '(eigeneAbsage.grund ? ` (${eigeneAbsage.grund})` : "") + " — " + tt((absageWeiterAn() && eigeneAbsageWeiterText(fgQ.data, f, { maId: me.id, name: nm })) || "Die Einsatzleitung organisiert neu.")}</small>', 1],
      ['(eigenZurueck.grund ? ` (${eigenZurueck.grund})` : "") + " — "}<FgWartet id={f.id}>{tt("Die Einsatzleitung organisiert neu.")}</FgWartet></small>', '(eigenZurueck.grund ? ` (${eigenZurueck.grund})` : "") + " — " + tt("Die Einsatzleitung organisiert neu.")}</small>', 1],
      // MA-TELEFON (24.12.2026) : la Fahrgemeinschaft sans réseau ne dit plus « ✓ » avant d'être partie
      ['toast(tt(wortOderWartet("✓ Bestätigt — gute Fahrt!", ["state:fahrgemeinschaften", "state:fahrgemeinschaft_probleme"])));', 'toast("✓ " + tt("Bestätigt — gute Fahrt!"));', 1],
      ['toast(tt(wortOderWartet("✓ Gemeldet — die Einsatzleitung organisiert neu", ["state:fahrgemeinschaften", "state:fahrgemeinschaft_probleme"])));', 'toast("✓ " + tt("Gemeldet — die Einsatzleitung organisiert neu"));', 1],
      // MA-TELEFON (24.12.2026) : plus de quatre Nachweise ou Dokumente dans une boîte qui défile (langeListe.jsx)
      ["lange(meineQ.map(", "meineQ.map(", 1], ["        })) : <div className=\"mx-none\">{tt(\"Noch keine Nachweise", "        }) : <div className=\"mx-none\">{tt(\"Noch keine Nachweise", 1],
      ["{lange(meineDok.map(", "{meineDok.map(", 1], ["{tt(\"keine Datei\")}</span>}\n      </div>))}", "{tt(\"keine Datei\")}</span>}\n      </div>)}", 1],
      [', ohneAkteHilfeAn } from "../../ma/profilHilfen.js"; import { ProfilOhneAkte } from "./ProfilOhneAkte.jsx";', ' } from "../../ma/profilHilfen.js";', 1],
      ['if (!me && ohneAkteHilfeAn()) { kontoOhneAkteMelden("ma-profil", meId); return <ProfilOhneAkte toast={toast} nurLesen={!!viewAs} />; } /* ma:profil_ohne_akte_1223 */ ', "", 1],
    // MA-TELEFON (23.12.2026) : sans réseau, « gespeichert » et « gesendet » deviennent « Noch nicht gesendet » (wortOderWartet)
      // MA-TELEFON (23.12.2026) : photo de profil et « Nicht stören » attendent sans réseau (profilWarten.js)
      ["import { sGet, schreibFehlerText } from \"../../lib/storage.js\";", "import { sGet, sSet, schreibFehlerText } from \"../../lib/storage.js\";", 1],
      [" import { profilWarten, profilFotoSetzen, nichtStoerenOderWarten } from \"./profilWarten.js\"; import { lange } from \"./langeListe.jsx\";   // MA-TELEFON 23.12 : sans réseau, les deux attendent", "", 1],
      ["const rF = await profilFotoSetzen(me.id, d);", "await sSet(\"foto:\" + me.id, d);", 2],
      ["const rF = await profilFotoSetzen(me.id, null);", "await sSet(\"foto:\" + me.id, null);", 1],
      ["toast(tt(rF && rF.wartet ? WARTET_TEXT : wortOderWartet(\"Profilfoto", "toast(tt(wortOderWartet(\"Profilfoto", 2],
      ["toast(tt(rF && rF.wartet ? WARTET_TEXT : \"Profilfoto entfernt\"));", "toast(tt(\"Profilfoto entfernt\"));", 1],
      [" if (r) profilWarten.wartende().then((w) => { const e = w.find((x) => x.id === \"nicht-stoeren\" && !x.fehler); if (lebt && e) setNs({ ...r, an: e.an === true }); }, () => {});", "", 1],
      ["nichtStoerenOderWarten(!ns.an, nichtStoerenSetzen)", "nichtStoerenSetzen(!ns.an)", 1],
      ["if (r.wartet) { setNs({ ...ns, an: r.an }); toast(tt(WARTET_TEXT)); } else if (r.ok)", "if (r.ok)", 1],
      ['import { wortOderWartet } from "../../lib/ehrlicheRueckmeldung.js"; ', "", 1],
      ['toast(tt(wortOderWartet("Profilfoto gespeichert", "foto:" + me.id)));', 'toast(tt("Profilfoto gespeichert"));', 2],
      ['toast(tt(wortOderWartet("✓ Fahrzeug-Anfrage gesendet — der Fuhrpark meldet sich", FUHRPARK_KEY)));', 'toast("✓ " + tt("Fahrzeug-Anfrage gesendet — der Fuhrpark meldet sich"));', 1],
      // c4/ma-nachweise-1223 : un Nachweis est une photo ou un PDF
      ["import { dokumentAbgelaufen, nachweisDateiErlaubt, NACHWEIS_DATEI_TEXT, nachweisPruefung,", "import { nachweisPruefung,", 1],
      ['{!(c === "g" && pr && pr.status === "ungueltig") && <span className={"mx-mst " + c}>{lab}</span>}', '<span className={"mx-mst " + c}>{lab}</span>', 1],
      ['tt(dokumentAbgelaufen(d.ablauf) ? "abgelaufen am" : "gültig bis")', 'tt("gültig bis")', 1],
      [' if (!nachweisDateiErlaubt(f)) return toast(tt(NACHWEIS_DATEI_TEXT), "warn");', "", 1],
      ['const f = e.target.files?.[0] || null; e.target.value = ""; if (f && !nachweisDateiErlaubt(f)) return toast(tt(NACHWEIS_DATEI_TEXT), "warn"); setQf(f); }}', 'setQf(e.target.files?.[0] || null); e.target.value = ""; }}', 1],
      // c4/ma-nachweise-1223b, INFO-STANDARD : seit wann, wer ist dran (modules/ma/infoSatz.js)
      [' import { nachweisSatz, unterweisungSatz } from "../ma/infoSatz.js";', "", 1],
      ['{d.fileId ? null : <small className="mx-prof-sm">{tt("Die Verwaltung hat hier nur die Daten eingetragen. Brauchst du die Datei, frag sie im Team.")}</small>}', "", 1],
      ['{k === 0 ? <small className="mx-prof-sm">{tt("Stimmt etwas nicht? Frag die Lohnbuchhaltung im Team.")}</small> : null}', "", 1],
      // le motif de la Verwaltung et la suite écrasaient le nom à 1440 : mêmes phrases, sous la date
      ["{nachweisSatz(q.ablauf) && <small className=\"mx-prof-sm\" data-anker=\"ma-profil.nachweis-satz\">{tt(nachweisSatz(q.ablauf))}</small>}{pr && pr.grund && <small className=\"mx-prof-sm\">{tt(\"Verwaltung\")}: {pr.grund}</small>}{folgen && nachweisFolgeText(folgen[q.id], { vorbei: dl != null && dl < 0 }) && <small className=\"mx-prof-sm\" data-anker=\"ma-profil.nachweis-folge\">{nachweisFolgeText(folgen[q.id], { vorbei: dl != null && dl < 0 })}</small>}", "", 1],
      ["            {dateiNachreichenMoeglich(q, pr) && ", "            {pr && pr.grund && <small className=\"mx-prof-sm\">{tt(\"Verwaltung\")}: {pr.grund}</small>}{folgen && nachweisFolgeText(folgen[q.id], { vorbei: dl != null && dl < 0 }) && <small className=\"mx-prof-sm\" data-anker=\"ma-profil.nachweis-folge\">{nachweisFolgeText(folgen[q.id], { vorbei: dl != null && dl < 0 })}</small>}\n            {dateiNachreichenMoeglich(q, pr) && ", 1],
      // MA-3 24.12 (S10) : les deux listes de la Fahrgemeinschaft avant « keiner »
      [' || handQ.isError || leseFehlerFuer(kleKey(fgRepo, "FAHRG_KEY")) || leseFehlerFuer(kleKey(fgRepo, "FAHRGN_KEY")));   // MA-3 24.12 (S10) : les deux listes, sinon « in keiner » se lisait sous « konnte nicht geladen werden »', ' || leseFehlerFuer(kleKey(fgRepo, "FAHRG_KEY")));', 1],
      ["!fgHand.length && !fgLeseFehler() && <", "!fgHand.length && <", 1],
      ['{unterweisungSatz(z.ablaufAm) ? <small className="mx-prof-sm">{tt(unterweisungSatz(z.ablaufAm))}</small> : null}', "", 1],
      // Ja en quatre pas (377f5f91d5f, 24.12) : un lit réservé en silence ne se montre pas encore
      ['import { ohneStille } from "../unterkunft/stilleSicht.js"; ', "", 1], ["unterkunftRepository.liste(), select: ohneStille }", "unterkunftRepository.liste() }", 1],
      // Zwilling (4728186ec7a, 24.12) : fehlende Dokumente in einer Glocke, hier eine Karte je Stück der Liste
      ["import { angeforderteKarten, listeAlsKarte } from", "import { angeforderteKarten } from", 1], ["t = typId && !n.stuecke ? typen.find(", "t = typId ? typen.find(", 1],
      [".map((n) => listeAlsKarte(n, verw)).filter(Boolean); }", "; }", 1]],
    "src/modules/ma-design/MaKopfTor.jsx": [   // MA-TELEFON 25.12 (5799bb5b081) : « Anträge » wieder im Kopf
      [" import { zuAntraege } from \"../../lib/navigation/zuAntraege.js\";", "", 1],
      ["<button type=\"button\" className=\"mx-row\" data-anker=\"ma-kopf-antraege\" onClick={() => { zu(); zuAntraege(); }}>\n        <span className=\"mx-ri\" aria-hidden=\"true\"><Ic n=\"doc\" /></span><span className=\"mx-tx\"><b>{tt(\"Anträge\")}</b></span><Ic n=\"chev\" /></button>", "", 1],
      ['tt("Frag Wily")', 'tt("Frag Josan")', 1] /* WILY-1224 : le nom de l'assistant */, [' import { maKartenStil } from "../../lib/maKarten1222.jsx";   // css:v2_ma_karten_1222 (AUS : null)', "", 1], ["{maKartenStil()}", "", 1],
      // MA-TELEFON (23.12.2026) : « App installieren » (app:installieren_menue_1223, AUS)
      [' import AppInstallieren from "../pwa/AppInstallieren.jsx";', "", 1], ['<AppInstallieren form="ma" icon={<Ic n="plus" />} />', "", 1]],
  };
  const ohneFremd = (p) => {
    let t = ohneReiterEmoji(vorParcours(p, readFileSync(join(WURZEL, p), "utf8")), p);
    if (p.endsWith("/DatencenterView.jsx")) { const basis = git("show", `${BASIS}:${p}`); for (const [neu, alt] of HOTE.DatencenterView.liste) if (!basis.includes(neu)) t = t.replace(neu, () => alt); }   // une paire déjà dans la base (nichtGelesen, 22.12) n'est pas un ajout ;   // liste fermée de C3-DOSSIER-AUDIT, chaque paire prouvée là-bas
    if (p === "src/modules/ma-design/MaKopfTor.jsx") t = ohneHerkunft(t);   // 23.12 : f22dbf46ff9, fc6e877d2fd, 624f0cf1932
    // MA-TELEFON 25.12 : les mots clairs de l'app (lib/maWorte1225.js, clé ma:klare_worte_1225), remis à leur forme d'hier
    if (p.endsWith("/ProfilMaquette.jsx")) t = t.replace(' import { maWort, maWorteAn } from "../../lib/maWorte1225.js";', "").replaceAll('tt(maWort("Ich komme", "Fahrt bestätigen"))', 'tt("Ich komme")').replace('{maWort("Wie im Haus", "Zurücksetzen")}', "Wie im Haus").replace('tt("Push ist aktiv") : maWorteAn() ? "Mitteilungen einschalten" :', '"Push ist aktiv" :');
    for (const [neu, alt, n] of FREMD[p] || []) { expect(t.split(neu).length - 1, `${p} : ${neu}`).toBe(n); t = t.split(neu).join(alt); }
    return t;
  };
  const zwei = (p, muster) => {
    if (!hatBasis()) return;
    const alt = git("show", `${BASIS}:${p}`).split("\n"), jetzt = ohneFremd(p).split("\n");
    expect(jetzt.length, p).toBe(alt.length);   // des lignes complétées, aucune ajoutée ni retirée
    const neu = jetzt.filter((z, i) => z !== alt[i]);
    expect(neu, p).toHaveLength(2);
    expect(neu.every((z) => muster.test(z)), p).toBe(true);
  };
  it("ProfilMaquette.jsx : l'import et <h3>{normalTitel(t)}</h3>", () => {
    expect(readFileSync(join(WURZEL, "src/modules/ma-profil/ProfilMaquette.jsx"), "utf8")).toContain("<h3>{normalTitel(t)}</h3>");
    zwei("src/modules/ma-profil/ProfilMaquette.jsx", /normalTitel/);
  });
  it("MaKopfTor.jsx : l'import et la feuille après KopfSlotPlatz", () => {
    zwei("src/modules/ma-design/MaKopfTor.jsx", /titelMaCss/);
  });
  it("legacy/App.jsx et DatencenterView.jsx : intouchés", () => {
    if (!hatBasis()) return;
    for (const p of ["src/legacy/App.jsx", "src/modules/datencenter/components/DatencenterView.jsx"]) expect(ohneFremd(p) === git("show", `${BASIS}:${p}`), p).toBe(true);
  });
});
