import { useEffect } from 'react';
import styles from './Modal.module.css';

interface ModalProps {
  title: string;
  onClose: () => void;
  onConfirm?: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmClass?: string;
  children: React.ReactNode;
}

export function Modal({ title, onClose, onConfirm, confirmLabel = 'Confirmar', cancelLabel = 'Cancelar', confirmClass = 'btn-gold', children }: ModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-box">
        <div className="modal-title">{title}</div>
        <div className={styles.body}>{children}</div>
        <div className="modal-actions">
          {onConfirm && (
            <button className={confirmClass} onClick={onConfirm}>{confirmLabel}</button>
          )}
          <button className="btn-r" onClick={onClose}>{cancelLabel}</button>
        </div>
      </div>
    </div>
  );
}
