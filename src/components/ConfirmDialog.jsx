export function ConfirmDialog({ open, title, message, onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/50 grid place-items-center z-50">
      <div className="bg-base-100 rounded-xl p-6 w-full max-w-md shadow-xl">
        <h3 className="text-lg font-medium mb-2">{title}</h3>
        <p className="mb-4 opacity-80">{message}</p>
        <div className="flex justify-end gap-2">
          <button className="btn btn-ghost" onClick={onCancel}>Cancelar</button>
          <button className="btn btn-error" onClick={onConfirm}>Confirmar</button>
        </div>
      </div>
    </div>
  );
}
