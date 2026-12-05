from PIL import Image, ImageDraw, ImageFont
import glob, os
S='/workspace/rds3/v2/shots/'; O='/workspace/rds3/v2/overview/'; os.makedirs(O, exist_ok=True)
FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',40); FR=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',26)
T={'c1':('Concept 1 · Today','Open the app on the next class to mark; mark, tap Next, done. No tabs.'),'c2':('Concept 2 · Register','The class is a paper-style register: pupils × recent dates, subjects one tap apart.'),'c3':('Concept 3 · Roll call','A focused full-screen roll call with big name tiles and a thumb bar; classes as a swipe deck.')}
for c,(t,idea) in T.items():
    fs=sorted(glob.glob(S+c+'-*.png')); w,h=540,978
    W=Image.new('RGB',(40+len(fs)*(w+30),h+190),(18,19,22)); d=ImageDraw.Draw(W)
    d.text((40,30),t,fill=(240,240,242),font=FB); d.text((40,86),idea,fill=(160,166,176),font=FR)
    for i,f in enumerate(fs):
        im=Image.open(f).convert('RGB').resize((w,h),Image.LANCZOS); x=40+i*(w+30); W.paste(im,(x,150))
        d.text((x,150+h+8),os.path.basename(f)[3:-4],fill=(140,146,156),font=FR)
    W.save(O+f'{c}-overview.png'); print(O+f'{c}-overview.png',W.size)
