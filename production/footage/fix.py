import cv2,numpy as np,potrace
A=cv2.imread('../audit/raw-001.png',0); n,l,s,c=cv2.connectedComponentsWithStats((A>127).astype(np.uint8))
M=np.isin(l,[i for i in range(1,n) if s[i,4]>200 and s[i,1]<215]).astype(np.uint8)*255
B=cv2.GaussianBlur(cv2.resize(M,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC),(0,0),4)>127
out=''
for cu in potrace.Bitmap(~B).trace(turdsize=60,alphamax=1.1,opticurve=True,opttolerance=1.2):
    f=lambda p:f'{p.x/4:.0f} {p.y/4:.0f}' if 0 else f'{round(p.x/4,1):g} {round(p.y/4,1):g}'
    q='M'+f(cu.start_point)
    for g in cu.segments: q+=('L'+f(g.c)+'L'+f(g.end_point)) if g.is_corner else ('C'+f(g.c1)+' '+f(g.c2)+' '+f(g.end_point))
    out+=q+'Z'
open('word.txt','w').write(out); print('word',len(out))
p=cv2.imread('c_p12.png',-1); a=(p[...,3]>128).astype(np.uint8); c=max(cv2.findContours(a,0,2)[0],key=cv2.contourArea); h=cv2.convexHull(c)
for e in np.linspace(.01,.1,40):
    q=cv2.approxPolyDP(h,e*cv2.arcLength(h,True),True)
    if len(q)==4: break
q=q[:,0].astype(np.float32); o=q[np.argsort(q.sum(1))]; tl,br=o[0],o[3]; tr,bl=sorted(o[1:3],key=lambda z:-z[0]); print(tl,tr,br,bl)
W,H=1200,1150; m=cv2.getPerspectiveTransform(np.float32([tl,tr,br,bl]),np.float32([[0,0],[W,0],[W,H],[0,H]]))
src=cv2.imread('p12.jpg'); 
# map cut coordinates back to the photo for a sharper warp
full=cv2.imread('c_p12.png',-1); b=cv2.warpPerspective(full[...,:3],m,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
f=b.astype(np.float32); g=cv2.cvtColor(b,cv2.COLOR_BGR2GRAY).astype(np.float32); hs=cv2.cvtColor(b,cv2.COLOR_BGR2HSV); ok=((hs[...,1]<45)&(g>150)).astype(np.float32); ok=cv2.erode(ok,np.ones((15,15))); L=cv2.GaussianBlur(g*ok,(0,0),90)/(cv2.GaussianBlur(ok,(0,0),90)+1e-4); f*=(1+.8*(np.median(L)/L-1))[...,None]
f=np.clip((f-128)*1.12+134,0,255); cv2.imwrite('box_front.png',f.astype(np.uint8))
