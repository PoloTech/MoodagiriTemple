"""Builds the 3D sanctum at the top of the home page and renders it with Blender.

  Blender -b --factory-startup -P scripts/hero-scene/scene.py -- <mode> <out.png> [percent] [samples]

Modes: back  = everything except the hanging and standing lamps (3200 x 1000)
       front = only those lamps, on a transparent background (3200 x 1000)
       phone = the whole scene centred on the Lord, without the name (2700 x 900)
       mantra = the Om Namo line in brass, on a transparent background (2400 x 130)
       title  = the temple's name in brass, on a transparent background (1200 x 420)
The first three also write <out>-flames.json: where every flame is, for the glow.
name.json holds the outlines of the Malayalam words, made by shape.mjs.
"""
import bpy,bmesh,json,math,os,random,sys
from mathutils import Vector
A=sys.argv[sys.argv.index('--')+1:]; MODE,OUT=A[0],os.path.abspath(A[1]); PCT=int(A[2]) if len(A)>2 else 100; SPP=int(A[3]) if len(A)>3 else 64
HERE=os.path.dirname(os.path.abspath(__file__)); PHONE=MODE=='phone'
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; col=sc.collection
# ---------- materials
def mat(name): 
    m=bpy.data.materials.new(name); m.use_nodes=True; return m,m.node_tree.nodes,m.node_tree.links
def ramp(n,stops):
    r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for x,(p,c) in zip(e,stops): x.position=p; x.color=(*c,1)
    return r
def stone(name,a,b,rough,bump=.25,scale=1,wet=False):
    m,n,l=mat(name); p=n['Principled BSDF']; tc=n.new('ShaderNodeTexCoord'); g=n.new('ShaderNodeNewGeometry')
    big=n.new('ShaderNodeTexNoise'); big.inputs['Scale'].default_value=1.3*scale; big.inputs['Detail'].default_value=9
    fine=n.new('ShaderNodeTexNoise'); fine.inputs['Scale'].default_value=70*scale; fine.inputs['Detail'].default_value=4
    for t in(big,fine): l.new(g.outputs['Position'],t.inputs['Vector'])
    r=ramp(n,[(.3,a),(.7,b)]); l.new(big.outputs['Fac'],r.inputs[0])
    sp=ramp(n,[(.42,(.45,.45,.45)),(.62,(1.25,1.2,1.1))]); l.new(fine.outputs['Fac'],sp.inputs[0])
    mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=.8
    l.new(r.outputs[0],mx.inputs[6]); l.new(sp.outputs[0],mx.inputs[7]); l.new(mx.outputs[2],p.inputs['Base Color'])
    rr=n.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value=rough*.6; rr.inputs['To Max'].default_value=rough*1.3
    l.new(big.outputs['Fac'],rr.inputs['Value']); l.new(rr.outputs[0],p.inputs['Roughness'])
    b1=n.new('ShaderNodeBump'); b1.inputs['Strength'].default_value=bump; b1.inputs['Distance'].default_value=.02
    ad=n.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=.35
    l.new(fine.outputs['Fac'],ad.inputs[0]); l.new(big.outputs['Fac'],ad.inputs[2]); l.new(ad.outputs[0],b1.inputs['Height']); l.new(b1.outputs[0],p.inputs['Normal'])
    return m
