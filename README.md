# Sistema de Gestão de Hotel

Unidade Curricular: Desenvolvimento Web I
Instituição: Universidade da Maia
Trabalho: Avaliação Contínua — Momento 2
Ano letivo: 2026/2027

## 1. Introdução

O presente projeto consiste no desenvolvimento de um Sistema de Gestão de Hotel, com o objetivo de permitir a gestão de hóspedes, tipos de quartos, quartos e reservas.

O sistema foi desenvolvido através de uma API REST, utilizando Node.js e Express, com ligação a uma base de dados MySQL.

A aplicação permite realizar operações de criação, consulta, atualização e eliminação de registos, através dos métodos HTTP GET, POST, PUT e DELETE.

O projeto inclui ainda documentação da API com OpenAPI e Swagger, testes realizados através do Postman e configuração de contentores com Docker.

## 2. Tecnologias utilizadas

Para o desenvolvimento do Sistema de Gestão de Hotel foram utilizadas as seguintes tecnologias:

- **Node.js:** ambiente de execução utilizado para desenvolver a aplicação.
- **Express:** framework utilizada para criar a API REST e definir as rotas.
- **MySQL:** sistema de gestão de bases de dados utilizado para armazenar a informação.
- **MySQL Workbench:** ferramenta utilizada para consultar e gerir a base de dados.
- **Postman:** ferramenta utilizada para testar os pedidos HTTP da API.
- **Swagger e OpenAPI 3.0:** utilizados para documentar e visualizar os recursos e operações da API.
- **Docker:** utilizado para executar a aplicação e a base de dados em contentores.
- **GitHub:** plataforma utilizada para guardar e partilhar o código-fonte do projeto.
- **Docker Hub:** plataforma utilizada para publicar as imagens Docker.

## 3. Arquitetura REST

O Sistema de Gestão de Hotel foi desenvolvido segundo a arquitetura REST (Representational State Transfer).

A API permite a comunicação entre o cliente e o servidor através de pedidos HTTP, utilizando representações de dados no formato JSON.

Foram implementados quatro recursos principais:

- **Hóspedes:** gestão dos dados dos hóspedes.
- **Tipos de quartos:** gestão das categorias de quartos.
- **Quartos:** gestão dos quartos disponíveis no hotel.
- **Reservas:** gestão das reservas efetuadas pelos hóspedes.

A API utiliza os seguintes métodos HTTP:

- **GET:** consultar registos.
- **POST:** criar novos registos.
- **PUT:** atualizar registos existentes.
- **DELETE:** eliminar registos.

## 4. Base de dados

O projeto utiliza o MySQL Community Server 8.4 como sistema de gestão de bases de dados. A base de dados tem o nome `gestao_hotel` e é responsável por armazenar e organizar toda a informação necessária ao funcionamento da aplicação.

A base de dados é constituída por quatro tabelas principais, cada uma com uma função específica.

### 4.1. Estrutura das tabelas

**1. Hospedes**

Armazena a informação dos hóspedes, incluindo:
- `id_hospede`: identificador único do hóspede.
- `nome`: nome do hóspede.
- `email`: endereço de email, que não pode ser repetido.
- `telefone`: contacto telefónico.
- `nacionalidade`: nacionalidade do hóspede.

**2. Tipos_Quarto**

Armazena as diferentes categorias de quartos:
- `id_tipo`: identificador único do tipo de quarto.
- `nome`: nome da categoria.
- `capacidade`: número de pessoas que o quarto pode receber.
- `descricao`: descrição do tipo de quarto.

**3. Quartos**

Contém a informação dos quartos disponíveis no hotel:
- `id_quarto`: identificador único do quarto.
- `numero`: número do quarto, que não pode ser repetido.
- `andar`: piso onde se encontra o quarto.
- `preco_noite`: preço por noite.
- `estado`: estado do quarto (Disponivel, Ocupado ou Manutencao).
- `id_tipo`: referência ao tipo de quarto.

**4. Reservas**

Regista as reservas efetuadas pelos hóspedes:
- `id_reserva`: identificador único da reserva.
- `id_hospede`: referência ao hóspede.
- `id_quarto`: referência ao quarto reservado.
- `data_entrada`: data de entrada.
- `data_saida`: data de saída.
- `estado`: estado da reserva (Pendente, Confirmada, Concluida ou Cancelada).
- `valor_total`: valor total da reserva.

### 4.2. Relações entre as tabelas

A base de dados utiliza relações de um para muitos (1:N):

- **Tipos_Quarto → Quartos:** um tipo de quarto pode estar associado a vários quartos.
- **Hospedes → Reservas:** um hóspede pode efetuar várias reservas.
- **Quartos → Reservas:** um quarto pode estar associado a várias reservas em datas diferentes.

Estas relações são implementadas através de chaves estrangeiras, garantindo a ligação entre os registos das diferentes tabelas.

### 4.3. Integridade dos dados

Foram utilizadas chaves primárias, chaves estrangeiras e restrições para garantir a integridade da informação.

Entre as regras implementadas encontram-se:
- O email dos hóspedes não pode ser repetido.
- O número dos quartos tem de ser único.
- A capacidade de um tipo de quarto tem de ser igual ou superior a 1.
- O preço por noite tem de ser superior a zero.
- A data de saída de uma reserva tem de ser posterior à data de entrada.
- O valor total de uma reserva não pode ser negativo.

A base de dados foi inicialmente preenchida com 30 registos fictícios em cada tabela, totalizando 120 registos de exemplo, utilizados para testar o funcionamento da aplicação.

## 5. Operações CRUD da API

A API REST implementa as quatro operações fundamentais de gestão de dados, conhecidas como CRUD (Create, Read, Update e Delete).

Estas operações permitem criar, consultar, atualizar e eliminar informações na base de dados.

### 5.1. Consultar hóspedes (GET)

A operação GET permite consultar todos os hóspedes registados na base de dados.

No ficheiro `hospedesController.js`, é utilizada a seguinte função:

```javascript
exports.listarHospedes = async (req, res) => {
    try {
        const [hospedes] = await pool.query(
            'SELECT * FROM Hospedes'
        );
        res.json(hospedes);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao consultar hóspedes.' });
    }
};
```

**Explicação do código:**

- `listarHospedes` é a função responsável por consultar os hóspedes.
- `pool.query()` executa uma consulta à base de dados.
- `SELECT * FROM Hospedes` seleciona todos os registos da tabela Hospedes.
- `res.json(hospedes)` devolve os resultados em formato JSON.
- `catch` permite tratar possíveis erros.
- O código HTTP 500 indica um erro interno do servidor.

Esta operação permite obter a lista de hóspedes existentes no sistema.

### 5.2. Criar hóspedes (POST)

A operação POST permite adicionar novos hóspedes à base de dados.

No ficheiro `hospedesController.js`, é utilizada a seguinte função:

```javascript
exports.criarHospede = async (req, res) => {
    try {
        const { nome, email, telefone, nacionalidade } = req.body;

        if (!nome || !email) {
            return res.status(400).json({
                erro: 'Nome e email são obrigatórios.'
            });
        }

        const [resultado] = await pool.query(
            'INSERT INTO Hospedes (nome, email, telefone, nacionalidade) VALUES (?, ?, ?, ?)',
            [nome, email, telefone || null, nacionalidade || null]
        );

        res.status(201).json({
            mensagem: 'Hóspede criado com sucesso!',
            id_hospede: resultado.insertId
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao criar hóspede.' });
    }
};
```

**Explicação do código:**

- `req.body` recebe os dados enviados pelo utilizador.
- `nome`, `email`, `telefone` e `nacionalidade` são os dados do hóspede.
- A condição `if (!nome || !email)` verifica se os campos obrigatórios foram preenchidos.
- `INSERT INTO Hospedes` insere um novo registo na tabela.
- `resultado.insertId` devolve o identificador do hóspede criado.
- `res.status(201)` indica que o registo foi criado com sucesso.
- `catch` permite tratar possíveis erros.

Esta operação permite registar novos hóspedes no sistema, garantindo que o nome e o email são preenchidos.

### 5.3. Atualizar hóspedes (PUT)

A operação PUT permite modificar os dados de um hóspede já registado na base de dados.

No ficheiro `hospedesController.js`, é utilizada a seguinte função:

```javascript
exports.atualizarHospede = async (req, res) => {
    try {
        const { nome, email, telefone, nacionalidade } = req.body;

        if (!nome || !email) {
            return res.status(400).json({
                erro: 'Nome e email são obrigatórios.'
            });
        }

        const [resultado] = await pool.query(
            `UPDATE Hospedes
             SET nome = ?, email = ?, telefone = ?, nacionalidade = ?
             WHERE id_hospede = ?`,
            [nome, email, telefone || null, nacionalidade || null, req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ erro: 'Hóspede não encontrado.' });
        }

        res.json({ mensagem: 'Hóspede atualizado com sucesso!' });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao atualizar hóspede.' });
    }
};
```

**Explicação do código:**

- `req.body` recebe os novos dados do hóspede.
- `if (!nome || !email)` verifica se os campos obrigatórios foram preenchidos.
- `UPDATE Hospedes` atualiza os dados na tabela.
- `SET` indica os campos que vão ser alterados.
- `WHERE id_hospede = ?` identifica o hóspede que queremos atualizar.
- `req.params.id` recebe o ID do hóspede através do endereço do pedido.
- `affectedRows` verifica se algum registo foi atualizado.
- O código HTTP `404` indica que o hóspede não foi encontrado.
- `res.json()` devolve uma mensagem de confirmação.

Esta operação permite manter os dados dos hóspedes atualizados.

### 5.4. Eliminar registos (DELETE)

A operação DELETE permite eliminar registos da base de dados.

No ficheiro `hospedesController.js`, é utilizada a seguinte função:

```javascript
exports.eliminarHospede = async (req, res) => {
    try {
        const [resultado] = await pool.query(
            'DELETE FROM Hospedes WHERE id_hospede = ?',
            [req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: 'Hóspede não encontrado.'
            });
        }

        res.json({
            mensagem: 'Hóspede eliminado com sucesso!'
        });

    } catch (erro) {
        console.error(erro);

        if (erro.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                erro: 'Não foi possível eliminar o hóspede. Pode ter reservas associadas.'
            });
        }

        res.status(500).json({
            erro: 'Erro interno ao eliminar hóspede.'
        });
    }
};
```

**Explicação do código:**

- `DELETE FROM Hospedes` elimina um hóspede da tabela.
- `WHERE id_hospede = ?` identifica o registo que queremos eliminar.
- `req.params.id` recebe o identificador do hóspede.
- `affectedRows` verifica se o registo foi encontrado e eliminado.
- O código HTTP 404 indica que o hóspede não foi encontrado.
- O código HTTP 409 indica que não é possível eliminar o hóspede porque existem reservas associadas.
- `catch` permite tratar possíveis erros.

Esta proteção permite manter a integridade dos dados da base de dados.

### 5.5. Validações e regras de negócio

A API inclui validações para evitar a introdução de dados incorretos na base de dados.

No caso das reservas, o sistema verifica:

- Se os identificadores do hóspede e do quarto são válidos.
- Se as datas estão num formato correto.
- Se a data de saída é posterior à data de entrada.
- Se o quarto está disponível durante o período pretendido.
- Se o estado da reserva corresponde a um dos valores permitidos: `Pendente`, `Confirmada`, `Concluida` ou `Cancelada`.

O sistema também calcula automaticamente o valor total da reserva, multiplicando o preço por noite do quarto pelo número de noites.

Estas validações ajudam a evitar reservas com datas incorretas, quartos indisponíveis ou dados inválidos.

### 5.6. Tratamento de erros e códigos HTTP

A API utiliza códigos de estado HTTP para indicar o resultado de cada pedido.

Os principais códigos utilizados são:

- `200 OK` — pedido realizado com sucesso.
- `201 Created` — registo criado com sucesso.
- `400 Bad Request` — os dados enviados são inválidos.
- `404 Not Found` — o registo solicitado não foi encontrado.
- `409 Conflict` — existe um conflito, por exemplo, ao tentar eliminar um registo que está associado a outros.
- `500 Internal Server Error` — ocorreu um erro interno no servidor.

O código utiliza blocos `try/catch` para identificar e tratar erros durante as operações com a base de dados.

Desta forma, a API consegue devolver respostas claras ao utilizador e evitar que os erros interrompam inesperadamente o funcionamento do servidor.

## 6. Documentação da API (OpenAPI e Swagger)

A API foi documentada utilizando o padrão **OpenAPI 3.0.3**, através do ficheiro `openapi.yaml`.

Esta documentação descreve os recursos disponíveis, os métodos HTTP, os parâmetros necessários, os dados enviados em formato JSON e as respostas possíveis.

Para facilitar a consulta e os testes, foi integrada a ferramenta **Swagger UI**, que permite visualizar a documentação e executar pedidos diretamente no navegador.

A documentação encontra-se disponível no seguinte endereço:

`http://localhost:3001/api-docs`

Através do Swagger, é possível consultar e testar as operações CRUD dos quatro recursos da API: hóspedes, tipos de quarto, quartos e reservas.

## 7. Testes da API com Postman

Para testar o funcionamento da API foi utilizada a ferramenta **Postman**.

Foi criada uma coleção com o nome `Sistema de Gestão de Hotel`, organizada em quatro pastas:

- Hóspedes
- Tipos de Quartos
- Quartos
- Reservas

Em cada pasta foram preparados pedidos para testar as operações CRUD:

