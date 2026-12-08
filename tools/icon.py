from PIL import Image, ImageDraw
S=1024
im=Image.new('RGB',(S,S),'#1d1b3a'); d=ImageDraw.Draw(im)
d.polygon([(130,260),(500,330),(500,820),(130,750)],fill='#fffaf0'); d.polygon([(894,260),(524,330),(524,820),(894,750)],fill='#f1e6cf')
for i in range(4):
    y=400+i*90; d.line([(200,y-12),(430,y+30)],fill='#8b86b5',width=22); d.line([(594,y+30),(824,y-12)],fill='#8b86b5',width=22)
d.polygon([(560,470),(800,120),(880,175),(640,525),(545,575)],fill='#e5483f',outline='#0d0c22',width=14)
d.polygon([(560,470),(640,525),(545,575)],fill='#ffd54a',outline='#0d0c22',width=10)
for s in (180,192,512): im.resize((s,s),Image.LANCZOS).save(f'icon-{s}.png')
