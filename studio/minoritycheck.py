"""The minority rule: earlier saved work and links, the example share, own notes and exports."""
from verify import *
import fitz

LENS=['lindy','selection','crowds','minority','daoist','extraction','tacit','bottlenecks','leverage']
EARLIER=[k for k in LENS if k!='minority']
def reach(share,size):return f'{round(100*(1-(1-share/100)**size))}%'

def upgrade(b,folder):
 p=new(b,folder,reduced=True)
 assert p.evaluate('lensKeys')==LENS and LENSES==len(LENS)
 # Four analyses as the version with eight lenses saved them: a case with edits, an own problem,
 # the worked example, and a case left at its conclusion.
 p.evaluate("""()=>{
  const older=(item,changes)=>{
   const {share,...rest}=JSON.parse(JSON.stringify(item))
   return {...rest,answers:rest.answers.filter((_,k)=>k<9||k>11),...changes}
  }
  const edited=older(newCase(3),{edition:3,step:3})
  edited.answers[8]='Last note on crowds'
  edited.answers[9]='First note on the Daoist lens'
  edited.answers[23]='Last note on leverage'
  const own=older(blank('Late buses','Context'),{step:5,answers:Array.from({length:24},(_,k)=>'Note '+k)})
  sampleWork()
  const example=older(current,{step:2})
  localStorage.parallax1=JSON.stringify({index:0,items:[edited,own,example,older(newCase(7),{edition:3,step:8})]})
 }""")
 p.reload()
 case,own,example,ended=p.evaluate('store.items')
 cases=load_cases()
 lens=lambda item,key:item['answers'][3*LENS.index(key):][:3]
 assert all(len(x['answers'])==27 for x in (case,own,example,ended))
 assert lens(case,'minority')==cases[3]['answers'][9:12] and lens(ended,'minority')==cases[7]['answers'][9:12]
 assert lens(case,'crowds')[2]=='Last note on crowds' and lens(case,'daoist')[0]=='First note on the Daoist lens'
 assert lens(case,'leverage')==[*cases[3]['answers'][24:26],'Last note on leverage']
 assert lens(own,'minority')==['']*3 and own['answers'][:9]+own['answers'][12:]==[f'Note {k}' for k in range(24)]
 assert all(lens(example,'minority')) and lens(example,'minority')==p.evaluate('lenses[lensAt.minority].slice(5).map((q)=>q[2])')
 steps=[x['step'] for x in (case,own,example,ended)]
 assert steps==[LENS.index('daoist'),LENS.index('tacit'),LENS.index('crowds'),len(LENS)],steps
 # Opening the same work again must not insert anything a second time.
 before=p.evaluate('JSON.stringify(store.items.map(x=>[x.answers,x.step]))')
 p.evaluate('saveWork()');p.reload()
 assert p.evaluate('JSON.stringify(store.items.map(x=>[x.answers,x.step]))')==before
 finish(p)
 print('Work saved with eight lenses keeps every note under its own question',flush=True)

def links(b,folder):
 p=new(b,folder,reduced=True)
 def visit(link):
  p.evaluate('(link)=>{location.hash=link}',link);p.wait_for_timeout(60)
  return p.evaluate("lensKeys[current.step]||'conclusion'"),p.evaluate('location.hash')
 for j,key in enumerate(EARLIER,1):assert visit(f'#case/2/{j}')==(key,f'#case/2/{key}'),(j,key)
 for old in ('9','conclusion'):assert visit(f'#case/2/{old}')==('conclusion','#case/2/conclusion'),old
 for key in LENS:assert visit(f'#case/4/{key}')==(key,f'#case/4/{key}')
 assert visit('#case/4')[0]=='lindy' and visit('#case/4/nonsense')[0]=='lindy'
 visit('#case/0/bottlenecks?if=2')
 assert p.get_attribute('[data-option="2"]','aria-pressed')=='true'
 visit('#case/0/evidence?study=5')
 assert 'Stokes' in p.inner_text('.refEntry.pointed')
 p.keyboard.press('Escape')
 finish(p)
 print('Numbered links from before and named links open the right lens',flush=True)