- `GET` — consultar registos.
- `POST` — criar novos registos.
- `PUT` — atualizar registos existentes.
- `DELETE` — eliminar registos.

Os testes permitiram verificar as respostas da API e confirmar o funcionamento das operações sobre a base de dados MySQL.

Também foram testadas respostas de erro, como a tentativa de eliminar registos que ainda estão associados a outros dados.

## 8. Configuração com Docker

Para facilitar a instalação e execução do projeto, foi utilizada a ferramenta **Docker**, através do Docker Compose.

O projeto utiliza dois contentores:

- **MySQL:** responsável por executar a base de dados.
- **Node.js:** responsável por executar a API REST.

A configuração encontra-se no ficheiro `docker-compose.yml`, que permite iniciar os dois serviços em conjunto.

Foi também criado um `Dockerfile`, que define a imagem utilizada para executar a aplicação Node.js, e um ficheiro `.dockerignore`, que impede a inclusão de ficheiros desnecessários na imagem.

Para iniciar os contentores, utiliza-se o comando:

```bash
docker compose up -d --build
```

Este comando constrói a imagem da API e inicia os dois contentores em segundo plano.

A API fica disponível em `http://localhost:3001` e a documentação Swagger em `http://localhost:3001/api-docs`.

A base de dados utiliza um volume Docker chamado `mysql_data`, que permite conservar os dados mesmo depois de os contentores serem parados.

## 9. Explicação do código JavaScript

### 9.1. Controllers

Os controllers são responsáveis por executar as operações pedidas à API e comunicar com a base de dados.

Cada recurso tem o seu próprio ficheiro controller, onde estão definidas as operações para consultar, criar, atualizar e eliminar registos.

Por exemplo, no ficheiro `hospedesController.js`, é utilizada a seguinte instrução:

```javascript
const pool = require('../config/database');
```

**Explicação do código:**

- `require('../config/database')` importa a ligação à base de dados.
- `pool` permite executar consultas SQL ao MySQL.
- Esta ligação é utilizada pelas funções do controller para aceder aos dados dos hóspedes.

Desta forma, o controller consegue comunicar com a base de dados e executar as operações necessárias.

### 9.2. Consultar todos os hóspedes (GET)

No ficheiro `hospedesController.js`, a função `listarHospedes` permite consultar todos os hóspedes registados na base de dados.

**Código utilizado:**

```javascript
exports.listarHospedes = async (req, res) => {
    try {
        const [hospedes] = await pool.query(
            'SELECT * FROM Hospedes'
        );
        res.json(hospedes);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao consultar hóspedes.' });
    }
};
```

**Explicação simples:**

- `exports.listarHospedes` disponibiliza a função para ser utilizada nas rotas.
- `async` permite executar operações assíncronas.
- `req` representa o pedido recebido e `res` representa a resposta enviada.
- `try` tenta executar a consulta à base de dados.
- `pool.query()` executa o comando SQL.
- `SELECT * FROM Hospedes` consulta todos os registos da tabela `Hospedes`.
- `res.json(hospedes)` envia os hóspedes ao utilizador em formato JSON.
- `catch` trata possíveis erros.
- `res.status(500)` envia o código HTTP 500 quando ocorre um erro no servidor.

Esta operação permite obter a lista completa de hóspedes através de um pedido GET.

### 9.3. Consultar um hóspede pelo ID (GET)

A função `obterHospede` permite consultar um hóspede específico através do seu identificador (ID).

**Código utilizado:**

```javascript
exports.obterHospede = async (req, res) => {
    try {
        const [hospedes] = await pool.query(
            'SELECT * FROM Hospedes WHERE id_hospede = ?',
            [req.params.id]
        );

        if (hospedes.length === 0) {
            return res.status(404).json({ erro: 'Hóspede não encontrado.' });
        }

        res.json(hospedes[0]);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao consultar hóspede.' });
    }
};
```

**Explicação simples:**

- `exports.obterHospede` disponibiliza a função para ser utilizada nas rotas.
- `pool.query()` executa uma consulta à base de dados.
- `SELECT * FROM Hospedes` procura os dados na tabela dos hóspedes.
- `WHERE id_hospede = ?` indica que só queremos o hóspede com o ID especificado.
- `req.params.id` recebe o ID enviado no endereço do pedido.
- `hospedes.length === 0` verifica se não foi encontrado nenhum hóspede.
- `res.status(404)` devolve o código 404 quando o hóspede não existe.
- `res.json(hospedes[0])` envia os dados do hóspede encontrado em formato JSON.
- `catch` trata possíveis erros e devolve o código 500.

Esta operação permite consultar apenas um hóspede, sem apresentar todos os registos da tabela.

### 9.4. Criar um hóspede (POST)

A função `criarHospede` permite adicionar um novo hóspede à base de dados.

**Código utilizado:**

```javascript
exports.criarHospede = async (req, res) => {
    try {
        const { nome, email, telefone, nacionalidade } = req.body;

        if (!nome || !email) {
            return res.status(400).json({
                erro: 'Nome e email são obrigatórios.'
            });
        }

        const [resultado] = await pool.query(
            'INSERT INTO Hospedes (nome, email, telefone, nacionalidade) VALUES (?, ?, ?, ?)',
            [nome, email, telefone || null, nacionalidade || null]
        );

        res.status(201).json({
            mensagem: 'Hóspede criado com sucesso!',
            id_hospede: resultado.insertId
        });
    } catch (erro) {
        console.error(erro);

        if (erro.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ erro: 'Este email já está registado.' });
        }

        res.status(500).json({ erro: 'Erro ao criar hóspede.' });
    }
};
```

**Explicação simples:**

- `exports.criarHospede` disponibiliza a função para ser utilizada nas rotas.
- `req.body` recebe os dados enviados pelo utilizador.
- `nome`, `email`, `telefone` e `nacionalidade` são os dados do hóspede.
- O `if` verifica se o nome e o email foram preenchidos.
- `INSERT INTO Hospedes` insere um novo registo na tabela.
- Os pontos de interrogação (`?`) são substituídos pelos valores enviados.
- `telefone || null` e `nacionalidade || null` permitem guardar `null` quando esses campos não são preenchidos.
- `res.status(201)` indica que o hóspede foi criado com sucesso.
- `resultado.insertId` devolve o ID atribuído ao novo hóspede.
- O erro `ER_DUP_ENTRY` indica que o email já está registado.
- `catch` trata os restantes erros e devolve o código 500.

Esta operação permite registar novos hóspedes na base de dados através de um pedido POST.

### 9.5. Atualizar um hóspede (PUT)

A função `atualizarHospede` permite modificar os dados de um hóspede que já está registado na base de dados.

**Código utilizado:**

```javascript
exports.atualizarHospede = async (req, res) => {
    try {
        const { nome, email, telefone, nacionalidade } = req.body;

        if (!nome || !email) {
            return res.status(400).json({
                erro: 'Nome e email são obrigatórios.'
            });
        }

        const [resultado] = await pool.query(
            `UPDATE Hospedes
             SET nome = ?, email = ?, telefone = ?, nacionalidade = ?
             WHERE id_hospede = ?`,
            [nome, email, telefone || null, nacionalidade || null, req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ erro: 'Hóspede não encontrado.' });
        }

        res.json({ mensagem: 'Hóspede atualizado com sucesso!' });
    } catch (erro) {
        console.error(erro);

        if (erro.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ erro: 'Este email já está registado.' });
        }

        res.status(500).json({ erro: 'Erro ao atualizar hóspede.' });
    }
};
```

**Explicação simples:**

- `exports.atualizarHospede` disponibiliza a função para ser utilizada nas rotas.
- `req.body` recebe os novos dados do hóspede.
- O `if` verifica se o nome e o email foram preenchidos.
- `UPDATE Hospedes` indica que vamos atualizar um registo da tabela.
- `SET` define os novos valores dos campos.
- `WHERE id_hospede = ?` identifica qual é o hóspede que queremos atualizar.
- `req.params.id` recebe o ID do hóspede através do endereço do pedido.
- `affectedRows` verifica se algum registo foi atualizado.
- O código HTTP `404` indica que o hóspede não foi encontrado.
- O código HTTP `409` indica que o email já está registado.
- `res.json()` envia uma mensagem de sucesso.
- `catch` trata possíveis erros e devolve o código `500`.

Esta operação permite alterar os dados de um hóspede através de um pedido PUT.

### 9.6. Eliminar um hóspede (DELETE)

A função `eliminarHospede` permite eliminar um hóspede da base de dados através do seu ID.

**Código utilizado:**

```javascript
exports.eliminarHospede = async (req, res) => {
    try {
        const [resultado] = await pool.query(
            'DELETE FROM Hospedes WHERE id_hospede = ?',
            [req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: 'Hóspede não encontrado.'
            });
        }

        res.json({
            mensagem: 'Hóspede eliminado com sucesso!'
        });

    } catch (erro) {
        console.error(erro);

        if (erro.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                erro: 'Não foi possível eliminar o hóspede. Pode ter reservas associadas.'
            });
        }

        res.status(500).json({
            erro: 'Erro interno ao eliminar hóspede.'
        });
    }
};
```

**Explicação simples:**

- `exports.eliminarHospede` disponibiliza a função para ser utilizada nas rotas.
- `DELETE FROM Hospedes` elimina um registo da tabela dos hóspedes.
- `WHERE id_hospede = ?` identifica o hóspede que queremos eliminar.
- `req.params.id` recebe o ID enviado no endereço do pedido.
- `affectedRows` verifica se algum registo foi eliminado.
- O código HTTP `404` indica que o hóspede não foi encontrado.
- `res.json()` envia uma mensagem a confirmar a eliminação.
- O erro `ER_ROW_IS_REFERENCED_2` indica que o hóspede tem reservas associadas e, por isso, não pode ser eliminado.
- O código HTTP `409` representa esse conflito.
- `catch` trata os restantes erros e devolve o código `500`.

Esta operação permite eliminar hóspedes, mantendo a integridade da base de dados e evitando a eliminação de hóspedes com reservas associadas.

## 10. Explicação dos restantes Controllers

### 10.1. Controller dos tipos de quarto

O ficheiro `tiposQuartoController.js` é responsável por gerir os tipos de quarto existentes na base de dados.

#### 10.1.1. Consultar todos os tipos de quarto (GET)

A função `listarTipos` permite consultar todos os tipos de quarto registados na base de dados.

**Código utilizado:**

```javascript
exports.listarTipos = async (req, res) => {
    try {
        const [tipos] = await pool.query(
            'SELECT * FROM Tipos_Quarto'
        );
        res.json(tipos);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao consultar tipos de quarto.' });
    }
};
```

**Explicação simples:**

- `exports.listarTipos` disponibiliza a função para ser utilizada nas rotas.
- `async` permite executar operações assíncronas.
- `req` representa o pedido recebido e `res` representa a resposta enviada.
- `try` tenta executar a consulta à base de dados.
- `pool.query()` executa o comando SQL.
- `SELECT * FROM Tipos_Quarto` consulta todos os registos da tabela `Tipos_Quarto`.
- `res.json(tipos)` envia os tipos de quarto ao utilizador em formato JSON.
- `catch` trata possíveis erros.
- `res.status(500)` devolve o código HTTP 500 quando ocorre um erro no servidor.

Esta operação permite obter a lista completa dos tipos de quarto através de um pedido GET.

#### 10.1.2. Consultar um tipo de quarto pelo ID (GET)

A função `obterTipo` permite consultar um tipo de quarto específico através do seu identificador (ID).

**Código utilizado:**

```javascript
exports.obterTipo = async (req, res) => {
    try {
        const [tipos] = await pool.query(
            'SELECT * FROM Tipos_Quarto WHERE id_tipo = ?',
            [req.params.id]
        );

        if (tipos.length === 0) {
            return res.status(404).json({ erro: 'Tipo de quarto não encontrado.' });
        }

        res.json(tipos[0]);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao consultar tipo de quarto.' });
    }
};
```

**Explicação simples:**

- `exports.obterTipo` disponibiliza a função para ser utilizada nas rotas.
- `pool.query()` executa uma consulta à base de dados.
- `SELECT * FROM Tipos_Quarto` procura os dados na tabela dos tipos de quarto.
- `WHERE id_tipo = ?` indica que queremos apenas o tipo de quarto com o ID especificado.
- `req.params.id` recebe o ID enviado no endereço do pedido.
- `tipos.length === 0` verifica se não foi encontrado nenhum tipo de quarto.
- `res.status(404)` devolve o código HTTP 404 quando o registo não existe.
- `res.json(tipos[0])` envia o tipo de quarto encontrado em formato JSON.
- `catch` trata possíveis erros e devolve o código HTTP 500.

Esta operação permite consultar apenas um tipo de quarto através do seu ID.

#### 10.1.3. Criar um tipo de quarto (POST)

A função `criarTipo` permite adicionar um novo tipo de quarto à base de dados.

**Código utilizado:**

```javascript
exports.criarTipo = async (req, res) => {
    try {
        const { nome, capacidade, descricao } = req.body;

        if (!nome || !Number.isInteger(capacidade) || capacidade < 1 || capacidade > 255) {
            return res.status(400).json({
                erro: 'Nome e capacidade válida são obrigatórios.'
            });
        }

        const [resultado] = await pool.query(
            'INSERT INTO Tipos_Quarto (nome, capacidade, descricao) VALUES (?, ?, ?)',
            [nome, capacidade, descricao || null]
        );

        res.status(201).json({
            mensagem: 'Tipo de quarto criado com sucesso!',
            id_tipo: resultado.insertId
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao criar tipo de quarto.' });
    }
};
```

