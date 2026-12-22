-- Dados mínimos de exemplo. Servem de modelo para preencher os dados fictícios
-- completos da aplicação.

BEGIN;

INSERT INTO funcionarios (id_funcionario, nome, contacto, papel) VALUES
    ('FU-0001', 'Rita Marques', '912 000 001', 'RECECIONISTA'),
    ('FU-0002', 'Miguel Antunes', '912 000 002', 'MECANICO');

INSERT INTO clientes (id_cliente, nome, telefone, email, morada) VALUES
    ('CL-0001', 'Joana Silva', '913 000 001', 'joana.silva@exemplo.pt', 'Rua das Flores 12, Braga');

INSERT INTO bicicletas (id_bicicleta, cliente_id, marca, modelo, numero_serie, observacoes) VALUES
    ('BI-0001', 'CL-0001', 'Orbit', 'City 200', 'SN-0001', 'Tem cesto à frente');

INSERT INTO pedidos (
    codigo, bicicleta_id, rececionista_id, mecanico_id, descricao_avaria, estado,
    data_entrada, data_inicio_reparacao, data_conclusao, data_entrega, data_cancelamento, data_reabertura
) VALUES
    ('PA-2026-0001', 'BI-0001', 'FU-0001', 'FU-0002', 'Travão traseiro sem resposta', 'EM_REPARACAO',
     '2026-12-15T10:00:00.000Z', '2026-12-16T09:30:00.000Z', NULL, NULL, NULL, NULL);

INSERT INTO registos_progresso (id_registo, pedido_codigo, mecanico_id, data_hora, descricao, estado) VALUES
    ('3f1c7a52-8a5e-4c1e-9a41-2f7d9b1c0a01', 'PA-2026-0001', 'FU-0002', '2026-12-16T09:45:00.000Z',
     'Substituído o cabo e afinado o travão traseiro.', 'EM_REPARACAO');

COMMIT;
