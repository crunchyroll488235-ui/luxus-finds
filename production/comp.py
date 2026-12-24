import cv2,numpy as np,glob,math
HEX=lambda h:tuple(int(h[i:i+2],16) for i in (1,3,5))
C=dict(putty='#ded4ca',violet='#4b2a86',black='#17181a',copper='#dda067',orchid='#cd62df',white='#fbf9f7')
TINT=dict(putty=['#d0c3b6','#e8e0d8'],violet=['#5a369c','#3f2174'],black=['#222327','#2b2426'],copper=['#d29155','#e6b07d'],white=['#efe9e2','#ffffff'])
PW="M198 255C310 270 415 355 475 451C515 517 552 610 552 640C540 655 527 662 512 669C480 687 430 697 385 696C235 696 141 590 141 465C141 390 160 320 192 260Q195 255 198 255Z"
PL="M277 940C250 885 236 830 236 790C236 660 375 568 520 568C541 625 552 670 552 715C552 855 450 946 335 946Q300 946 277 940Z"
PB="M511 406C535 422 582 500 582 567C582 625 550 655 512 669C474 655 440 625 440 567C440 500 486 422 511 406Z"
import re
def poly(d,mx=None):
    out=[];cur=None
    for c,args in re.findall(r'([MCQZ])([^MCQZ]*)',d):
        v=[float(x) for x in args.split()]
        if c=='M': cur=np.array(v); out.append(cur[None])
        for j in range(0,len(v),6) if c=='C' else ():
            p=[cur]+[np.array(v[j+k:j+k+2]) for k in (0,2,4)]; t=np.linspace(0,1,40)[1:,None]; out.append((1-t)**3*p[0]+3*(1-t)**2*t*p[1]+3*(1-t)*t*t*p[2]+t**3*p[3]); cur=p[3]
        if c=='Q':
            p=[cur,np.array(v[:2]),np.array(v[2:4])]; t=np.linspace(0,1,14)[1:,None]; out.append((1-t)**2*p[0]+2*(1-t)*t*p[1]+t*t*p[2]); cur=p[2]
    q=np.vstack(out)
    if mx is not None: q=q*[-1,1]+[mx,0]
    return q
PET=[poly(PB),poly(PW),poly(PW,1021),poly(PL),poly(PL,1025)]
def place(p,cx,cy,z,deg=0,piv=(512,640)):
    r=math.radians(deg); q=(p-piv)*z; return np.stack([q[:,0]*math.cos(r)-q[:,1]*math.sin(r)+cx,q[:,0]*math.sin(r)+q[:,1]*math.cos(r)+cy],1)
def fill(img,p,col): cv2.fillPoly(img,[np.round(p*16).astype(np.int32)],col,cv2.LINE_AA,4)
def ground(W,H,col,t,cx=.5,cy=.5,k=1.9):
    a=np.full((H,W,3),HEX(C[col])[::-1],np.uint8); z=k*max(W,H)/1024
    for i,p in enumerate(PET[1:]): fill(a,place(p,W*cx,H*cy,z,math.sin(t*.5+i)*3+(i-1.5)*1.2),HEX(TINT[col][i%2])[::-1])
    return a.astype(np.float32)
def grade(f):
    f=f/255.; g=f.mean(2,keepdims=True); f=g+(f-g)*1.04; f=f*np.array([1.05,1.0,.985],np.float32)
    f=np.clip(f,0,1); f=np.interp(f,[0,.15,.5,.82,1],[0,.10,.52,.91,1]).astype(np.float32); return f*255
def shot(n,k):
    f=cv2.imread(f'shots/{n}/{k:03d}.png'); a=cv2.imread(f'shots/{n}/{k:03d}_m.png',0)
    return grade(f.astype(np.float32)),np.clip((a.astype(np.float32)/255-.12)/.76,0,1)
def comp(bg,n,i,s,ox,oy,sh=.42):
    H,W=bg.shape[:2]; f,a=shot(n,i); M=np.float32([[s,0,ox],[0,s,oy]])
    f=cv2.warpAffine(f,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); a=cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_LINEAR)
    f=np.clip(f+.55*(f-cv2.GaussianBlur(f,(0,0),1.6)),0,255)
    q=8; d=cv2.resize(a,(W//q,H//q)); d=cv2.GaussianBlur(d,(0,0),60*s/q/1.5); d=cv2.warpAffine(d,np.float32([[1,0,34*s/q],[0,1,62*s/q]]),(W//q,H//q)); d=cv2.resize(d,(W,H))[...,None]
    bg=bg*(1-sh*d); a=a[...,None]; return bg*(1-a)+f*a