**Explicação simples:**

- `exports.criarTipo` disponibiliza a função para ser utilizada nas rotas.
- `req.body` recebe os dados enviados pelo utilizador.
- `nome`, `capacidade` e `descricao` representam os dados do tipo de quarto.
- O `if` verifica se o nome foi preenchido e se a capacidade é um número inteiro entre 1 e 255.
- `res.status(400)` devolve o código HTTP 400 quando os dados são inválidos.
- `INSERT INTO Tipos_Quarto` insere um novo registo na tabela.
- Os pontos de interrogação (`?`) são substituídos pelos valores enviados.
- `descricao || null` permite guardar `null` quando a descrição não é preenchida.
- `res.status(201)` indica que o tipo de quarto foi criado com sucesso.
- `resultado.insertId` devolve o ID atribuído ao novo registo.
- `catch` trata possíveis erros e devolve o código HTTP 500.

Esta operação permite registar novos tipos de quarto na base de dados através de um pedido POST.

#### 10.1.4. Atualizar um tipo de quarto (PUT)

A função `atualizarTipo` permite modificar os dados de um tipo de quarto que já existe na base de dados.

**Código utilizado:**

```javascript
exports.atualizarTipo = async (req, res) => {
    try {
        const { nome, capacidade, descricao } = req.body;

        if (!nome || !Number.isInteger(capacidade) || capacidade < 1 || capacidade > 255) {
            return res.status(400).json({
                erro: 'Nome e capacidade válida são obrigatórios.'
            });
        }

        const [resultado] = await pool.query(
            `UPDATE Tipos_Quarto
             SET nome = ?, capacidade = ?, descricao = ?
             WHERE id_tipo = ?`,
            [nome, capacidade, descricao || null, req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ erro: 'Tipo de quarto não encontrado.' });
        }

        res.json({ mensagem: 'Tipo de quarto atualizado com sucesso!' });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao atualizar tipo de quarto.' });
    }
};
```

**Explicação simples:**

- `exports.atualizarTipo` disponibiliza a função para ser utilizada nas rotas.
- `req.body` recebe os novos dados do tipo de quarto.
- O `if` verifica se o nome e a capacidade são válidos.
- `UPDATE Tipos_Quarto` indica que vamos atualizar um registo da tabela.
- `SET` define os novos valores do nome, da capacidade e da descrição.
- `WHERE id_tipo = ?` identifica qual é o tipo de quarto que queremos atualizar.
- `req.params.id` recebe o ID enviado no endereço do pedido.
- `affectedRows` verifica se algum registo foi atualizado.
- O código HTTP 404 indica que o tipo de quarto não foi encontrado.
- `res.json()` envia uma mensagem de sucesso.
- `catch` trata possíveis erros e devolve o código HTTP 500.

Esta operação permite alterar os dados de um tipo de quarto através de um pedido PUT.

#### 10.1.5. Eliminar um tipo de quarto (DELETE)

A função `eliminarTipo` permite eliminar um tipo de quarto da base de dados através do seu ID.

**Código utilizado:**

```javascript
exports.eliminarTipo = async (req, res) => {
    try {
        const [resultado] = await pool.query(
            'DELETE FROM Tipos_Quarto WHERE id_tipo = ?',
            [req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: 'Tipo de quarto não encontrado.'
            });
        }

        res.json({
            mensagem: 'Tipo de quarto eliminado com sucesso!'
        });

    } catch (erro) {
        console.error(erro);

        if (erro.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                erro: 'Não foi possível eliminar o tipo de quarto. Pode ter quartos associados.'
            });
        }

        res.status(500).json({
            erro: 'Erro interno ao eliminar tipo de quarto.'
        });
    }
};
```

**Explicação simples:**

- `exports.eliminarTipo` disponibiliza a função para ser utilizada nas rotas.
- `DELETE FROM Tipos_Quarto` elimina um registo da tabela dos tipos de quarto.
- `WHERE id_tipo = ?` identifica o tipo de quarto que queremos eliminar.
- `req.params.id` recebe o ID enviado no endereço do pedido.
- `affectedRows` verifica se algum registo foi eliminado.
- O código HTTP 404 indica que o tipo de quarto não foi encontrado.
- `res.json()` envia uma mensagem a confirmar a eliminação.
- `catch` permite tratar possíveis erros.
- `ER_ROW_IS_REFERENCED_2` indica que existem quartos associados ao tipo de quarto que queremos eliminar.
- O código HTTP 409 indica que existe um conflito e impede a eliminação.
- `res.status(500)` trata os restantes erros internos do servidor.

Esta operação permite eliminar tipos de quarto, protegendo a integridade da base de dados e evitando a eliminação de tipos que ainda estejam associados a quartos.

---

### 10.2. Controller dos quartos

O ficheiro `quartosController.js` é responsável por gerir os quartos existentes no hotel.

#### 10.2.1. Consultar todos os quartos (GET)

A função `listarQuartos` permite consultar todos os quartos registados na base de dados, apresentando também o respetivo tipo de quarto.

**Código utilizado:**

```javascript
exports.listarQuartos = async (req, res) => {
    try {
        const [quartos] = await pool.query(`
            SELECT q.*, t.nome AS tipo_quarto
            FROM Quartos q
            JOIN Tipos_Quarto t ON q.id_tipo = t.id_tipo
            ORDER BY q.numero
        `);

        res.json(quartos);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao consultar quartos.' });
    }
};
```

**Explicação simples:**

- `exports.listarQuartos` disponibiliza a função para ser utilizada nas rotas.
- `pool.query()` executa a consulta à base de dados.
- `SELECT q.*` consulta todos os campos da tabela dos quartos.
- `FROM Quartos q` identifica a tabela dos quartos.
- `JOIN Tipos_Quarto t` liga a tabela dos quartos à tabela dos tipos de quarto.
- `ON q.id_tipo = t.id_tipo` estabelece a ligação entre as duas tabelas através do ID do tipo.
- `t.nome AS tipo_quarto` permite apresentar o nome do tipo de quarto.
- `ORDER BY q.numero` organiza os quartos pelo número.
- `res.json(quartos)` envia os resultados em formato JSON.
- `catch` trata possíveis erros.
- `res.status(500)` devolve o código HTTP 500 quando ocorre um erro no servidor.

Esta operação permite consultar todos os quartos e visualizar também o respetivo tipo.

#### 10.2.2. Consultar um quarto pelo ID (GET)

A função `obterQuarto` permite consultar um quarto específico através do seu identificador (ID).

**Código utilizado:**

```javascript
exports.obterQuarto = async (req, res) => {
    try {
        const [quartos] = await pool.query(
            'SELECT * FROM Quartos WHERE id_quarto = ?',
            [req.params.id]
        );

        if (quartos.length === 0) {
            return res.status(404).json({ erro: 'Quarto não encontrado.' });
        }

        res.json(quartos[0]);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao consultar quarto.' });
    }
};
```

**Explicação simples:**

- `exports.obterQuarto` disponibiliza a função para ser utilizada nas rotas.
- `pool.query()` executa uma consulta à base de dados.
- `SELECT * FROM Quartos` procura os dados na tabela dos quartos.
- `WHERE id_quarto = ?` indica que queremos apenas o quarto com o ID especificado.
- `req.params.id` recebe o ID enviado no endereço do pedido.
- `quartos.length === 0` verifica se não foi encontrado nenhum quarto.
- `res.status(404)` devolve o código HTTP 404 quando o quarto não existe.
- `res.json(quartos[0])` envia os dados do quarto encontrado em formato JSON.
- `catch` trata possíveis erros e devolve o código HTTP 500.

Esta operação permite consultar apenas um quarto através do seu ID.

#### 10.2.3. Criar um quarto (POST)

A função `criarQuarto` permite adicionar um novo quarto à base de dados.

**Código utilizado:**

```javascript
exports.criarQuarto = async (req, res) => {
    try {
        const { numero, andar, preco_noite, estado, id_tipo } = req.body;

        const estadosValidos = ['Disponivel', 'Ocupado', 'Manutencao'];

        if (
            !Number.isInteger(numero) || numero < 1 || numero > 65535 ||
            !Number.isInteger(andar) || andar < 0 || andar > 255 ||
            typeof preco_noite !== 'number' || !Number.isFinite(preco_noite) || preco_noite < 0 ||
            !Number.isInteger(id_tipo) || id_tipo < 1 ||
            (estado !== undefined && !estadosValidos.includes(estado))
        ) {
            return res.status(400).json({
                erro: 'Dados inválidos. Verifica número, andar, preço, estado e id_tipo.'
            });
        }

        const [resultado] = await pool.query(
            `INSERT INTO Quartos
             (numero, andar, preco_noite, estado, id_tipo)
             VALUES (?, ?, ?, ?, ?)`,
            [numero, andar, preco_noite, estado || 'Disponivel', id_tipo]
        );

        res.status(201).json({
            mensagem: 'Quarto criado com sucesso!',
            id_quarto: resultado.insertId
        });
    } catch (erro) {
        console.error(erro);

        if (erro.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ erro: 'Esse número de quarto já existe.' });
        }

        if (erro.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ erro: 'O tipo de quarto indicado não existe.' });
        }

        res.status(500).json({ erro: 'Erro ao criar quarto.' });
    }
};
```

**Explicação simples:**

- `exports.criarQuarto` disponibiliza a função para ser utilizada nas rotas.
- `req.body` recebe os dados enviados pelo utilizador.
- `numero`, `andar`, `preco_noite`, `estado` e `id_tipo` representam os dados do quarto.
- `estadosValidos` define os estados permitidos para um quarto.
- `Number.isInteger()` verifica se um valor é um número inteiro.
- `typeof preco_noite !== 'number'` verifica se o preço é um número.
- `Number.isFinite()` verifica se o preço é um número válido e finito.
- As condições do `if` verificam se os dados enviados são válidos.
- `res.status(400)` devolve o código HTTP 400 quando existem dados inválidos.
- `INSERT INTO Quartos` insere um novo quarto na tabela.
- Os pontos de interrogação (`?`) são substituídos pelos valores enviados.
- `estado || 'Disponivel'` atribui o estado `Disponivel` quando não é indicado outro estado.
- `res.status(201)` indica que o quarto foi criado com sucesso.
- `resultado.insertId` devolve o ID atribuído ao novo quarto.
- `ER_DUP_ENTRY` indica que o número do quarto já existe e devolve o código HTTP 409.
- `ER_NO_REFERENCED_ROW_2` indica que o tipo de quarto indicado não existe e devolve o código HTTP 400.
- `catch` trata os restantes erros e devolve o código HTTP 500.

Esta operação permite registar novos quartos, verificando se os dados são válidos e se o tipo de quarto existe.

#### 10.2.4. Atualizar um quarto (PUT)

A função `atualizarQuarto` permite modificar os dados de um quarto que já existe na base de dados.

**Código utilizado:**

```javascript
exports.atualizarQuarto = async (req, res) => {
    try {
        const { numero, andar, preco_noite, estado, id_tipo } = req.body;

        const estadosValidos = ['Disponivel', 'Ocupado', 'Manutencao'];

        if (
            !Number.isInteger(numero) || numero < 1 || numero > 65535 ||
            !Number.isInteger(andar) || andar < 0 || andar > 255 ||
            typeof preco_noite !== 'number' || !Number.isFinite(preco_noite) || preco_noite < 0 ||
            !Number.isInteger(id_tipo) || id_tipo < 1 ||
            !estadosValidos.includes(estado)
        ) {
            return res.status(400).json({ erro: 'Dados inválidos.' });
        }

        const [resultado] = await pool.query(
            `UPDATE Quartos
             SET numero = ?, andar = ?, preco_noite = ?, estado = ?, id_tipo = ?
             WHERE id_quarto = ?`,
            [numero, andar, preco_noite, estado, id_tipo, req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ erro: 'Quarto não encontrado.' });
        }

        res.json({ mensagem: 'Quarto atualizado com sucesso!' });
    } catch (erro) {
        console.error(erro);

        if (erro.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ erro: 'Esse número de quarto já existe.' });
        }

        if (erro.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ erro: 'O tipo de quarto indicado não existe.' });
        }

        res.status(500).json({ erro: 'Erro ao atualizar quarto.' });
    }
};
```

**Explicação simples:**

- `exports.atualizarQuarto` disponibiliza a função para ser utilizada nas rotas.
- `req.body` recebe os novos dados do quarto.
- `estadosValidos` define os estados permitidos.
- O `if` verifica se o número, o andar, o preço, o estado e o ID do tipo de quarto são válidos.
- `UPDATE Quartos` indica que vamos atualizar um registo da tabela.
- `SET` define os novos valores dos campos.
- `WHERE id_quarto = ?` identifica qual é o quarto que queremos atualizar.
- `req.params.id` recebe o ID do quarto através do endereço do pedido.
- `affectedRows` verifica se algum registo foi atualizado.
- O código HTTP 404 indica que o quarto não foi encontrado.
- O erro `ER_DUP_ENTRY` indica que o número do quarto já existe.
- O erro `ER_NO_REFERENCED_ROW_2` indica que o tipo de quarto indicado não existe.
- `res.json()` envia uma mensagem de sucesso.
- `catch` trata os restantes erros e devolve o código HTTP 500.

Esta operação permite alterar os dados de um quarto através de um pedido PUT.

#### 10.2.5. Eliminar um quarto (DELETE)

A função `eliminarQuarto` permite eliminar um quarto da base de dados através do seu ID.

**Código utilizado:**

