from pathlib import Path
import json, subprocess, sys
from PIL import Image

root=Path(__file__).parent
source=Path(sys.argv[1])
sheet=Image.open(source).convert('RGB') if source.is_file() else None
existing=['hero','wedding-mandapam','ceremony','prewedding','wedding-reception','wedding-rituals']
shots=[
 ('01-mandapam-pillar',3.0, .062, 'Track right past the pillar'),
 ('02-couple-reveal',3.5, .105, 'Push toward the couple'),
 ('03-muhurtham',2.5, .070, 'Cut from wide to thali detail'),
 ('04-golden-hour',3.5, .050, 'Follow the hands into the courtyard'),
 ('05-reception',3.0, .055, 'Ease into the reception wide'),
 ('06-pathirikai',2.5, .045, 'Settle above the invitation'),
]
w,h=sheet.size if sheet else (0,0)
parts=[]
timing=[]
for i,(name,duration,push,motion) in enumerate(shots):
    x,y=i%3,i//3
    tile=sheet.crop((round(w*x/3)+3,round(h*y/2)+3,round(w*(x+1)/3)-3,round(h*(y+1)/2)-3)) if sheet else Image.open(source/f'{existing[i]}.webp').convert('RGB')
    tile.save(root/'images'/f'{name}.webp', quality=88)
    frames=int(duration*24)
    part=root/'motion'/f'{name}.mp4'
    parts.append(part)
    timing.append(dict(shot=name,durationSeconds=duration,motion=motion, source='concept sheet' if sheet else existing[i]))
    # A framing study based on the storyboard stills.
    zoom=f"1+{push}*on/{frames-1}"
    x_offset="(iw-iw/zoom)*0.78" if i==0 else "(iw-iw/zoom)/2"
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(root/'images'/f'{name}.webp'),'-vf',f"scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,zoompan=z='{zoom}':x='{x_offset}':y='(ih-ih/zoom)/2':d={frames}:s=960x540:fps=24,format=yuv420p",'-c:v','libx264','-threads','2','-an',str(part)],check=True)
manifest=root/'motion'/'concat.txt'
manifest.write_text(''.join(f"file '{part.name}'\n" for part in parts))
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i',str(manifest),'-i',str(root/'audio'/'original-score-sketch.wav'),'-c:v','copy','-c:a','aac','-movflags','+faststart','-shortest',str(root/'motion'/'wedding-animatic.mp4')],check=True)
(root/'motion'/'shot-plan.json').write_text(json.dumps(timing,indent=2)+'\n')
for part in parts: part.unlink()
manifest.unlink()
