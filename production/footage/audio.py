import numpy as np,soundfile as sf,subprocess,sys
from scipy.signal import butter,sosfilt,resample_poly
SR=48000; rng=np.random.default_rng(3)
def env(n,a,r): t=np.arange(n)/SR; return np.minimum(t/a,1)*np.exp(-t/r)
def pluck(f,d=1.6,b=.5):
    n=int(SR*d); t=np.arange(n)/SR; s=sum(np.sin(2*np.pi*f*k*t+.3*k)*np.exp(-t*(2.2+1.9*k))*b**(k-1) for k in (1,2,3,4.01)); return s*np.minimum(t/.004,1)
def pad(fs,d):
    n=int(SR*d); t=np.arange(n)/SR; s=np.zeros(n)
    for f in fs:
        for dt in (-.6,0,.7): s+=np.sin(2*np.pi*(f+dt*f/440)*t+rng.random()*6)+.25*np.sin(4*np.pi*(f+dt*f/440)*t)
    a=np.minimum(np.minimum(t/.7,1),np.minimum((d-t)/.7,1)); return s*a/len(fs)/3
def kick(): n=int(SR*.3); t=np.arange(n)/SR; return np.sin(2*np.pi*(48*t+18*(1-np.exp(-t*30))/30*4))*np.exp(-t*13)
def hat(): n=int(SR*.06); return sosfilt(butter(2,7000,'hp',fs=SR,output='sos'),rng.standard_normal(n))*np.exp(-np.arange(n)/SR*70)
N=lambda m:440*2**((m-69)/12)
def score(T):
    bpm=100; b=60/bpm; L=np.zeros(int(SR*(T+3))); R=L.copy()
    def add(x,t,g,p=0):
        i=max(0,int(t*SR)); 
        if i>=len(L)-1: return
        x=x[:len(L)-i]; L[i:i+len(x)]+=x*g*(1-max(0,p)); R[i:i+len(x)]+=x*g*(1+min(0,p))
    CH=[(57,[69,72,76,81]),(53,[69,72,77,81]),(48,[67,72,76,79]),(55,[67,71,74,79])]; PT=[0,2,1,3,2,1,3,2]
    bar=0; t=0
    while t<T:
        r,c=CH[bar%4]; add(pad([N(r),N(r+7),N(c[0]),N(c[1])],b*4+.7),t,.12)
        for i in range(8): add(pluck(N(c[PT[(i+bar)%8]])),t+i*b/2+rng.normal(0,.004),.10*(1 if i%2==0 else .7),.35*(-1)**i)
        if bar>0:
            for i in range(4): add(kick(),t+i*b,.30 if i%2==0 else .16); add(hat(),t+i*b+b/2,.03,.2)
        t+=b*4; bar+=1
    x=np.stack([L,R],1)[:int(SR*T)]; f=np.minimum(np.arange(len(x))/SR/.4,1)*np.minimum((T-np.arange(len(x))/SR)/1.6,1); return x*f[:,None]
def foley(src,d):
    p=subprocess.run(['ffmpeg','-v','error','-ss',str(src),'-t',str(d),'-i','../audit/A.mp4','-af','atempo=0.8','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout; x=np.frombuffer(p,np.float32).astype(float)
    x=sosfilt(butter(4,500,'hp',fs=SR,output='sos'),x); e=np.sqrt(np.convolve(x**2,np.ones(480)/480,'same')); th=np.percentile(e,70)*1.8; g=np.convolve((e>th).astype(float),np.hanning(1400)/700,'same').clip(0,1); return x*g
def master(x):
    x=np.tanh(x*1.6/max(.2,np.abs(x).max())); return x/np.abs(x).max()*.72
if sys.argv[1]=='roller':
    T=float(sys.argv[2]); x=score(T); at=38/24
    for n,s0,k0,cnt,g in (('turn',29.4,43,24,0),('drum',32.6,1,42,1),('press',37.2,2,69,1.3),('click',51.6,26,55,1.3),('open',65.6,24,52,0)):
        if g:
            off=24/24 if n=='drum' else 0; q=foley(s0+(k0-1)/30,min(cnt,60)/30); i=int((at+(off if n=='drum' else 0))*SR); q=q[:len(x)-i]; pk=np.abs(q).max()+1e-6; x[i:i+len(q)]+=(q/pk*.42*g)[:,None]
        at+=0 if n=='turn' else (66/24 if n=='drum' else cnt/24)
else: x=score(float(sys.argv[2]))
sf.write(f'out/{sys.argv[1]}.wav',master(x),SR)
