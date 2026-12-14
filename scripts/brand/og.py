import sys, cairosvg, io
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W,H=1200,630
F='/tmp/fonts/poppins-%d.ttf'
INTER='/usr/share/fonts/opentype/inter/Inter-%s.otf'
hero=sys.argv[1]; out=sys.argv[2]
# background: night gradient
bg=Image.new('RGB',(W,H))
top=(27,18,56); bot=(39,26,75)
d=ImageDraw.Draw(bg)
for y in range(H):
    t=y/H; d.line([(0,y),(W,y)],fill=tuple(int(top[i]+(bot[i]-top[i])*t) for i in range(3)))
# hero on the right, faded in from the left
h=Image.open(hero).convert('RGB')
h=h.resize((int(h.width*H/h.height),H))
h=h.crop((h.width-720,0,h.width,H))
mask=Image.new('L',h.size)
md=ImageDraw.Draw(mask)
for x in range(h.width):
    md.line([(x,0),(x,H)],fill=int(255*min(1,max(0,(x-60)/360))**1.4*0.9))
bg.paste(h,(W-h.width,0),mask)
# soft red glow
glow=Image.new('RGBA',(W,H),(0,0,0,0)); gd=ImageDraw.Draw(glow)
gd.ellipse((-200,-260,520,380),fill=(237,28,36,70)); glow=glow.filter(ImageFilter.GaussianBlur(120))
bg=bg.convert('RGBA'); bg.alpha_composite(glow)
d=ImageDraw.Draw(bg)
X=80
icon=Image.open(io.BytesIO(cairosvg.svg2png(url=__import__('os').path.join(__import__('os').path.dirname(__file__),'icon.svg'),output_width=120))).convert('RGBA')
bg.alpha_composite(icon,(X,96))
# wordmark
f=ImageFont.truetype(F%800,84)
y=250
d.text((X,y),'ChatGPT',font=f,fill='white')
w=d.textlength('ChatGPT ',font=f)
sw=d.textlength('secret',font=f)
bb=d.textbbox((X+w,y),'secret',font=f)
d.rounded_rectangle((X+w-18,bb[1]-16,X+w+sw+18,bb[3]+18),radius=16,fill=(237,28,36))
d.text((X+w,y),'secret',font=f,fill='white')
# tagline
ft=ImageFont.truetype(INTER%'Medium',32)
lines=['Discover the best tools, services and','resources at the forefront of AI.']
for i,l in enumerate(lines): d.text((X,390+i*44),l,font=ft,fill=(255,255,255,215))
# url + gold accent
fu=ImageFont.truetype(F%600,26)
d.rounded_rectangle((X,520,X+48,526),radius=3,fill=(240,193,75))
d.text((X+64,505),'chatgptsecret.com',font=fu,fill=(240,193,75))
bg.convert('RGB').save(out,optimize=True)
