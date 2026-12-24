"""Renders the tooth chart sprites (teeth.js) from crown anatomy: cusps, ridges and fissures as a height field, then lit.
Run: python3 tools/teeth.py   (numpy, scipy, opencv, pillow)"""
import numpy as np, json, base64, io, sys, os
from scipy.interpolate import splprep, splev
from scipy.ndimage import gaussian_filter as G
from PIL import Image
S=3.2; SS=3                      # sprite px per viewBox unit, supersampling
CX=220
UPPER=[18,17,16,15,14,13,12,11,21,22,23,24,25,26,27,28]
LOWER=[48,47,46,45,44,43,42,41,31,32,33,34,35,36,37,38]
MM={1:[(8.5,7),(5,6)],2:[(6.5,6),(5.5,6)],3:[(7.5,8),(7,7.5)],4:[(7,9),(7,7.5)],5:[(6.5,9),(7,8)],6:[(10,11),(11,10.5)],7:[(9,11),(10.5,10)],8:[(8.5,10),(10,9.5)]}
# u: +1 mesial, -1 distal   v: -1 buccal, +1 lingual
OUT={
'U1':[(1,-.42),(.66,-.86),(0,-1),(-.66,-.84),(-1,-.36),(-.84,.18),(-.48,.74),(0,1),(.5,.74),(.88,.16)],
'U2':[(1,-.3),(.62,-.84),(0,-1),(-.64,-.8),(-1,-.22),(-.82,.34),(-.44,.84),(0,1),(.46,.84),(.86,.32)],
'U3':[(1,-.12),(.6,-.72),(.06,-1),(-.56,-.72),(-1,-.08),(-.74,.52),(-.36,.9),(0,1),(.38,.9),(.76,.5)],
'U4':[(.95,-.28),(.74,-.8),(.05,-1),(-.68,-.82),(-1,-.3),(-.9,.3),(-.6,.84),(.02,1),(.62,.84),(.84,.28)],
'U5':[(.97,-.25),(.74,-.8),(.03,-1),(-.7,-.82),(-1,-.25),(-.93,.3),(-.64,.84),(0,1),(.64,.84),(.93,.3)],
'U6':[(.98,-.3),(.9,-.82),(.5,-1),(.06,-.88),(-.4,-.93),(-.78,-.74),(-.93,-.2),(-1,.42),(-.82,.88),(-.42,.98),(-.02,.9),(.42,1),(.8,.74),(.9,.2)],
'U7':[(.98,-.32),(.88,-.84),(.46,-1),(.02,-.89),(-.4,-.9),(-.76,-.66),(-.94,-.1),(-.94,.44),(-.68,.84),(-.26,.93),(.1,.94),(.5,.98),(.82,.7),(.94,.16)],
'U8':[(.97,-.3),(.82,-.82),(.36,-1),(-.12,-.93),(-.6,-.78),(-.92,-.3),(-.93,.2),(-.64,.68),(-.2,.92),(.3,1),(.74,.76),(.95,.22)],
'L1':[(1,-.2),(.72,-.78),(0,-1),(-.72,-.78),(-1,-.2),(-.78,.42),(-.42,.86),(0,1),(.42,.86),(.78,.42)],
'L3':[(1,-.12),(.66,-.74),(.04,-1),(-.62,-.76),(-1,-.12),(-.78,.48),(-.4,.88),(0,1),(.4,.88),(.8,.48)],
'L4':[(.96,-.2),(.72,-.78),(.02,-1),(-.74,-.78),(-1,-.18),(-.84,.42),(-.5,.86),(-.02,1),(.44,.84),(.78,.42)],
'L5':[(.97,-.2),(.78,-.78),(.04,-1),(-.76,-.8),(-1,-.18),(-.93,.44),(-.62,.88),(0,1),(.62,.88),(.92,.42)],
'L6':[(1,-.15),(.9,-.72),(.55,-.98),(.18,-.92),(-.18,-.97),(-.5,-.84),(-.86,-.6),(-1,-.05),(-.92,.55),(-.6,.93),(-.02,.9),(.52,1),(.88,.72),(.97,.3)],
'L7':[(1,-.1),(.9,-.72),(.5,-1),(.02,-.9),(-.46,-.97),(-.86,-.7),(-1,-.08),(-.92,.6),(-.52,.96),(0,.9),(.5,1),(.88,.7),(.98,.3)],
'L8':[(1,-.1),(.86,-.74),(.42,-1),(-.05,-.93),(-.52,-.9),(-.9,-.5),(-1,.05),(-.84,.6),(-.42,.93),(.04,.93),(.5,.97),(.88,.66)],
}
# cusps (u,v,height mm) and ridges (u1,v1,h1,u2,v2,h2); fissures appear where neighbouring cusps meet
CU={
'U4':([(.02,-.5,6.4),(.12,.52,5.7)],[(.5,-.4,5.4,.52,.42,5.0),(-.56,-.4,5.4,-.5,.42,5.0)]),
'U5':([(.02,-.5,6.1),(.08,.52,5.8)],[(.56,-.4,5.3,.56,.42,5.1),(-.58,-.4,5.3,-.56,.42,5.1)]),
'U6':([(.46,-.54,6.2),(-.4,-.52,6.0),(.4,.42,6.5),(-.5,.62,5.5)],[(.72,-.45,5.5,.68,.3,5.5),(-.7,-.35,5.2,-.76,.4,5.0),(.3,.3,5.8,-.3,-.36,5.5)]),
'U7':([(.44,-.55,6.2),(-.38,-.52,5.8),(.36,.42,6.4),(-.46,.58,5.0)],[(.72,-.45,5.5,.7,.3,5.4),(-.68,-.35,5.1,-.72,.34,4.7),(.26,.3,5.7,-.28,-.36,5.3)]),
'U8':([(.4,-.52,6.0),(-.4,-.46,5.6),(.18,.46,6.1)],[(.68,-.4,5.3,.62,.35,5.2),(-.68,-.25,5.0,-.4,.4,5.0)]),
'L4':([(.02,-.34,6.6),(.05,.62,4.7)],[(.56,-.2,5.1,.42,.5,4.6),(-.58,-.2,5.1,-.46,.5,4.6)]),
'L5':([(.05,-.44,6.2),(.34,.54,5.5),(-.4,.54,5.2)],[(.62,-.3,5.2,.62,.4,5.0),(-.64,-.3,5.2,-.64,.4,4.9)]),
'L6':([(.55,-.5,5.9),(-.06,-.54,5.9),(-.62,-.32,5.5),(.48,.52,6.2),(-.42,.54,6.1)],[(.78,-.35,5.2,.76,.35,5.3),(-.78,-.1,5.0,-.72,.4,5.1)]),
'L7':([(.46,-.5,5.9),(-.46,-.5,5.8),(.46,.52,6.1),(-.46,.52,5.9)],[(.76,-.35,5.2,.76,.35,5.3),(-.77,-.35,5.1,-.76,.35,5.1)]),
'L8':([(.46,-.48,5.8),(-.3,-.52,5.6),(-.64,-.08,5.2),(.42,.5,5.9),(-.38,.52,5.6)],[(.74,-.35,5.1,.72,.35,5.1)]),
}
def key(n):
    k=n%10
    return ('U' if n<30 else 'L')+str(1 if n>30 and k==2 else k)
