import numpy as np, wave
from pathlib import Path
out=Path(__file__).parent/'audio'
rate=44100
def time(length): return np.arange(int(length*rate))/rate
def save(name,s):
    with wave.open(str(out/f'{name}.wav'),'wb') as w:
        w.setparams((1,2,rate,0,'NONE','not compressed'))
        w.writeframes((np.clip(s,-1,1)*32767).astype('<i2').tobytes())
t=time(18)
score=np.zeros(len(t))
for start,f in [(0,146.83),(1.4,220),(3.3,261.63),(5.25,293.66),(7,220),(9.1,196),(11,174.61),(13,220),(15,146.83)]:
    n=int(start*rate)
    x=t[:min(int(3*rate),len(t)-n)]
    env=(1-np.exp(-x*95))*np.exp(-x*2)
    score[n:n+len(x)]+=.16*env*(np.sin(2*np.pi*f*x)+.23*np.sin(2*np.pi*f*2*x))
score+=.035*np.sin(2*np.pi*73.415*t)*(1-np.exp(-t))*np.minimum(1,(18-t)/2)
save('original-score-sketch',score)
t=time(2)
save('bronze-bell', .18*(1-np.exp(-200*t))*np.exp(-3*t)*sum(np.sin(2*np.pi*f*t)/i for i,f in enumerate([487,762,1216,1764],1)))
t=time(.8)
rng=np.random.default_rng(29)
wind=np.convolve(rng.normal(size=len(t)),np.hanning(35)/17,'same')
save('silk-sweep',.4*wind*np.sin(np.pi*t/.8)**2)
