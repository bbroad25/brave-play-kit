import re
src=open('art.py').read();exec(src[:src.index("\nsz={}")])
from PIL import Image
P=Image.open('/home/claude/repo/games/dog-friends/assets/dogs/deuce/sit.webp').convert('RGBA');P=P.crop(P.getbbox());h=int(236*2);P=P.resize((int(P.width*h/P.height),h))
def bg(d):
    d.line([(6,322),(120,317),(260,323),(434,318)],GRN,7)
    d.fill([(12,300),(428,300),(436,316),(4,316)],'#D9DCE3',9,0)
    d.fill([(52,140),(76,140),(82,300),(44,300)],BRN,9,1.4);d.line([(52,150),(46,300)],BLK,4.5);d.line([(76,150),(82,300)],BLK,4.5)
    d.blob(d.ell(64,86,60,56),GRN,w=5,fw=11)
    girl(d,150,312,1.05,1,'up')
    for x,y in((216,60),(404,64),(250,28)):
        d.line([(x,y+14),(x-14,y-2),(x-7,y-12),(x,y-4),(x+8,y-12),(x+14,y-2),(x,y+14)],RED,5)
W,H=440,334;o=Image.new('RGBA',(W*2*3,H*2))
for f in range(3):
    d=D(W,H,100+f);bg(d);i=d.img();i.alpha_composite(P,(210*2,int(318*2-h)));o.paste(i,(f*W*2,0))
o.save('img/game-walk.webp',quality=82,method=6)
s=json.load(open('sizes.json'));s['sz']['game-walk']=[W,H];s['sz']['t-walk']=list(word('t-walk','Meeting a dog',4.2,GRN,5.6,wild=.8));json.dump(s,open('sizes.json','w'))
b=Image.new('RGB',(W*2,H*2+140),'white');c=o.crop((0,0,W*2,H*2));b.paste(c,(0,0),c);t=Image.open('img/t-walk.webp').convert('RGBA');b.paste(t,(0,H*2),t);b.save('/tmp/c.png')
