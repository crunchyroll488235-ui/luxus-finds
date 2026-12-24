import sys; sys.path.insert(0,'/path/to/workspace/cg'); from prod import *
io=lambda t,a=0,b=1:(lambda u:u*u*u*(u*(6*u-15)+10))(min(1,max(0,(t-a)/(b-a))))
out=lambda t,a=0,b=1:1-(1-min(1,max(0,(t-a)/(b-a))))**3
def spring(t,a,b,k=1.6):
    u=min(1,max(0,(t-a)/(b-a))); return 1-math.exp(-6*u)*math.cos(k*2*math.pi*u) if u<1 else 1
mix=lambda a,b,t:a+(b-a)*t
import re
PW="M198 255C310 270 415 355 475 451C515 517 552 610 552 640C540 655 527 662 512 669C480 687 430 697 385 696C235 696 141 590 141 465C141 390 160 320 192 260Q195 255 198 255Z"
PL="M277 940C250 885 236 830 236 790C236 660 375 568 520 568C541 625 552 670 552 715C552 855 450 946 335 946Q300 946 277 940Z"
PB="M511 406C535 422 582 500 582 567C582 625 550 655 512 669C474 655 440 625 440 567C440 500 486 422 511 406Z"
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
def petals(col,y,scale,z,x=0,rough=.5,parent=None,depth=.5):
    """the logo as a sculpted set wall"""
    R=empty('SET',(x,y,z),parent); m=mat('set',col,rough,spec=.35); k=scale/1024
    for i,p in enumerate(PET): o=curve('pet',[np.stack([(p[:,0]-512)*k,-(p[:,1]-620)*k],1)],depth/2,.10,m,R,4); o.rotation_euler=(math.pi/2,0,0); o.location=(0,-.22*i*(1 if i else 6),0)
    return R
TONE=dict(copper=('#d8995d','#df a468'.replace(' ','')),violet=('#40286f','#4a2f80'),black=('#141517','#1d1d20'),putty=('#d9cec3','#e4dad0'))
def stage(t,z,y=16,pet=None,rough=.5,pz=None,px=0):
    sweep(TONE[t][0],y=y,r=7,z=z,rough=rough); world(.42 if t!='black' else .07,dict(violet=(.86,.80,1),copper=(1,.92,.84),putty=(1,.98,.96),black=(.9,.9,1))[t])
    if t!='black': area((0,y-9,z+17),(0,y,z+6),13,dict(violet=7600,copper=5200,putty=2600)[t]*(.42 if KIND=='tall' else 1),(1,.98,.96),5)
    area((-5,-34,9),(0,0,0),17,2600 if t!='black' else 700,(1,1,1),6)
    if pet: petals(TONE[t][1],y-4.5,pet,(z+pet*.42) if pz is None else pz,px)
def studio(k=1,warm=1):
    area((-9,-9,9),(0,0,0),6,2300*k,(1,.965,.92)); area((10,-5,4),(0,0,0),3,1100*k,(.93,.95,1),9); area((0,-3.5,11),(0,0,0),13,1500*k,(1,1,1),2.6); area((0,7,10),(0,0,0),9,900*k)
KIND='wide'
A={}   # name: (frames, build) ; build returns (camera function, objects to key, apply)
def reg(n,frames): return lambda f:A.__setitem__(n,(frames,f)) or f
def stowed(p,u=1):
    h=p['handle']; h.rotation_euler=(0,math.pi/2*u,0); h.location=(4.55*u,-.10*u,-.26*u)

@reg('r1',36)
def r1():
    p=roller(); stage('black',-9,y=20); L=area((-9,-5,5),(0,0,.4),1.4,2100,(1,.93,.84),7); area((3,4,7),(0,0,.5),6,420,(.75,.7,1)); area((6,-10,-3),(0,0,0),5,90); p['root'].rotation_euler=(math.radians(-6),0,math.radians(-14))
    def ap(t): L.location=(mix(-9,4.5,io(t,0,.95)),-5.5,5.2); L.rotation_euler=(Vector((mix(-2.5,1.5,t),0,.4))-L.location).to_track_quat('-Z','Y').to_euler()
    return (lambda t:dict(loc=(mix(-1.9,.9,io(t)),mix(-9.4,-10.6,t),mix(2.0,1.2,t)),to=(mix(-1.0,.10,io(t)),-1.0,mix(.25,.02,t)),lens=74,f=1.4,focus=(mix(-.6,0,io(t)),-1.2,.1))),[L],ap
