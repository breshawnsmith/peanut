"""Mix one episode: narration + effects placed on the visual cues + a synthesised score.
audio.py <root> <vo dir> <cues.json> <ep> <out.wav>"""
import sys,json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,lfilter,resample_poly,fftconvolve
root,vo,cues,ep,outf=sys.argv[1:6]; R=48000
T=json.load(open(root+'/timeline.json'))[ep]; N=int(T['dur']*R); rnd=np.random.default_rng(7)
t_=lambda d:np.arange(int(d*R))/R
def filt(x,lo=None,hi=None,o=2):
    if lo: x=sosfilt(butter(o,lo,'high',fs=R,output='sos'),x)
    if hi: x=sosfilt(butter(o,hi,'low',fs=R,output='sos'),x)
    return x
noise=lambda d:rnd.standard_normal(int(d*R))
env=lambda t,a,d:np.minimum(1,t/a)*np.exp(-np.maximum(0,t-a)/d)
sweep=lambda t,f0,f1,k:np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t/k))/R)
def norm(x): return x/(np.abs(x).max()+1e-9)
def boom():
    t=t_(1.6); return norm(np.tanh(2.2*sweep(t,120,34,.09)*env(t,.003,.38))+.5*filt(noise(1.6),None,420)*env(t,.002,.16)*1.8)
def thud():
    t=t_(.5); return norm(sweep(t,95,48,.05)*env(t,.003,.1)+.5*filt(noise(.5),None,900)*env(t,.002,.03))
def crack():
    t=t_(1.1); x=np.zeros_like(t)
    for _ in range(16):
        a=rnd.uniform(0,.45)**1.4; n=noise(.12)*np.exp(-t_(.12)/rnd.uniform(.008,.03))*rnd.uniform(.3,1); i=int(a*R); x[i:i+len(n)]+=n
    return norm(filt(x,180,4200)+.6*filt(noise(1.1),60,700)*env(t,.01,.22))
def whoosh():
    t=t_(.7); n=noise(.7); e=np.exp(-((t-.28)/.13)**2); return norm(filt(n,300,1500)*e+.5*filt(n,1500,6000)*np.exp(-((t-.33)/.08)**2))
