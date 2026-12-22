"""Verify the revised research, branching, saved-work upgrade and local exports."""
from verify import *
import fitz

def scenarios(b, folder):
 p=new(b,folder,reduced=True)
 issues=p.evaluate("""()=>{
  const flags=[]
  const fail=(test,name,i,j)=>{if(!test) flags.push([name,i,j])}
  for (const [i,c] of cases.entries()){
   for(let j=0;j<lenses.length;j++){
    openCase(i,j)
    fail($$('.answerRow h4').every((h,k)=>h.textContent===c.prompts[j*3+k]),'questions',i,j)
    fail($$('.answerRow p').every((h,k)=>h.textContent===c.answers[j*3+k]),'case',i,j)
    fail($('.heroHeading p').textContent===c.headings[j],'heading',i,j)
   }
   openCase(i,lensAt.end)
   studyNotes(i)
   fail($$('.refEntry',modal).length===c.sources.length,'study count',i)
   fail($$('.eBar',modal).length===c.graphic.rows.length,'result chart',i)
   for (const [k,r] of c.sources.entries()){
    studyNotes(i,k+1)
    fail($('.refEntry.pointed .paperLink').getAttribute('href')===articleURL(r),'DOI',i,k)
    fail($('.refEntry.pointed .limit').textContent.includes(r.caveat),'scope',i,k)
   }
   modal.close()
   const original=JSON.stringify(current.answers)
   current.conclusion='Keep this judgment '+i
   current.verified=false
   for (const [k,o] of c.options.entries()){
    setOption(k+1)
    const report=txtReport(current)
    fail($('.endHero h1').innerText===o.title,'what-if',i,k)
    fail($('.endHero .verdict').textContent===o.why,'reason',i,k)
    fail($('.decision').textContent.includes(o.test)&&$('.decision').textContent.includes(o.reverse),'test',i,k)
    fail($('.optionBar .assumed').textContent.includes(o.observed),'condition',i,k)
    fail($('.optionButtons [aria-pressed=true]').dataset.option===String(k+1),'choice',i,k)
    fail($('.reviewState').innerText.includes('pending')&&!current.verified,'check',i,k)
    fail($('.mixed').textContent.includes(c.system.overlap),'coexisting causes',i,k)
    fail($('.atScale').textContent.includes(c.system.implications),'at scale',i,k)
    fail($('.chartMapLink').textContent.includes(c.network.nodes[c.system.keys[k]][0]),'branch link',i,k)
    fail(JSON.stringify(current.answers)===original,'overwritten',i,k)
    fail(location.hash.endsWith('conclusion?if='+(k+1)),'deep-link',i,k)
    fail([o.title,o.observed,o.test,o.reverse,'Keep this judgment '+i,...c.sources.map(articleURL)].every(x=>report.includes(x)),'export',i,k)
   }
   setOption(0)
   fail($('.endHero h1').textContent===c.summary[0]&&current.conclusion.endsWith(String(i)),'reset',i)
  }
  return flags
 }""")
 assert not issues, issues
 prompts,studies,choices=(sum(len(c[key]) for c in load_cases()) for key in ('prompts','sources','options'))
 assert (prompts,studies,choices)==(270,44,30)
 print(f'Checked {prompts} prompts, {studies} studies, {choices} alternative decisions and 10 starting cases.',flush=True)
 p.evaluate("openCase(0,lensAt.bottlenecks)")
 p.click('[data-option="2"]')
 p.click('.jumpDecision')
 assert p.inner_text('.endHero h1')==load_cases()[0]['options'][1]['title']
 p.reload()
 assert p.get_attribute('[data-option="2"]','aria-pressed')=='true'
 p.click('.mixed summary')
 assert 'double' in p.inner_text('.mixed') or 'two separate' in p.inner_text('.mixed')
 p.click('.linkedRoute')
 assert p.inner_text('.details h2')=='Grid delays'
 p.click('.toFigure')
 assert p.get_attribute('[data-option="2"]','aria-pressed')=='true'
 p.click('.optionHead button')
 assert p.locator('.compareTable section').count()==3
 p.locator('.compareTable section .link').last.click()
 assert p.get_attribute('[data-option="3"]','aria-pressed')=='true'
 p.evaluate("goStep(lensAt.leverage)")
 p.click('.reportHero button:has-text("Lens guide")')
 assert 'Housing approvals' not in p.inner_text('dialog')
 p.keyboard.press('Escape')
 p.locator('[data-cost="carry"]').fill('18')
 assert 'Equal costs' in p.text_content('.plotPresentation')
 p.locator('[data-cost="carry"]').fill('30')
 assert 'No break-even' in p.inner_text('.plotReading')
 assert '18 continuing units' in p.inner_text('.sensitivity')
 p.reload()
 assert p.input_value('[data-cost="carry"]')=='30'
 p.click('.advance')
 assert '30 a year in continuing costs' in p.inner_text('.decision')
 p.click('.studyButton')
 p.locator('.refJump').last.click()
 assert 'Stokes' in p.inner_text('.refEntry.pointed')
 p.keyboard.press('Escape')
 assert 'Keep this judgment 0' in p.input_value('.personal textarea')
 p.evaluate('window.print=()=>{};printReport()')
 p.emulate_media(media='print')
 pdf=fitz.open(stream=p.pdf(prefer_css_page_size=True,print_background=True),filetype='pdf')
 report=' '.join(s for page in pdf for s in page.get_text().split())
 for s in ('Long regional shortfall','Keep this judgment 0','30 a year in continuing costs','Compare explanations'.upper(),'Personal assessment'.upper()):
  assert s in report or s.replace(' ','') in report.replace(' ',''), s
 print('Reload, case selection, comparison, residual costs and reader PDF passed.',len(pdf),'pages',flush=True)
 finish(p)

