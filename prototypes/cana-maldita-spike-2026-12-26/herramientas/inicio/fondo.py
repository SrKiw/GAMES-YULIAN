# PROTOTYPE - NOT FOR PRODUCTION
# Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
# Date: 2026-12-27
# Everything points at the middle: the sky, the furrows of the ground and the cane on both sides
from comun import *
from PIL import ImageDraw
v,u=np.mgrid[0:H,0:W].astype(float); px,py=plano(u+.5,v+.5); MX,MH=mundo(u+.5,v+.5); rng=np.random.default_rng(3)
vx,vy=320.,96.; dx,dy=px-vx,py-vy; r=np.hypot(dx,dy); th=np.arctan2(dy,dx)
def radial(nt,lr,seed,oct=4): # noise long in the radius and narrow in the angle
    A=ruido(256,nt*8,8,seed,oct); return nd.map_coordinates(A,[np.log(r+30)*lr%255,(th+np.pi)/(2*np.pi)*(nt*8-9)],order=1,mode='nearest')
n1,n2=radial(46,20,5),radial(130,9,6,2); t=.10+.52*np.clip(r/430,0,1)**.8+(n1-.5)*1.05+(n2-.5)*.45
c=np.zeros((H,W,4)); pinta(c,np.ones((H,W),bool),'cielo',np.clip(t,.03,.86)); cal=np.exp(-(r/250)**2); ro=cal+(n1-.5)*1.5+(n2-.5)*.7>.62; pinta(c,ro,'fuego',np.clip((cal-.45)*.75+(n1-.5)*.8,.02,.50))
for _ in range(70):
    x,y=rng.integers(0,W),rng.integers(0,190)
    if not ro[y,x]: c[y,x,:3]=hx('#d8e0ff')
# the sky itself moves: js/inicio.js works it out
# the ground: a mound under him, furrows running to his boots
loma=26*np.exp(-(MX/170)**2)+(ruido(1,W,10,6,3)[0][None,:]-.5)*7; tierra=MH<loma-22; pr=(loma-22)-MH
gx,gy=px-320,np.maximum(py-196,4.); a=np.arctan2(gx,gy); sur=nd.map_coordinates(ruido(300,1200,6,14,2),[np.clip(np.log(np.hypot(gx,gy))*34,0,299),(a+1.7)/3.4*1199],order=1); osc=np.sin(a*46+(sur-.5)*5)
o=np.zeros((H,W,4)); pinta(o,tierra,'noche',np.zeros((H,W))); lejos=np.exp(-pr/46); cen=np.exp(-((u-320)/235)**6)*np.clip((v-262)/14,0,1); luz=(osc*.5+.12+(sur-.5)*.9)*(lejos*.95+.34)*(1-.88*cen)
pinta(o,tierra&(luz>.13),'roca',np.clip(luz*.95,0,.72)); pinta(o,tierra&(luz>.20)&(pr<64)&(sur+lejos*.42>.70),'fuego',np.clip(luz*.95,0,.74))
o[tierra&~np.roll(tierra,1,0)]=[*hx('#ff8a1f'),255]
S=4; ci=Image.new('1',(W*S,H*S)); d=ImageDraw.Draw(ci) # stubble, pointing up and in
for _ in range(230):
    X=rng.uniform(-520,520)
    if abs(X)<150 and rng.random()<.8: continue
    h0=26*np.exp(-(X/170)**2)-24-rng.uniform(0,30); L=rng.uniform(8,26); x0,y0=hoja(np.array(X),np.array(h0)); x1,y1=hoja(np.array(X*(1-.02)-np.sign(X)*L*.35),np.array(h0+L)); d.polygon([((x0-1.1)*S,y0*S),((x0+1.1)*S,y0*S),(x1*S,y1*S)],fill=1)
hi=np.asarray(ci)[2::S,2::S]; o[hi]=[*hx('#0c0820'),255]; o[hi&~np.roll(hi,-1,1)&(u<320)&(pr>-30)]=[*hx('#d42a1c'),255]; o[hi&~np.roll(hi,1,1)&(u>320)]=[*hx('#d42a1c'),255]
guarda(o,'inicio-loma')
# the cane, close to the glass on both sides, bowed by the lens
for nom,lad,sem in (('izq',-1,5),('der',1,9)):
    rng=np.random.default_rng(sem); ci=Image.new('1',(W*S,H*S)); d=ImageDraw.Draw(ci)
    def tira(P,g0,g1):
        x,y=hoja(P[:,0],P[:,1]); e=np.linspace(g0,g1,len(x)); tx,ty=np.gradient(x),np.gradient(y); l=np.maximum(np.hypot(tx,ty),1e-6); nx,ny=-ty/l*e,tx/l*e; d.polygon([*zip((x+nx)*S,(y+ny)*S),*zip((x-nx)[::-1]*S,(y-ny)[::-1]*S)],fill=1)
    for X,gr,alt in ((520,11,700),(600,17,800)):
        X=X*lad; k=np.linspace(0,1,40); b=rng.uniform(.05,.12); P=np.stack([X-lad*b*alt*k**2,-420+(alt+420)*k],1); tira(P,gr,gr*.45)
        for j in range(8):
            q=P[int(39-j*2.4)] if j else P[39]; s_=lad if j%3==1 else -lad; L=rng.uniform(70,130)*(gr/8)**.5; z=np.linspace(0,1,14); sube,cae=rng.uniform(.35,.9),rng.uniform(.5,1.5); tira(np.stack([q[0]+s_*L*z,q[1]+L*(sube*z-cae*z*z)],1),gr*.42,.3)
    m=np.asarray(ci)[2::S,2::S]; o=np.zeros((H,W,4)); o[m]=[*hx('#0c0820'),255]; den=m&~np.roll(m,lad,1); o[den]=[*hx('#ff8a1f'),255]; o[m&~np.roll(m,1,0)&~den]=[*hx('#0f6e5c'),255]; guarda(o,'inicio-cana-'+nom)