def rng_noise(shape,sig,seed):
    a=G(np.random.default_rng(seed).standard_normal(shape).astype(np.float32),sig); return a/(a.std()+1e-6)
def seg(X,Y,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1]; t=np.clip(((X-a[0])*dx+(Y-a[1])*dy)/(dx*dx+dy*dy),0,1)
    return np.hypot(X-a[0]-t*dx,Y-a[1]-t*dy),t
def smax(L,k): return k*np.logaddexp.reduce(np.stack(L)/k,axis=0)
def smin(a,b,k): return -k*np.logaddexp(-a/k,-b/k)
def outline(k):
    p=np.array(OUT[k]+[OUT[k][0]],float); tck,_=splprep(p.T,s=0,per=True); x,y=splev(np.linspace(0,1,400,endpoint=False),tck); return np.array(x),np.array(y)
def height(k,U,V,a,b,n,pxmm):
    """U,V normalised; a,b half sizes in mm. returns rho, height mm"""
    ox,oy=outline(k); th=np.arctan2(oy*b,ox*a); r=np.hypot(ox*a,oy*b); o=np.argsort(th)
    X,Y=U*a,V*b
    rho=np.hypot(X,Y)/np.interp(np.arctan2(Y,X),th[o],r[o],period=2*np.pi)
    wx=X+.09*rng_noise(X.shape,.75*pxmm,n)+.018*rng_noise(X.shape,.25*pxmm,n+50); wy=Y+.09*rng_noise(X.shape,.75*pxmm,n+100)+.018*rng_noise(X.shape,.25*pxmm,n+150)
    c=np.clip(1-rho**3.1,0,None)
    if k in CU:
        wall=7.7*c**.5
        cus,rid=CU[k]; L=[]
        for i,(u,v,h) in enumerate(cus):
            dx,dy=wx-u*a,wy-v*b; d=np.sqrt(dx*dx+dy*dy+.16)-.4; phi=np.arctan2(dy,dx); inw=np.arctan2(-v*b,-u*a)
            lob=.12*np.cos(3*(phi-inw))*np.clip(d,0,1.6)          # triangular ridge with side grooves
            L.append(h-.80*d+lob)
        for (u1,v1,h1,u2,v2,h2) in rid:
            d,t=seg(wx,wy,(u1*a,v1*b),(u2*a,v2*b)); L.append(h1+(h2-h1)*t-.95*(np.sqrt(d*d+.12)-.34))
        occ=smax(L,.07)
        return rho,smin(wall,occ,.3)
    # front teeth: incisal edge, lingual fossa between marginal ridges, cingulum
    wall=8.2*c**.62; L=[]
    can=k.endswith('3')
    if can:
        tip=(.04*a,-.2*b)
        for q,h2 in (((.86*a,-.1*b),4.9),((-.86*a,-.06*b),4.7),((0,.62*b),4.3),((.02*a,-.8*b),4.5)):
            d,t=seg(wx,wy,tip,q); L.append(7.0+(h2-7.0)*t-1.25*(np.sqrt(d*d+.06)-.245))
        for sx in (1,-1):
            d,t=seg(wx,wy,(sx*.76*a,-.02*b),(sx*.26*a,.64*b)); L.append(4.9-.7*t-.9*(np.sqrt(d*d+.15)-.39))
    else:
        ev=-.36 if k[0]=='U' else -.16
        d,_=seg(wx,wy+.10*b*(1-U*U)*0,(.8*a,(ev+.06)*b),(-.78*a,(ev+.08)*b)); e=.34
        L.append(6.9-1.35*np.clip(np.sqrt(d*d+.05)-e,0,None)-.12*d)
        for sx in (1,-1):
            d,t=seg(wx,wy,(sx*.76*a,(ev+.12)*b),(sx*.3*a,.6*b)); L.append(5.3-1.0*t-.95*(np.sqrt(d*d+.14)-.37))
    d=np.hypot(wx,(wy-.6*b)*1.15); L.append((4.7 if k[0]=='U' else 4.2)-.75*(np.sqrt(d*d+.5)-.7))
    L.append(np.full_like(X,3.0)-.15*np.hypot(X,Y))
    return rho,smin(wall,smax(L,.09),.3)
