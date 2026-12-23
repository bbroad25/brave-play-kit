from draw import *
import json
def eyes(d,x,y,g,r=3.4,col=BLK):d.dot(x-g/2,y,r,col);d.dot(x+g/2,y,r,col)
def smile(d,x,y,w=16,h=7,lw=3.6):d.line([(x-w/2,y),(x,y+h),(x+w/2,y)],BLK,lw,wob=.8)
def girl(d,x,y,k=1,mood=1,arms='out',dress=PNK):   # x,y = feet
    q=lambda a,b:(x+a*k,y+b*k)
    d.line([q(-9,-34),q(-10,-3),q(-18,-1)],BLK,4*k**.5);d.line([q(9,-34),q(10,-3),q(18,-1)],BLK,4*k**.5)
    A={'out':([q(-12,-72),q(-38,-62)],[q(12,-72),q(38,-64)]),'up':([q(-12,-72),q(-34,-98)],[q(12,-72),q(36,-100)]),'press':([q(-12,-72),q(-34,-56)],[q(12,-72),q(46,-58)]),'hide':([q(-12,-72),q(-20,-92)],[q(12,-72),q(20,-92)]),'hold':([q(-12,-72),q(-34,-58)],[q(12,-72),q(34,-98)])}[arms]
    for a in A:d.line(a,BLK,4*k**.5)
    d.blob([q(0,-86),q(14,-74),q(28,-32),q(0,-30),q(-28,-32),q(-14,-74),q(0,-86)],dress,w=4*k**.5,fw=7*k)
    hair=[q(-22,-112),q(-14,-134),q(6,-138),q(22,-124),q(28,-96),q(32,-66),q(18,-70),q(16,-100),q(-16,-100),q(-20,-70),q(-33,-64),q(-29,-96)]
    d.fill(hair,YEL,7*k,1.2);H=d.ell(*q(0,-106),20*k,20*k);d.fill(H,'#FCE3CF',8*k,a=.95,gap=.6);d.line(H,BLK,4*k**.5)
    for sx in(-1,1):d.line([q(sx*8,-127),q(sx*25,-112),q(sx*28,-86),q(sx*32,-64)],YEL,8*k)
    d.line([q(-14,-122),q(-2,-128),q(14,-121)],YEL,8*k)
    eyes(d,*q(0,-107),15*k,2.7*k**.5)
    if mood>0:smile(d,*q(0,-99),14*k,6*k,3*k**.5)
    elif mood<0:d.line([q(-6,-94),q(0,-99),q(6,-94)],BLK,3*k**.5)
    else:d.line([q(-5,-96),q(5,-96)],BLK,3*k**.5)
def dad(d,x,y,k=1):
    q=lambda a,b:(x+a*k,y+b*k)
    d.fill([q(-20,-62),q(20,-62),q(18,0),q(3,0),q(0,-50),q(-3,0),q(-18,0)],BLU,8*k,1.4);d.line([q(-19,-62),q(-17,-2),q(-28,0)],BLK,4);d.line([q(19,-62),q(17,-2),q(28,0)],BLK,4);d.line([q(0,-56),q(0,-6)],BLK,3.5)
    d.line([q(-20,-104),q(-40,-72)],BLK,4);d.line([q(20,-104),q(46,-134)],BLK,4)
    d.blob([q(-22,-112),q(22,-112),q(24,-60),q(-24,-60),q(-22,-112)],GRN,w=4,fw=8*k)
    H=d.ell(*q(0,-136),22*k,23*k);d.fill(H,'#FCE3CF',8*k,a=.95,gap=.6);d.line(H,BLK,4)
    d.fill([q(-22,-134),q(-10,-122),q(10,-122),q(22,-134),q(16,-112),q(0,-106),q(-16,-112)],BRN,5*k,.2);d.fill([q(-22,-146),q(-12,-162),q(12,-162),q(22,-146)],BRN,6*k,.1)
    eyes(d,*q(0,-139),16*k,2.7);smile(d,*q(0,-121),12*k,4*k,3)