def metal(name,c,rough):
    m,n,l=mat(name); p=n['Principled BSDF']; p.inputs['Base Color'].default_value=(*c,1); p.inputs['Metallic'].default_value=1
    g=n.new('ShaderNodeNewGeometry'); t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=14; t.inputs['Detail'].default_value=8; l.new(g.outputs['Position'],t.inputs['Vector'])
    r=n.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value=rough*.5; r.inputs['To Max'].default_value=rough*1.6; l.new(t.outputs['Fac'],r.inputs['Value']); l.new(r.outputs[0],p.inputs['Roughness'])
    b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.08; b.inputs['Distance'].default_value=.01; l.new(t.outputs['Fac'],b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal'])
    return m
def emit(name,c,s):
    m,n,l=mat(name); n.remove(n['Principled BSDF']); e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=(*c,1); e.inputs[1].default_value=s
    l.new(e.outputs[0],n['Material Output'].inputs[0]); return m
def plain(name,c,rough,sss=0):
    m,n,l=mat(name); p=n['Principled BSDF']; p.inputs['Base Color'].default_value=(*c,1); p.inputs['Roughness'].default_value=rough; return m
WALL=stone('wall',(.11,.032,.024),(.27,.10,.066),.6,.5)
PIL=stone('pillar',(.15,.082,.056),(.36,.215,.145),.4,.35,1.4)
FLOOR=stone('floor',(.025,.016,.014),(.07,.042,.034),.16,.08,.8)
BRASS=metal('brass',(.83,.50,.16),.24); GOLD=metal('gold',(.95,.60,.20),.2)
NAME=metal('name',(.93,.60,.23),.36); NAME.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.72
FLAME=emit('flame',(1,.37,.10),1.75); CLAY=plain('clay',(.30,.09,.04),.7); WICK=plain('oil',(.5,.22,.04),.12)
MARI=[plain('m1',(.95,.28,.01),.75),plain('m2',(.95,.42,.02),.75)]; LEAF=plain('leaf',(.03,.12,.03),.5); BLACK=plain('black',(.004,.003,.003),.9)
# ---------- helpers
def obj(name,me,m,loc=(0,0,0),smooth=False):
    o=bpy.data.objects.new(name,me); col.objects.link(o); o.location=loc
    if m: me.materials.append(m) if not me.materials else None
    if smooth: 
        for f in me.polygons: f.use_smooth=True
    return o
def box(x0,x1,y0,y1,z0,z1,m,bev=.015):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); me=bpy.data.meshes.new('box')
    for v in bm.verts: v.co=Vector((v.co.x*(x1-x0),v.co.y*(y1-y0),v.co.z*(z1-z0)))
    if bev: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bev,segments=2,affect='EDGES')
    bm.to_mesh(me); return obj('box',me,m,((x0+x1)/2,(y0+y1)/2,(z0+z1)/2))
LA={}
def lathe(prof,m,loc,seg=48,smooth=True,rot=0,key=None):
    if key in LA: o=bpy.data.objects.new('l',LA[key]); col.objects.link(o); o.location=loc; return o
    vs=[];fs=[]
    for r,z in prof:
        for i in range(seg): a=rot+2*math.pi*i/seg; vs.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(prof)-1):
        for i in range(seg): k=(i+1)%seg; fs.append((j*seg+i,j*seg+k,(j+1)*seg+k,(j+1)*seg+i))
    fs.append(tuple(reversed(range(seg)))); fs.append(tuple((len(prof)-1)*seg+i for i in range(seg)))
    me=bpy.data.meshes.new('lathe'); me.from_pydata(vs,[],fs); o=obj('lathe',me,m,loc,smooth)
    if smooth: 
        me.set_sharp_from_angle(angle=math.radians(38))
    if key: LA[key]=me
    return o
def ball(r,m,loc,sc_=(1,1,1),key=None,sub=2,rot=(0,0,0)):
    key=key or('b',m.name,r,sub)
    if key not in LA:
        bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=r); me=bpy.data.meshes.new('ball'); bm.to_mesh(me); me.materials.append(m); LA[key]=me
        for f in me.polygons: f.use_smooth=True
    o=bpy.data.objects.new('b',LA[key]); col.objects.link(o); o.location=loc; o.scale=sc_; o.rotation_euler=rot; return o
def light(loc,w,c=(1,.52,.20),r=.05):
    d=bpy.data.lights.new('p','POINT'); d.energy=w; d.color=c; d.shadow_soft_size=r; o=bpy.data.objects.new('p',d); col.objects.link(o); o.location=loc; return o
