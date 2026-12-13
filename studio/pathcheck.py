from verify import *
with sync_playwright() as pw,offline_document(OUTPUT) as url:
 b=launch(pw)
 p=new(b,url,reduced=True)
 for w,h in [(390,844),(1280,720),(1440,900)]:
  p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(120)
  findings=p.evaluate("""()=>{
  const results=[]
  for(let n=0;n<10;n++){
    pickProblem(n)
    const b=$('#mapView').getBoundingClientRect()
    for(const id of Object.keys(network().nodes)){
      const keys=trace(id).keys
      labelPath(keys)
      const captions=$$('#midCaptions rect').map(el=>el.getBoundingClientRect())
      if(!captions.length)continue
      const targets=[...keys].map(k=>{
        const el=$('[data-node="'+k+'"]')
        const r=$('.focusRing',el).getBoundingClientRect()
        const text=$('text',el)?.getBoundingClientRect()
        return [k,r.x+r.width/2,r.y+r.height/2,text?.x+text?.width/2,text?.y+text?.height/2]
      })
      for(const [j,rect] of captions.entries()){
        const covered=(x,y)=>x>rect.x-1&&x<rect.right+1&&y>rect.y-1&&y<rect.bottom+1
        if(rect.x<b.x||rect.y<b.y||rect.right>b.right||rect.bottom>b.bottom)results.push([n,id,'clip'])
        for(const [k,x,y,tx,ty] of targets)if(covered(x,y)||covered(tx,ty))results.push([n,id,'node',k])
        for(let l=j+1;l<captions.length;l++){
          const r=captions[l]
          if(r.x<rect.right && r.right>rect.x && r.y<rect.bottom && r.bottom>rect.y)results.push([n,id,'label',j,l])
        }
      }
    }
  }
  return results
  }""")
  print(w,len(findings),findings[:15],flush=True)
  assert not findings,(w,findings[:10])
 finish(p)
