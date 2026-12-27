"""3D model of the new temple, built from its elevation drawing: the pictures in the donate section on Home (view) and on History (wide at the top, steps in the road ahead).
  Blender -b --factory-startup -P scripts/temple-scene/temple.py -- <view|wide|steps|viewstone|side> <out.png> [percent] [samples]
Measurements are read off the drawing: 100 px = 1 unit, centre x=590, ground y=1302. The drawing's right is the front (+x)."""
import os,sys,math
_R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../scripts/hero-scene/scene.py')
_s=open(_R).read(); __file__=_R; exec(_s[:_s.index('# ---------- Malayalam words')])   # shared materials and helpers
from mathutils import Matrix
SIDE=MODE=='side'; WIDE=MODE=='wide'; STEPS=MODE=='steps'; TILED=MODE!='viewstone'   # viewstone: granite roofs instead of terracotta
# Karinkallu: dark grey granite, a little lighter where it is carved
GRAN=stone('gran',(.055,.057,.061),(.135,.136,.136),.55,.4,1.1); WALLM=stone('lat',(.048,.05,.054),(.12,.121,.122),.58,.45,1.3)
CARV=stone('carv',(.10,.10,.102),(.23,.227,.22),.5,.35,1.7); DARK=stone('dk',(.02,.02,.021),(.045,.045,.046),.8,.2)
WOOD=stone('wood',(.10,.04,.018),(.19,.085,.036),.45,.2,2); PAVE=stone('pave',(.17,.155,.135),(.36,.335,.295),.55,.3,.8)
ROOFST=stone('roofst',(.062,.064,.068),(.155,.156,.156),.55,.4,1.0); WALLB=stone('wallb',(.30,.25,.20),(.50,.43,.355),.8,.4,1)
def tilemat():
    m,n,l=mat('tile'); p=n['Principled BSDF']; oi=n.new('ShaderNodeObjectInfo'); r=ramp(n,[(0,(.20,.052,.024)),(.45,(.36,.105,.045)),(.8,(.44,.15,.065)),(1,(.17,.065,.04))]); l.new(oi.outputs['Random'],r.inputs[0])
    g=n.new('ShaderNodeNewGeometry'); t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=2.2; t.inputs['Detail'].default_value=8; l.new(g.outputs['Position'],t.inputs['Vector'])
    q=ramp(n,[(.35,(.45,.43,.40)),(.65,(1.1,1.05,1))]); l.new(t.outputs['Fac'],q.inputs[0]); x=n.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=.85
    l.new(r.outputs[0],x.inputs[6]); l.new(q.outputs[0],x.inputs[7]); l.new(x.outputs[2],p.inputs['Base Color']); p.inputs['Roughness'].default_value=.68; return m
TILE=tilemat(); HIPT=stone('hip',(.22,.07,.035),(.38,.135,.065),.6,.3,1.5); HIP=HIPT if TILED else ROOFST; UNDER=WOOD if TILED else GRAN
sq=math.sqrt(2)
def sqr(prof,m,loc=(0,0,0),depth=1):   # square mouldings: (half width, height) pairs
    o=lathe([(h*sq,z) for h,z in prof],m,loc,4,False,math.pi/4); o.scale=(1,depth,1); return o
def arc(h,z0,z1,b,n=9): return [(h-b+b*math.sin(math.pi*i/n)**.6 if 0<i<n else h-b,z0+(z1-z0)*i/n) for i in range(n+1)]
def tube(pts,r,m,loc=(0,0,0),plane='xz'):
    cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=3; s=cu.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u=True; s.order_u=3
    for q,p in zip(s.points,pts): q.co=(p[0],0,p[1],1) if plane=='xz' else (*p,1)
    cu.materials.append(m); o=bpy.data.objects.new('t',cu); col.objects.link(o); o.location=loc; return o
def slab(poly,y0,y1,m):   # x-z outline given a thickness
    bm=bmesh.new(); a=[bm.verts.new((x,y0,z)) for x,z in poly]; b=[bm.verts.new((x,y1,z)) for x,z in poly]; n=len(a)
    bm.faces.new(a); bm.faces.new(b[::-1])
    for i in range(n): bm.faces.new((a[i],b[i],b[(i+1)%n],a[(i+1)%n]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4]); me=bpy.data.meshes.new('slab'); bm.to_mesh(me); return obj('slab',me,m)
