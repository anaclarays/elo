import { areas, type Area } from './api';

export interface Periodo {
  dataInicio: string | null;
  dataFim: string | null;
}

export interface Relatorio {
  periodo: Periodo;
  pacientes: {
    ativos: { total: number; beneficiario: number; tea: number };
    cadastradosNoPeriodo: { total: number; beneficiario: number; tea: number };
    ativosPorFaixaEtaria: { crianca: number; adolescente: number; adulto: number; idoso: number };
    teaAtivosPorNivelSuporte: { nivel1: number; nivel2: number; nivel3: number };
  };
  listaEspera: {
    filaAtual: { total: number; beneficiario: number; tea: number; esperaMediaDias: number | null; maiorEsperaDias: number | null };
    noPeriodo: {
      entradas: number;
      saidas: { total: number; porAgendamento: number; manuais: number };
      esperaMediaAteAgendamentoDias: number | null;
    };
  };
  atendimentos: {
    total: number;
    agendados: number;
    cancelados: number;
    taxaCancelamentoPercentual: number | null;
    pacientesDistintos: number;
    // Opcional enquanto a API publicada ainda não tiver o registro de presença
    presenca?: { presencas: number; faltas: number; semRegistro: number; taxaFaltasPercentual: number | null };
    porTipo: { tipo: string; total: number }[];
    porProfissional: { profissionalId: string; nome: string; total: number }[];
  };
  profissionais: {
    ativos: number;
    cadastradosNoPeriodo: number;
    porArea: { area: string; ativos: number; cadastradosNoPeriodo: number }[];
  };
}

const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

export function dataBr(date: string) {
  return date.split('-').reverse().join('/');
}

export function descreverPeriodo({ dataInicio, dataFim }: Periodo) {
  if (!dataInicio && !dataFim) return 'Todo o período';
  if (dataInicio && dataFim) return `${dataBr(dataInicio)} a ${dataBr(dataFim)}`;
  return dataInicio ? `A partir de ${dataBr(dataInicio)}` : `Até ${dataBr(dataFim as string)}`;
}

function rotuloArea(area: string) {
  return areas[area as Area] ?? area;
}

function rotuloTipo(tipo: string) {
  return tipo.charAt(0).toLocaleUpperCase('pt-BR') + tipo.slice(1);
}

type Valor = number | string | null;
type Linha = [secao: string, indicador: string, valor: Valor];