FL=[]; FRONT=False
def flame(loc,s=1,w=0):
    FL.append((loc[0],loc[1],loc[2]+.04*s,s,FRONT))
    lathe([(0.001,0),(.011,.008),(.017,.024),(.014,.045),(.007,.068),(.0005,.092)],FLAME,loc,12,key='flame').scale=(s,s,s)
    if w: light((loc[0],loc[1]-.02,loc[2]+.05*s),w,r=.02)
def flower(loc,r):
    # A marigold: ruffled ball.
    m=random.choice(MARI); key=('f',m.name)
    if key not in LA:
        bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=4,radius=1)
        for v in bm.verts:
            n=v.co.normalized(); v.co=n*(1+.16*math.sin(n.x*17+n.z*5)*math.sin(n.y*19)*math.cos(n.z*15+n.x*7)); v.co.z*=.72
        me=bpy.data.meshes.new('fl'); bm.to_mesh(me); me.materials.append(m); LA[key]=me
    o=bpy.data.objects.new('f',LA[key]); col.objects.link(o); o.location=loc; o.scale=(r,r,r); o.rotation_euler=[random.uniform(-.5,.5) for _ in'xyz']
def strand(p0,p1,sag,r=.05):
    a,b=Vector(p0),Vector(p1); L=(b-a).length+sag*.8; n=int(L/(r*1.25))
    for i in range(n+1):
        t=i/n; p=a.lerp(b,t); p.z-=sag*4*t*(1-t)
        flower(p+Vector((random.uniform(-1,1),random.uniform(-1,1),0))*r*.12,r*random.uniform(.92,1.1))
# ---------- Malayalam words in cast brass, one object per letter
WORDS=json.load(open(os.path.join(HERE,'name.json')))
def letters(line,width,x,z,depth=.055,bevel=.006,res=1,m=None):
    # `width` is the inked width and `x` the left edge of the ink.
    d=WORDS[line]; LO=75; k=width/(d['w']-2*LO); by={}
    for c in d['c']: by.setdefault((c[0],c[1]),[]).append(c[2:])
    parts=[]
    for cs in by.values():
        # Strokes that overlap would cut holes in each other, so each outline
        # becomes its own object, together with the holes that belong inside it.
        loops=[]
        for c in cs:
            if c[0]=='M': loops.append([])
            loops[-1].append(c)
        P=[[(c[-2],c[-1]) for c in L if len(c)>1] for L in loops]
        size=[sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(q,q[1:]+q[:1]))/2 for q in P]
        solid=max(size,key=abs)>0; out=[i for i in range(len(P)) if (size[i]>0)==solid]; mine={i:list(loops[i]) for i in out}
        def inside(p,q): return sum((a[1]>p[1])!=(b[1]>p[1]) and p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0] for a,b in zip(q,q[1:]+q[:1]))%2
        for i in range(len(P)):
            if i in out: continue
            home=[j for j in out if sum(inside(p,P[j]) for p in P[i])>len(P[i])/2]
            if home: mine[min(home,key=lambda j:abs(size[j]))]+=loops[i]
        parts+=mine.values()
    for i,cs in enumerate(parts):   # a hair apart in depth, as faces that coincide turn black
        cu=bpy.data.curves.new('g','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=depth; cu.bevel_depth=bevel; cu.bevel_resolution=res; cu.resolution_u=10
        pts=[]
        def flush():
            nonlocal pts
            if len(pts)<2: pts=[]; return
            if (pts[0][1]-pts[-1][1]).length<1e-5: pts[0]=(pts[-1][0],pts[0][1],pts[0][2]); pts.pop()
            s=cu.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1); s.use_cyclic_u=True
            for b,(hl,co,hr) in zip(s.bezier_points,pts):
                b.handle_left_type=b.handle_right_type='FREE'; b.co=(*co,0); b.handle_left=(*hl,0); b.handle_right=(*hr,0)
            pts=[]
        for c in cs:
            v=[Vector((c[i]*k,c[i+1]*k)) for i in range(1,len(c),2)]
            if c[0]=='M': flush(); pts=[(v[0],v[0],v[0])]
            elif c[0] in'LQC':
                p0=pts[-1][1]; 
                if c[0]=='L': c1,c2,p=p0.lerp(v[0],1/3),p0.lerp(v[0],2/3),v[0]
                elif c[0]=='Q': c1,c2,p=p0.lerp(v[0],2/3),v[1].lerp(v[0],2/3),v[1]
                else: c1,c2,p=v
                pts[-1]=(pts[-1][0],pts[-1][1],c1); pts.append((c2,p,p))
        flush()
        cu.materials.append(m or NAME); o=bpy.data.objects.new('g',cu); col.objects.link(o); o.location=(x-LO*k,-.10-i*.0004,z); o.rotation_euler=(math.pi/2,0,0)