def figure(b,folder):
 p=new(b,folder,reduced=True)
 for n,c in enumerate(load_cases()):
  p.evaluate(f"openCase({n},lensAt.minority)")
  title,few,rest,event,unit,way,together=c['figures'][3]
  one,many=unit.split('~')
  assert p.inner_text('.visualTitle')==title
  drawing=lambda:' '.join(p.locator('#currentFigure .lensPlot text').all_text_contents())
  words=drawing()
  assert all(x in words for x in ('1 '+one,'64 '+many,reach(3,4),reach(3,16),reach(3,64))),words
  assert 'One is enough' in p.inner_text('.plotReading')
  for step,label in ((25,reach(25,4)),(1,reach(1,64))):
   p.locator('[aria-label^="Example share"]').fill(str(step))
   assert label in drawing() and p.inner_text('[data-preview="share"]')==f'{step} in 100'
  p.click('.plotSwitch button:nth-child(2)')
  assert together in p.inner_text('.plotReading') and reach(1,64) not in drawing()
  assert p.evaluate('store.items[store.index].share')==1
  p.click('.shareControls button')
  assert p.evaluate('store.items[store.index].share')is None
 # The rule names no share as enough, and links to the essay and the studies.
 panel=p.inner_text('.shareScope')
 assert 'No fixed share' in panel and '10% to 43%' in panel
 targets=p.locator('.shareScope a').evaluate_all('(all)=>all.map(a=>a.href)')
 assert len(targets)==3 and sum('doi.org/' in t for t in targets)==2
 p.evaluate('openCase(0,lensAt.crowds)')
 assert not p.locator('.shareScope').count() and not p.locator('.shareControls').count()
 finish(p)
 print('Reach of a few: shares, both arrangements and sources in all 10 cases',flush=True)

def own(b,folder):
 p=new(b,folder,reduced=True)
 p.click('.new');p.fill('input[name="problem"]','Late buses');p.click('#problemForm button')
 p.evaluate('goStep(lensAt.minority)')
 for j,text in enumerate(['Two drivers refuse the new route','Others simply swap a shift','Offer the two another line']):
  p.locator('.answerRow textarea').nth(j).fill(text)
 assert 'Two drivers refuse' in p.text_content('#currentFigure .lensPlot')
 p.locator('[aria-label^="Example share"]').fill('6')
 p.reload()
 assert p.input_value('[aria-label^="Example share"]')=='6'
 drawing=download(p,'#currentFigure [aria-label="Save visual as SVG"]')
 ET.fromstring(drawing)
 assert reach(6,64).encode() in drawing and b'NaN' not in drawing and b'undefined' not in drawing
 p.evaluate('goStep(lensAt.end)')
 few=p.locator('.decision').inner_text()
 assert 'Where a few could decide' in few and 'Two drivers refuse the new route' in few and 'Offer the two another line' in few
 p.click('.export')
 text=download(p,'dialog button:has-text("Analysis and conclusion")').decode()
 assert 'The Minority Rule' in text and 'Two drivers refuse the new route' in text and '6 in 100 won’t bend' in text
 assert text.index('Wisdom of Crowds')<text.index('The Minority Rule')<text.index('Daoist')
 p.evaluate('window.print=()=>{};printReport()')
 p.emulate_media(media='print')
 assert '6 in 100 won’t bend' in p.inner_text('#printSheet .plate-minority')
 pdf=fitz.open(stream=p.pdf(prefer_css_page_size=True,print_background=True),filetype='pdf')
 assert 'Two drivers refuse the new route' in ' '.join(' '.join(page.get_text().split()) for page in pdf)
 finish(p)
 print('Own analysis: notes, saved share, drawing, text and PDF',flush=True)

if __name__=='__main__':
 with sync_playwright() as pw,offline_document(OUTPUT) as folder:
  b=launch(pw)
  for check in [upgrade,links,figure,own]:check(b,folder)
