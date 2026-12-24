import sys,numpy as np,cv2,onnxruntime as ort
so=ort.SessionOptions(); so.intra_op_num_threads=int(sys.argv[4]) if len(sys.argv)>4 else 4
S=ort.InferenceSession(sys.argv[1],so,providers=['CPUExecutionProvider'])
def matte(bgr,size=1024):
    x=cv2.cvtColor(cv2.resize(bgr,(size,size),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB).astype(np.float32)/255
    x=(x-.5) if size==1024 else (x-np.array([.485,.456,.406],np.float32))/np.array([.229,.224,.225],np.float32)
    y=S.run(None,{S.get_inputs()[0].name:x.transpose(2,0,1)[None].astype(np.float32)})[0][0,0]
    y=(y-y.min())/(y.max()-y.min()+1e-6); return cv2.resize(y,(bgr.shape[1],bgr.shape[0]),interpolation=cv2.INTER_CUBIC).clip(0,1)
if __name__=='__main__':
    im=cv2.imread(sys.argv[2]); a=matte(im,1024 if 'isnet' in sys.argv[1] else 320)
    bg=np.full_like(im,(134,42,75)); cv2.imwrite(sys.argv[3],(im*a[...,None]+bg*(1-a[...,None])).astype(np.uint8))