def spiral(cx,cz,r,turns,start,sgn,n=40): return [(cx+r*(1-.82*i/n)*math.cos(start+sgn*2*math.pi*turns*i/n),cz+r*(1-.82*i/n)*math.sin(start+sgn*2*math.pi*turns*i/n)) for i in range(n+1)]
# ---------- plinth (each step measured from the drawing)
sqr([(3.87,0),(3.87,.05),(3.83,.05),(3.80,.10),(3.74,.16),(3.70,.18),(3.70,.34)],GRAN)
sqr([(3.61,.33),(3.61,.74)],GRAN); sqr(arc(3.64,.74,1.10,.13,14),GRAN); sqr([(3.41,1.08),(3.41,1.18)],GRAN)
sqr([(3.33,1.17),(3.33,1.40)],DARK); sqr([(3.42,1.375),(3.42,1.41),(3.37,1.42)],GRAN)
# ---------- one storey, facing -y; copied to the other three sides afterwards
def pilaster(x,y):
    P=[(.075,1.66),(.07,1.7),(.068,2.5),(.092,2.51),(.092,2.55),(.078,2.56),(.088,2.63),(.092,2.69),(.092,2.73),(.08,2.74),(.092,2.8),(.082,2.88),(.092,2.89),(.092,2.91),(.075,2.92),(.105,2.94),(.112,2.98),(.095,3.015),(.13,3.04),(.155,3.07)]
    lathe(P,CARV,(x,y,0),24,key='pil'); sqr([(.19,3.07),(.19,3.115)],CARV,(x,y,0)); lathe([(.06,3.11),(.06,3.17),(.115,3.19),(.12,3.23),(.1,3.27),(.1,3.31)],CARV,(x,y,0),20,key='pilt')
def niche(x,y,low=1.34):
    P=[(.22,low),(.23,1.44),(.23,1.52),(.275,1.55),(.275,1.585),(.225,1.61),(.205,1.63),(.18,1.95),(.20,1.96),(.20,2.03),(.185,2.04),(.225,2.09),(.225,2.14),(.19,2.18),(.25,2.215),(.25,2.235),(.185,2.25),(.185,2.30),(.24,2.32),(.245,2.39),(.265,2.40),(.265,2.42),(.22,2.44),(.215,2.48),(.265,2.50),(.265,2.54),(.23,2.60),(.20,2.64),(.255,2.68),(.26,2.71),(.20,2.75),(.21,2.82),(.215,2.84),(.18,2.85),(.18,2.94),(.215,2.96),(.275,3.02),(.275,3.05),(.26,3.05),(.26,3.24),(.28,3.25),(.28,3.27)]
    D=.5; sqr(P,CARV,(x,y,0),D); f=y-D*.2
    box(x-.105,x+.105,f-.05,f+.1,1.63,2.36,CARV,.012); box(x-.07,x+.07,f-.062,f,1.68,2.29,DARK,.004); box(x-.045,x+.045,f-.075,f,1.70,2.27,CARV,.01)
    for dx,z,r in((-.13,2.56,.06),(.13,2.56,.06),(0,3.13,.075)):
        g=y-D*.27; tube([(x+dx+r*math.cos(a),z+r*1.15*math.sin(a)) for a in[math.pi*(-.15+1.3*i/14) for i in range(15)]],.014,CARV,(0,g-.012,0)); ball(r*.42,CARV,(x+dx,g-.01,z),(1,.6,1.1),key=('k',r),sub=3)
    for dx in(-.18,-.06,.06,.18): box(x+dx*.95-.012,x+dx*.95+.012,y-D*.2-.012,y,2.85,2.94,CARV,.004)