def snowman(d,x,y,k=1,face=1,rope=False,hat=BLK,lean=0):   # feet
    q=lambda a,b:(x+a*k+lean*(-b)*.12,y+b*k)
    for cy,r in((-46,48),(-124,36),(-184,27)):
        P=d.ell(*q(0,cy),r*k,r*.95*k);d.fill(P,'#CFE6FA',10*k,-.6,gap=1.5,a=.7);d.line(P,BLU,5.5*k**.5)
    d.fill([q(-20,-206),q(20,-206),q(18,-248),q(-18,-248)],hat,8*k,.1);d.line([q(-36,-206),q(36,-207)],hat,8*k)
    d.fill([q(-26,-158),q(26,-160),q(24,-148),q(-24,-147)],RED,7*k,0);d.line([q(16,-152),q(24,-128),q(20,-112)],RED,10*k)
    d.line([q(2,-184),q(26,-178),q(2,-176)],ORG,7*k,False)
    eyes(d,*q(0,-192),19*k,3.8*k**.5)
    if face>0:smile(d,*q(-2,-170),18*k,5*k)
    else:d.line([q(-10,-168),q(0,-172),q(10,-168)],BLK,3.6)
    d.line([q(-34,-130),q(-72,-158),q(-84,-150)],BRN,5);d.line([q(-72,-158),q(-78,-172)],BRN,5);d.line([q(34,-130),q(72,-160),q(86,-154)],BRN,5);d.line([q(72,-160),q(76,-174)],BRN,5)
    for b in(-136,-118,-60,-40):d.dot(*q(1,b),3.6)
    if rope:
        d.line([q(-46,-70),q(0,-60),q(46,-70)],ORG,6);d.line([q(-46,-70),q(-96,-2)],ORG,5);d.line([q(46,-70),q(98,-2)],ORG,5)
        for sx in(-98,100):d.line([q(sx-5,-10),q(sx+4,6)],BRN,8)
def wind(d,x,y,k=1,col=SKY):
    d.line([(x,y),(x+50*k,y-7*k),(x+92*k,y),(x+96*k,y-20*k),(x+78*k,y-22*k),(x+78*k,y-10*k)],col,5.5);d.line([(x+14*k,y+20*k),(x+60*k,y+15*k),(x+112*k,y+22*k)],col,5.5);d.line([(x-6*k,y+42*k),(x+40*k,y+36*k),(x+70*k,y+44*k),(x+70*k,y+58*k),(x+58*k,y+56*k)],col,5.5)
def dog(d,x,y,k=1,hat=True):
    q=lambda a,b:(x+a*k,y+b*k)
    d.line([q(62,-52),q(92,-78),q(96,-104)],BRN,13*k)
    for lx in(-46,-24,30,52):d.fill([q(lx-8,-34),q(lx+8,-34),q(lx+8,0),q(lx-9,0)],BRN,8*k,1.4);d.line([q(lx-9,-30),q(lx-10,0),q(lx+9,0),q(lx+9,-28)],BLK,4.2,False)
    d.blob(d.ell(*q(2,-58),68*k,34*k),BRN,w=5,fw=10*k)
    H=d.ell(*q(-58,-104),41*k,37*k);d.fill(H,BRN,10*k);d.line(H,BLK,5)
    d.blob([q(-92,-126),q(-112,-108),q(-110,-70),q(-92,-72),q(-86,-104)],'#5E3418',w=4.5,fw=8*k);d.blob([q(-26,-130),q(-6,-112),q(-8,-74),q(-26,-78),q(-32,-104)],'#5E3418',w=4.5,fw=8*k)
    M=d.ell(*q(-60,-88),20*k,14*k);d.fill(M,'#FCE3CF',7*k,a=.95,gap=.6);d.dot(*q(-60,-97),7*k)
    d.line([q(-60,-92),q(-60,-85)],BLK,3.4);smile(d,*q(-60,-86),22*k,7*k,3.6);d.blob([q(-66,-79),q(-54,-79),q(-55,-64),q(-65,-64),q(-66,-79)],PNK,w=3,fw=5*k)
    eyes(d,*q(-59,-112),30*k,4.4*k**.5)
    if hat:
        d.blob([q(-82,-138),q(-34,-140),q(-56,-192),q(-82,-138)],PUR,w=4.5,fw=8*k);d.dot(*q(-56,-196),8*k,YEL);d.dot(*q(-62,-154),4*k,YEL);d.dot(*q(-52,-166),3.6*k,YEL)
