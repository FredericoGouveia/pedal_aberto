PRAGMA foreign_keys = ON;

CREATE TABLE funcionarios (
    id_funcionario TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    contacto TEXT NOT NULL,
    papel TEXT NOT NULL CHECK (papel IN ('RECECIONISTA', 'MECANICO'))
);

CREATE TABLE clientes (
    id_cliente TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    telefone TEXT NOT NULL,
    email TEXT NOT NULL,
    morada TEXT
);

CREATE TABLE bicicletas (
    id_bicicleta TEXT PRIMARY KEY,
    cliente_id TEXT NOT NULL REFERENCES clientes (id_cliente),
    marca TEXT NOT NULL,
    modelo TEXT NOT NULL,
    numero_serie TEXT NOT NULL UNIQUE,
    observacoes TEXT
);

CREATE TABLE pedidos (
    codigo TEXT PRIMARY KEY,
    bicicleta_id TEXT NOT NULL REFERENCES bicicletas (id_bicicleta),
    rececionista_id TEXT NOT NULL REFERENCES funcionarios (id_funcionario),
    mecanico_id TEXT REFERENCES funcionarios (id_funcionario),
    descricao_avaria TEXT NOT NULL,
    estado TEXT NOT NULL CHECK (estado IN ('RECEBIDO', 'EM_REPARACAO', 'PRONTO_PARA_ENTREGA', 'ENTREGUE', 'CANCELADO')),
    data_entrada TEXT NOT NULL,
    data_inicio_reparacao TEXT,
    data_conclusao TEXT,
    data_entrega TEXT,
    data_cancelamento TEXT,
    data_reabertura TEXT,
    CHECK (estado <> 'EM_REPARACAO' OR mecanico_id IS NOT NULL)
);

CREATE UNIQUE INDEX um_pedido_em_aberto_por_bicicleta
    ON pedidos (bicicleta_id)
    WHERE estado NOT IN ('ENTREGUE', 'CANCELADO');

CREATE INDEX pedidos_por_estado ON pedidos (estado);
CREATE INDEX pedidos_por_bicicleta ON pedidos (bicicleta_id);
CREATE INDEX pedidos_por_mecanico ON pedidos (mecanico_id);

CREATE TABLE registos_progresso (
    id_registo TEXT PRIMARY KEY,
    pedido_codigo TEXT NOT NULL REFERENCES pedidos (codigo),
    mecanico_id TEXT NOT NULL REFERENCES funcionarios (id_funcionario),
    data_hora TEXT NOT NULL,
    descricao TEXT NOT NULL,
    estado TEXT NOT NULL CHECK (estado IN ('RECEBIDO', 'EM_REPARACAO', 'PRONTO_PARA_ENTREGA', 'ENTREGUE', 'CANCELADO'))
);

CREATE INDEX registos_progresso_por_pedido ON registos_progresso (pedido_codigo, data_hora);

CREATE TRIGGER registos_progresso_sem_update
BEFORE UPDATE ON registos_progresso
BEGIN
    SELECT RAISE(ABORT, 'Os registos de progresso sao imutaveis');
END;

CREATE TRIGGER registos_progresso_sem_delete
BEFORE DELETE ON registos_progresso
BEGIN
    SELECT RAISE(ABORT, 'Os registos de progresso sao imutaveis');
END;