def door(y,real=False):
    box(-.34,-.25,y-.13,y+.1,1.42,2.86,CARV,.01); box(.25,.34,y-.13,y+.1,1.42,2.86,CARV,.01); box(-.25,.25,y-.13,y+.1,2.64,2.86,CARV,.01); box(-.25,.25,y-.13,y+.1,1.42,1.65,CARV,.01)
    box(-.25,.25,y-.142,y-.1,1.50,1.56,DARK,.004); box(-.23,.23,y-.137,y-.1,2.68,2.78,DARK,.003)
    for i in range(7): box(-.215+i*.0635,-.215+i*.0635+.05,y-.15,y-.1,2.69,2.77,CARV,.004)
    for s in(-1,1): lathe([(.05,1.62),(.052,1.7),(.044,2.45),(.06,2.52),(.06,2.56),(.045,2.58),(.07,2.64),(.07,2.68),(.05,2.7),(.075,2.76),(.06,2.79),(.1,2.86)],CARV,(s*.395,y-.05,0),20,key='dp')
    sqr([(.43,2.85),(.47,2.89),(.505,2.905),(.505,2.93),(.46,2.95)],CARV,(0,y-.05,0),.42)
    for s in(-1,1):   # the scrolled crest above the door
        crest=spiral(s*.33,3.03,.075,1.1,0 if s>0 else math.pi,s)[::-1]+[(s*.36,2.965),(s*.27,2.975),(s*.2,3.08),(s*.14,3.2),(s*.09,3.265),(s*.03,3.235)]+spiral(s*.07,3.17,.05,.9,math.pi*.5,s,20)
        tube(crest,.017,CARV,(0,y-.17,0))
    slab([(-.27,2.94),(.27,2.94),(.17,3.1),(.07,3.24),(-.07,3.24),(-.17,3.1)],y-.15,y-.1,CARV)
    if real:
        box(-.25,.25,y-.07,y+.05,1.65,2.64,WOOD,0)
        for s in(-1,1):
            box(min(0,s*.235)+.006*(s>0),max(0,s*.235)-.006*(s<0),y-.095,y-.05,1.66,2.63,WOOD,.008)
            for i in range(4):
                for j in(0,1): ball(.02,BRASS,(s*(.06+.115*j),y-.098,1.79+i*.24),(1,.7,1),key='boss')
        for s in(-1,1): tube([(s*.05+.03*math.cos(a),2.1+.035*math.sin(a)) for a in[2*math.pi*i/12 for i in range(13)]],.006,BRASS,(0,y-.115,0))
    else:
        box(-.25,.25,y-.06,y+.05,1.65,2.64,WALLM,0)
        lathe([(.075,1.65),(.075,1.74),(.052,1.75),(.052,2.06),(.075,2.08),(.08,2.14),(.075,2.2),(.052,2.22),(.052,2.52),(.075,2.53),(.075,2.64)],CARV,(0,y-.07,0),20,key='bal')
def vedika(h,xs,frieze):
    n=int(2*h/.085)
    for i in range(n+1):
        x=-h+.04+i*(2*h-.08)/n
        if abs(x)>.36 and all(abs(abs(x)-q)>.26 for q in xs): ball(1,CARV,(x,-h-.004,1.495),(.027,.018,.042),key='slot',sub=2)
    if not frieze: return
    for i in range(41):   # the row of small beasts, simplified
        x=-3.3+i*.165; y=-3.36
        ball(1,GRAN,(x,y,1.29),(.052,.07,.05),key='bz',sub=3); ball(1,GRAN,(x+.045,y-.045,1.325),(.038,.045,.036),key='bz'); ball(1,GRAN,(x+.06,y-.08,1.31),(.02,.025,.018),key='bz'); ball(1,GRAN,(x-.05,y-.02,1.325),(.018,.03,.035),key='bz')
        for d in(-.035,.035): box(x+d-.014,x+d+.014,y-.06,y,1.19,1.27,GRAN,.004)
        box(x+.05,x+.115,y-.04,y+.05,1.35,1.385,GRAN,.006)
    for i in range(66): box(-3.38+i*.103,-3.38+i*.103+.055,-3.43,-3.3,1.165,1.2,GRAN,.004)
def xform(objs,M):
    out=[]
    for o in objs: c=o.copy(); col.objects.link(c); c.matrix_basis=M@o.matrix_basis; out.append(c)
    return out
def new(fn):
    b=set(col.objects); fn(); return [o for o in col.objects if o not in b]
def turned(fn,M=Matrix(),sides=range(4)):
    objs=new(fn)
    for k in sides: xform(objs,Matrix.Rotation(k*math.pi/2,4,'Z')@M)
    for o in objs: bpy.data.objects.remove(o)
def storey(h,w,xs_pil,xs_niche,frieze):
    vedika(h,xs_niche,frieze); pilaster(-xs_pil[0],-w)
    for s in(-1,1): pilaster(s*xs_pil[1],-w-.02); niche(s*xs_niche[0],-w,1.34 if frieze else 1.425)
VED=lambda h:[(h-.1,1.41),(h-.03,1.41),(h-.03,1.44),(h-.05,1.45),(h-.05,1.54),(h-.02,1.55),(h-.02,1.565),(h+.03,1.62),(h+.03,1.63),(h,1.655),(h-.02,1.69),(h-.2,1.69)]
def courses(h,zs,L,m,out=.018):
    for k,(z0,z1) in enumerate(zip(zs,zs[1:])):
        x=-h-(k%2)*L*.45
        while x<h:
            q=x+L*random.uniform(.8,1.2); a,b=max(x,-h),min(q,h); x=q
            if b-a>.08: box(a+.004,b-.004,-h-out-random.uniform(0,.005),-h+.08,z0+.004,z1-.004,m,.01)
