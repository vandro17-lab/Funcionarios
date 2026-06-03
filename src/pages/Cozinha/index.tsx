import { useState } from 'react';
import { CookingPot, PushPin, ClipboardText, Plus, Check } from '@phosphor-icons/react';
import { Header } from '../../components/Header';
import { BottomNav } from '../../components/BottomNav';
import type { NavTab } from '../../components/BottomNav';
import { Modal } from '../../components/Modal';
import { useDB } from '../../contexts/DBContext';
import { useAuth } from '../../contexts/AuthContext';
import { notif } from '../../components/Toast';
import type { MuralMsg } from '../../types';

type Aba = 'pedidos' | 'mural' | 'abertura';

const TABS: NavTab[] = [
  { id: 'pedidos',  label: 'Pedidos',  Icon: CookingPot },
  { id: 'mural',    label: 'Mural',    Icon: PushPin },
  { id: 'abertura', label: 'Abertura', Icon: ClipboardText },
];

export function CozinhaPage() {
  const { usuario } = useAuth();
  const { db, updatePedido, addMural, registrarAberturaSetor, hoje } = useDB();
  const [aba, setAba] = useState<Aba>('pedidos');
  const [modalMural, setModalMural] = useState(false);
  const [textoMural, setTextoMural] = useState('');
  const [urgente, setUrgente] = useState(false);
  const [modalAbertura, setModalAbertura] = useState(false);
  const [obsAbertura, setObsAbertura] = useState('');

  const pedidosCozinha = (db.pedidos || []).filter(p => p.status === 'pendente' || p.status === 'preparo');
  const pedidosProntos = (db.pedidos || []).filter(p => p.status === 'pronto');
  const mural = (db.mural || []).filter((m: MuralMsg) => {
    const dest = (m as any).destinatario || 'todos';
    return dest === 'todos' || dest === 'Cozinha';
  }).slice().reverse();

  const aberturaHoje = (db.aberturasCozinha || []).find(a => a.data === hoje() && a.setor === 'Cozinha');

  function handleMuralEnviar() {
    if (!textoMural.trim()) { notif('Digite o recado'); return; }
    addMural({ texto: textoMural.trim(), autor: usuario!.nome, perfil: 'Cozinheira', destino: 'todos', lida: false, ...(urgente ? { urgente: true } as any : {}) });
    notif('Recado enviado!');
    setTextoMural('');
    setUrgente(false);
    setModalMural(false);
  }

  function handleAbertura() {
    registrarAberturaSetor('Cozinha', usuario!.nome, obsAbertura);
    notif('Abertura registrada!');
    setObsAbertura('');
    setModalAbertura(false);
  }

  function handleStatus(pedidoId: string, status: 'preparo' | 'pronto' | 'entregue') {
    updatePedido(pedidoId, { status });
    notif(`Pedido marcado como ${status}`);
  }

  function fmtHora(iso: string) {
    return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  return (
    <div className="app-screen">
      <Header title="Cozinha" subtitle={usuario?.nome} />

      <div className="app-body">
        {aba === 'pedidos' && (
          <>
            <div className="stats">
              <div className="stat">
                <div className="n">{pedidosCozinha.length}</div>
                <div className="l">Em preparo</div>
              </div>
              <div className="stat">
                <div className="n">{pedidosProntos.length}</div>
                <div className="l">Prontos</div>
              </div>
            </div>

            <div className="sec">Aguardando / Em preparo</div>
            {pedidosCozinha.length === 0 ? (
              <div className="empty-state">
                <CookingPot size={48} />
                <p>Nenhum pedido pendente</p>
              </div>
            ) : pedidosCozinha.map(p => (
              <div key={p.id} className="card" style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ fontFamily: 'Cormorant Garamond, serif', color: 'var(--gold2)', fontSize: '1rem', fontWeight: 700 }}>
                    Mesa {p.mesaNumero}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <span className={`badge ${p.status === 'preparo' ? 'ba' : 'br'}`}>{p.status}</span>
                    <span style={{ color: 'var(--text3)', fontSize: '.65rem' }}>{fmtHora(p.criadoEm)}</span>
                  </div>
                </div>
                {p.itens.map(item => (
                  <div key={item.id} style={{ color: 'var(--text)', fontSize: '.85rem', marginBottom: 4 }}>
                    {item.quantidade}x {item.nome}
                    {item.obs && <span style={{ color: 'var(--text2)', fontSize: '.75rem' }}> ({item.obs})</span>}
                  </div>
                ))}
                {p.obs && <div style={{ color: 'var(--amber2)', fontSize: '.75rem', marginTop: 6 }}>Obs: {p.obs}</div>}
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  {p.status === 'pendente' && (
                    <button className="btn-e" onClick={() => handleStatus(p.id, 'preparo')}>
                      Em preparo
                    </button>
                  )}
                  {p.status === 'preparo' && (
                    <button className="btn-g" onClick={() => handleStatus(p.id, 'pronto')} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Check size={14} weight="bold" /> Pronto
                    </button>
                  )}
                </div>
              </div>
            ))}

            {pedidosProntos.length > 0 && (
              <>
                <div className="sec" style={{ marginTop: 14 }}>Prontos para entrega</div>
                {pedidosProntos.map(p => (
                  <div key={p.id} className="item">
                    <div>
                      <div className="nm">Mesa {p.mesaNumero}</div>
                      <div className="mt">{p.itens.map(i => `${i.quantidade}x ${i.nome}`).join(', ')}</div>
                    </div>
                    <button className="btn-g" onClick={() => handleStatus(p.id, 'entregue')} style={{ fontSize: '.65rem', padding: '5px 10px' }}>
                      Entregue
                    </button>
                  </div>
                ))}
              </>
            )}
          </>
        )}

        {aba === 'mural' && (
          <>
            <button className="btn-gold" onClick={() => setModalMural(true)} style={{ marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Plus size={18} weight="bold" /> Novo Recado
            </button>
            {mural.length === 0 ? (
              <div className="empty-state">
                <PushPin size={48} />
                <p>Nenhum recado</p>
              </div>
            ) : mural.map((msg: MuralMsg) => (
              <div key={msg.id} className="card" style={{ marginBottom: 10, borderLeft: (msg as any).urgente ? '3px solid var(--amber)' : undefined }}>
                <div style={{ color: 'var(--text)', fontSize: '.88rem', lineHeight: 1.4 }}>
                  {(msg as any).urgente ? '🔔 ' : '📋 '}{msg.texto}
                </div>
                <div style={{ color: 'var(--text3)', fontSize: '.65rem', marginTop: 6 }}>
                  Por {msg.autor} · {new Date(msg.criadoEm).toLocaleString('pt-BR', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}
                </div>
              </div>
            ))}
          </>
        )}

        {aba === 'abertura' && (
          <>
            <div className="card" style={{ marginBottom: 14 }}>
              <div className="card-title"><ClipboardText size={18} weight="fill" style={{ color: 'var(--gold2)' }} /> Abertura do Dia</div>
              {aberturaHoje ? (
                <div>
                  <div style={{ color: '#5ce880', fontWeight: 600, marginBottom: 6 }}>✓ Abertura registrada</div>
                  <div style={{ color: 'var(--text2)', fontSize: '.8rem' }}>Por {aberturaHoje.funcionarioNome} às {aberturaHoje.hora}</div>
                  {aberturaHoje.obs && <div style={{ color: 'var(--text2)', fontSize: '.78rem', marginTop: 4 }}>Obs: {aberturaHoje.obs}</div>}
                </div>
              ) : (
                <div>
                  <div style={{ color: 'var(--text2)', fontSize: '.82rem', marginBottom: 12 }}>
                    Registre a abertura da cozinha para hoje.
                  </div>
                  <button className="btn-gold" onClick={() => setModalAbertura(true)}>
                    Registrar Abertura
                  </button>
                </div>
              )}
            </div>

            <div className="card">
              <div className="card-title">📅 Histórico</div>
              {(db.aberturasCozinha || []).filter(a => a.setor === 'Cozinha').slice().reverse().slice(0, 10).map(a => (
                <div key={a.id} className="item" style={{ marginBottom: 6 }}>
                  <div>
                    <div className="nm">{a.funcionarioNome}</div>
                    <div className="mt">{a.data} às {a.hora}</div>
                  </div>
                  <span className="badge bv">OK</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <BottomNav tabs={TABS} active={aba} onChange={v => setAba(v as Aba)} />

      {modalMural && (
        <Modal title="Novo Recado" onClose={() => setModalMural(false)} onConfirm={handleMuralEnviar} confirmLabel="Enviar">
          <textarea
            className="f-input"
            style={{ height: 100, resize: 'none' }}
            placeholder="Digite o recado..."
            value={textoMural}
            onChange={e => setTextoMural(e.target.value)}
            autoFocus
          />
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <input type="checkbox" checked={urgente} onChange={e => setUrgente(e.target.checked)} />
            <span style={{ color: 'var(--amber2)', fontSize: '.8rem', fontWeight: 600 }}>🔔 Urgente</span>
          </label>
        </Modal>
      )}

      {modalAbertura && (
        <Modal title="Abertura da Cozinha" onClose={() => setModalAbertura(false)} onConfirm={handleAbertura} confirmLabel="Registrar">
          <div style={{ color: 'var(--text2)', fontSize: '.82rem', marginBottom: 12 }}>
            Confirme a abertura da cozinha em {new Date().toLocaleDateString('pt-BR')}.
          </div>
          <label className="f-label">Observações (opcional)</label>
          <textarea
            className="f-input"
            style={{ height: 80, resize: 'none' }}
            placeholder="Alguma observação sobre a abertura?"
            value={obsAbertura}
            onChange={e => setObsAbertura(e.target.value)}
          />
        </Modal>
      )}
    </div>
  );
}