def area(loc,rot,size,w,c):
    d=bpy.data.lights.new('a','AREA'); d.energy=w; d.color=c; d.size=size; o=bpy.data.objects.new('a',d); col.objects.link(o); o.location=loc; o.rotation_euler=rot; o.visible_camera=False
def render(w,h):
    r=sc.render; r.engine='CYCLES'; r.resolution_x,r.resolution_y=w,h; r.resolution_percentage=PCT; r.filepath=OUT; r.image_settings.file_format='PNG'
    c=sc.cycles; c.samples=SPP; c.use_denoising=True; c.max_bounces=6; c.sample_clamp_indirect=4; c.caustics_reflective=False; c.caustics_refractive=False
    c.device='CPU'
    sc.view_settings.view_transform='Standard'
    if MODE not in('back','phone'): r.film_transparent=True; r.image_settings.color_mode='RGBA'
    bpy.ops.render.render(write_still=True)
def polished(top):
    # Brass that is paler at the top of each line and deeper at its foot.
    m=NAME.copy(); n,l=m.node_tree.nodes,m.node_tree.links; tc=n.new('ShaderNodeTexCoord'); sx=n.new('ShaderNodeSeparateXYZ'); mr=n.new('ShaderNodeMapRange')
    mr.inputs['From Max'].default_value=top; g=ramp(n,[(0,(.72,.38,.09)),(.45,(.95,.62,.20)),(1,(1,.88,.54))])
    l.new(tc.outputs['Object'],sx.inputs[0]); l.new(sx.outputs[1],mr.inputs['Value']); l.new(mr.outputs[0],g.inputs[0]); l.new(g.outputs[0],n['Principled BSDF'].inputs['Base Color']); return m
if MODE in('mantra','title'):
    # Letters alone, seen slightly from below so their depth shows.
    if MODE=='mantra':
        size,W_,zc=(2400,130),10,.095; k=(W_-.1-.42)/(WORDS['narayana']['w']+WORDS['venkitesa']['w']-300); a=k*(WORDS['narayana']['w']-150)
        m=polished(.27); letters('narayana',a,-4.95,0,.05,.007,2,m); letters('venkitesa',W_-.1-.42-a,-4.95+a+.42,0,.05,.007,2,m)
    else:
        size,W_,zc=(1200,490),3.3,.0; letters('name',3.2,-1.6,0,m=polished(.5)); letters('title',3.2,-1.6,-.55,.034,.004,m=polished(.17))
    for i in range(-4,5): area((i*W_/7,-1.6,1.5),(math.radians(48),0,0),.7,10 if MODE=='mantra' else 2.6,(1,.92,.76))
    area((0,-7,2.5),(math.radians(72),0,0),9,170,(1,.92,.76)); area((0,-1.2,-1.6),(math.radians(142),0,0),W_*.8,14,(1,.36,.12))
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.16,.07,1); w.node_tree.nodes['Background'].inputs[1].default_value=.5
    T=math.radians(16); cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=W_; co=bpy.data.objects.new('c',cam); col.objects.link(co); co.location=(0,-.1-9*math.cos(T),zc-9*math.sin(T)); co.rotation_euler=(math.pi/2+T,0,0); sc.camera=co
    render(*size); sys.exit()