turned(lambda:courses(3.12,[1.68,1.95,2.22,2.49,2.76,3.03,3.3],.8,WALLM)); turned(lambda:courses(3.60,[.345,.545,.74],1.15,GRAN))
sqr(VED(3.33),CARV); sqr([(3.13,1.4),(3.13,3.36)],WALLM); sqr([(3.29,3.27),(3.29,3.38)],CARV)
turned(lambda:storey(3.33,3.2,(3.2,.69),(1.985,),True)); turned(lambda:door(-3.13),sides=(0,2,3)); turned(lambda:door(-3.13,True),sides=(1,))
# upper storey: the same parts, at the drawing's smaller size
K=.80; KZ=.815; U=Matrix.Translation((0,0,6.19-1.42*KZ))@Matrix.Diagonal((K,K,KZ,1))
sqr([(2.07,5.88),(2.07,6.19)],HIP)
for o in new(lambda:(sqr(VED(2.05/K),CARV),sqr([(1.93/K,1.4),(1.93/K,3.36)],WALLM),sqr([(2.0/K,3.27),(2.04/K,3.30),(2.04/K,3.45)],CARV))): o.matrix_basis=U@o.matrix_basis
turned(lambda:storey(2.05/K,1.97/K,(1.97/K,.56/K),(1.24/K,),False),U); turned(lambda:door(-1.93/K),U)
# ---------- roofs
def tilemesh(m):
    sec=[(-.075,0),(-.03,.004),(.02,.0),(.032,.018),(.05,.028),(.068,.018),(.08,0)]; L=.40; v=[];f=[]
    for y,dz in((0,-.03),(0,0),(.04,.006),(L,0)): v+=[(x,y,z+dz if dz>=0 else z-.03) for x,z in sec]
    n=len(sec)
    for j in range(3):
        for i in range(n-1): f.append((j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i))
    me=bpy.data.meshes.new('tile'); me.from_pydata(v,[],f); me.materials.append(m); return me
TT=tilemesh(TILE); TM=TT if TILED else tilemesh(ROOFST)
def roof(face,hip,wall,eave_z,pend):
    # solid under the tiles, a timber eave board, then rafters below
    sqr([(face[0][0]-.05,eave_z)]+[(h-.05,z-.05) for h,z in face],UNDER)
    sqr([(face[0][0]+.0,eave_z-.02),(face[0][0]+.0,eave_z+.05)],UNDER)
    L=[0]
    for a,b in zip(face,face[1:]): L.append(L[-1]+math.dist(a,b))
    def at(s):
        for i in range(len(L)-1):
            if s<=L[i+1]+1e-6: t=(s-L[i])/(L[i+1]-L[i]); return [face[i][j]+(face[i+1][j]-face[i][j])*t for j in(0,1)]
        return face[-1]
    def tiles():
        s=0;row=0
        while s<L[-1]-.12:
            h,z=at(s); h2,z2=at(min(s+.32,L[-1])); up=Vector((0,h-h2,z2-z)).normalized(); X=Vector((1,0,0)); N=X.cross(up); n=int((h-.02)/.152)
            for i in range(-n-1,n+2):
                x=i*.152+(row%2)*.076
                if abs(x)>h+.06: continue
                o=bpy.data.objects.new('tl',TM); col.objects.link(o); j=random.uniform(-.006,.006); p=Vector((x+j,-h,z))+N*(.035+random.uniform(0,.008))
                u2=(up-N*.055).normalized(); n2=X.cross(u2); M=Matrix((X,u2,n2)).transposed().to_4x4(); M.translation=p; M=M@Matrix.Rotation(random.uniform(-.012,.012),4,'Z'); o.matrix_basis=M
                if abs(x)+.09>h2:   # cut the edge tiles along the hip
                    e=1 if x>0 else -1; bm=bmesh.new(); bm.from_mesh(TM); bm.transform(M); bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,-.03,0),plane_no=(e,1,0),clear_outer=True)
                    me=bpy.data.meshes.new('cut'); bm.to_mesh(me); me.materials.append(TM.materials[0]); o.data=me; o.matrix_basis=Matrix()
            s+=.305;row+=1
        nr=int(2*face[0][0]/.32)
        for i in range(nr+1):   # rafters
            x=-face[0][0]+.12+i*(2*face[0][0]-.24)/nr; box(x-.035,x+.035,-face[0][0]+.03,-wall,eave_z-.075,eave_z-.01,UNDER,.006)
        lathe([(.002,-.30),(.03,-.27),(.05,-.22),(.05,-.12),(.09,-.1),(.1,-.05),(.07,0)],BRASS,(-pend,-pend,eave_z-.02),20,key='pend')
    turned(tiles)
    def ridge():   # one hip, along the diagonal, flaring up at the eave
        v=[];f=[]; w=.10
        for i,(h,z) in enumerate(hip):
            t=.27 if i<len(hip)-2 else(.17 if i==len(hip)-2 else .07)
            c=Vector((-h,-h,z)); q=Vector((1,-1,0)).normalized()
            for a,b in((-w*1.15,-t),(-w,-.035),(-w*.5,0),(w*.5,0),(w,-.035),(w*1.15,-t)): p=c+q*a; v.append((p.x,p.y,z+b))
        for i in range(len(hip)-1):
            for k in range(6): f.append((i*6+k,i*6+(k+1)%6,(i+1)*6+(k+1)%6,(i+1)*6+k))
        f.append(tuple(range(5,-1,-1))); f.append(tuple((len(hip)-1)*6+k for k in range(6)))
        me=bpy.data.meshes.new('hip'); me.from_pydata(v,[],f); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); bm.to_mesh(me); obj('hip',me,HIP)
    turned(ridge)