def zap():
    t=t_(.7); g=np.repeat(rnd.random(int(.7*90)+3)>.35,R//90)[:len(t)]; return norm((np.sign(np.sin(2*np.pi*62*t+3*np.sin(2*np.pi*117*t)))*.5+filt(noise(.7),1800,11000))*g*env(t,.002,.16)+filt(noise(.7),3000)*env(t,.001,.03)*1.5)
def beam():
    t=t_(.7); return norm(sweep(t,1500,320,.13)*env(t,.004,.17)+.5*sweep(t,2260,480,.12)*env(t,.004,.12)+.35*filt(noise(.7),2500)*env(t,.002,.07))
def chime():
    t=t_(2.4); return norm(sum(np.sin(2*np.pi*f*t+i)*np.exp(-t/(1.0/(1+i*.35)))/(1+i*.5) for i,f in enumerate([587.3,880,1174.7,1396.9,1760,2349])))
def pop():
    t=t_(.12); return norm(sweep(t,420,980,.02)*env(t,.002,.025))
def tick():
    t=t_(.1); return norm(np.sin(2*np.pi*1900*t)*np.exp(-t/.012)+.4*np.sin(2*np.pi*3100*t)*np.exp(-t/.006))
def growl(d=1.7,f=52,b=1.0):
    t=t_(d); w=np.cumsum(f*(1+.12*np.sin(2*np.pi*2.1*t)+.05*filt(noise(d),None,30)*3))/R; saw=2*(w%1)-1; am=.55+.45*np.sin(2*np.pi*np.cumsum(23+4*np.sin(2*np.pi*1.3*t))/R)
    x=saw*am+.5*filt(noise(d),None,900)*am; x=filt(x,60,520*b)+.7*(filt(x,480*b,900*b)); return norm(np.tanh(2.5*norm(x))*np.sin(np.pi*np.minimum(1,t/d))**.6)
def roar():
    d=2.3; t=t_(d); w=np.cumsum((150*np.exp(-t/1.1)+48)*(1+.03*filt(noise(d),None,60)*6))/R; saw=2*(w%1)-1; am=.6+.4*np.sin(2*np.pi*31*t+2*np.sin(2*np.pi*7*t)); x=(saw+.9*filt(noise(d),120,2600))*am
    x=filt(x,70,700)+.9*filt(x,700,1500)+.35*filt(x,2200,4200); return norm(np.tanh(3*norm(x))*np.minimum(1,t/.12)*np.exp(-np.maximum(0,t-.9)/.55))
def howl():
    d=1.9; t=t_(d); f=300+230*np.sin(np.pi*np.minimum(1,t/1.5))**.7+7*np.sin(2*np.pi*5.5*t); p=2*np.pi*np.cumsum(f)/R; return norm((np.sin(p)+.45*np.sin(2*p)+.18*np.sin(3*p)+.05*filt(noise(d),500,3000))*np.sin(np.pi*t/d)**.7)
def steps():
    d=2.6; x=np.zeros(int(d*R)+R)
    for i in range(6):
        for _ in range(5):
            a=int((i*.45+rnd.uniform(0,.05))*R); s=filt(noise(.14),80,1500)*np.exp(-t_(.14)/.025); x[a:a+len(s)]+=s
    return norm(x)
def riser():
    d=1.4; t=t_(d); return norm(filt(noise(d),800,7000)*(t/d)**2.5+.4*np.sin(2*np.pi*np.cumsum(220+500*(t/d)**2)/R)*(t/d)**2)
def wind():
    d=3.2; t=t_(d); return norm(filt(noise(d),250,900)*(.6+.4*np.sin(2*np.pi*.6*t+1))*np.sin(np.pi*t/d))
def heart():
    t=t_(.6); a=sweep(t,75,42,.05)*env(t,.004,.07); b=np.zeros_like(a); k=int(.19*R); b[k:]=a[:-k]*.7; return norm(a+b)
def ticks(d,ts,f):
    x=np.zeros(int(d*R)+R)
    for a in ts: s=f(); i=int(max(0,a)*R); x[i:i+len(s)]+=s*rnd.uniform(.6,1)
    return norm(x)
def coin():
    t=t_(.6); return norm(sum(np.sin(2*np.pi*f*t)*np.exp(-t/d) for f,d in((3150,.09),(4720,.06),(6890,.04),(2210,.05)))+np.roll(np.sin(2*np.pi*3560*t)*np.exp(-t/.07),int(.045*R))*(t>.045)*.7)
def bell():
    t=t_(3); return norm(sum(np.sin(2*np.pi*196*k*t)*np.exp(-t/d)*a for k,d,a in((1,1.3,1),(2.0,.9,.6),(2.4,.7,.5),(3,.5,.4),(4.2,.3,.3))))
def drag():
    d=2.4; t=t_(d); return norm(filt(noise(d),70,520)*(.55+.45*np.sin(2*np.pi*1.5*t))*np.minimum(1,t/.2)*np.minimum(1,(d-t)/.5))
def buzz():
    d=1.9; t=t_(d); f=205+22*np.sin(2*np.pi*3.1*t)+14*np.sin(2*np.pi*7.3*t); s=2*((np.cumsum(f)/R)%1)-1; return norm(filt(s,180,2600)*(.4+.6*np.sin(2*np.pi*.8*t)**2)*np.sin(np.pi*t/d)**.5)
def squelch():
    t=t_(.5); return norm(filt(noise(.5),120,1300)*np.abs(np.sin(2*np.pi*13*t))**2*env(t,.02,.13)+.6*sweep(t,260,90,.1)*env(t,.01,.1))
def creak():
    d=.9; t=t_(d); g=((np.cumsum(26+22*np.sin(np.pi*t/d))/R)%1<.12)*1.; return norm(filt(g,300,2400)*np.sin(np.pi*t/d))
def hooves(): return ticks(3,[i*.42+o+rnd.uniform(-.01,.01) for i in range(6) for o in(0,.1,.21,.31)],lambda:norm(filt(noise(.09),350,1900)*np.exp(-t_(.09)/.014)+.6*sweep(t_(.09),170,80,.02)*np.exp(-t_(.09)/.02)))
def step1():
    t=t_(.25); return norm(filt(noise(.25),70,1100)*env(t,.004,.035))
def horn():
    d=2; t=t_(d); return norm(filt(sum(2*((f*t+.003*np.sin(2*np.pi*5*t))%1)-1 for f in(146.8,220,293.7)),80,1300)*np.minimum(1,t/.12)*np.minimum(1,(d-t)/.7))
def fizz():
    t=t_(.8); return norm(filt(noise(.8),2200,8000)*env(t,.01,.16)+.5*sweep(t,620,140,.2)*env(t,.01,.2))
def sizzle():
    d=1.3; t=t_(d); return norm((filt(noise(d),900,6500)*(.5+.5*np.repeat(rnd.random(int(d*60)+2),R//60)[:len(t)])+filt(noise(d),80,420))*env(t,.03,.42))
def slam(): return norm(np.pad(thud(),(0,int(.6*R)))+.7*crack()[:len(thud())+int(.6*R)]*np.exp(-t_(1.1)[:len(thud())+int(.6*R)]/.06))
def shing():
    t=t_(1.2); return norm(sum(np.sin(2*np.pi*f*t)*np.exp(-t/.28) for f in(2637,3951,5274,7040))+.3*filt(noise(1.2),6000)*env(t,.01,.08))
def cheer():
    d=2.5; t=t_(d); x=np.zeros_like(t)
    for _ in range(26):
        f=rnd.uniform(170,430)*(1+.18*np.sin(np.pi*np.minimum(1,t/rnd.uniform(.5,1.6))))*(1+.012*np.sin(2*np.pi*rnd.uniform(4,7)*t)); s=2*((np.cumsum(f)/R)%1)-1; F1=rnd.uniform(600,1000); x+=(filt(s,F1*.75,F1*1.3)+.5*filt(s,1100,1900))*np.minimum(1,np.maximum(0,t-rnd.uniform(0,.35))/.12)
    x=norm(x)+.18*norm(filt(noise(d),700,3500)); c=ticks(1.5,rnd.uniform(.2,2.2,70),lambda:filt(noise(.05),900,4500)*np.exp(-t_(.05)/.007))[:len(t)]; return norm((x+.5*c)*np.minimum(1,(d-t)/.9))
# ---- SCP series
def cstep(seed=0): # one slow step of something made of stone, with grit under it
    r_=np.random.default_rng(seed+5);n=int(R*.5);t=np.arange(n)/R;x=np.sin(2*np.pi*(52*t-22*t*t))*np.exp(-t*13)*1.1
    g=sosfilt(butter(2,[700,3800],'band',fs=R,output='sos'),r_.normal(0,1,n))*np.exp(-t*20)*.5;k=sosfilt(butter(2,[180,900],'band',fs=R,output='sos'),r_.normal(0,1,n))*np.exp(-t*32)*1.2
    return x+g*(r_.random(n)>.35)+k
def scrape1(d=.42,seed=0): # concrete dragged over stone: short
    t=t_(d); g=.35+.65*np.abs(filt(noise(d),None,26))/.03; g=np.clip(g,0,1.6); return norm((filt(noise(d),90,700)*1.0+.55*filt(noise(d),900,2600))*g*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.09)+.5*sweep(t,70,46,.1)*env(t,.01,.12))
def scrape():
    d=1.25; t=t_(d); g=np.clip(.3+.7*np.abs(filt(noise(d),None,14))/.022,0,1.7); return norm((filt(noise(d),80,620)+.5*filt(noise(d),900,2400))*g*np.minimum(1,t/.12)*np.minimum(1,(d-t)/.3))
def blinkk():
    t=t_(.16); return norm(sweep(t,190,70,.03)*env(t,.004,.03)+.25*filt(noise(.16),None,1200)*env(t,.002,.02))
def rain():
    d=5; t=t_(d); return norm((filt(noise(d),700,7000)*.6+filt(noise(d),200,900)*.5)*np.minimum(1,t/.25)*np.minimum(1,(d-t)/1.2))*.6
def thunder():
    d=3.4; t=t_(d); return norm(filt(noise(d),28,170)*(np.exp(-t/.9)+.5*np.exp(-((t-.9)/.4)**2))*np.minimum(1,t/.02)*3+.3*filt(noise(d),200,2200)*np.exp(-t/.12))
def shutter():
    x=np.zeros(int(.5*R)); 
    for a,f in((0,2600),(.075,1700)): n=noise(.05)*np.exp(-t_(.05)/.006); n=filt(n,f*.5,f*2); i=int(a*R); x[i:i+len(n)]+=n
    t=t_(.5); return norm(norm(x)+.12*np.sin(2*np.pi*(5200+1800*t)*t)*np.exp(-t/.2))
def spray():
    d=1.5; t=t_(d); g=((t<.5)|((t>.62)&(t<1.35)))*1.; g=filt(g,None,30); r_=ticks(.4,[0,.09,.17,.27],lambda:norm(filt(noise(.04),1500,5000)*np.exp(-t_(.04)/.006))); x=norm(filt(noise(d),3500,11000)*g); x[:len(r_)]+=.0*r_[:len(x)]; return norm(x)
def hum():
    d=3; t=t_(d); return norm(sum(np.sin(2*np.pi*f*t+f)*a for f,a in((60,.6),(120,1),(240,.5),(360,.3),(1200,.06)))*np.minimum(1,t/.1)*np.minimum(1,(d-t)/.4)*(1+.15*np.sign(np.sin(2*np.pi*7*t))))
def fork():
    t=t_(.5); return norm(sum(np.sin(2*np.pi*f*t)*np.exp(-t/d) for f,d in((2350,.09),(3920,.06),(5810,.04)))+.4*filt(noise(.5),2000,7000)*env(t,.001,.01))
def inhale():
    d=.95; t=t_(d); f=ticks(d,[0,.34,.62],lambda:filt(noise(.26),900,3600)*np.sin(np.pi*t_(.26)/.26)**1.5)[:len(t)]; return norm(f*(.4+.8*t/d))
def achoo():
    d=.75; t=t_(d); p=2*np.pi*np.cumsum(np.interp(t,[0,.09,.3,d],[210,330,190,120]))/R; v_=sum(np.sin(k*p)/k for k in range(1,14)); v_=(filt(v_,650,1100)+.6*filt(v_,1100,2200))*np.interp(t,[0,.02,.1,.13,.2,.42,d],[0,.8,.9,.1,1,.2,0]); n=filt(noise(d),2200,9000)*np.interp(t,[0,.09,.12,.2,.38,d],[0,0,1,.7,.15,0]); return norm(norm(v_)*.8+norm(n)*.8)
def snap():
    t=t_(.35); return norm(filt(noise(.35),500,3800)*(np.exp(-t/.008)+.6*np.exp(-np.abs(t-.045)/.007))+.6*sweep(t,160,60,.03)*env(t,.002,.05))
def marker():
    d=.42; t=t_(d); return norm(filt(noise(d),1800,5200)*(.6+.4*np.sin(2*np.pi*38*t))*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.05))
def lock():
    return norm(ticks(.9,[0,.16,.38],lambda:norm(sum(np.sin(2*np.pi*f*t_(.22))*np.exp(-t_(.22)/.03) for f in(410,1130,2470))+filt(noise(.22),800,5000)*np.exp(-t_(.22)/.008)+sweep(t_(.22),140,60,.02)*np.exp(-t_(.22)/.05))))
def mop_():
    d=.55; t=t_(d); return norm(filt(noise(d),250,2100)*np.sin(np.pi*t/d)**1.4*(1+.4*np.sin(2*np.pi*21*t)))
mop=mop_
def drip():
    t=t_(.4); return norm(sweep(t,900,1500,.018)*np.exp(-t/.03)+.3*np.sin(2*np.pi*620*t)*np.exp(-t/.05))
def bucket():
    t=t_(.8); return norm(sum(np.sin(2*np.pi*f*t)*np.exp(-t/d) for f,d in((540,.12),(1260,.08),(2210,.05)))*(1+.5*np.sin(2*np.pi*9*t))+.2*filt(noise(.8),1000,4000)*env(t,.002,.02))
FX={k:v for k,v in globals().items() if callable(v) and k in 'boom thud crack whoosh zap beam chime pop tick growl roar howl steps riser wind heart coin bell drag buzz squelch creak hooves step1 horn fizz sizzle slam shing cheer scrape1 scrape cstep blinkk rain thunder shutter spray hum fork inhale achoo snap marker lock mop drip bucket'.split()}
G=dict(boom=.62,thud=.42,crack=.36,whoosh=.3,zap=.4,beam=.3,chime=.2,pop=.13,tick=.14,growl=.42,roar=.62,howl=.26,steps=.34,riser=.2,wind=.24,heart=.6,coin=.17,bell=.3,drag=.3,buzz=.12,squelch=.3,creak=.2,hooves=.3,step1=.3,horn=.2,fizz=.22,sizzle=.26,slam=.5,shing=.12,cheer=.26,scrape1=.5,cstep=.42,scrape=.5,blinkk=.34,rain=.13,thunder=.55,shutter=.36,spray=.24,hum=.07,fork=.14,inhale=.3,achoo=.6,snap=.42,marker=.24,lock=.4,mop=.24,drip=.24,bucket=.16)
def put(b,x,t,g=1,p=0):
    i=int(t*R)
    if i<0: x=x[-i:]; i=0
    x=x[:max(0,N-i)]; b[i:i+len(x),0]+=x*g*np.sqrt((1-p)/2)*1.2; b[i:i+len(x),1]+=x*g*np.sqrt((1+p)/2)*1.2
fx=np.zeros((N,2)); C=json.load(open(cues)); st={s['id']:(s['start'],s['dur']) for s in C}
for s in C:
    for t,k,g in s['cues']: put(fx,FX[k](),s['start']+t,g*G[k],rnd.uniform(-.35,.35) if k in('pop','tick','crack','beam','zap','growl') else 0)
CUT=T.get('cut') or T.get('card')
# ---- score: D minor, 84 bpm. pads always, drums only while a fight is on
mus=np.zeros((N,2)); bt=60/84; hz=lambda m:440*2**((m-69)/12)
CH=[[38,50,57,62,65],[34,46,53,58,62],[31,43,50,58,62],[33,45,52,57,61]]
def pad(ns,d):
    t=t_(d); L=np.zeros_like(t); Q=np.zeros_like(t)
    for i,n in enumerate(ns):
        for k,dt in enumerate((-.09,.0,.08)):
            w=(hz(n+dt)*t+rnd.random())%1; s=(2*w-1)*(.9 if i<2 else .5); L+=s*(1-.3*k); Q+=s*(.4+.3*k)
    e=np.minimum(1,t/.7)*np.minimum(1,(d-t)/.9); return [filt(x,None,620)*e for x in(L,Q)]
def pluck(n):
    t=t_(1.4); f=hz(n); return (np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)*np.exp(-t/.2)+.12*np.sin(6*np.pi*f*t)*np.exp(-t/.09))*np.exp(-t/.42)*np.minimum(1,t/.004)
def taiko(g=1):
    t=t_(.9); return np.tanh(1.8*sweep(t,130,58,.05)*env(t,.002,.2)+.3*filt(noise(.9),None,1400)*env(t,.001,.03))*g
# ---- toy-look score: a small band (ukulele, marimba, piano, bass, strings) that changes mood with the story
def ks(n,d=1.6,g=.994,br=.5):
    p=R/hz(n)-.5; k=int(p); fr=p-k; x=np.zeros(int(d*R)); b=rnd.uniform(-1,1,k); b=filt(np.tile(b,3),None,1800+br*5000)[k:2*k]; x[:k]=b-b.mean()
    A=np.zeros(k+3); A[0]=1; A[k]=-g*.5*(1-fr); A[k+1]=-g*.5; A[k+2]=-g*.5*fr; y=lfilter([1],A,x); return norm(y)*np.minimum(1,t_(d)/.002)*np.minimum(1,(d-t_(d))/.1)
def piano(n,d=2.6):
    t=t_(d); f=hz(n); y=sum(a*np.sin(2*np.pi*f*h*np.sqrt(1+.0004*h*h)*t+h)*np.exp(-t*(1.1+.55*h)*(f/260)**.35) for h,a in((1,1),(2,.55),(3,.28),(4,.16),(5,.09),(6,.05))); return (y+.05*filt(noise(d),300,2500)*np.exp(-t/.012))*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.3)*.6
def marimba(n):
    t=t_(.7); f=hz(n); return (np.sin(2*np.pi*f*t)*np.exp(-t/.17)+.35*np.sin(2*np.pi*4*f*t)*np.exp(-t/.035))*np.minimum(1,t/.002)
def bell_(n):
    t=t_(2.4); f=hz(n); return (np.sin(2*np.pi*f*t)*np.exp(-t/.7)+.3*np.sin(2*np.pi*3*f*t)*np.exp(-t/.22)+.12*np.sin(2*np.pi*5.4*f*t)*np.exp(-t/.09))*np.minimum(1,t/.003)
def bass(n,d=.6):
    t=t_(d); f=hz(n); return (np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t)*np.exp(-t/.12))*np.exp(-t/.38)*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.05)
