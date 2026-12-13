"""Collect every individual SVG export in the offline package and verify each one."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import shutil
import xml.etree.ElementTree as ET
import re
from visualcheck import blank_offline, launch, sync_playwright, finish, ROOT, OUTPUT
from build import load_cases

def make_collection():
    cases=load_cases()
    shared=ROOT/'shared'
    shared.mkdir(exist_ok=True)
    with sync_playwright() as pw:
        browser=launch(pw)
        p=blank_offline(browser,1440,900)
        graphics=p.evaluate("""()=>{
          const records=[],save=download
          download=(name,body,mime)=>{if(!mime.startsWith('image/svg+xml'))throw new Error(name); records.push([active,name,body])}
          for (let n=0;n<cases.length;n++) {
            atlas(n);flowMode=false;saveGraphic();flowMode=true;saveGraphic()
            for(let s=0;s<9;s++){openCase(n,s);saveLens()}
          }
          download=save
          return records
        }""")
        finish(p)
    assert len(graphics)==110
    names=[]
    extras={}
    for i,(index,name,data) in enumerate(graphics):
        title=cases[index]['title']
        item=name.replace(title+' - ','')
        if i%11==0:item='Dependency orbit.svg'
        if i%11==1:item='Dependency flow.svg'
        path=f"Case studies/{index+1:02d} {title}/Visuals/{(i%11)+1:02d} {item}"
        assert path not in extras
        root=ET.fromstring(data)
        assert not any(token in data for token in ['undefined','<script','NaN','foreignObject','onclick=','onload='])
        defs={n.get('id') for n in root.iter() if n.get('id')}
        refs=set(re.findall(r'url\(#([^\)]+)\)',data))
        assert not refs-defs,(path,refs-defs)
        assert int(root.get('width'))>=1400
        extras[path]=data
    output=OUTPUT/'Wicked-Problems.zip'
    tmp=shared/'offline-visual-edition.zip'
    with ZipFile(output,'r') as src, ZipFile(tmp,'w',compression=ZIP_DEFLATED,compresslevel=9) as dst:
        for record in src.namelist():
            if '/Visuals/' in record:continue
            item=src.read(record)
            if record=='Read me.txt':
                text=item.decode().split('\nIndividual SVG files')[0]
                item=(text+'\nIndividual SVG files are in each case’s Visuals folder. The first two are the orbit and flow diagrams. The other nine cover the eight lenses and the conclusion. Open an SVG in a browser or place it directly in a document. The cost charts use the default example assumptions.\n').encode()
            dst.writestr(record,item)
        for label,content in extras.items():dst.writestr(label,content)
    with ZipFile(tmp) as z:
        assert len(z.namelist())==163 and z.testzip() is None
        assert z.read('Wicked-Problems.html')==(OUTPUT/'index.html').read_bytes()
        assert z.read('Wicked-Problems-field-guide.pdf')==(OUTPUT/'Wicked-Problems-field-guide.pdf').read_bytes()
        for label,data in extras.items():assert z.read(label)==data.encode()
    tmp.replace(output)
    shutil.copyfile(output,shared/output.name)
    print("Verified 110 SVG files and both standalone documents inside the offline edition.")
if __name__=='__main__':make_collection()
