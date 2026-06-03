import { useState } from 'react';
import { PushPin, Plus } from '@phosphor-icons/react';
import { Header } from '../../components/Header';
import { BottomNav } from '../../components/BottomNav';
import type { NavTab } from '../../components/BottomNav';
import { Modal } from '../../components/Modal';
import { useDB } from '../../contexts/DBContext';
import { useAuth } from '../../contexts/AuthContext';
import { notif } from '../../components/Toast';

interface MuralPageProps {
  title: string;
  perfilKey: string;
  destFilter?: string;
  extraTabs?: NavTab[];
  extraContent?: (aba: string) => React.ReactNode;
}

export function MuralPage({ title, perfilKey, destFilter, extraTabs = [], extraContent }: MuralPageProps) {
  const { usuario } = useAuth();
  const { db, addMural, addChamadoGerente } = useDB();
  const [aba, setAba] = useState(extraTabs.length > 0 ? extraTabs[0].id : 'mural');
  const [modal, setModal] = useState(false);
  const [texto, setTexto] = useState('');
  const [urgente, setUrgente] = useState(false);

  const allTabs: NavTab[] = [
    ...extraTabs,
    { id: 'mural', label: 'Mural', Icon: PushPin },
  ];

  const mural = (db.mural || []).filter((m: any) => {
    const dest = m.destinatario || 'todos';
    if (destFilter) return dest === 'todos' || dest === destFilter;
    return true;
  }).slice().reverse();

  function handleEnviar() {
    if (!texto.trim()) { notif('Digite o recado'); return; }
    addMural({ texto: texto.trim(), autor: usuario!.nome, perfil: perfilKey, destino: 'todos', lida: false, ...(urgente ? { urgente: true } as any : {}) });
    notif('Recado enviado!');
    setTexto(''); setUrgente(false); setModal(false);
  }

  function handleChamarGerente() {
    addChamadoGerente({ de: usuario!.nome, setor: usuario?.setor || perfilKey, msg: `${usuario?.nome} solicitando gerente` });
    notif('Gerente chamado!');
  }

  return (
    <div className="app-screen">
      <Header title={title} subtitle={usuario?.nome} />
      <div className="app-body">
        {aba === 'mural' ? (
          <>
            <button className="btn-gold" onClick={() => setModal(true)} style={{ marginBottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Plus size={18} weight="bold" /> Novo Recado
            </button>
            <button className="btn-r" onClick={handleChamarGerente} style={{ width: '100%', marginBottom: 14, padding: 12, fontFamily: "'DM Sans', sans-serif" }}>
              🔔 Chamar Gerente
            </button>
            {mural.length === 0 ? (
              <div className="empty-state"><PushPin size={48} /><p>Nenhum recado</p></div>
            ) : mural.map((msg: any) => (
              <div key={msg.id} className="card" style={{ marginBottom: 10, borderLeft: msg.urgente ? '3px solid var(--amber)' : undefined }}>
                <div style={{ color: 'var(--text)', fontSize: '.88rem', lineHeight: 1.4 }}>{msg.urgente ? '🔔 ' : '📋 '}{msg.texto}</div>
                <div style={{ color: 'var(--text3)', fontSize: '.65rem', marginTop: 6 }}>Por {msg.autor} · {new Date(msg.criadoEm).toLocaleString('pt-BR', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}</div>
              </div>
            ))}
          </>
        ) : extraContent?.(aba)}
      </div>

      <BottomNav tabs={allTabs} active={aba} onChange={setAba} />

      {modal && (
        <Modal title="Novo Recado" onClose={() => setModal(false)} onConfirm={handleEnviar} confirmLabel="Enviar">
          <textarea className="f-input" style={{ height: 100, resize: 'none' }} placeholder="Digite o recado..." value={texto} onChange={e => setTexto(e.target.value)} autoFocus />
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginTop: 8 }}>
            <input type="checkbox" checked={urgente} onChange={e => setUrgente(e.target.checked)} />
            <span style={{ color: 'var(--amber2)', fontSize: '.8rem', fontWeight: 600 }}>🔔 Urgente</span>
          </label>
        </Modal>
      )}
    </div>
  );
}
