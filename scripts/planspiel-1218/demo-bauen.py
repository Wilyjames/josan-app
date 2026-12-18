# PLANSPIEL-2 · 18.12.2026 — LOT 10 : génère lesen/innen/ansicht/__tests__/_demo.js (données de DÉMO de 11 intérieurs)
# en recopiant les fixtures des bancs des lecteurs (inventées, KW 51). Aucune donnée réelle.
# Usage : python3 -I scripts/planspiel-1218/demo-bauen.py
import re, pathlib
W = pathlib.Path(__file__).resolve().parents[2]
T = W / "src/modules/planspiel1215/lesen/innen/__tests__"
def block(datei, start, ende_rx):
    zeilen = (T / datei).read_text().split("\n")
    i = next(n for n, z in enumerate(zeilen) if z.lstrip().startswith(start))
    einr = len(zeilen[i]) - len(zeilen[i].lstrip())
    j = next(n for n in range(i, len(zeilen)) if re.match(ende_rx, zeilen[n][einr:]))
    return "\n".join(z[einr:] for z in zeilen[i:j + 1])
def umbenennen(src, alt, neu): return re.sub(r"^const %s\b" % re.escape(alt), "const " + neu, src, count=1)
teile = []
for d in ["unterkunft", "fahrgemeinschaft", "antraege", "berichte", "projekte", "qm", "verwaltung", "kommunikation"]:
    teile.append(umbenennen(block(f"{d}.test.js", "const Q = {", r"^\};$"), "Q", f"Q_{d.upper()}"))
teile.append(block("material.test.js", "const uebersicht = () => ({", r"^\}\);$").replace("const uebersicht", "const matUebersicht", 1))
teile.append(block("material.test.js", "const verwaltung = () => ({", r"^\}\);$").replace("const verwaltung", "const matVerwaltung", 1))
teile.append(block("finanzen.test.js", "const rechnreg = () => (", r"^\] \}\);$"))
teile.append(block("profil-innen.test.js", "const kette = (", r".*\);$"))
teile.append(block("profil-innen.test.js", "const DOSSIERS = {", r"^\] \};$"))
teile.append(umbenennen(block("profil-innen.test.js", "const Q = {", r".*\};$"), "Q", "Q_PROFIL"))
kopf = '''// GÉNÉRÉ par scripts/planspiel-1218/demo-bauen.py — ne pas éditer à la main.
// PLANSPIEL-2 · LOT 10 : données de DÉMO (inventées, KW 51/2026) de 11 intérieurs, recopiées des bancs des lecteurs,
// passées par les VRAIS lecteurs. Noms : règle bureau = vrais noms ; profil mitarbeiter = « Du » (selbst).
import { lesenInnenUnterkunft } from "../../unterkunft.js";
import { lesenInnenFahrgemeinschaft } from "../../fahrgemeinschaft.js";
import { lesenInnenAntraege } from "../../antraege.js";
import { lesenInnenBerichte } from "../../berichte.js";
import { lesenInnenProjekte } from "../../projekte.js";
import { lesenInnenQm } from "../../qm.js";
import { lesenInnenVerwaltung } from "../../verwaltung.js";
import { lesenInnenKommunikation } from "../../kommunikation.js";
import { lesenInnenMaterial } from "../../material.js";
import { lesenInnenFinanzen } from "../../finanzen.js";
import { PROFIL_INNEN } from "../../profil/index.js";
import { wocheKw51 } from "../../__tests__/_domaenen-hilfe.js";

const HEUTE = "2026-12-18";
'''
fuss = '''
const B = (o, profil, rechte) => ({ heute: HEUTE, profil, rechte, ...o });
const S = (titel, rest) => [{ titel: "Stadt", ziel: "stadt" }, ...rest.map((t, i) => (i < rest.length - 1 ? { titel: t, ziel: t } : { titel: t })), ...(titel ? [{ titel }] : [])];
export const DEMO = {
  material: (o = {}) => lesenInnenMaterial({ uebersicht: matUebersicht(), verwaltung: matVerwaltung(), baustellen: [{ id: "b-kl", name: "Kaiserslautern Hbf" }, { id: "b-w", name: "Wörth" }],
    mitarbeiter: [{ id: "ma-1", name: "Erika Muster" }, { id: "ma-3", name: "Ola Test" }], signale: [{ code: "material_bestand_niedrig", artikelId: "art-1" }] }, B(o, "material", ["material", "psakleidung"])),
  finanzen: (o = {}) => lesenInnenFinanzen({ rechnreg: rechnreg(), baustellen: [{ id: "b-kl", name: "Kaiserslautern Hbf" }], signale: [{ code: "rechnung_fehlt", objektId: "baustelle:b-w" }] }, B(o, "chefin", ["finanzen"])),
  unterkunft: (o = {}) => lesenInnenUnterkunft(Q_UNTERKUNFT, B(o, "unterkunft", ["unterkunft", "plan"])),
  fahrgemeinschaft: (o = {}) => lesenInnenFahrgemeinschaft(Q_FAHRGEMEINSCHAFT, B(o, "fahrgemeinschaft", ["fahrgemeinschaft"])),
  antraege: (o = {}) => lesenInnenAntraege(Q_ANTRAEGE, B(o, "verwaltung", ["antr"])),
  berichte: (o = {}) => lesenInnenBerichte(Q_BERICHTE, B(o, "chefin", ["berichte", "ln"])),
  projekte: (o = {}) => lesenInnenProjekte(Q_PROJEKTE, B(o, "projektmanager", ["projekte"])),
  qm: (o = {}) => lesenInnenQm(Q_QM, B(o, "qm", ["qmcockpit"])),
  verwaltung: (o = {}) => lesenInnenVerwaltung(Q_VERWALTUNG, B(o, "verwaltung", ["dokumente"])),
  kommunikation: (o = {}) => lesenInnenKommunikation(Q_KOMMUNIKATION, B(o, "einsatzleiter", ["msgs"])),
  profil: (o = {}) => PROFIL_INNEN.einsatzleiter(Q_PROFIL, { kw: "2026-W51", heute: HEUTE, profil: "chefin", ...o }),
  // preuve de la règle des noms : le Mitarbeiter voit SON profil, « Du », aucun autre nom
  "profil-ma": (o = {}) => PROFIL_INNEN.mitarbeiter(Q_PROFIL, { kw: "2026-W51", heute: HEUTE, profil: "mitarbeiter", selbst: "m1", ...o }),
};
export const DEMO_PFADE = {
  material: S(null, ["Material", "Lager"]), finanzen: S(null, ["Finanzen", "Rechnungen"]), unterkunft: S(null, ["Unterkunft", "Häuser"]),
  fahrgemeinschaft: S(null, ["Fahrgemeinschaft", "Fahrten"]), antraege: S(null, ["Anträge", "Eingang"]), berichte: S(null, ["Berichte", "LN"]),
  projekte: S(null, ["Projekte", "Aufträge"]), qm: S(null, ["QM", "Cockpit"]), verwaltung: S(null, ["Verwaltung", "Nachweise"]),
  kommunikation: S(null, ["Kommunikation", "Fäden"]), profil: S(null, ["Einsatzleiter", "Woche"]),
  "profil-ma": S(null, ["Mein Profil", "Woche"]),
};
'''
(W / "src/modules/planspiel1215/lesen/innen/ansicht/__tests__/_demo.js").write_text(kopf + "\n".join(teile) + "\n" + fuss)
print("ok", len(teile))
