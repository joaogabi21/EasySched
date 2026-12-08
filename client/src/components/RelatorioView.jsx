import { useState, useMemo } from 'react';
import { StatusBadge, CategoriaBadge } from './StatusBadge.jsx';

function calcularMinutos(horaInicio, horaFim) {
  if (!horaInicio || !horaFim) return 0;
  const [h1, m1] = horaInicio.split(':').map(Number);
  const [h2, m2] = horaFim.split(':').map(Number);
  const diff = h2 * 60 + m2 - (h1 * 60 + m1);
  return diff > 0 ? diff : 0;
}

function formatarHoras(minutos) {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (minutos === 0) return '0h';
  if (m === 0) return `${h}h`;
  return `${h}h ${m}min`;
}

export default function RelatorioView({ atividades, categorias }) {
  const [periodo, setPeriodo] = useState('todos');

  const atividadesFiltradas = useMemo(() => {
    if (periodo === 'todos') return atividades;

    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    return atividades.filter((item) => {
      if (!item.data) return false;
      const [ano, mes, dia] = item.data.split('-').map(Number);
      const dataItem = new Date(ano, mes - 1, dia);

      if (periodo === 'dia') {
        return dataItem.getTime() === hoje.getTime();
      }
      if (periodo === 'semana') {
        const inicio = new Date(hoje);
        inicio.setDate(hoje.getDate() - hoje.getDay());
        const fim = new Date(inicio);
        fim.setDate(inicio.getDate() + 6);
        return dataItem >= inicio && dataItem <= fim;
      }
      if (periodo === 'mes') {
        return (
          dataItem.getMonth() === hoje.getMonth() &&
          dataItem.getFullYear() === hoje.getFullYear()
        );
      }
      return true;
    });
  }, [atividades, periodo]);

  const minutosTotais = useMemo(
    () =>
      atividadesFiltradas.reduce(
        (acc, a) => acc + calcularMinutos(a.horaInicio, a.horaFim),
        0
      ),
    [atividadesFiltradas]
  );

  const distribuicaoCategorias = useMemo(() => {
    return categorias.map((cat) => {
      const minutos = atividadesFiltradas
        .filter((a) => a.categoria === cat.slug)
        .reduce((acc, a) => acc + calcularMinutos(a.horaInicio, a.horaFim), 0);
      const percentual = minutosTotais > 0 ? Math.round((minutos / minutosTotais) * 100) : 0;
      return { ...cat, minutos, percentual };
    });
  }, [categorias, atividadesFiltradas, minutosTotais]);

  const resumoStatus = [
    { chave: 'pendente', rotulo: 'Pendente' },
    { chave: 'em_andamento', rotulo: 'Em andamento' },
    { chave: 'concluido', rotulo: 'Concluído' }
  ].map((st) => {
    const qtd = atividadesFiltradas.filter((a) => a.status === st.chave).length;
    const percentual =
      atividadesFiltradas.length > 0
        ? Math.round((qtd / atividadesFiltradas.length) * 100)
        : 0;
    return { ...st, qtd, percentual };
  });

  return (
    <div>
      <div className="filtros-bar">
        <strong>Filtrar Relatórios por Período:</strong>
        <div className="filtros-controles" style={{ maxWidth: '280px' }}>
          <select value={periodo} onChange={(e) => setPeriodo(e.target.value)}>
            <option value="todos">Todo o Período (Geral)</option>
            <option value="dia">Hoje (Dia Atual)</option>
            <option value="semana">Esta Semana</option>
            <option value="mes">Este Mês</option>
          </select>
        </div>
      </div>

      <section className="relatorio-secao">
        <h2>Distribuição de Tempo por Categoria (Total: {formatarHoras(minutosTotais)})</h2>
        <table className="tabela-relatorio">
          <thead>
            <tr>
              <th>Categoria</th>
              <th>Horas Alocadas</th>
              <th>Percentual</th>
              <th style={{ width: '35%' }}>Indicador Visual</th>
            </tr>
          </thead>
          <tbody>
            {distribuicaoCategorias.map((cat) => (
              <tr key={cat.id}>
                <td>
                  <CategoriaBadge nome={cat.nome} cor={cat.cor} />
                </td>
                <td>{formatarHoras(cat.minutos)}</td>
                <td>{cat.percentual}%</td>
                <td>
                  <div className="barra-progresso-fundo">
                    <div
                      className="barra-progresso-preenchimento"
                      style={{ width: `${cat.percentual}%`, backgroundColor: cat.cor }}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="relatorio-secao">
        <h2>Resumo por Status ({atividadesFiltradas.length} atividade(s))</h2>
        <table className="tabela-relatorio">
          <thead>
            <tr>
              <th>Status</th>
              <th>Quantidade</th>
              <th>Proporção</th>
            </tr>
          </thead>
          <tbody>
            {resumoStatus.map((st) => (
              <tr key={st.chave}>
                <td>
                  <StatusBadge status={st.chave} rotulo={st.rotulo} />
                </td>
                <td>{st.qtd}</td>
                <td>{st.percentual}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}