@reg('r2',58)
def r2():
    p=roller(); stage('putty',-7.2,pet=17,pz=-.5); studio(.85); h,l=p['handle'],p['lid']
    def ap(t):
        o=1-io(t,.38,.60); l.rotation_euler=(math.radians(-138)*o,0,0); a=io(t,.06,.34); b=io(t,.34,.60); s=spring(t,.60,.80,1.2) if t>.60 else 0
        h.location=(mix(4.55,2.9,a)*(1-b),mix(-.10,-2.6,a)*(1-b),mix(mix(-.26,-.9,a),-1.5,b)*(1-s)); h.rotation_euler=(0,math.pi/2*(1-b),2*math.pi*0)
        p['root'].rotation_euler=(0,0,mix(-.30,.34,io(t))); p['root'].location=(0,0,.07*math.exp(-((t-.70)/.045)**2))
    return (lambda t:dict(loc=(mix(2.5,-1.5,t),mix(-25,-27.5,io(t)),mix(3.4,1.6,t)),to=(0,0,mix(.35,-2.0,io(t,.3,.9))),lens=mix(74,66,io(t)),f=3)),[h,l,p['root']],ap
@reg('r3',44)
def r3():
    p=roller(); stage('copper',-7.2,pet=17,pz=-.5); studio(.9); q=p['root']
    def ap(t): q.rotation_euler=(math.radians(mix(0,-16,io(t))),math.radians(mix(-10,6,t)),math.radians(mix(18,196,io(t,.02,.86)))); p['drum'].rotation_euler=(math.radians(70*math.sin(t*9)),0,0)
    return (lambda t:dict(loc=(0,mix(-26.5,-23,t),mix(1.0,3.2,t)),to=(0,0,mix(-2.0,-1.3,t)),lens=70,f=3)),[q,p['drum']],ap
@reg('r4',28)
def r4():
    p=roller(); stage('copper',-9,y=20); studio(.8); area((-6,-9,2),(0,0,0),1.2,500,(1,.95,.88),6); q=p['root']; q.rotation_euler=(math.radians(-14),0,math.radians(180-24))
    def ap(t): p['drum'].rotation_euler=(math.radians(20+78*math.sin(t*math.pi*2.1)),0,0)
    return (lambda t:dict(loc=(mix(4.2,1.0,t),-9.6,mix(3.4,2.6,t)),to=(mix(.9,-.7,t),-.9,.25),lens=62,f=1.6,focus=(mix(.9,-.7,t),-1.1,.35))),[p['drum']],ap
@reg('r5',44)
def r5():
    p=roller(); stage('violet',-7.2,pet=17,pz=-.5); studio(1.05); l,q=p['lid'],p['root']
    def ap(t): l.rotation_euler=(math.radians(4*io(t,.08,.16)*(1-io(t,.16,.2)))-math.radians(136)*spring(t,.18,.86,1.05)*io(t,.16,.30),0,0); q.rotation_euler=(math.radians(mix(2,8,t)),0,math.radians(mix(24,-14,io(t))))
    return (lambda t:dict(loc=(mix(1.5,-1,t),mix(-27,-22,io(t)),mix(1.2,4.6,io(t))),to=(0,0,mix(-1.9,.30,io(t,.05,.6))),lens=68,f=3)),[l,q],ap
@reg('r6',30)
def r6():
    p=roller(); stage('violet',-7.2,pet=17,pz=-.5); studio(1.05); l,q=p['lid'],p['root']
    def ap(t): l.rotation_euler=(math.radians(-136),0,0); q.rotation_euler=(math.radians(mix(8,8,t)),math.radians(mix(0,-31,io(t,0,.75))),math.radians(mix(-14,-26,io(t)))); q.location=(.2*io(t),0,mix(0,-.1,io(t)))
    return (lambda t:dict(loc=(-1,mix(-22,-25,t),mix(4.6,2.8,t)),to=(0,0,mix(.30,.40,t)),lens=68,f=3)),[q],ap

def shut(b,o):
    """o: 0 closed, 1 fully open. The flap and side ears leave their slots once the lid is clear"""
    b['lid'].rotation_euler=(math.radians(-104*o),0,0); u=io(o,.30,.85); b['flap'].rotation_euler=(math.radians(mix(90,22,u)),0,0)
    for e,s in zip(b['ears'],(-1,1)): e.rotation_euler=(0,math.radians(s*mix(90,32,u)),0)
