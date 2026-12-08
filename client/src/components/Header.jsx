export default function Header({ abaAtiva, onTrocarAba, totalAtividades }) {
  return (
    <header className="app-header">
      <div>
        <h1>EasySched</h1>
        <small>Cronograma e Lembretes • {totalAtividades} atividade(s) registrada(s)</small>
      </div>

      <nav className="nav-tabs" aria-label="Navegação principal">
        <button
          type="button"
          className={`nav-btn ${abaAtiva === 'cronograma' ? 'ativo' : ''}`}
          onClick={() => onTrocarAba('cronograma')}
        >
          Cronograma
        </button>

        <button
          type="button"
          className={`nav-btn ${abaAtiva === 'formulario' ? 'ativo' : ''}`}
          onClick={() => onTrocarAba('formulario')}
        >
          Nova Atividade
        </button>

        <button
          type="button"
          className={`nav-btn ${abaAtiva === 'relatorios' ? 'ativo' : ''}`}
          onClick={() => onTrocarAba('relatorios')}
        >
          Relatórios
        </button>
      </nav>
    </header>
  );
}