def lantern(d,x,y,k=1):
    q=lambda a,b:(x+a*k,y+b*k)
    for a in range(9):
        t=a/9*6.28+.2;d.line([q(30*math.cos(t),-20+32*math.sin(t)),q(42*math.cos(t),-20+45*math.sin(t))],YEL,5)
    d.blob([q(-14,-36),q(14,-36),q(16,0),q(-16,0),q(-14,-36)],YEL,w=4.5,fw=7*k);d.line([q(-12,-38),q(0,-54),q(12,-38)],BLK,4);d.line([q(0,-8),q(-5,-16),q(1,-28),q(5,-14),q(0,-8)],RED,5)

# ---------- the marble run: four ramps ----------
RUN=dict(w=440,h=740,ramps=[[22,150,352,198],[418,268,88,316],[22,386,352,434],[418,504,96,552]],labels=['See it from far away','Make it silly','Get a little closer',"You pick what's next"])
CL=[RED,BLU,GRN,ORG]
def labels(lit):
    def f(d):
        for (x1,y1,x2,y2),c,t in zip(RUN['ramps'],CL,RUN['labels']):
            s=1 if x2>x1 else -1;u=2.75;W=width(t,u);sl=(y2-y1)/(x2-x1);x0=48 if s>0 else 398-W;y0=y1+(x0-x1)*sl+(39 if s>0 else 41);write(d,t,x0,y0,u,c if lit else BLK,6.6 if lit else 4,slope=sl,wild=.75)
    return f
def run(d):
    for px in(22,418):d.line([(px-6,132 if px<50 else 250),(px-7,430),(px-5,732)],GRY,7)
    for (x1,y1,x2,y2),c,t in zip(RUN['ramps'],CL,RUN['labels']):
        n=8;P=[(x1+(x2-x1)*i/n,y1+(y2-y1)*i/n) for i in range(n+1)];d.line(P,c,13,wob=1.1);d.line([(a,b+1) for a,b in P],BLK,2.2,a=.55,wob=1.5)
        s=1 if x2>x1 else -1;d.line([(x2,y2),(x2+s*7,y2+5)],c,11)
    # bumpers
    d.line([(434,232),(436,262)],PUR,10);d.line([(6,352),(5,380)],PUR,10);d.line([(434,470),(436,498)],PUR,10)
    # cup
    d.fill([(24,692),(92,692),(84,730),(32,730)],PNK,9,.2);d.fill([(26,694),(90,694),(84,730),(32,730)],PNK,9,1.1,a=.9);d.line([(20,682),(31,732),(85,732),(96,682)],BLK,5.5,False)
def marble(d):
    P=d.ell(26,26,19,19);d.fill(P,SKY,8,.6,gap=.6);d.line(P,BLK,4.6);d.line([(12,20),(20,12)],'#FFFFFF',4);eyes(d,27,23,13,2.6);smile(d,27,29,11,5,2.8)
def phat(d):d.blob([(6,38),(40,38),(23,6),(6,38)],PNK,w=4,fw=7);d.dot(23,6,5.4,YEL)
def spider(d):
    d.line([(60,0),(61,60),(60,112)],GRY,2.6)
    for s in(-1,1):
        for a,b,c in((20,-16,34),(26,-2,42),(25,14,40),(17,26,28)):d.line([(60+s*14,134+a*.2-2),(60+s*(a+6),134+b-8),(60+s*c,134+b+12)],BLK,4)
    B=d.ell(60,134,24,22);d.fill(B,PUR,8,.4);d.line(B,BLK,5);d.fill(d.ell(50,130,8,9),'#FFFFFF',5,a=1,gap=.5);d.fill(d.ell(70,130,8,9),'#FFFFFF',5,a=1,gap=.5);eyes(d,60,132,19,3.4);smile(d,60,143,16,6,3.4)
def baller(d):
    d.line([(74,172),(72,214),(74,256)],BLK,5);d.line([(80,172),(100,196),(76,212)],BLK,5);d.line([(66,258),(82,257)],PNK,9)
    d.line([(74,212),(80,226),(70,240)],PNK,3.4)
    d.line([(64,112),(40,84),(62,42)],BLK,5);d.line([(90,112),(114,84),(92,42)],BLK,5)
    d.blob([(66,102),(88,102),(92,140),(62,140),(66,102)],PUR,w=4.5,fw=8)
    d.blob([(62,138),(34,146),(10,166),(28,172),(40,184),(56,174),(77,188),(96,174),(114,184),(126,172),(144,166),(122,146),(92,138)],PNK,edge=PNK,w=5,fw=10,ang=1.2);d.line([(20,166),(50,160),(77,170),(106,160),(134,166)],'#FFFFFF',3.5)
    H=d.ell(77,78,22,22);d.fill(H,'#FCE3CF',8,a=.95,gap=.6);d.line(H,BLK,4.6);d.fill(d.ell(77,48,12,11),YEL,7);d.line(d.ell(77,48,12,11),YEL,5);d.line([(56,74),(62,60),(77,56),(92,60),(98,74)],YEL,9);eyes(d,77,78,16,3);smile(d,77,86,14,6,3.4)
