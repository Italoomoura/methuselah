# Methuselah

App para aprender inglês arcaico (vitoriano, renascentista, médio e antigo), feito para um grupo de amigos.

- **Site / app do iPhone:** https://italoomoura.github.io/methuselah/ (no Safari, *Compartilhar → Adicionar à Tela de Início*)
- **Android:** APK (em breve, gerado na nuvem pelo GitHub Actions)

## Como o conteúdo chega aos celulares

Todo o conteúdo fica em arquivos JSON, separados do código:

| Arquivo | O que tem |
|---|---|
| `content/course.json` | trilhas, seções, partes, personagens, ligas, economia. Uma frase pode ter `alt`: outras traduções que também contam como certas |
| `content/shop.json` | peças do avatar (loja, níveis, ligas, eventos), com o desenho em SVG |
| `content/events.json` | eventos sazonais e missões |
| `content/achievements.json` | conquistas, como regras (`{"k": "streak", "n": 7}`) |
| `audio/index.json` + `audio/pack-*.mp3` | as falas gravadas |
| `content/manifest.json` | versão e hash de cada arquivo (gerado, não editar à mão) |

Ao abrir, o app (`boot.js`) usa a cópia mais nova entre a guardada no aparelho e a que veio com ele, e confere em segundo plano se há uma versão nova no GitHub Pages. Se houver, baixa e oferece recarregar. Não precisa reinstalar nada.

## Gravar a voz das frases novas

As falas são geradas pela voz britânica **Piper en_GB-cori-high** e conferidas pelo Whisper. As ferramentas ficam em `tools/voice/`; o modelo de voz (114 MB) fica fora do repositório, em `../Methuselah-audio-src/voice/`. Se ele se perder, baixe `en_GB-cori-high.onnx` e `.onnx.json` de https://huggingface.co/rhasspy/piper-voices (pasta `en/en_GB/cori/high`).

Uma vez só: `pip install -r tools/voice/requirements.txt`

Depois de escrever conteúdo novo:
1. `python tools/voice/missing.py novas.json`: lista o que não tem áudio. As falas vitorianas e renascentistas vão para `novas.json`; as de inglês médio e antigo só aparecem na lista, porque precisam de pronúncia reconstruída (`me_record.py` / `oe_record.py`, com o IPA escrito à mão em cada script).
2. `python tools/voice/record.py novas.json ../Methuselah-audio-src/voice/en_GB-cori-high.onnx saida`: grava. O `saida/report.json` mostra o que o Whisper não entendeu.
3. O Whisper não conhece palavras arcaicas (entende "knave" como "nave" e "dost" como "dust"). Antes de regravar, veja como a voz pronuncia: `python tools/voice/ipa.py <modelo> --show "palavra"`. Se a sílaba tônica estiver errada, regrave com IPA: `python tools/voice/ipa.py <modelo> saida "gramercy=ɡɹəmˈɜːsi."`
4. Copie os `.mp3` de `saida/` para `../Methuselah-audio-src/` e junte o `saida/index.json` ao `index.json` de lá.
5. `python tools/publish.py "O que mudou" --audio`

## Publicar (um comando só)

Depois de mudar conteúdo, código ou imagens:

```
python tools/publish.py "O que mudou"
```

O script:
1. Converte as quebras de linha do Windows (CRLF) para LF, para os arquivos baterem com o que o GitHub serve.
2. Confere o conteúdo e gera `content/manifest.json` (aulas, itens da loja, eventos, conquistas).
3. Sobe a versão do cache offline (`sw.js`) quando arquivos do app mudaram.
4. Gera `live/latest.json`, a atualização de código que os Androids baixam sem reinstalar.
5. Faz o commit e manda primeiro para o branch `publish-check`. O workflow **Check** confere a sintaxe e abre o site num Chrome na nuvem: o código do app precisa rodar até o fim. **Só se passar** ele move o `main`, que é o que os amigos recebem. Se falhar, nada vai para o ar: corrija e rode de novo (ele retoma de onde parou).
6. Espera o GitHub Pages e confere os arquivos publicados.

Opções:
- `--apk`: depois de publicar, gera um APK novo (build, teste no emulador e release, uns 10 minutos). Só é preciso quando mudam `package.json`, `capacitor.config.json`, `assets/` ou o workflow do Android; o script avisa quando for o caso.
- `--audio`: reempacota as gravações de `../Methuselah-audio-src` antes (frases novas).
- `--dry-run`: só confere e mostra o que seria publicado, sem commit nem push.

Os amigos recebem o conteúdo novo na próxima vez que abrirem o app; o código novo do Android, no reinício seguinte.

### Quando o conteúdo precisa de código novo