roof([(4.62,3.36),(4.32,3.62),(3.95,3.98),(3.4,4.53),(2.08,5.90)],[(2.0,6.17),(2.9,5.27),(3.6,4.57),(3.9,4.27),(4.15,4.02),(4.35,3.86),(4.55,3.73),(4.70,3.65),(4.78,3.61)],3.2,3.36,4.03)
roof([(3.16,7.90),(2.9,8.10),(2.6,8.39),(2.2,8.80),(.22,10.93)],[(.10,11.22),(1.1,10.13),(2.0,9.14),(2.4,8.70),(2.65,8.47),(2.9,8.29),(3.12,8.18),(3.33,8.13)],1.98,7.88,2.58)
sqr([(.30,10.82),(.27,11.06),(.17,11.18),(.10,11.33)],HIP)
lathe([(.13,11.2),(.09,11.35),(.075,11.48),(.09,11.5),(.17,11.55),(.225,11.63),(.225,11.69),(.17,11.77),(.09,11.82),(.07,11.88),(.10,11.9),(.155,11.95),(.16,12.0),(.10,12.06),(.05,12.1),(.04,12.2),(.022,12.4),(.05,12.46),(.05,12.5),(.02,12.55),(.002,12.6)],BRASS,(0,0,0),48)
# ---------- entrance steps, with the lion-headed, scrolled handrails
W2=1.02
box(3.6,4.65,-W2,W2,.17,.34,GRAN,.012); box(3.6,4.76,-W2-.1,W2+.1,.05,.18,GRAN,.04); box(3.6,4.82,-W2-.16,W2+.16,0,.055,GRAN,.012)
for i in range(6): box(3.3,4.50-.19*i,-.66,.66,.33+.18*i-(.02 if i else 0),.33+.18*(i+1),GRAN,.014)
top=[(3.55,1.40),(3.75,1.40),(3.95,1.37),(4.10,1.27),(4.21,1.12),(4.28,.95),(4.32,.75),(4.35,.58),(4.42,.42)]; low=[(4.40,.34),(4.28,.36),(4.22,.47),(4.2,.70),(4.13,.90),(4.02,1.04),(3.88,1.13),(3.55,1.13)]
for s in(-1,1):
    y=s*.80; slab(top+low,y-.12,y+.12,GRAN)
    for off in(-.09,0,.09): tube([(x,z+.005) for x,z in top],.032,GRAN,(0,y+off,0))
    for e in(-.125,.125): tube([(x*.55+a*.45,z*.55+b*.45) for (x,z),(a,b) in zip(top[1:8],[(3.6,1.13),(3.88,1.13),(4.02,1.04),(4.13,.90),(4.2,.70),(4.22,.47),(4.28,.36)])],.018,GRAN,(0,y+e,0))
    o=lathe([(.10,-.13),(.13,-.12),(.13,.12),(.10,.13)],GRAN,(4.48,y,.50),32); o.rotation_euler=(math.pi/2,0,0)
    for e in(-.13,.13): tube(spiral(4.48,.50,.145,2.1,-math.pi/2,1),.02,GRAN,(0,y+e,0))
    ball(1,GRAN,(3.52,y,1.30),(.17,.155,.15),key='hd',sub=4); ball(1,GRAN,(3.65,y,1.25),(.10,.12,.08),key='hd'); ball(1,GRAN,(3.62,y,1.36),(.06,.13,.05),key='hd')
    for e in(-1,1): ball(1,DARK,(3.66,y+e*.075,1.345),(.02,.02,.02),key='ey'); ball(1,GRAN,(3.47,y+e*.13,1.40),(.05,.03,.06),key='hd')
