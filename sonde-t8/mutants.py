import sys
M = {
 "M8a_MK_tiroir_catch_muet": ("src/legacy/App.jsx", '.catch(()=>sagen(tt(art==="datei"?m.DATEI_FEHLER:"Nichts wurde verworfen"),"err"))', '.catch(()=>{})'),
 "M8b_bandeau_kollege_muet": ("src/components/OfflineLeiste.jsx", 'zuGrossGeste(x.key, "kollege").catch(() => setMeldung(tt("Nichts wurde verworfen")))', 'zuGrossGeste(x.key, "kollege").catch((e) => console.warn("[warteschlange] behalten", e))'),
 "M8c_tiroir_kollege_parle_fichier": ("src/legacy/App.jsx", 'tt(art==="datei"?m.DATEI_FEHLER:"Nichts wurde verworfen")', 'tt(m.DATEI_FEHLER)'),
 "M8d_mic_rappel_retire": ("src/lib/ausstandDatei.js", "{ ...umgebung, dateiGesichert: true }", "umgebung"),
 "M8e_mic_rappel_pour_kollege_seul": ("src/lib/ausstandDatei.js", "dateiGesichert = false }", "dateiGesichert = true }"),
 "M8f_bandeau_datei_muet": ("src/components/OfflineLeiste.jsx", 'zuGrossGeste(x.key, "datei").catch(() => setMeldung(tt(DATEI_FEHLER)))', 'zuGrossGeste(x.key, "datei").catch(() => {})'),
 "M8g_tiroir_sans_err": ("src/legacy/App.jsx", '"Nichts wurde verworfen"),"err"))', '"Nichts wurde verworfen")))'),
 "M8h_tiroir_kollege_texte_faux": ("src/legacy/App.jsx", ':"Nichts wurde verworfen"),"err"))', ':"Eingabe verworfen — sie liegt im Papierkorb."),"err"))'),
 "M8i_bandeau_kollege_phrase_fichier": ("src/components/OfflineLeiste.jsx", 'zuGrossGeste(x.key, "kollege").catch(() => setMeldung(tt("Nichts wurde verworfen")))', 'zuGrossGeste(x.key, "kollege").catch(() => setMeldung(tt(DATEI_FEHLER)))'),
 "M8j_bandeau_inverse_gestes": ("src/components/OfflineLeiste.jsx", 'art === "datei" ? await dateiSichernUndBehalten', 'art !== "datei" ? await dateiSichernUndBehalten'),
}
name, act = sys.argv[1], sys.argv[2]
if name == "list": print(" ".join(M)); sys.exit()
f, a, b = M[name]; s = open(f, encoding="utf8").read()
assert s.count(a) == 1, (name, s.count(a)); open(f, "w", encoding="utf8").write(s.replace(a, b))
