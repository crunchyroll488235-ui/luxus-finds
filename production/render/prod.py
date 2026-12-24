"""Luxus Finds products as 3D objects. 1 unit is about 2.5 cm. x: along the roller, -y: front, z: up."""
import bpy,math,numpy as np,os,sys
from mathutils import Vector,Matrix,Euler
D=os.path.dirname(os.path.abspath(__file__)); T=D+'/tex/'
srgb=lambda h,a=1:tuple((lambda c:c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in (1,3,5))+(a,)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); return bpy.context.scene
def mat(n,col='#888888',rough=.4,metal=0,coat=0,coat_r=.1,spec=.5,sheen=0,bump=None,emit=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; s=lambda k,v:b.inputs[k].__setattr__('default_value',v)
    s('Base Color',srgb(col) if isinstance(col,str) else col); s('Roughness',rough); s('Metallic',metal); s('Coat Weight',coat); s('Coat Roughness',coat_r); s('Specular IOR Level',spec); s('Sheen Weight',sheen)
    if emit: s('Emission Color',srgb(col)); s('Emission Strength',emit)
    if bump:
        kind,scale,strength=bump; t=nt.nodes.new('ShaderNodeTexNoise' if kind=='noise' else 'ShaderNodeTexVoronoi'); t.inputs['Scale'].default_value=scale
        if kind=='noise': t.inputs['Detail'].default_value=3
        c=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(c.outputs['Object'],t.inputs['Vector']); bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=strength; bp.inputs['Distance'].default_value=.02
        nt.links.new(t.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal'])
    return m
def smoke(n='smoke',tint=(.715,.715,.72),rough=.13,edge=.55):
    """satin smoked plastic: tinted see-through plus a clear reflection. No refraction, so it renders clean and fast"""
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); N=nt.nodes.new; o=N('ShaderNodeOutputMaterial'); t=N('ShaderNodeBsdfTransparent'); t.inputs[0].default_value=(*tint,1)
    d=N('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=(.082,.082,.086,1); a=N('ShaderNodeMixShader'); a.inputs[0].default_value=.17; nt.links.new(t.outputs[0],a.inputs[1]); nt.links.new(d.outputs[0],a.inputs[2])
    g=N('ShaderNodeBsdfAnisotropic') if False else N('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=rough; g.inputs[0].default_value=(1,1,1,1); f=N('ShaderNodeFresnel'); f.inputs[0].default_value=1.5
    x=N('ShaderNodeMixShader'); nt.links.new(f.outputs[0],x.inputs[0]); nt.links.new(a.outputs[0],x.inputs[1]); nt.links.new(g.outputs[0],x.inputs[2]); nt.links.new(x.outputs[0],o.inputs[0]); return m
def knitmat():
    m=mat('knit','#bfbdc7',.85,sheen=.5); nt=m.node_tree; N=nt.nodes.new; b=nt.nodes['Principled BSDF']; c=N('ShaderNodeTexCoord'); v=N('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=9; v.inputs['Randomness'].default_value=.18
    nt.links.new(c.outputs['Object'],v.inputs['Vector']); q=N('ShaderNodeValToRGB'); q.color_ramp.elements[0].position=.26; q.color_ramp.elements[0].color=srgb('#77767d'); q.color_ramp.elements[1].position=.42; q.color_ramp.elements[1].color=srgb('#c3c1cb'); nt.links.new(v.outputs['Distance'],q.inputs[0]); nt.links.new(q.outputs[0],b.inputs['Base Color'])
    p=N('ShaderNodeBump'); p.inputs['Strength'].default_value=.9; p.inputs['Distance'].default_value=.05; nt.links.new(q.outputs[0],p.inputs['Height']); nt.links.new(p.outputs[0],b.inputs['Normal']); return m
def foil(n,img,col='#c2a043',metal=.85,rough=.28):
    m=mat(n,col,rough,metal); nt=m.node_tree; b=nt.nodes['Principled BSDF']; t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(T+img,check_existing=True); nt.links.new(t.outputs['Alpha'],b.inputs['Alpha']); return m
def printed(n,img,rough=.55):
    m=mat(n,'#ded4ca',rough,bump=('noise',60,.03)); nt=m.node_tree; b=nt.nodes['Principled BSDF']; t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(T+img,check_existing=True); nt.links.new(t.outputs['Color'],b.inputs['Base Color']); return m
def obj(n,v,f,m=None,parent=None,sharp=35,uv=None,bevel=0,seg=2):
    me=bpy.data.meshes.new(n); me.from_pydata([tuple(map(float,p)) for p in v],[],f); me.validate(); o=bpy.data.objects.new(n,me); bpy.context.scene.collection.objects.link(o)
    if uv is not None:
        l=me.uv_layers.new(); 
        for i,lp in enumerate(me.loops): l.data[i].uv=uv[lp.vertex_index]
    import bmesh; b=bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(me); b.free()
    me.shade_smooth()
    if bevel: d=o.modifiers.new('b','BEVEL'); d.width=bevel; d.segments=seg; d.limit_method='ANGLE'; d.angle_limit=math.radians(35); d.harden_normals=False
    e=o.modifiers.new('w','WEIGHTED_NORMAL') if bevel else None
    me.set_sharp_from_angle(angle=math.radians(sharp))
    if m: me.materials.append(m)
    if parent: o.parent=parent
    return o
def empty(n,loc=(0,0,0),parent=None):
    o=bpy.data.objects.new(n,None); o.location=loc; bpy.context.scene.collection.objects.link(o); o.parent=parent; return o
def extrude(n,prof,x0,x1,m,parent=None,bevel=0,nx=1,sharp=35):
    """closed (y,z) outline pulled along x"""
    k=len(prof); xs=np.linspace(x0,x1,nx+1); v=[(x,y,z) for x in xs for y,z in prof]; f=[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(nx) for j in range(k)]; f+=[tuple(range(k)),tuple(range(nx*k,(nx+1)*k))]; return obj(n,v,f,m,parent,sharp,bevel=bevel)
P=lambda a,r:(-math.cos(math.radians(a))*r,math.sin(math.radians(a))*r)   # angle from the front, up and over
arc=lambda a,b,r,n=40:[P(t,r) for t in np.linspace(a,b,n)]
shell=lambda a,b,r0,r1,n=40:arc(a,b,r1,n)+arc(b,a,r0,n)
def loft(n,sec,m,parent=None,ribs=None,K=64,cap=True,sharp=40,ex=2.4):
    """sections (z, half width x, half depth y, y centre) joined with superellipses"""
    z=np.array([s[0] for s in sec]); zz=np.linspace(z[0],z[-1],max(2,int(abs(z[-1]-z[0])/.022))); from scipy.interpolate import PchipInterpolator as I
    o=np.argsort(z); g=[I(z[o],np.array([s[i] if len(s)>i else 0 for s in sec])[o]) for i in (1,2,3)]; v=[]
    for q in zz:
        w,d,c=[h(q) for h in g]
        for k in range(K):
            t=2*math.pi*k/K; cx,sy=math.cos(t),math.sin(t); x=abs(cx)**(2/ex)*math.copysign(1,cx); y=abs(sy)**(2/ex)*math.copysign(1,sy); r=0
            if ribs and any(a>q>b for a,b in ribs) and abs(sy)<.62: r=-.016*(1 if (q/.105)%1<.42 else 0)*min(1,(.62-abs(sy))*6)
            v.append((x*(w+r),y*d+c,q))
    N=len(zz); f=[(i*K+k,i*K+(k+1)%K,(i+1)*K+(k+1)%K,(i+1)*K+k) for i in range(N-1) for k in range(K)]
    if cap: f+=[tuple(range(K)),tuple(range((N-1)*K,N*K))]
    return obj(n,v,f,m,parent,sharp)
def boxm(n,x,y,z,m,parent=None,bevel=.03,seg=3):
    v=[(a,b,c) for a in x for b in y for c in z]; f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]; return obj(n,v,f,m,parent,bevel=bevel,seg=seg)
def tube(n,pts,r,m,parent=None,closed=True):
    c=bpy.data.curves.new(n,'CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=2; s=c.splines.new('POLY'); s.points.add(len(pts)-1)
    for p,q in zip(s.points,pts): p.co=(*q,1)
    s.use_cyclic_u=closed; c.materials.append(m); o=bpy.data.objects.new(n,c); bpy.context.scene.collection.objects.link(o); o.parent=parent; return o

def roller():
    R=empty('ROLLER'); white=mat('white','#e6e8e8',.32,coat=.25,coat_r=.2); grey=mat('grip','#6c757c',.46,bump=('noise',220,.06)); cap=mat('cap','#1c1b1c',.2,coat=.6,coat_r=.08); pale=mat('pale','#b9c3cb',.35,coat=.2); dark=mat('dark','#24272b',.42); smk=smoke()
    fabric=mat('fabric','#8b978d',.75,sheen=.5,bump=('voronoi',34,.9)); gold=foil('gold','lid.png')
    # white body: lower front band, underside and back, then the flat front frame around the chamber window
    extrude('shell',shell(-154,-36,1.13,1.225,56),-3.33,3.33,white,R,bevel=.022)
    for s in (-1,1):
        extrude('side',shell(-180+26,118,1.13,1.215,60) if False else [P(t,1.14) for t in np.linspace(-242,-36,70)]+[(-.42,-.66),(-.42,.98),(.30,1.09)],s*3.12,s*3.33,white,R,bevel=.02)
        extrude('disc',arc(0,354,1.10,60),s*3.33,s*3.43,pale,R,bevel=.03)
        boxm('stile',(s*2.83,s*3.33) if s>0 else (s*3.33,s*2.83),(-.50,-.36),(-.80,.98),white,R,.05)
    boxm('railT',(-2.9,2.9),(-.495,-.34),(.50,.98),white,R,.05); boxm('railB',(-2.9,2.9),(-.495,-.36),(-.86,-.65),white,R,.04)
    extrude('lip',[(-.98,-.70),(-.42,-.70),(-.42,-.78),(-.93,-.79)],-3.3,3.3,white,R,bevel=.015)
    boxm('cavB',(-3.1,3.1),(-.10,-.06),(-.80,.22),dark,R,0); boxm('cavF',(-3.1,3.1),(-.4,.0),(-.80,-.74),dark,R,0)
    boxm('slat',(-2.82,2.82),(-.32,-.12),(.20,.36),pale,R,.02); boxm('strip',(-2.82,2.82),(-.26,-.1),(.37,.52),fabric,R,.01)
    # neck with the latch socket
    hd=[(-.80,1.0,.90),(-.95,.98,.84),(-1.10,.95,.72),(-1.237,.86,.62),(-1.32,.69,.55),(-1.42,.59,.50),(-1.58,.53,.455),(-1.8,.515,.43),(-2.117,.515,.42)]; loft('neck',hd,white,R,ex=2.7)
    from scipy.interpolate import PchipInterpolator as I; hf=I([-h[0] for h in hd],[h[2] for h in hd]); boxm('latchhole',(-.14,.14),(-.62,-.52),(-1.44,-1.24),mat('hole','#050506',.5),R,.015)
    tri=[(-.085,-1.66),(.085,-1.66),(0,-1.80)]; tube('arrow',[(x,-float(hf(-z))-.004,z) for x,z in tri],.007,white,R)
    # drum: fabric with smooth rails between, turns on its axis
    DR=empty('DRUM',(0,.60,.22),R); r=.70
    for a in (0,180):
        for x0,x1 in ((-3.06,-.05),(.05,3.06)):
            o=extrude('fab',shell(a-46,a+46,r-.1,r,34),x0,x1,fabric,DR,bevel=.03); extrude('rail',shell(a+48,a+132,r-.12,r-.035,30),x0,x1,pale,DR,bevel=.03)
    extrude('core',arc(0,350,r-.11,40),-3.09,3.09,dark,DR)
    # smoked lid, hinged at the top
    H=Vector((0,.12,1.23)); LD=empty('LID',H,R); LO=empty('lidin',-H,LD); n=70
    extrude('lid',shell(-35,117,1.215,1.262,n),-3.36,3.36,smk,LO,bevel=.012)
    ang=math.radians(40); nv=(-math.cos(ang),math.sin(ang)); cp=[]
    for t in np.linspace(0,360,120,endpoint=False):
        y,z=P(t,1.255); k=y*nv[0]+z*nv[1]
        if k<-.80: y-=(k+.80)*nv[0]; z-=(k+.80)*nv[1]
        cp.append((y,z))
    for s in (-1,1):   # domed dark end caps
        v=[];rings=[(3.34,1.0),(3.47,1.0),(3.56,.975),(3.66,.89),(3.71,.76),(3.735,.5),(3.74,.2)]; k=len(cp)
        for x,q in rings: v+=[(s*x,y*q,z*q) for y,z in cp]
        f=[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(len(rings)-1) for j in range(k)]+[tuple(range((len(rings)-1)*k,len(rings)*k))]; obj('cap',v,f,cap,LO,50)
        v2=[(s*3.33,y*q,z*q) for q in (1.004,.90) for y,z in cp]; obj('caprim',v2,[(j,(j+1)%k,k+(j+1)%k,k+j) for j in range(k)],cap,LO)
        cx=s*1.915; g=[P(t,1.285) for t in np.linspace(56,104,14)]+[P(t,1.225) for t in np.linspace(104,56,14)]; extrude('bracket',g,cx-.40,cx+.40,smk,LO,bevel=.02)
        g=[P(t,1.315) for t in np.linspace(61,112,14)]+[P(t,1.235) for t in np.linspace(112,61,14)]; extrude('clip',g,cx-.345,cx+.345,white,R,bevel=.035)
        g=[P(t,1.322) for t in np.linspace(64,73,6)]+[P(t,1.25) for t in np.linspace(73,64,6)]; extrude('slot',g,cx-.095,cx+.095,dark,R)
    # raised outline of the front panel with its pointed ends
    q=[]; zt,zb,xe=.71,-.50,3.02; mid=(zt+zb)/2
    side=[(xe-.28,zt),(xe-.10,zt-.03),(xe+.02,zt-.14),(xe+.10,zt-.27),(xe+.24,mid+.20),(xe+.31,mid),(xe+.24,mid-.20),(xe+.10,zb+.27),(xe+.02,zb+.14),(xe-.10,zb+.03),(xe-.28,zb)]
    pts=[(x,zt) for x in np.linspace(-xe+.3,xe-.3,40)]+side+[(x,zb) for x in np.linspace(xe-.3,-xe+.3,40)]+[(-x,z) for x,z in side[::-1]]
    tube('panel',[(x,-math.sqrt(1.262**2-z*z),z) for x,z in pts],.012,smk,LO)
    # gold print, wrapped on the curve
    w,h=1.473,.921; zc=.49-h/2; gx,gz=24,30; v=[];uv=[]
    for i in range(gz+1):
        s0=zc-h/2+h*i/gz; a=math.asin(max(-1,min(1,s0/1.266)))
        for j in range(gx+1): v.append((-w/2+w*j/gx,-math.cos(a)*1.266,math.sin(a)*1.266)); uv.append((j/gx,i/gz))
    obj('print',v,[(i*(gx+1)+j,i*(gx+1)+j+1,(i+1)*(gx+1)+j+1,(i+1)*(gx+1)+j) for i in range(gz) for j in range(gx)],gold,LO,uv=uv)
    # press tab with the paw button
    wz=I([.70,.735,.80,.90,1.02,1.20],[.78,.60,.47,.41,.39,.39]); v=[];nz,nx=40,16
    for i in range(nz+1):
        z=.70+(1.58-.70)*i/nz; hw=float(wz(min(z,1.2))) if z<1.19 else .39*math.sqrt(max(0,1-((z-1.19)/.392)**2)); y0=-math.sqrt(max(0,1.262**2-z*z)); y1=-float(hf(max(.8,z)))-.05; b=min(1,max(0,(z-.86)/.28)); b=b*b*(3-2*b); y=y0*(1-b)+min(y1,-.3)*b if True else y1
        for j in range(nx+1): u=-1+2*j/nx; v.append((u*hw,y+.10*(u*hw/.5)**2*b,-z))
    tb=obj('tab',v,[(i*(nx+1)+j,i*(nx+1)+j+1,(i+1)*(nx+1)+j+1,(i+1)*(nx+1)+j) for i in range(nz) for j in range(nx)],smk,LO); sd=tb.modifiers.new('s','SOLIDIFY'); sd.thickness=.045; sd.offset=1
    for x,z,a,b in ((0,-1.335,.115,.095),(-.185,-1.235,.05,.062),(-.07,-1.165,.045,.06),(.07,-1.165,.045,.06),(.185,-1.235,.05,.062)):
        y=-float(hf(-z))-.115+.10*(x/.5)**2; bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,radius=1,location=(x,y,z)); o=bpy.context.object; o.scale=(a,.022,b); bpy.ops.object.shade_smooth(); o.data.materials.append(cap); o.parent=LO
    # handle, removable
    HA=empty('HANDLE',(0,0,0),R); hs=[(-2.117,.537,.44),(-2.28,.54,.445),(-2.47,.49,.41),(-3.03,.47,.385),(-3.59,.48,.39),(-4.14,.53,.42),(-4.59,.56,.435),(-5.04,.54,.42),(-5.37,.46,.37),(-5.59,.33,.29),(-5.74,.17,.17),(-5.80,.05,.06)]
    hb=loft('grip',hs,grey,HA,ribs=[(-2.5,-3.1),(-3.87,-5.04)],ex=2.3); bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=.156,depth=2,location=(0,0,-5.44),rotation=(math.pi/2,0,0)); cu=bpy.context.object; cu.hide_render=True; cu.display_type='WIRE'; cu.parent=HA; bo=hb.modifiers.new('h','BOOLEAN'); bo.object=cu; bo.operation='DIFFERENCE'
    loft('plug',[(-2.13,.40,.33),(-1.86,.40,.33),(-1.80,.37,.30)],grey,HA); [boxm('prong',(a,a+.13),(-.10,.10),(-1.95,-1.58),grey,HA,.02) for a in (-.44,.31)]
    return dict(root=R,lid=LD,drum=DR,handle=HA)

def contour(img,eps,thr=128,inset=0,mask=None):
    import cv2; a=cv2.imread(T+img,-1)[...,3]; m=(a>thr).astype(np.uint8)
    if inset: d=cv2.distanceTransform(cv2.copyMakeBorder(m,1,1,1,1,0),cv2.DIST_L2,5)[1:-1,1:-1]; m=(cv2.GaussianBlur(d,(0,0),5)>inset).astype(np.uint8)
    cs,h=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); return [c[:,0].astype(float) for c in cs if cv2.contourArea(c)>800],m.shape
def curve(n,loops,ext,bev,m,parent,res=3,loc=(0,0,0)):
    c=bpy.data.curves.new(n,'CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=ext; c.bevel_depth=bev; c.bevel_resolution=res
    for q in loops:
        s=c.splines.new('POLY'); s.points.add(len(q)-1); s.use_cyclic_u=True
        for p,(x,y) in zip(s.points,q): p.co=(x,y,0,1)
    c.materials.append(m); o=bpy.data.objects.new(n,c); o.location=loc; bpy.context.scene.collection.objects.link(o); o.parent=parent; return o
def smoothloop(p,k):
    from scipy.ndimage import gaussian_filter1d as g; return np.stack([g(p[:,i],k,mode='wrap') for i in (0,1)],1)
def detailer():
    """lies in the xy plane, printed side up. 1200 px of the reference are 4.8 units"""
    R=empty('DETAILER'); S=4.8/1200; body=mat('dbody','#121315',.36,coat=.15,coat_r=.3); rub=mat('drub','#0d0d0e',.62); org=mat('orange','#f07f14',.24,coat=.5); gold=foil('gold2','lid.png')
    L=lambda p:np.stack([(p[:,0]-600)*S,-(p[:,1]-456)*S],1); el=lambda cx,cy,a,b,rot=.25,n=72:np.array([(cx+a*math.cos(t)*math.cos(rot)-b*math.sin(t)*math.sin(rot),cy+a*math.cos(t)*math.sin(rot)+b*math.sin(t)*math.cos(rot)) for t in np.linspace(0,2*math.pi,n,endpoint=False)])
    cs,_=contour('c_detailer.png',1); o=max(cs,key=len); base=smoothloop(o,14); n=np.roll(base,-6,0)-np.roll(base,6,0); n/=np.linalg.norm(n,axis=1)[:,None]+1e-9; n=np.stack([n[:,1],-n[:,0]],1); c0=base.mean(0); n*=np.sign(((base-c0)*n).sum(1).mean())
    ln=np.r_[0,np.cumsum(np.linalg.norm(np.diff(base,axis=0),axis=1))]; K=int(ln[-1]/21); t=np.linspace(0,ln[-1],K*6,endpoint=False); q=np.stack([np.interp(t,ln,base[:,i]) for i in (0,1)],1); nn=np.stack([np.interp(t,ln,n[:,i]) for i in (0,1)],1); tooth=np.abs((np.arange(K*6)/6)%1-.5)*2; rim=q+nn*((tooth*13-4)[:,None])
    slot=np.array([(520,668),(538,640),(575,640),(607,655),(640,648),(676,655),(690,690),(676,732),(640,752),(596,742),(556,716)],float); slot=smoothloop(np.repeat(slot,8,0),5)
    rh=el(430,430,116,128); curve('rim',[L(rim),L(rh),L(slot)],.045,.012,rub,R,loc=(0,0,.06))
    cs,_=contour('c_detailer.png',1,inset=48); i1=smoothloop(max(cs,key=len),10)[::3]; curve('body',[L(i1),L(el(428,430,132,146)),L(slot)],.04,.085,body,R,5,(0,0,.17))
    cs,_=contour('c_detailer.png',1,inset=78); i2=smoothloop(max(cs,key=len),14)[::3]; curve('top',[L(i2),L(el(428,430,140,154)),L(slot)],.0,.055,body,R,5,(0,0,.275))
    a,b=L(el(428,428,136,150,n=96)),L(el(436,446,98,112,n=96)); prof=[(0,.29),(.10,.40),(.30,.425),(.62,.36),(.90,.20),(1,.0),(1,-.02)]; v=[(*(a[j]*(1-u)+b[j]*u),z) for u,z in prof for j in range(96)]; obj('ring',v,[(i*96+j,i*96+(j+1)%96,(i+1)*96+(j+1)%96,(i+1)*96+j) for i in range(len(prof)-1) for j in range(96)],org,R,60)
    w=235*S*1.107; h=w*.625; cx,cy=(795-600)*S,-(203-456)*S; obj('dprint',[(cx-w/2,cy-h/2,.334),(cx+w/2,cy-h/2,.334),(cx+w/2,cy+h/2,.334),(cx-w/2,cy+h/2,.334)],[(0,1,2,3)],gold,R,uv=[(0,0),(1,0),(1,1),(0,1)])
    return dict(root=R)

def glove():
    """palm up in the xy plane. Shape from the reference outline, small round tips in rows as in the box photo"""
    import cv2; from skimage.measure import marching_cubes; from scipy.ndimage import gaussian_filter
    R=empty('GLOVE'); a=cv2.imread(T+'c_glove.png',-1)[...,3]; k=4; m=cv2.resize(a,(a.shape[1]//k,a.shape[0]//k),interpolation=cv2.INTER_AREA); m=cv2.copyMakeBorder((m>127).astype(np.uint8),6,6,6,6,0); d=cv2.distanceTransform(m,cv2.DIST_L2,5); d=cv2.GaussianBlur(d,(0,0),1.1); S=7.6/(a.shape[0]/k); Hh,Ww=m.shape
    Rr=13.; prof=np.sqrt(np.clip(1-(1-np.clip(d/Rr,0,1))**2,0,1)); hz=prof*(9.5+4.5*np.clip((d-9)/14,0,1)); yy=np.arange(Hh)[:,None]/k*4; cuff=np.clip((np.arange(Hh)[:,None]-6-206)/4.,0,1)
    zs=np.arange(-17,18); F=np.stack([hz-np.abs(z) for z in zs],2); F=np.where(d[...,None]<=.6,-np.abs(F)-.5,F); F=gaussian_filter(F.astype(np.float32),.9); v,f,_,_=marching_cubes(F,0); X=lambda px,py:((px-Ww/2)*S,-(py-Hh/2)*S)
    V=[(*X(p[1],p[0]),(p[2]-17)*S) for p in v]; knit=knitmat(); sil=mat('sil','#a3a7ac',.42,coat=.1)
    g=obj('fabric',V,[tuple(map(int,t)) for t in f],knit,R,60)
    pd=cv2.distanceTransform((m*(np.arange(Hh)[:,None]<6+203)).astype(np.uint8),cv2.DIST_L2,5); pd=cv2.GaussianBlur(pd,(0,0),1.2); lift=np.clip((pd-3.2)/1.6,0,1); hp=np.where(pd>3.0,hz+1.25*np.sqrt(lift),-4); idx=-np.ones(m.shape,int); VV=[];ok=pd>3.0
    for y,x in zip(*np.where(ok)): idx[y,x]=len(VV); VV.append((*X(x,y),hp[y,x]*S))
    FF=[(idx[y,x],idx[y+1,x],idx[y+1,x+1],idx[y,x+1]) for y in range(Hh-1) for x in range(Ww-1) if ok[y,x] and ok[y+1,x] and ok[y+1,x+1] and ok[y,x+1]]; p=obj('palm',VV,FF,sil,R,70); sm=p.modifiers.new('s','SMOOTH'); sm.iterations=3; sm.factor=.5
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=1); tip=bpy.context.object; tip.scale=(.070,.070,.075); bpy.ops.object.transform_apply(scale=True); bpy.ops.object.shade_smooth(); tip.data.materials.append(sil); me=tip.data; bpy.data.objects.remove(tip); c=0
    for r,y in enumerate(np.arange(10,Hh-50,10.6)):
        for x in np.arange(6+(r%2)*6,Ww-6,12):
            i,j=int(round(y)),int(round(x))
            if pd[i,j]>5.2: o=bpy.data.objects.new('tip',me); o.location=(*X(x,y),(hp[i,j]+1.0)*S); o.parent=R; bpy.context.scene.collection.objects.link(o); c+=1
    return dict(root=R,tips=c)

def kitbox():
    """9.8 x 9.4 x 2.8 units, lying on its back, front panel up, hinge at +y"""
    R=empty('BOX'); W,H,Z=4.9,4.7,2.8; out=mat('board','#ded4ca',.55,bump=('noise',60,.03)); wh=mat('liner','#efebe4',.6); blk=mat('ink','#17181a',.34,coat=.12,bump=('noise',40,.03)); cop=foil('copper','inside.png','#d99a5b',.55,.32); fr=printed('front','front.png'); sd=printed('sidep','side.png'); t=.10
    boxm('floor',(-W,W),(-H,H),(0,t),wh,R,.01); [boxm('wall',x,y,(0,Z),out,R,.03) for x,y in (((-W,-W+t),(-H,H)),((W-t,W),(-H,H)),((-W,W),(H-t,H)),((-W,W),(-H,-H+t)))]
    [boxm('lin',x,y,(.05,Z-.05),wh,R,0) for x,y in (((-W+t,-W+t+.02),(-H+t,H-t)),((W-t-.02,W-t),(-H+t,H-t)),((-W+t,W-t),(H-t-.02,H-t)),((-W+t,W-t),(-H+t,-H+t+.02)))]
    boxm('insert',(-W+.12,W-.12),(-H+.12,H-.12),(.1,.55),wh,R,.02)
    obj('sideart',[(-W+.35,-H-.006,.25),(W-.35,-H-.006,.25),(W-.35,-H-.006,Z-.23),(-W+.35,-H-.006,Z-.23)],[(0,1,2,3)],sd,R,uv=[(0,0),(1,0),(1,1),(0,1)])
    LD=empty('BOXLID',(0,H,Z),R); boxm('panel',(-W,W),(-2*H,0),(0,t),out,LD,.03); e=.02; obj('art',[(-W+e,-2*H+e,t+.004),(W-e,-2*H+e,t+.004),(W-e,-e,t+.004),(-W+e,-e,t+.004)],[(0,1,2,3)],fr,LD,uv=[(0,0),(1,0),(1,1),(0,1)])
    obj('under',[(-W+e,-2*H+e,-.004),(W-e,-2*H+e,-.004),(W-e,-e,-.004),(-W+e,-e,-.004)],[(3,2,1,0)],blk,LD); obj('inart',[(-W+e,-2*H+e,-.010),(W-e,-2*H+e,-.010),(W-e,-e,-.010),(-W+e,-e,-.010)],[(3,2,1,0)],cop,LD,uv=[(0,1),(1,1),(1,0),(0,0)])
    FL=empty('FLAP',(0,-2*H+.16,-.02),LD); boxm('flap',(-W+.22,W-.22),(-2.2,0),(-.0,.07),out,FL,.03); boxm('flapin',(-W+.24,W-.24),(-2.18,0),(-.012,-.002),blk,FL,0)
    ears=[]
    for s in (-1,1):
        E=empty('EAR',(s*(W-.16),0,-.02),LD); pr=[(0,-.15),(s*1.9,-1.5),(s*1.9,-7.6),(0,-2*H+.15)]; v=[(x,y,z) for z in (.0,.07) for x,y in pr]; obj('ear',v,[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],blk,E); ears.append(E)
    return dict(root=R,lid=LD,flap=FL,ears=ears)

def area(loc,to,size,power,col=(1,1,1),sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=col; l.size=size; l.shape='RECTANGLE' if sy else 'SQUARE'
    if sy: l.size_y=sy
    o=bpy.data.objects.new('light',l); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; bpy.context.scene.collection.objects.link(o); return o
def cam(loc,to,lens=70,f=None,focus=None,roll=0):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('cam',c); o.location=loc; q=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y'); o.rotation_euler=(q.to_matrix()@Matrix.Rotation(roll,3,'Z')).to_euler(); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera=o
    if f: c.dof.use_dof=True; c.dof.aperture_fstop=f; c.dof.focus_distance=(Vector(focus or to)-Vector(loc)).length
    return o
def sweep(col,y=14,r=6,w=80,z=0,rough=.55):
    pr=[(-60,0),(y-r,0)]+[(y-r+r*math.sin(t),r-r*math.cos(t)) for t in np.linspace(0,math.pi/2,24)[1:]]+[(y,60)]; v=[(x,a,b+z) for a,b in pr for x in (-w,w)]; return obj('sweep',v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(pr)-1)],mat('sweep',col,rough,spec=.3),sharp=80)
def world(v=.3,col=(1,1,1)):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(*col,1); b.inputs[1].default_value=v
def setup(w,h,spp,threads=0,out=None):
    S=bpy.context.scene; S.render.engine='CYCLES'; c=S.cycles; c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.04; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_input_passes='RGB_ALBEDO_NORMAL'; c.denoising_prefilter='FAST'; c.denoising_quality='BALANCED'; c.max_bounces=3; c.diffuse_bounces=1; c.glossy_bounces=2; c.transparent_max_bounces=7; c.transmission_bounces=1; c.use_light_tree=False; c.use_fast_gi=True; c.ao_bounces=1; c.ao_bounces_render=1; c.caustics_reflective=c.caustics_refractive=False; c.sample_clamp_indirect=4; S.render.resolution_x,S.render.resolution_y=w,h; S.render.use_persistent_data=True
    if threads: S.render.threads_mode='FIXED'; S.render.threads=threads
    S.view_settings.view_transform='Khronos PBR Neutral'; S.render.image_settings.file_format='PNG'
    if out: S.render.filepath=out
    return S
