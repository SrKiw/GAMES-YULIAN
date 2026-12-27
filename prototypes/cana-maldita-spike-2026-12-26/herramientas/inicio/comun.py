# PROTOTYPE - NOT FOR PRODUCTION
# Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
# Date: 2026-12-27
import numpy as np
from PIL import Image
from scipy import ndimage as nd
G='/home/user/GAMES-YULIAN/prototypes/cana-maldita-spike-2026-12-26/'
W,H=640,360
hx=lambda s:np.array([int(s[i:i+2],16) for i in (1,3,5)])
R={'noche':['#0c0820','#1f1452','#3a2590','#5a3fc4','#8f74ec'],'abrigo':['#0c0820','#2c1f5a','#5b4796','#9a83cc','#e3d6ff'],'piel':['#0c0820','#4a1f2c','#8c4530','#d07f48','#ffc98a'],'verde':['#0c0820','#0b5a3a','#1faa58','#6cf08a','#e2ffd0'],'violeta':['#0c0820','#4a1290','#8a2be8','#c070ff','#f0d0ff'],'azul':['#0c0820','#0f2f9c','#1f66f0','#5fb4ff','#d8f2ff'],'oro':['#0c0820','#7a3d08','#d98a10','#ffc62e','#fff2a0'],'hueso':['#0c0820','#5b4796','#a99ad8','#efe2ff','#fffbe8'],
 'cielo':['#0c0820','#170f66','#2417b4','#3c35f2','#8f9bff'],'fuego':['#0c0820','#6a0f2a','#d42a1c','#ff8a1f','#ffe07a'],'roca':['#0c0820','#241a4a','#4a3d7c','#8a7bb8','#d8caf0'],'monte':['#0c0820','#0a3a44','#0f6e5c','#4fae3c','#c8f53c']}
B4=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+1/32
def bayer(h,w): v,u=np.mgrid[0:h,0:w]; return B4[v%4,u%4]
def pinta(out,m,ramp,t,b=None):
    h,w=m.shape; b=bayer(h,w) if b is None else b
    k=np.clip(np.floor(np.broadcast_to(t,(h,w))*4+b),0,4).astype(int); out[m,:3]=np.array([hx(q) for q in R[ramp]])[k][m]; out[m,3]=255
def ruido(h,w,esc,seed,oct=4,per=False):
    rng=np.random.default_rng(seed); s=np.zeros((h,w)); a=1; tot=0
    for o in range(oct):
        n=rng.random((int(h/esc)+4,int(w/esc)+4)); y,x=np.mgrid[0:h,0:w]/esc
        s+=a*nd.map_coordinates(n,[y+1,x+1],order=3,mode='wrap'); tot+=a; a*=.5; esc/=2
    return s/tot
def guarda(out,n): Image.fromarray(out.astype('uint8'),'RGBA').save(n+'.png',optimize=True)
# The lens: a sheet point -> the flat scene -> the world seen from the ground up. js/inicio.js has the same three numbers
CX0,CY0,RN,KL=320.,138.,320.,.46; SUELO=252.; QX,QH=.0011,.0009
def plano(x,y): q=1+KL*((x-CX0)**2+(y-CY0)**2)/RN**2; return CX0+(x-CX0)*q,CY0+(y-CY0)*q
def mundo(x,y): # X from the middle, h above the ground
    a,b=plano(x,y); h=SUELO-b; hh=np.where(h>0,h*(1+QH*np.maximum(h,0)),h); return (a-CX0)*(1+QX*np.maximum(h,0)),hh
def curva(x,y): # the way back: scene -> sheet
    dx,dy=x-CX0,y-CY0; r=np.hypot(dx,dy)/RN; q=r.copy() if hasattr(r,'copy') else r
    for _ in range(12): q=q-(q*(1+KL*q*q)-r)/(1+3*KL*q*q)
    f=np.where(r>1e-6,q/np.maximum(r,1e-6),1); return CX0+dx*f,CY0+dy*f
def hoja(X,h):
    b=np.where(h>0,(-1+np.sqrt(1+4*QH*np.maximum(h,0)))/(2*QH),h); return curva(CX0+X/(1+QX*np.maximum(b,0)),SUELO-b)
