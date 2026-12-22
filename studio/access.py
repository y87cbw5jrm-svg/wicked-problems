from verify import *
with sync_playwright() as pw,offline_document(OUTPUT) as url:
 b=launch(pw)
 p=new(b,url,reduced=True)
 p.add_script_tag(path=str(ROOT/'node_modules/axe-core/axe.min.js'))
 seen=set()
 for state in ['atlas(0)','inspectNode("A2b")','setViewOption(1)','toggleList()','beginWalk(0)','openCase(0,0)',*['goStep('+str(j)+')' for j in range(1,LENSES+1)],'setOption(1)','compareOptions()','studyNotes(0)','studyNotes(1,5)','library()','editWork()']:
  p.evaluate(state)
  p.wait_for_timeout(140)
  r=p.evaluate("""async()=>{return (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>[n.target[0],n.failureSummary])])}""")
  for issue,nodes in r:
   for target,why in nodes:
    if why in seen:continue
    print(state,issue,target,why[:230],flush=True);seen.add(why)
 print('Total unique findings',len(seen))
 finish(p)
 assert not seen,seen
