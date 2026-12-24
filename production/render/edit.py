"""Joins the rendered shots. edit.py <film> <kind> <mode: clean|captions> <out.mkv or sheet.jpg>"""
import sys,subprocess,os; W0='/path/to/workspace/work'; os.chdir(W0); sys.path.insert(0,W0)
src=open('film.py').read(); exec(src[:src.index("def lid(k")].replace("exec(open('comp.py').read())",open('comp.py').read()))
FIN='/path/to/workspace/cg/fin'; cv2.setNumThreads(2)
FR=dict(r1=36,r2=58,r3=44,r4=28,r5=44,r6=30,k1=40,k2=52,k3=50,k4=26,k5=26,k6=46)
# (shot, how it arrives, overlap in frames)
CUT=dict(roller=[('r1','in',0),('r2','bloom',9),('r3','bloom',9),('r4','cut',0),('r5','bloom',9),('r6','cut',0)], box=[('k1','in',0),('k2','fade',4),('k3','bloom',9),('k4','bloom',8),('k5','bloom',8),('k6','bloom',9)])
SCENE=dict(r1='black',r2='putty',r3='copper',r4='copper',r5='violet',r6='violet',k1='violet',k2='violet',k3='copper',k4='black',k5='violet',k6='putty'); INK=dict(black='white',putty='violet',copper='black',violet='white')
film,kind,mode,dst=sys.argv[1:5]; W,H=(1920,1080) if kind=='wide' else (1080,1920); wide=kind=='wide'
plan=[];t=0
for n,how,ov in CUT[film]: s=t-ov; plan.append((n,how,ov,s,s+FR[n])); t=s+FR[n]
END=52 if mode=='captions' else 0; T=t+END-(10 if END else 0)
CENTRE=dict(r=(.30,.48) if wide else (.5,.66),k=(.72,.50) if wide else (.5,.66))
from functools import lru_cache
@lru_cache(8)
def shot(n,k):
    im=cv2.imread(f'{FIN}/{n}_{kind}_{k:03d}.png'); im=cv2.resize(im,(W,H),interpolation=cv2.INTER_LANCZOS4) if im.shape[1]!=W else im
    f=im.astype(np.float32)
    if n=='r1' and wide: g=np.clip((np.linspace(0,1,W)-.50)/.16,0,1); g=(g*g*(3-2*g))[None,:,None]; f=f*(1-.66*g*np.clip(f/255,0,1)**.5)   # the light falls off where the words sit
    return np.clip(f+.35*(f-cv2.GaussianBlur(f,(0,0),1.1)),0,255)
def picture(i):
    out=None
    for n,how,ov,a,b in plan:
        if not a<=i<b: continue
        im=shot(n,i-a)
        if out is None: out=im.copy(); continue
        p=(i-a+1)/(ov+1); cx,cy=CENTRE[n[0]]
        out=bloom(out,min(1,p*1.0),cx*W,cy*H,im) if how=='bloom' else out*(1-p)+im*p
    return out
WORDS=dict(roller=[('r1','Meet the roller.','Self-cleaning. No sticky sheets.'),('r2','Click.','The handle travels inside, then snaps on.'),('r3','Roll.','Bristles that work both ways.'),('r5','Open.','One button lifts the lid.'),('r6','Empty.','No refills to buy.')],
  box=[('k1','The kit.','Three tools in one box.'),('k2','Open it up.','For the pets who make home feel like home.'),('k3','Three jobs.','Roller, detailer and grooming glove.'),('k4','Corners.','The detailer has teeth all the way round.'),('k5','Cuddles.','The glove lifts loose hair as you pet.'),('k6','All together.','Couches, beds, car seats, carpets, clothes.')])
def captions(im,i):
    A={n:(a,b) for n,_,_,a,b in plan}; L=WORDS[film]
    for j,(n,big,small) in enumerate(L):
        a=A[n][0]+(5 if j else 2); b=A[L[j+1][0]][0]+4 if j+1<len(L) else t-6
        if n=='r3': b=A['r5'][0]+3
        if not a<=i<b: continue
        p=min((i-a)/11,1); q=min((b-i)/6,1); col=INK[SCENE[n]]; x=(1185 if film=='roller' else 110) if wide else 80; y=((330 if n!='k6' else 120) if wide else 150); z=(178 if len(big)<9 else 128) if wide else (190 if len(big)<9 else 138)
        im=text(im,big,'it',z,x,y,col,min(p,q)); im=text(im,small,'mo',33 if wide else 35,x+6,y+z*1.32,col,min(max(0,(i-a-5)/11),q))
    return im
def endcard(u):
    g=ground(W,H,'putty',u/24,.5,.5,1.15); m=W/2; s=1 if wide else 1.05; g=mark(g,m,H*(.36 if wide else .40),.42*s,u/20,'violet'); g=text(g,'Less fur. More cuddles.','it',int(122*(1 if wide else .88)),m,H*(.60 if wide else .55),'violet',(u-9)/12,'c'); return text(g,'Luxus Finds','sb',54,m,H*(.60 if wide else .55)+190,'black',(u-15)/12,'c')
exec(src[src.index('def mark('):src.index('def target(')])
def frame(i):
    im=picture(min(i,t-1)) if i<t else None
    if mode=='captions':
        if im is not None: im=captions(im,i)
        if i>=t-10:
            e=endcard(i-(t-10)); im=e if im is None else bloom(im,(i-(t-10)+1)/11,W/2,H/2,e)
    return im
if dst.endswith('.jpg'):
    ks=[int(x) for x in np.linspace(3,T-2,int(sys.argv[5]))]; R=[cv2.resize(frame(k),None,fx=360/W if wide else 200/W,fy=360/W if wide else 200/W,interpolation=cv2.INTER_AREA) for k in ks]; cv2.imwrite(dst,np.hstack(R).clip(0,255).astype(np.uint8)); print(film,kind,T,round(T/24,2),[(n,round(a/24,2)) for n,_,_,a,_ in plan]); sys.exit()
i0,n=int(sys.argv[5]),int(sys.argv[6]); p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-c:v','libx264','-preset','ultrafast','-crf','5','-pix_fmt','yuv420p','-threads','1',dst.replace('.mkv',f'_{i0}.mkv')],stdin=subprocess.PIPE)
for k in range(T*i0//n,T*(i0+1)//n): p.stdin.write(frame(k).clip(0,255).astype(np.uint8).tobytes())
p.stdin.close(); p.wait()