def upgrade(b,folder):
 p=new(b,folder,reduced=True)
 p.evaluate("""()=>{
  // The public version from before the minority rule: 24 answers, and leverage as step 7.
  const c=cases[0], saved={...newCase(0),...c.previous,answers:c.previous.answers.filter((_,k)=>k<9||k>11),edition:undefined,notes:{A2b:{status:'disputed',text:'My note',source:'My interview'}},conclusion:'Personal verdict.',step:7,scenario:{initial:300,annual:60},traced:'A2b'}
  saved.title='Local energy system'
  saved.answers[1]='My own earlier note with < and >'
  const personal={...blank('My own problem','Context'),verified:true,conclusion:'Undecided'}
  localStorage.parallax1=JSON.stringify({index:0,items:[saved,personal]})
 }""")
 p.reload()
 p.click('.summaryLink')
 state=p.evaluate("""()=>{
  let a=store.items[0],c=cases[0]
  return [a.answers[1],a.answers[0]===c.answers[0],a.answers.length===27&&a.answers[26]===c.answers[26],a.context===c.context,a.conclusion,a.title,a.notes.A2b.text,a.traced,scenarioFor(a),store.items[1].conclusion,store.items[1].verified]
 }""")
 assert state==['My own earlier note with < and >',True,True,True,'Personal verdict.','Local energy system','My note','A2b',{'initial':300,'annual':60,'carry':0},'Undecided',True],state
 assert 'conflicting' in p.inner_text('.noteSignal')
 p.click('[data-option="3"]')
 p.reload()
 assert 'conflicting' in p.inner_text('.noteSignal') and p.input_value('.personal textarea')=='Personal verdict.'
 print('Upgraded only untouched public answers. Local notes, cost inputs, conflicts and personal case survived.',flush=True)
 finish(p)

def mobile_branch(b,folder):
 p=new(b,folder,w=390,h=844,touch=True,reduced=True)
 p.tap('.switcher')
 p.tap('dialog .caseChoice[data-index="3"]')
 p.tap('.caseActions .studyButton')
 assert 'E. coli' in p.inner_text('dialog .eChart')
 p.tap('dialog .studyCredit')
 assert 'Ercümen' in p.inner_text('.pointed .paperLink')
 p.tap('dialog [aria-label="Close"]')
 p.tap('.summaryLink')
 p.tap('[data-option="3"]')
 assert 'building-level' in p.inner_text('.endHero h1')
 p.tap('.chartMapLink')
 assert p.inner_text('.details h2')=='Testing gaps'
 p.tap('.toFigure')
 assert p.get_attribute('[data-option="3"]','aria-pressed')=='true'
 p.tap('.optionHead button')
 p.locator('.compareTable .link').nth(1).tap()
 assert 'affected zone' in p.inner_text('.endHero h1')
 p.tap('[data-option="0"]')
 for w in (320,360,390,430,768,1024,1440):
  p.set_viewport_size(dict(width=w,height=820))
  issues=p.evaluate("""()=>{
   let bad=[]
   for(let i=0;i<10;i++){
    openCase(i,lensAt.end)
    for(let o=0;o<=3;o++){
     setOption(o)
     for (const el of $$('.optionBar,.optionButtons button,.endHero,.researchPair,.assumed,.eChart')){
      if(el.getBoundingClientRect().right>innerWidth+2||el.scrollWidth>el.clientWidth+3)bad.push([innerWidth,'control',i,o,el.className])
     }
    }
    studyNotes(i)
    if(modal.scrollWidth>modal.clientWidth+2)bad.push([innerWidth,'studies',i])
    modal.close()
    compareOptions()
    if(modal.scrollWidth>modal.clientWidth+2)bad.push([innerWidth,'comparisons',i])
    modal.close()
   }
   return bad
  }""")
  assert not issues,issues[:6]
 print('Mobile study links, scenario switching and 280 case/width combinations passed.',flush=True)
 finish(p)
if __name__=='__main__':
 with sync_playwright() as pw,offline_document(OUTPUT) as folder:
  b=launch(pw)
  for check in [scenarios,upgrade,mobile_branch]:check(b,folder)
