import re,json,subprocess,os,soundfile as sf,numpy as np
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.int8.onnx','voices-v1.0.bin')
s=open('/home/claude/repo/templates/brave-ladder/index.html').read()
L=[]
for m in re.finditer(r'steps:\[(.*?)\]',s,re.S):
    for q in re.findall(r'"([^"]+)"',m[1]):
        if q not in L:L.append(q)
alt={"There's {thing}, way over there. We can just look.":"There it is, way over there. We can just look.","Let's wave at {thing}. Hello over there!":"Let's wave at it. Hello over there!","Right next to {thing}. Look how brave you are!":"Right next to it. Look how brave you are!"}
L+=["Tap any lantern to light it. You're the boss.","Hi! Tap any lantern to light it. You're the boss.","You made that happen, and you made it stop!","You let go, so it stopped. You're the boss.","Every lantern is lit! Now hold the blue button to make it go.","All stopped. You're the boss.","A party hat! How fancy.","Silly glasses! What a goofball.","Teeny tiny!","Everybody dance!","Quiet.","Medium.","Loud!","How did that feel?","Easy! You are getting so brave. Pick a light for your sky.","Wobbly is okay. You were brave and wobbly at the same time. Pick a light for your sky.","Thanks for telling me. Next time we can stay at the very first lantern. Pick a light for your sky.","Look at all the lights in your sky!"]
N=['one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve']
nums={f"Your sky has {i+1} {'light' if i==0 else 'lights'}!":f"Your sky has {n} {'light' if i==0 else 'lights'}!" for i,n in enumerate(N)}
L+=list(nums)
def say(t,v,sp=.92):
    a,r=k.create(t,voice=v,speed=sp,lang='en-gb' if v[0]=='b' else 'en-us');i=np.where(np.abs(a)>.01)[0];a=a[max(0,i[0]-600):i[-1]+2400];return a/np.abs(a).max()*.85,r
def mp3(a,r,p):
    sf.write('t.wav',a,r);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','t.wav','-ac','1','-b:a','48k',p],check=True)
if __name__=='__main__':
    os.makedirs('out',exist_ok=True);V={}
    for i,t in enumerate(L):
        a,r=say(alt.get(t) or nums.get(t) or t,'af_heart');n=f'v{i:02d}';mp3(a,r,f'out/{n}.mp3');V[t]=n
        d=len(a)/r;w=len(t.split());
        if d>w*.75+1.2 or d<w*.16:print('odd length',round(d,1),t)
    json.dump(V,open('map.json','w'))
    P=[]
    for v,nm in(('af_heart','One.'),('af_bella','Two.'),('bf_emma','Three.'),('am_michael','Four.')):
        for t in(nm,"There's the dog, way over there. We can just look.","Silly glasses! What a goofball.","You let go, so it stopped. You're the boss."):
            a,r=say(t,v);P+=[a,np.zeros(int(r*.45))]
        P.append(np.zeros(int(r*.7)))
    mp3(np.concatenate(P),r,'voice-samples.mp3');print(len(L),sum(os.path.getsize('out/'+f) for f in os.listdir('out'))//1024,'KB')
