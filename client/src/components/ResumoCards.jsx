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

export default function ResumoCards({ atividades }) {
  const total = atividades.length;
  const pendentes = atividades.filter((a) => a.status === 'pendente').length;
  const emAndamento = atividades.filter((a) => a.status === 'em_andamento').length;
  const concluidas = atividades.filter((a) => a.status === 'concluido').length;
  const minutosTotais = atividades.reduce(
    (acc, a) => acc + calcularMinutos(a.horaInicio, a.horaFim),
    0
  );

  return (
    <section className="resumo-grid" aria-label="Resumo geral das atividades">
      <article className="resumo-card">
        <span>Total</span>
        <strong>{total}</strong>
      </article>
      <article className="resumo-card">
        <span>Pendentes</span>
        <strong>{pendentes}</strong>
      </article>
      <article className="resumo-card">
        <span>Em Andamento</span>
        <strong>{emAndamento}</strong>
      </article>
      <article className="resumo-card">
        <span>Concluídas</span>
        <strong>{concluidas}</strong>
      </article>
      <article className="resumo-card">
        <span>Carga Planejada</span>
        <strong>{formatarHoras(minutosTotais)}</strong>
      </article>
    </section>
  );
}