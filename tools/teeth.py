import numpy as np, cv2
SS=3;PX=14*SS;N=176*SS
g=(np.arange(N)-N/2+.5)/PX
X,Y=np.meshgrid(g,g)   # mm, +x = mesial, +y = down
MD={'U':[8.5,6.5,7.5,7,6.5,10,9,8.5],'L':[5,5.5,7,7,7,11,10.5,10]}
BL={'U':[7,6,8,9,9,11,11,10],'L':[6,6,7.5,7.5,8,10.5,10,9.5]}
HT={'U':[10.5,9,10,8.4,8,7.6,7.2,6.6],'L':[8.8,9.2,10.6,8.6,8.1,7.6,7.1,7]}
def smax(a,k):
    a=np.stack(a);m=a.max(0);return m+np.log(np.exp((a-m)*k).sum(0))/k
def smin(a,b,k): return -smax([-a,-b],k)
def shade(z,cov,tint=None,occ=False):
    z=cv2.GaussianBlur(z.astype(np.float32),(0,0),SS*.9)
    gy,gx=np.gradient(z,1/PX);n=np.stack([-gx,-gy,np.ones_like(z)]);n/=np.linalg.norm(n,axis=0)
    def L(v):v=np.array(v,float);v/=np.linalg.norm(v);return np.tensordot(v,n,1)
    key=np.clip(L((-.45,-.62,.8)),0,1);fill=np.clip(L((.7,.25,.7)),0,1);up=.5+.5*L((0,-1,.5))
    # cavity: height vs blurred height
    ao=np.clip((z-cv2.GaussianBlur(z,(0,0),SS*7))*(1.05 if occ else .5),-.55,.12)
    d=.30+.50*key+.17*fill+.10*up+ao*.75
    d*=.72+.28*np.clip(n[2],0,1)**.7
    h=np.array((-.45,-.62,.8));h=h/np.linalg.norm(h)+np.array((0,0,1));sp=np.clip(L(h),0,1)
    spec=.20*sp**60+.10*sp**14
    lo=np.array([128,116,96.]);hi=np.array([250,246,236.])
    t=np.clip(d,0,1.05)[...,None];c=lo+(hi-lo)*t
    if tint is not None:c=c*(1-tint[...,None]*np.array([.01,.045,.13]))
    c=np.clip(c+spec[...,None]*255,0,255)
    a=cv2.GaussianBlur(cov.astype(np.float32),(0,0),SS*.35)
    im=np.dstack([c,a*255]).astype(np.float32);im[...,:3]*=a[...,None]
    im=cv2.resize(im,(176,176),interpolation=cv2.INTER_AREA);al=im[...,3:]/255
    im[...,:3]=np.where(al>0,im[...,:3]/np.maximum(al,1e-4),0);return np.clip(im,0,255).astype(np.uint8)