def strings(ns,d,hi=1500):
    t=t_(d); L=np.zeros_like(t); Q=np.zeros_like(t)
    for n in ns:
        for k,dt in enumerate((-.08,.03,.09)):
            w=(hz(n+dt)*t+.0012*hz(n)*np.sin(2*np.pi*(4.7+.3*k)*t)/6+rnd.random())%1; q=2*w-1; L+=q*(1-.35*k); Q+=q*(.4+.3*k)
    e=np.minimum(1,t/.45)*np.minimum(1,(d-t)/.6); return [filt(x,120,hi)*e for x in(L,Q)]
shk=lambda:filt(noise(.07),5200)*np.exp(-t_(.07)/.018)
CD=dict(C=(36,[60,64,67,72]),G=(43,[59,62,67,71]),Am=(45,[57,60,64,69]),F=(41,[57,60,65,69]),Dm=(38,[57,62,65,69]),E=(40,[56,59,64,68]),Em=(40,[59,64,67,71]))
MOOD=[(a,m) for m,l in dict(march='knight ladder duke',arc='magi hear streams plate',epic='eight vow',tense='wind sell',dread='hook arrive threat night hand',sad='prep singular cheer evil',hush='first years line hours bottom',stop='out bleed silent').items() for a in l.split()]; MOOD.sort(key=lambda x:st.get(x[0],(1e9,))[0])
PR=dict(play=(116,'C G Am F C G F G'),sad=(66,'Am F C G'),wonder=(92,'F G Am C'),hush=(60,'Am F'),epic=(132,'Am F C G'),warm=(74,'F G C Am F G C C'),tense=(88,'Am Am Dm E'),stop=(60,'C'),dread=(56,'Am Dm Am E'),march=(92,'Am F Dm E'),arc=(80,'Am F Dm E'))
TUNE=[(0,76),(1.5,79),(2,76),(3,74),(4,71),(5.5,74),(6,67),(8,72),(9.5,76),(10,72),(11,69),(12,65),(13,69),(14,72),(15,74)]
def put2(x,t,g):
    i=int(t*R)
    for c in(0,1): q=x[c][:max(0,N-i)]; mus[i:i+len(q),c]+=q*g