function linhas(relatorio: Relatorio): Linha[] {
  const { pacientes, listaEspera, atendimentos, profissionais } = relatorio;
  const { filaAtual, noPeriodo } = listaEspera;
  return [
    ['Pacientes', 'Ativos', pacientes.ativos.total],
    ['Pacientes', 'Ativos - aprendizagem', pacientes.ativos.beneficiario],
    ['Pacientes', 'Ativos - TEA', pacientes.ativos.tea],
    ['Pacientes', 'Cadastrados no período', pacientes.cadastradosNoPeriodo.total],
    ['Pacientes', 'Cadastrados no período - aprendizagem', pacientes.cadastradosNoPeriodo.beneficiario],
    ['Pacientes', 'Cadastrados no período - TEA', pacientes.cadastradosNoPeriodo.tea],
    ['Pacientes ativos por faixa etária', 'Crianças', pacientes.ativosPorFaixaEtaria.crianca],
    ['Pacientes ativos por faixa etária', 'Adolescentes', pacientes.ativosPorFaixaEtaria.adolescente],
    ['Pacientes ativos por faixa etária', 'Adultos', pacientes.ativosPorFaixaEtaria.adulto],
    ['Pacientes ativos por faixa etária', 'Idosos', pacientes.ativosPorFaixaEtaria.idoso],
    ['Pacientes TEA ativos por nível de suporte', 'Nível 1', pacientes.teaAtivosPorNivelSuporte.nivel1],
    ['Pacientes TEA ativos por nível de suporte', 'Nível 2', pacientes.teaAtivosPorNivelSuporte.nivel2],
    ['Pacientes TEA ativos por nível de suporte', 'Nível 3', pacientes.teaAtivosPorNivelSuporte.nivel3],
    ['Lista de espera (hoje)', 'Pessoas na fila', filaAtual.total],
    ['Lista de espera (hoje)', 'Na fila - aprendizagem', filaAtual.beneficiario],
    ['Lista de espera (hoje)', 'Na fila - TEA', filaAtual.tea],
    ['Lista de espera (hoje)', 'Espera média (dias)', filaAtual.esperaMediaDias],
    ['Lista de espera (hoje)', 'Maior espera (dias)', filaAtual.maiorEsperaDias],
    ['Lista de espera no período', 'Entradas', noPeriodo.entradas],
    ['Lista de espera no período', 'Saídas', noPeriodo.saidas.total],
    ['Lista de espera no período', 'Saídas por agendamento', noPeriodo.saidas.porAgendamento],
    ['Lista de espera no período', 'Saídas manuais', noPeriodo.saidas.manuais],
    ['Lista de espera no período', 'Espera média até o agendamento (dias)', noPeriodo.esperaMediaAteAgendamentoDias],
    ['Atendimentos', 'Sessões no período', atendimentos.total],
    ['Atendimentos', 'Agendadas', atendimentos.agendados],
    ['Atendimentos', 'Canceladas', atendimentos.cancelados],
    ['Atendimentos', 'Taxa de cancelamento (%)', atendimentos.taxaCancelamentoPercentual],
    ['Atendimentos', 'Pacientes com sessões agendadas', atendimentos.pacientesDistintos],
    ...(atendimentos.presenca ? [
      ['Presença nos atendimentos', 'Presenças', atendimentos.presenca.presencas],
      ['Presença nos atendimentos', 'Faltas', atendimentos.presenca.faltas],
      ['Presença nos atendimentos', 'Taxa de faltas (%)', atendimentos.presenca.taxaFaltasPercentual],
      ['Presença nos atendimentos', 'Sessões realizadas sem registro', atendimentos.presenca.semRegistro],
    ] satisfies Linha[] : []),
    ...atendimentos.porTipo.map(({ tipo, total }): Linha => ['Atendimentos agendados por tipo', rotuloTipo(tipo), total]),
    ...atendimentos.porProfissional.map(({ nome, total }): Linha => ['Atendimentos agendados por profissional', nome, total]),
    ['Profissionais', 'Ativos', profissionais.ativos],
    ['Profissionais', 'Cadastrados no período', profissionais.cadastradosNoPeriodo],
    ...profissionais.porArea.flatMap(({ area, ativos, cadastradosNoPeriodo }): Linha[] => [
      ['Profissionais ativos por área', rotuloArea(area), ativos],
      ['Profissionais cadastrados no período por área', rotuloArea(area), cadastradosNoPeriodo],
    ]),
  ];
}

function celula(valor: Valor) {
  if (valor === null) return '';
  const texto = typeof valor === 'number' ? decimal.format(valor).replace(/\./g, '') : valor;
  return /[;"\n\r]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
}

// Ponto e vírgula e vírgula decimal: o Excel em português abre o arquivo já separado em colunas
export function relatorioCsv(relatorio: Relatorio, geradoEm: Date) {
  const geracao = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Recife', dateStyle: 'short', timeStyle: 'short' }).format(geradoEm);
  const cabecalho: Valor[][] = [
    ['Relatório ELO - Palavra em Ação'],
    ['Período', descreverPeriodo(relatorio.periodo)],
    ['Gerado em', geracao],
    [],
    ['Seção', 'Indicador', 'Valor'],
  ];
  const corpo = [...cabecalho, ...linhas(relatorio)].map((linha) => linha.map(celula).join(';'));
  return `﻿${corpo.join('\r\n')}\r\n`;
}

export function nomeArquivo({ dataInicio, dataFim }: Periodo) {
  return dataInicio && dataFim
    ? `relatorio-elo_${dataInicio}_a_${dataFim}.csv`
    : 'relatorio-elo_todo-o-periodo.csv';
}

export function baixarCsv(conteudo: string, arquivo: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = arquivo;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