def buccal(j,i):
    w=MD[j][i]/2;h=HT[j][i];y=Y if j=='U' else -Y;t0=i+1
    x=X/w;ax=np.clip(np.abs(x),0,1.2)
    yc=-h/2+(1.5 if t0<=3 else .95 if t0<=5 else .7)*ax**2         # cervical line, arched to the root
    if t0<=2:
        yb=h/2-.10*(x<0)*ax**2-(.34 if j=='U' else .12)*ax**5-.12*np.where(x<0,ax**3,0)*(2 if i==1 else 1)
    elif t0==3: yb=h/2-1.75*np.sqrt((x-.08)**2+.012)+.19-.25*np.where(x<0,ax**2,0)
    elif t0<=5: yb=h/2-(1.45 if j=='U' else 1.6)*np.sqrt((x-.02)**2+.03)+.25
    else:
        c=[(.42,0),(-.42,.18)] if j=='U' else [(.52,0),(-.06,.08),(-.62,.34)]
        if t0>=7: c=[(.42,0),(-.42,.25 if j=='U' else .1)]
        yb=smax([h/2-o-1.75*np.sqrt((x-cx)**2+.02)+.25 for cx,o in c],7)
    t=np.clip((y-yc)/np.maximum(yb-yc,.1),-.2,1.2);tt=np.clip(t,0,1)
    nk={1:.74,2:.72,3:.76,4:.74,5:.75}.get(t0,.82) if j=='U' else {1:.72,2:.70,3:.74,4:.72,5:.74}.get(t0,.84)
    pk=.86 if t0<=2 else .68 if t0<=5 else .62
    prof=nk+(1-nk)*np.sin(np.clip(tt/pk,0,1)*np.pi/2)**1.15
    en={1:.02,2:.05,3:.16}.get(t0,.14);prof-=en*np.clip((tt-pk*.6)/(1-pk*.6),0,1)**3
    if t0<=2: prof-=(.05 if x is None else np.where(x<0,.13,.045))*np.clip((tt-.86)/.14,0,1)**2
    r=np.abs(X)/(w*prof)
    cov=((r<1)&(t>0)&(t<1)).astype(np.float32)
    rnd=(.62 if t0<=2 else .66)*(.72 if j=='L' and t0<=2 else 1)
    cov=cv2.GaussianBlur(cov,(0,0),PX*rnd)>.46
    dd=cv2.distanceTransform(cov.astype(np.uint8),cv2.DIST_L2,5)/PX
    R=min(1.9,w*.6);roll=(1-(1-np.clip(dd/R,0,1))**2.3)**.5
    r=r*.93;rc=np.clip(r,0,1);D=(2.6 if t0<=3 else 3.1 if t0<=5 else 3.3)*min(1,w/3.6)**.5
    z=D*(1-rc**2.5)**.55*(.80+.20*np.sin(np.clip(tt*.8+.2,0,1)*np.pi))
    z=cv2.GaussianBlur(z*roll,(0,0),PX*.13)
    gr=lambda cx,s,a,t1:-a*np.exp(-((x-cx)/s)**2)*np.clip((tt-t1)/(1-t1),0,1)**1.1
    if t0<=2: z+=gr(.3,.12,.13,.25)+gr(-.28,.12,.13,.25)
    elif t0==3: z+=.38*np.exp(-((x-.05)/.2)**2)*np.sin(tt*np.pi)+gr(.45,.14,.12,.3)+gr(-.4,.14,.16,.3)
    elif t0<=5: z+=.42*np.exp(-(x/.22)**2)*np.sin(np.clip(tt*1.05,0,1)*np.pi)+gr(.5,.15,.14,.4)+gr(-.5,.15,.14,.4)
    else:
        if j=='L' and t0==6: z+=gr(.24,.09,.62,.22)+gr(-.36,.08,.5,.35)
        else: z+=gr(0,.1,.65,.2)
        for cx in ((.45,-.45)): z+=.22*np.exp(-((x-cx)/.24)**2)*np.sin(tt*np.pi)
    return shade(z,cov,np.clip(1-tt*1.7,0,1)**1.3*1.0)
