import sys,os
FILES=['core.js','core2.js','acft.js']+[f for f in ['s_deb.js','s_regl.js','s_aero.js','s_aero3.js','s_inst.js','s_inst2.js','s_alt.js','s_vol.js','s_vol2.js','s_vol3.js','s_perf.js','s_perf2.js','s_perf3.js','s_fh.js','s_fh2.js','s_met.js','s_met2.js','s_met3.js','s_wx.js','s_wx2.js','s_wx3.js','s_wx4.js','s_new.js','s_nav.js','s_nav2.js','s_proc.js','s_radio.js','s_ops.js','s_app.js','s_pilot.js','s_quiz.js','s_quiz2.js','s_qb3.js','s_qb4.js','s_qgen.js','s_qcm.js','s_acct.js','s_rev.js','cours1.js','cours2.js','cours3.js','cours4.js','cours5.js','cours.js'] if os.path.exists(f)]
parts=[open(f).read() for f in FILES]
boot="\nconst GI=Object.fromEntries(GROUPS.map((g,i)=>[g[0],i]));SIMS.forEach((s,i)=>s._i=i);SIMS.sort((a,b)=>(GI[a.grp]-GI[b.grp])||((a.o??50)-(b.o??50))||(a._i-b._i));\nconst h0=location.hash.slice(1);show(SIMS.some(x=>x.id===h0)?h0:(SIMS.some(x=>x.id===store._tab)?store._tab:'formation'));requestAnimationFrame(loop);\n"
import hashlib
BUILD=hashlib.sha1(('\n'.join(parts)+open('shell.html').read()).encode()).hexdigest()[:10]
js="'use strict';\nconst BUILD='"+BUILD+"';\n{\n"+"\n".join(parts)+boot+"}\n"
open('app.js','w').write(js)
three=sys.argv[1] if len(sys.argv)>1 else 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
html=open('shell.html').read()+f'\n<script src="{three}"></script>\n<script>\n'+js+'</script>\n</body>\n</html>\n'
out=sys.argv[2] if len(sys.argv)>2 else 'index.html'
open(out,'w').write(html)
open(os.path.join(os.path.dirname(os.path.abspath(out)),'version.json'),'w').write('{"build":"'+BUILD+'"}\n')
