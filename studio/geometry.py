from playwright.sync_api import sync_playwright
from pathlib import Path
from browser_support import launch, RESULTS
import json
test="""()=>{
let stats={boxes:[],bounds:[],covered:[],html:[]}
for(let n=0;n<10;n++){
  pickProblem(n)
  let railTitle=$('.caseChoice.chosen span:nth-child(2)'),btn=$('.caseChoice.chosen')
  if(btn.getBoundingClientRect().width>0&&btn.scrollWidth>btn.clientWidth+1)stats.html.push([n,'rail'])
  for(let dep of [3,2,1]){
    setLevel(dep)
    if(document.documentElement.scrollWidth>innerWidth+1)stats.html.push([n,dep,'overflow'])
    const box=$('#mapView').getBoundingClientRect()
    const ns=$$('.factor'),nodes=ns.map(el=>{
      const id=el.dataset.node
      let g=$('.factorDisc',el)||el
      let f=$('.focusRing',el)
      let rect=f.getBoundingClientRect()
      const x=rect.x+rect.width/2,y=rect.y+rect.height/2
      return {id,x,y,r:rect.width*.5- (id==='root'?10:id.length===1?9:6)}
    })
    for(let o of nodes){
      const found=document.elementFromPoint(o.x,o.y)?.closest('.factor')?.dataset.node
      if(found!==o.id)stats.covered.push([n,dep,o.id,found])
    }
    const labels=$$('.factor.t1 text').map(el=>[el.closest('.factor').dataset.node,el.getBoundingClientRect()])
    for(let [id,r] of labels){
      for(let node of nodes){
        if(node.id===id)continue
        const dx=node.x>r.right?node.x-r.right:node.x<r.x?r.x-node.x:0
        const dy=node.y>r.bottom?node.y-r.bottom:node.y<r.y?r.y-node.y:0
        const overlap=node.r-Math.hypot(dx,dy)
        if(overlap>0)stats.boxes.push([n,dep,id,node.id,+overlap.toFixed(1)])
      }
    }
    for(let txt of $$('.outerText text')){let r=txt.getBoundingClientRect();if(r.x<box.x||r.right>box.right||r.y<box.y||r.bottom>box.bottom)stats.bounds.push([n,dep,txt.textContent])}
  }
}
return stats
}"""
with sync_playwright() as pw:
 b=launch(pw)
 p=b.new_page()
 p.on('pageerror',lambda e: print(e,e.stack))
 p.set_content((Path(__file__).parent.parent/'app/index.html').read_text(encoding='utf-8'));p.evaluate('document.fonts.ready')
 issues=[]
 for w,h in [(320,640),(360,720),(390,844),(430,935),(650,900),(768,1024),(820,780),(980,800),(1100,750),(1280,720),(1366,768),(1440,900),(1680,948),(1920,1080)]:
  p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(120)
  stats=p.evaluate(test)
  print(w,{k:(len(l),l[:3]) for k,l in stats.items() if l},flush=True)
  (RESULTS / f'geometry{w}.json').write_text(json.dumps(stats))
  if any(stats.values()):issues.append((w,stats))
 assert not issues,issues