def occl(j,i):
    a=MD[j][i]/2;b=BL[j][i]/2;y=Y if j=='U' else -Y;t0=i+1     # y<0 buccal
    u=X/a;v=y/b
    if t0<=3:  uu=u/(1-.30*np.clip(v+.1,0,1)*(1 if j=='U' else .8));p=2.15
    elif t0<=5:uu=u/(1-(.10 if j=='U' else .13)*np.clip(v,-1,1));p=2.4
    elif j=='U':uu=(u-.10*v)/(1-.03*v);v=v*(1-.04*u);p=2.9 if t0==6 else 2.6
    else: uu=(u)/(1-.05*np.clip(v,-1,1));v=v*(1+.03*u);p=3.1 if t0<8 else 2.7
    if t0==8: v=v*(1-.10*u)
    r=(np.abs(uu)**p+np.abs(v)**p)**(1/p)
    if t0>=6:
        th=np.arctan2(v,uu);r=r*(1+(.022 if j=='U' else .018)*np.cos(4*th)**2)
    cov=r<1;rc=np.clip(r,0,1);H=3.3 if t0>3 else 3.4
    wall=H*1.12*(1-rc**(3.4 if t0>3 else 2.4))**.62
    def cone(cx,cy,h,k,s=.05):return h-k*(np.sqrt(((uu-cx)*a)**2+((v-cy)*b)**2+s)-s**.5)
    def seg(x0,y0,x1,y1,h,k,s=.05):
        px,py=(uu-x0)*a,(v-y0)*b;dx,dy=(x1-x0)*a,(y1-y0)*b;q=np.clip((px*dx+py*dy)/(dx*dx+dy*dy),0,1)
        return h-k*(np.sqrt((px-q*dx)**2+(py-q*dy)**2+s)-s**.5)
    K=.62
    if t0<=2:
        f=[seg(-.8,-.16,.8,-.16,3.3,.95,.08),cone(0,.5,2.5,.6,.7),seg(-.72,-.05,-.35,.55,2.65,1.1,.1),seg(.72,-.05,.35,.55,2.65,1.1,.1)];k=6
    elif t0==3:
        f=[cone(.03,-.08,3.6,.8,.05),seg(-.75,.02,.03,-.08,3.1,1.0,.06),seg(.75,.02,.03,-.08,3.15,1.0,.06),cone(0,.52,2.5,.6,.6),seg(0,-.08,0,.5,2.75,1.0,.1)];k=6
    elif t0<=5:
        if j=='U':f=[seg(0,-.5,0,-.12,3.35,K+.12),cone(0,-.5,3.5,K),cone(.06,.5,3.15,K),seg(.06,.5,.04,.14,3.0,K+.14)]
        elif t0==4:f=[cone(0,-.28,3.6,.6),seg(0,-.28,0,.35,2.95,.85),cone(.05,.62,2.35,.6)]
        else:f=[cone(0,-.38,3.45,K),seg(0,-.38,0,-.05,3.15,K+.1),cone(.28,.5,2.95,K),cone(-.4,.52,2.75,K)]
        f+=[seg(.78,-.35,.76,.35,2.62,1.0),seg(-.78,-.35,-.76,.35,2.62,1.0)];k=9
    else:
        if j=='U':
            f=[cone(.46,-.5,3.4,K),cone(-.42,-.5,3.3,K),cone(.30,.42,3.5,K),seg(.46,-.5,.26,-.12,3.05,.85),seg(-.42,-.5,-.12,-.05,2.95,.8),seg(.30,.42,-.10,.02,2.95,.8)]
            if t0<8:f+=[cone(-.52,.52,3.0 if t0==6 else 2.75,K+.05)]
        else:
            f=[cone(.50,-.48,3.3,K),cone(.48,.50,3.45,K),cone(-.46,.50,3.35,K),seg(.5,-.48,.32,-.14,3.0,.85),seg(.48,.5,.3,.16,3.0,.85),seg(-.46,.5,-.26,.16,2.95,.85)]
            if t0==6:f+=[cone(-.14,-.52,3.2,K+.04),cone(-.66,-.30,2.95,K+.1),seg(-.14,-.52,-.10,-.16,2.9,.9)]
            else:f+=[cone(-.44,-.48,3.2,K),seg(-.44,-.48,-.26,-.14,2.95,.85)]
        f+=[seg(.84,-.4,.84,.4,2.75,1.0),seg(-.84,-.4,-.84,.4,2.7,1.0)];k=9
    z=smin(smax(f,k),wall,3.2)
    return shade(z*1.15,cov,np.clip(.35-.1*z,0,1),True)
rows=[('U',buccal),('U',occl),('L',occl),('L',buccal)]
A=np.vstack([np.hstack([f(j,i) for i in range(8)]) for j,f in rows])
from PIL import Image
im=Image.fromarray(A,'RGBA');im.save('src/teeth.webp',quality=88,method=6);im.save('/home/claude/w/teeth.png')
b=Image.new('RGBA',im.size,(255,255,255,255));b.alpha_composite(im);b.convert('RGB').save('/home/claude/w/tv.png')