# ---------- architecture (metres). Wall face at y=0, camera in front.
DX=2.6; W=1.36; Z0=.42; H=4.12     # doorway centre, half width, sill, height
box(-9,12,-9,2,-.2,0,FLOOR,0)
box(-9,12,2,2.2,0,6,BLACK,0)
# coursed granite wall
z=0;row=0
while z<5.6:
    h=[.62,.5,.56][row%3]; x=-9-(row%2)*.7
    while x<12:
        w=random.uniform(1.25,1.9); a,b=x,x+w; x=b
        for lo,hi in((a,min(b,DX-W-.3)),(max(a,DX+W+.3),b)):
            if hi-lo>.05: d=random.uniform(-.012,.012); box(lo+.006,hi-.006,d,.7,z+.006,z+h-.006,WALL,.02)
    z+=h;row+=1
# plinth, and a carved band of lotus petals along the top of the wall
for lo,hi in((-9,DX-W-.4),(DX+W+.4,12)):
    box(lo,hi,-.09,.1,0,.2,PIL,.03); box(lo,hi,-.07,.1,4.29,4.35,PIL,.015); box(lo,hi,-.05,.1,4.35,5,PIL,.01)
    for i in range(int((hi-lo)/.17)):
        px=lo+.1+i*.17; ball(1,PIL,(px,-.05,4.47),(.072,.045,.115),sub=3); ball(1,PIL,(px,-.085,4.44),(.034,.022,.06),sub=3); ball(1,PIL,(px+.085,-.045,4.57),(.045,.025,.09),sub=3)
# door frame: stone jambs, stepped brass, rows of bosses
for s in(-1,1):
    e=DX+s*W
    lo,hi=sorted((e+s*.10,e+s*.40)); box(lo,hi,-.16,.7,0,5.6,PIL,.02)
    lo,hi=sorted((e,e+s*.13)); box(lo,hi,-.10,.7,Z0,5.6,BRASS,.018)
    lo,hi=sorted((e+s*.05,e+s*.085)); box(lo,hi,-.125,0,Z0,5.6,GOLD,.012)
    for i in range(44): ball(.022,GOLD,(e+s*.26,-.165,Z0+.1+i*.115),(1,.7,1))
