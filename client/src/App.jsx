import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  listarAtividades,
  listarCategorias,
  buscarAtividadePorId,
  criarAtividade,
  atualizarAtividade,
  excluirAtividade
} from './services/api.js';

import Header from './components/Header.jsx';
import FeedbackBanner from './components/FeedbackBanner.jsx';
import ResumoCards from './components/ResumoCards.jsx';
import AtividadeCard from './components/AtividadeCard.jsx';
import AtividadeDetalhesModal from './components/AtividadeDetalhesModal.jsx';
import AtividadeForm from './components/AtividadeForm.jsx';
import RelatorioView from './components/RelatorioView.jsx';

export default function App() {
  // Estados principais dos dados vindos da API
  const [atividades, setAtividades] = useState([]);
  const [categorias, setCategorias] = useState([]);

  // Estados de carregamento, feedback e erros
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [carregandoDetalhes, setCarregandoDetalhes] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  // Estados de navegação e jornada CRUD
  const [abaAtiva, setAbaAtiva] = useState('cronograma');
  const [atividadeVisualizada, setAtividadeVisualizada] = useState(null);
  const [atividadeEmEdicao, setAtividadeEmEdicao] = useState(null);

  // Estados de filtros do cronograma
  const [busca, setBusca] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('todas');
  const [filtroStatus, setFiltroStatus] = useState('todos');

  const carregarDadosIniciais = useCallback(async () => {
    setCarregando(true);
    setErro('');
    try {
      const [listaAtividades, listaCategorias] = await Promise.all([
        listarAtividades(),
        listarCategorias()
      ]);
      setAtividades(listaAtividades);
      setCategorias(listaCategorias);
    } catch (err) {
      setErro(`Falha ao comunicar com a API (${err.message}). Verifique se o servidor está ativo na porta 3000.`);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarDadosIniciais();
  }, [carregarDadosIniciais]);

  const mapaCoresCategoria = useMemo(() => {
    const mapa = {};
    categorias.forEach((cat) => {
      mapa[cat.slug] = cat.cor;
    });
    return mapa;
  }, [categorias]);

  const atividadesFiltradas = useMemo(() => {
    return atividades.filter((item) => {
      const bateBusca =
        !busca.trim() ||
        item.titulo.toLowerCase().includes(busca.toLowerCase()) ||
        (item.descricao || '').toLowerCase().includes(busca.toLowerCase());
      const bateCategoria =
        filtroCategoria === 'todas' || item.categoria === filtroCategoria;
      const bateStatus = filtroStatus === 'todos' || item.status === filtroStatus;
      return bateBusca && bateCategoria && bateStatus;
    });
  }, [atividades, busca, filtroCategoria, filtroStatus]);

  // 1. VISUALIZAR (GET /api/atividades/:id)
  async function handleVisualizar(id) {
    setCarregandoDetalhes(true);
    setErro('');
    try {
      const detalhes = await buscarAtividadePorId(id);
      setAtividadeVisualizada(detalhes);
    } catch (err) {
      setErro(`Não foi possível carregar os detalhes: ${err.message}`);
    } finally {
      setCarregandoDetalhes(false);
    }
  }

  // 2. PREPARAR EDIÇÃO
  function handleIniciarEdicao(atividade) {
    setAtividadeEmEdicao(atividade);
    setSucesso('');
    setAbaAtiva('formulario');
  }

  // 3. CRIAR (POST) ou EDITAR (PUT) + Atualização imediata da UI
  async function handleSalvarAtividade(payload, idEdicao) {
    setSalvando(true);
    setErro('');
    try {
      if (idEdicao) {
        const atualizada = await atualizarAtividade(idEdicao, payload);
        setAtividades((prev) =>
          prev.map((item) => (String(item.id) === String(idEdicao) ? atualizada : item))
        );
        setSucesso(`Atividade "${atualizada.titulo}" atualizada com sucesso.`);
      } else {
        const criada = await criarAtividade(payload);
        setAtividades((prev) => [...prev, criada]);
        setSucesso(`Atividade "${criada.titulo}" cadastrada com sucesso.`);
      }
      setAtividadeEmEdicao(null);
      setAbaAtiva('cronograma');
    } finally {
      setSalvando(false);
    }
  }

  // 4. ALTERNAR STATUS RÁPIDO (PUT)
  async function handleAlternarStatus(atividade, novoStatus) {
    setSalvando(true);
    setErro('');
    try {
      const payload = {
        titulo: atividade.titulo,
        descricao: atividade.descricao || '',
        data: atividade.data,
        horaInicio: atividade.horaInicio,
        horaFim: atividade.horaFim,
        categoriaId: atividade.categoriaId,
        categoria: atividade.categoria,
        status: novoStatus,
        ativarLembrete: Boolean(atividade.ativarLembrete),
        antecedencia: atividade.antecedencia || '15',
        canalAlerta: atividade.canalAlerta || 'navegador'
      };
      const atualizada = await atualizarAtividade(atividade.id, payload);
      setAtividades((prev) =>
        prev.map((item) => (String(item.id) === String(atividade.id) ? atualizada : item))
      );
      setSucesso(`Status de "${atualizada.titulo}" alterado para ${atualizada.statusRotulo}.`);
    } catch (err) {
      setErro(`Erro ao atualizar status: ${err.message}`);
    } finally {
      setSalvando(false);
    }
  }

  // 5. EXCLUIR (DELETE) + Atualização imediata da UI
  async function handleExcluir(atividade) {
    const confirmou = window.confirm(
      `Deseja realmente excluir a atividade "${atividade.titulo}"?`
    );
    if (!confirmou) return;

    setSalvando(true);
    setErro('');
    try {
      await excluirAtividade(atividade.id);
      setAtividades((prev) =>
        prev.filter((item) => String(item.id) !== String(atividade.id))
      );
      setSucesso(`Atividade "${atividade.titulo}" excluída com sucesso.`);
    } catch (err) {
      setErro(`Erro ao excluir atividade: ${err.message}`);
    } finally {
      setSalvando(false);
    }
  }

  function handleTrocarAba(novaAba) {
    if (novaAba === 'formulario') {
      setAtividadeEmEdicao(null);
    }
    setAbaAtiva(novaAba);
  }

  return (
    <div>
      <Header
        abaAtiva={abaAtiva}
        onTrocarAba={handleTrocarAba}
        totalAtividades={atividades.length}
      />

      <main className="container">
        <FeedbackBanner
          carregando={carregando}
          erro={erro}
          sucesso={sucesso}
          onTentarNovamente={carregarDadosIniciais}
          onFecharSucesso={() => setSucesso('')}
        />

        {abaAtiva === 'cronograma' && (
          <>
            <ResumoCards atividades={atividades} />

            <div className="filtros-bar">
              <div className="filtros-controles">
                <input
                  type="search"
                  placeholder="Buscar por título ou descrição..."
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                />

                <select
                  value={filtroCategoria}
                  onChange={(e) => setFiltroCategoria(e.target.value)}
                >
                  <option value="todas">Todas as categorias</option>
                  {categorias.map((cat) => (
                    <option key={cat.id} value={cat.slug}>
                      {cat.nome}
                    </option>
                  ))}
                </select>

                <select
                  value={filtroStatus}
                  onChange={(e) => setFiltroStatus(e.target.value)}
                >
                  <option value="todos">Todos os status</option>
                  <option value="pendente">Pendente</option>
                  <option value="em_andamento">Em andamento</option>
                  <option value="concluido">Concluído</option>
                </select>
              </div>

              <button
                type="button"
                className="btn btn-primario"
                onClick={() => handleTrocarAba('formulario')}
              >
                + Nova Atividade
              </button>
            </div>

            {!carregando && atividadesFiltradas.length === 0 ? (
              <div className="estado-vazio">
                <p>Nenhuma atividade encontrada para os critérios atuais.</p>
                <button
                  type="button"
                  className="btn btn-primario"
                  style={{ marginTop: '0.85rem' }}
                  onClick={() => handleTrocarAba('formulario')}
                >
                  Cadastrar Primeira Atividade
                </button>
              </div>
            ) : (
              <section className="atividades-lista" aria-label="Lista de atividades">
                {atividadesFiltradas.map((atividade) => (
                  <AtividadeCard
                    key={atividade.id}
                    atividade={atividade}
                    corCategoria={mapaCoresCategoria[atividade.categoria]}
                    onVisualizar={handleVisualizar}
                    onEditar={handleIniciarEdicao}
                    onExcluir={handleExcluir}
                    onAlternarStatus={handleAlternarStatus}
                    processando={salvando}
                  />
                ))}
              </section>
            )}
          </>
        )}

        {abaAtiva === 'formulario' && (
          <AtividadeForm
            categorias={categorias}
            atividadeEmEdicao={atividadeEmEdicao}
            salvando={salvando}
            onSalvar={handleSalvarAtividade}
            onCancelar={() => {
              setAtividadeEmEdicao(null);
              setAbaAtiva('cronograma');
            }}
          />
        )}

        {abaAtiva === 'relatorios' && (
          <RelatorioView atividades={atividades} categorias={categorias} />
        )}
      </main>

      <AtividadeDetalhesModal
        atividade={atividadeVisualizada}
        corCategoria={
          atividadeVisualizada ? mapaCoresCategoria[atividadeVisualizada.categoria] : undefined
        }
        carregando={carregandoDetalhes}
        onFechar={() => setAtividadeVisualizada(null)}
        onEditar={handleIniciarEdicao}
        onExcluir={handleExcluir}
      />
    </div>
  );
}