import cairocffi as C, math, random
from PIL import Image
import numpy as np
S=2
RED='#E5352C';BLU='#1E6FE0';GRN='#1FA34A';ORG='#FF8A1F';PUR='#7B42C9';PNK='#FF62A5';BLK='#25232B';YEL='#FFC91F';BRN='#96592F';SKY='#5DB8F0';GRY='#9AA0AC';SKN='#F6B98F'
def rgb(h):return [int(h[i:i+2],16)/255 for i in(1,3,5)]
class D:
    def __init__(s,w,h,seed):
        s.w,s.h=w,h;s.sf=C.ImageSurface(C.FORMAT_ARGB32,w*S,h*S);s.c=C.Context(s.sf);s.c.scale(S,S);s.c.set_line_cap(C.LINE_CAP_ROUND);s.c.set_line_join(C.LINE_JOIN_ROUND)
        s.base=random.Random(7);s.r=random.Random(seed)   # base = same every frame, r = the wobble between frames
    def j(s,p,a=1.6,b=1.0):return (p[0]+s.base.uniform(-a,a)+s.r.uniform(-b,b),p[1]+s.base.uniform(-a,a)+s.r.uniform(-b,b))
    def smooth(s,P):
        out=[];n=len(P)
        for i in range(n-1):
            p0,p1,p2,p3=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,n-1)]
            for k in range(8):
                t=k/8;out.append(tuple(.5*((2*p1[q])+(-p0[q]+p2[q])*t+(2*p0[q]-5*p1[q]+4*p2[q]-p3[q])*t*t+(-p0[q]+3*p1[q]-3*p2[q]+p3[q])*t**3) for q in(0,1)))
        return out+[P[-1]]
    def stroke(s,P,col,w,a=.9):
        c=s.c;c.set_source_rgba(*rgb(col),a);c.set_line_width(w);c.move_to(*P[0])
        for p in P[1:]:c.line_to(*p)
        c.stroke()
    def line(s,P,col=BLK,w=5,curve=True,a=.92,wob=1.6):
        P=[s.j(p,wob) for p in P];s.stroke(s.smooth(P) if curve and len(P)>2 else P,col,w,a);
        # a dry second pass in places, like pressing twice
        if w>=4 and len(P)>1:
            Q=s.smooth(P) if curve and len(P)>2 else P;k=max(2,len(Q)//2);s.stroke(Q[:k],col,w*.6,.35)
    def ell(s,x,y,rx,ry,n=14,over=.35,rot=0):
        o=[]
        for i in range(n+2):
            t=-1.9+i/n*2*math.pi*(1+over/6.28);px,py=rx*math.cos(t),ry*math.sin(t);o.append((x+px*math.cos(rot)-py*math.sin(rot),y+px*math.sin(rot)+py*math.cos(rot)))
        return o
    def fill(s,P,col,w=9,ang=-.5,gap=.82,a=.74):
        """scribble back and forth inside a shape, missing the edges a bit"""
        ca,sa=math.cos(-ang),math.sin(-ang);R=[(x*ca-y*sa,x*sa+y*ca) for x,y in P];ys=[p[1] for p in R];y=min(ys)+w*.45;pts=[];fl=False;runs=[]
        while y<max(ys):
            xs=[]
            for i in range(len(R)):
                (x1,y1),(x2,y2)=R[i],R[(i+1)%len(R)]
                if (y1<=y<y2)or(y2<=y<y1):xs.append(x1+(y-y1)/(y2-y1)*(x2-x1))
            xs.sort()
            if len(xs)>=2:
                a0,b0=xs[0]+w*.35,xs[-1]-w*.35
                if b0>a0:
                    seg=[(a0+s.base.uniform(-3,3)+s.r.uniform(-1,1),y+s.r.uniform(-1,1)),(b0+s.base.uniform(-3,3)+s.r.uniform(-1,1),y+s.base.uniform(-1.5,1.5))]
                    pts+=seg[::-1] if fl else seg;fl=not fl
            y+=w*gap
            if len(pts)>9:runs.append(pts);pts=pts[-1:]
        if len(pts)>1:runs.append(pts)
        ca,sa=math.cos(ang),math.sin(ang)
        for q in runs:s.stroke([(x*ca-y*sa,x*sa+y*ca) for x,y in q],col,w,a)
    def blob(s,P,col,edge=BLK,w=5,fw=9,ang=-.5):
        s.fill(P,col,fw,ang)
        if edge:s.line(P,edge,w)
    def dot(s,x,y,r=3.2,col=BLK):
        x,y=s.j((x,y),.6,.4);s.c.set_source_rgba(*rgb(col),.95);s.c.arc(x,y,r,0,7);s.c.fill()
    def img(s):
        a=np.ndarray((s.h*S,s.w*S,4),np.uint8,bytes(s.sf.get_data()));b=a[...,[2,1,0,3]].astype(np.float32);al=b[...,3:]/255;b[...,:3]=np.where(al>0,b[...,:3]/np.maximum(al,1e-4),0);
        rng=np.random.default_rng(3);g=rng.random((s.h*S//2+1,s.w*S//2+1)).repeat(2,0).repeat(2,1)[:s.h*S,:s.w*S];b[...,3]*=np.where(g>.93,.72,1)-0.05*(g<.2)   # paper tooth
        return Image.fromarray(b.clip(0,255).astype(np.uint8),'RGBA')
def sheet(name,w,h,fn,frames=3,q=80):
    o=Image.new('RGBA',(w*S*frames,h*S))
    for f in range(frames):
        d=D(w,h,100+f);fn(d);o.paste(d.img(),(f*w*S,0))
    o.save(f'img/{name}.webp',quality=q,method=6);return o
# ---------- lettering ----------
b_=[(.5,3),(2,5),(4,3.8),(3.6,.8),(1.8,0),(.5,1)]
G={'a':(4.8,[[(4,4.3),(2,5),(.3,3),(1,.4),(2.8,.3),(4,2.5)],[(4,5),(4,1),(4.6,0)]]),'b':(4.4,[[(.5,9),(.5,0)],b_]),'c':(4.2,[[(4,4.2),(2.2,5),(.4,2.6),(1.6,.2),(4,.8)]]),
'd':(4.6,[[(4,4),(2,5),(.3,2.6),(1.5,.1),(4,1.8)],[(4.1,9),(4,0)]]),'e':(4.3,[[(.5,2.6),(3.8,2.9),(3.3,4.7),(1.7,4.9),(.4,2.6),(1.6,.2),(3.9,.8)]]),'f':(3.6,[[(3.6,8.4),(2.2,9),(1.4,7),(1.4,0)],[(0,5),(3.2,5.1)]]),
'g':(4.5,[[(4,4.2),(2,5),(.4,3),(1.4,.6),(4,2)],[(4,5),(4,-1.5),(2.4,-3),(.4,-2.2)]]),'h':(4.4,[[(.5,9),(.5,0)],[(.5,3),(2.2,5),(3.8,3.6),(3.9,0)]]),'i':(1.2,[[(.5,5),(.6,0)],[(.5,7),(.6,7.3)]]),'j':(2.4,[[(2,5),(2,-1.5),(.6,-3),(-.6,-2)],[(2,7),(2.1,7.3)]]),
'k':(4,[[(.5,9),(.5,0)],[(3.6,5),(.6,2.4)],[(1.5,3),(3.8,0)]]),'l':(1.2,[[(.5,9),(.6,0)]]),'m':(6.1,[[(.5,5),(.5,0)],[(.5,3),(1.8,5),(2.9,3.6),(3,0)],[(3,3),(4.3,5),(5.4,3.6),(5.5,0)]]),'n':(4.4,[[(.5,5),(.5,0)],[(.5,3),(2.2,5),(3.8,3.6),(3.9,0)]]),
'o':(4.6,[[(2.4,5),(.4,3.4),(.7,.7),(2.5,0),(4.2,1.8),(3.8,4.3),(2,5)]]),'p':(4.4,[[(.5,5),(.5,-3)],b_]),'r':(3.4,[[(.5,5),(.5,0)],[(.5,3),(1.7,4.8),(3.2,4.6)]]),'s':(4,[[(3.6,4.3),(2,5),(.7,4),(2,2.7),(3.5,1.4),(2.2,.1),(.3,.7)]]),
't':(3.6,[[(1.7,8),(1.6,1),(2.6,0),(3.6,.6)],[(0,5.2),(3.4,5.3)]]),'u':(4.5,[[(.5,5),(.6,1.2),(2.2,0),(3.9,2)],[(4,5),(4,0)]]),'v':(4.2,[[(.3,5),(2,0)],[(2,0),(4,5)]]),'w':(5.9,[[(.3,5),(1.6,0)],[(1.6,0),(2.9,4)],[(2.9,4),(4.2,0)],[(4.2,0),(5.6,5)]]),
'x':(4.1,[[(.3,5),(3.8,0)],[(3.7,5),(.3,0)]]),'y':(4.3,[[(.4,5),(2.2,1)],[(4,5),(1,-3)]]),'z':(4,[[(.4,5),(3.7,4.9)],[(3.7,4.9),(.4,.1)],[(.4,.1),(3.8,.2)]]),
'S':(5.4,[[(4.8,7.6),(3,9),(.9,7.6),(1.4,5.4),(3.8,4.2),(4.8,2),(3,0),(.4,1.2)]]),'W':(7.6,[[(.3,9),(1.9,0)],[(1.9,0),(3.7,6.5)],[(3.7,6.5),(5.5,0)],[(5.5,0),(7.3,9)]]),'D':(5.6,[[(.7,9),(.6,0)],[(.2,9),(3,8.6),(5.2,5),(3.6,.8),(.3,0)]]),
'H':(5.6,[[(.6,9),(.6,0)],[(5,9),(5,0)],[(.6,4.5),(5,4.8)]]),'B':(5,[[(.6,9),(.6,0)],[(.4,9),(3.6,8.4),(3.8,5.6),(.7,4.9)],[(.7,4.9),(4.4,4),(4.4,.8),(.4,0)]]),'P':(5,[[(.6,9),(.6,0)],[(.4,9),(4,8.3),(4,5),(.7,4.3)]]),
'K':(5,[[(.6,9),(.6,0)],[(4.6,9),(.7,4)],[(1.8,5),(4.8,0)]]),'G':(5.8,[[(5,7.8),(3,9),(.6,5.6),(1.4,.8),(4,.2),(5.2,3)],[(3,3.8),(5.6,3.8)]]),'Y':(5,[[(.3,9),(2.6,4.6)],[(4.8,9),(2.6,4.6),(2.5,0)]]),'M':(6.6,[[(.6,0),(1,9)],[(1,9),(3.4,3.5)],[(3.4,3.5),(5.7,9)],[(5.7,9),(6.1,0)]]),
'.':(1.2,[[(.4,.2),(.6,.3)]]),',':(1.4,[[(.8,.5),(.3,-1.6)]]),"'":(1.2,[[(.6,9),(.4,7)]]),'!':(1.4,[[(.6,9),(.6,2.6)],[(.6,.1),(.7,.3)]]),'?':(4.4,[[(.4,7.4),(2.2,9),(4,7),(2.2,4.6),(2.1,2.6)],[(2.1,.1),(2.2,.3)]]),' ':(2.6,[]),'1':(2,[[(.2,7.4),(1.4,9),(1.4,0)]]),'2':(4.4,[[(.4,7.2),(2.2,9),(3.8,7),(.4,.2),(4,.3)]]),'3':(4.2,[[(.4,8.2),(2.6,9),(3.4,6.4),(1.6,5),(4,3),(2.6,0),(.2,.9)]]),'4':(4.6,[[(1.8,9),(.4,3.8),(4.2,3.9)],[(3.2,6),(3.1,0)]])}
def width(t,u,sp=1.35):return sum((G[c][0]+sp)*u for c in t)
def write(d,t,x,y,u,col,w,slope=0,sp=1.35,wild=1.0):
    cols=col if isinstance(col,list) else [col];k=0
    for ch in t:
        W,ST=G[ch];sc=1+d.base.uniform(-.07,.09)*wild;ro=d.base.uniform(-.06,.06)*wild;dy=d.base.uniform(-.45,.45)*u*wild
        for q in ST:
            P=[]
            for a,b in q:
                px,py=a*u*sc,-b*u*sc;P.append((x+px*math.cos(ro)-py*math.sin(ro),y+dy+px*math.sin(ro)+py*math.cos(ro)))
            wob=.18*u
            P=[(p[0]+d.base.uniform(-wob,wob)+d.r.uniform(-.09,.09)*u,p[1]+d.base.uniform(-wob,wob)+d.r.uniform(-.09,.09)*u) for p in P]
            d.stroke(d.smooth(P) if len(P)>2 else P,cols[k%len(cols)],w,.93)
        if ch!=' ':k+=1
        x+=(W+sp)*u;y+=(W+sp)*u*slope
    return x
def word(name,t,u,col,w,frames=1,**k):
    W=int(width(t,u)+w+u*1.5);H=int(u*13.4+w)
    sheet(name,W,H,lambda d:write(d,t,w/2+u*.4,u*9.9+w/2,u,col,w,**k),frames,86);return W,H
