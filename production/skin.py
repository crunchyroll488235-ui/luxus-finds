import cv2,numpy as np,glob
X=[];Y=[]
rng=np.random.default_rng(0)
for n in ['press','drum','click','open','turn']:
    for f in sorted(glob.glob(f'shots/{n}/???.png'))[::4]:
        im=cv2.GaussianBlur(cv2.imread(f),(0,0),1.5); lab=cv2.cvtColor(im.astype(np.float32)/255,cv2.COLOR_BGR2Lab); a=cv2.imread(f[:-4]+'_a.png',0)
        s=(a>240)&(lab[...,1]>11)&(lab[...,2]>8); w=(a<5)&(lab[...,1]<9)&(lab[...,2]>6)
        for m,y in ((s,1),(w,0)):
            p=lab[m]; 
            if len(p)>300: p=p[rng.choice(len(p),300,False)]; X.append(p); Y.append(np.full(300,y))
X=np.vstack(X);Y=np.hstack(Y); print(len(X))
for y in (0,1): print(y,X[Y==y].mean(0).round(1),X[Y==y].std(0).round(1))
F=lambda x:np.concatenate([x/20,x**2/400,x[:,:1]*x[:,1:]/400,np.ones((len(x),1),x.dtype)],1)
A=F(X); w=np.zeros(A.shape[1])
for _ in range(4000):
    p=1/(1+np.exp(-A@w)); w-=.4*(A.T@(p-Y)/len(Y)+1e-4*w)
print('acc',((A@w>0)==Y).mean()); np.save('skin.npy',w)
