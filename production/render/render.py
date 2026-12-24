import sys,time; sys.path.insert(0,'/path/to/workspace/cg'); from shots import *
# render.py shot kind width height samples threads outdir frames...
n,kind,w,h,spp,th,od=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:7]),sys.argv[7]; os.makedirs(od,exist_ok=True); t0=time.time(); S,fr=build(n,kind,w,h,spp,th); fs=[int(float(x)*(fr-1)) if '.' in x else int(x) for x in sys.argv[8:]] or range(fr); print(n,kind,'built',round(time.time()-t0,1),flush=True)
for f in fs:
    o=f'{od}/{n}_{kind}_{f:03d}.png'
    if os.path.exists(o) and not any('.' in x for x in sys.argv[8:]): continue
    t=time.time(); S.frame_set(f); S.render.image_settings.compression=8; S.render.filepath=o+'.part.png'; bpy.ops.render.render(write_still=True); os.replace(o+'.part.png',o); print(n,kind,f,round(time.time()-t,1),flush=True)
