import { useState } from 'react';
import { Briefcase, PushPin, Users, Plus } from '@phosphor-icons/react';
import { Header } from '../../components/Header';
import { BottomNav } from '../../components/BottomNav';
import type { NavTab } from '../../components/BottomNav';
import { Modal } from '../../components/Modal';
import { useDB } from '../../contexts/DBContext';
import { useAuth } from '../../contexts/AuthContext';
import { notif } from '../../components/Toast';

type Aba = 'rh' | 'compras' | 'mural';

const TABS: NavTab[] = [
  { id: 'rh',      label: 'RH',      Icon: Users },
  { id: 'compras', label: 'Compras', Icon: Briefcase },
  { id: 'mural',   label: 'Mural',   Icon: PushPin },
];

export function SuportePage() {
  const { usuario } = useAuth();
  const { db, addFalta, addMural, addSolicitacaoEstoque, hoje } = useDB();
  const [aba, setAba] = useState<Aba>('rh');
  const [modalFalta, setModalFalta] = useState(false);
  const [fFuncId, setFFuncId] = useState('');
  const [fData, setFData] = useState(hoje());
  const [fJust, setFJust] = useState('');
  const [modalMural, setModalMural] = useState(false);
  const [textoMural, setTextoMural] = useState('');
  const [modalCompra, setModalCompra] = useState(false);
  const [cProduto, setCProduto] = useState('');
  const [cQtd, setCQtd] = useState('');
  const [cUrgencia, setCUrgencia] = useState<'normal' | 'urgente'>('normal');

  const faltas = (db.faltas || []).slice().reverse().slice(0, 30);
  const mural = (db.mural || []).filter((m: any) => {
    const dest = m.destinatario || 'todos';
    return dest === 'todos' || dest === 'Suporte' || dest === 'RH';
  }).slice().reverse();
  const solicitacoes = (db.solicitacoesEstoque || []).slice().reverse().slice(0, 20);

  function handleFalta() {
    const func = db.funcionarios.find(f => f.id === fFuncId);
    if (!func) { notif('Selecione funcionário'); return; }
    addFalta({ funcionarioId: func.id, funcionarioNome: func.nome, data: fData, justificativa: fJust });
    notif('Falta registrada!');
    setFFuncId(''); setFData(hoje()); setFJust('');
    setModalFalta(false);
  }

  function handleMural() {
    if (!textoMural.trim()) { notif('Digite o recado'); return; }
    addMural({ texto: textoMural.trim(), autor: usuario!.nome, perfil: 'Suporte', destino: 'todos', lida: false });
    notif('Enviado!'); setTextoMural(''); setModalMural(false);
  }

  function handleCompra() {
    if (!cProduto.trim() || !cQtd.trim()) { notif('Preencha produto e quantidade'); return; }
    addSolicitacaoEstoque({ produto: cProduto, quantidade: cQtd, urgencia: cUrgencia, setor: 'Compras', solicitanteNome: usuario!.nome, status: 'pendente' });
    notif('Solicitação de compra enviada!');
    setCProduto(''); setCQtd(''); setCUrgencia('normal');
    setModalCompra(false);
  }

  return (
    <div className="app-screen">
      <Header title="Compras / RH" subtitle={usuario?.nome} />
      <div className="app-body">
        {aba === 'rh' && (
          <>
            <button className="btn-gold" onClick={() => setModalFalta(true)} style={{ marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Plus size={18} weight="bold" /> Registrar Falta
            </button>
            <div className="stats">
              <div className="stat">
                <div className="n">{(db.faltas || []).filter(f => f.data === hoje()).length}</div>
                <div className="l">Faltas Hoje</div>
              </div>
              <div className="stat">
                <div className="n">{db.funcionarios.length}</div>
                <div className="l">Funcionários</div>
              </div>
            </div>
            <div className="sec">Faltas registradas</div>
            {faltas.length === 0 ? (
              <div className="empty-state"><Users size={48} /><p>Nenhuma falta registrada</p></div>
            ) : faltas.map(f => (
              <div key={f.id} className="item">
                <div>
                  <div className="nm">{f.funcionarioNome}</div>
                  <div className="mt">{f.data}{f.justificativa ? ` · ${f.justificativa}` : ''}</div>
                </div>
                <span className="badge br">Falta</span>
              </div>
            ))}
          </>
        )}

        {aba === 'compras' && (
          <>
            <button className="btn-gold" onClick={() => setModalCompra(true)} style={{ marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Plus size={18} weight="bold" /> Solicitar Compra
            </button>
            <div className="sec">Solicitações</div>
            {solicitacoes.length === 0 ? (
              <div className="empty-state"><Briefcase size={48} /><p>Nenhuma solicitação</p></div>
            ) : solicitacoes.map(s => (
              <div key={s.id} className="item">
                <div>
                  <div className="nm">{s.produto}</div>
                  <div className="mt">Qtd: {s.quantidade} · {s.setor}</div>
                </div>
                <span className={`badge ${s.status === 'atendida' ? 'bv' : s.urgencia === 'urgente' ? 'br' : 'ba'}`}>{s.status}</span>
              </div>
            ))}
          </>
        )}

        {aba === 'mural' && (
          <>
            <button className="btn-gold" onClick={() => setModalMural(true)} style={{ marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Plus size={18} weight="bold" /> Novo Recado
            </button>
            {mural.length === 0 ? (
              <div className="empty-state"><PushPin size={48} /><p>Nenhum recado</p></div>
            ) : mural.map((msg: any) => (
              <div key={msg.id} className="card" style={{ marginBottom: 10, borderLeft: msg.urgente ? '3px solid var(--amber)' : undefined }}>
                <div style={{ color: 'var(--text)', fontSize: '.88rem', lineHeight: 1.4 }}>{msg.urgente ? '🔔 ' : '📋 '}{msg.texto}</div>
                <div style={{ color: 'var(--text3)', fontSize: '.65rem', marginTop: 6 }}>Por {msg.autor}</div>
              </div>
            ))}
          </>
        )}
      </div>
      <BottomNav tabs={TABS} active={aba} onChange={v => setAba(v as Aba)} />
      {modalFalta && (
        <Modal title="Registrar Falta" onClose={() => setModalFalta(false)} onConfirm={handleFalta}>
          <label className="f-label">Funcionário</label>
          <select className="f-select" value={fFuncId} onChange={e => setFFuncId(e.target.value)}>
            <option value="">Selecione...</option>
            {[...db.funcionarios].sort((a, b) => a.nome.localeCompare(b.nome)).map(f => <option key={f.id} value={f.id}>{f.nome}</option>)}
          </select>
          <label className="f-label">Data</label>
          <input className="f-input" type="date" value={fData} onChange={e => setFData(e.target.value)} />
          <label className="f-label">Justificativa (opcional)</label>
          <input className="f-input" placeholder="Motivo da falta" value={fJust} onChange={e => setFJust(e.target.value)} />
        </Modal>
      )}
      {modalCompra && (
        <Modal title="Solicitar Compra" onClose={() => setModalCompra(false)} onConfirm={handleCompra}>
          <label className="f-label">Produto</label>
          <input className="f-input" placeholder="Nome do produto" value={cProduto} onChange={e => setCProduto(e.target.value)} autoFocus />
          <label className="f-label">Quantidade</label>
          <input className="f-input" placeholder="Ex: 5 kg, 2 cx..." value={cQtd} onChange={e => setCQtd(e.target.value)} />
          <label className="f-label">Urgência</label>
          <select className="f-select" value={cUrgencia} onChange={e => setCUrgencia(e.target.value as any)}>
            <option value="normal">Normal</option>
            <option value="urgente">Urgente</option>
          </select>
        </Modal>
      )}
      {modalMural && (
        <Modal title="Novo Recado" onClose={() => setModalMural(false)} onConfirm={handleMural} confirmLabel="Enviar">
          <textarea className="f-input" style={{ height: 100, resize: 'none' }} placeholder="Digite o recado..." value={textoMural} onChange={e => setTextoMural(e.target.value)} autoFocus />
        </Modal>
      )}
    </div>
  );
}
