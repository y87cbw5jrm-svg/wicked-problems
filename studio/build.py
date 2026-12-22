"""Bundle the dependency atlas and case studies into a standalone HTML app."""
from pathlib import Path
import base64
import json
import re
import sys
import zipfile

if __package__:
    from .dossier import parse as parse_case, STUDIES, LENSES
else:
    from dossier import parse as parse_case, STUDIES, LENSES

HERE = Path(__file__).parent.resolve()
ROOT = HERE.parent
DATA = ROOT / 'data'
MODULES = ROOT / 'node_modules'
OUTPUT = ROOT / 'app'
def read(p):
    return p.read_text(encoding="utf-8")
def dump(data):
    return json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
def networks():
    maps = {}
    for line in read(HERE / 'networks.txt').splitlines():
        if line.startswith('# '):
            name = line[2:]
            graph = {'nodes':{}, 'links':[]}
            maps[name] = graph
            group = -1
        elif line.startswith('@'):
            group += 1
            g = chr(65+group)
            label,icon,info = line[1:].split('|')
            graph['nodes'][g] = [label,info,icon]
            graph['links'].append([g,'root',info])
            idx = 0
        elif line.startswith('+'):
            ids,info = line[1:].split('|')
            graph['links'].append([*ids.split(),info])
        elif line.strip():
            idx += 1
            parent = g+str(idx)
            label,left,right,info = line.split('|')
            graph['nodes'][parent] = [label,info]
            graph['links'].append([parent,g,info])
            for s,l in zip('ab',[left,right]):
                graph['nodes'][parent+s] = [l,info]
                graph['links'].append([parent+s,parent,info])
    for name,graph in maps.items():
        assert len(graph['nodes'])==50, name
        pairs = set()
        for a,b,note in graph['links']:
            assert a in graph['nodes'] and ((b=='root' and len(a)==1) or b in graph['nodes'] and len(a)==len(b)+1)
            assert (a,b) not in pairs and note, (a,b)
            pairs.add((a,b))
    return maps

def load_cases():
    maps=networks()
    systems={}
    overlaps=dict(row.split('|') for row in read(HERE / 'overlap.txt').splitlines() if row.strip())
    for row in read(HERE / 'scale.txt').splitlines():
        name,keys,headline,implications=row.split('|')
        assert len(keys.split())==3
        assert all(len(k)==3 and k in maps[name]['nodes'] for k in keys.split())
        systems[name]=dict(keys=keys.split(),headline=headline,implications=implications,overlap=overlaps[name])
    questions={}
    for row in read(HERE / 'questions.txt').splitlines():
        if row.startswith('# '):
            current=questions.setdefault(row[2:],[])
        elif row.strip():
            opts=row.split('|')
            assert len(opts)==3 and all(q.endswith('?') for q in opts)
            current.extend(opts)
    checks={}
    for row in read(HERE / 'checks.txt').splitlines():
        if row.startswith('# '):
            current=checks.setdefault(row[2:],[])
        elif row.strip():
            current.append(row)
    figures={}
    for row in read(HERE / 'figures.txt').splitlines():
        if row.startswith('# '):
            current=figures.setdefault(row[2:],[])
        elif row.strip():
            parts=row.split('|')
            assert len(parts)==[4,5,7,7,7,7,8,6,7][len(current)],parts
            current.append(parts)
    # An earlier public version stored copies of all 24 answers. Retain the
    # precise defaults as the merge base for readers who edited only some of them.
    # It had no minority rule yet, so that lens stays empty in fourth place.
    lines=read(ROOT/'cases.txt').splitlines()
    cases=[]
    assert len(lines)==90 and len(maps)==len(STUDIES)==10
    for j in range(0,90,9):
        title,slug,metric,unit,color,x,y,context,first_step=lines[j].split('|')
        answers=[t for l in lines[j+1:j+9] for t in l.split('|')]
        assert len(answers)==24
        answers[9:9]=['']*3
        if slug=='water':
            series=[[int(d['date']),d['value']] for d in json.loads(read(DATA/'water.json'))[1][::-1] if d['value'] is not None]
            url='https://data.worldbank.org/indicator/SH.H2O.SMDW.ZS'
            citation='WHO and UNICEF via World Bank'
        else:
            series=[[int(t),float(v)/(1e9 if unit=='Gt' else 1)] for t,v,*_ in json.loads(read(DATA/(slug+'.json'))) if int(t)<=(2023 if j==9 else 2024) and v]
            url='https://ourworldindata.org/grapher/'+slug
            citation=json.loads(read(DATA/(slug+'.meta.json')))['citation'].replace(';',',')+' via Our World in Data'
        authored = parse_case(STUDIES[j//9])
        assert authored['title']==title
        assert len(questions[title])==len(authored['answers'])==len(answers)==3*LENSES
        authored['prompts']=questions[title]
        authored['system']=systems[title]
        assert len(figures[title])==LENSES
        factor_ids=checks[title][0].split()
        assert len(checks[title])==8 and len(factor_ids)==LENSES
        assert all(k in maps[title]['nodes'] for k in factor_ids)
        cases.append(dict(**authored, metric=metric, unit=unit,
                          previous=dict(context=context,lead=first_step,answers=answers),
                          series=series,citation=citation,url=url,network=maps[title],
                          figures=figures[title],checks=checks[title][1:],factorIds=factor_ids))
    return cases

def bundle():
    cases=load_cases()
    icons=set((HERE/'icons.txt').read_text(encoding='utf-8').split())
    icons.update(v[2] for c in cases for v in c['network']['nodes'].values() if len(v)==3)
    lucide=MODULES/'lucide-static'
    paths={}
    for icon in sorted(icons):
        paths[icon]=re.sub(r'\s+',' ',read(lucide/'icons'/(icon+'.svg')).split('>\n  <',1)[1].split('</svg>')[0])
        paths[icon]='<'+paths[icon]
    licenses=[read(lucide/'LICENSE')]
    fonts=[]
    for f in ['dm-sans','manrope']:
        pack=MODULES/'@fontsource-variable'/f
        blob=base64.b64encode((pack/'files'/(f+'-latin-wght-normal.woff2')).read_bytes()).decode('ascii')
        fonts.append(f'@font-face{{font-family:{f};font-weight:100 1000;src:url(data:font/woff2;base64,{blob}) format("woff2");font-display:swap}}')
        licenses.append(read(pack/'LICENSE'))
    script='\n'.join(read(HERE/(p+'.js')) for p in ['content','artwork','paths','app','radial','alluvial','evidence','report','custom','notes','figures','charts','print','events'])
    css='\n'.join(read(HERE/(p+'.css')) for p in ['base','map','report','mobile','night','figures','print','evidence'])
    curves=json.loads(read(HERE/'curves.json'))
    assert all(x+'-'+y in curves for c in cases for x,y,z in c['network']['links'] if y!='root' and x[0]!=y[0])
    html=read(HERE/'template.html').replace('/* STYLE */',''.join(fonts)+css).replace('/* SCRIPT */',f'const cases={dump(cases)}, curves={dump(curves)}, shapes={dump(paths)};\n'+script)
    html+='\n<!--\n'+'\n'.join(licenses)+'\n-->'
    OUTPUT.mkdir(exist_ok=True)
    (OUTPUT/'index.html').write_text(html,encoding='utf-8')
    print(f'Bundled {len(cases)} cases, {sum(len(c["network"]["links"]) for c in cases)} links, {len(html)} characters')
if __name__=='__main__':
    bundle()
