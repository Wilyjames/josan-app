# Mutants de la relecture T7 : (nom, fichier, ancien, nouveau). Chaque ancien doit apparaître UNE fois.
M = [
 ("MA", "src/legacy/App.jsx", '(art==="datei"?m.dateiSichernUndBehalten:m.kollegenVersionBehalten)', 'm.kollegenVersionBehalten'),
 ("MB", "src/lib/ausstandDatei.js", '} catch (e) { console.warn("[warteschlange] Datei", e); return false; }', '} catch (e) { console.warn("[warteschlange] Datei", e); return true; }'),
 ("MC", "src/lib/ausstandDatei.js", 'if (!d || !d.ok) {', 'if (!d) {'),
 ("MH", "src/lib/ausstandDatei.js", 'a.click();', ';'),
 ("MI", "src/components/OfflineLeiste.jsx", 'art === "datei" ? await m.dateiSichernUndBehalten(key, { frage, wer }) : await m.kollegenVersionBehalten(key, { frage, wer })', 'await m.kollegenVersionBehalten(key, { frage, wer })'),
 ("MJ", "src/lib/ausstandDatei.js", 'if (!dateiSichern(key)) return { ok: false, fehler: DATEI_FEHLER };', 'dateiSichern(key);'),
 ("MK", "src/legacy/App.jsx", '.catch(()=>sagen(tt("Datei konnte nicht gesichert werden — nichts wurde verworfen"),"err"))', '.catch(()=>{})'),
 ("ML", "src/components/OfflineLeiste.jsx", 'const t = m.gestenMeldung(r); if (t) setMeldung(t);', ';'),
 ("MM", "src/components/OfflineLeiste.jsx", "  const bestaetigen = async () => {", "  const einzeln = useRef(null);\n  const bestaetigen = async () => {"),
 ("MN", "src/lib/ausstandDatei.js", 'okLabel: tt("Version des Kollegen behalten") });', 'okLabel: tt("Verwerfen") });'),
 ("MO", "src/components/OfflineLeiste.jsx", 'import { frage } from "../lib/frage.js";\n', 'import { frage } from "../lib/frage.js"; import { dateiSichern } from "../lib/ausstandDatei.js"; void dateiSichern;\n'),
 ("MP", "src/lib/ausstandDatei.js", 'return tt((r && r.fehler) || "Nichts wurde verworfen");', 'return null;'),
]
import sys
nom = sys.argv[1]
for n, f, a, b in M:
    if n != nom: continue
    s = open(f).read()
    assert s.count(a) == 1, (n, s.count(a))
    if n == "MM":  # B-1 : le useRef remis APRÈS les retours anticipés, l'original retiré
        s = s.replace("  const einzeln = useRef(null);   // la clé que « Prüfen & senden » de SA ligne décide (tour 5)\n", "", 1)
    s = s.replace(a, b, 1); open(f, "w").write(s); print(n, f)
