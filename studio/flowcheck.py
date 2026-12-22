"""Path conservation, interaction, and layout tests for the standalone visual edition."""
from visualcheck import *
def conserved(p):
    for w,h in [(320,700),(390,844),(768,1024),(1024,768),(1280,720),(1440,900),(1920,1080)]:
        p.set_viewport_size(dict(width=w,height=h))
        trouble=p.evaluate("""()=>{
          setViewOption(1)
          const findings=[]
          for(let index=0;index<10;index++){
            pickProblem(index)
            for(let d=1;d<=3;d++){
              setLevel(d)
              const v=$('#mapView').getBoundingClientRect()
              const ids=Object.keys(network().nodes).filter(id=>id.length===d)
              const qty=ids.flatMap(id=>pathsToRoot(id)).length
              if(flowCounts().root!==qty)findings.push(['routes',index,d,qty])
              if($$('.factor').length!==[0,6,21,51][d])findings.push(['count',index,d])
              if(document.documentElement.scrollWidth>innerWidth+2)findings.push(['overflow',index,d])
              const labels=$$('.river text').map(t=>[t.getBoundingClientRect(),t.textContent])
              for(let i=0;i<labels.length;i++){
                const [r,t]=labels[i]
                if(r.x<v.left-2||r.right>v.right+2||r.y<v.top-2||r.bottom>v.bottom+2)findings.push(['outside',index,d,t])
                for(let j=i+1;j<labels.length;j++){
                  const [r2,t2]=labels[j]
                  if(Math.min(r.right,r2.right)-Math.max(r.left,r2.left)>3&&Math.min(r.bottom,r2.bottom)-Math.max(r.top,r2.top)>3)findings.push(['overlap',index,d,t,t2])
                }
              }
              for(const circle of $$('.factor .factorDisc')){
                const xy=circle.getBoundingClientRect()
                const hit=document.elementFromPoint(xy.x+xy.width/2,xy.y+xy.height/2)
                if(xy.y<innerHeight-30&&circle.closest('.factor')!==hit?.closest('.factor'))findings.push(['covered',index,d,circle.closest('.factor').dataset.node])
              }
            }
          }
          return findings
        }""")
        print('Flow layout',w,len(trouble),trouble[:5],flush=True)
        (RESULTS / f'flow{w}.json').write_text(json.dumps(trouble))
        assert not trouble,trouble[:6]
def run_flow(b,url):
    p=new(b,url,reduced=True)
    p.click('[aria-label="Flow view"]')
    assert p.locator('.river').count()==1
    assert '46 mapped routes' in p.text_content('.river')
    p.click('[data-node="A2b"] .factorDisc')
    assert p.inner_text('.details h2')=='Grid delays'
    p.click('.isolate');p.reload()
    assert p.locator('.edge:not(.off)').count()==6 and p.is_visible('.river')
    p.click('.isolate');p.keyboard.press('Escape')
    p.click('.tourButton')
    for j in range(3):p.click('#walkNext')
    assert 'Conclusion' in p.title()
    p.click('.toAtlas')
    p.click('.export')
    svg=download(p,'dialog button:has-text("Dependency map")')
    ET.fromstring(svg)
    assert b'mapped routes' in svg
    p.click('[aria-label="Orbit view"]')
    assert not p.locator('.river').count()
    print('Flow, reload, guided route and SVG passed',flush=True)
    finish(p)
