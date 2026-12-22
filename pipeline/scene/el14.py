import json, subprocess, numpy as np
SR = 44100
W = json.load(open("el/words.json"))
M = []
for w in W:
    if (w[2] == '%' or w[2].startswith(',')) and M: M[-1][1] = w[1]; M[-1][2] += w[2]
    else: M.append(list(w))
W = M
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "el/orig.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.float32).copy()
hop = int(0.01*SR); n = len(x)//hop
db = 20*np.log10(np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop]**2)+1e-12) for i in range(n)]))
sil = db < -40
runs, i = [], 0
while i < n:
    if sil[i]:
        j = i
        while j < n and sil[j]: j += 1
        runs.append((i*0.01, j*0.01)); i = j
    else: i += 1
dur = len(x)/SR
cuts = []
for a, b in runs:
    if a <= 0.01: cuts.append((0, max(0, b-0.12))); continue
    if b >= dur-0.02: cuts.append((a+0.6, dur)); continue
    if b-a < 0.12: continue
    prev = [w for w in W if w[1] <= a+0.2]
    last = prev[-1][2] if prev else ''
    keep = 0.20 if last[-1:] in '.?:' else (0.11 if last[-1:] == ',' else 0.07)
    if b-a > keep: cuts.append((a+keep/2, b-keep/2))
mask = np.ones(len(x), bool)
fade = int(0.004*SR)
for a, b in cuts:
    ia, ib = int(a*SR), int(b*SR)
    mask[ia:ib] = False
    # short fades around the cut to avoid clicks
    if ia-fade > 0 and ia <= len(x): x[ia-fade:ia] *= np.linspace(1, 0, fade)
    if ib+fade < len(x): x[ib:ib+fade] *= np.linspace(0, 1, fade)
y = x[mask]
def remap(t): return t - sum(min(b, t)-a for a, b in cuts if a < t)
W2 = [[remap(s), remap(e), w] for s, e, w in W]
y.tofile("el/voice.f32")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "el/voice.f32",
                "-af", "highpass=f=60,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=80,loudnorm=I=-15:TP=-1.5:LRA=7",
                "-ar", "44100", "el/voice.wav"], check=True)
# phrases: (display, first_idx, last_idx)
P = [('Faltam 10 dias, e a reforma tributária teve 4 novidades', 0, 9), ('que você precisa saber antes de janeiro.', 10, 16), ('Fica até a última, que é a que mais pega empresa.', 17, 28), ('1: o Supremo manteve a data.', 29, 34), ('O ministro Toffoli negou o pedido para adiar,', 35, 42), ('e a CBS começa mesmo em 1º de janeiro.', 43, 51), ('2: saiu o número.', 52, 55), ('O Senado fixou a CBS de 2027 em 10,5%.', 56, 64), ('Se você tem empresa, segue o perfil.', 65, 71), ('Toda semana eu traduzo uma regra da reforma', 72, 79), ('para o seu negócio.', 80, 83), ('3: o Imposto do Pecado.', 84, 88), ('O Congresso aprovou as alíquotas do Imposto Seletivo,', 89, 96), ('e o texto foi para a sanção.', 97, 103), ('Em janeiro ainda vale o IPI nesses produtos,', 104, 111), ('e o Seletivo começa em 2 de fevereiro.', 112, 119), ('4, a que mais pega:', 120, 124), ('se você emitir uma nota de crédito para corrigir', 125, 133), ('uma venda que gerou crédito para o seu cliente,', 134, 142), ('você só aproveita a redução', 143, 147), ('depois que o cliente der o aceite no sistema.', 148, 156), ('Sem o aceite dele,', 157, 160), ('o imposto não volta para você.', 161, 166), ('Então, combina isso com quem compra de você,', 167, 174), ('e confere com o contador.', 175, 179), ('Salva esse vídeo,', 180, 182), ('e segue o perfil para não perder a próxima regra.', 183, 192)]
assert len(W2) == 193, len(W2)
total = len(y)/SR
ph = [{"disp": d, "words": W2[a:b+1]} for d, a, b in P]
json.dump({"dur": round(total, 3), "phrases": ph}, open("voz/timing.json", "w"), ensure_ascii=False, indent=0)
print("orig", round(dur, 2), "-> new", round(total, 2), "cuts", len(cuts))
for k, p in enumerate(ph): print(k, round(p["words"][0][0], 2), round(p["words"][-1][1], 2), p["disp"])
