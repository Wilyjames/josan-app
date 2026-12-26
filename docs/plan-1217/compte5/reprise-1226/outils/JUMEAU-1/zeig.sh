# zeig.sh breite hoehe wahl ziel
cd /tmp/claude-0/s/992484331454/scratchpad/j1; node -e 'const fs=require("fs"),[b,h,v,p]=process.argv.slice(1);console.log("S.bild={b:"+b+",h:"+h+",p:"+JSON.stringify(process.cwd()+"/"+p)+(v!=="echt"?",f:"+JSON.stringify(fs.readFileSync("probe3.js","utf8").replace("WAHL",JSON.stringify(v))):"")+"};return 1")' "$@" > w.js; bash p5.sh a w.js; bash p5.sh a bild.js