def inspect_lenses(b,url,mobile):
    w,h=(390,844) if mobile else (1440,900)
    p=new(b,url,w,h,mobile,True)
    p.set_default_timeout(5800)
    act=p.tap if mobile else p.click
    act('.mobileAnalysis' if mobile else '.caseActions .primary')
    if not mobile:
      p.focus('.histScrub');p.keyboard.press('Home')
      assert p.text_content('.scanYear')=='1990'
      p.keyboard.press('ArrowRight');assert p.text_content('.scanYear')=='1991'
      p.keyboard.press('End');assert p.text_content('.scanYear')=='2024'
    def pick(label):
        text=p.locator(label+' text').first
        text.tap() if mobile else text.click()
    for s,lens in enumerate(p.evaluate("[...lensKeys,'end']")):
        selector='#currentFigure'
        compared=lens in ['minority','daoist','bottlenecks']
        assert p.is_visible(selector+' .lensPlot')
        if compared:
           act('.plotSwitch button:nth-child(2)')
           assert p.get_attribute('.plotSwitch button:nth-child(2)','aria-pressed')=='true'
        if lens=='minority':
           p.locator('[aria-label^="Example share"]').fill('10')
           assert '10 in 100 won’t bend' in p.inner_text('.plotFoot') and 'from 7 neighbors' in p.inner_text('.sensitivity')
           p.reload()
           assert p.input_value('[aria-label^="Example share"]')=='10'
           act('.shareControls button')
           assert '3 in 100' in p.inner_text('.plotFoot') and 'from 23 neighbors' in p.inner_text('.sensitivity')
           act('.plotSwitch button:nth-child(2)')
        if lens=='leverage':
           p.locator('[data-cost="initial"]').fill('250');p.locator('[data-cost="annual"]').fill('50')
           assert '5 years' in p.inner_text('.plotReading')
           p.reload()
           assert p.input_value('[data-cost="annual"]')=='50'
           p.locator('[data-cost="annual"]').fill('150')
           assert 'No break-even' in p.inner_text('.plotReading')
           act('.costControls button')
           assert '4 years' in p.inner_text('.plotReading')
        if lens!='end':
           pick('[data-mark="0"]')
           assert p.is_visible('.pickedPart')
           act('.chartMapLink')
           assert p.is_visible('.details') and p.is_visible('.toFigure')
           act('.toFigure')
           assert p.is_visible('.pickedPart')
           if compared:assert p.get_attribute('.plotSwitch button:nth-child(2)','aria-pressed')=='true'
           act('[aria-label="Clear visual selection"]')
        else:
           pick('[data-mark="2"]')
           assert p.inner_text('.visitLens')=='Open lens'
        act('.enlargePlot')
        assert p.is_visible('#bigFigure .lensPlot')
        pick('#bigFigure [data-mark="1"]')
        assert p.is_visible('#bigFigure .pickedPart')
        act('dialog [aria-label="Close"]')
        p.locator('#currentFigure .pickedPart').wait_for()
        if not mobile:
           svg=download(p,'#currentFigure [aria-label="Save visual as SVG"]')
           content=ET.fromstring(svg)
           assert b'NaN' not in svg and b'undefined' not in svg
           assert b'Wicked Problems' in svg
           assert all('onclick' not in node.attrib for node in content.iter())
        if lens!='end':act('.reportFoot .primary')
        print('Interaction',w,s+1,'OK',flush=True)
    p.evaluate('goStep(lensAt.end)')
    pick('[data-mark="2"]');act('.visitLens')
    assert 'Wisdom of Crowds' in p.title()
    pick('[data-mark="2"]')
    assert 'weather years' in p.inner_text('.plotReading')
    act('.answers .link');p.locator('.answerRow textarea').first.fill('An independent survey & review of the grid.')
    act('.switchDrawing')
    assert 'Your inquiry'.lower() in p.inner_text('.visualKind').lower()
    pick('[data-mark="0"]')
    assert 'survey & review' in p.inner_text('.plotReading')
    act('.switchDrawing')
    assert 'evidence paths' in p.inner_text('.visualKind').lower()
    finish(p)
if __name__=='__main__':
    with sync_playwright() as pw,offline_document(OUTPUT) as url:
        b=launch(pw)
        if 'geometry' in sys.argv:
            p=blank_offline(b,1440,900)
            conserved(p)
            finish(p)
        else:
            run_flow(b,url)
            inspect_lenses(b,url,False)
            inspect_lenses(b,url,True)
