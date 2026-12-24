exec(open('comp.py').read()); import sys
O='/home/user/luxus-finds/public/img/'; os_=__import__('os'); os_.makedirs(O+'seq',exist_ok=True); os_.makedirs(O+'seq-s',exist_ok=True)
wq=lambda q:[cv2.IMWRITE_WEBP_QUALITY,q]
def big(n,k,col,name,cy,s=2.):
    cv2.imwrite(O+name,comp(ground(1440,1440,col,1.),n,k,s,0,720-cy*s).clip(0,255).astype(np.uint8),wq(84))
big('press',59,'violet','roller-open.webp',470); big('turn',50,'violet','roller-drum.webp',520); big('click',60,'putty','roller-click.webp',560)
def ink(im,cx,cy,r):
    x0,y0=max(0,cx-r),max(0,cy-r); w=im[y0:cy+r,x0:cx+r]; h=cv2.cvtColor(w,cv2.COLOR_BGR2HSV); m=((h[...,0]>8)&(h[...,0]<34)&(h[...,1]>48)&(h[...,2]>70)).astype(np.uint8)
    c,l,s,ce=cv2.connectedComponentsWithStats(m); m=np.isin(l,[i for i in range(1,c) if s[i,4]>20 and abs(ce[i]-[cx-x0,cy-y0]).max()<r*.8]).astype(np.uint8); m=cv2.dilate(m,np.ones((13,13))); im[y0:cy+r,x0:cx+r]=cv2.inpaint(w,m,9,cv2.INPAINT_TELEA); return im
for t,name,p in ((1,'couch',(545,645)),(2,'coat',(588,585)),(3,'carpet',None),(4,'car',None),(5,'bed',(576,576))):
    im=cv2.imread(f't{t}_x4.png'); im=ink(im,*p,110) if p else im; cv2.imwrite(O+f'scene-{name}.webp',im[26:856,26:1126],wq(82))
l=ink(cv2.imread('life_x4.png'),948,1660,150); cv2.imwrite(O+'home.webp',cv2.resize(l,None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA),wq(80))
for a,b,w in (('c_roller','roller',1300),('c_detailer','detailer',1100),('c_glove','glove',760)):
    im=cv2.imread(a+'.png',-1); cv2.imwrite(O+b+'.webp',cv2.resize(im,(w,round(im.shape[0]*w/im.shape[1])),interpolation=cv2.INTER_AREA),wq(86))
f=cv2.imread('box_front.png'); cv2.imwrite(O+'box-front.webp',f[8:-8,8:-8],wq(86))
g=lambda n,x,y,w,h:grade(cv2.imread(n)[y:y+h,x:x+w].astype(np.float32)).clip(0,255).astype(np.uint8)
cv2.imwrite(O+'box-open.webp',g('p11.jpg',300,560,640,640),wq(86)); cv2.imwrite(O+'box-contents.webp',g('p13.jpg',235,330,780,780),wq(84))
# kit group on transparency
W,H=1500,1200; k=np.zeros((H,W,4),np.float32)
def lay(n,cx,cy,w,deg):
    im=cv2.imread(n,-1).astype(np.float32); z=w/im.shape[1]; M=cv2.getRotationMatrix2D((im.shape[1]/2,im.shape[0]/2),-deg,z); M[:,2]+=[cx-im.shape[1]/2,cy-im.shape[0]/2]; pm=im.copy(); pm[...,:3]*=im[...,3:]/255; o=cv2.warpAffine(pm,M,(W,H),flags=cv2.INTER_AREA); a=o[...,3:]/255; k[:]=k*(1-a)+o
lay('c_roller.png',560,500,880,-12); lay('c_glove.png',1190,470,500,13); lay('c_detailer.png',960,900,700,-5)
a=k[...,3:]/255; o=np.where(a>0,k[...,:3]/np.maximum(a,1e-3),0); cv2.imwrite(O+'kit.webp',np.dstack([o,k[...,3]]).clip(0,255).astype(np.uint8),wq(86))
i=0
for n,ks,cy,z in (('drum',range(1,42,3),500,.86),('press',range(2,61,2),450,1.),('open',(26,29,32,35,38),540,1.)):
    for q in ks:
        f,al=shot(n,q); M=np.float32([[z,0,0],[0,z,400-cy*z]]); f=cv2.warpAffine(f*al[...,None],M,(720,900)); al=cv2.warpAffine(al,M,(720,900)); f=np.where(al[...,None]>.004,f/np.maximum(al[...,None],.004),0); im=np.dstack([f,al*255]).clip(0,255).astype(np.uint8)
        cv2.imwrite(O+f'seq/{i:02d}.webp',im,wq(72)); cv2.imwrite(O+f'seq-s/{i:02d}.webp',cv2.resize(im,(440,550),interpolation=cv2.INTER_AREA),wq(66)); i+=1
print('frames',i)