box(DX-W-.4,DX+W+.4,-.16,.7,Z0+H+.12,5.6,PIL,.02); box(DX-W-.1,DX+W+.1,-.11,.7,Z0+H,Z0+H+.13,BRASS,.018)
# steps
for i in range(3): box(DX-W-.5-.32*(2-i),DX+W+.5+.32*(2-i),-1.35+.42*i,.3,.14*i,.14*(i+1),PIL,.02)
# the Lord: the approved picture, unlit so its colours stay exact
img=bpy.data.images.load(os.path.join(HERE,'../../src/assets/art/deity-realistic.webp')); m,n,l=mat('lord'); n.remove(n['Principled BSDF']); t=n.new('ShaderNodeTexImage'); t.image=img; e=n.new('ShaderNodeEmission'); l.new(t.outputs[0],e.inputs[0]); l.new(e.outputs[0],n['Material Output'].inputs[0])
me=bpy.data.meshes.new('lord'); hh=H+.06; ww=hh*2/3; me.from_pydata([(-ww/2,0,0),(ww/2,0,0),(ww/2,0,hh),(-ww/2,0,hh)],[],[(0,1,2,3)]); u=me.uv_layers.new()
for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)]): u.data[i].uv=c
obj('lord',me,m,(DX,.06,Z0-.02))
# pillars: square base, octagonal shaft, lotus blocks, bracket capital
def pillar(x,y):
    q=.27; box(x-q-.06,x+q+.06,y-q-.06,y+q+.06,0,.16,PIL,.025); box(x-q,x+q,y-q,y+q,.16,.92,PIL,.02)
    P=[(.27,0),(.29,.03),(.29,.07),(.25,.10),(.235,.14),(.235,.62),(.26,.66),(.26,.72),(.235,.76),(.235,.80)]
    lathe([(r*1.06,z) for r,z in P],PIL,(x,y,.92),8,False,math.pi/8)
    box(x-q,x+q,y-q,y+q,1.72,2.36,PIL,.02)
    lathe([(r*1.06,z*1.25) for r,z in P],PIL,(x,y,2.36),8,False,math.pi/8)
    lathe([(.25,0),(.31,.05),(.33,.10),(.30,.15),(.24,.18),(.27,.22),(.36,.30),(.36,.34)],PIL,(x,y,3.36),48)
    box(x-q-.1,x+q+.1,y-q-.1,y+q+.1,3.70,3.86,PIL,.02); box(x-.75,x+.75,y-.2,y+.2,3.86,4.12,PIL,.06); box(x-q,x+q,y-q,y+q,4.12,6,PIL,.02)
    for zc in(.54,2.04):
        for ring,cnt,L_ in((.135,12,.062),(.075,8,.045)):
            for k in range(cnt):
                a=2*math.pi*k/cnt+(.2 if ring<.1 else 0); ball(1,PIL,(x+ring*math.cos(a),y-q-.004,zc+ring*math.sin(a)),(L_,.022,L_*.48),rot=(0,-a,0),sub=3)
        ball(.036,PIL,(x,y-q-.01,zc),(1,.8,1),sub=3)
for x in(.32,4.88,-5.32,-7.7,7.4): pillar(x,-1.0)
# hanging lamps
def hanging(x,y,z,top=6):
    lathe([(.004,0),(.004,top-z-.5)],BRASS,(x,y,z+.5),8)
    for i in range(int((top-z-.5)/.075)): ball(.017,BRASS,(x,y,z+.5+i*.075),(1,.55,1.7) if i%2 else(.55,1,1.7))
    lathe([(.002,-.17),(.018,-.15),(.03,-.12),(.016,-.09),(.05,-.06),(.13,-.02),(.21,.03),(.225,.05),(.215,.055),(.13,.03),(.03,.03),(.022,.09),(.05,.13),(.035,.17),(.018,.2),(.07,.23),(.1,.25),(.08,.29),(.03,.35),(.015,.43),(.012,.5)],BRASS,(x,y,z),64,key='hang')
    for k in range(7): a=2*math.pi*k/7+.3; flame((x+.19*math.cos(a),y+.19*math.sin(a),z+.05),.95)
    light((x,y-.05,z+.2),85,r=.12); light((x,y,z-.3),16,r=.1)
before=set(bpy.data.objects); FRONT=True
hanging(-.95,-1.7,2.95); hanging(6.1,-1.6,2.75)
# standing lamps (nilavilakku)
def standing(x,y,s):
    P=[(.24,0),(.25,.02),(.23,.05),(.15,.09),(.07,.13),(.05,.17),(.075,.21),(.05,.25),(.034,.3),(.034,.5),(.06,.54),(.07,.57),(.05,.6),(.032,.64),(.032,.86),(.05,.9),(.036,.94),(.06,.97),(.17,1.01),(.24,1.05),(.25,1.075),(.235,1.08),(.12,1.05),(.03,1.06),(.025,1.12),(.055,1.17),(.045,1.22),(.02,1.27),(.03,1.3),(.012,1.36),(.002,1.42)]
    lathe([(r*s,z*s) for r,z in P],BRASS,(x,y,0),64)
    for k in range(5): a=2*math.pi*k/5-math.pi/2; flame((x+.21*s*math.cos(a),y+.21*s*math.sin(a),1.07*s),1.1)
    light((x,y-.05,1.25*s),70,r=.12)