```javascript
exports.eliminarQuarto = async (req, res) => {
    try {
        const [resultado] = await pool.query(
            'DELETE FROM Quartos WHERE id_quarto = ?',
            [req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: 'Quarto não encontrado.'
            });
        }

        res.json({
            mensagem: 'Quarto eliminado com sucesso!'
        });

    } catch (erro) {
        console.error(erro);

        if (erro.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                erro: 'Não foi possível eliminar o quarto. Pode ter reservas associadas.'
            });
        }

        res.status(500).json({
            erro: 'Erro interno ao eliminar quarto.'
        });
    }
};
```

**Explicação simples:**

- `exports.eliminarQuarto` disponibiliza a função para ser utilizada nas rotas.
- `DELETE FROM Quartos` elimina um registo da tabela dos quartos.
- `WHERE id_quarto = ?` identifica o quarto que queremos eliminar.
- `req.params.id` recebe o ID enviado no endereço do pedido.
- `affectedRows` verifica se algum registo foi eliminado.
- O código HTTP 404 indica que o quarto não foi encontrado.
- `res.json()` envia uma mensagem a confirmar a eliminação.
- `catch` permite tratar possíveis erros.
- `ER_ROW_IS_REFERENCED_2` indica que existem reservas associadas ao quarto.
- O código HTTP 409 indica que existe um conflito e impede a eliminação.
- `res.status(500)` trata os restantes erros internos do servidor.

Esta operação permite eliminar quartos, protegendo a integridade da base de dados e impedindo a eliminação de quartos que tenham reservas associadas.

---

### 10.3. Controller das reservas

O ficheiro `reservasController.js` é responsável por gerir as reservas do hotel.

Este controller contém também funções auxiliares que permitem verificar datas, disponibilidade dos quartos e calcular o valor total das reservas.

#### 10.3.1. Definição dos estados das reservas

No início do ficheiro existe uma lista com os estados permitidos para as reservas.

**Código utilizado:**

```javascript
const estadosValidos = [
    'Pendente',
    'Confirmada',
    'Concluida',
    'Cancelada'
];
```

**Explicação simples:**

- `const` cria uma variável cujo valor não pode ser substituído por outro.
- `estadosValidos` é o nome da variável.
- A lista contém os quatro estados permitidos para uma reserva.
- Esta lista é utilizada nas validações para impedir a utilização de estados diferentes dos definidos.

#### 10.3.2. Verificar se as datas são válidas

A função `datasValidas` verifica se as datas de entrada e saída de uma reserva estão corretas.

**Código utilizado:**

```javascript
function datasValidas(entrada, saida) {
    return /^\d{4}-\d{2}-\d{2}$/.test(entrada || '') &&
           /^\d{4}-\d{2}-\d{2}$/.test(saida || '') &&
           entrada < saida &&
           !Number.isNaN(Date.parse(entrada)) &&
           !Number.isNaN(Date.parse(saida));
}
```

**Explicação simples:**

- `function datasValidas` cria uma função para verificar as datas.
- `entrada` representa a data de entrada.
- `saida` representa a data de saída.
- A expressão regular verifica se as datas seguem o formato `AAAA-MM-DD`.
- `entrada < saida` verifica se a entrada acontece antes da saída.
- `Date.parse()` verifica se a data pode ser interpretada como uma data válida.
- `Number.isNaN()` verifica se o resultado não é um valor inválido.
- `return` devolve `true` se todas as condições forem cumpridas ou `false` caso contrário.

Esta função ajuda a impedir reservas com datas incorretas.

#### 10.3.3. Verificar a disponibilidade do quarto

A função `verificarDisponibilidade` permite confirmar se um quarto está livre durante o período pretendido.

**Código utilizado:**

```javascript
async function verificarDisponibilidade(id_quarto, entrada, saida, id_reserva = 0) {
    const [reservas] = await pool.query(
        `SELECT id_reserva
         FROM Reservas
         WHERE id_quarto = ?
         AND id_reserva <> ?
         AND estado <> 'Cancelada'
         AND data_entrada < ?
         AND data_saida > ?`,
        [id_quarto, id_reserva, saida, entrada]
    );

    return reservas.length === 0;
}
```

**Explicação simples:**

- `async function verificarDisponibilidade` cria uma função assíncrona para verificar a disponibilidade.
- `id_quarto` identifica o quarto pretendido.
- `entrada` e `saida` representam as datas da reserva.
- `id_reserva = 0` define um valor inicial para o identificador da reserva.
- `pool.query()` executa uma consulta à base de dados.
- `SELECT id_reserva FROM Reservas` procura reservas existentes.
- `WHERE id_quarto = ?` procura reservas do mesmo quarto.
- `id_reserva <> ?` ignora a própria reserva quando estamos a atualizar uma reserva existente.
- `estado <> 'Cancelada'` ignora as reservas canceladas.
- As condições das datas verificam se existe sobreposição entre o período pretendido e outra reserva.
- `reservas.length === 0` verifica se não foram encontrados conflitos.
- `return` devolve `true` se o quarto estiver disponível e `false` se já existir uma reserva para essas datas.

Esta função impede que sejam criadas reservas incompatíveis para o mesmo quarto e período.

#### 10.3.4. Calcular o valor total da reserva

A função `calcularValor` calcula automaticamente o valor total de uma reserva com base no preço por noite do quarto e no número de noites.

**Código utilizado:**

```javascript
async function calcularValor(id_quarto, entrada, saida) {
    const [quartos] = await pool.query(
        'SELECT preco_noite FROM Quartos WHERE id_quarto = ?',
        [id_quarto]
    );

    if (quartos.length === 0) {
        return null;
    }

    const noites = (Date.parse(saida + 'T00:00:00Z') -
                    Date.parse(entrada + 'T00:00:00Z')) / 86400000;

    return Number((Number(quartos[0].preco_noite) * noites).toFixed(2));
}
```

**Explicação simples:**

- `async function calcularValor` cria uma função para calcular o valor da reserva.
- `id_quarto` identifica o quarto escolhido.
- `entrada` e `saida` representam as datas da reserva.
- `SELECT preco_noite FROM Quartos` consulta o preço por noite do quarto.
- `WHERE id_quarto = ?` identifica o quarto pretendido.
- `quartos.length === 0` verifica se o quarto não existe.
- `return null` indica que não foi encontrado um quarto.
- `Date.parse()` transforma as datas em valores que permitem calcular a diferença entre elas.
- A divisão por `86400000` transforma a diferença de milissegundos em dias.
- `noites` guarda o número de noites da reserva.
- `quartos[0].preco_noite` obtém o preço por noite do quarto.
- `toFixed(2)` limita o valor a duas casas decimais.
- `Number()` transforma o resultado novamente num número.

Esta função permite calcular automaticamente o preço total da reserva.

#### 10.3.5. Consultar todas as reservas (GET)

A função `listarReservas` permite consultar todas as reservas registadas na base de dados, apresentando também o nome do hóspede e o número do quarto.

**Código utilizado:**

```javascript
exports.listarReservas = async (req, res) => {
    try {
        const [reservas] = await pool.query(`
            SELECT r.*, h.nome AS nome_hospede,
                   q.numero AS numero_quarto
            FROM Reservas r
            JOIN Hospedes h ON r.id_hospede = h.id_hospede
            JOIN Quartos q ON r.id_quarto = q.id_quarto
            ORDER BY r.data_entrada
        `);

        res.json(reservas);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao consultar reservas.' });
    }
};
```

**Explicação simples:**

- `exports.listarReservas` disponibiliza a função para ser utilizada nas rotas.
- `pool.query()` executa uma consulta à base de dados.
- `SELECT r.*` consulta todos os campos da tabela das reservas.
- `h.nome AS nome_hospede` apresenta o nome do hóspede.
- `q.numero AS numero_quarto` apresenta o número do quarto.
- `FROM Reservas r` identifica a tabela das reservas.
- `JOIN Hospedes h` liga as reservas aos hóspedes.
- `JOIN Quartos q` liga as reservas aos quartos.
- As condições `ON` estabelecem as ligações através dos respetivos identificadores.
- `ORDER BY r.data_entrada` organiza as reservas pela data de entrada.
- `res.json(reservas)` envia os resultados em formato JSON.
- `catch` trata possíveis erros e devolve o código HTTP 500.

Esta operação permite consultar todas as reservas juntamente com algumas informações do hóspede e do quarto.

#### 10.3.6. Consultar uma reserva pelo ID (GET)

A função `obterReserva` permite consultar uma reserva específica através do seu identificador (ID).

**Código utilizado:**

```javascript
exports.obterReserva = async (req, res) => {
    try {
        const [reservas] = await pool.query(
            'SELECT * FROM Reservas WHERE id_reserva = ?',
            [req.params.id]
        );

        if (reservas.length === 0) {
            return res.status(404).json({ erro: 'Reserva não encontrada.' });
        }

        res.json(reservas[0]);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao consultar reserva.' });
    }
};
```

**Explicação simples:**

- `exports.obterReserva` disponibiliza a função para ser utilizada nas rotas.
- `pool.query()` executa uma consulta à base de dados.
- `SELECT * FROM Reservas` procura os dados na tabela das reservas.
- `WHERE id_reserva = ?` indica que queremos apenas a reserva com o ID especificado.
- `req.params.id` recebe o ID enviado no endereço do pedido.
- `reservas.length === 0` verifica se não foi encontrada nenhuma reserva.
- `res.status(404)` devolve o código HTTP 404 quando a reserva não existe.
- `res.json(reservas[0])` envia os dados da reserva encontrada em formato JSON.
- `catch` trata possíveis erros e devolve o código HTTP 500.

Esta operação permite consultar apenas uma reserva através do seu ID.

#### 10.3.7. Criar uma reserva (POST)

A função `criarReserva` permite registar uma nova reserva na base de dados.

**Código utilizado:**

