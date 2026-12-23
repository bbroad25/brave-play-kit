from draw import *
import json
src=open('art.py').read();exec(src[:src.index('# ---------- the marble run')].replace('from draw import *',''));exec(src[src.index('def spider'):src.index('def baller')])
J=json.load(open('sizes.json'));sz=J['sz']
def mk(n,w,h,f):sheet(n,w,h,f);sz[n]=[w,h]
G['A']=(5.6,[[(.3,0),(2.7,9)],[(2.7,9),(5.2,0)],[(1.2,3.2),(4.4,3.3)]]);G['F']=(4.6,[[(.6,9),(.6,0)],[(.4,9),(4.2,8.8)],[(.6,5),(3.6,4.9)]]);G['q']=(4.5,[[(4,4.2),(2,5),(.4,3),(1.4,.4),(4,2)],[(4,5),(4.1,-3)]]);G['T']=(5,[[(.2,8.9),(4.8,8.8)],[(2.5,9),(2.5,0)]])
for n,t,c in(('t-parents','For parents',GRN),('t-request','Ask us to make one',RED),('t-make','Make your own',PUR),('t-check','Bravery check',ORG),('t-thanks','Thank you!',GRN)):sz[n]=word(n,t,6.4,c,8,wild=.8)
def face(i):
    c=[GRN,YEL,ORG,SKY,PUR][i]
    def f(d):
        P=d.ell(50,50,38,38);d.fill(P,c,10,.6,gap=.7);d.line(P,BLK,5.4)
        if i==0:d.line([(30,43),(37,48),(44,43)],BLK,4.4);d.line([(56,43),(63,48),(70,43)],BLK,4.4)
        elif i==4:
            for x in(35,65):E=d.ell(x,43,10,11);d.fill(E,'#FFFFFF',5,a=1,gap=.5);d.line(E,BLK,3.6);d.dot(x,44,3.4)
        else:eyes(d,50,43,28,4.6)
        if i==0:smile(d,50,58,26,9,5)
        if i==1:smile(d,50,60,26,8,5)
        if i==2:d.line([(38,65),(62,64)],BLK,5)
        if i==3:d.line([(37,69),(44,62),(50,67),(56,62),(64,68)],BLK,4.8);d.line([(26,32),(38,28)],BLK,4);d.line([(62,28),(74,32)],BLK,4)
        if i==4:M=d.ell(50,68,9,10);d.fill(M,BLK,6)
    return f
for i in range(5):mk(f'face{i+1}',100,100,face(i))
def phone(d,x,y,w,h,scr=SKY):
    P=[(x,y),(x+w,y+2),(x+w-1,y+h),(x+1,y+h-1),(x,y)];d.fill(P,scr,9,1.3,a=.55);d.line(P,BLK,6)
def pa(d):
    d.line([(6,254),(200,250),(414,254)],GRY,6)
    d.fill([(40,140),(380,140),(384,236),(36,236)],RED,13,.1);d.line([(38,236),(34,150),(50,132),(372,132),(388,150),(384,236)],BLK,5.5);d.line([(36,194),(384,196)],BLK,4);d.line([(62,238),(62,252)],BRN,9);d.line([(356,238),(356,252)],BRN,9)
    # sitting side by side
    d.blob([(120,112),(170,112),(178,190),(112,190),(120,112)],GRN,w=4.6,fw=10);d.line([(126,190),(112,206),(118,246),(104,248)],BLU,13);d.line([(162,190),(170,208),(166,246),(154,248)],BLU,13)
    H=d.ell(145,84,27,28);d.fill(H,'#FCE3CF',9,a=.95,gap=.6);d.line(H,BLK,4.6);d.fill([(118,86),(132,100),(158,100),(172,86),(166,112),(145,120),(124,112)],BRN,6,.2);d.fill([(118,72),(130,52),(160,52),(172,72)],BRN,7,.1);eyes(d,145,82,19,3.2);smile(d,145,103,14,5,3.2)
    d.blob([(238,134),(262,146),(276,196),(204,196),(218,146),(238,134)],PNK,w=4.6,fw=9);d.line([(224,196),(220,226),(210,228)],BLK,5);d.line([(252,196),(254,226),(264,228)],BLK,5)
    H=d.ell(240,108,23,23);d.fill([(214,104),(224,80),(246,76),(264,90),(272,140),(258,138),(254,112),(226,112),(222,140),(208,142)],YEL,8,1.2);d.fill(H,'#FCE3CF',8,a=.95,gap=.6);d.line(H,BLK,4.6);d.line([(218,102),(230,86),(250,85),(263,102)],YEL,10);eyes(d,240,108,17,3);smile(d,240,117,16,7,3.4)
    phone(d,184,150,30,46);d.dot(199,166,6,RED);d.line([(176,140),(182,160)],BLK,5);d.line([(222,152),(214,170)],BLK,5)
