<p align="center">
  <img src="docs/favicon.svg" width="72" alt="Cifrópolis" />
</p>

<h1 align="center">Cifrópolis</h1>

<p align="center">
  Curso interativo de <b>criptografia e segurança digital</b> em português, ensinado com uma cidade isométrica animada.<br/>
  <a href="https://cifropolis.ciphervoid.com.br"><b>▶ Acessar a plataforma</b></a>
</p>

<p align="center">
  <img src="docs/screenshots/01-licao.png" alt="Lição com cena animada" />
</p>

> **Repositório de portfólio.** Aqui está uma seleção do código do front-end que eu escrevi (o motor de cenas, os widgets interativos e a interface).
> O backend (login, pagamentos, banco de dados) e o conteúdo pago ficam num repositório privado, por segurança. Por isso este código **não roda sozinho**. Para ver funcionando, use a [plataforma](https://cifropolis.ciphervoid.com.br).

---

## O que é

A Cifrópolis explica criptografia sem fórmulas no começo: cada lição é uma **cena animada**, em que pessoas, servidores e mensagens circulam pela cidade, dividida em passos. A Ana manda uma mensagem ao banco, a Eva escuta, o Mário tenta adulterar, e o aluno vê na hora o que cada proteção resolve.

| | |
| --- | --- |
| **89 lições** em 15 módulos | 698 passos animados |
| **17 desafios** práticos | Quiz no fim de cada módulo |
| Português e inglês | Tema claro e escuro, desktop e celular |

## Telas

| Widget interativo (Cifra de César), tema escuro | Diffie–Hellman explicado com tintas |
| --- | --- |
| ![Tema escuro](docs/screenshots/02-tema-escuro.png) | ![Widget](docs/screenshots/03-widget.png) |

| Busca rápida (⌘K) | Quiz do módulo |
| --- | --- |
| ![Busca](docs/screenshots/04-busca.png) | ![Quiz](docs/screenshots/05-quiz.png) |

| Tutorial de primeiro acesso | Desafios |
| --- | --- |
| ![Tutorial](docs/screenshots/06-tutorial.png) | ![Desafios](docs/screenshots/07-desafios.png) |

<p align="center"><img src="docs/screenshots/08-celular.png" width="300" alt="Versão para celular" /></p>

## Destaques técnicos

- **Motor de cenas próprio, sem imagens.** Tudo é SVG gerado em código: projeção isométrica, mais de 15 tipos de objetos (pessoas, torres, servidores, bancos, cofres…), conexões, pacotes animados que andam pelas linhas (texto legível, cifrado, chave, dinheiro, ruído) e balões. Ver [`src/engine/`](src/engine).
- **Lição como dados.** Uma lição é só um objeto JavaScript descrevendo a cena e o que muda a cada passo; o motor desenha e anima. Ver o exemplo em [`content/exemplo-licao.js`](content/exemplo-licao.js) e os ajudantes em [`content/lib.js`](content/lib.js).
- **Widgets de criptografia de verdade, no navegador:** roda de César, análise de frequência, hash ao vivo (SHA-256 via Web Crypto), Diffie–Hellman e RSA com números pequenos; nos desafios, até um ataque de dicionário. Ver [`src/widgets/`](src/widgets).
- **Progressão com quiz.** O próximo módulo só libera quando o aluno acerta todas as perguntas; depois de 3 erros a plataforma sugere revisar as lições. As opções são embaralhadas a cada tentativa. Ver [`src/components/Quiz.jsx`](src/components/Quiz.jsx) e [`content/quiz.js`](content/quiz.js).
- **Tutorial guiado** que destaca cada parte da tela, escolhe sozinho o melhor lado para o cartão e pula o que não está visível no celular. Ver [`src/components/Tour.jsx`](src/components/Tour.jsx).
- **Busca estilo command palette** (⌘K / Ctrl K) com recentes, progresso por módulo e navegação por teclado.
- **Internacionalização** PT/EN sem biblioteca, acessibilidade (navegação por teclado, `prefers-reduced-motion`, ARIA) e CSS puro responsivo.

## Segurança

Como é um curso de segurança, a própria plataforma segue o que ensina:

- **Login sem senha** (link mágico por e-mail, válido por 15 minutos e de uso único). O banco guarda só o **hash** do token.
- **Conteúdo Pro nunca vai para o navegador** de quem não é assinante: ele é servido por uma API que confere sessão e assinatura a cada pedido.
- Webhook de pagamento com **assinatura verificada** (HMAC), proteção contra CSRF e limite de pedidos.
- Cabeçalhos rígidos: **CSP** sem scripts de terceiros, HSTS, `X-Frame-Options`, `Referrer-Policy` e `Permissions-Policy`.
- Segredos só em variáveis de ambiente; nada sensível neste repositório.

## Stack

| Camada | Tecnologia |
| --- | --- |
| Front-end | React 19 + Vite, CSS puro, SVG |
| API | Funções serverless Node (Vercel) |
| Banco | Postgres serverless (Neon) |
| E-mail | Resend |
| Pagamento | Kiwify (assinatura mensal) |
| Testes | `node --test` (API, conteúdo e regras do quiz) |

## Estrutura deste repositório

```
src/
  engine/       motor de cenas: projeção isométrica, sprites e animação
  widgets/      widgets interativos de criptografia
  components/   interface: barra de cima, menu, lição, quiz, tutorial, páginas
  lib/          rotas, progresso, i18n
content/
  lib.js        ajudantes para escrever cenas
  quiz.js       regras de liberação dos módulos
  exemplo-licao.js   uma lição completa, como exemplo do formato
docs/screenshots/    capturas da plataforma
```

## Autor

Feito por **Davi Soares**: [Instagram @davisoares.zip](https://www.instagram.com/davisoares.zip/)

## Licença

© Davi Soares. Todos os direitos reservados. O código está aqui apenas para visualização como portfólio; veja [LICENSE](LICENSE).