# ---- the score of the SCP series: no tune, no beat. a low drone that never quite settles, bowed metal, a pulse, and holes of silence
def curve(P): # [(seconds, value)..] -> smooth curve over the whole episode
    P=sorted(P); return filt(np.interp(np.arange(N)/R,[a for a,_ in P],[b for _,b in P]),None,2.5,1)
def drone(f,seed,hi):
    t=np.arange(N)/R; o=np.zeros((N,2)); r=np.random.default_rng(seed)
    for k in range(5):
        dt=(k-2)*.0042; ph=2*np.pi*np.cumsum(f*(1+dt+.0022*np.sin(2*np.pi*(.041+.013*k)*t+r.random()*6)))/R+r.random()*6
        x=sum(np.sin(h*ph)/h**1.15 for h in range(1,11)); p=(k-2)/2*.8; a=.6+.4*np.sin(2*np.pi*(.05+.021*k)*t+r.random()*6)
        o[:,0]+=x*a*np.sqrt((1-p)/2); o[:,1]+=x*a*np.sqrt((1+p)/2)
    return np.stack([filt(o[:,c],28,hi) for c in(0,1)],1)*.2
def bowed(f,d,g=1): # a sheet of metal drawn with a bow: inharmonic, slow to speak, slightly sour
    t=t_(d); e=np.sin(np.pi*np.clip(t/d,0,1)**.8)**1.6; o=np.zeros((len(t),2))
    for i,q in enumerate((1,1.483,2.09,2.756,3.41,4.17,5.43)):
        w=2*np.pi*f*q*(1+.0016*np.sin(2*np.pi*(.7+.31*i)*t+i))*t; a=(.9**i)/(1+.55*i)*(.55+.45*np.sin(2*np.pi*(.19+.11*i)*t+i*2)); p=((i*37)%10)/5-1
        x=np.sin(w+rnd.random()*6)*a; o[:,0]+=x*np.sqrt((1-p)/2); o[:,1]+=x*np.sqrt((1+p)/2)
    rs=filt(noise(d),f*2,f*7)*.10; o+=rs[:,None]; return o*e[:,None]*g*.3