```javascript
exports.criarReserva = async (req, res) => {
    try {
        const {
            id_hospede,
            id_quarto,
            data_entrada,
            data_saida,
            estado
        } = req.body;

        if (
            !Number.isInteger(id_hospede) || id_hospede < 1 ||
            !Number.isInteger(id_quarto) || id_quarto < 1 ||
            !datasValidas(data_entrada, data_saida) ||
            (estado !== undefined && !estadosValidos.includes(estado))
        ) {
            return res.status(400).json({ erro: 'Dados da reserva inválidos.' });
        }

        const estadoReserva = estado || 'Pendente';

        if (estadoReserva !== 'Cancelada') {
            const disponivel = await verificarDisponibilidade(
                id_quarto, data_entrada, data_saida
            );

            if (!disponivel) {
                return res.status(409).json({
                    erro: 'O quarto já tem uma reserva para essas datas.'
                });
            }
        }

        const valor = await calcularValor(
            id_quarto, data_entrada, data_saida
        );

        if (valor === null) {
            return res.status(404).json({ erro: 'Quarto não encontrado.' });
        }

        const [resultado] = await pool.query(
            `INSERT INTO Reservas
             (id_hospede, id_quarto, data_entrada, data_saida, estado, valor_total)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                id_hospede,
                id_quarto,
                data_entrada,
                data_saida,
                estadoReserva,
                valor
            ]
        );

        res.status(201).json({
            mensagem: 'Reserva criada com sucesso!',
            id_reserva: resultado.insertId,
            valor_total: valor
        });
    } catch (erro) {
        console.error(erro);

        if (erro.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({
                erro: 'O hóspede ou o quarto indicado não existe.'
            });
        }

        res.status(500).json({ erro: 'Erro ao criar reserva.' });
    }
};
```

**Explicação simples:**

- `exports.criarReserva` disponibiliza a função para ser utilizada nas rotas.
- `req.body` recebe os dados enviados pelo utilizador.
- `id_hospede` identifica o hóspede.
- `id_quarto` identifica o quarto pretendido.
- `data_entrada` e `data_saida` representam as datas da reserva.
- `estado` representa o estado da reserva.
- O primeiro `if` verifica se os identificadores são números inteiros positivos.
- `datasValidas()` verifica se as datas estão corretas.
- `estadosValidos.includes(estado)` verifica se o estado pertence à lista de estados permitidos.
- `res.status(400)` devolve o código HTTP 400 quando os dados são inválidos.
- `estado || 'Pendente'` define o estado como `Pendente` quando não é indicado outro.
- `verificarDisponibilidade()` confirma se o quarto está livre nas datas escolhidas.
- Se o quarto já estiver reservado, o código HTTP 409 indica que existe um conflito.
- `calcularValor()` calcula automaticamente o valor total da reserva.
- Se o quarto não existir, o sistema devolve o código HTTP 404.
- `INSERT INTO Reservas` insere a nova reserva na tabela.
- `resultado.insertId` devolve o ID atribuído à reserva.
- `res.status(201)` indica que a reserva foi criada com sucesso.
- `valor_total` apresenta o valor calculado para a reserva.
- `ER_NO_REFERENCED_ROW_2` indica que o hóspede ou o quarto indicado não existe.
- `catch` trata os restantes erros e devolve o código HTTP 500.

Esta operação permite criar reservas, verificando os dados, as datas e a disponibilidade dos quartos, além de calcular automaticamente o valor total.

#### 10.3.8. Atualizar uma reserva (PUT)

A função `atualizarReserva` permite modificar os dados de uma reserva existente na base de dados.

**Código utilizado:**

```javascript
exports.atualizarReserva = async (req, res) => {
    try {
        const {
            id_hospede,
            id_quarto,
            data_entrada,
            data_saida,
            estado
        } = req.body;

        if (
            !Number.isInteger(id_hospede) || id_hospede < 1 ||
            !Number.isInteger(id_quarto) || id_quarto < 1 ||
            !datasValidas(data_entrada, data_saida) ||
            !estadosValidos.includes(estado)
        ) {
            return res.status(400).json({ erro: 'Dados da reserva inválidos.' });
        }

        const [existente] = await pool.query(
            'SELECT id_reserva FROM Reservas WHERE id_reserva = ?',
            [req.params.id]
        );

        if (existente.length === 0) {
            return res.status(404).json({ erro: 'Reserva não encontrada.' });
        }

        if (estado !== 'Cancelada') {
            const disponivel = await verificarDisponibilidade(
                id_quarto,
                data_entrada,
                data_saida,
                Number(req.params.id)
            );

            if (!disponivel) {
                return res.status(409).json({
                    erro: 'O quarto já tem uma reserva para essas datas.'
                });
            }
        }

        const valor = await calcularValor(
            id_quarto, data_entrada, data_saida
        );

        if (valor === null) {
            return res.status(404).json({ erro: 'Quarto não encontrado.' });
        }

        const [resultado] = await pool.query(
            `UPDATE Reservas
             SET id_hospede = ?, id_quarto = ?, data_entrada = ?,
                 data_saida = ?, estado = ?, valor_total = ?
             WHERE id_reserva = ?`,
            [
                id_hospede,
                id_quarto,
                data_entrada,
                data_saida,
                estado,
                valor,
                req.params.id
            ]
        );

        res.json({
            mensagem: 'Reserva atualizada com sucesso!',
            valor_total: valor
        });
    } catch (erro) {
        console.error(erro);

        if (erro.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({
                erro: 'O hóspede ou o quarto indicado não existe.'
            });
        }

        res.status(500).json({ erro: 'Erro ao atualizar reserva.' });
    }
};
```

**Explicação simples:**

- `exports.atualizarReserva` disponibiliza a função para ser utilizada nas rotas.
- `req.body` recebe os novos dados da reserva.
- O primeiro `if` verifica se os identificadores, as datas e o estado são válidos.
- `SELECT id_reserva FROM Reservas` verifica se a reserva existe.
- `WHERE id_reserva = ?` procura a reserva através do seu ID.
- `req.params.id` recebe o ID enviado no endereço do pedido.
- `existente.length === 0` verifica se a reserva não foi encontrada.
- O código HTTP 404 indica que a reserva não existe.
- `estado !== 'Cancelada'` verifica se a reserva não está cancelada.
- `verificarDisponibilidade()` confirma se o quarto está disponível para as novas datas.
- `Number(req.params.id)` converte o ID da reserva num número para ser utilizado na verificação.
- Se existir outra reserva para o mesmo período, o sistema devolve o código HTTP 409.
- `calcularValor()` volta a calcular o valor total com base nas novas datas e no preço do quarto.
- `UPDATE Reservas` indica que vamos atualizar um registo da tabela.
- `SET` define os novos valores dos campos da reserva.
- `WHERE id_reserva = ?` identifica qual é a reserva que queremos atualizar.
- `res.json()` envia uma mensagem de sucesso e o novo valor total.
- `ER_NO_REFERENCED_ROW_2` indica que o hóspede ou o quarto indicado não existe.
- `catch` trata os restantes erros e devolve o código HTTP 500.

Esta operação permite alterar uma reserva, voltando a verificar a disponibilidade do quarto e a calcular o valor total.

#### 10.3.9. Eliminar uma reserva (DELETE)

A função `eliminarReserva` permite eliminar uma reserva da base de dados através do seu ID.

**Código utilizado:**

```javascript
exports.eliminarReserva = async (req, res) => {
    try {
        const [resultado] = await pool.query(
            'DELETE FROM Reservas WHERE id_reserva = ?',
            [req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ erro: 'Reserva não encontrada.' });
        }

        res.json({ mensagem: 'Reserva eliminada com sucesso!' });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao eliminar reserva.' });
    }
};
```

**Explicação simples:**

- `exports.eliminarReserva` disponibiliza a função para ser utilizada nas rotas.
- `DELETE FROM Reservas` elimina um registo da tabela das reservas.
- `WHERE id_reserva = ?` identifica a reserva que queremos eliminar.
- `req.params.id` recebe o ID enviado no endereço do pedido.
- `affectedRows` verifica se algum registo foi eliminado.
- O código HTTP 404 indica que a reserva não foi encontrada.
- `res.json()` envia uma mensagem a confirmar a eliminação.
- `catch` trata possíveis erros e devolve o código HTTP 500.

Esta operação permite eliminar uma reserva através de um pedido DELETE.

### 10.4. Resumo dos Controllers

Os controllers são responsáveis por executar a lógica da API e comunicar com a base de dados MySQL.

Cada controller gere um recurso diferente:

- `hospedesController.js` — gere os hóspedes.
- `tiposQuartoController.js` — gere os tipos de quarto.
- `quartosController.js` — gere os quartos.
- `reservasController.js` — gere as reservas.

Todos estes controllers permitem executar operações CRUD, utilizando os métodos GET, POST, PUT e DELETE.

Além disso, incluem validações e tratamento de erros para proteger os dados e garantir o correto funcionamento do sistema.

## 11. Explicação dos ficheiros Routes

As routes são responsáveis por definir os endereços da API e indicar qual é a função do controller que deve ser executada quando recebe um pedido.

Cada recurso tem o seu próprio ficheiro de rotas. Estes ficheiros utilizam o Express para definir os métodos HTTP GET, POST, PUT e DELETE.

### 11.1. Rotas dos hóspedes

O ficheiro `hospedes.js`, localizado na pasta `routes`, é responsável por definir os endereços utilizados para gerir os hóspedes.

**Código utilizado:**

```javascript
const express = require('express');
const router = express.Router();

const hospedesController = require('../controllers/hospedesController');

router.get('/', hospedesController.listarHospedes);
router.get('/:id', hospedesController.obterHospede);
router.post('/', hospedesController.criarHospede);
router.put('/:id', hospedesController.atualizarHospede);
router.delete('/:id', hospedesController.eliminarHospede);

module.exports = router;
```

**Explicação simples:**

- `const express = require('express')` importa a biblioteca Express, utilizada para criar a API.
- `const router = express.Router()` cria um router, que permite organizar os endereços da API.
- `require('../controllers/hospedesController')` importa o controller responsável pela gestão dos hóspedes.
- `router.get('/')` define o pedido GET para consultar todos os hóspedes.
- `hospedesController.listarHospedes` indica a função do controller que será executada.
- `router.get('/:id')` define o pedido GET para consultar um hóspede através do seu ID.
- `hospedesController.obterHospede` executa a função responsável por consultar um hóspede específico.
- `router.post('/')` define o pedido POST para criar um novo hóspede.
- `hospedesController.criarHospede` executa a função responsável pela criação.
- `router.put('/:id')` define o pedido PUT para atualizar um hóspede através do seu ID.
- `hospedesController.atualizarHospede` executa a função responsável pela atualização.
- `router.delete('/:id')` define o pedido DELETE para eliminar um hóspede através do seu ID.
- `hospedesController.eliminarHospede` executa a função responsável pela eliminação.
- `module.exports = router` exporta as rotas para que possam ser utilizadas no ficheiro principal da aplicação.

Desta forma, este ficheiro liga os endereços dos hóspedes às funções correspondentes do `hospedesController.js`.

### 11.2. Rotas dos tipos de quarto

O ficheiro `tiposQuarto.js`, localizado na pasta `routes`, é responsável por definir os endereços utilizados para gerir os tipos de quarto.

**Código utilizado:**

```javascript
const express = require('express');
const router = express.Router();

const tiposController = require('../controllers/tiposQuartoController');

router.get('/', tiposController.listarTipos);
router.get('/:id', tiposController.obterTipo);
router.post('/', tiposController.criarTipo);
router.put('/:id', tiposController.atualizarTipo);
router.delete('/:id', tiposController.eliminarTipo);

module.exports = router;
```

**Explicação simples:**

- `const express = require('express')` importa a biblioteca Express.
- `const router = express.Router()` cria um router para organizar as rotas dos tipos de quarto.
- `require('../controllers/tiposQuartoController')` importa o controller responsável pela gestão dos tipos de quarto.
- `router.get('/')` define o pedido GET para consultar todos os tipos de quarto.
- `tiposController.listarTipos` executa a função que apresenta todos os tipos de quarto.
- `router.get('/:id')` define o pedido GET para consultar um tipo de quarto através do seu ID.
- `tiposController.obterTipo` executa a função que consulta um tipo específico.
- `router.post('/')` define o pedido POST para criar um novo tipo de quarto.
- `tiposController.criarTipo` executa a função responsável pela criação.
- `router.put('/:id')` define o pedido PUT para atualizar um tipo de quarto através do seu ID.
- `tiposController.atualizarTipo` executa a função responsável pela atualização.
- `router.delete('/:id')` define o pedido DELETE para eliminar um tipo de quarto através do seu ID.
- `tiposController.eliminarTipo` executa a função responsável pela eliminação.
- `module.exports = router` exporta as rotas para serem utilizadas na aplicação.

Desta forma, este ficheiro liga os endereços dos tipos de quarto às funções correspondentes do `tiposQuartoController.js`.

### 11.3. Rotas dos quartos

O ficheiro `quartos.js`, localizado na pasta `routes`, é responsável por definir os endereços utilizados para gerir os quartos do hotel.

**Código utilizado:**

```javascript
const express = require('express');
const router = express.Router();

const quartosController = require('../controllers/quartosController');

router.get('/', quartosController.listarQuartos);
router.get('/:id', quartosController.obterQuarto);
router.post('/', quartosController.criarQuarto);
router.put('/:id', quartosController.atualizarQuarto);
router.delete('/:id', quartosController.eliminarQuarto);

module.exports = router;
```

**Explicação simples:**

- `const express = require('express')` importa a biblioteca Express.
- `const router = express.Router()` cria um router para organizar as rotas dos quartos.
- `require('../controllers/quartosController')` importa o controller responsável pela gestão dos quartos.
- `router.get('/')` define o pedido GET para consultar todos os quartos.
- `quartosController.listarQuartos` executa a função que apresenta todos os quartos.
- `router.get('/:id')` define o pedido GET para consultar um quarto através do seu ID.
- `quartosController.obterQuarto` executa a função que consulta um quarto específico.
- `router.post('/')` define o pedido POST para criar um novo quarto.
- `quartosController.criarQuarto` executa a função responsável pela criação.
- `router.put('/:id')` define o pedido PUT para atualizar um quarto através do seu ID.
- `quartosController.atualizarQuarto` executa a função responsável pela atualização.
- `router.delete('/:id')` define o pedido DELETE para eliminar um quarto através do seu ID.
- `quartosController.eliminarQuarto` executa a função responsável pela eliminação.
- `module.exports = router` exporta as rotas para serem utilizadas na aplicação.

Desta forma, este ficheiro liga os endereços dos quartos às funções correspondentes do `quartosController.js`.

### 11.4. Rotas das reservas

O ficheiro `reservas.js`, localizado na pasta `routes`, é responsável por definir os endereços utilizados para gerir as reservas do hotel.

**Código utilizado:**

```javascript
const express = require('express');
const router = express.Router();

const reservasController = require('../controllers/reservasController');

router.get('/', reservasController.listarReservas);
router.get('/:id', reservasController.obterReserva);
router.post('/', reservasController.criarReserva);
router.put('/:id', reservasController.atualizarReserva);
router.delete('/:id', reservasController.eliminarReserva);

module.exports = router;
```

**Explicação simples:**

- `const express = require('express')` importa a biblioteca Express.
- `const router = express.Router()` cria um router para organizar as rotas das reservas.
- `require('../controllers/reservasController')` importa o controller responsável pela gestão das reservas.
- `router.get('/')` define o pedido GET para consultar todas as reservas.
- `reservasController.listarReservas` executa a função que apresenta todas as reservas.
- `router.get('/:id')` define o pedido GET para consultar uma reserva através do seu ID.
- `reservasController.obterReserva` executa a função que consulta uma reserva específica.
- `router.post('/')` define o pedido POST para criar uma nova reserva.
- `reservasController.criarReserva` executa a função responsável pela criação.
- `router.put('/:id')` define o pedido PUT para atualizar uma reserva através do seu ID.
- `reservasController.atualizarReserva` executa a função responsável pela atualização.
- `router.delete('/:id')` define o pedido DELETE para eliminar uma reserva através do seu ID.
- `reservasController.eliminarReserva` executa a função responsável pela eliminação.
- `module.exports = router` exporta as rotas para serem utilizadas na aplicação.

Desta forma, este ficheiro liga os endereços das reservas às funções correspondentes do `reservasController.js`.

### 11.5. Resumo das Routes

Os ficheiros de rotas permitem organizar os endereços da API e encaminhar cada pedido para a função correta do respetivo controller.

O projeto possui quatro ficheiros de rotas:

- `hospedes.js` — gere os endereços dos hóspedes.
- `tiposQuarto.js` — gere os endereços dos tipos de quarto.
- `quartos.js` — gere os endereços dos quartos.
- `reservas.js` — gere os endereços das reservas.

Todos utilizam os métodos HTTP GET, POST, PUT e DELETE.

A separação entre routes e controllers permite manter o código organizado: as routes recebem e encaminham os pedidos, enquanto os controllers executam as operações e comunicam com a base de dados.

## 12. Explicação do ficheiro principal (app.js)

O ficheiro `app.js` é o ficheiro principal da aplicação. É responsável por configurar o servidor, importar as rotas, disponibilizar a documentação Swagger e testar a ligação à base de dados.

### 12.1. Importação das bibliotecas e ficheiros

**Código utilizado:**

```javascript
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const YAML = require('yaml');
const swaggerUi = require('swagger-ui-express');

