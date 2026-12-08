import { StatusBadge, CategoriaBadge } from './StatusBadge.jsx';

export default function AtividadeDetalhesModal({
  atividade,
  corCategoria,
  carregando,
  onFechar,
  onEditar,
  onExcluir
}) {
  if (!atividade && !carregando) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" onClick={onFechar}>
      <div className="modal-conteudo" onClick={(e) => e.stopPropagation()}>
        {carregando ? (
          <p>Carregando detalhes da atividade...</p>
        ) : (
          <>
            <div className="modal-header">
              <div>
                <h2>{atividade.titulo}</h2>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.4rem' }}>
                  <CategoriaBadge
                    nome={atividade.categoriaRotulo || atividade.categoria}
                    cor={corCategoria}
                  />
                  <StatusBadge status={atividade.status} rotulo={atividade.statusRotulo} />
                </div>
              </div>
              <button type="button" className="btn btn-secundario" onClick={onFechar}>
                ✕
              </button>
            </div>

            <div className="modal-detalhes-lista">
              <p>
                <strong>ID no Banco:</strong> #{atividade.id}
              </p>
              <p>
                <strong>Data:</strong> {atividade.data}
              </p>
              <p>
                <strong>Horário:</strong> {atividade.horaInicio} até {atividade.horaFim}
              </p>
              <p>
                <strong>Descrição:</strong>{' '}
                {atividade.descricao ? atividade.descricao : 'Sem descrição adicional.'}
              </p>
              <p>
                <strong>Lembrete:</strong>{' '}
                {atividade.ativarLembrete
                  ? `Ativo (${atividade.antecedencia} minutos antes via ${atividade.canalAlerta})`
                  : 'Desativado'}
              </p>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secundario" onClick={onFechar}>
                Fechar
              </button>
              <button
                type="button"
                className="btn btn-primario"
                onClick={() => {
                  onFechar();
                  onEditar(atividade);
                }}
              >
                Editar Atividade
              </button>
              <button
                type="button"
                className="btn btn-perigo"
                onClick={() => {
                  onFechar();
                  onExcluir(atividade);
                }}
              >
                Excluir
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}