def shade(h,pxmm,rho,front=False):
    h=G(h,.035*pxmm); gy,gx=np.gradient(h,1/pxmm); nz=1/np.sqrt(1+gx*gx+gy*gy); nx,ny=-gx*nz,-gy*nz
    def li(v): v=np.array(v,float); v/=np.linalg.norm(v); return nx*v[0]+ny*v[1]+nz*v[2]
    kd=np.clip(.5+.5*li((-.5,-.75,.75)),0,1)**1.55
    fill=np.clip(.5+.5*li((.7,.5,.7)),0,1)
    ao=np.clip((G(h,.55*pxmm)-h),0,None); fine=np.clip(G(h,.16*pxmm)-h,0,None)
    lum=np.clip(.45+.50*kd+.15*fill-.17*np.clip(ao,0,1),0,1.06)
    base=np.array([.985,.957,.900]); deep=np.array([.80,.655,.47]); cool=np.array([.925,.945,.955])
    crest=np.clip((h-G(h,.8*pxmm))*1.1,0,1)[...,None]
    col=base*(1-.55*crest)+cool*.55*crest
    m=np.clip(ao*.75+fine*7.5,0,.85)[...,None]; col=col*(1-m)+deep*m
    edge=np.clip((rho-.80)/.2,0,1)[...,None]**1.6; col=col*(1-.42*edge)+np.array([.86,.74,.60])*.42*edge
    img=col*lum[...,None]**np.array([.86,1,1.16])
    def spec(v,p): 
        v=np.array(v,float); v/=np.linalg.norm(v); hv=v+np.array([0,0,1]); hv/=np.linalg.norm(hv); return np.clip(nx*hv[0]+ny*hv[1]+nz*hv[2],0,1)**p
    sp=.34*spec((-.55,-.8,.8),70)+.10*spec((-.4,-.6,.9),14)+.09*spec((.7,.3,.8),40)
    return np.clip(img+sp[...,None]*(1-.6*m),0,1)