const pool = require('./config/database');

const hospedesRoutes = require('./routes/hospedes');
const tiposQuartoRoutes = require('./routes/tiposQuarto');
const quartosRoutes = require('./routes/quartos');
const reservasRoutes = require('./routes/reservas');
```

**Explicação simples:**

- `require('dotenv').config()` carrega as configurações guardadas no ficheiro `.env`.
- `express` importa a biblioteca utilizada para criar o servidor e as rotas.
- `cors` permite configurar o acesso à API a partir de outras origens.
- `path` permite trabalhar com caminhos de ficheiros e pastas.
- `fs` permite ler ficheiros existentes no projeto.
- `YAML` permite interpretar o conteúdo do ficheiro `openapi.yaml`.
- `swaggerUi` permite apresentar a documentação da API através do Swagger.
- `pool` importa a ligação à base de dados MySQL.
- `hospedesRoutes` importa as rotas dos hóspedes.
- `tiposQuartoRoutes` importa as rotas dos tipos de quarto.
- `quartosRoutes` importa as rotas dos quartos.
- `reservasRoutes` importa as rotas das reservas.

### 12.2. Criar e configurar a aplicação

**Código utilizado:**

```javascript
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
```

**Explicação simples:**

- `express()` cria a aplicação Express.
- `app` representa a aplicação que vai funcionar como servidor.
- `app.use(cors())` ativa o middleware CORS.
- `app.use(express.json())` permite que a aplicação receba e interprete dados enviados em formato JSON.

Os middlewares são funções que são executadas durante o processamento dos pedidos recebidos pela API.

### 12.3. Configuração da documentação Swagger

**Código utilizado:**

```javascript
const caminhoSwagger = path.join(__dirname, 'openapi.yaml');

const swaggerDocument = YAML.parse(
    fs.readFileSync(caminhoSwagger, 'utf8')
);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
```

**Explicação simples:**

- `path.join()` constrói o caminho até ao ficheiro `openapi.yaml`.
- `__dirname` representa a pasta onde se encontra o ficheiro `app.js`.
- `fs.readFileSync()` lê o conteúdo do ficheiro de documentação.
- `'utf8'` indica a codificação utilizada para ler o ficheiro.
- `YAML.parse()` interpreta o conteúdo YAML e transforma-o num objeto JavaScript.
- `app.use('/api-docs', ...)` disponibiliza a documentação através do endereço `/api-docs`.
- `swaggerUi.serve` disponibiliza os ficheiros necessários para apresentar a interface Swagger.
- `swaggerUi.setup(swaggerDocument)` apresenta a documentação da API.

A documentação pode ser consultada através do endereço `http://localhost:3001/api-docs`.

### 12.4. Registo das rotas da API

**Código utilizado:**

```javascript
app.use('/api/hospedes', hospedesRoutes);
app.use('/api/tipos-quarto', tiposQuartoRoutes);
app.use('/api/quartos', quartosRoutes);
app.use('/api/reservas', reservasRoutes);
```

**Explicação simples:**

- `app.use()` permite associar um conjunto de rotas a um endereço da API.
- `/api/hospedes` disponibiliza as rotas dos hóspedes.
- `/api/tipos-quarto` disponibiliza as rotas dos tipos de quarto.
- `/api/quartos` disponibiliza as rotas dos quartos.
- `/api/reservas` disponibiliza as rotas das reservas.
- O segundo argumento indica o ficheiro de rotas que deve tratar os pedidos recebidos.

Desta forma, o ficheiro principal liga as rotas à aplicação Express.

### 12.5. Rota inicial

**Código utilizado:**

```javascript
app.get('/', (req, res) => {
    res.json({
        mensagem: 'API do Sistema de Gestão de Hotel a funcionar!'
    });
});
```

**Explicação simples:**

- `app.get('/')` define uma rota GET para o endereço inicial da API.
- `req` representa o pedido recebido.
- `res` representa a resposta enviada.
- `res.json()` envia uma mensagem em formato JSON a indicar que a API está a funcionar.

Esta rota permite verificar se o servidor está ativo.

### 12.6. Testar a ligação à base de dados

**Código utilizado:**

```javascript
app.get('/teste-bd', async (req, res) => {
    try {
        const [resultado] = await pool.query(
            'SELECT DATABASE() AS base_de_dados'
        );

        res.json({
            mensagem: 'Ligação ao MySQL realizada com sucesso!',
            base_de_dados: resultado[0].base_de_dados
        });
    } catch (erro) {
        console.error('Erro na ligação à base de dados:', erro);

        res.status(500).json({
            erro: 'Não foi possível ligar à base de dados.'
        });
    }
});
```

**Explicação simples:**

- `app.get('/teste-bd')` cria uma rota para testar a ligação à base de dados.
- `async` permite executar uma operação assíncrona.
- `try` tenta executar a consulta ao MySQL.
- `pool.query()` executa o comando SQL.
- `SELECT DATABASE()` identifica a base de dados que está a ser utilizada.
- `AS base_de_dados` atribui um nome ao resultado da consulta.
- `res.json()` envia uma mensagem de sucesso e o nome da base de dados.
- `catch` trata possíveis erros.
- `console.error()` apresenta os detalhes do erro na consola.
- `res.status(500)` devolve o código HTTP 500 quando não é possível estabelecer a ligação.

Esta rota permite confirmar se a API consegue comunicar corretamente com a base de dados MySQL.

### 12.7. Rota de teste do Swagger

**Código utilizado:**

```javascript
app.get('/teste-swagger', (req, res) => {
    res.json({
        mensagem: 'A rota de teste está a funcionar!'
    });
});
```

**Explicação simples:**

- `app.get('/teste-swagger')` cria uma rota GET para testar o funcionamento de uma rota adicional.
- `req` representa o pedido recebido.
- `res` representa a resposta enviada.
- `res.json()` devolve uma mensagem em formato JSON a confirmar que a rota está a funcionar.

Esta rota permite testar uma resposta simples da API.

### 12.8. Iniciar o servidor

**Código utilizado:**

```javascript
const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
    console.log(`SERVIDOR ATIVO EM http://localhost:${PORT}`);
    console.log(`DOCUMENTAÇÃO SWAGGER EM http://localhost:${PORT}/api-docs`);
});

server.on('error', (erro) => {
    console.error('Erro ao iniciar o servidor:', erro);
});
```

**Explicação simples:**

- `process.env.PORT` procura a porta definida nas variáveis de ambiente.
- `|| 3000` define a porta 3000 como valor alternativo caso não exista uma porta configurada.
- `app.listen()` inicia o servidor e coloca a aplicação à espera de pedidos.
- `PORT` representa a porta utilizada pelo servidor.
- `console.log()` apresenta mensagens na consola quando o servidor inicia.
- `server.on('error', ...)` permite identificar erros durante o arranque do servidor.
- `console.error()` apresenta os detalhes do erro na consola.

Esta parte permite iniciar a API e disponibilizá-la para receber pedidos HTTP.

### 12.9. Resumo do ficheiro app.js

O ficheiro `app.js` é responsável por reunir todos os componentes principais do projeto.

Permite iniciar o servidor Express, configurar os middlewares, importar as rotas, disponibilizar a documentação Swagger e testar a ligação à base de dados MySQL.

Desta forma, funciona como o ponto central da aplicação, garantindo a comunicação entre as rotas, os controllers e a base de dados.

## 13. Explicação da ligação à base de dados (database.js)

O ficheiro `database.js`, localizado na pasta `config`, é responsável por configurar e estabelecer a ligação entre a aplicação Node.js e a base de dados MySQL.

### 13.1. Importação das bibliotecas

**Código utilizado:**

```javascript
const mysql = require('mysql2/promise');
require('dotenv').config();
```

**Explicação simples:**

- `require('mysql2/promise')` importa a biblioteca MySQL2, que permite comunicar com a base de dados MySQL através de operações assíncronas.
- `mysql` representa a biblioteca importada.
- `require('dotenv').config()` carrega as configurações guardadas no ficheiro `.env`.

Estas bibliotecas permitem à aplicação estabelecer a ligação à base de dados e utilizar as respetivas configurações.

### 13.2. Configuração da ligação à base de dados

**Código utilizado:**

```javascript
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT),
    allowPublicKeyRetrieval: true,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});
```

**Explicação simples:**

- `mysql.createPool()` cria um conjunto de ligações à base de dados, chamado *connection pool*.
- `host` indica o endereço do servidor MySQL.
- `user` indica o utilizador utilizado para aceder à base de dados.
- `password` recebe a palavra-passe através das variáveis de ambiente.
- `database` indica o nome da base de dados utilizada pelo projeto.
- `port` indica a porta de comunicação com o MySQL.
- `Number()` transforma o valor da porta num número.
- `allowPublicKeyRetrieval: true` permite a recuperação da chave pública durante a autenticação MySQL, quando necessária.
- `waitForConnections: true` permite que os pedidos aguardem por uma ligação disponível.
- `connectionLimit: 10` define o máximo de 10 ligações simultâneas no conjunto de ligações.
- `queueLimit: 0` indica que não existe um limite definido para os pedidos que aguardam por uma ligação.

O *connection pool* permite gerir as ligações à base de dados de forma organizada, evitando criar uma nova ligação para cada consulta.

### 13.3. Exportar a ligação

**Código utilizado:**

```javascript
module.exports = pool;
```

**Explicação simples:**

- `module.exports` permite disponibilizar uma variável ou função para outros ficheiros do projeto.
- `pool` representa o conjunto de ligações criado anteriormente.
- Desta forma, os controllers podem importar o `pool` e utilizá-lo para executar consultas SQL.

Esta instrução permite que os diferentes controllers comuniquem com a mesma configuração de ligação à base de dados.

### 13.4. Resumo do ficheiro database.js

O ficheiro `database.js` é responsável por configurar a ligação entre a aplicação Node.js e o MySQL.

Utiliza a biblioteca MySQL2 para criar um conjunto de ligações, obtém as configurações através do ficheiro `.env` e disponibiliza o `pool` aos restantes ficheiros do projeto.

Desta forma, os controllers conseguem consultar, criar, atualizar e eliminar dados na base de dados.

## 14. Explicação do ficheiro docker-compose.yml

O ficheiro `docker-compose.yml` é responsável por configurar e executar os serviços necessários ao funcionamento do projeto através do Docker Compose.

Neste projeto são utilizados dois serviços: MySQL, para executar a base de dados, e API, para executar a aplicação Node.js.

### 14.1. Definição dos serviços

**Código utilizado:**

```yaml
services:
  mysql:
```

**Explicação simples:**

- `services` identifica os serviços que vão ser executados pelo Docker Compose.
- `mysql` define o primeiro serviço, responsável pela base de dados.

### 14.2. Configuração do contentor MySQL

**Código utilizado:**

```yaml
mysql:
  image: mysql:8.4
  container_name: hotel-mysql
  restart: always
  environment:
    MYSQL_ROOT_PASSWORD: ${DB_PASSWORD}
    MYSQL_DATABASE: gestao_hotel
  ports:
    - "3307:3306"
  volumes:
    - mysql_data:/var/lib/mysql
    - ./gestao_hotel_mysql_8_4.sql:/docker-entrypoint-initdb.d/init.sql:ro
```

**Explicação simples:**

- `image: mysql:8.4` indica a imagem MySQL utilizada para criar o contentor.
- `container_name: hotel-mysql` define o nome do contentor.
- `restart: always` indica que o Docker deve tentar reiniciar o contentor automaticamente se este parar.
- `environment` define as variáveis de ambiente utilizadas pelo MySQL.
- `MYSQL_ROOT_PASSWORD` define a palavra-passe do utilizador root, obtida através da variável `DB_PASSWORD`.
- `MYSQL_DATABASE` indica o nome da base de dados a criar: `gestao_hotel`.
- `ports` define a ligação entre a porta 3307 do computador e a porta 3306 do contentor.
- `mysql_data:/var/lib/mysql` guarda os dados da base de dados num volume Docker, permitindo conservá-los quando o contentor é parado ou recriado.
- `./gestao_hotel_mysql_8_4.sql` identifica o ficheiro SQL do projeto.
- `/docker-entrypoint-initdb.d/init.sql` é o caminho onde o ficheiro SQL é disponibilizado dentro do contentor para a inicialização da base de dados.
- `:ro` indica que o ficheiro é disponibilizado apenas para leitura.

Este serviço permite executar o MySQL num contentor independente e inicializar a base de dados com o ficheiro SQL do projeto.

### 14.3. Configuração do contentor da API

**Código utilizado:**

```yaml
api:
  build: .
  container_name: hotel-api
  restart: always
  ports:
    - "3001:3000"
  environment:
    DB_HOST: mysql
    DB_USER: root
    DB_PASSWORD: ${DB_PASSWORD}
    DB_NAME: gestao_hotel
    DB_PORT: 3306
    PORT: 3000
  depends_on:
    - mysql
