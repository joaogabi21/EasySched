import { StatusBadge, CategoriaBadge } from './StatusBadge.jsx';

export default function AtividadeCard({
  atividade,
  corCategoria,
  onVisualizar,
  onEditar,
  onExcluir,
  onAlternarStatus,
  processando
}) {
  const proximoStatus =
    atividade.status === 'pendente'
      ? 'em_andamento'
      : atividade.status === 'em_andamento'
      ? 'concluido'
      : 'pendente';

  const textoProximoStatus =
    atividade.status === 'concluido' ? 'Reabrir' : 'Avançar Status';

  return (
    <article className="atividade-card">
      <div>
        <div className="card-topo">
          <h3>{atividade.titulo}</h3>
          <StatusBadge status={atividade.status} rotulo={atividade.statusRotulo} />
        </div>

        <div style={{ margin: '0.5rem 0 0.75rem' }}>
          <CategoriaBadge
            nome={atividade.categoriaRotulo || atividade.categoria}
            cor={corCategoria}
          />
        </div>

        <div className="card-meta">
          <span>
            <strong>Data:</strong> {atividade.data} ({atividade.horaInicio} às {atividade.horaFim})
          </span>
          {atividade.descricao && <span>{atividade.descricao}</span>}
          {atividade.ativarLembrete && (
            <span>
              <strong>Lembrete:</strong> {atividade.antecedencia} min antes ({atividade.canalAlerta})
            </span>
          )}
        </div>
      </div>

      <div className="card-acoes">
        <button
          type="button"
          className="btn btn-secundario"
          onClick={() => onVisualizar(atividade.id)}
          disabled={processando}
        >
          Visualizar
        </button>

        <button
          type="button"
          className="btn btn-primario"
          onClick={() => onEditar(atividade)}
          disabled={processando}
        >
          Editar
        </button>

        <button
          type="button"
          className="btn btn-sucesso"
          onClick={() => onAlternarStatus(atividade, proximoStatus)}
          disabled={processando}
        >
          {textoProximoStatus}
        </button>

        <button
          type="button"
          className="btn btn-perigo"
          onClick={() => onExcluir(atividade)}
          disabled={processando}
        >
          Excluir
        </button>
      </div>
    </article>
  );
}