@reg('k1',40)
def k1():
    b=kitbox(); stage('violet',0,y=22,pet=25,pz=6.2); L=area((-20,-10,18),(0,0,2),5,5200,(1,.96,.9)); area((16,-9,9),(0,0,2),6,1700,(.9,.92,1)); area((0,14,18),(0,0,2),10,2200); shut(b,0); q=b['root']
    def ap(t): q.rotation_euler=(0,0,math.radians(mix(34,14,io(t)))); L.location=(mix(-24,-6,io(t)),-14,18); L.rotation_euler=(Vector((0,0,2))-L.location).to_track_quat('-Z','Y').to_euler()
    return (lambda t:dict(loc=(0,mix(-36,-30,io(t)),mix(15,23,io(t))),to=(0,0,1.0),lens=66,f=4)),[q,L],ap
@reg('k2',52)
def k2():
    b=kitbox(); stage('violet',0,y=22,pet=25,pz=6.2); area((-6,-14,18),(0,0,2),5,5200,(1,.96,.9)); area((-16,-14,14),(0,0,6),7,2200,(1,.96,.9)); area((16,-9,9),(0,0,2),6,1700,(.9,.92,1)); area((0,10,18),(0,0,2),10,1500); q=b['root']
    p=roller(); stowed(p); p['root'].rotation_euler=(math.radians(-90),0,math.radians(90)); p['root'].location=(-3.15,.1,1.42); d=detailer(); d['root'].location=(2.35,-2.75,1.55); d['root'].rotation_euler=(math.radians(5),0,math.radians(-6)); g=glove(); g['root'].location=(2.2,.55,1.0); g['root'].scale=(.84,.84,.84); g['root'].rotation_euler=(0,0,math.radians(4))
    for e in (p,d,g): e['root'].parent=q
    def ap(t): shut(b,io(t,.04,.70)+.02*math.sin(max(0,t-.70)*22)*math.exp(-max(0,t-.70)*14)*(t>.70)); q.rotation_euler=(0,0,math.radians(mix(14,-5,io(t))))
    return (lambda t:dict(loc=(0,mix(-30,-33,t),mix(23,13.5,io(t,.1,.9))),to=(0,mix(0,2.6,io(t)),mix(1.0,4.7,io(t,.1,.85))),lens=mix(66,60,io(t)),f=4)),[b['lid'],b['flap'],*b['ears'],q],ap
def trio(): 
    p=roller(); d=detailer(); g=glove(); return p,d,g
@reg('k3',50)
def k3():
    p,d,g=trio(); stage('copper',-9,y=20,pet=24,pz=-.5); studio(1.25); R,Dd,G=p['root'],d['root'],g['root']
    def ap(t):
        a,b,c=[spring(t,s,s+.62,.55) for s in (0,.09,.18)]; f=math.sin(t*3.2)*.12
        R.location=(-2.6,.4,mix(-15,1.9,a)+f); R.rotation_euler=(0,math.radians(mix(40,-15,a)),math.radians(mix(-60,12,a)))
        G.location=(3.9,1.0,mix(-17,1.3,b)-f); G.rotation_euler=(math.radians(84),math.radians(mix(-30,8,b)),math.radians(mix(70,-14,b)))
        Dd.location=(1.5,-2.2,mix(-17,-3.1,c)+f*.7); Dd.rotation_euler=(math.radians(74),math.radians(mix(50,-6,c)),math.radians(mix(-80,10,c)))
    return (lambda t:dict(loc=(mix(2,-1.5,t),mix(-37,-33,t),2.2),to=(.6,0,-.5),lens=66,f=4)),[R,Dd,G],ap
@reg('k4',26)
def k4():
    d=detailer(); stage('black',-2.2,y=16); d['root'].rotation_euler=(math.radians(24),0,math.radians(-24)); L=area((-5,3,5),(0,0,0),1.6,1500,(1,.93,.85),7); area((7,3,4),(0,0,0),4,1100,(.70,.60,1)); area((0,-8,7),(0,0,0),5,520)
    def ap(t): L.location=(mix(-7,1.5,io(t)),3.4,4.6); L.rotation_euler=(-L.location).to_track_quat('-Z','Y').to_euler()
    return (lambda t:dict(loc=(mix(-3.4,-.9,io(t)),-9.4,mix(4.6,5.6,t)),to=(mix(-.7,-.05,io(t)),-.1,.0),lens=58,f=1.3,focus=(mix(-1.3,-.6,io(t)),-.3,.25))),[L],ap
