import {execSync} from "child_process";import fs from "fs";
const fs_=execSync("grep -rlE 'useQuery\\(|useQueries\\(' src --include=*.js --include=*.jsx",{encoding:"utf8"}).trim().split("\n").filter(f=>!/__tests__/.test(f));
const aus=[];
for(const f of fs_){const s=fs.readFileSync(f,"utf8");let i=0;const err=(s.match(/isError|leseFehler|LeseFehler|OderFehler|\.error\b/g)||[]).length;
 while((i=s.indexOf("useQuery(",i))>=0){let d=0,j=i+8;for(;j<s.length;j++){if(s[j]=="(")d++;if(s[j]==")"&&--d==0)break;}
  const t=s.slice(i,j+1).replace(/\s+/g," ");const z=s.slice(0,i).split("\n").length;const va=(s.slice(Math.max(0,i-80),i).match(/const (\{[^}]*\}|\w+) = $/)||[])[1]||"";
  const qk=(t.match(/queryKey: ?([^\n]*?), ?(queryFn|enabled|staleTime)/)||[])[1]||"";const fn=(t.match(/queryFn: ?(.*?)(, ?(enabled|staleTime|gcTime|retry|refetch\w*|placeholderData|select|meta)\b.*)?\}? ?\)$/)||[])[1]||"";
  const e=va&&!va.startsWith("{")?new RegExp("\\b"+va+"\\b[^;\\n]{0,3}\\.(isError|error|status|isSuccess)").test(s):/isError|error/.test(va);
  aus.push([f.replace("src/",""),z,va,qk.slice(0,60),fn.slice(0,150),e?"E":"-",err].join("\t"));i=j;}}
fs.writeFileSync("/tmp/claude-0/s/832450327367/scratchpad/abfragen.tsv",aus.join("\n"));console.log(aus.length);