def pulse(f=46): # felt more than heard
    t=t_(.9); return sweep(t,f*1.5,f,.05)*env(t,.012,.20)
def cluster(ns,d,up=0): # many strings holding notes that do not belong together
    t=t_(d); o=np.zeros((len(t),2)); e=np.minimum(1,(t/d)**1.7)*np.minimum(1,(d-t)/.05)
    for i,n in enumerate(ns):
        f=hz(n)*2**(up*(t/d)**2*(1 if i%2 else .6)/12); w=(np.cumsum(f*(1+.003*np.sin(2*np.pi*(5+.4*i)*t+i)))/R+rnd.random())%1; x=2*w-1; p=(i/(len(ns)-1))*1.6-.8; o[:,0]+=x*np.sqrt((1-p)/2); o[:,1]+=x*np.sqrt((1+p)/2)
    return np.stack([filt(o[:,c],260,2600) for c in(0,1)],1)*e[:,None]*.09
def put3(x,t,g):
    i=int(t*R); q=x[:max(0,N-i)]; mus[i:i+len(q)]+=q*g
def dark():
    L=[]; hole=[]
    for i,g in dict(a_hook=.9,a_say=.55,a_din1=.42,a_din2=.42,a_wed=.45,a_photo=.5,a_why=.85,a_made=.8,a_move=.95,a_shift=.75,a_cole=.55,a_cold=.8,a_gone=.75,a_neck=.5,a_coats=.8,a_r1=.7,a_r2=.75,a_r3=.8,a_floor=.85,a_scrape=.45,a_norm=.6,a_stop=.75,a_last=.7,a_turn=.75,a_lock=.8,a_watch=.7,a_almost=.5,a_light=.9,a_dad=.5,a_look=.9,a_tears=1.0,a_please=1.15).items():
        a,d=st[i]; L+=[(a+.15,g),(a+d-.15,g*1.05)]
    word=lambda i,wd:next(x['a'] for c in T['chunks'] for x in c['words'] if x['w'].lower().strip('.,')==wd and st[i][0]-.1<=x['a']<sum(st[i]))
    env_=curve(L+[(0,.5),(T['dur'],0)])
    # everything stops: when Mr Cole sneezes, when the scraping stops, when the light goes
    for a,b in((sum(st['a_cold'])-.34,sum(st['a_cold'])+.25),(word('a_last','stopped')-.05,word('a_last','stopped')+1.15),(st['a_dad'][0]-.02,st['a_dad'][0]+.75)): hole.append((a,b)); i,j=int(a*R),int(b*R); f=int(.05*R); env_[i:j]*=.05; env_[j:j+int(.8*R)]*=np.linspace(.05,1,int(.8*R))
    t=np.arange(N)/R; lo=drone(36.7,3,150); mid=drone(55.0*2**(.35/12),5,300); air=np.stack([filt(noise(T['dur']+1)[:N],180,520) for _ in(0,1)],1)*(.6+.4*np.sin(2*np.pi*.07*t))[:,None]
    mus[:]=(lo*.95+mid*(.40+.25*np.sin(2*np.pi*.033*t))[:,None]+air*.05)*env_[:,None]*.36
    # bowed metal under the turns of the story
    for i,dt,f,d,g in(('a_hook',.1,98,4.6,.8),('a_say',1.6,73,5.5,.5),('a_wed',2.6,82,4.4,.5),('a_photo',1.0,116,4,.5),('a_why',.1,65,6,.9),('a_made',2.6,87,5.6,.75),('a_move',1.4,103,4.6,.8),('a_shift',.8,69,5.5,.7),('a_gone',.1,78,5.5,.9),('a_coats',.2,61,5.2,.7),('a_coats',4.4,92,5,.6),('a_r3',0,110,5.4,.7),('a_floor',2.6,65,6,.8),('a_scrape',1.6,49,5,.5),('a_stop',.6,87,4.4,.8),('a_turn',.2,73,5.6,.7),('a_lock',1.0,58,6.4,.8),('a_watch',2.2,98,4.5,.5),('a_look',.1,65,6,.8),('a_tears',1.5,104,5.4,.8),('a_please',.2,61,5.4,1.0)):
        put3(bowed(f,d),st[i][0]+dt,g*.34)
    # single cold notes, far apart, a half step from where they should be
    for i,dt,n in(('a_say',.2,50),('a_din1',.1,51),('a_din2',1.1,45),('a_wed',.2,50),('a_wed',2.5,39),('a_photo',.2,51),('a_made',.1,45),('a_cole',.1,50),('a_cole',1.7,51),('a_gone',1.8,38),('a_neck',.1,45),('a_neck',1.1,51),('a_r1',.1,38),('a_r2',.1,39),('a_norm',.1,50),('a_almost',.1,51),('a_almost',1.0,50)):
        put(mus,filt(piano(n,4),None,1500),st[i][0]+dt,.17,rnd.uniform(-.3,.3))
    # a pulse when it is near, closing in
    def beat(a,b,p0,p1,g0,g1):
        q=a
        while q<b: u=(q-a)/(b-a); put(mus,pulse(),q,g0+(g1-g0)*u); put(mus,pulse(41),q+.17,.6*(g0+(g1-g0)*u)); q+=p0+(p1-p0)*u
    E_=lambda i:sum(st[i])
    beat(.2,E_('a_hook')-.3,1.0,.62,.18,.34); beat(st['a_why'][0]+.6,E_('a_why'),1.0,1.0,.24,.24); beat(st['a_move'][0],E_('a_move')-.6,1.05,.6,.16,.34); beat(st['a_shift'][0]+1.1,E_('a_cole')-.2,1.15,1.0,.18,.14); beat(st['a_r3'][0],E_('a_floor')-.4,1.1,1.0,.18,.22); beat(st['a_stop'][0]+.8,E_('a_stop'),.95,.8,.22,.28); beat(st['a_lock'][0]+1.7,E_('a_watch'),1.2,1.0,.18,.22); beat(st['a_look'][0],E_('a_please')-.7,1.0,.52,.24,.44)
    # strings that rise until something gives
    for a,b,ns,up,g in((1.6,E_('a_hook')-.02,(74,75,78.5,81,81.6),3,.8),(E_('a_move')-1.9,E_('a_move')-.02,(69,70,73.4,76,76.5),4,.9),(st['a_cold'][0]+.6,E_('a_cold')-.36,(71,72,75.5,78,78.6),5,1.0),(E_('a_stop')-1.6,E_('a_stop')-.02,(66,67,70.5,73),2,.7),(st['a_light'][0]+.9,E_('a_light')-.03,(74,75,78.4,81,81.7),5,1.1),(st['a_tears'][0]+1.9,E_('a_please')-.62,(68,69,72.4,75,75.6,80),6,1.25)):
        put3(cluster(ns,b-a,up),a,g*.62)
