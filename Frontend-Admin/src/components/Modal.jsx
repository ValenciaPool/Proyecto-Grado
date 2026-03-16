import React from 'react';

const Modal = ({ children, onClose, width = '90%', maxWidth = 900 }) => {
  return (
    <div className="modal-backdrop" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ width, maxWidth, background: '#fff', padding: 20, borderRadius: 12, maxHeight: '90%', overflowY: 'auto', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '10px' }}>
          <button className="form-button danger" onClick={onClose}>Cerrar</button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;
