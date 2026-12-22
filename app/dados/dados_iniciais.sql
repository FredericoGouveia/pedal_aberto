-- Dados fictícios de exemplo para desenvolvimento e demonstração.
-- Cobrem os cinco estados do pedido e todos os atores.

BEGIN;

INSERT INTO funcionarios (id_funcionario, nome, contacto, papel) VALUES
    ('FU-0001', 'Rita Marques', '912 000 001', 'RECECIONISTA'),
    ('FU-0002', 'Miguel Antunes', '912 000 002', 'MECANICO'),
    ('FU-0003', 'Sara Pinto', '912 000 003', 'MECANICO');

INSERT INTO clientes (id_cliente, nome, telefone, email, morada) VALUES
    ('CL-0001', 'Joana Silva', '913 000 001', 'joana.silva@exemplo.pt', 'Rua das Flores 12, Braga'),
    ('CL-0002', 'Pedro Costa', '913 000 002', 'pedro.costa@exemplo.pt', NULL),
    ('CL-0003', 'Ana Rocha', '913 000 003', 'ana.rocha@exemplo.pt', 'Avenida Central 45, Barcelos');

INSERT INTO bicicletas (id_bicicleta, cliente_id, marca, modelo, numero_serie, observacoes) VALUES
    ('BI-0001', 'CL-0001', 'Orbit', 'City 200', 'SN-0001', 'Tem cesto à frente'),
    ('BI-0002', 'CL-0001', 'Decathlon', 'Rockrider ST100', 'SN-0002', NULL),
    ('BI-0003', 'CL-0002', 'Ribeiro', 'Sport 500', 'SN-0003', NULL),
    ('BI-0004', 'CL-0003', 'Giant', 'Escape 3', 'SN-0004', 'Travão de disco');

INSERT INTO pedidos (
    codigo, bicicleta_id, rececionista_id, mecanico_id, descricao_avaria, estado,
    data_entrada, data_inicio_reparacao, data_conclusao, data_entrega, data_cancelamento, data_reabertura
) VALUES
    ('PA-2026-0001', 'BI-0001', 'FU-0001', 'FU-0002', 'Travão traseiro sem resposta', 'ENTREGUE',
     '2026-11-10T09:15:00.000Z', '2026-11-10T11:00:00.000Z', '2026-11-12T16:30:00.000Z',
     '2026-11-13T10:05:00.000Z', NULL, NULL),
    ('PA-2026-0002', 'BI-0002', 'FU-0001', 'FU-0002', 'Roda da frente empenada e câmara de ar furada', 'EM_REPARACAO',
     '2026-12-15T10:00:00.000Z', '2026-12-16T09:30:00.000Z', NULL, NULL, NULL, NULL),
    ('PA-2026-0003', 'BI-0003', 'FU-0001', 'FU-0003', 'Mudanças a saltar e corrente gasta', 'PRONTO_PARA_ENTREGA',
     '2026-12-17T14:20:00.000Z', '2026-12-18T09:00:00.000Z', '2026-12-19T16:10:00.000Z', NULL, NULL, NULL),
    ('PA-2026-0004', 'BI-0004', 'FU-0001', NULL, 'Pneu traseiro furado', 'RECEBIDO',
     '2026-12-22T09:05:00.000Z', NULL, NULL, NULL, NULL, NULL),
    ('PA-2026-0005', 'BI-0001', 'FU-0001', NULL, 'Revisão geral dos travões', 'CANCELADO',
     '2026-12-01T10:00:00.000Z', NULL, NULL, NULL, '2026-12-01T10:20:00.000Z', NULL);

INSERT INTO registos_progresso (id_registo, pedido_codigo, mecanico_id, data_hora, descricao, estado) VALUES
    ('3f1c7a52-8a5e-4c1e-9a41-2f7d9b1c0a01', 'PA-2026-0001', 'FU-0002', '2026-11-10T11:20:00.000Z',
     'Substituído o cabo e afinado o travão traseiro.', 'EM_REPARACAO'),
    ('3f1c7a52-8a5e-4c1e-9a41-2f7d9b1c0a02', 'PA-2026-0001', 'FU-0002', '2026-11-12T16:25:00.000Z',
     'Travão testado e bicicleta pronta.', 'EM_REPARACAO'),
    ('3f1c7a52-8a5e-4c1e-9a41-2f7d9b1c0a03', 'PA-2026-0002', 'FU-0002', '2026-12-16T09:45:00.000Z',
     'Substituída a câmara de ar e endireitada a roda.', 'EM_REPARACAO'),
    ('3f1c7a52-8a5e-4c1e-9a41-2f7d9b1c0a04', 'PA-2026-0003', 'FU-0003', '2026-12-19T16:00:00.000Z',
     'Afinação do desviador traseiro e lubrificação da corrente.', 'EM_REPARACAO');

COMMIT;