# ---------- setting
MX=10.5   # centre of the nadu mandapam, on the axis of the entrance
def finial(x,y,z,k):
    P=[(.13,11.2),(.09,11.35),(.075,11.48),(.09,11.5),(.17,11.55),(.225,11.63),(.225,11.69),(.17,11.77),(.09,11.82),(.07,11.88),(.10,11.9),(.155,11.95),(.16,12.0),(.10,12.06),(.05,12.1),(.04,12.2),(.022,12.4),(.05,12.46),(.05,12.5),(.02,12.55),(.002,12.6)]
    lathe([(a*k,(b-11.2)*k) for a,b in P],BRASS,(x,y,z),48)
def mandapam():
    c=(MX,0,0)
    sqr([(2.72,0),(2.72,.10),(2.66,.12),(2.60,.18),(2.60,.36)],GRAN,c); sqr(arc(2.58,.36,.60,.09,12),GRAN,c); sqr([(2.46,.58),(2.46,.66),(2.55,.68),(2.55,.80),(2.50,.82)],CARV,c)
    for sx_ in(-1,1):
        for sy_ in(-1,1):
            x,y=MX+sx_*1.78,sy_*1.78; q=.24
            box(x-.33,x+.33,y-.33,y+.33,.80,.93,CARV,.02); box(x-q,x+q,y-q,y+q,.93,1.42,CARV,.015)
            lathe([(.25,1.42),(.27,1.45),(.27,1.49),(.225,1.53),(.215,1.95),(.245,1.98),(.245,2.03),(.215,2.07)],CARV,(x,y,0),8,False,math.pi/8)
            box(x-q*.94,x+q*.94,y-q*.94,y+q*.94,2.07,2.42,CARV,.015); lathe([(.20,2.42),(.25,2.46),(.27,2.52),(.22,2.57),(.30,2.66),(.30,2.70)],CARV,(x,y,0),40)
            box(x-.36,x+.36,y-.36,y+.36,2.70,2.80,CARV,.015); box(x-.62,x+.62,y-.15,y+.15,2.80,2.98,CARV,.05); box(x-.15,x+.15,y-.62,y+.62,2.80,2.98,CARV,.05)
            for zc in(1.17,2.245):   # a lotus on each face of the pillar blocks
                for k in range(4):
                    d=Vector((math.sin(k*math.pi/2),-math.cos(k*math.pi/2),0)); t=Vector((d.y,-d.x,0)); w_=q if zc<2 else q*.94
                    for i in range(8):
                        a=2*math.pi*i/8; pos=Vector((x,y,zc))+d*(w_+.002)+t*(.075*math.cos(a))+Vector((0,0,.075*math.sin(a))); ball(1,CARV,pos,(.045,.045,.045) if False else(.03+.012*abs(t.x),.03+.012*abs(t.y),.03),key='lp',sub=2)
                    ball(.03,CARV,Vector((x,y,zc))+d*(w_+.008),key='lc')
    for e in(-1,1): box(MX-2.05,MX+2.05,e*1.78-.17,e*1.78+.17,2.98,3.22,CARV,.02); box(MX+e*1.78-.17,MX+e*1.78+.17,-2.05,2.05,2.98,3.22,CARV,.02)
    # a tiled roof made the same way as the temple's
    def top():
        roof([(3.10,3.24),(2.85,3.42),(2.5,3.72),(.22,5.72)],[(.10,5.98),(1.2,5.08),(2.2,4.20),(2.6,3.87),(2.9,3.68),(3.15,3.56),(3.34,3.51)],1.95,3.22,2.62)
        sqr([(.30,5.60),(.27,5.84),(.17,5.95),(.10,6.08)],HIP)
    objs=new(top); xform(objs,Matrix.Translation(c))
    for o in objs: bpy.data.objects.remove(o)
    finial(MX,0,5.97,.85)
