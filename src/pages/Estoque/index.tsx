import { useState } from 'react';
import { Package, PushPin, Plus, Check } from '@phosphor-icons/react';
import { Header } from '../../components/Header';
import { BottomNav } from '../../components/BottomNav';
import type { NavTab } from '../../components/BottomNav';
import { Modal } from '../../components/Modal';
import { useDB } from '../../contexts/DBContext';
import { useAuth } from '../../contexts/AuthContext';
import { notif } from '../../components/Toast';

type Aba = 'estoque' | 'solicitacoes' | 'mural';

const TABS: NavTab[] = [
  { id: 'estoque',      label: 'Estoque',       Icon: Package },
  { id: 'solicitacoes', label: 'Solicitações',   Icon: Plus },
  { id: 'mural',        label: 'Mural',          Icon: PushPin },
];

export function EstoquePage() {
  const { usuario } = useAuth();
  const { db, addSolicitacaoEstoque, save, addMural } = useDB();
  const [aba, setAba] = useState<Aba>('estoque');
  const [busca, setBusca] = useState('');
  const [modalSol, setModalSol] = useState(false);
  const [solProduto, setSolProduto] = useState('');
  const [solQtd, setSolQtd] = useState('');
  const [solUrgencia, setSolUrgencia] = useState<'normal' | 'urgente'>('normal');
  const [modalMural, setModalMural] = useState(false);
  const [textoMural, setTextoMural] = useState('');

  const produtos = (db.produtosEstoque || []).filter(p => p.ativo);
  const prodFiltrados = busca ? produtos.filter(p => p.nome.toLowerCase().includes(busca.toLowerCase())) : produtos;
  const categorias = [...new Set(prodFiltrados.map(p => p.categoria))].sort();
  const solicitacoes = (db.solicitacoesEstoque || []).slice().reverse().slice(0, 50);
  const mural = (db.mural || []).filter((m: any) => {
    const dest = m.destinatario || 'todos';
    return dest === 'todos' || dest === 'Estoque';
  }).slice().reverse();

  function handleSolicitar() {
    if (!solProduto.trim() || !solQtd.trim()) { notif('Preencha produto e quantidade'); return; }
    addSolicitacaoEstoque({ produto: solProduto, quantidade: solQtd, urgencia: solUrgencia, setor: 'Estoque', solicitanteNome: usuario!.nome, status: 'pendente' });
    notif('Solicitação enviada!');
    setSolProduto(''); setSolQtd(''); setSolUrgencia('normal');
    setModalSol(false);
  }

  function handleAtender(id: string) {
    save({ solicitacoesEstoque: (db.solicitacoesEstoque || []).map(s => s.id === id ? { ...s, status: 'atendida' } : s) });
    notif('Solicitação atendida');
  }

  function handleMural() {
    if (!textoMural.trim()) { notif('Digite o recado'); return; }
    addMural({ texto: textoMural.trim(), autor: usuario!.nome, perfil: 'Estoque', destino: 'todos', lida: false });
    notif('Enviado!'); setTextoMural(''); setModalMural(false);
  }

  return (
    <div className="app-screen">
      <Header title="Estoque" subtitle={usuario?.nome} />
      <div className="app-body">
        {aba === 'estoque' && (
          <>
            <input className="f-input" placeholder="Buscar produto..." value={busca} onChange={e => setBusca(e.target.value)} style={{ marginBottom: 10 }} />
            {categorias.map(cat => (
              <div key={cat}>
                <div className="sec">{cat}</div>
                {prodFiltrados.filter(p => p.categoria === cat).map(p => (
                  <div key={p.id} className="item" style={{ marginBottom: 6 }}>
                    <div>
                      <div className="nm">{p.nome}</div>
                      <div className="mt">{p.unidade}</div>
                    </div>
                    <span className="badge ba">{p.unidade}</span>
                  </div>
                ))}
              </div>
            ))}
          </>
        )}

        {aba === 'solicitacoes' && (
          <>
            <button className="btn-gold" onClick={() => setModalSol(true)} style={{ marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Plus size={18} weight="bold" /> Nova Solicitação
            </button>
            <div className="sec">Solicitações</div>
            {solicitacoes.length === 0 ? (
              <div className="empty-state"><Package size={48} /><p>Nenhuma solicitação</p></div>
            ) : solicitacoes.map(s => (
              <div key={s.id} className="item">
                <div>
                  <div className="nm">{s.produto}</div>
                  <div className="mt">Qtd: {s.quantidade} · {s.solicitanteNome}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-end' }}>
                  <span className={`badge ${s.status === 'atendida' ? 'bv' : s.urgencia === 'urgente' ? 'br' : 'ba'}`}>{s.status}</span>
                  {s.status === 'pendente' && (
                    <button className="btn-g" style={{ padding: '4px 8px', fontSize: '.6rem' }} onClick={() => handleAtender(s.id)}>
                      <Check size={10} weight="bold" />
                    </button>
                  )}
                </div>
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
      {modalSol && (
        <Modal title="Nova Solicitação" onClose={() => setModalSol(false)} onConfirm={handleSolicitar}>
          <label className="f-label">Produto</label>
          <input className="f-input" placeholder="Nome do produto" value={solProduto} onChange={e => setSolProduto(e.target.value)} autoFocus />
          <label className="f-label">Quantidade</label>
          <input className="f-input" placeholder="Ex: 5 kg, 2 caixas..." value={solQtd} onChange={e => setSolQtd(e.target.value)} />
          <label className="f-label">Urgência</label>
          <select className="f-select" value={solUrgencia} onChange={e => setSolUrgencia(e.target.value as any)}>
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
