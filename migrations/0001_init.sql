CREATE TABLE codigos (
  codigo TEXT PRIMARY KEY NOT NULL,
  rotulo TEXT,
  is_teste INTEGER NOT NULL DEFAULT 0 CHECK (is_teste IN (0, 1)),
  ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1)),
  criado_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE diagnosticos (
  id TEXT PRIMARY KEY NOT NULL,
  codigo TEXT NOT NULL REFERENCES codigos(codigo),
  questionario_versao TEXT NOT NULL,
  regras_versao TEXT NOT NULL,
  aceite INTEGER NOT NULL CHECK (aceite = 1),
  aceite_em TEXT NOT NULL,
  respostas_sebis TEXT NOT NULL CHECK (json_valid(respostas_sebis)),
  complementares TEXT NOT NULL CHECK (json_valid(complementares)),
  media_global REAL NOT NULL CHECK (media_global BETWEEN 1 AND 5),
  medias_dimensao TEXT NOT NULL CHECK (json_valid(medias_dimensao)),
  recomendacoes_ids TEXT NOT NULL CHECK (json_valid(recomendacoes_ids)),
  entregue_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  criado_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  is_teste INTEGER NOT NULL CHECK (is_teste IN (0, 1))
);

CREATE INDEX diagnosticos_codigo ON diagnosticos(codigo);

CREATE TABLE satisfacao (
  id TEXT PRIMARY KEY NOT NULL,
  diagnostico_id TEXT NOT NULL UNIQUE REFERENCES diagnosticos(id),
  q1 INTEGER NOT NULL CHECK (q1 IN (1, 2, 3, 4, 5)),
  q2 INTEGER NOT NULL CHECK (q2 IN (1, 2, 3, 4, 5)),
  q3 INTEGER NOT NULL CHECK (q3 IN (1, 2, 3, 4, 5)),
  q4 INTEGER NOT NULL CHECK (q4 IN (1, 2, 3, 4, 5)),
  q5 INTEGER NOT NULL CHECK (q5 IN (1, 2, 3, 4, 5)),
  comentario TEXT CHECK (length(comentario) <= 1000),
  criado_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  is_teste INTEGER NOT NULL CHECK (is_teste IN (0, 1))
);

INSERT INTO codigos (codigo, rotulo, is_teste) VALUES ('CD-TESTE', 'Teste', 1);
