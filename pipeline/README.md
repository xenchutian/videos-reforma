# Pipeline REFORMA NA PRÁTICA (@impostosemmisterio.br)

Base de referência: `scene/` é o episódio "4 novidades" (ep14) completo.

1. Setup: `mkdir -p /home/claude/v3d && cp -r pipeline/* /home/claude/v3d/ && cd /home/claude/v3d && npm i three@0.170.0 playwright && npx playwright install chromium && pip install faster-whisper --break-system-packages`
2. Servidor: `cd /home/claude/v3d && nohup python3 -m http.server 8765 --bind 127.0.0.1 &`
3. Episódio novo em `/home/claude/v3d/epN/` com `voz/ stills/ el/`; copiar head.html, pre.js, room.js, post.js de scene/.
4. Roteiro ≤ 1200 caracteres (`wc -m`). Estrutura: gancho → funciona assim → pegadinhas → CTA seguir no meio → resumo → "salva e segue".
5. Voz ElevenLabs: a chave é um *network secret* do ambiente (host api.elevenlabs.io, header xi-api-key) — o proxy injeta sozinho. Chame SEM header xi-api-key (`curl -X POST ... -H 'Content-Type: application/json'`). Se responder 401, pare e avise. Nunca peça nem grave a chave. POST /v1/text-to-speech/IKpiSijWzlhOL6uX83EH?output_format=mp3_44100_128, model eleven_v4, stability 0.5, similarity_boost 0.75 → el/orig.mp3.
6. faster-whisper small (pt, word_timestamps) → el/words.json; adaptar el14.py (lista P de frases + assert do nº de palavras) → el/voice.wav + voz/timing.json.
7. worldN.js + timelineN.js no padrão de scene/ (cena 3D contínua, chip, título 2 linhas com 2ª em #FFB020, legendas karaokê, objetos sincronizados, botão seguir). Build: concatena pre+room+world+post+timeline dentro de head.html → index.html.
8. Stills: `DSF=1.5 PAGE=epN/index.html node ../render.js stills 0 0 30 t1 t2 ...` e conferir enquadramento.
9. Render em 2 metades paralelas (`node ../render.js a.mp4 0 T 30`), pad (aevalsrc) + sidechain + loudnorm -15, concat, libx264 4500k, AAC 160k, faststart.
10. Copiar o mp4 para a raiz do repo, commit (autor xenchutian), `git -c push.negotiate=true push origin main`, conferir o raw URL.
11. Publicar via Windsor instagram_create_video_post (conta 17841468595709344, share_to_feed true, thumb_offset no momento mais visual).
12. Anotar em `posted.md`: data, hora, tema, media id.

Story do e-book: `story/story.html` (1080×1920) → screenshot JPEG com shot.js → commit → instagram_create_story com o raw URL do commit.