def down(rgb,al):
    H,W=al.shape; f=lambda z:z.reshape(H//SS,SS,W//SS,SS,-1).mean((1,3))
    A=f(al[...,None]); C=f(rgb*al[...,None])/np.maximum(A,1e-4); return np.dstack([C,A])
def uri(rgba,q=88):
    b=io.BytesIO(); Image.fromarray((np.clip(rgba,0,1)*255+.5).astype(np.uint8),'RGBA').save(b,'WEBP',quality=q,method=6); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
OUTD={}
def arc(lst,cy,rx,ry,dr):
    t=np.linspace(0,np.pi,4001); x=CX-rx*np.cos(t); y=cy-dr*ry*np.sin(t); s=np.r_[0,np.cumsum(np.hypot(np.diff(x),np.diff(y)))]
    mm=lambda n:MM[n%10][0 if dr>0 else 1]
    w=[mm(n)[0] for n in lst]; sc=s[-1]/sum(w); acc=0
    for n,wi in zip(lst,w):
        q=(acc+wi/2)*sc; acc+=wi
        # chord through both contact points keeps neighbours touching
        x0,x1=np.interp([q-wi/2*sc,q+wi/2*sc],s,x); y0,y1=np.interp([q-wi/2*sc,q+wi/2*sc],s,y)
        px,py=(x0+x1)/2,(y0+y1)/2; ang=np.arctan2(y1-y0,x1-x0); W,D=mm(n)
        hw=np.hypot(x1-x0,y1-y0)/2*1.0; hh=D/2*sc*.95; k=key(n); mes=1 if n//10 in (1,4) else -1; ling=1 if dr>0 else -1
        R=int(np.ceil(np.hypot(hw,hh)))+2; N=int(R*2*S)*SS; g=((np.arange(N)+.5)/N*2-1)*R; GX,GY=np.meshgrid(g,g)
        lx=GX*np.cos(ang)+GY*np.sin(ang); ly=-GX*np.sin(ang)+GY*np.cos(ang); pxmm=N/(2*R)*sc
        rho,h=height(k,lx/hw*mes,ly/hh*ling,W/2,D/2,n,pxmm)
        im=down(shade(h,pxmm,rho),np.clip((1-rho)*hw*N/(2*R)+.5,0,1))
        ys,xs=np.where(im[...,3]>.003); a0,a1,b0,b1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; M=im.shape[0]; v=lambda p:p/M*2*R-R
        ox,oy=outline(k); ox,oy=ox[::9]*hw*mes,oy[::9]*hh*ling; PX=ox*np.cos(ang)-oy*np.sin(ang); PY=ox*np.sin(ang)+oy*np.cos(ang)
        nx,ny=np.sin(ang)*ling,-np.cos(ang)*ling
        OUTD[n]=dict(x=round(px,1),y=round(py,1),ang=round(float(np.degrees(ang)),1),hw=round(hw,1),hh=round(hh,1),tx=round(px+nx*(hh+11),1),ty=round(py+ny*(hh+11),1),
            ix=round(px+v(a0),2),iy=round(py+v(b0),2),iw=round((a1-a0)/M*2*R,2),ih=round((b1-b0)/M*2*R,2),
            c0=[round(float(x0),1),round(float(y0),1)],c1=[round(float(x1),1),round(float(y1),1)],
            d='M'+'L'.join(f'{px+i:.1f} {py+j:.1f}' for i,j in zip(PX,PY))+'Z',src=uri(im[b0:b1,a0:a1]))
# ---- front view, for the drawing pad
def front(n,w,h,tw,th):
    """labial face; w,h sprite size in pad units"""
    k=n%10; up=n<30; Hh=int(h*2)*SS; Ww=int(w*2)*SS; y,x=np.mgrid[0:Hh,0:Ww]; U=(x+.5)/Ww*2-1; V=(y+.5)/Hh*2-1   # V=-1 neck, +1 edge
    can=k==3; t=(V+1)/2
    prof=G(np.interp(t,[0,.12,.35,.65,.86,1],[.74,.79,.87,.96,.99,.95] if up else [.7,.74,.82,.92,.98,.97]),(Hh*.04,0))
    lim=np.where(can,1-.30*np.abs(U)**1.25,1-.035*np.abs(U)**2-(.06*np.clip(-U,0,1)**3)); top=-1+.20*np.abs(U/.66)**2.2*.9
    inside=lambda p:np.clip(1-(np.abs(U)/prof)**p,0,1)
    vv=(V-top)/(lim-top); ev=np.clip(1-np.abs(2*vv-1)**5.5,0,1)
    f=np.clip(1-(np.abs(U)/prof)**3.2-np.abs(2*np.clip(vv,0,1)-1)**5,0,1)*(vv>0)*(vv<1)
    lob=.16*np.cos(U/prof*np.pi*2.05)*np.clip((V+.35)/1.1,0,1) if not can else .42*np.exp(-(U/.34)**2)*np.clip((V+1)/1.3,0,1)
    hgt=(2.3*f**.5)+lob*f**.4
    rho=1-f; px=Hh/th; im=shade(hgt if up else hgt[::-1],px,np.zeros_like(U)); im=im if up else im[::-1]
    neck=np.clip(1-t/.34,0,1)[...,None]; im=im*(1-neck*.13*np.array([.1,.5,1.15])); tip=np.clip((t-.86)/.14,0,1)[...,None]*.16; im=im*(1-tip)+np.array([.80,.86,.92])*tip
    al=np.clip(f*Ww*.12,0,1); o=down(im,al)
    return uri(o if up else o[::-1],86)
if __name__=='__main__':
    arc(UPPER,226,128,186,1); arc(LOWER,272,121,184,-1)
    FR={n:front(n,w,h,tw,th) for n,w,h,tw,th in ((13,105,215,7.5,10),(12,92,200,6.5,9),(11,122,235,8.5,10.5),(43,86,185,7,11),(42,74,170,5.5,9.4),(41,70,165,5,9))}
    FR['one']=front(11,330,460,8.5,10.5)
    js='/* Generated by tools/teeth.py */\nwindow.TEETH='+json.dumps(OUTD,separators=(',',':'))+';\nwindow.TEETH_FRONT='+json.dumps(FR,separators=(',',':'))+';\n'
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','teeth.js'); open(p,'w').write(js); print(len(js)//1024,'KB')
