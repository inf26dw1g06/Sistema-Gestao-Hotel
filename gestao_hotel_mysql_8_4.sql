-- Sistema de Gestao de Hotel
-- MySQL Community Server 8.4.x
-- Script de criacao e povoamento: 4 tabelas, 30 registos por tabela.
-- Os dados sao ficticios e destinam-se a testes academicos.

CREATE DATABASE IF NOT EXISTS gestao_hotel
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE gestao_hotel;

CREATE TABLE IF NOT EXISTS Hospedes (
  id_hospede INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  telefone VARCHAR(25),
  nacionalidade VARCHAR(60),
  PRIMARY KEY (id_hospede),
  UNIQUE KEY uq_hospedes_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Tipos_Quarto (
  id_tipo INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(80) NOT NULL,
  capacidade TINYINT UNSIGNED NOT NULL,
  descricao VARCHAR(255),
  PRIMARY KEY (id_tipo),
  CONSTRAINT chk_tipo_capacidade CHECK (capacidade >= 1)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Quartos (
  id_quarto INT UNSIGNED NOT NULL AUTO_INCREMENT,
  numero SMALLINT UNSIGNED NOT NULL,
  andar TINYINT UNSIGNED NOT NULL,
  preco_noite DECIMAL(10,2) NOT NULL,
  estado ENUM('Disponivel','Ocupado','Manutencao') NOT NULL DEFAULT 'Disponivel',
  id_tipo INT UNSIGNED NOT NULL,
  PRIMARY KEY (id_quarto),
  UNIQUE KEY uq_quartos_numero (numero),
  KEY idx_quartos_tipo (id_tipo),
  CONSTRAINT chk_quarto_preco CHECK (preco_noite > 0),
  CONSTRAINT fk_quartos_tipo FOREIGN KEY (id_tipo)
    REFERENCES Tipos_Quarto (id_tipo)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Reservas (
  id_reserva INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_hospede INT UNSIGNED NOT NULL,
  id_quarto INT UNSIGNED NOT NULL,
  data_entrada DATE NOT NULL,
  data_saida DATE NOT NULL,
  estado ENUM('Pendente','Confirmada','Concluida','Cancelada') NOT NULL DEFAULT 'Pendente',
  valor_total DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (id_reserva),
  KEY idx_reservas_hospede (id_hospede),
  KEY idx_reservas_quarto_datas (id_quarto, data_entrada, data_saida),
  KEY idx_reservas_estado (estado),
  CONSTRAINT chk_reserva_datas CHECK (data_saida > data_entrada),
  CONSTRAINT chk_reserva_valor CHECK (valor_total >= 0),
  CONSTRAINT fk_reservas_hospede FOREIGN KEY (id_hospede)
    REFERENCES Hospedes (id_hospede)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_reservas_quarto FOREIGN KEY (id_quarto)
    REFERENCES Quartos (id_quarto)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 1) Hospedes: 30 registos
INSERT IGNORE INTO Hospedes (id_hospede, nome, email, telefone, nacionalidade) VALUES
  (1, 'Ana Silva', 'ana.silva@example.com', '+351910000001', 'Portuguesa'),
  (2, 'Joao Costa', 'joao.costa@example.com', '+351910000002', 'Portuguesa'),
  (3, 'Maria Santos', 'maria.santos@example.com', '+351910000003', 'Portuguesa'),
  (4, 'Pedro Ferreira', 'pedro.ferreira@example.com', '+351910000004', 'Portuguesa'),
  (5, 'Ines Oliveira', 'ines.oliveira@example.com', '+351910000005', 'Portuguesa'),
  (6, 'Miguel Rodrigues', 'miguel.rodrigues@example.com', '+351910000006', 'Portuguesa'),
  (7, 'Sofia Martins', 'sofia.martins@example.com', '+351910000007', 'Portuguesa'),
  (8, 'Tiago Sousa', 'tiago.sousa@example.com', '+351910000008', 'Portuguesa'),
  (9, 'Beatriz Pereira', 'beatriz.pereira@example.com', '+351910000009', 'Portuguesa'),
  (10, 'Duarte Gomes', 'duarte.gomes@example.com', '+351910000010', 'Portuguesa'),
  (11, 'Laura Ribeiro', 'laura.ribeiro@example.com', '+351910000011', 'Espanhola'),
  (12, 'Francisco Alves', 'francisco.alves@example.com', '+351910000012', 'Portuguesa'),
  (13, 'Matilde Carvalho', 'matilde.carvalho@example.com', '+351910000013', 'Portuguesa'),
  (14, 'Goncalo Teixeira', 'goncalo.teixeira@example.com', '+351910000014', 'Portuguesa'),
  (15, 'Leonor Moreira', 'leonor.moreira@example.com', '+351910000015', 'Portuguesa'),
  (16, 'Rafael Correia', 'rafael.correia@example.com', '+351910000016', 'Brasileira'),
  (17, 'Carolina Mendes', 'carolina.mendes@example.com', '+351910000017', 'Portuguesa'),
  (18, 'Afonso Nunes', 'afonso.nunes@example.com', '+351910000018', 'Portuguesa'),
  (19, 'Marta Lopes', 'marta.lopes@example.com', '+351910000019', 'Francesa'),
  (20, 'Diogo Martins', 'diogo.martins@example.com', '+351910000020', 'Portuguesa'),
  (21, 'Beatriz Fernandes', 'beatriz.fernandes@example.com', '+351910000021', 'Portuguesa'),
  (22, 'Tomás Pinto', 'tomas.pinto@example.com', '+351910000022', 'Portuguesa'),
  (23, 'Rita Neves', 'rita.neves@example.com', '+351910000023', 'Portuguesa'),
  (24, 'Salvador Azevedo', 'salvador.azevedo@example.com', '+351910000024', 'Portuguesa'),
  (25, 'Catarina Faria', 'catarina.faria@example.com', '+351910000025', 'Italiana'),
  (26, 'Martim Cardoso', 'martim.cardoso@example.com', '+351910000026', 'Portuguesa'),
  (27, 'Eva Machado', 'eva.machado@example.com', '+351910000027', 'Alemã'),
  (28, 'Henrique Reis', 'henrique.reis@example.com', '+351910000028', 'Portuguesa'),
  (29, 'Alice Batista', 'alice.batista@example.com', '+351910000029', 'Portuguesa'),
  (30, 'Nuno Fonseca', 'nuno.fonseca@example.com', '+351910000030', 'Portuguesa');

-- 2) Tipos_Quarto: 30 registos de exemplo para cumprir o volume solicitado
INSERT IGNORE INTO Tipos_Quarto (id_tipo, nome, capacidade, descricao) VALUES
  (1, 'Individual Standard', 1, 'Quarto individual com comodidades essenciais'),
  (2, 'Individual Superior', 1, 'Quarto individual com vista e area de trabalho'),
  (3, 'Individual Vista Jardim', 1, 'Quarto individual com vista para o jardim'),
  (4, 'Individual Vista Cidade', 1, 'Quarto individual com vista para a cidade'),
  (5, 'Duplo Standard', 2, 'Quarto duplo com cama de casal'),
  (6, 'Duplo Twin', 2, 'Quarto duplo com duas camas individuais'),
  (7, 'Duplo Superior', 2, 'Quarto duplo com area de estar'),
  (8, 'Duplo Vista Jardim', 2, 'Quarto duplo com vista para o jardim'),
  (9, 'Duplo Vista Mar', 2, 'Quarto duplo com vista para o mar'),
  (10, 'Twin Superior', 2, 'Duas camas individuais e comodidades superiores'),
  (11, 'Triplo Standard', 3, 'Quarto para tres hospedes'),
  (12, 'Triplo Superior', 3, 'Quarto triplo com area de estar'),
  (13, 'Familiar Pequeno', 4, 'Quarto familiar para quatro hospedes'),
  (14, 'Familiar Superior', 5, 'Quarto familiar com espaco adicional'),
  (15, 'Familiar Comunicante', 5, 'Dois espacos comunicantes para familias'),
  (16, 'Suite Junior', 2, 'Suite junior com pequena sala'),
  (17, 'Suite Executiva', 2, 'Suite com escritorio e sala'),
  (18, 'Suite Presidencial', 4, 'Suite ampla com sala e zona de refeicoes'),
  (19, 'Suite Vista Mar', 2, 'Suite com vista para o mar'),
  (20, 'Suite Vista Cidade', 2, 'Suite com vista panoramica da cidade'),
  (21, 'Duplo Acessivel', 2, 'Quarto adaptado para mobilidade reduzida'),
  (22, 'Individual Acessivel', 1, 'Quarto individual adaptado'),
  (23, 'Estudio', 2, 'Quarto em formato estudio com kitchenette'),
  (24, 'Estudio Familiar', 4, 'Estudio com kitchenette para familias'),
  (25, 'Loft', 3, 'Alojamento em formato loft'),
  (26, 'Penthouse', 4, 'Alojamento no ultimo piso com terraco'),
  (27, 'Quarto Premium', 2, 'Quarto com acabamentos premium'),
  (28, 'Quarto Economico', 2, 'Quarto funcional de tarifa economica'),
  (29, 'Quarto Romantico', 2, 'Quarto preparado para estadias a dois'),
  (30, 'Quarto Longa Estadia', 2, 'Quarto equipado para estadias prolongadas');

-- 3) Quartos: 30 registos
INSERT IGNORE INTO Quartos (id_quarto, numero, andar, preco_noite, estado, id_tipo) VALUES
  (1, 100, 1, 55.00, 'Disponivel', 1),
  (2, 101, 1, 65.00, 'Disponivel', 2),
  (3, 102, 1, 70.00, 'Disponivel', 3),
  (4, 103, 1, 72.00, 'Disponivel', 4),
  (5, 104, 1, 80.00, 'Disponivel', 5),
  (6, 105, 1, 82.00, 'Disponivel', 6),
  (7, 106, 2, 95.00, 'Disponivel', 7),
  (8, 107, 2, 98.00, 'Disponivel', 8),
  (9, 108, 2, 125.00, 'Disponivel', 9),
  (10, 109, 2, 105.00, 'Disponivel', 10),
  (11, 110, 2, 110.00, 'Disponivel', 11),
  (12, 111, 2, 125.00, 'Disponivel', 12),
  (13, 112, 3, 135.00, 'Disponivel', 13),
  (14, 113, 3, 155.00, 'Disponivel', 14),
  (15, 114, 3, 165.00, 'Disponivel', 15),
  (16, 115, 3, 150.00, 'Disponivel', 16),
  (17, 116, 3, 190.00, 'Disponivel', 17),
  (18, 117, 3, 350.00, 'Disponivel', 18),
  (19, 118, 4, 210.00, 'Disponivel', 19),
  (20, 119, 4, 185.00, 'Disponivel', 20),
  (21, 120, 4, 90.00, 'Disponivel', 21),
  (22, 121, 4, 75.00, 'Disponivel', 22),
  (23, 122, 4, 115.00, 'Disponivel', 23),
  (24, 123, 4, 145.00, 'Disponivel', 24),
  (25, 124, 5, 160.00, 'Disponivel', 25),
  (26, 125, 5, 280.00, 'Disponivel', 26),
  (27, 126, 5, 175.00, 'Disponivel', 27),
  (28, 127, 5, 60.00, 'Disponivel', 28),
  (29, 128, 5, 145.00, 'Disponivel', 29),
  (30, 129, 5, 130.00, 'Disponivel', 30);

-- 4) Reservas: 30 registos
INSERT IGNORE INTO Reservas (id_reserva, id_hospede, id_quarto, data_entrada, data_saida, estado, valor_total) VALUES
  (1, 1, 1, '2026-01-03', '2026-01-05', 'Confirmada', 110.00),
  (2, 2, 2, '2026-01-06', '2026-01-08', 'Concluida', 130.00),
  (3, 3, 3, '2026-01-09', '2026-01-11', 'Cancelada', 140.00),
  (4, 4, 4, '2026-01-12', '2026-01-14', 'Pendente', 144.00),
  (5, 5, 5, '2026-01-15', '2026-01-17', 'Confirmada', 160.00),
  (6, 6, 6, '2026-01-03', '2026-01-05', 'Concluida', 164.00),
  (7, 7, 7, '2026-01-06', '2026-01-08', 'Cancelada', 190.00),
  (8, 8, 8, '2026-01-09', '2026-01-11', 'Pendente', 196.00),
  (9, 9, 9, '2026-01-12', '2026-01-14', 'Confirmada', 250.00),
  (10, 10, 10, '2026-01-15', '2026-01-17', 'Concluida', 210.00),
  (11, 11, 1, '2026-04-03', '2026-04-05', 'Cancelada', 110.00),
  (12, 12, 2, '2026-04-06', '2026-04-08', 'Pendente', 130.00),
  (13, 13, 3, '2026-04-09', '2026-04-11', 'Confirmada', 140.00),
  (14, 14, 4, '2026-04-12', '2026-04-14', 'Concluida', 144.00),
  (15, 15, 5, '2026-04-15', '2026-04-17', 'Cancelada', 160.00),
  (16, 16, 6, '2026-04-03', '2026-04-05', 'Pendente', 164.00),
  (17, 17, 7, '2026-04-06', '2026-04-08', 'Confirmada', 190.00),
  (18, 18, 8, '2026-04-09', '2026-04-11', 'Concluida', 196.00),
  (19, 19, 9, '2026-04-12', '2026-04-14', 'Cancelada', 250.00),
  (20, 20, 10, '2026-04-15', '2026-04-17', 'Pendente', 210.00),
  (21, 21, 1, '2026-07-03', '2026-07-05', 'Confirmada', 110.00),
  (22, 22, 2, '2026-07-06', '2026-07-08', 'Concluida', 130.00),
  (23, 23, 3, '2026-07-09', '2026-07-11', 'Cancelada', 140.00),
  (24, 24, 4, '2026-07-12', '2026-07-14', 'Pendente', 144.00),
  (25, 25, 5, '2026-07-15', '2026-07-17', 'Confirmada', 160.00),
  (26, 26, 6, '2026-07-03', '2026-07-05', 'Concluida', 164.00),
  (27, 27, 7, '2026-07-06', '2026-07-08', 'Cancelada', 190.00),
  (28, 28, 8, '2026-07-09', '2026-07-11', 'Pendente', 196.00),
  (29, 29, 9, '2026-07-12', '2026-07-14', 'Confirmada', 250.00),
  (30, 30, 10, '2026-07-15', '2026-07-17', 'Concluida', 210.00);

-- Consultas de verificacao: cada tabela deve apresentar 30 registos.
SELECT 'Hospedes' AS tabela, COUNT(*) AS total FROM Hospedes
UNION ALL SELECT 'Tipos_Quarto', COUNT(*) FROM Tipos_Quarto
UNION ALL SELECT 'Quartos', COUNT(*) FROM Quartos
UNION ALL SELECT 'Reservas', COUNT(*) FROM Reservas;

-- Exemplos de consultas uteis para testar os relacionamentos:
-- SELECT * FROM Quartos WHERE estado = 'Disponivel';
-- SELECT h.nome, r.id_reserva, r.data_entrada, r.data_saida, r.estado
-- FROM Reservas r JOIN Hospedes h ON h.id_hospede = r.id_hospede;
-- SELECT q.numero, tq.nome AS tipo, q.preco_noite
-- FROM Quartos q JOIN Tipos_Quarto tq ON tq.id_tipo = q.id_tipo;

-- Nota: a verificacao de sobreposicao de datas de reservas deve ser feita
-- na logica da API Node.js antes de inserir/atualizar uma reserva.
