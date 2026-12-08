import { useState, useEffect } from 'react';
import FeedbackBanner from './FeedbackBanner.jsx';

const ESTADO_INICIAL = {
  titulo: '',
  descricao: '',
  data: new Date().toISOString().slice(0, 10),
  horaInicio: '08:00',
  horaFim: '09:00',
  categoriaId: '',
  status: 'pendente',
  ativarLembrete: false,
  antecedencia: '15',
  canalAlerta: 'navegador'
};

export default function AtividadeForm({
  categorias,
  atividadeEmEdicao,
  salvando,
  onSalvar,
  onCancelar
}) {
  const [form, setForm] = useState(ESTADO_INICIAL);
  const [erroValidacao, setErroValidacao] = useState('');

  useEffect(() => {
    setErroValidacao('');
    if (atividadeEmEdicao) {
      setForm({
        titulo: atividadeEmEdicao.titulo || '',
        descricao: atividadeEmEdicao.descricao || '',
        data: atividadeEmEdicao.data || '',
        horaInicio: atividadeEmEdicao.horaInicio || '',
        horaFim: atividadeEmEdicao.horaFim || '',
        categoriaId: String(atividadeEmEdicao.categoriaId || ''),
        status: atividadeEmEdicao.status || 'pendente',
        ativarLembrete: Boolean(atividadeEmEdicao.ativarLembrete),
        antecedencia: atividadeEmEdicao.antecedencia || '15',
        canalAlerta: atividadeEmEdicao.canalAlerta || 'navegador'
      });
    } else {
      setForm({
        ...ESTADO_INICIAL,
        categoriaId: categorias.length > 0 ? String(categorias[0].id) : ''
      });
    }
  }, [atividadeEmEdicao, categorias]);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErroValidacao('');

    if (!form.titulo.trim() || !form.data || !form.horaInicio || !form.horaFim || !form.categoriaId) {
      setErroValidacao('Preencha todos os campos obrigatórios antes de salvar.');
      return;
    }

    if (form.horaFim <= form.horaInicio) {
      setErroValidacao('O horário de término deve ser posterior ao horário de início.');
      return;
    }

    const categoriaSelecionada = categorias.find(
      (c) => String(c.id) === String(form.categoriaId)
    );

    const payload = {
      titulo: form.titulo.trim(),
      descricao: form.descricao.trim(),
      data: form.data,
      horaInicio: form.horaInicio,
      horaFim: form.horaFim,
      categoriaId: Number(form.categoriaId),
      categoria: categoriaSelecionada ? categoriaSelecionada.slug : undefined,
      status: form.status,
      ativarLembrete: form.ativarLembrete,
      antecedencia: form.antecedencia,
      canalAlerta: form.canalAlerta
    };

    try {
      await onSalvar(payload, atividadeEmEdicao?.id || null);
    } catch (err) {
      setErroValidacao(err.message);
    }
  }

  return (
    <section className="form-card">
      <h2>{atividadeEmEdicao ? `Editar Atividade #${atividadeEmEdicao.id}` : 'Cadastrar Nova Atividade'}</h2>

      <FeedbackBanner erro={erroValidacao} />

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grupo">
          <label htmlFor="titulo">Título *</label>
          <input
            id="titulo"
            name="titulo"
            type="text"
            placeholder="Ex.: Aula de Inglês"
            value={form.titulo}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-grupo">
          <label htmlFor="descricao">Descrição</label>
          <textarea
            id="descricao"
            name="descricao"
            rows="3"
            placeholder="Detalhes ou observações da atividade..."
            value={form.descricao}
            onChange={handleChange}
          />
        </div>

        <div className="form-grid">
          <div className="form-grupo">
            <label htmlFor="data">Data *</label>
            <input
              id="data"
              name="data"
              type="date"
              value={form.data}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-grupo">
            <label htmlFor="horaInicio">Hora de Início *</label>
            <input
              id="horaInicio"
              name="horaInicio"
              type="time"
              value={form.horaInicio}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-grupo">
            <label htmlFor="horaFim">Hora de Término *</label>
            <input
              id="horaFim"
              name="horaFim"
              type="time"
              value={form.horaFim}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-grid">
          <div className="form-grupo">
            <label htmlFor="categoriaId">Categoria *</label>
            <select
              id="categoriaId"
              name="categoriaId"
              value={form.categoriaId}
              onChange={handleChange}
              required
            >
              <option value="">Selecione...</option>
              {categorias.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nome}
                </option>
              ))}
            </select>
          </div>

          <div className="form-grupo">
            <label htmlFor="status">Status</label>
            <select id="status" name="status" value={form.status} onChange={handleChange}>
              <option value="pendente">Pendente</option>
              <option value="em_andamento">Em andamento</option>
              <option value="concluido">Concluído</option>
            </select>
          </div>
        </div>

        <label className="checkbox-linha" htmlFor="ativarLembrete">
          <input
            id="ativarLembrete"
            name="ativarLembrete"
            type="checkbox"
            checked={form.ativarLembrete}
            onChange={handleChange}
          />
          Ativar lembrete para esta atividade
        </label>

        {form.ativarLembrete && (
          <div className="form-grid">
            <div className="form-grupo">
              <label htmlFor="antecedencia">Antecedência</label>
              <select
                id="antecedencia"
                name="antecedencia"
                value={form.antecedencia}
                onChange={handleChange}
              >
                <option value="5">5 minutos antes</option>
                <option value="15">15 minutos antes</option>
                <option value="30">30 minutos antes</option>
                <option value="60">1 hora antes</option>
              </select>
            </div>

            <div className="form-grupo">
              <label htmlFor="canalAlerta">Canal de Alerta</label>
              <select
                id="canalAlerta"
                name="canalAlerta"
                value={form.canalAlerta}
                onChange={handleChange}
              >
                <option value="navegador">Notificação no Navegador</option>
                <option value="email">E-mail</option>
                <option value="push">Push Mobile</option>
              </select>
            </div>
          </div>
        )}

        <div className="form-acoes">
          <button
            type="button"
            className="btn btn-secundario"
            onClick={onCancelar}
            disabled={salvando}
          >
            Cancelar
          </button>
          <button type="submit" className="btn btn-primario" disabled={salvando}>
            {salvando
              ? 'Salvando...'
              : atividadeEmEdicao
              ? 'Salvar Alterações'
              : 'Criar Atividade'}
          </button>
        </div>
      </form>
    </section>
  );
}