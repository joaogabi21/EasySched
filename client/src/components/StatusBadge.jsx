const ROTULOS_STATUS = {
  pendente: 'Pendente',
  em_andamento: 'Em andamento',
  concluido: 'Concluído'
};

export function StatusBadge({ status, rotulo }) {
  const classe = `badge badge-${status || 'pendente'}`;
  return <span className={classe}>{rotulo || ROTULOS_STATUS[status] || status}</span>;
}

export function CategoriaBadge({ nome, cor = '#2563eb' }) {
  return (
    <span
      className="badge"
      style={{
        backgroundColor: `${cor}1A`,
        color: cor,
        border: `1px solid ${cor}40`
      }}
    >
      {nome}
    </span>
  );
}