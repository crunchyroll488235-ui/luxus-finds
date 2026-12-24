import sys,cv2,numpy as np
sys.argv=['x','../models/isnet-general-use.onnx','','','2']
exec(open('matte.py').read().split("if __name__")[0])
def solid(a,t=.5):
    c,_=cv2.findContours((a>t).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); m=np.zeros(a.shape,np.uint8)
    cv2.drawContours(m,[max(c,key=cv2.contourArea)],-1,1,-1); return m
def save(name,im,m,w,er=2):
    k=max(1,round(im.shape[1]/900)); m=cv2.erode(m.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*er*k+1,)*2))
    a=cv2.GaussianBlur(m.astype(np.float32),(0,0),k*.8); ys,xs=np.where(a>.02); im,a=[z[ys.min():ys.max()+1,xs.min():xs.max()+1] for z in (im,a)]
    h=round(im.shape[0]*w/im.shape[1]); o=np.dstack([cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA),(cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA)*255).astype(np.uint8)]); cv2.imwrite(name,o); print(name,o.shape)
r=cv2.imread('roller_src_x4.png'); m=solid(matte(r))
# drop neighbours that intrude into the roller crop: keep x-range of handle below the head
h,w=m.shape; m[int(.47*h):,:int(.405*w)]=0; m[int(.47*h):,int(.585*w):]=0; save('c_roller.png',r,solid(m.astype(float)),1500)
d=cv2.imread('det_src_x4.png'); m=solid(matte(d)); g=cv2.cvtColor(d,cv2.COLOR_BGR2GRAY)
n,l,s,_=cv2.connectedComponentsWithStats(((g>235)&(m>0)).astype(np.uint8)); j=1+np.argmax(s[1:,4]); hole=cv2.dilate((l==j).astype(np.uint8),np.ones((9,9)),iterations=1); print('hole',s[j]); m=m*(1-hole); save('c_detailer.png',d,m,1200)
v=cv2.imread('glove_src_x4.png'); a=matte(v); H,W=a.shape; sc=W/262
poly=(np.array([[0,0],[8,60],[9,82],[20,115],[30,165],[0,175]])*sc).astype(np.int32); t=(a>.5).astype(np.uint8); cv2.fillPoly(t,[poly],0); save('c_glove.png',v,solid(t.astype(float)),760)
for k in (11,12,13):
    p=cv2.imread(f'p{k}.jpg'); m=solid(matte(p)); save(f'c_p{k}.png',p,m,900)
# wordmark
import potrace
A=cv2.imread('../audit/raw-001.png',0); n,l,s,c=cv2.connectedComponentsWithStats((A>127).astype(np.uint8))
ids=[i for i in range(1,n) if s[i,4]>200 and s[i,1]<215]; print('letters',len(ids))
M=np.isin(l,ids); M=cv2.dilate(M.astype(np.uint8),np.ones((3,3)))*A; B=cv2.resize(M,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC)>127
out=[]
for cu in potrace.Bitmap(B).trace(turdsize=20,alphamax=1.0,opttolerance=.4):
    f=lambda p:f'{p.x/4:.1f} {p.y/4:.1f}'; q='M'+f(cu.start_point)
    for g in cu.segments: q+=('L'+f(g.c)+'L'+f(g.end_point)) if g.is_corner else ('C'+f(g.c1)+' '+f(g.c2)+' '+f(g.end_point))
    out.append(q+'Z')
open('word.txt','w').write(''.join(out)); print('word path',len(''.join(out)))
