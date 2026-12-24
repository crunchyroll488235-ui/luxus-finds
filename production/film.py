import sys,subprocess,os
exec(open('comp.py').read())
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1); FPS=24
eo=lambda t:1-(1-np.clip(t,0,1))**3
eio=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1))
back=lambda t:(lambda t:1+2.2*(t-1)**3+1.2*(t-1)**2)(np.clip(t,0,1))
rgb=lambda h:HEX(C[h])[::-1]
def bloom(img,p,cx,cy,layer):
    """five logo petals open from (cx,cy) until they cover the frame"""
    H,W=img.shape[:2]; m=np.zeros((H,W),np.uint8); far=math.hypot(max(cx,W-cx),max(cy,H-cy))
    for i,q in enumerate(PET):
        t=np.clip(p*1.3-i*.06,0,1); z=(eo(t/.5)*.22*H+max(0,t-.45)**2/.3025*far*5.2)/1024
        if z>0: fill(m,place(q,cx,cy,z,(1-t)*(24 if i%2 else -24)),255)
    if p>=.98: m[:]=255
    m=m.astype(np.float32)[...,None]/255; return img*(1-m)+layer*m
_txt={}
def text(img,s,font,size,x,y,col,p=1.,align='l',track=0):
    if p<=0: return img
    k=(s,font,size,col,track)
    if k not in _txt:
        f=ImageFont.truetype(f'ttf/{font}.ttf',size)
        if font=='mo': f.set_variation_by_axes([500])
        w=int(sum(f.getlength(c)+track for c in s) if track else f.getlength(s))+size; im=Image.new('L',(w,int(size*1.5)),0); d=ImageDraw.Draw(im)
        if track:
            cx=size//4
            for c in s: d.text((cx,int(size*.1)),c,font=f,fill=255); cx+=f.getlength(c)+track
        else: d.text((size//4,int(size*.1)),s,font=f,fill=255)
        _txt[k]=np.asarray(im).astype(np.float32)/255
    a=_txt[k]; h,w=a.shape; x=int(x-size//4-(0 if align=='l' else (w-size)/2 if align=='c' else w-size)); o=int((1-eo(p))*h*.95); b=np.zeros_like(a); b[o:]=a[:h-o] if o else a
    H,W=img.shape[:2]; x0,x1,y0,y1=max(0,x),min(W,x+w),max(0,int(y)),min(H,int(y)+h)
    if x1<=x0 or y1<=y0: return img
    b=b[y0-int(y):y1-int(y),x0-x:x1-x,None]; img[y0:y1,x0:x1]=img[y0:y1,x0:x1]*(1-b)+np.array(rgb(col),np.float32)*b; return img
_im={}
def cut(n):
    if n not in _im: _im[n]=cv2.imread(n,-1)
    return _im[n]
def put(bg,n,cx,cy,w,deg=0,sh=.4,sq=1.):
    im=cut(n); h0,w0=im.shape[:2]; z=w/w0; r=math.radians(deg); c,s=math.cos(r)*z,math.sin(r)*z
    M=np.float32([[c*sq,-s,cx-c*sq*w0/2+s*h0/2],[s*sq,c,cy-s*sq*w0/2-c*h0/2]]); return over(bg,im,lambda x,S:cv2.warpAffine(x,M,S,flags=cv2.INTER_AREA if z<.6 else cv2.INTER_LINEAR),w,sh)
def over(bg,im,warp,w,sh):
    H,W=bg.shape[:2]; pm=im[...,:3].astype(np.float32)*(im[...,3:]/255.) if im.shape[2]==4 else im.astype(np.float32); a=im[...,3].astype(np.float32)/255 if im.shape[2]==4 else np.ones(im.shape[:2],np.float32)
    pm,a=warp(pm,(W,H)),warp(a,(W,H)); q=8; d=cv2.GaussianBlur(cv2.resize(a,(W//q,H//q)),(0,0),w*.055/q); d=cv2.warpAffine(d,np.float32([[1,0,w*.03/q],[0,1,w*.07/q]]),(W//q,H//q)); d=cv2.resize(d,(W,H))[...,None]
    bg=bg*(1-sh*d); return bg*(1-a[...,None])+pm
def box(bg,cx,cy,w,rx,ry,sh=.45):
    im=cut('box_front.png'); h0,w0=im.shape[:2]; h=w*h0/w0; D=w*.26; f=w*3.2
    def P(x,y,z):
        y,z=y*math.cos(rx)-z*math.sin(rx),y*math.sin(rx)+z*math.cos(rx); x,z=x*math.cos(ry)+z*math.sin(ry),-x*math.sin(ry)+z*math.cos(ry); k=f/(f+z); return [cx+x*k,cy+y*k]
    a,b=w/2,h/2; F=[P(-a,-b,0),P(a,-b,0),P(a,b,0),P(-a,b,0)]; B=[P(-a,-b,D),P(a,-b,D),P(a,b,D),P(-a,b,D)]
    H,W=bg.shape[:2]; m=np.zeros((H,W),np.uint8); fill(m,cv2.convexHull(np.float32(F+B))[:,0],255); q=8; d=cv2.GaussianBlur(cv2.resize(m,(W//q,H//q)).astype(np.float32)/255,(0,0),w*.06/q); d=cv2.warpAffine(d,np.float32([[1,0,w*.04/q],[0,1,w*.11/q]]),(W//q,H//q)); bg=(bg*(1-sh*cv2.resize(d,(W,H))[...,None])).clip(0,255).astype(np.uint8)
    n=lambda p,q,r:(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
    for (i,j),col in (((0,1),(212,222,228)),((1,2),(168,180,190)),((2,3),(150,162,172)),((3,0),(186,197,206))):
        s=[F[j],F[i],B[i],B[j]]
        if n(*s[:3])>0: fill(bg,np.float32(s),col)
    M=cv2.getPerspectiveTransform(np.float32([[0,0],[w0,0],[w0,h0],[0,h0]]),np.float32(F)); fr=cv2.warpPerspective(im,M,(W,H),flags=cv2.INTER_AREA); m=np.zeros((H,W),np.uint8); fill(m,np.float32(F),255); m=m[...,None].astype(np.float32)/255
    return bg*(1-m)+fr*m
def lid(k,S=None):
    """real footage of the kit box opening"""
    f=grade(cv2.imread(f'shots_b/lid/{k:03d}.png').astype(np.float32)); return f
class L: pass
def layout(kind):
    l=L(); l.kind=kind
    if kind=='desk': l.W,l.H,l.k,l.y,l.ox,l.gx=1920,1080,1.24,.55,0,.25
    elif kind=='phone': l.W,l.H,l.k,l.y,l.ox,l.gx=900,1600,1.25,.60,0,.5
    else: l.W,l.H,l.k,l.y,l.ox,l.gx=1080,1350,1.5,.60,0,.5
    return l
SH={'turn':(1.,530),'drum':(.86,530),'press':(1.,470),'click':(1.,560),'open':(1.,570)}
def hands(bg,l,n,k,p):
    z,cy=SH[n]; s=l.k*z; cy-={'drum':70,'click':95}.get(n,0) if l.kind=='pdp' else 0; lift=(1-eo(p))*70*s
    return comp(bg,n,k,s,l.ox,l.y*l.H-cy*s+lift)
def seq(a,b,rep=1,pp=False):
    r=[k for k in range(a,b+1) for _ in range(rep)]; return r+r[::-1] if pp else r
def roller(l,segs):
    n=[len(s['f']) for s in segs]; T=sum(n)
    def fr(i):
        a=0
        for j,s in enumerate(segs):
            if i<a+n[j]: break
            a+=n[j]
        u=i-a; nx=segs[(j+1)%len(segs)]; BL=16; left=n[j]-u; g=ground(l.W,l.H,s['g'],i/FPS,l.gx,l.y,1.15 if l.kind=='desk' else 1.0)
        if left<=8 and nx['g']!=s['g'] and not(j==len(segs)-1 and s.get('end')): g=bloom(g,(8-left+1)/BL,l.gx*l.W,l.y*l.H,ground(l.W,l.H,nx['g'],i/FPS,l.gx,l.y,1.15 if l.kind=='desk' else 1.0))
        pv=segs[j-1]
        if u<8 and pv['g']!=s['g'] and not(j==0 and l.kind=='pdp'): g=bloom(ground(l.W,l.H,pv['g'],i/FPS,l.gx,l.y,1.15 if l.kind=='desk' else 1.0),(u+9)/BL,l.gx*l.W,l.y*l.H,g)
        im=s['draw'](g,u,left) if 'draw' in s else hands(g,l,s['n'][u] if isinstance(s['n'],list) else s['n'],s['f'][u],1 if s.get('cont') else (u+3)/12)
        if l.kind=='pdp':
            for t in s.get('t',[]): 
                p=min((u-t.get('at',4))/12,1) if left>6 or s.get('end') or s.get('hold') else left/6
                im=text(im,t['s'],t['f'],t['z'],t.get('x',90),t['y'],t['c'],p,t.get('a','l'),t.get('tr',0))
        return im
    return T,fr
def mark(im,cx,cy,z,p,col):
    lay=im.clip(0,255).astype(np.uint8); o=lay.copy()
    for i,q in enumerate(PET):
        t=back(np.clip(p*1.5-i*.1,0,1)); 
        if t>0: fill(o,place(q,cx,cy,z*t,(1-t)*30*(1 if i%2 else -1)),rgb(col))
    if p>.55:
        w=max(1,round(z*9)); 
        for i,q in enumerate(PET):
            m=np.zeros(im.shape[:2],np.uint8)
            for j,r in enumerate(PET):
                if j!=i: fill(m,place(r,cx,cy,z*.985),255)
            ln=np.zeros_like(m); cv2.polylines(ln,[np.round(place(q,cx,cy,z)*16).astype(np.int32)],True,255,w,cv2.LINE_AA,4); a=(cv2.bitwise_and(ln,m).astype(np.float32)/255*np.clip((p-.55)/.3,0,1))[...,None]; o=o*(1-a)+lay*a
    return np.asarray(o,np.float32)
def target(name):
    f,kind=name.split('-'); l=layout(kind); W,H=l.W,l.H
    if f=='roller' and kind!='pdp':
        return (l,)+roller(l,[dict(g='copper',f=seq(43,54,2)+seq(1,42),n=['turn']*24+['drum']*42),dict(g='violet',f=seq(2,60),n='press'),dict(g='putty',f=seq(26,38,2,True),n='open')])
    if f=='roller':
        def title(g,u,left): 
            g=mark(g,W/2,H*.40,.40,u/20,'putty'); return g
        def end(g,u,left): return put(mark(g,W/2,H*.29,.36,u/18,'violet'),'c_roller.png',W/2,H*.69+(1-eo(u/16))*260,660,0)
        it=lambda s,y,c,z=150,**k:dict(s=s,f='it',z=z,y=y,c=c,**k); mo=lambda s,y,c,**k:dict(s=s,f='mo',z=34,y=y,c=c,**{'at':9,**k})
        return (l,)+roller(l,[
          dict(g='violet',f=[0]*38,draw=title,t=[it('Meet the roller',H*.70,'white',124,x=W/2,a='c',at=12)]),
          dict(g='copper',f=seq(43,54,2)+seq(1,42),n=['turn']*24+['drum']*42,t=[it('Roll.',60,'black',210),mo('Bristles that work both ways',322,'black')]),
          dict(g='violet',f=seq(2,60)+[60]*10,n='press',t=[it('Open.',60,'white',210),mo('One button lifts the lid',322,'white')]),
          dict(g='putty',f=seq(26,66)+[66]*14,n='click',t=[it('Click.',60,'violet',210),mo('The handle travels inside, then snaps on',322,'violet')]),
          dict(g='black',f=seq(26,38,2,True),n='open',t=[it('Empty.',60,'copper',210),mo('No sticky sheets. No refills.',322,'copper')]),
          dict(g='putty',f=[0]*70,draw=end,end=True,t=[it('Less fur. More cuddles.',H*.055,'violet',112,x=W/2,a='c',at=10)])])
    # box film
    l.gx=.72 if kind=='desk' else .5; cx,cy=((.72*W,.53*H) if kind=='desk' else (.5*W,.60*H)); bw=680 if kind=='desk' else W*.74
    def b1(g,u,left): 
        t=u/46; e=back(min(1,(u+5)/22)); return box(g,cx,cy+(1-e)*H*.5,bw,-.34+.24*eio(t),.5-.62*eio(t))
    def b2(g,u,left):
        k=int(np.interp(u,[0,18,52,72],[7,17,24,27])); f=lid(k); z={'desk':1.25,'phone':1.62}.get(kind,W/720)*(1+.0009*u); oy=cy-300*z if kind=='desk' else min(0,cy-1280*.33*z)
        lay=cv2.warpAffine(f,np.float32([[z,0,cx-(372 if kind=='phone' else 360)*z],[0,z,oy]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        if kind=='phone':
            oy=.47*H-215*z; lay=cv2.warpAffine(f,np.float32([[z,0,cx-372*z],[0,z,oy]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); fd=np.clip((np.arange(H)-oy-10)/210,0,1)[:,None,None]; lay=lay*fd+np.array(rgb('black'),np.float32)*(1-fd)
        if kind!='desk':
            return bloom(g,min(1,(u+6)/26),cx,cy,lay)
        m=np.zeros((H,W),np.uint8); q=back((u+3)/20)
        for i,p in enumerate(PET): fill(m,place(p,cx,cy,1.36*q,(1-min(1,q))*20*(1 if i%2 else -1)),255)
        a=m[...,None].astype(np.float32)/255; return g*(1-a)+lay*a
    def b3(g,u,left):
        s=W/1080 if kind!='desk' else .92; r=lambda d:(1-back((u-d)/20))*H*.75
        g=put(g,'c_roller.png',cx-150*s,cy-60*s+r(0),620*s,-14); g=put(g,'c_glove.png',cx+285*s,cy-40*s+r(5),330*s,14); return put(g,'c_detailer.png',cx+90*s,cy+300*s+r(10),470*s,-6)
    it=lambda s,y,c,z=112,**k:dict(s=s,f='it',z=z,y=y,c=c,x=W/2,a='c',**k)
    if kind!='pdp': return (l,)+roller(l,[dict(g='violet',f=[0]*50,draw=b1),dict(g='black',f=[0]*66,draw=b2),dict(g='copper',f=[0]*62,draw=b3)])
    def end(g,u,left): return box(mark(g,W/2,H*.2,.0001,0,'violet'),cx,H*.62,bw,-.1,-.12+.1*eio(u/70))
    return (l,)+roller(l,[
      dict(g='violet',f=[0]*52,draw=b1,t=[it('The Pet Hair Control Kit',90,'white',104)]),
      dict(g='black',f=[0]*72,draw=b2,t=[]),
      dict(g='copper',f=[0]*70,draw=b3,t=[it('One box. Three jobs.',90,'black',116),dict(s='Roller, detailer and grooming glove',f='mo',z=34,y=240,c='black',x=W/2,a='c',at=10)]),
      dict(g='putty',f=[0]*66,draw=end,end=True,t=[it('Less fur. More cuddles.',90,'violet',116)])])
if __name__=='__main__':
    nm,i,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); l,T,fr=target(nm)
    if n==0:
        ks=np.linspace(0,T-1,i).astype(int); print(nm,T,round(T/FPS,2)); cv2.imwrite(f'out/{nm}.jpg',np.hstack([cv2.resize(fr(int(k)),None,fx=300/l.H,fy=300/l.H,interpolation=cv2.INTER_AREA) for k in ks]).clip(0,255).astype(np.uint8)); sys.exit()
    a,b=T*i//n,T*(i+1)//n; o=f'out/{nm}_{i}.mkv'
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{l.W}x{l.H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','ultrafast','-crf','6','-pix_fmt','yuv420p','-threads','1',o],stdin=subprocess.PIPE)
    for k in range(a,b): p.stdin.write(fr(k).clip(0,255).astype(np.uint8).tobytes())
    p.stdin.close(); p.wait()