def rq(d):
    d.blob([(96,92),(346,86),(352,240),(100,246),(96,92)],'#FFFFFF',w=6,fw=8);d.line([(98,94),(222,178),(346,88)],BLK,5.5,False);d.line([(102,242),(186,160)],BLK,4,False);d.line([(350,238),(260,156)],BLK,4,False)
    d.fill([(222,196),(202,176),(208,160),(222,168),(236,160),(242,176)],RED,7);d.line([(222,196),(202,174),(209,160),(222,170),(236,160),(243,175),(222,196)],BLK,4.4)
    for y,l in((120,46),(150,62),(180,40)):d.line([(76-l+20,y),(80,y-1)],SKY,5.5)
    d.c.save();d.c.translate(322,-62);spider(d);d.c.restore()
def mkv(d):
    phone(d,120,24,150,224,'#FFFFFF');d.line([(126,196),(196,192),(264,196)],GRN,6);H=d.ell(172,150,24,22);d.fill(H,BRN,8);d.line(H,BLK,4.4);eyes(d,172,146,16,3);smile(d,172,156,14,5,3.2);d.blob([(158,130),(186,129),(173,98),(158,130)],PNK,w=4,fw=6);d.line([(172,174),(172,192)],BLK,4.4);d.dot(222,66,13,YEL);d.line([(146,60),(170,56)],SKY,5);d.line([(140,74),(176,71)],SKY,5)
    q=lambda a,b:(262+a*.72-b*.69,166+a*.69+b*.72);d.blob([q(-15,-24),q(15,-24),q(15,-124),q(-15,-124),q(-15,-24)],PUR,w=5,fw=10,ang=.8);d.blob([q(-13,-24),q(-4,2),q(4,2),q(13,-24),q(-13,-24)],PUR,w=4.6,fw=7);d.line([q(-14,-104),q(14,-104)],BLK,4)
    d.line([(212,170),(230,176),(246,168),(256,172)],PUR,6)
    for x,y,c in((60,70,RED),(84,150,BLU),(48,210,GRN),(380,200,ORG),(330,236,PNK)):
        for a in(0,1.05,2.1):d.line([(x-10*math.cos(a),y-10*math.sin(a)),(x+10*math.cos(a),y+10*math.sin(a))],c,4.6,wob=.8)
mk('p-parents',420,266,pa);mk('p-request',450,262,rq);mk('p-make',430,262,mkv)
json.dump(J,open('sizes.json','w'))
# share card
O=Image.new('RGB',(1200,630),'white')
def pt(n,x,y,k):
    w,h=sz[n];i=Image.open(f'img/{n}.webp').convert('RGBA').crop((0,0,w*2,h*2)).resize((int(w*k),int(h*k)),Image.LANCZOS);O.paste(i,(x,y),i)
pt('w-small',50,30,1);pt('w-games',330,30,1);pt('w-for',50,185,1);pt('w-big',260,185,1);pt('w-fears',455,185,1);pt('game-dog',720,215,1.05);pt('spider',985,-40,1.35);pt('ballerina',470,365,.9);pt('t-name',60,520,1.25)
O.save('img/share.jpg',quality=88)
