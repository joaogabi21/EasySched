export default function FeedbackBanner({
  carregando,
  erro,
  sucesso,
  onTentarNovamente,
  onFecharSucesso
}) {
  return (
    <>
      {carregando && (
        <div className="banner banner-loading" role="status">
          <span>Carregando dados da API...</span>
        </div>
      )}

      {erro && (
        <div className="banner banner-erro" role="alert">
          <span>
            <strong>Erro:</strong> {erro}
          </span>
          {onTentarNovamente && (
            <button type="button" className="btn btn-perigo" onClick={onTentarNovamente}>
              Tentar novamente
            </button>
          )}
        </div>
      )}

      {sucesso && (
        <div className="banner banner-sucesso" role="status">
          <span>{sucesso}</span>
          {onFecharSucesso && (
            <button type="button" className="btn btn-sucesso" onClick={onFecharSucesso}>
              Fechar
            </button>
          )}
        </div>
      )}
    </>
  );
}