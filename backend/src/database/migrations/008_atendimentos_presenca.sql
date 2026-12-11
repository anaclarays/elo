-- Presença e faltas: depois do horário da sessão, registra se o paciente
-- compareceu. Sem registro, a presença fica vazia (NULL).
-- Só atendimentos agendados (não cancelados) podem ter presença registrada.
CREATE TYPE presenca_atendimento AS ENUM ('presente', 'falta');

ALTER TABLE atendimentos
    ADD COLUMN presenca presenca_atendimento,
    ADD COLUMN presenca_registrada_em TIMESTAMPTZ,
    ADD CONSTRAINT presenca_registro_ck
        CHECK ((presenca IS NULL) = (presenca_registrada_em IS NULL)),
    ADD CONSTRAINT presenca_somente_agendado_ck
        CHECK (presenca IS NULL OR status = 'agendado');
