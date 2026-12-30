"""Mix one episode: narration + effects placed on the visual cues + a synthesised score.
audio.py <root> <vo dir> <cues.json> <ep> <out.wav>"""
import sys,json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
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
FX={k:v for k,v in globals().items() if callable(v) and k in 'boom thud crack whoosh zap beam chime pop tick growl roar howl steps riser wind heart coin bell drag buzz squelch creak hooves step1 horn fizz sizzle slam shing cheer'.split()}
G=dict(boom=.62,thud=.42,crack=.36,whoosh=.3,zap=.4,beam=.3,chime=.2,pop=.13,tick=.14,growl=.42,roar=.62,howl=.26,steps=.34,riser=.2,wind=.24,heart=.6,coin=.17,bell=.3,drag=.3,buzz=.12,squelch=.3,creak=.2,hooves=.3,step1=.3,horn=.2,fizz=.22,sizzle=.26,slam=.5,shing=.12,cheer=.26)
def put(b,x,t,g=1,p=0):
    i=int(t*R)
    if i<0: x=x[-i:]; i=0
    x=x[:max(0,N-i)]; b[i:i+len(x),0]+=x*g*np.sqrt((1-p)/2)*1.2; b[i:i+len(x),1]+=x*g*np.sqrt((1+p)/2)*1.2
fx=np.zeros((N,2)); C=json.load(open(cues)); st={s['id']:(s['start'],s['dur']) for s in C}
for s in C:
    for t,k,g in s['cues']: put(fx,FX[k](),s['start']+t,g*G[k],rnd.uniform(-.35,.35) if k in('pop','tick','crack','beam','zap','growl') else 0)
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
SC={'ep01':dict(fight=[('carriage',None),('bow',None),('eight','r')],quiet=['cost','wage','ember']),'ep15':dict(fight=[('wolves',None),('wolfkill',None),('titan','r'),('pillars',None),('sky',None),('gap','r'),('eyes','r')],quiet=['still','measure'])}.get(ep,dict(fight=[],quiet=[]))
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
    a,sr=sf.read(f'{vo}/{ep}/{i}.wav'); a=resample_poly(a,2,1); a=filt(a,75); n=int(t*R); a=a[:N-n]; v[n:n+len(a)]+=a
v=v/np.sqrt((v[np.abs(v)>.01]**2).mean())*.15; v=np.tanh(v*1.25)/1.25
e=np.sqrt(np.maximum(0,filt(v**2,None,5,1))); duck=1/(1+13*e)
m=np.stack([v,v],1)*1.05+fx*duck[:,None]*.8+mus*duck[:,None]*1.25
f=int(.5*R); m[-f:]*=np.linspace(1,0,f)[:,None]; m=np.tanh(m*.95)
sf.write(outf,m*.97/np.abs(m).max(),R)
rms=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1); print('voice',rms(v),'fx',rms(fx*duck[:,None]*.8),'music',rms(mus*duck[:,None]*1.25),'dur',N/R)
