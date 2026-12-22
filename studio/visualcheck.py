"""Audit the standalone atlas, with no network or user session."""
from verify import *
from math import isclose
import itertools
from collections import defaultdict
def blank_offline(b,w,h,touch=False):
 p=b.new_page(viewport=dict(width=w,height=h),has_touch=touch,is_mobile=touch,reduced_motion='reduce')
 p.errors=[]
 p.on('pageerror',lambda e: (p.errors.append(e),print('ERROR',e,e.stack,flush=True)))
 p.set_default_timeout(3700)
 p.set_content((OUTPUT/'index.html').read_text(encoding='utf-8'))
 p.evaluate("document.fonts.ready")
 return p
def figshots(b,choices):
 for spec in choices:
  w,steps=spec.split('@');cw=int(w)
  p=blank_offline(b,cw,900)
  for num in steps.split(','):
   n,i=(int(v) for v in num.split('.'))
   p.evaluate('openCase('+str(n)+','+str(i)+')')
   p.locator('.lensFigure').first.screenshot(path=RESULTS / f'fig-{w}-{num}.png')
  finish(p)
inspect=r"""(dimensions)=>{
 const troubles={}
 function add(kind,s){
   troubles[kind]??=[]
   troubles[kind].push(s)
 }
 for(const [w,h] of dimensions){
  for(let n=0;n<10;n++){
   // Half of the drawings of the few use a reader's own notes, with long words in them.
   const a=newCase(n)
   const mine=blank('Own problem')
   mine.answers.fill('Transportation representatives internationally refuse everything')
   const host=document.createElement('div')
   document.body.append(host)
   host.style.cssText='position:fixed;left:0;top:0;width:'+w+'px;background:#0a1c2e;z-index:100'
   for(let j=0;j<=lensAt.end;j++){
    // The labels on the curve of the few move with the share, so try its limits as well.
    for(const share of lensKeys[j]==='minority'?[3,1,8,15,25]:[3])
    for(let i=0;i<(comparisons[lensKeys[j]]?2:1);i++){
     const notes=lensKeys[j]==='minority'&&n%2&&share===8
     const item=notes?mine:a
     item.share=share
     const pic=makeDrawing(item,j,{alternate:i===1},w<480,'test'+n+j)
     host.innerHTML=pic.svg
     const root=host.querySelector('svg'),bounds=root.getBoundingClientRect()
     const words=Array.from(root.querySelectorAll('text')).map(t=>[t.getBoundingClientRect(),t.textContent])
     const id=w+'@'+n+'.'+j+(i?'a':'')+(share===3?'':'/'+share)
     if(host.innerHTML.includes('undefined')||host.innerHTML.includes('NaN'))add('nan',id)
     for(let k=0;k<words.length;k++){
       const [r,t]=words[k]
       if(r.top<bounds.y-1||r.left<bounds.x-1||r.bottom>bounds.bottom+2||r.right>bounds.right+2)add('clip',[id,t])
       for(let l=k+1;l<words.length;l++){
         const [q,s]=words[l],dy=Math.min(q.bottom,r.bottom)-Math.max(r.y,q.y),dx=Math.min(q.right,r.right)-Math.max(r.x,q.x)
         if(dy>3&&dx>1.5)add('collision',[id,t,s,Math.round(dx),Math.round(dy)])
       }
     }
     for(const m of root.querySelectorAll('.plotMark')){
       const box=m.getBoundingClientRect(),xx=box.x+box.width*.5,yy=box.y+box.height*.5
       const hit=document.elementFromPoint(xx,yy)?.closest('.plotMark')
       if(hit!==m&&hit)add('occlusion',[id,m.dataset.mark,hit?.dataset.mark])
     }
    }
   }
   host.remove()
  }
 }
 return troubles
}"""
def audit(b):
 p=blank_offline(b,1430,1050)
 t=p.evaluate(inspect,[[420,640],[720,670]])
 for key,vals in t.items():print(key,len(vals),vals[:20])
 (RESULTS / 'collisions.json').write_text(json.dumps(t))
 assert not t,t
 finish(p)
if __name__=='__main__':
 with sync_playwright() as pw:
  b=launch(pw)
  if len(sys.argv)>1:figshots(b,sys.argv[1:])
  else:audit(b)
