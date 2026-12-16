# Helpdesk TI — Front-end

Interface web (SPA) para gestão de chamados de suporte de TI, desenvolvida como MVP da disciplina **Desenvolvimento Full Stack Básico**.

## Sobre o projeto

Aplicação de página única que consome a [API do Helpdesk TI](https://github.com/pvpatriota/backend) para registrar, acompanhar e organizar chamados de suporte por cliente, com prazo de SLA e destaque para os chamados atrasados.

### Telas

- **Dashboard:** indicadores (total, em aberto, atrasados, resolvidos e fechados) e os cards dos chamados atrasados.
- **Chamados:** cards coloridos por status, filtro por status, painel de detalhe, troca de status e exclusão.
- **Novo Chamado:** formulário de abertura; apenas clientes com contrato ativo aparecem para seleção.
- **Clientes:** cadastro de clientes e ativação/inativação de contrato.

Um **rodapé fixo** exibe as últimas chamadas feitas à API (`MÉTODO /rota → status`), mostrando qual rota cada ação da tela dispara.

## Tecnologias

- HTML5
- CSS3 (próprio, sem frameworks)
- JavaScript puro (sem frameworks ou bibliotecas)

## Como executar

### Pré-requisitos

- A **API precisa estar rodando** em `http://127.0.0.1:5000`. Siga as instruções do repositório da API: https://github.com/pvpatriota/backend
- Um navegador atualizado (Chrome, Edge ou Firefox).

### Passo a passo

1. Clone este repositório:

   ```bash
   git clone https://github.com/pvpatriota/frontend.git
   ```

2. Com a API rodando, abra o arquivo `index.html` com **duplo clique** (ou arraste-o para o navegador).

Não é necessário instalar dependências, usar servidor local ou extensões: o front funciona abrindo o `index.html` diretamente do disco.

> Se as telas aparecerem vazias, confira se a API está rodando. A mensagem de erro aparece no canto da tela e no rodapé (`sem conexão`).

## Ações e rotas da API

Todas as rotas da API são utilizadas pela interface:

| Tela | Ação | Rota |
| --- | --- | --- |
| Dashboard | Abrir a tela | `GET /dashboard/resumo`, `GET /chamados/atrasados` |
| Chamados | Abrir a tela / filtrar por status | `GET /chamados` |
| Chamados | Clicar no título de um card | `GET /chamados/{id}` |
| Chamados | Trocar o status no card | `PATCH /chamados/{id}/status` |
| Chamados | Excluir | `DELETE /chamados/{id}` |
| Novo Chamado | Abrir o formulário | `GET /clientes?contrato=ativo`, `GET /categorias` |
| Novo Chamado | Abrir chamado | `POST /chamados` |
| Clientes | Abrir a tela | `GET /clientes` |
| Clientes | Cadastrar | `POST /clientes` |
| Clientes | Ativar / inativar contrato | `PATCH /clientes/{id}/contrato` |

## Estrutura do projeto

```
frontend/
├── index.html      # Página única com as quatro telas
├── css/
│   └── style.css   # Estilos próprios
└── js/
    ├── api.js      # Comunicação com a API e indicador de chamadas no rodapé
    └── app.js      # Navegação entre telas, renderização dos cards e eventos
```

A separação entre `api.js` (acesso aos dados) e `app.js` (interface) mantém as telas independentes dos detalhes das requisições HTTP.