def g1(d):
    d.line([(6,322),(120,317),(260,323),(434,318)],GRN,7);snowman(d,222,316,1.16,1,rope=True,lean=.4);wind(d,2,92,1.05);wind(d,12,176,.72);
    for x,y in((360,60),(404,130),(340,20),(300,86),(410,220),(130,30)):
        for a in(0,1.05,2.1):d.line([(x-9*math.cos(a),y-9*math.sin(a)),(x+9*math.cos(a),y+9*math.sin(a))],SKY,3.4,wob=.8)
def g2(d):
    d.line([(6,322),(150,318),(300,323),(434,319)],GRN,7);dog(d,290,316,1.18);lantern(d,72,312,1.15)
    d.line([(74,36),(94,46),(100,66),(90,86),(70,92)],YEL,15);d.line([(78,34),(104,52),(104,78),(78,95)],YEL,9)
    for x,y in((150,60),(200,26),(130,120),(36,140),(390,60),(404,40)):d.line([(x-7,y),(x+7,y)],YEL,4.5);d.line([(x,y-7),(x,y+7)],YEL,4.5)
def s1(d):
    d.line([(4,316),(200,311),(396,316)],GRY,5);snowman(d,150,310,1.2,1);girl(d,330,312,.74,-1,'hide');wind(d,250,70,.9);d.line([(318,196),(322,206)],SKY,4);d.line([(344,194),(341,205)],SKY,4)
def s2(d):
    d.line([(4,316),(200,311),(396,316)],GRY,5);girl(d,78,312,.98,1,'press')
    P=[(122,226),(176,226),(176,312),(122,312),(122,226)];d.blob(P,GRY,w=5,fw=11,ang=1.4);d.fill(d.ell(149,250,16,14),RED,7);d.line(d.ell(149,250,16,14),BLK,4.5)
    snowman(d,288,310,.92,1,rope=True,lean=.5);wind(d,132,80,.8);wind(d,150,146,.55)
def s3(d):
    d.line([(4,316),(200,311),(396,316)],GRY,5);dad(d,62,310,1.04);girl(d,140,312,.92,1,'up');snowman(d,296,310,1.06,1)
    for x,y,r in((214,70,1),(236,46,.7)):d.line([(x,y+14*r),(x-14*r,y-2*r),(x-7*r,y-12*r),(x,y-4*r),(x+8*r,y-12*r),(x+14*r,y-2*r),(x,y+14*r)],RED,5)
def burst(d):
    for i in range(12):
        t=i/12*6.28;r=58+(i%2)*10;d.line([(80+34*math.cos(t),80+34*math.sin(t)),(80+r*math.cos(t),80+r*math.sin(t))],[RED,BLU,GRN,ORG,PNK,PUR][i%6],7)
sz={}
for n,w,h,f in(('run',440,740,run),('run-lab',440,740,labels(0)),('run-lit',440,740,labels(1)),('marble',52,52,marble),('hat',46,44,phat),('spider',120,176,spider),('ballerina',154,268,baller),('game-wind',440,334,g1),('game-dog',440,334,g2),('story-1',400,324,s1),('story-2',400,324,s2),('story-3',400,324,s3),('burst',160,160,burst)):
    sz[n]=[w,h]
    if n.startswith('run'):sheet(n,w,h,f)
U=11;LW=11
for n,t,c in(('w-small','Small',BLK),('w-games','games',BLK),('w-for','for',BLK),('w-big','big',[BLU]),('w-fears','fears.',[BLU])):sz[n]=word(n,t,U,c,LW if c==BLK else 14)
for n,t,c in(('t-wind','Wind and big inflatables',BLU),('t-dog','Dogs, the dark, the doctor',BRN),('t-story','How it started',BLK),('t-name','Brave Play Kit',RED)):sz[n]=word(n,t,4.2,c,5.6,wild=.8)
old=json.load(open('sizes.json'))['sz'];old.update(sz);sz=old
json.dump(dict(sz=sz,run=RUN),open('sizes.json','w'))
