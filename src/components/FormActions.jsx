export default function FormActions({ submitting=false }) {
  return (
    <div className="mt-6 flex gap-2">
      <button type="submit" disabled={submitting} className="btn btn-primary">
        {submitting ? "Salvando..." : "Salvar"}
      </button>
      <button type="reset" className="btn btn-ghost">Limpar</button>
    </div>
  );
}
