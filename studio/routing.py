"""Find smooth cubic links which miss other nodes on the three fixed rings.

This optimization runs once at build time. Output coordinates are multiples
of the outer radius, so zooming or resizing a graph needs no solver.
"""
from pathlib import Path
import numpy as np
from build import load_cases
from functools import lru_cache
import json

def polar(r,a):
    return r * np.exp(1j*np.deg2rad(a))

def site(k):
    angle=-90+72*(ord(k[0])-65)
    if len(k)>1: angle+=(int(k[1])-2)*22.5
    if len(k)>2: angle+=(-5.65 if k[2]=='a' else 5.65)
    return polar([0,.467,.813,1][len(k)],angle)

rng=np.random.default_rng(413560)
t=np.linspace(0,1,55)
ts=(1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3
points={k:site(k) for k in load_cases()[0]['network']['nodes']}
def solve(src,dst):
    u,v=points[src],points[dst]
    unit=(v-u)/abs(v-u)
    # Anchor the handles along the natural chord. Try both sides of obstacles.
    l=np.linspace(.075,.52,8)
    d=np.linspace(-.19,1.05,36)
    sgn=np.sign(np.real((v+u)*np.conj(1j*unit)))
    a,dz=np.meshgrid(l,d)
    offsets=np.r_[dz.ravel(),rng.uniform(-.26,1.08,420)]*sgn
    x=np.r_[a.ravel(),rng.uniform(.01,.65,420)]
    y=np.r_[a.ravel(),rng.uniform(.01,.65,420)]
    asym=np.r_[np.zeros(a.size),rng.uniform(-.47,.47,420)]
    c1=u+(v-u)*x+(offsets+asym)*unit*1j
    c2=v-(v-u)*y+(offsets-asym)*unit*1j
    def choose(a,b):
        q=ts[0]*u+a[:,None]*ts[1]+b[:,None]*ts[2]+ts[3]*v
        rr=abs(q)
        d=np.diff(q,axis=1)
        bend=np.abs(np.diff(d,axis=1)).sum(axis=1)
        score=abs(d).sum(axis=1)*.4+bend*3
        score+=4000*np.maximum(.315-rr.min(axis=1),0)**2
        score+=3000*np.maximum(rr.max(axis=1)-1,0)**2
        score+=20*np.maximum(rr[:,5:-5].max(axis=1)-.918,0)
        for k,pos in points.items():
            if k in [src,dst]:continue
            radius=[0,.156,.10,.072][len(k)]
            dist=abs(q-pos).min(axis=1)
            score+=1700*np.maximum(radius-dist,0)**2
            if len(k)==1:
                # The driver name lies just above or below the icon.
                box=pos+(-.169j if k=='A' else .169j)
                hit=np.maximum(0,.18-abs(q.real-box.real))*np.maximum(0,.065-abs(q.imag-box.imag))
                score+=130*hit.max(axis=1)
        best=np.argmin(score)
        return a[best],b[best],score[best]
    a,b,cost=choose(c1,c2)
    for step in [.115,.04,.013]:
        nx=(rng.normal(size=72)+1j*rng.normal(size=72))*step
        ny=(rng.normal(size=72)+1j*rng.normal(size=72))*step
        a,b,cost=choose(np.r_[a,a+nx],np.r_[b,b+ny])
    return [round(float(z),4) for z in [a.real,a.imag,b.real,b.imag]]
if __name__=='__main__':
    cases=load_cases()
    keys={(x,y) for c in cases for x,y,z in c['network']['links'] if y!='root' and x[0]!=y[0]}
    out={x+'-'+y:solve(x,y) for x,y in sorted(keys)}
    Path(__file__).with_name('curves.json').write_text(json.dumps(out))
    print('Routed',len(out),'distinct cross-branch links')
