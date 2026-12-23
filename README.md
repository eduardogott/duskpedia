# Duskpedia

Modo escuro para a Wikipédia em CSS puro, para o **Vector 2022**, o **Vector legado**, o **MonoBook**, o **Timeless** e o **Minerva**. Feito para a [Wikipédia em português](https://pt.wikipedia.org), publicado automaticamente em [Usuário:Hyperxzy/Scripts/Duskpedia.css](https://pt.wikipedia.org/wiki/Usuário:Hyperxzy/Scripts/Duskpedia.css).

## Instalar

Na **primeira linha** de [Especial:Minha página/common.css](https://pt.wikipedia.org/wiki/Especial:Minha_página/common.css):

```css
@import url("/w/index.php?title=Usuário:Hyperxzy/Scripts/Duskpedia.css&action=raw&ctype=text/css");
```

Para seguir o sistema operacional, ponha `(prefers-color-scheme: dark)` entre o `)` e o `;`. As opções e limitações estão na [documentação](docs/Duskpedia.wiki).

## Tema para o Ronda

[`scripts/Ronda-Dusk.css`](scripts/Ronda-Dusk.css) leva as mesmas cores ao [Ronda](https://github.com/LittSun/Ronda) (0.21.0 ou mais novo). No Ronda, em **Preferências › Geral › Tema**, escolha **Outra folha de estilo** e digite `Usuário:Hyperxzy/Scripts/Ronda-Dusk.css`. Não depende do Duskpedia.

## Como funciona

O modo escuro está em [`scripts/Duskpedia.css`](scripts/Duskpedia.css), publicado como está:

1. **Variáveis.** Troca as variáveis do Codex (`--color-base` etc.), que os temas já usam.
2. **Temas e interface.** Regras para as cores fixas dos temas antigos, da MediaWiki e da folha de estilos da wiki.
3. **Conteúdo.** Fundos escritos à mão em predefinições (`style="background:…"`) passam por `background-blend-mode: luminosity`: o matiz fica e a luminosidade vira a de `--dusk-tom`, então o contraste do texto é sempre parecido. Textos coloridos são clareados com `filter`.

## Publicação automática na wiki

O workflow [`publicar.yml`](.github/workflows/publicar.yml) segue o do [wiki-scripts](https://github.com/eduardogott/wiki-scripts):

| Quando | O que faz |
|---|---|
| Push em qualquer ramo ou pull request | Roda os testes |
| Push no `main` | Testa e publica as páginas cujo conteúdo mudou |
| *Run workflow* no `main` | Publica sob demanda; com **Só simular**, só mostra o que mudaria |

| Origem | Página |
|---|---|
| `scripts/Duskpedia.css` | `Usuário:Hyperxzy/Scripts/Duskpedia.css` |
| `scripts/Ronda-Dusk.css` | `Usuário:Hyperxzy/Scripts/Ronda-Dusk.css` |
| `docs/Duskpedia.wiki` | `Usuário:Hyperxzy/Duskpedia` (pulada, com aviso, se foi editada na wiki) |

Para ligar:

1. Em [Especial:BotPasswords](https://pt.wikipedia.org/wiki/Especial:BotPasswords), crie uma senha de robô com **Editar páginas existentes**, **Criar, editar e mover páginas** e **Editar o seu CSS/JSON/JavaScript de usuário**.
2. Em *Settings › Secrets and variables › Actions*, crie os segredos `WIKI_BOT_USER` (ex.: `Hyperxzy@duskpedia`) e `WIKI_BOT_PASSWORD`. Sem eles, a publicação é pulada com um aviso.
3. Opcional: no ambiente `wiki` (*Settings › Environments*), marque **Required reviewers** para aprovar cada publicação.

Para desligar, crie a variável do repositório `PUBLICAR_NA_WIKI` com o valor `nao`.

## Desenvolver

```sh
npm test    # Node.js 18 ou mais novo; sem dependências
```

Os testes conferem a sintaxe, se o arquivo pode ser salvo na wiki e o contraste da paleta. Ao mudar a versão, atualize o cabeçalho do CSS e o `package.json`. Para experimentar sem publicar, cole o CSS na folha de estilos das ferramentas do navegador.