```

**Explicação simples:**

- `api` define o serviço responsável por executar a aplicação Node.js.
- `build: .` indica que o Docker deve construir a imagem utilizando o `Dockerfile` existente na pasta do projeto.
- `container_name: hotel-api` define o nome do contentor da API.
- `restart: always` permite reiniciar automaticamente o contentor se este parar.
- `ports` estabelece a ligação entre a porta 3001 do computador e a porta 3000 do contentor.
- `environment` define as configurações necessárias para a aplicação comunicar com a base de dados.
- `DB_HOST: mysql` indica que a API deve procurar o serviço MySQL através do nome `mysql`.
- `DB_USER: root` indica o utilizador utilizado para aceder à base de dados.
- `DB_PASSWORD` recebe a palavra-passe através da variável de ambiente `DB_PASSWORD`.
- `DB_NAME: gestao_hotel` indica o nome da base de dados utilizada.
- `DB_PORT: 3306` indica a porta interna do serviço MySQL.
- `PORT: 3000` define a porta em que a API funciona dentro do contentor.
- `depends_on` indica que o serviço da API depende do serviço MySQL.

Este serviço permite executar a API Node.js num contentor Docker e estabelecer a comunicação com a base de dados.

### 14.4. Configuração do volume Docker

**Código utilizado:**

```yaml
volumes:
  mysql_data:
```

**Explicação simples:**

- `volumes` define os volumes utilizados pelo Docker Compose.
- `mysql_data` identifica o volume criado para guardar os dados da base de dados.

Este volume permite conservar os dados do MySQL mesmo quando os contentores são parados ou recriados.

### 14.5. Resumo do ficheiro docker-compose.yml

O ficheiro `docker-compose.yml` permite executar os dois serviços principais do projeto: MySQL e Node.js.

Cada serviço funciona num contentor independente, mas ambos conseguem comunicar através da rede criada pelo Docker Compose.

O MySQL utiliza um volume para conservar os dados, enquanto a API utiliza as configurações definidas nas variáveis de ambiente para estabelecer a ligação à base de dados.

Desta forma, o Docker Compose facilita a execução conjunta dos serviços necessários ao funcionamento do Sistema de Gestão de Hotel.

## 15. Explicação do ficheiro Dockerfile

O ficheiro `Dockerfile` define os passos necessários para criar uma imagem Docker que permite executar a aplicação Node.js num contentor.

Neste projeto, é utilizado para preparar o ambiente da API e instalar as dependências necessárias ao seu funcionamento.

### 15.1. Código utilizado

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --omit=dev

COPY . .

EXPOSE 3000

CMD ["node", "app.js"]
```

### 15.2. Explicação de cada instrução

**`FROM node:22-alpine`**

Define a imagem base utilizada para construir o contentor. Neste caso, utiliza Node.js 22 com Alpine Linux, uma versão mais leve do sistema operativo Linux.

**`WORKDIR /app`**

Define a pasta `/app` como diretório de trabalho dentro do contentor. Os comandos seguintes são executados a partir desta pasta.

**`COPY package*.json ./`**

Copia os ficheiros `package.json` e `package-lock.json` do projeto para dentro do contentor.

Estes ficheiros contêm informações sobre as dependências da aplicação.

**`RUN npm install --omit=dev`**

Executa a instalação das dependências necessárias para a aplicação funcionar.

A opção `--omit=dev` evita instalar as dependências utilizadas apenas durante o desenvolvimento.

**`COPY . .`**

Copia os restantes ficheiros do projeto para dentro da pasta de trabalho do contentor.

**`EXPOSE 3000`**

Indica que a aplicação utiliza a porta 3000 dentro do contentor.

**`CMD ["node", "app.js"]`**

Define o comando executado quando o contentor é iniciado. Neste caso, executa o ficheiro `app.js` através do Node.js, iniciando a API.

### 15.3. Resumo do Dockerfile

O `Dockerfile` permite criar uma imagem da aplicação Node.js com o ambiente e as dependências necessárias.

Esta imagem é utilizada pelo Docker Compose para executar a API no contentor `hotel-api`.

Desta forma, a aplicação pode ser executada num ambiente Docker sem depender diretamente da instalação local do Node.js no computador onde é executada.

## 16. Explicação do ficheiro .dockerignore

O ficheiro `.dockerignore` indica ao Docker quais os ficheiros e pastas que não devem ser enviados para o processo de construção da imagem.

No nosso projeto, este ficheiro permite evitar a cópia de ficheiros desnecessários ou que contêm informação privada.

### 16.1. Código utilizado

```text
node_modules
.env
.git
.gitignore
npm-debug.log
```

### 16.2. Explicação de cada linha

- `node_modules`: impede que a pasta com as dependências instaladas no computador seja copiada para a imagem. As dependências são instaladas novamente durante a construção através do comando `npm install`.
- `.env`: impede que o ficheiro com as variáveis de ambiente e a palavra-passe da base de dados seja incluído na imagem Docker.
- `.git`: impede a cópia dos ficheiros internos utilizados pelo Git para controlar as versões do projeto.
- `.gitignore`: impede a cópia do ficheiro que define os elementos ignorados pelo Git.
- `npm-debug.log`: impede a cópia de ficheiros de registo que podem ser criados quando ocorrem erros no npm.

### 16.3. Importância do ficheiro .dockerignore

O ficheiro `.dockerignore` ajuda a reduzir a quantidade de ficheiros enviados durante a construção da imagem Docker.

Também contribui para proteger informação privada, evitando que o ficheiro `.env` seja incluído na imagem.

Desta forma, apenas os ficheiros necessários são utilizados na construção da imagem da API.

## 17. Explicação do ficheiro openapi.yaml

O ficheiro `openapi.yaml` contém a documentação da API do Sistema de Gestão de Hotel, utilizando a especificação OpenAPI 3.0.3.

Este ficheiro descreve os recursos disponíveis, os métodos HTTP, os parâmetros e os formatos dos dados enviados nas operações.

A documentação é apresentada através do Swagger UI, permitindo consultar e testar os endpoints da API.

### 17.1. Versão e informação da API

**Código utilizado:**

```yaml
openapi: 3.0.3

info:
  title: Sistema de Gestão de Hotel
  description: API REST para gerir hóspedes, tipos de quarto, quartos e reservas.
  version: 1.0.0
```

**Explicação simples:**

- `openapi: 3.0.3` indica a versão da especificação OpenAPI utilizada.
- `info` contém as informações gerais da API.
- `title` define o nome da API.
- `description` apresenta uma breve descrição das funcionalidades.
- `version` indica a versão da API, neste caso 1.0.0.

### 17.2. Endereço do servidor

**Código utilizado:**

```yaml
servers:
  - url: http://localhost:3001
    description: Servidor local
```

**Explicação simples:**

- `servers` identifica os servidores onde a API pode ser executada.
- `url` indica o endereço utilizado para aceder à API.
- `localhost:3001` corresponde ao endereço local e à porta utilizada no computador.
- `description` identifica o servidor como sendo local.

### 17.3. Definição dos endpoints

A secção `paths` descreve os caminhos disponíveis na API e as operações que podem ser realizadas em cada um.

**Exemplo:**

```yaml
paths:
  /api/hospedes:
    get:
      summary: Listar todos os hóspedes
      responses:
        '200':
          description: Lista de hóspedes
```

**Explicação simples:**

- `paths` contém os diferentes endpoints da API.
- `/api/hospedes` identifica o recurso dos hóspedes.
- `get` indica que o pedido permite consultar os hóspedes.
- `summary` apresenta uma descrição da operação.
- `responses` define as respostas possíveis.
- `200` representa uma resposta HTTP de sucesso.
- `description` explica o significado da resposta.

O ficheiro utiliza a mesma estrutura para os restantes recursos: tipos de quarto, quartos e reservas.

### 17.4. Métodos HTTP utilizados

A documentação descreve os quatro métodos HTTP principais utilizados no projeto:

- **GET:** permite consultar os registos existentes.
- **POST:** permite criar novos registos.
- **PUT:** permite atualizar registos existentes.
- **DELETE:** permite eliminar registos.

Cada recurso possui operações de consulta, criação, atualização e eliminação.

### 17.5. Parâmetros dos endpoints

Para atualizar ou eliminar um registo específico, é necessário indicar o seu identificador.

**Código utilizado:**

```yaml
parameters:
  Id:
    name: id
    in: path
    required: true
    schema:
      type: integer
```

**Explicação simples:**

- `parameters` define os parâmetros utilizados pelos endpoints.
- `Id` identifica a configuração do parâmetro.
- `name: id` indica o nome do parâmetro.
- `in: path` significa que o identificador faz parte do endereço do pedido.
- `required: true` indica que o parâmetro é obrigatório.
- `schema` define as características do parâmetro.
- `type: integer` indica que o identificador deve ser um número inteiro.

### 17.6. Estruturas dos dados (Schemas)

A secção `components` contém elementos que podem ser reutilizados na documentação.

Dentro desta secção, `schemas` define a estrutura dos objetos JSON utilizados pela API.

O projeto contém quatro schemas:

- `Hospede`: define os dados de um hóspede, como nome, email, telefone e nacionalidade.
- `TipoQuarto`: define o nome, a capacidade e a descrição de um tipo de quarto.
- `Quarto`: define o número, o andar, o preço por noite, o estado e o tipo de quarto.
- `Reserva`: define o hóspede, o quarto, as datas de entrada e saída, o estado e o valor total.

**Exemplo do schema Hospede:**

```yaml
Hospede:
  type: object
  properties:
    nome:
      type: string
    email:
      type: string
    telefone:
      type: string
    nacionalidade:
      type: string
  required:
    - nome
    - email
```

**Explicação simples:**

- `Hospede` identifica o nome do schema.
- `type: object` indica que os dados são organizados num objeto.
- `properties` apresenta os campos disponíveis.
- `nome`, `email`, `telefone` e `nacionalidade` são os campos do hóspede.
- `type: string` indica que os respetivos valores são texto.
- `required` identifica os campos obrigatórios.
- Neste caso, o nome e o email são obrigatórios.

Os restantes schemas seguem a mesma lógica, mas com os campos e os tipos de dados correspondentes a cada recurso.

### 17.7. Documentação dos pedidos JSON

Nas operações POST e PUT, a documentação utiliza `requestBody` para indicar que o pedido recebe dados no corpo da mensagem.

**Exemplo:**

```yaml
requestBody:
  required: true
  content:
    application/json:
      schema:
        $ref: '#/components/schemas/Hospede'
```

**Explicação simples:**

- `requestBody` define os dados enviados no pedido.
- `required: true` indica que o corpo do pedido é obrigatório.
- `content` define o formato dos dados.
- `application/json` indica que os dados são enviados em formato JSON.
- `schema` identifica a estrutura dos dados esperados.
- `$ref` permite reutilizar o schema `Hospede` definido na secção `components`.

### 17.8. Integração com o Swagger UI

O ficheiro `openapi.yaml` é utilizado pelo Swagger UI para apresentar a documentação da API numa interface gráfica.

Através desta interface, é possível consultar os endpoints, visualizar os métodos HTTP, verificar os parâmetros e experimentar os pedidos.

A documentação encontra-se disponível no seguinte endereço:

`http://localhost:3001/api-docs`

### 17.9. Resumo do ficheiro openapi.yaml

O ficheiro `openapi.yaml` permite documentar de forma organizada o funcionamento da API REST.

Descreve os quatro recursos principais, os métodos HTTP disponíveis, os parâmetros necessários e as estruturas dos dados JSON.

A integração com o Swagger UI facilita a consulta e os testes da API, tornando a sua utilização mais simples e organizada.

## 18. Explicação do ficheiro package.json

O ficheiro `package.json` é utilizado pelo Node.js para guardar informações sobre o projeto, identificar as suas dependências e definir algumas configurações.

Neste projeto, contém o nome, a versão, o tipo de módulos e as bibliotecas utilizadas na API.

### 18.1. Código utilizado

```json
{
  "name": "sistema-gestao-hotel",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "type": "commonjs",
  "dependencies": {
    "cors": "^2.8.6",
    "dotenv": "^18.0.10",
    "express": "^5.3.0",
    "mysql2": "^3.26.1",
    "swagger-ui-express": "^5.0.1",
    "yaml": "^2.9.1"
  },
  "devDependencies": {
    "nodemon": "^3.1.14"
  }
}
```

### 18.2. Informações gerais do projeto

- `name`: define o nome do projeto, neste caso `sistema-gestao-hotel`.
- `version`: indica a versão atual do projeto, que é `1.0.0`.
- `description`: permite adicionar uma descrição do projeto. Atualmente encontra-se vazia.
- `main`: indica o ficheiro principal definido nas configurações do pacote, neste caso `index.js`.
- `scripts`: permite definir comandos que podem ser executados através do npm.
- `test`: contém um comando de teste predefinido que indica que não existem testes configurados.
- `keywords`: permite definir palavras-chave para identificar o projeto. Atualmente está vazio.
- `author`: identifica o autor do projeto. Atualmente está vazio.
- `license`: indica a licença definida para o projeto, neste caso `ISC`.
- `type: commonjs`: indica que o projeto utiliza o sistema de módulos CommonJS do Node.js.

### 18.3. Dependências do projeto

A secção `dependencies` apresenta as bibliotecas necessárias para o funcionamento da aplicação.

- `cors`: permite configurar a comunicação entre diferentes origens.
- `dotenv`: permite carregar variáveis de ambiente a partir do ficheiro `.env`.
- `express`: framework utilizada para criar o servidor e definir as rotas da API REST.
- `mysql2`: permite estabelecer a ligação entre a aplicação Node.js e a base de dados MySQL.
- `swagger-ui-express`: permite apresentar a documentação da API através do Swagger UI.
- `yaml`: permite ler e interpretar o ficheiro `openapi.yaml`.

O símbolo `^` antes do número da versão permite utilizar versões compatíveis mais recentes, de acordo com as regras de versões do npm.

