# Methuselah

App para aprender inglês arcaico (vitoriano, renascentista, médio e antigo), feito para um grupo de amigos.

- **Site / app do iPhone:** https://italoomoura.github.io/methuselah/ (no Safari, *Compartilhar → Adicionar à Tela de Início*)
- **Android:** APK (em breve, gerado na nuvem pelo GitHub Actions)

## Como o conteúdo chega aos celulares

Todo o conteúdo fica em arquivos JSON, separados do código:

| Arquivo | O que tem |
|---|---|
| `content/course.json` | trilhas, seções, partes, personagens, ligas, economia |
| `content/shop.json` | peças do avatar (loja, níveis, ligas, eventos), com o desenho em SVG |
| `content/events.json` | eventos sazonais e missões |
| `content/achievements.json` | conquistas, como regras (`{"k": "streak", "n": 7}`) |
| `audio/index.json` + `audio/pack-*.mp3` | as falas gravadas |
| `content/manifest.json` | versão e hash de cada arquivo (gerado, não editar à mão) |

Ao abrir, o app (`boot.js`) usa a cópia mais nova entre a guardada no aparelho e a que veio com ele, e confere em segundo plano se há uma versão nova no GitHub Pages. Se houver, baixa e oferece recarregar. Não precisa reinstalar nada.

## Publicar conteúdo novo

1. Edite os JSON em `content/` (e grave os áudios novos, se houver frases novas).
2. Se gravou áudio: `python tools/pack_audio.py`
3. Confira e gere o manifesto: `python tools/build_content.py`
4. Faça commit e push. Em 1 a 2 minutos o GitHub Pages atualiza, e os amigos veem na próxima vez que abrirem o app.

### Quando o conteúdo precisa de código novo

Os tipos de regra de conquista e de missão de evento que o app conhece estão listados em `tools/build_content.py`. Um tipo novo exige código novo: aumente `APP_VERSION` em `boot.js` e rode `python tools/build_content.py --min-app <nova versão>`. Apps antigos mantêm o conteúdo atual até atualizarem, em vez de quebrar.

## Desenvolvimento local

```
python -m http.server 8765
```

Em `localhost` o app usa sempre os arquivos do disco. Use `http://localhost:8765/?remote=1` para testar o download do GitHub Pages.
