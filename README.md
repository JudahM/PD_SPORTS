# PD SPORTS

A **PD SPORTS** é uma aplicação web de comércio eletrônico de artigos esportivos, desenvolvida como projeto acadêmico. A plataforma reúne um catálogo de produtos de diferentes modalidades esportivas, um fluxo de compra demonstrativo e um painel administrativo para gerenciamento do catálogo e do estoque.

O projeto utiliza tecnologias nativas da web, com interface responsiva para dispositivos móveis e desktops, integração com uma API REST e persistência local do carrinho de compras.

**Acesso à aplicação:** [pd-sports-three.vercel.app](https://pd-sports-three.vercel.app/)

## Sumário

- [Funcionalidades](#funcionalidades)
- [Tecnologias utilizadas](#tecnologias-utilizadas)
- [Arquitetura e integração](#arquitetura-e-integração)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Execução local](#execução-local)
- [Modelo de dados](#modelo-de-dados)
- [Hospedagem e imagens](#hospedagem-e-imagens)
- [Validação funcional](#validação-funcional)
- [Limitações e melhorias futuras](#limitações-e-melhorias-futuras)
- [Desenvolvimento colaborativo](#desenvolvimento-colaborativo)

## Funcionalidades

| Página | Recursos |
| --- | --- |
| Página inicial | Navegação por esportes, produtos em destaque, pesquisa, acesso aos detalhes e adição ao carrinho. |
| Catálogo | Listagem dinâmica, busca por nome, filtros combinados por modalidade e categoria, ordenação por preço e contador de resultados. |
| Detalhes do produto | Consulta por identificador, apresentação de imagem, descrição, preço e estoque, adição ao carrinho e compra direta. |
| Carrinho de compras | Persistência local, controle de quantidades, seleção e remoção de itens, opção de salvar para depois, atualização de preços e estoque, cálculo automático do total e finalização demonstrativa com modal de confirmação. |
| Painel administrativo | Cadastro, consulta, edição e exclusão de produtos (CRUD), pesquisa, filtro por categoria, indicadores de estoque, validação de formulário, prévia de imagens e salvamento de rascunhos. |

A interface foi desenvolvida a partir de protótipos no Figma, com layouts adaptados para mobile e desktop, componentes visuais consistentes e animações de entrada e saída dos cards de produtos. As animações consideram a preferência de movimento reduzido do navegador.

### Catálogo de produtos

Os produtos são organizados por modalidade esportiva e categoria. As categorias incluem camisas, shorts, calçados e acessórios. A modalidade pode ser selecionada pelo menu de navegação, enquanto o filtro de categoria permite refinar os resultados. Esses filtros podem ser combinados com a pesquisa e a ordenação por preço.

## Tecnologias utilizadas

| Tecnologia | Aplicação |
| --- | --- |
| HTML5 | Estrutura semântica das páginas e formulários. |
| CSS3 | Estilização, responsividade, Flexbox, Grid e transições. |
| JavaScript (ES6+) | Manipulação do DOM, eventos, validação, regras de negócio e requisições assíncronas. |
| Fetch API | Comunicação HTTP com os recursos de produtos. |
| MockAPI | API REST simulada para armazenamento e gerenciamento dos produtos. |
| Web Storage API | Persistência do carrinho e de rascunhos por meio do `localStorage`. |
| Figma | Wireframes, prototipação e definição da interface. |
| Git e GitHub | Controle de versão e desenvolvimento colaborativo. |
| Vercel | Hospedagem da aplicação estática e das imagens dos produtos. |

A aplicação não utiliza frameworks de front-end, dependências npm ou uma etapa de compilação para sua execução.

## Arquitetura e integração

A aplicação é organizada em páginas HTML, folhas de estilo e scripts JavaScript com responsabilidades específicas. Os scripts de interface utilizam funções compartilhadas para consultar a API, validar produtos, resolver imagens e gerenciar o carrinho.

```mermaid
flowchart TD
    UI[Interface HTML e CSS] --> JS[Scripts de interface]
    JS --> API[produtos-api.js]
    API --> P1[MockAPI: Produtos]
    API --> P2[MockAPI: Produtos-02]
    JS --> CART[carrinho-local.js]
    CART --> LS[(localStorage)]
    JS --> IMG[imagens-produtos.js]
    IMG --> CDN[Imagens hospedadas no Vercel]
    JS --> VAL[validar-produto.js]
```

### Integração com a API

O arquivo `scripts/produtos-api.js` centraliza as operações HTTP sobre dois recursos do MockAPI: `Produtos` e `Produtos-02`. A listagem reúne os registros de ambos os recursos, permitindo que o catálogo ultrapasse o limite de 100 produtos por recurso considerado na implementação.

| Método HTTP | Função | Operação |
| --- | --- | --- |
| GET | `listarProdutos()` | Listar os produtos dos dois recursos. |
| GET | `buscarProduto(id)` | Consultar um produto específico. |
| POST | `criarProduto(produto)` | Cadastrar um produto no primeiro recurso com espaço disponível. |
| PUT | `editarProduto(id, produto)` | Atualizar um produto no recurso correspondente. |
| DELETE | `excluirProduto(id)` | Excluir um produto do recurso correspondente. |

Para evitar colisões de identificadores entre os recursos, o front-end utiliza o prefixo `Produtos-02:` nos IDs provenientes do segundo recurso. Os identificadores originais armazenados no MockAPI permanecem inalterados.

A camada de comunicação inclui validação das respostas, tratamento de erros HTTP e de conexão e timeout de requisições. Caso um dos recursos esteja indisponível, a listagem não utiliza um catálogo parcial como se fosse completo.

### Persistência local

O carrinho utiliza a chave `pd_sports_carrinho` no `localStorage`. Produtos repetidos são agrupados por identificador, as quantidades respeitam o estoque disponível e os totais são calculados em centavos para evitar imprecisões de ponto flutuante.

Ao abrir o carrinho, os preços e estoques são consultados novamente no MockAPI. A finalização demonstrativa remove os itens selecionados e disponíveis, preservando os itens não selecionados e aqueles salvos para depois.

O painel administrativo utiliza a chave `pd_sports_rascunho_admin` para armazenar rascunhos do formulário no navegador.

## Estrutura do projeto

```text
PD_SPORTS/
├── index.html
├── Paginas/
│   ├── area-adm.html
│   ├── carrinho.html
│   ├── catalogo.html
│   └── detalhes.html
├── assets/
│   ├── icones/
│   └── Imagens/
├── scripts/
│   ├── admin-produtos.js
│   ├── carrinho-local.js
│   ├── detalhes-produto.js
│   ├── exibir-carrinho.js
│   ├── exibir-produtos.js
│   ├── imagens-produtos.js
│   ├── produtos-api.js
│   ├── validar-produto.js
│   └── LEIA-ME.md
├── styles/
│   ├── area-adm.css
│   ├── carrinho.css
│   ├── catalogo.css
│   ├── detalhes.css
│   ├── global.css
│   ├── mensagens-produtos.css
│   └── PaginaInicial.css
└── README.md
```

| Arquivo JavaScript | Responsabilidade |
| --- | --- |
| `produtos-api.js` | Requisições HTTP, identificação dos recursos e tratamento de respostas. |
| `exibir-produtos.js` | Renderização da Home e do catálogo, busca, filtros, ordenação e animações. |
| `detalhes-produto.js` | Consulta e apresentação dos detalhes de um produto. |
| `carrinho-local.js` | Persistência, operações do carrinho e cálculo dos totais. |
| `exibir-carrinho.js` | Renderização do carrinho, eventos de interface e finalização demonstrativa. |
| `admin-produtos.js` | Integração do painel administrativo com as operações CRUD e rascunhos. |
| `imagens-produtos.js` | Normalização de caminhos e resolução de URLs de imagens. |
| `validar-produto.js` | Validação dos dados do formulário administrativo. |

## Execução local

### Pré-requisitos

- Navegador atualizado com suporte a JavaScript moderno.
- Conexão com a internet para acesso ao MockAPI, às imagens publicadas e às fontes externas.
- Git, caso a instalação seja feita por meio da clonagem do repositório.
- Visual Studio Code com a extensão Live Server, ou outro servidor HTTP local.

### Instruções

1. Clone o repositório:

   ```bash
   git clone https://github.com/JudahM/PD_SPORTS.git
   cd PD_SPORTS
   ```

2. Abra a pasta do projeto no Visual Studio Code.
3. Abra o arquivo `index.html` com a opção **Open with Live Server**.
4. Acesse o endereço local exibido pelo servidor, normalmente `http://127.0.0.1:5500/`.

Como alternativa, caso tenha Python 3 instalado, execute o seguinte comando na raiz do projeto:

```bash
python -m http.server 8000
```

Acesse `http://localhost:8000/` no navegador. Não é necessário executar `npm install` ou configurar um servidor de aplicação próprio.

### Configuração da API

Os endereços dos recursos já estão definidos em `scripts/produtos-api.js`. Para utilizar um projeto MockAPI independente, configure `URL_PRODUTOS` com o endereço do primeiro recurso e mantenha o segundo recurso com o sufixo `-02`, ou ajuste `URL_PRODUTOS_02` de acordo com a configuração adotada.

Ambos os recursos devem possuir o mesmo modelo de dados. A API compartilhada pela equipe é um ambiente de demonstração; operações de cadastro, edição e exclusão alteram os registros remotos, mesmo quando a aplicação é executada localmente.

## Modelo de dados

Cada registro de produto utiliza os seguintes campos:

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `id` | String | Identificador do produto no recurso. |
| `createdAt` | Data | Data de criação do registro. |
| `nome` | String | Nome do produto. |
| `descricao` | String | Descrição do produto. |
| `preco` | Number | Preço unitário em reais. |
| `modalidade` | String | Modalidade esportiva. |
| `categoria` | String | Categoria comercial do produto. |
| `imagem` | String | URL pública ou caminho de imagem reconhecido pela aplicação. |
| `estoque` | Number | Quantidade inteira disponível. |
| `destaque` | Boolean | Indica se o produto deve aparecer entre os destaques. |

Exemplo ilustrativo de um registro:

```json
{
  "id": "1",
  "createdAt": "2026-11-30T12:00:00.000Z",
  "nome": "Raquete de tênis",
  "descricao": "Raquete esportiva para a prática de tênis.",
  "preco": 349.90,
  "modalidade": "tenis",
  "categoria": "acessorios",
  "imagem": "https://pd-sports-three.vercel.app/assets/Imagens/Tenis/raquete-de-tenis-profissional.jpg",
  "estoque": 25,
  "destaque": true
}
```

## Hospedagem e imagens

O projeto está preparado para publicação como site estático no Vercel, utilizando o arquivo `index.html` como página de entrada. Não há necessidade de comando de build; os arquivos da raiz do projeto devem ser disponibilizados diretamente.

As imagens dos produtos são mantidas em `assets/Imagens/`. O MockAPI armazena suas referências no campo `imagem`, e não os arquivos binários. O módulo `imagens-produtos.js` converte caminhos locais reconhecidos em URLs públicas, utilizando o domínio configurado em `URL_SITE_IMAGENS`.

Para disponibilizar uma nova imagem do repositório, adicione o arquivo à pasta correspondente, publique a nova versão e utilize seu endereço público no cadastro do produto. Os caminhos devem respeitar a capitalização dos diretórios e arquivos. O painel não realiza upload direto de imagens.

## Validação funcional

Para verificar a integração das páginas, recomenda-se executar os seguintes cenários em um ambiente de teste:

1. Abrir a Home e verificar a apresentação dos produtos em destaque.
2. Abrir o catálogo e conferir a listagem dos dois recursos, os filtros combinados e a ordenação por preço.
3. Selecionar um produto e verificar se os detalhes correspondem ao registro consultado.
4. Adicionar produtos ao carrinho, alterar quantidades, remover itens e recarregar a página para conferir a persistência e os totais.
5. Finalizar uma compra demonstrativa e verificar a confirmação e a remoção dos itens selecionados.
6. No painel administrativo, cadastrar, editar e excluir um produto de teste, conferindo o recurso correto no MockAPI.
7. Verificar a interface em diferentes tamanhos de tela e o tratamento de falhas de conexão.

As operações administrativas devem ser testadas somente com registros fictícios destinados a esse fim.

## Limitações e melhorias futuras

A PD SPORTS é um protótipo acadêmico funcional, não uma plataforma de comércio eletrônico pronta para operação comercial. A versão atual possui as seguintes limitações:

- A área administrativa não possui autenticação ou autorização de usuários.
- A finalização da compra é demonstrativa, sem criação de pedidos reais, cobrança, cálculo de frete ou baixa de estoque na API.
- O carrinho é armazenado no navegador, sem sincronização entre dispositivos ou contas.
- O gerenciamento de imagens utiliza URLs públicas ou arquivos previamente publicados, sem serviço de upload.
- O MockAPI simula a API REST e não substitui um backend de produção com controle de acesso e regras transacionais.

A evolução do projeto pode incluir autenticação, gerenciamento de pedidos, integração de pagamentos e frete, armazenamento dedicado de imagens e ampliação dos testes automatizados.

## Desenvolvimento colaborativo

O desenvolvimento foi realizado em equipe, com controle de versão pelo Git e integração de funcionalidades por Pull Requests no GitHub. O fluxo de trabalho utiliza a branch `Develop` para integração, branches `feature/*` para desenvolvimento de tarefas e a branch `main` para a versão de publicação.

O histórico de commits e as contribuições individuais estão disponíveis no [repositório do projeto](https://github.com/JudahM/PD_SPORTS).

---

PD SPORTS — Projeto acadêmico de desenvolvimento web.
