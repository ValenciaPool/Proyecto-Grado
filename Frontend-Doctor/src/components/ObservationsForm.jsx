import React, { useState } from 'react';
import { toast } from 'react-toastify';

const ObservationsForm = ({ appointment, onSave, onClose }) => {
  const [motivo, setMotivo] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!motivo || !observaciones) {
      toast.error('Por favor completa ambos campos');
      return;
    }
    setSaving(true);
    try {
      const res = await onSave(motivo, observaciones);
      setMotivo('');
      setObservaciones('');
      if (onClose) onClose();
      return res;
    } catch (err) {
      // onSave handles toast
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{display:'flex',flexDirection:'column',gap:8}}>
      <label>Motivo de consulta</label>
      <input value={motivo} onChange={(e)=>setMotivo(e.target.value)} />
      <label>Observaciones</label>
      <textarea value={observaciones} onChange={(e)=>setObservaciones(e.target.value)} rows={4} />
      <div style={{display:'flex',gap:8}}>
        <button className="form-button" type="submit" disabled={saving}>{saving ? 'Guardando...' : 'Guardar Observaciones'}</button>
        <button type="button" className="form-button" onClick={() => { if (onClose) onClose(); }} style={{background:'#ccc',color:'#000'}}>Cancelar</button>
      </div>
    </form>
  )
}

export default ObservationsForm;
