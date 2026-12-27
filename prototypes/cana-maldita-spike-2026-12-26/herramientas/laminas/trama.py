# PROTOTYPE - NOT FOR PRODUCTION
# Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
# Date: 2026-12-27
import numpy as np, sys
from PIL import Image, ImageDraw
from scipy import ndimage as nd
n,vivo,semilla=sys.argv[1],sys.argv[2],int(sys.argv[3]); im=Image.open(n+'.png').convert('RGBA'); W,H=im.size
rgba=np.asarray(im).astype(float); alfa=rgba[...,3]>128; a=rgba[...,:3]; a=np.asarray(Image.fromarray(a.astype('uint8')).filter(__import__('PIL.ImageFilter',fromlist=['x']).MedianFilter(7))).astype(float)
mx,mn=a.max(-1),a.min(-1); sat=(mx-mn)/np.maximum(mx,1); R_,G_,B_=a[...,0],a[...,1],a[...,2]
import json
F=json.load(open('fichas-lamina.json'))[n]; T=F['tintas'] # [[r,g,b], rampa, tono]; la 0 es la tinta
P=np.array([[0,0,0]]+[t[0] for t in T],float); D=((a[:,:,None,:]-P)**2*np.array([1,1.1,1.2])).sum(-1); cl=D.argmin(-1)
for _ in range(2): cl=nd.median_filter(cl,5)
for z in F.get('zonas',[]): # [clase que hay, clase que pasa a ser, x0,y0,x1,y1] en fracciones
    yy,xx=np.mgrid[0:H,0:W]; k,v_,x0,y0,x1,y1=z; cl[(cl==k)&(xx>x0*W)&(xx<x1*W)&(yy>y0*H)&(yy<y1*H)]=v_
# lienzo: la figura entera, con aire
w,h=324,576; esc,ox,oy=F.get('marco',[.86,.07,.075]); fw=w*esc; X=((np.arange(w)+.5)/w-ox)/esc; Y=((np.arange(h)+.5)/h-oy)/esc
xi=np.clip((X*W).astype(int),0,W-1); yi=np.clip((Y*H).astype(int),0,H-1); ok=((Y>=0)&(Y<1))[:,None]&((X>=0)&(X<1))[None,:]
g=lambda m:m[np.ix_(yi,xi)]; f=g(alfa)&ok; c=g(cl)
f=nd.binary_opening(f,iterations=1)|(f&nd.binary_dilation(nd.binary_opening(f,iterations=1),iterations=3)) if F.get('pisa',1) else f
v,u=np.mgrid[0:h,0:w]; U,V=(u+.5)/w,(v+.5)/h; B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+1/32; b=B[v%4,u%4]
hx=lambda s:np.array([int(s[i:i+2],16) for i in (1,3,5)])
R={'noche':['#0c0820','#1f1452','#3a2590','#5a3fc4','#8f74ec'],'luna':['#3a2590','#8a45b8','#e0689a','#ffb27a','#ffe9b8'],'abrigo':['#0c0820','#2c1f5a','#5b4796','#9a83cc','#e3d6ff'],'piel':['#0c0820','#4a1f2c','#8c4530','#d07f48','#ffc98a'],'verde':['#0c0820','#0b5a3a','#1faa58','#6cf08a','#e2ffd0'],'violeta':['#0c0820','#4a1290','#8a2be8','#c070ff','#f0d0ff'],'azul':['#0c0820','#0f2f9c','#1f66f0','#5fb4ff','#d8f2ff'],'oro':['#0c0820','#7a3d08','#d98a10','#ffc62e','#fff2a0'],'naranja':['#0c0820','#7a2408','#e0560c','#ff8a2a','#ffd9a0'],'lima':['#0c0820','#2c5200','#6fae00','#c4ff1a','#f4ffb8'],'rojo':['#0c0820','#5a0a24','#c2143a','#ff2e4d','#ffb0a8'],'batata':['#0c0820','#4a0f4a','#92188e','#d03cc0','#ffb0f0'],'muerta':['#0c0820','#4a4450','#8f8790','#cfc7c4','#fff8ea'],'cana':['#0c0820','#0a3a44','#0f6e5c','#4fae3c','#c8f53c'],'hueso':['#0c0820','#5b4796','#a99ad8','#efe2ff','#fffbe8']}
out=np.zeros((h,w,3))
def pinta(m,ramp,t):
    k=np.clip(np.floor(np.broadcast_to(t,(h,w))*4+b),0,4).astype(int); out[m]=np.array([hx(q) for q in R[ramp]])[k][m]
