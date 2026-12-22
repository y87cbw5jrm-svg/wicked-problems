"""Compile authored case files, citations and decision alternatives for the offline viewer."""
import json
import re
from pathlib import Path

HERE = Path(__file__).parent.resolve()
BIBLIOGRAPHY = json.loads((HERE / 'references.json').read_text(encoding="utf-8"))
STUDIES = sorted((HERE / 'cases').glob('*.txt'))
LENSES = 9

def parse(path):
    doc = path.read_text(encoding="utf-8")
    fields = {k: [] for k in '#!:=@%?>'}
    for lineno,line in enumerate(doc.splitlines(),1):
        if not line.strip():
            continue
        assert line[0] in fields and line[1]==' ', (path,lineno)
        values = line[2:].split('|')
        assert all(v.strip() for v in values), (path,lineno)
        fields[line[0]].append(values)
    def single(k, count=None):
        rows = fields[k]
        assert len(rows)==1 and (count is None or len(rows[0])==count), (path,k)
        return rows[0]

    title, = single('#',1)
    context,lead,question,scope = single('!',4)
    summary = single('=',5)
    issue, comparison, ledger = single('?',3)
    assert len(fields[':'])==LENSES and all(len(row)==4 for row in fields[':']), path
    assert len(fields['>'])==3 and all(len(row)==6 for row in fields['>']), path
    assert 3<=len(fields['@'])<=5
    headings = [row[0] for row in fields[':']]
    answers = [value for row in fields[':'] for value in row[1:]]
    options = [dict(zip(('label','observed','title','why','test','reverse'),row)) for row in fields['>']]
    sources = []
    for bib, design, finding, caveat in fields['@']:
        ref = BIBLIOGRAPHY[bib]
        assert re.fullmatch(r'10\.\d+/.+',ref['doi']), bib
        sources.append({**ref,'design':design,'finding':finding,'caveat':caveat})
    used = {int(i) for i in re.findall(r'\[(\d+)\]',doc)}
    assert used==set(range(1,len(sources)+1)), (title,used,len(sources))
    which,name,caption,unit,limit,*rows = single('%')
    assert int(which) in used and len(rows)>=2
    data = []
    for row in rows:
        k,v = row.split('~')
        assert 0<=float(v)<=float(limit)
        data.append([k,v])
    graphic = dict(which=int(which),name=name,caption=caption,unit=unit,limit=float(limit),rows=data)
    return dict(title=title,context=context,lead=lead,question=question,scope=scope,summary=summary,
                issue=issue,comparison=comparison,ledger=ledger,headings=headings,answers=answers,
                options=options,sources=sources,graphic=graphic)

if __name__=='__main__':
    for source in STUDIES:
        c=parse(source)
        print(c['title'],len(c['answers']),'answers,',len(c['sources']),'studies, longest response',max(map(len,c['answers'])))
