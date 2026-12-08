const API_BASE_URL = 'http://localhost:3000/api';

async function tratarResposta(response) {
  const dados = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detalhes =
      Array.isArray(dados.detalhes) && dados.detalhes.length > 0
        ? dados.detalhes.join(' ')
        : '';
    throw new Error(detalhes || dados.erro || `Erro HTTP ${response.status}`);
  }

  return dados;
}

export async function listarCategorias() {
  const response = await fetch(`${API_BASE_URL}/categorias`);
  return tratarResposta(response);
}

export async function listarAtividades() {
  const response = await fetch(`${API_BASE_URL}/atividades`);
  return tratarResposta(response);
}

export async function buscarAtividadePorId(id) {
  const response = await fetch(`${API_BASE_URL}/atividades/${encodeURIComponent(id)}`);
  return tratarResposta(response);
}

export async function criarAtividade(payload) {
  const response = await fetch(`${API_BASE_URL}/atividades`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return tratarResposta(response);
}

export async function atualizarAtividade(id, payload) {
  const response = await fetch(`${API_BASE_URL}/atividades/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return tratarResposta(response);
}

export async function excluirAtividade(id) {
  const response = await fetch(`${API_BASE_URL}/atividades/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  });
  return tratarResposta(response);
}