BAY=2.28
def cloister(length,M):
    """A straight run of the chuttambalam: along +x from 0, open towards -y, with a solid boundary wall behind."""
    def bay():
        box(.004,BAY-.004,-.12,3.5,0,.16,GRAN,.012); box(.004,BAY-.004,0,3.5,.16,.50,GRAN,.015); box(.004,BAY-.004,-.05,3.5,.50,.58,CARV,.015)
        q=.15; box(-q-.04,q+.04,.28-q-.04,.28+q+.04,.58,.70,CARV,.012); box(-q,q,.28-q,.28+q,.70,1.15,CARV,.012); lathe([(.155,1.15),(.17,1.18),(.145,1.24),(.135,2.0),(.16,2.03),(.16,2.08),(.14,2.12),(.2,2.22),(.2,2.26)],CARV,(0,.28,0),8,False,math.pi/8,key='cp'); box(-.45,.45,.18,.38,2.26,2.40,CARV,.04)
        box(0,BAY,.14,.42,2.40,2.58,WOOD,0); z=.58
        for j,zt in enumerate((.98,1.38,1.78,2.18,2.58)):   # boundary wall in stone courses
            for e in(0,1): x0=e*BAY/2+(j%2)*BAY/4; box(x0+.006,x0+BAY/2-.006,3.0,3.5,z+.006,zt-.006,WALLB,.012)
            z=zt
        ez,rz=2.50,4.15; ey,ry=-.62,1.62
        for y0,z0,y1,z1 in((ey,ez,ry,rz),(3.95,ez,ry,rz)):
            me=bpy.data.meshes.new('rf'); me.from_pydata([(0,y0,z0),(BAY,y0,z0),(BAY,y1,z1),(0,y1,z1)],[],[(0,1,2,3)]); obj('rf',me,WOOD)
        box(0,BAY,ey-.03,ey+.01,ez-.06,ez+.05,WOOD,0)
        for i in range(6): 
            x=BAY*(i+.5)/6; o=box(-.03,.03,0,1.15,-.04,.04,WOOD,0); o.location=Vector((x,ey+.02,ez-.05))+Vector((0,.42,.31)); o.rotation_euler=(math.atan2(rz-ez,ry-ey),0,0)
        up=Vector((0,ry-ey,rz-ez)); n=int(up.length/.305)+1; up.normalize(); N=Vector((1,0,0)).cross(up)
        for j in range(n):
            for i in range(15):
                u2=(up-N*.055).normalized(); n2=Vector((1,0,0)).cross(u2); T=Matrix((Vector((1,0,0)),u2,n2)).transposed().to_4x4(); T.translation=Vector((.076+i*.152+(j%2)*.03+random.uniform(-.005,.005),ey,ez))+up*(j*.305)+N*(.035+random.uniform(0,.008))
                o=bpy.data.objects.new('tl',TT); col.objects.link(o); o.matrix_basis=T@Matrix.Rotation(random.uniform(-.014,.014),4,'Z')
        tube([(0,ry,rz+.09),(BAY,ry,rz+.09)],.11,HIPT,plane='3d')
    objs=new(bay)
    for i in range(int(length/BAY)+1): xform(objs,M@Matrix.Translation((i*BAY,0,0)))
    for o in objs: bpy.data.objects.remove(o)
if not SIDE:
    mandapam()
    if WIDE: cloister(150,Matrix.Translation((-85,12.5,0)))
    else:
        cloister(46,Matrix.Translation((-19.5,12.5,0)))
        cloister(34,Matrix.Translation((-13.0,-20,0))@Matrix.Rotation(math.pi/2,4,'Z'))
        cloister(34,Matrix.Translation((25.0,16,0))@Matrix.Rotation(-math.pi/2,4,'Z'))
    box(-90,90,-90,90,-.3,-.012,DARK,0); X_=(-70,62) if WIDE else(-14,26); y=-46 if WIDE else -27   # courtyard paving in uneven granite slabs
    while y<13:
        d=random.uniform(.95,1.45); x=X_[0]-random.uniform(0,1.5)
        while x<X_[1]: q=random.uniform(1.2,2.5); box(x+.011,x+q-.011,y+.011,y+d-.011,-.06,random.uniform(0,.009),PAVE,.012); x+=q
        y+=d
def diya(x,y,z,w):
    lathe([(.03,0),(.05,.008),(.072,.03),(.078,.042),(.07,.042),(.055,.03),(.001,.026)],CLAY,(x,y,z),24,key='diya').scale=(1.3,1.3,1.3); flame((x,y,z+.05),1.0,w)
def area(loc,to,size,w,c):
    d=bpy.data.lights.new('a','AREA'); d.energy=w; d.color=c; d.size=size; o=bpy.data.objects.new('a',d); col.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; N_=w.node_tree.nodes; bg=N_['Background']
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); col.objects.link(co); sc.camera=co
if SIDE:   # same view as the drawing, to compare
    bg.inputs[0].default_value=(1,1,1,1); bg.inputs[1].default_value=.7; area((-8,-16,14),(0,0,5),6,2600,(1,1,1))
    cam.type='ORTHO'; cam.ortho_scale=13.81; co.location=(-.03,-40,13.02-6.905); co.rotation_euler=(math.pi/2,0,0); size=(1174,1381)