### 18.4. Dependências de desenvolvimento

**Código utilizado:**

```json
"devDependencies": {
  "nodemon": "^3.1.14"
}
```

**Explicação simples:**

- `devDependencies` identifica as bibliotecas utilizadas durante o desenvolvimento.
- `nodemon` permite reiniciar automaticamente o servidor Node.js quando são detetadas alterações nos ficheiros.

Esta biblioteca facilita o desenvolvimento, evitando ter de reiniciar manualmente o servidor sempre que o código é alterado.

### 18.5. Resumo do package.json

O ficheiro `package.json` permite organizar as informações e as dependências do projeto Node.js.

Através dele, o npm consegue identificar as bibliotecas necessárias para executar a aplicação.

Desta forma, facilita a instalação e a manutenção das dependências utilizadas no Sistema de Gestão de Hotel.

## 19. Explicação do ficheiro package-lock.json

O ficheiro `package-lock.json` é criado e atualizado automaticamente pelo npm quando são instaladas ou alteradas dependências do projeto.

A sua principal função é registar as versões exatas das bibliotecas instaladas, garantindo que o projeto utiliza as mesmas versões quando é instalado noutro computador.

### 19.1. Informações principais

No início do ficheiro encontram-se algumas informações importantes:

```json
{
  "name": "sistema-gestao-hotel",
  "version": "1.0.0",
  "lockfileVersion": 3,
  "requires": true,
  "packages": {
```

**Explicação simples:**

- `name`: identifica o nome do projeto.
- `version`: indica a versão do projeto.
- `lockfileVersion`: identifica a versão do formato utilizado pelo ficheiro.
- `requires`: indica que o ficheiro contém informação sobre as dependências necessárias.
- `packages`: contém a informação dos pacotes instalados no projeto.

### 19.2. Registo das dependências

O ficheiro contém uma lista das bibliotecas instaladas e das respetivas versões.

Por exemplo, regista informações sobre bibliotecas como:

- Express;
- MySQL2;
- CORS;
- Dotenv;
- Swagger UI Express;
- YAML;
- Nodemon.

Para cada pacote, são guardadas informações como a versão instalada, o endereço de origem e um código de integridade que permite verificar o conteúdo do pacote.

### 19.3. Diferença entre package.json e package-lock.json

Os dois ficheiros têm funções relacionadas, mas diferentes:

- `package.json`: identifica as dependências necessárias e as versões pretendidas.
- `package-lock.json`: regista as versões concretas instaladas e as respetivas dependências.

O `package.json` indica aquilo de que o projeto precisa, enquanto o `package-lock.json` regista exatamente o que foi instalado.

### 19.4. Importância do package-lock.json

Este ficheiro permite que diferentes computadores instalem as mesmas versões das dependências, reduzindo diferenças no funcionamento da aplicação.

Também facilita a manutenção do projeto, uma vez que regista as dependências utilizadas.

Desta forma, o `package-lock.json` contribui para a consistência e a reprodução do ambiente de desenvolvimento.

## 20. Testes da API através do Postman

O Postman foi utilizado para testar os endpoints da API do Sistema de Gestão de Hotel.

Através desta ferramenta, foi possível enviar pedidos HTTP, verificar as respostas do servidor e confirmar o funcionamento das operações CRUD.

### 20.1. Organização da Collection

Foi criada uma Collection com o nome **Sistema de Gestão de Hotel**.

A Collection encontra-se organizada em quatro pastas, correspondentes aos recursos principais da API:

- **Hóspedes:** contém os pedidos relacionados com a gestão dos hóspedes.
- **Tipos de Quartos:** contém os pedidos relacionados com os tipos de quarto.
- **Quartos:** contém os pedidos relacionados com os quartos do hotel.
- **Reservas:** contém os pedidos relacionados com as reservas.

Cada pasta contém quatro pedidos, correspondentes aos métodos HTTP utilizados no projeto.

### 20.2. Métodos HTTP testados

Foram realizados testes com os seguintes métodos:

- **GET:** utilizado para consultar os registos existentes.
- **POST:** utilizado para criar novos registos.
- **PUT:** utilizado para atualizar registos existentes.
- **DELETE:** utilizado para eliminar registos.

Estes testes permitiram verificar as operações CRUD dos quatro recursos da API.

### 20.3. Endereço utilizado nos pedidos

Os pedidos foram realizados através do endereço local da API:

`http://localhost:3001`

A este endereço são acrescentados os caminhos correspondentes a cada recurso.

Por exemplo:

- `http://localhost:3001/api/hospedes`
- `http://localhost:3001/api/tipos-quarto`
- `http://localhost:3001/api/quartos`
- `http://localhost:3001/api/reservas`

Para consultar, criar, atualizar ou eliminar registos específicos, são utilizados os endpoints correspondentes.

### 20.4. Resultados dos testes

Foram realizados testes aos quatro recursos e aos respetivos métodos HTTP.

Os resultados confirmaram que:

- Os pedidos GET permitem consultar os registos.
- Os pedidos POST permitem criar novos registos.
- Os pedidos PUT permitem atualizar os dados existentes.
- Os pedidos DELETE permitem eliminar registos quando não existem relações que impeçam a operação.

Também foi verificado que a API devolve respostas de erro adequadas em situações como a tentativa de eliminar registos associados a outros elementos da base de dados.

Os pedidos GET dos quatro recursos foram igualmente testados com sucesso após a execução dos contentores Docker.

### 20.5. Importância do Postman

O Postman permitiu testar a API de forma organizada e verificar se os endpoints funcionam corretamente.

A utilização de uma Collection facilita a repetição dos testes e permite manter todos os pedidos relacionados com o projeto agrupados numa única coleção.

Desta forma, o Postman foi importante para validar o funcionamento da API REST e das operações CRUD implementadas.

## 21. Utilização do GitHub

O GitHub foi utilizado para guardar, organizar e partilhar o código-fonte do projeto Sistema de Gestão de Hotel.

Através desta plataforma, foi possível criar um repositório online onde se encontram os ficheiros necessários ao funcionamento da aplicação.

### 21.1. Organização do GitHub

Foi criada uma organização com o nome `inf26dw1g06`, de acordo com a identificação definida para o grupo.

Dentro desta organização foi criado o repositório:

**Sistema-Gestao-Hotel**

Este repositório contém os ficheiros do projeto, organizados de forma a facilitar a sua consulta e manutenção.

### 21.2. Ficheiros guardados no repositório

O repositório contém os principais elementos da aplicação, nomeadamente:

- `app.js`: ficheiro principal responsável pela configuração e execução do servidor.
- `config/`: pasta que contém a configuração da ligação à base de dados.
- `controllers/`: pasta com as funções responsáveis pelas operações dos diferentes recursos.
- `routes/`: pasta com as rotas da API.
- `openapi.yaml`: ficheiro com a documentação da API.
- `gestao_hotel_mysql_8_4.sql`: ficheiro utilizado para criar e inicializar a base de dados.
- `Dockerfile`: contém as instruções para construir a imagem Docker da API.
- `docker-compose.yml`: configura os serviços da aplicação e da base de dados.
- `.dockerignore`: indica os ficheiros que devem ser excluídos da construção da imagem Docker.
- `.gitignore`: indica os ficheiros e pastas que não devem ser enviados para o Git.
- `package.json` e `package-lock.json`: contêm as informações e dependências do projeto.
- `README.md`: apresenta a documentação do projeto.

### 21.3. Importância do GitHub

A utilização do GitHub permite manter os ficheiros do projeto disponíveis online e facilita a partilha do trabalho entre os elementos do grupo.

Também permite consultar a organização do código e acompanhar as alterações realizadas ao longo do desenvolvimento.

O ficheiro `.gitignore` ajuda a evitar que elementos desnecessários ou privados, como a pasta `node_modules` e o ficheiro `.env`, sejam adicionados ao repositório.

### 21.4. Resumo

O GitHub foi utilizado como plataforma de armazenamento e organização do código-fonte do Sistema de Gestão de Hotel.

A criação de uma organização e de um repositório permitiu centralizar os ficheiros do projeto e facilitar a sua partilha e consulta.

## 22. Utilização do Docker Hub

O Docker Hub foi utilizado para guardar e disponibilizar as imagens Docker necessárias ao projeto Sistema de Gestão de Hotel.

Foram criados dois repositórios públicos na conta Docker Hub, permitindo armazenar as imagens utilizadas na aplicação.

### 22.1. Repositórios criados

Foram criados os seguintes repositórios:

**1. Imagem da API**

Nome do repositório:

`eduardoskrr/sistema-gestao-hotel-api`

Esta imagem contém a aplicação desenvolvida em Node.js, incluindo o servidor Express e os ficheiros necessários para executar a API.

**2. Imagem do MySQL**

Nome do repositório:

`eduardoskrr/sistema-gestao-hotel-mysql`

Esta imagem corresponde ao serviço de base de dados MySQL utilizado pelo projeto.

### 22.2. Publicação das imagens

Depois de criadas e identificadas as imagens, estas foram enviadas para os respetivos repositórios no Docker Hub.

Foi utilizada a etiqueta `latest` para identificar a versão publicada.

Assim, as imagens ficaram disponíveis publicamente através dos seguintes nomes:

- `eduardoskrr/sistema-gestao-hotel-api:latest`
- `eduardoskrr/sistema-gestao-hotel-mysql:latest`

### 22.3. Importância do Docker Hub

O Docker Hub permite guardar e partilhar imagens Docker através da Internet.

Desta forma, as imagens do projeto podem ser consultadas e utilizadas noutros ambientes, sem ser necessário construir manualmente cada imagem a partir dos ficheiros de origem.

### 22.4. Resumo

Foram criados dois repositórios públicos no Docker Hub: um para a API desenvolvida em Node.js e outro para o MySQL.

A publicação das duas imagens complementa a configuração multi-contentor do projeto e permite disponibilizar os componentes da aplicação.

## 23. Instalação e execução do projeto

Nesta secção são apresentados os passos necessários para preparar e executar o Sistema de Gestão de Hotel.

A aplicação utiliza Docker para executar a API desenvolvida em Node.js e a base de dados MySQL em contentores separados.

### 23.1. Requisitos necessários

Para executar o projeto, é necessário ter instalado:

- Docker Desktop;
- Git, para obter o código-fonte através do GitHub;
- Um programa para consultar a API, como o Postman;
- Um navegador de Internet para aceder à documentação Swagger.

### 23.2. Obter o projeto

O código-fonte encontra-se no repositório GitHub:

`inf26dw1g06/Sistema-Gestao-Hotel`

É necessário obter os ficheiros do repositório e abrir a pasta do projeto num terminal.

### 23.3. Configurar as variáveis de ambiente

Na pasta principal do projeto deve existir um ficheiro `.env` com as variáveis necessárias à ligação à base de dados.

O ficheiro deve conter as seguintes configurações:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=colocar_a_palavra-passe
DB_NAME=gestao_hotel
DB_PORT=3306
PORT=3001
```

A palavra-passe deve ser definida pelo utilizador e não deve ser partilhada nem publicada no GitHub.

### 23.4. Iniciar os contentores

Depois de preparar o ficheiro `.env`, deve abrir-se um terminal na pasta principal do projeto e executar o seguinte comando:

```bash
docker compose up -d --build
```

Este comando constrói a imagem da API, cria os contentores necessários e inicia os serviços configurados no ficheiro `docker-compose.yml`.

A opção `-d` permite executar os contentores em segundo plano.

### 23.5. Confirmar o funcionamento

Para verificar se os contentores estão em execução, pode utilizar-se o comando:

```bash
docker compose ps
```

Devem aparecer os dois serviços do projeto:

- `hotel-api`: responsável pela execução da API;
- `hotel-mysql`: responsável pela base de dados MySQL.

### 23.6. Aceder à aplicação

Depois de iniciar os contentores, podem ser utilizados os seguintes endereços:

**Documentação Swagger:**

`http://localhost:3001/api-docs`

**Teste da ligação à base de dados:**

`http://localhost:3001/teste-bd`

O segundo endereço permite confirmar se a API consegue estabelecer ligação à base de dados MySQL.

### 23.7. Parar os contentores

Para parar os serviços do projeto, deve executar-se:

```bash
docker compose down
```

Este comando termina e remove os contentores, mas mantém os dados guardados no volume da base de dados.

### 23.8. Resumo

A utilização do Docker Compose permite iniciar a API e a base de dados através de um único comando.

Desta forma, os dois serviços são executados em contentores separados, facilitando a configuração e a execução do projeto.

## 24. Utilização da Inteligência Artificial

Durante o desenvolvimento do projeto, utilizei a Inteligência Artificial como apoio em algumas partes técnicas. Ajudou-me a esclarecer dúvidas, compreender alguns códigos, resolver erros e perceber melhor o funcionamento de algumas ferramentas utilizadas, como Node.js, MySQL e Docker.

A Inteligência Artificial foi utilizada apenas como apoio durante o desenvolvimento do trabalho.

## 25. Conclusão

Com este projeto, conseguimos desenvolver um Sistema de Gestão de Hotel que permite gerir hóspedes, tipos de quarto, quartos e reservas.

Durante o trabalho, utilizámos várias tecnologias, como Node.js, Express, MySQL, Swagger, Postman e Docker.

Também aprendemos a criar uma API REST, a ligar uma aplicação a uma base de dados e a testar as suas funcionalidades.

Este projeto ajudou-nos a pôr em prática os conhecimentos adquiridos na unidade curricular de Desenvolvimento Web I e a compreender melhor como funciona o desenvolvimento de uma aplicação Web.