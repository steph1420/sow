from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',34)
import os
C='/workspace/rds3/current/'; S='/workspace/rds3/shots/'
pairs=[('01-checklist-night','02-checklist-night'),('02-checklist-states-night','10-grid-skip-late-night'),('03-checklist-hold-night','03-hold-ring-night'),('03b-checklist-hold-done-night','03b-hold-done-toast-night'),('04-checklist-two-dates-night','04-two-dates-night'),('05-checklist-submitted-night','05-submitted-mode-night'),('06-tools-sheet-night','05-tools-menu-night'),('07-child-history-night','08-child-history-night'),('08-child-skip-toast-night','09-child-skip-toast-night'),('09-dates-sheet-night','07-date-popover-night'),('10-overview-night','01-overview-night'),('11-settings-night','16-settings-night'),('12-settings-lower-night','16b-settings-scrolled-night'),('13-quick-overview-night','13-quick-overview-night'),('14-backups-night','16b-settings-scrolled-night'),('20-checklist-states-day','10-grid-skip-late-day'),('21-child-history-day','08-child-history-day'),('22-overview-day','01-overview-day'),('23-settings-day','02-checklist-day')]
pairs[-1]=('23-settings-day','16-settings-day')
pairs+= [('16-sync-night','17-sync-night'),('16b-sync-lower-night','17b-sync-lower-night'),('17-toasts-night','03b-hold-done-toast-night'),('24-sync-day','17-sync-day')]
for a,b in pairs:
    bf=Image.open(C+b+'.png').convert('RGB'); af=Image.open(S+'after-'+a+'.png').convert('RGB')
    bf.save(S+'before-'+a+'.png')
    W=Image.new('RGB',(bf.width+af.width+60,bf.height+90),(30,30,34))
    W.paste(bf,(20,70)); W.paste(af,(bf.width+40,70))
    d=ImageDraw.Draw(W); d.text((20,16),'BEFORE  Stable v0.48.2',fill=(200,200,200),font=F); d.text((bf.width+40,16),'AFTER  RDs3 mock',fill=(120,230,150),font=F)
    W=W.resize((W.width//2,W.height//2),Image.LANCZOS); W.save(S+'pair-'+a+'.png')
print(len(pairs))
