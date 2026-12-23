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
P = [('Mudou tudo!', 0, 1), ('A cobrança da reforma tributária não começa mais em 1º de janeiro.', 2, 13), ('Inclusive, o nosso último vídeo ficou desatualizado.', 14, 20), ('Fica até o final que eu te explico o que vale agora.', 21, 32), ('No dia 21 de dezembro, o ministro Toffoli, do Supremo,', 33, 42), ('homologou um acordo que adia o início da cobrança', 43, 51), ('para 1º de março de 2027.', 52, 57), ('O adiamento vale para CBS,', 58, 62), ('para as novas alíquotas do IBS e para o Imposto Seletivo.', 63, 73), ('Se você tem empresa, segue o perfil.', 74, 80), ('Toda semana eu traduzo uma regra da reforma para o seu negócio.', 81, 92), ('E janeiro e fevereiro? Continuam as regras de hoje:', 93, 101), ('PIS, Cofins, IPI, ICMS e ISS. Tudo como está.', 102, 110), ('Agora as pegadinhas.', 111, 113), ('Primeira: o acordo chama março de data excepcional e improrrogável,', 114, 123), ('mas ainda vai passar pelo plenário do Supremo.', 124, 131), ('Segunda: isso não é motivo para parar.', 132, 138), ('A fase de testes foi estendida,', 139, 144), ('e até o dia 17, mais de 40% das empresas fora do Simples', 145, 157), ('ainda não destacavam a CBS em todas as notas.', 158, 166), ('Então, usa esses dois meses a mais para acertar o sistema e as notas,', 167, 180), ('com o seu contador.', 181, 184), ('Salva esse vídeo,', 185, 187), ('e segue o perfil para não perder a próxima atualização.', 188, 197)]
assert len(W2) == 198, len(W2)
total = len(y)/SR
ph = [{"disp": d, "words": W2[a:b+1]} for d, a, b in P]
json.dump({"dur": round(total, 3), "phrases": ph}, open("voz/timing.json", "w"), ensure_ascii=False, indent=0)
print("orig", round(dur, 2), "-> new", round(total, 2), "cuts", len(cuts))
for k, p in enumerate(ph): print(k, round(p["words"][0][0], 2), round(p["words"][-1][1], 2), p["disp"])