cx,cy,rr=F.get('luna',[.5,.27,.38]); dx,dy=U-cx,(V-cy)*H/W; dist=np.hypot(dx,dy)
pinta(np.ones((h,w),bool),'noche',.18+.30*np.exp(-np.maximum(dist-rr,0)*5.5)+.20*np.clip(V-.55,0,1))
rng=np.random.default_rng(semilla); t=.86-.55*np.clip(dx/rr*.55+dy/rr*.75+.1,0,1)
for _ in range(9):
    A,q=rng.uniform(0,6.28),rng.uniform(.05,.3); s=rng.uniform(.015,.05); t=t-.16*(np.hypot(dx-np.cos(A)*q,dy-np.sin(A)*q)<s)
pinta(dist<rr,'luna',t)
S=4; ci=Image.new('1',(w*S,h*S)); d=ImageDraw.Draw(ci); suelo=.945 # la cana, dibujada
for x0 in [rng.uniform(-.01,.05),rng.uniform(.07,.13),rng.uniform(.9,.94),rng.uniform(.96,1.0)]:
    lado=-1 if x0<.5 else 1; alto=rng.uniform(.42,.60); inc=rng.uniform(-.02,.03)*lado; an=rng.uniform(4,6)
    p=[((x0+inc*k**2)*w*S,(suelo+.01-(suelo-alto)*k)*h*S) for k in np.linspace(0,1,14)]
    for i in range(13): e=an*(1-.45*i/13)*S/2; d.polygon([(p[i][0]-e,p[i][1]),(p[i][0]+e,p[i][1]),(p[i+1][0]+e*.95,p[i+1][1]),(p[i+1][0]-e*.95,p[i+1][1])],fill=1)
    for j in range(7):
        q=p[13] if j<4 else p[13-2*(j-3)]; s=1 if j%2 else -1; L=rng.uniform(34,64)*S; cae=rng.uniform(.25,1.1) if j>1 else rng.uniform(-.2,.1); sube=rng.uniform(.5,1.1)
        c1=[(q[0]+s*L*.75*k,q[1]-L*(sube*k-(sube+cae)*k*k)) for k in np.linspace(0,1,12)]
        for i in range(11): e=(2.6*(1-i/11)+.5)*S/1.6; d.polygon([(c1[i][0],c1[i][1]-e),(c1[i+1][0],c1[i+1][1]-e*.8),(c1[i+1][0],c1[i+1][1]+e*.8),(c1[i][0],c1[i][1]+e)],fill=1)
for _ in range(26):
    x=rng.uniform(0,1)*w*S; L=rng.uniform(10,34)*S; k=rng.uniform(-.5,.5)*L; d.polygon([(x-1.4*S,suelo*h*S+4),(x+1.4*S,suelo*h*S+4),(x+k,suelo*h*S-L)],fill=1)
cana=np.asarray(ci)[S//2::S,S//2::S]; tierra=V>suelo; cana=cana|tierra
pinta(cana,'cana',.10+.13*(np.sin(u*.9+v*.13)>.4)); pinta(cana&~np.roll(cana,2,1)&~tierra,'cana',.5); pinta(cana&~np.roll(cana,1,1)&~tierra,'cana',.93)
if not F.get('pisa',1): pinta(tierra&(np.hypot((U-.5)/.27,(V-.972)/.016)<1),'azul',.3) # flota: su luz en el suelo
som=np.clip((V-.32)*1.05,0,.5)*F.get('som',1)
pinta(f&(c==0),'noche',0.)
for i,(_,ramp,tono) in enumerate(T): pinta(f&(c==i+1),ramp,(tono-som) if ramp in('abrigo',) else np.where(U<.5,tono+.05,tono-.05) if ramp in('piel','muerta') else tono-.25*np.clip(V-.45,0,.5))
oro=F['filo']; claros=np.isin(c,[i+1 for i,t in enumerate(T) if t[1]=='hueso']); der=lambda m,k:m&~np.roll(m,-k,1)
gordo=nd.binary_opening(f,iterations=3); fil=der(f,2)&gordo&~claros; pinta(fil,oro,.76); out[der(f,1)&gordo&~claros]=hx('#0c0820')
tin=nd.binary_dilation(f)&~f; cre=nd.binary_dilation(f,iterations=2)&~f&~tin; out[tin]=hx('#0c0820'); out[cre]=hx('#fff1cf')
Image.fromarray(out.astype('uint8')).resize((w*4,h*4),Image.NEAREST).save(n+'-trama.png')
