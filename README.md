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

## Amigos, liga e backup (Firebase, plano gratuito Spark)

- Projeto Firebase `methuselah-358ff`: login anônimo e Firestore. A configuração em `app.js` é pública por natureza; quem protege os dados são as regras em [`firestore.rules`](firestore.rules).
- `groups/{código do grupo}/league/{id}`: a linha pública de cada pessoa (nome, liga, feed). O código do grupo é o convite e nunca vai para o repositório.
- `saves/{código de recuperação}`: o progresso inteiro, salvo automaticamente. O código aparece no Perfil e restaura tudo num celular novo.
- Ninguém consegue listar grupos ou saves: só quem conhece o código acessa.
- Mudou `firestore.rules`? Cole o arquivo em Firebase console → Firestore Database → Regras → Publicar.
- Dentro do host.ai, o artifact continua usando o banco do próprio artifact.

## App Android (Capacitor, gerado na nuvem)

- O APK é gerado pelo GitHub Actions: aba **Actions → Android APK → Run workflow** (ou um push de tag `v*`). Leva uns 3 minutos e o arquivo aparece em **Releases** como `methuselah.apk`.
- Link fixo para mandar aos amigos: https://github.com/Italoomoura/methuselah/releases/latest/download/methuselah.apk
- Lições, itens da loja, conquistas e eventos novos chegam pelo GitHub Pages, sem reinstalar. Só é preciso gerar outro APK quando mudar código (`app.js`, `index.html`...), e quem já tem o app instala por cima sem perder nada.
- A assinatura usa a chave em `../Methuselah-keys` (nunca no repositório), copiada nos segredos `ANDROID_KEYSTORE_B64` e `ANDROID_KEYSTORE_PASS`. **Se a chave se perder, nenhuma atualização instala por cima** — faça backup da pasta.
- Arquivos: `package.json` e `capacitor.config.json` (projeto), `tools/build_www.py` (o que vai dentro do app), `assets/` (ícone e splash), `.github/workflows/android.yml` (build).
- No app: reconhecimento de voz do próprio celular, lembrete às 19h nos dias sem estudo (desliga no Perfil), botão Voltar do Android e o compartilhar do Android para convites.

## Atualizar o código sem reinstalar (Android)

- O app usa o plugin `@capgo/capacitor-updater` no modo manual, **sem conta na Capgo**: estatísticas e consultas aos servidores deles estão desligadas em `capacitor.config.json`.
- Depois de mudar `app.js`, `index.html`, `avatar.js`, imagens etc.: rode `python tools/build_live.py` e faça o push. Ele escreve `live/latest.json` com todos os arquivos e o SHA-256 de cada um.
- Ao abrir (e ao voltar para o app), o celular lê esse arquivo, baixa só o que mudou direto do GitHub Pages, confere cada hash e troca para o código novo quando o app for fechado ou ficar em segundo plano.
- Se o código novo não iniciar em 15 segundos, o plugin volta sozinho para a última versão que funcionava.
- `MIN_NATIVE` em `tools/build_live.py`: suba para o número do próximo APK quando o código precisar de algo que só um APK novo tem (plugin ou permissão nova). APKs antigos ficam no código anterior até instalarem o novo.

## Teste no emulador antes de cada release

- O workflow **Android APK** tem três etapas: `build` (gera e assina), `smoke` (abre o APK num emulador Android na nuvem por 45 s) e `release` (só publica se o app abriu sem travar e sem erro de JavaScript).
- O log do sistema e um print da tela ficam no artefato `smoke-result` da execução.
- **Android smoke test** (Actions) roda o mesmo teste num release já publicado: útil quando um amigo diz que o app não abre.
- `tools/android-proguard.pro`: regras que impedem a minificação do build de release de apagar código usado por reflexão (foi o que travou o 1.0.7).

## iPhone (site instalado na tela de início)

- No iPhone, o app é o próprio site: Safari → Compartilhar → **Adicionar à Tela de Início**. Abre em tela cheia, com ícone (`icons/`) e funciona offline pelo `sw.js`.
- O site mostra um guia de instalação só para quem abre no celular pelo navegador: passo a passo no iPhone, botão de download do APK no Android. Também aparece no Perfil.
- O app instalado no iPhone tem armazenamento separado do Safari: o progresso feito no Safari passa para o app pelo código de recuperação (o guia mostra o código).
- Convites `#join=` abertos no iPhone caem no Safari, não no app instalado: lá dentro, use **Join with a code** com o código do grupo, que vai na mensagem do convite.
- O que o iPhone não tem: lembretes às 19h (exigiriam um servidor de push). O reconhecimento de voz depende do Safari; sem ele, os exercícios de fala viram de escuta.