if ep.startswith('scp'):
    dark(); SC=dict(fight=[],quiet=[])
elif T.get('look')=='toy':
    B_=[(st[i][0],m) for i,m in MOOD if i in st]+[(T['dur'],None)]
    for (a0,m),(a1,_) in zip(B_,B_[1:]):
        bpm,ch=PR[m]; b=60/bpm; ch=ch.split(); k=0; end=a1-.02; M=mus; mus=np.zeros_like(M)
        while a0+k*4*b<end and m!='stop':
            t=a0+k*4*b; ba,ns=CD[ch[k%len(ch)]]; last=min(4*b,end-t)
            if m=='play':
                for j in(0,1.5,2,3): put(mus,bass(ba if j!=2 else ba+7),t+j*b,.12)
                for j in range(8):
                    if j in(1,3,4,6,7):
                        for q,n in enumerate(ns if j%2 else ns[::-1]): put(mus,ks(n+12 if n<60 else n,.5,.985),t+j*b/2+q*.011,.032*(1.2 if j in(3,7) else .8),.35)
                    put(mus,shk(),t+j*b/2,.018 if j%2 else .009,-.4)
                for o,n in TUNE:
                    if int(o//4)==k%4 and (k//4)%2==0: put(mus,marimba(n),t+(o%4)*b,.07,-.25)
            elif m in('sad','warm'):
                for j,q in enumerate((0,2,1,3,2,3,1,2)): put(mus,piano(ns[q]+(12 if m=='warm' and j%4==3 else 0),2.4),t+j*b/2,.06*(1.25 if j==0 else .85),.2*(-1)**j)
                put(mus,piano(ba+12,3),t,.08); put2(strings([ba+12,ns[1],ns[2]],last+.6),t,.0085 if m=='sad' else .012)
            elif m in('wonder','arc'):
                for j,q in enumerate((0,1,2,3,2,1,3,2)): put(mus,bell_(ns[q]+12),t+j*b/2,.03,.45*(-1)**j)
                put(mus,bass(ba,1.4),t,.12); put2(strings([ba+12]+ns[:3],last+.6,1100),t,.011)
            elif m=='dread': # low strings, a slow heartbeat, one cold piano note
                put2(strings([ba-12 if ba>43 else ba,ba,ba+7],last+.7,520),t,.017); put2(strings([ns[2]+12],last+.7,1500),t,.0045)
                for o,q in((0,1),(.38,.7),(2,.9),(2.38,.6)): put(mus,taiko(),t+o*b,.11*q)
                put(mus,piano(ns[(k*3+1)%4]+12,3),t+1*b,.045,.3); put(mus,piano(ns[(k*3+2)%4]+(13 if k%4==3 else 12),3),t+2.5*b,.03,-.3)
            elif m=='march':
                for j in range(8): put2(strings([ba,ba+12,ns[0]] if j%4 else [ba,ba+12]+ns[:3],.32*b+.62,1000),t+j*b/2,.013*(1.5 if j%4==0 else .8))
                for o,q in((0,1.2),(1,.6),(1.5,.7),(2,1),(3,.7),(3.5,.8)): put(mus,taiko(),t+o*b,.17*q)
                put2(strings([ns[1]+12,ns[2]+12],last+.4,1300),t,.008)
            elif m=='hush': put2(strings([ba,ba+12,ns[1]],last+.6,700),t,.013)
            elif m=='tense':
                for j in range(8):
                    if j!=5: put(mus,ks([ba,ns[0],ns[1],ns[0],ba+12,ns[2],ns[1],ns[0]][j],.35,.96,.2),t+j*b/2,.075,.2*(-1)**j)
                put2(strings([ba+12,ns[1]],last+.5,800),t,.008)
            elif m=='epic':
                u=min(1,(t-a0)/(a1-a0)); put2(strings([ba,ba+12]+ns+[n+12 for n in ns[:2]],last+.3,900+2600*u),t,.009+.009*u)
                for j in range(8): put(mus,bell_(ns[j%4]+12),t+j*b/2,.02+.02*u,.4*(-1)**j)
                for j in((0,1.5,2,3) if u<.5 else(0,.5,1,1.5,2,2.5,3,3.5)): put(mus,taiko(),t+j*b,.16+.16*u)
            k+=1
        i,j=int(a0*R),int(end*R); f=min(int(.12*R),(j-i)//3); tail=int(.35*R); w=np.ones(N); w[j:]=0; w[max(0,j-f):j]=np.linspace(1,.6,j-max(0,j-f)); e=w[j:j+tail]; e[:]=np.linspace(.6,0,tail)[:len(e)]; mus=M+mus*w[:,None]*dict(play=1.5,sad=2.9,wonder=2.1,hush=2.6,tense=3.6,warm=2.6,epic=1.15,stop=1,dread=2.0,march=1.5,arc=2.2)[m]
    # last chord rings out under the fade
    if not CUT:
     for q,n in enumerate((48,60,64,67,72,76)): put(mus,piano(n,4),max(0,T['dur']-3.0)+q*.045,.07)
    SC=dict(fight=[],quiet=[])
else:
    SC={'ep15':dict(fight=[('wolves',None),('wolfkill',None),('titan','r'),('pillars',None),('sky',None),('gap','r'),('eyes','r')],quiet=['still','measure'])}.get(ep,dict(fight=[],quiet=[]))
    bar=bt*4; k=0; t=0
    while t<T['dur']:
        L,Q=pad(CH[k%4],bar+.9); i=int(t*R)
        for c,x in enumerate((L,Q)): x=x[:N-i]; mus[i:i+len(x),c]+=x*.034
        arp=[CH[k%4][j]+12 for j in(2,3,4,3,2,4,3,4)]
        for j,n in enumerate(arp): put(mus,pluck(n),t+j*bt/2,.045,.4*(-1)**j)
        t+=bar; k+=1
    def inside(t,ids): return any(st[i][0]<=t<sum(st[i]) for i in ids if i in st)
    F=[i for i,_ in SC['fight']]; b=0
    while b*bt/2<T['dur']:
        t=b*bt/2
        if inside(t,F): 
            g={0:1,3:.55,4:.7,6:.6}.get(b%8)
            if g: put(mus,taiko(),t,.3*g,0)
            for m in range(2): put(mus,filt(noise(.05),5000)*np.exp(-t_(.05)/.012),t+m*bt/4,.03,.3)
        b+=1
    for q in SC['quiet']:
        if q in st: a,d=st[q]; i,j=int(a*R),int((a+d)*R); mus[i:j]*=.55
# short generated hall for effects + score
ir=np.stack([filt(noise(1.7),200,5200)*np.exp(-t_(1.7)/.38) for _ in range(2)],1); ir/=np.sqrt((ir**2).sum(0))
wet=lambda x,g:x+g*np.stack([fftconvolve(x[:,c],ir[:,c])[:N] for c in(0,1)],1)
fx=wet(fx,.22); mus=wet(mus,.3)
v=np.zeros(N)
for i,t in T['vo']:
    a,sr=sf.read(f'{vo}/{ep}/{i}.wav'); a=resample_poly(a,2,1); a=filt(a,75); n=int(t*R); 
    if i in T.get('comm',[]): # mind to mind: the same voice, doubled and set in a wide space
        L_=len(a)+int(1.1*R); w_=np.zeros(L_); w_[:len(a)]=a*.8
        for det,dl,g_ in((994,.017,.5),(1007,.031,.5),(500,.045,.16)):
            c=resample_poly(a,1000,det)[:L_-int(dl*R)] if det!=500 else resample_poly(a,1000,1994)[:L_-int(dl*R)]; w_[int(dl*R):int(dl*R)+len(c)]+=c*g_
        h=filt(a,250,5000); e_=fftconvolve(h,ir[:int(1.05*R),0])[:L_]; w_[:len(e_)]+=e_*.38*np.sqrt((h**2).mean())/(np.sqrt((e_**2).mean())+1e-9); a=w_
    a=a[:N-n]; v[n:n+len(a)]+=a
v=v/np.sqrt((v[np.abs(v)>.01]**2).mean())*.15; v=np.tanh(v*1.25)/1.25
e=np.sqrt(np.maximum(0,filt(v**2,None,5,1))); duck=1/(1+13*e)
m=np.stack([v,v],1)*1.05+fx*duck[:,None]*.8+mus*duck[:,None]*1.25
if CUT: # smash to black: everything stops at once, one low hit rings on
    c=int((T['dur']-CUT)*R); m[c:]*=np.exp(-np.arange(N-c)/R/.012)[:,None]; q=boom()[:N-c]*.55; m[c:c+len(q)]+=q[:,None]
f=int((.12 if CUT else .5)*R); m[-f:]*=np.linspace(1,0,f)[:,None]; m=np.tanh(m*.95)
sf.write(outf,m*.97/np.abs(m).max(),R)
rms=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1); print('voice',rms(v),'fx',rms(fx*duck[:,None]*.8),'music',rms(mus*duck[:,None]*1.25),'dur',N/R)
