# ADR 009 - Publicação do Frontend no Render

* **Status:** Aceito
* **Data:** 03/12/2026
* **Decisores:** Layse Gomes.
* **Substitui parcialmente:** ADR 003 (somente a hospedagem do frontend)

## 1. Contexto

O ADR 003 definiu a publicação do frontend na Vercel e da API no Render, ambos nos planos gratuitos, com o banco de dados no Neon. No momento do deploy, a API foi publicada no Render sem problemas, mas a publicação do frontend na Vercel esbarrou em uma limitação de acesso ao repositório.

O repositório `anaclarays/elo` pertence à conta pessoal de um membro da equipe, e não a uma organização do GitHub. Mesmo com o aplicativo da Vercel instalado pela dona do repositório, a Vercel lista apenas os repositórios das contas da própria pessoa que está importando o projeto, e por isso o repositório não ficou disponível para importação pela responsável pelo deploy. O Render, com o aplicativo instalado da mesma forma, passou a enxergar o repositório normalmente.

As alternativas avaliadas foram:

* A dona do repositório criar o projeto na própria conta da Vercel. No plano gratuito da Vercel não é possível adicionar outros membros, então toda configuração futura dependeria dela;
* Publicar na Vercel pela linha de comando (CLI), a partir da máquina de um membro. Isso manteria a Vercel, mas sem deploy automático: cada atualização da branch principal teria de ser publicada manualmente;
* Publicar o frontend no Render como *Static Site*, na mesma conta em que a API já está publicada.

## 2. Decisão

O frontend web passa a ser publicado no Render como *Static Site*, no plano gratuito. A API continua no Render como *web service* e o banco de dados continua no Neon, como definido nos ADRs 003 e 004.

A configuração adotada é:

* **Frontend (`palavra-em-acao`):** pasta raiz `frontend`, comando de build `npm ci && npm run build`, pasta publicada `dist` e variável `VITE_API_URL` com o endereço da API. Uma regra de *rewrite* de `/*` para `/index.html` faz todas as rotas da aplicação servirem o `index.html`, já que o frontend usa `BrowserRouter`. As *Pull Request Previews* estão no modo automático;
* **API (`elo-api`):** pasta raiz `backend`, comando de build `npm ci && npm run build`, comando de início `npm run start:prod`, região Virginia (US East). Essa é a região do Render mais próxima do banco no Neon, que fica em São Paulo (`sa-east-1`), pois o Render não oferece região no Brasil. As variáveis `WEB_ORIGIN` e `PASSWORD_RESET_URL` apontam para o endereço do frontend.

Endereços publicados:

* Frontend: https://palavra-em-acao.onrender.com
* API: https://elo-api-1nvx.onrender.com

Os demais princípios do ADR 003 continuam valendo: API independente do frontend, configurações sensíveis apenas em variáveis de ambiente, deploy automático a cada alteração na branch principal e uso exclusivo de dados fictícios durante a disciplina.

## 3. Consequências positivas

* O deploy deixa de depender da conta pessoal de outro membro da equipe;
* Frontend e API ficam em uma única plataforma e conta, simplificando a configuração e o acompanhamento dos deploys;
* O deploy automático a cada alteração na branch principal é mantido para o frontend e para a API;
* O link de pré-visualização por *pull request*, que motivou a escolha da Vercel no ADR 003, é mantido: o Render cria uma instância temporária do frontend para cada *pull request* aberto contra a branch principal;
* Sites estáticos no Render não são desligados por inatividade, ao contrário da API, então a tela inicial abre imediatamente;
* Custo zero de hospedagem durante a disciplina, como no ADR 003.

## 4. Consequências negativas

* As pré-visualizações por *pull request* usam a mesma API publicada, que só aceita requisições do endereço principal do frontend (`WEB_ORIGIN`). Por isso, elas servem para revisar telas e layout, mas não fluxos que dependem de login ou de dados;
* A regra de *rewrite* e as variáveis de ambiente ficam configuradas no painel do Render, e não no repositório. Quem precisar recriar o ambiente deve seguir este ADR;
* A API continua sendo desligada após 15 minutos sem acesso no plano gratuito, como já previsto no ADR 003;
* Frontend e API passam a depender de uma única conta no Render; o acesso de outros membros exige convidá-los para o workspace;
* A API roda nos Estados Unidos e o banco em São Paulo, o que acrescenta latência a cada consulta. Com dados fictícios e baixo volume de uso, esse impacto é aceitável durante a disciplina.
