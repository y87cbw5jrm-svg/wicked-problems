"""Simulate opening an edited analysis made with the original atlas."""
from verify import *
with sync_playwright() as pw,offline_document(OUTPUT) as url:
 b=launch(pw)
 p=new(b,url,reduced=True)
 old={'title':'Local grid','context':'Neighborhood peak demand','caseId':0,'conclusion':'Retain the backup contract during the trial.','step':8,'answers':['Already written']*24,'verified':True}
 p.evaluate('(row)=>localStorage.parallax1=JSON.stringify({index:0,items:[row]})',old)
 p.reload()
 p.click('.summaryLink')
 assert p.input_value('.personal textarea')==old['conclusion']
 assert 'Local grid' in p.inner_text('.caseBar')
 p.click('.reportRail .lensItem:first-child')
 assert p.locator('.answerRow p').first.inner_text()=='Already written'
 p.click('.reportRail .lensItem:last-child')
 assert 'Retain the backup contract during the trial.' in p.input_value('.personal textarea')
 saved=p.evaluate('JSON.parse(localStorage.parallax1).items[0].answers')
 # The minority rule came later. It takes fourth place and leaves the other notes as they were.
 assert saved[:9]+saved[12:]==old['answers'] and saved[9:12]==load_cases()[0]['answers'][9:12]
 finish(p)
 print('Existing notes, title, answers and final decision retained')
