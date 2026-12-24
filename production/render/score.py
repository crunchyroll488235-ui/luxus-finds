"""Original score and designed effects. Nothing sampled."""
import numpy as np,soundfile as sf,sys
from scipy.signal import butter,sosfilt
SR=48000; rng=np.random.default_rng(9); N=lambda m:440*2**((m-69)/12); flt=lambda x,f,k,o=2:sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
def tone(f,d,dec,h=(1,.35,.12),a=.004): n=int(SR*d); t=np.arange(n)/SR; return sum(g*np.sin(2*np.pi*f*(k+1)*t) *np.exp(-t*dec*(1+.7*k)) for k,g in enumerate(h))*np.minimum(t/a,1)
def bell(f,d=2.2): n=int(SR*d); t=np.arange(n)/SR; return sum(g*np.sin(2*np.pi*f*r*t)*np.exp(-t*q) for r,g,q in ((1,1,2),(2.01,.4,3),(3.9,.22,5.5),(5.4,.1,8)))
def pad(ms,d): n=int(SR*d); t=np.arange(n)/SR; s=sum(np.sin(2*np.pi*N(m)*(1+c)*t+rng.random()*6)+.3*np.sin(4*np.pi*N(m)*(1+c)*t) for m in ms for c in (-.0016,0,.0019)); return flt(s,1900,'lp')*np.minimum(np.minimum(t/.8,1),np.minimum((d-t)/.8,1))/len(ms)/3
def kick(): n=int(SR*.45); t=np.arange(n)/SR; return np.sin(2*np.pi*(46*t+5.5*(1-np.exp(-t*34))))*np.exp(-t*8)
def shaker(): n=int(SR*.07); return flt(rng.standard_normal(n),6500,'hp')*np.exp(-np.arange(n)/SR*55)
def whoosh(d=.9,lo=300,hi=3200): n=int(SR*d); x=rng.standard_normal(n); e=np.sin(np.pi*np.linspace(0,1,n)**.7)**2; k=np.linspace(0,1,n); a,b=flt(x,[lo,lo*3],'bp'),flt(x,[hi*.4,hi],'bp'); return (a*(1-k)+b*k*.8)*e
def click(f=2100,b=1): n=int(SR*.12); t=np.arange(n)/SR; return b*(np.sin(2*np.pi*f*t)*np.exp(-t*160)+.6*np.sin(2*np.pi*f*.37*t)*np.exp(-t*70)+.5*flt(rng.standard_normal(n),3000,'hp')*np.exp(-t*300))
def swell(d=1.1): n=int(SR*d); t=np.arange(n)/SR; return flt(rng.standard_normal(n),5200,'hp')*(t/d)**3*.6
class Mix:
    def __init__(s,T): s.T=T; s.b=np.zeros((int(SR*(T+4)),2))
    def add(s,x,t,g=1,p=0): i=max(0,int(t*SR)); x=x[:len(s.b)-i]; s.b[i:i+len(x),0]+=x*g*min(1,1-p); s.b[i:i+len(x),1]+=x*g*min(1,1+p)
    def out(s,f):
        x=s.b.copy(); w=np.zeros_like(x)
        for d,g in ((.031,.34),(.047,.30),(.083,.24),(.127,.19),(.211,.13),(.317,.08)): k=int(SR*d); w[k:]+=np.roll(x,1,1)[:-k]*g*.55
        w=np.stack([flt(w[:,c],4200,'lp') for c in (0,1)],1); x=(x+w)[:int(SR*s.T)]; t=np.arange(len(x))/SR; x*=(np.minimum(t/.12,1)*np.clip((s.T-t)/1.5,0,1))[:,None]; x=np.tanh(x*1.7/np.percentile(np.abs(x),99.8)); sf.write(f,x/np.abs(x).max()*.8,SR)
film,T=sys.argv[1],float(sys.argv[2]); cuts=[float(v) for v in sys.argv[3].split(',')]; M=Mix(T); bpm=104 if film=='roller' else 96; b=60/bpm
CH=dict(roller=[(45,[57,60,64,67]),(41,[57,60,65,69]),(48,[55,60,64,67]),(43,[55,59,62,67])],box=[(48,[55,60,64,71]),(45,[57,60,64,67]),(41,[57,60,65,72]),(43,[55,59,62,69])])[film]; pat=[0,2,1,3,2,3,1,2]; bar=0; t=0
while t<T:
    r,c=CH[bar%4]; M.add(pad([r+12]+c[:3],b*4+.8),t,.34); M.add(tone(N(r-0),b*3.6,1.1,(1,.25)),t,.30)
    for i in range(8): M.add(bell(N(c[pat[(i+3*bar)%8]]+12),1.6),t+i*b/2+rng.normal(0,.003),.085*(1.15 if i%4==0 else .8),.45*(-1)**i)
    if bar>0 or film=='roller':
        for i in range(4): M.add(kick(),t+i*b,.42 if i%2==0 else .22); M.add(shaker(),t+i*b+b/2,.055,.3); M.add(shaker(),t+i*b+b*.75,.028,-.3)
    t+=4*b; bar+=1
for c in cuts[1:]: M.add(whoosh(),max(0,c-.12),.17,rng.uniform(-.3,.3)); M.add(swell(.8),max(0,c-.62),.05)
if film=='roller':
    a=dict(zip(('r2','r3','r4','r5','r6'),cuts[1:6])); M.add(whoosh(.8,240,1500),a['r2']+.55,.13); M.add(click(1500),a['r2']+1.45,.30); M.add(click(2500,1.2),a['r2']+1.62,.55); M.add(kick(),a['r2']+1.62,.5)
    [M.add(flt(rng.standard_normal(int(SR*.24)),[900,4200],'bp')*np.hanning(int(SR*.24)),a['r4']+.05+k*.28,.075,(-1)**k*.4) for k in range(4)]; M.add(click(1900),a['r5']+.25,.42); M.add(whoosh(.7,420,2600),a['r5']+.33,.16); M.add(click(900),a['r5']+1.12,.16)
else:
    a=dict(zip(('k2','k3','k4','k5','k6'),cuts[1:6])); M.add(whoosh(1.2,160,1200),a['k2']+.2,.20); M.add(tone(70,.5,7,(1,.5,.3)),a['k2']+1.5,.26); [M.add(bell(N(m),2.4),a['k3']+.35+k*.17,.13,(-.4,0,.4)[k]) for k,m in enumerate((76,79,84))]; [M.add(tone(95,.35,11,(1,.6,.3)),a['k6']+.55+k*.13,.24) for k in range(3)]
M.add(bell(N(72),3),T-1.9,.2,-.2); M.add(bell(N(79),3),T-1.72,.17,.2); M.add(bell(N(84),3),T-1.55,.15); M.out(sys.argv[4])
