"""Visual notes and workbook scenarios in a local test fixture."""
from verify import *
import fitz
def personal(b,url):
 p=new(b,url,reduced=True)
 p.click('.new');p.fill('input[name="problem"]','Public transport')
 p.click('#problemForm button')
 for step in range(LENSES-1):
  for j in range(3):p.locator('.answerRow textarea').nth(j).fill('Transport '+str(j)+' · Local changes over three years')
  assert p.locator('.lensPlot .plotMark').count()==3
  p.locator('.lensPlot [data-mark="1"] text').first.click()
  assert 'Transport 1' in p.inner_text('.plotReading')
  p.click('.visitLens')
  assert p.evaluate("document.activeElement===$$('.answerRow textarea')[1]")
  p.click('.advance')
 p.locator('[data-cost="initial"]').fill('250');p.locator('[data-cost="annual"]').fill('50')
 assert '5 years' in p.inner_text('.plotReading')
 p.click('.switchDrawing')
 assert p.locator('.lensPlot .plotMark').count()==3
 p.click('.switchDrawing')
 assert '5 years' in p.inner_text('.plotReading')
 p.click('.advance')
 assert '5 years' in p.inner_text('.decision')
 p.reload()
 assert '5 years' in p.inner_text('.decision')
 p.click('.export')
 data=download(p,'dialog button:has-text("Analysis and conclusion")').decode()
 assert '5 years' in data and '250 upfront' in data
 p.evaluate('window.print=()=>{};printReport()')
 p.emulate_media(media='print')
 assert p.locator('#printSheet .figurePlate').count()==LENSES+1
 doc=fitz.open(stream=p.pdf(prefer_css_page_size=True,print_background=True),filetype='pdf')
 text=' '.join(s for i in doc for s in i.get_text().split())
 assert '5 years' in text and '250 upfront' in text
 print('Personal diagrams, edits, scenario and PDF passed')
 finish(p)
def clickband(b,url):
 p=new(b,url,reduced=True)
 p.click('[aria-label="Flow view"]')
 point=p.evaluate("""()=>{const el=$('.edge[data-key="A1-A"]'),point=el.getPointAtLength(el.getTotalLength()*.38);const coords=point.matrixTransform(el.getScreenCTM());return [coords.x,coords.y]}""")
 p.mouse.move(*point)
 assert 'Coal power' in p.inner_text('#tip') and 'Energy' in p.inner_text('#tip') and 'routes' in p.inner_text('#tip')
 p.mouse.click(*point)
 assert p.inner_text('.details h2')=='Coal power'
 print('Ribbon tooltip, route counts and pointer selection passed')
 finish(p)
def bound(b,url):
 p=new(b,url,reduced=True)
 for w,h in [(320,640),(360,700),(390,844),(568,820),(768,1040),(1024,900),(1140,770),(1440,900)]:
  p.set_viewport_size(dict(width=w,height=h))
  bad=p.evaluate("""()=>{
    const issues=[]
    for(const i of [0,5,7]){
      for(let j=0;j<=lensAt.end;j++){
        openCase(i,j)
        if(document.documentElement.scrollWidth>innerWidth+2) issues.push(['page',i,j])
        const r=$('.lensFigure').getBoundingClientRect()
        if(r.right>innerWidth+1) issues.push(['figure',i,j])
        const other=$('.caseBar .link:last-child').getBoundingClientRect()
        const g=$('.reportHero .link')?.getBoundingClientRect()
        if(g&&Math.min(g.right,other.right)-Math.max(other.left,g.left)>2&&Math.min(g.bottom,other.bottom)-Math.max(other.top,g.top)>3)issues.push(['guide',i,j])
      }
    }
    return issues
  }""")
  print(w,'report layout',bad[:4],flush=True)
  assert not bad
 finish(p)
with sync_playwright() as pw,offline_document(OUTPUT) as url:
 b=launch(pw)
 for check in [personal,clickband,bound]:check(b,url)