@reg('k5',26)
def k5():
    g=glove(); stage('violet',-3,y=16); g['root'].rotation_euler=(math.radians(18),0,math.radians(20)); area((-7,1,5),(0,0,0),2.2,560,(1,.95,.88),6); area((7,-3,5),(0,0,0),4,150,(.85,.85,1)); area((0,6,8),(0,0,0),6,240)
    return (lambda t:dict(loc=(mix(3.4,.6,io(t)),mix(-9.5,-8.6,t),mix(5.2,6.2,t)),to=(mix(.9,-.4,io(t)),mix(-.6,.9,io(t)),.4),lens=58,f=1.5,focus=(mix(.9,-.4,io(t)),mix(-.8,.6,io(t)),.7))),[],lambda t:None
@reg('k6',46)
def k6():
    b=kitbox(); p,d,g=trio(); stage('putty',0,y=20,pet=27,pz=8.4); area((-16,-16,17),(0,0,4),9,6200,(1,.965,.92)); area((17,-9,9),(0,0,3),6,1700,(.92,.94,1)); area((0,14,20),(0,0,3),10,2200); shut(b,0)
    b['root'].rotation_euler=(math.radians(83),0,math.radians(6)); b['root'].location=(0,4.0,4.95); R,Dd,G=p['root'],d['root'],g['root']
    def ap(t):
        a,c,e=[spring(t,s,s+.5,.5) for s in (0,.08,.16)]
        fx,fy=(.84,-1.6) if KIND=='tall' else (1,0); R.location=(-6.6*fx,-.6+fy,mix(14,5.85,a)); R.rotation_euler=(math.radians(-7),0,math.radians(mix(-50,17,a))); G.location=(7.4*fx,-.4+fy,mix(15,3.95,c)); G.rotation_euler=(math.radians(80),0,math.radians(mix(40,-16,c))); Dd.location=(1.0,-4.6+fy*.8,mix(12,1.92,e)); Dd.rotation_euler=(math.radians(68),0,math.radians(mix(-50,8,e)))
    return (lambda t:dict(loc=(mix(-3,2,io(t)),mix(-47,-43,t),mix(8.5,7,t)),to=(0,0,4.4),lens=62,f=5)),[R,Dd,G],ap

def build(n,kind,w,h,spp,threads):
    global KIND; KIND=kind; reset(); fr,fn=A[n]; pose,objs,ap=fn(); S=setup(w,h,spp,threads); c=cam((0,-20,0),(0,0,0)); cd=c.data; tall=kind=='tall'; cd.sensor_fit='HORIZONTAL' if tall else 'VERTICAL'; cd.sensor_width=cd.sensor_height=24; macro=n in('r1','r4','k4','k5'); film=n[0]
    # leave clear space for type: beside the product on desktop, above it on phones
    if tall: cd.shift_y=.24 if not macro else .14
    else: cd.shift_x=(.30 if film=='r' else -.33)*dict(r1=1.55,r4=1.75,k4=.62,k5=1.16,k6=1.02).get(n,1)
    S.frame_start,S.frame_end=0,fr-1; objs=[o for o in objs]
    for f in range(-1,fr+1):
        t=min(1,max(0,f/(fr-1))); ap(t); q=pose(t); L=Vector(q['loc']); T=Vector(q['to']); k=(1.02 if macro else 1.10) if tall else (1 if macro else 1.10); zz=ZOOM.get((n,kind),1); k*=zz if not isinstance(zz,tuple) else mix(zz[0],zz[1],io(t)); L=T+(L-T)*k
        c.location=L; c.rotation_euler=(T-L).to_track_quat('-Z','Y').to_euler(); cd.lens=q['lens']*(.72 if tall else .92); cd.dof.use_dof=True; cd.dof.aperture_fstop=q['f']*.12; cd.dof.focus_distance=(Vector(q.get('focus',T-Vector((0,1.1,0))))-L).length
        for o in objs+[c]: o.keyframe_insert('location',frame=f); o.keyframe_insert('rotation_euler',frame=f)
        cd.keyframe_insert('lens',frame=f); cd.dof.keyframe_insert('focus_distance',frame=f)
    S.render.use_motion_blur=True; S.render.motion_blur_shutter=.42; return S,fr
ZOOM={(n,k):v for n,a,b in (('r2',.80,.86),('r3',.80,.83),('r5',.88,.90),('r6',(.88,.93),(.90,.97)),('k1',.80,.86),('k2',(.80,.96),(.86,.97)),('k3',.84,.88),('k6',1.10,1.06),('k5',1.12,1),('r1',1,1.05),('r4',1.42,1.12),('k4',1,1.05)) for k,v in (('wide',a),('tall',b))}