standing(-.35,-2.0,1.05); standing(5.55,-2.0,1.05)
FRONT=False; lamps=set(bpy.data.objects)-before
# clay lamps along the steps and floor
def diya(x,y,z):
    lathe([(.03,0),(.05,.008),(.072,.03),(.078,.042),(.07,.042),(.055,.03),(.001,.026)],CLAY,(x,y,z),24,key='diya'); flame((x,y-.055,z+.036),.62,3.2)
for i in range(11): diya(DX-2.0+i*.4,-1.27,.14)
for i in range(12): diya(-6.3+i*.52,-.42,0)
# marigolds on the frame, and one swag between the pillars at the left
for s in(-1,1): strand((DX+s*(W+.25),-.24,4.9),(DX+s*(W+.25),-.24,1.35),0,.058); ball(.05,LEAF,(DX+s*(W+.25),-.24,1.26),(1,1,1.4))
# ---------- the name, in cast brass
if not PHONE:
    letters('name',3.2,-4.97,3.6)
    # The small line sits lower, away from the light, so it is a paler, less mirror-like brass.
    small=polished(.17); small.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.35; letters('title',3.2,-4.97,3.05,.034,.004,m=small)
    d=bpy.data.lights.new('s','SPOT'); d.energy=230; d.color=(1,.80,.52); d.spot_size=math.radians(36); d.spot_blend=1; o=bpy.data.objects.new('s',d); col.objects.link(o); o.location=(-3.37,-5.2,4.6); o.rotation_euler=(Vector((-3.37,-.1,3.02))-o.location).to_track_quat('-Z','Y').to_euler(); o.scale=(1,.3,1)
# ---------- light, haze and camera
area((-3.6,-2.6,5.6),(math.radians(38),0,0),1.8,30,(1,.60,.30))
area((-7.4,-10,5.6),(math.radians(90),0,0),7,120,(1,.70,.42))   # what the brass name reflects
sp=bpy.data.lights.new('s','SPOT'); sp.energy=430; sp.color=(1,.72,.42); sp.spot_size=math.radians(31); sp.spot_blend=1; sp.shadow_soft_size=.12; so=bpy.data.objects.new('s',sp); col.objects.link(so); so.location=(-2.9,-4.6,5.3); so.rotation_euler=(Vector((-3.55,-.1,3.6))-so.location).to_track_quat('-Z','Y').to_euler()
area((DX,-5.5,5.2),(math.radians(52),0,0),2.6,40,(1,.62,.34))      # grazes the name
area((1.5,-7,5.5),(math.radians(58),0,0),5,42,(1,.72,.5))            # soft fill
area((DX,-1.2,2.6),(math.radians(-90),0,math.radians(0)),2.4,14,(1,.55,.22))  # glow from the sanctum
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.05,.022,.016,1); w.node_tree.nodes['Background'].inputs[1].default_value=.35
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); col.objects.link(co); co.location=(DX if PHONE else 0,-10,1.75); co.rotation_euler=(math.pi/2,0,0); cam.sensor_width=36; VW=14.7 if PHONE else 16; cam.lens=36*10/VW; cam.shift_y=(.6 if PHONE else .45)/VW; sc.camera=co
sc.render.resolution_x,sc.render.resolution_y=(2700,900) if PHONE else (3200,1000)
from bpy_extras.object_utils import world_to_camera_view as wc
bpy.context.view_layer.update()
json.dump([[round(q.x,5),round(1-q.y,5),round(s_*10/q.z,3)] for *p,s_,f_ in FL if PHONE or f_==(MODE=='front') for q in [wc(sc,co,Vector(p))] if -.05<q.x<1.05],open(OUT.replace('.png','-flames.json'),'w'))
if MODE!='phone':
    # Hidden things still light the scene and cast shadows; the camera just doesn't see them.
    for o in col.objects:
        if o.type in('MESH','CURVE') and (o in lamps)==(MODE=='back'): o.visible_camera=False
render(*((2700,900) if PHONE else (3200,1000)))
