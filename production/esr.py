import sys,torch,torch.nn as nn,torch.nn.functional as F,numpy as np,cv2
class Net(nn.Module):
    def __init__(s,f=64,n=32,u=4):
        super().__init__(); s.u=u; L=[nn.Conv2d(3,f,3,1,1),nn.PReLU(f)]
        for _ in range(n): L+=[nn.Conv2d(f,f,3,1,1),nn.PReLU(f)]
        L.append(nn.Conv2d(f,3*u*u,3,1,1)); s.body=nn.ModuleList(L); s.up=nn.PixelShuffle(u)
    def forward(s,x):
        y=x
        for m in s.body: y=m(y)
        return s.up(y)+F.interpolate(x,scale_factor=s.u,mode='nearest')
def load(dn=.5,base='../models/'):
    a=torch.load(base+'esr.pth',map_location='cpu',weights_only=True)['params'];b=torch.load(base+'esrw.pth',map_location='cpu',weights_only=True)['params']
    n=Net(); n.load_state_dict({k:a[k]*dn+b[k]*(1-dn) for k in a}); return n.eval()
def up(net,bgr,tile=0):
    x=torch.from_numpy(cv2.cvtColor(bgr,cv2.COLOR_BGR2RGB).astype(np.float32)/255).permute(2,0,1)[None]
    with torch.inference_mode(): y=net(x)[0].clamp(0,1).permute(1,2,0).numpy()
    return cv2.cvtColor((y*255+.5).astype(np.uint8),cv2.COLOR_RGB2BGR)
if __name__=='__main__':
    torch.set_num_threads(int(sys.argv[1])); dn=float(sys.argv[2]); net=load(dn)
    import time
    for f in sys.argv[3:]:
        t=time.time(); im=cv2.imread(f); cv2.imwrite(f.rsplit('.',1)[0]+'_x4.png',up(net,im)); print(f,im.shape,round(time.time()-t,1),flush=True)