else:
    for e in(-1,1):
        for i in range(0,6,1): diya(4.50-.19*i+.09,e*.55,.33+.18*i+(.18 if i==0 else 0)*0,.3) if i else None
    tc=N_.new('ShaderNodeTexCoord'); sx=N_.new('ShaderNodeSeparateXYZ'); g=ramp(N_,[(0,(.78,.80,.80)),(.12,(.66,.75,.83)),(.45,(.30,.47,.68)),(.8,(.16,.31,.55))]); k=w.node_tree.links
    mp=N_.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.6,1.6,5.5); cl=N_.new('ShaderNodeTexNoise'); cl.inputs['Scale'].default_value=1.7; cl.inputs['Detail'].default_value=9; cl.inputs['Roughness'].default_value=.58; cr=ramp(N_,[(.44,(0,0,0)),(.68,(1,1,1))]); mxs=N_.new('ShaderNodeMix'); mxs.data_type='RGBA'; mxs.inputs[7].default_value=(.93,.92,.90,1)
    k.new(tc.outputs['Generated'],sx.inputs[0]); k.new(sx.outputs[2],g.inputs[0]); k.new(tc.outputs['Generated'],mp.inputs[0]); k.new(mp.outputs[0],cl.inputs['Vector']); k.new(cl.outputs['Fac'],cr.inputs[0]); k.new(cr.outputs[0],mxs.inputs[0]); k.new(g.outputs[0],mxs.inputs[6]); k.new(mxs.outputs[2],bg.inputs[0]); bg.inputs[1].default_value=.85
    d=bpy.data.lights.new('sun','SUN'); d.energy=4.1; d.color=(1,.88,.72); d.angle=math.radians(2); o=bpy.data.objects.new('sun',d); col.objects.link(o); o.rotation_euler=Vector((-.42,.80,-.62)).to_track_quat('-Z','Y').to_euler()
    light((3.9,0,2.9),30,r=.15)
    # daylight bounced off the paving, under the eaves and into the cloister
    area((1,-11,.6),(0,-3,2.6),7,90 if WIDE else 260 if STEPS else 520,(1,.80,.60) if STEPS else(1,.93,.84)); area((8.5,-9,.5),(3.4,0,2.4),4,40 if WIDE else 170,(1,.92,.82))
    for i in range(-11,12) if WIDE else range(9): area((-12+i*4.4,9.3,1.0),(-12+i*4.4,15.5,1.7),2.6,60 if WIDE else 95,(1,.72,.48) if WIDE else(1,.93,.84))
    for i in range(0 if WIDE else 4): area((-9.8,-8+i*4.8,1.0),(-16,-8+i*4.8,1.7),2.6,95,(1,.93,.84))
    co.location=(13.2,-23.0,2.3); d=Vector((4.5,0,2.3))-co.location; co.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); cam.lens=38; cam.shift_y=.135; size=(1920,1200)
    if WIDE or STEPS:   # evening light; wide is a long strip with open courtyard at the left for a heading
        for e,(x,c_) in zip(g.color_ramp.elements,((0,(.98,.50,.15)),(.07,(.80,.32,.12)),(.16,(.36,.14,.11)),(.30,(.10,.05,.07)))): e.position=x; e.color=(*c_,1)
        mxs.inputs[7].default_value=(.72,.30,.16,1); cr.color_ramp.elements[1].position=.86; d=bpy.data.lights['sun']; d.color=(1,.80,.58); d.energy=4.0; bpy.data.objects['sun'].rotation_euler=Vector((-.62,.80,-.44)).to_track_quat('-Z','Y').to_euler()
        co.location=(23.0,-49.5,3.2); co.rotation_euler=(Vector((4.9,0,3.2))-co.location).to_track_quat('-Z','Y').to_euler(); cam.lens=30.5; cam.shift_x=-.255; cam.shift_y=.040; size=(2520,600)
    if STEPS:   # square, before the entrance steps; the site's copy is trimmed to 1318 px (left 0, top 62)
        co.location=(10.4,-19.5,1.9); q=math.radians(32); co.rotation_euler=(math.pi/2,0,q); cam.lens=43; cam.shift_x=0; cam.shift_y=.243; size=(1400,1400)
        for e,(x,c_) in zip(g.color_ramp.elements,((0,(.98,.52,.18)),(.16,(.84,.38,.17)),(.38,(.50,.24,.17)),(.62,(.24,.13,.14)))): e.position=x; e.color=(*c_,1)
        mxs.inputs[7].default_value=(.80,.42,.24,1)
        light((4.1,0,2.7),70,r=.15); light((5.2,-1.2,1.6),12,r=.1)
r=sc.render; r.engine='CYCLES'; r.resolution_x,r.resolution_y=size; r.resolution_percentage=PCT; r.filepath=OUT; r.image_settings.file_format='PNG'
c=sc.cycles; c.samples=SPP; c.use_denoising=True; c.max_bounces=5; c.sample_clamp_indirect=4; c.caustics_reflective=False; c.caustics_refractive=False; c.device='CPU'
sc.view_settings.view_transform='AgX' if not SIDE else 'Standard'
if not SIDE: sc.view_settings.look='AgX - Medium High Contrast'
print('objects',len(col.objects)); bpy.ops.render.render(write_still=True)