Os tipos de regra de conquista e de missão de evento que o app conhece estão listados em `tools/build_content.py`. Um tipo novo exige código novo: aumente `APP_VERSION` em `boot.js` e rode `python tools/build_content.py --min-app <nova versão>`. Apps antigos mantêm o conteúdo atual até atualizarem, em vez de quebrar.

## Desenvolvimento local

```
python -m http.server 8765
```

Em `localhost` o app usa sempre os arquivos do disco. Use `http://localhost:8765/?remote=1` para testar o download do GitHub Pages.

## Amigos, liga e backup (Firebase, plano gratuito Spark)

- Projeto Firebase `methuselah-358ff`: login anônimo e Firestore. A configuração em `app.js` é pública por natureza; quem protege os dados são as regras em [`firestore.rules`](firestore.rules).
- `groups/{código da sociedade}/league/{id}`: as Societies (os antigos grupos). Cada linha é a ficha pública de um membro, e é nela que viajam o nome e o brasão da sociedade (vale o mais recente) e o placar do jogo de salão do dia. A missão semanal soma o XP da semana dos membros (600 XP por membro, no mínimo 2); quando enche, cada um ganha 100 soberanos no próprio celular. A sociedade também tem nível (1 a 10): cada membro leva na ficha o XP que ganhou desde que entrou (`sx`), a soma define o nível (`SOC_LV` em app.js) e cada nível dá a cada membro, uma vez, o que está em `SOC_REWARDS` (soberanos, peças com `src: "soc"` e `lv`, emblemas e lemas novos do brasão). O código é o convite e nunca vai para o repositório.
- `people/{id}` e `codes/{código de amigo}`: amigos sem grupo. Quem digita o código de alguém vira amigo dessa pessoa (as duas pontas se seguem). Só os aparelhos que provam o código de recuperação escrevem a própria linha.
- `saves/{código de sincronização}`: o progresso inteiro. O código aparece em Perfil → Your account. Usado em outro aparelho (PC, outro celular), os dois ficam sincronizados ao vivo: cada aparelho guarda a última versão combinada (a base), e uma fusão de três vias junta o que foi feito dos dois lados (XP e contadores somam, listas se unem, configurações ficam com a mais nova). As gravações passam por transação, então dois aparelhos salvando juntos não se apagam.
- Ninguém consegue listar grupos ou saves: só quem conhece o código acessa.
- Mudou `firestore.rules`? Cole o arquivo em Firebase console → Firestore Database → Regras → Publicar.

## App Android (Capacitor, gerado na nuvem)

- O APK é gerado pelo GitHub Actions: aba **Actions → Android APK → Run workflow** (ou um push de tag `v*`). Leva uns 3 minutos e o arquivo aparece em **Releases** como `methuselah.apk`.
- Link fixo para mandar aos amigos: https://github.com/Italoomoura/methuselah/releases/latest/download/methuselah.apk
- Lições, itens da loja, conquistas e eventos novos chegam pelo GitHub Pages, sem reinstalar. Só é preciso gerar outro APK quando mudar código (`app.js`, `index.html`...), e quem já tem o app instala por cima sem perder nada.
- A assinatura usa a chave em `../Methuselah-keys` (nunca no repositório), copiada nos segredos `ANDROID_KEYSTORE_B64` e `ANDROID_KEYSTORE_PASS`. **Se a chave se perder, nenhuma atualização instala por cima** — faça backup da pasta.
- Arquivos: `package.json` e `capacitor.config.json` (projeto), `tools/build_www.py` (o que vai dentro do app), `assets/` (ícone e splash), `.github/workflows/android.yml` (build).
- No app: reconhecimento de voz do próprio celular, lembrete às 19h nos dias sem estudo (desliga no Perfil), botão Voltar do Android e o compartilhar do Android para convites.

## Atualizar o código sem reinstalar (Android)

- O app usa o plugin `@capgo/capacitor-updater` no modo manual, **sem conta na Capgo**: estatísticas e consultas aos servidores deles estão desligadas em `capacitor.config.json`.
- Depois de mudar `app.js`, `index.html`, `avatar.js`, imagens etc.: `python tools/publish.py` já gera a atualização (`tools/build_live.py`). Ele escreve `live/latest.json` com todos os arquivos e o SHA-256 de cada um.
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

## Páginas escondidas

O app guarda uma história escondida em páginas ("torn pages") que vão aparecendo com o uso. O texto fica cifrado em `content/course.json` (`lore`); a fonte em texto puro fica fora do repositório, em `../Methuselah-audio-src/lore/`, e `tools/build_lore.py` a sela (o `publish.py` roda isso sozinho quando a fonte existe). Não coloque o texto das páginas no repositório.
