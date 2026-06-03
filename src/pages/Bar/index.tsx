import { useState } from 'react';
import { Wine, PushPin, Warning, Plus } from '@phosphor-icons/react';
import { Header } from '../../components/Header';
import { BottomNav } from '../../components/BottomNav';
import type { NavTab } from '../../components/BottomNav';
import { Modal } from '../../components/Modal';
import { useDB } from '../../contexts/DBContext';
import { useAuth } from '../../contexts/AuthContext';
import { notif } from '../../components/Toast';
import type { Bebida } from '../../types';

type Aba = 'bebidas' | 'perdas' | 'mural';

const TABS: NavTab[] = [
  { id: 'bebidas', label: 'Bebidas',  Icon: Wine },
  { id: 'perdas',  label: 'Perdas',   Icon: Warning },
  { id: 'mural',   label: 'Mural',    Icon: PushPin },
];

const MOTIVOS = ['Quebra', 'Vazamento', 'Produto vencido', 'Erro de contagem', 'Furto', 'Outro'];

export function BarPage() {
  const { usuario } = useAuth();
  const { db, addPerda, addMural, hoje } = useDB();
  const [aba, setAba] = useState<Aba>('bebidas');
  const [busca, setBusca] = useState('');
  const [modalPerda, setModalPerda] = useState(false);
  const [pBebidaId, setPBebidaId] = useState('');
  const [pQtd, setPQtd] = useState('1');
  const [pMotivo, setPMotivo] = useState('');
  const [modalMural, setModalMural] = useState(false);
  const [textoMural, setTextoMural] = useState('');

  const bebidas = (db.bebidas || []).filter(b => b.ativo);
  const bebidasFiltradas = busca
    ? bebidas.filter(b => b.nome.toLowerCase().includes(busca.toLowerCase()))
    : bebidas;

  const perdasHoje = (db.perdas || []).filter(p => p.data === hoje());
  const mural = (db.mural || []).filter((m: any) => {
    const dest = m.destinatario || 'todos';
    return dest === 'todos' || dest === 'Bar';
  }).slice().reverse();

  function handlePerda() {
    if (!pBebidaId || !pQtd || !pMotivo) { notif('Preencha todos os campos'); return; }
    const bebida = bebidas.find(b => b.id === pBebidaId);
    if (!bebida) return;
    addPerda({
      bebidaId: pBebidaId,
      bebidaNome: bebida.nome,
      quantidade: parseInt(pQtd),
      motivo: pMotivo,
      funcionarioNome: usuario!.nome,
      data: hoje(),
    });
    notif('Perda registrada!');
    setPBebidaId(''); setPQtd('1'); setPMotivo('');
    setModalPerda(false);
  }

  function handleMural() {
    if (!textoMural.trim()) { notif('Digite o recado'); return; }
    addMural({ texto: textoMural.trim(), autor: usuario!.nome, perfil: 'Bar', destino: 'todos', lida: false });
    notif('Recado enviado!');
    setTextoMural('');
    setModalMural(false);
  }

  return (
    <div className="app-screen">
      <Header title="Bar" subtitle={usuario?.nome} />

      <div className="app-body">
        {aba === 'bebidas' && (
          <>
            <input
              className="f-input"
              placeholder="Buscar bebida..."
              value={busca}
              onChange={e => setBusca(e.target.value)}
              style={{ marginBottom: 10 }}
            />
            <div className="sec">{bebidasFiltradas.length} bebidas</div>
            {bebidasFiltradas.length === 0 ? (
              <div className="empty-state">
                <Wine size={48} />
                <p>Nenhuma bebida encontrada</p>
              </div>
            ) : bebidasFiltradas.map((b: Bebida) => (
              <div key={b.id} className="item">
                <div>
                  <div className="nm">{b.nome}</div>
                  {b.codigo && <div className="mt">Código: {b.codigo}</div>}
                </div>
                <span className="badge bv">Ativo</span>
              </div>
            ))}
          </>
        )}

        {aba === 'perdas' && (
          <>
            <button className="btn-gold" onClick={() => setModalPerda(true)} style={{ marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Plus size={18} weight="bold" /> Registrar Perda
            </button>

            <div className="stats">
              <div className="stat">
                <div className="n">{perdasHoje.length}</div>
                <div className="l">Perdas Hoje</div>
              </div>
              <div className="stat">
                <div className="n">{perdasHoje.reduce((s, p) => s + p.quantidade, 0)}</div>
                <div className="l">Unidades</div>
              </div>
            </div>

            <div className="sec">Perdas registradas hoje</div>
            {perdasHoje.length === 0 ? (
              <div className="empty-state">
                <Warning size={48} />
                <p>Nenhuma perda hoje</p>
              </div>
            ) : perdasHoje.map(p => (
              <div key={p.id} className="item">
                <div>
                  <div className="nm">{p.bebidaNome}</div>
                  <div className="mt">{p.motivo} · por {p.funcionarioNome}</div>
                </div>
                <span className="badge br">{p.quantidade} un.</span>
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
              <div className="empty-state">
                <PushPin size={48} />
                <p>Nenhum recado</p>
              </div>
            ) : mural.map((msg: any) => (
              <div key={msg.id} className="card" style={{ marginBottom: 10, borderLeft: msg.urgente ? '3px solid var(--amber)' : undefined }}>
                <div style={{ color: 'var(--text)', fontSize: '.88rem', lineHeight: 1.4 }}>{msg.urgente ? '🔔 ' : '📋 '}{msg.texto}</div>
                <div style={{ color: 'var(--text3)', fontSize: '.65rem', marginTop: 6 }}>Por {msg.autor} · {new Date(msg.criadoEm).toLocaleString('pt-BR', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}</div>
              </div>
            ))}
          </>
        )}
      </div>

      <BottomNav tabs={TABS} active={aba} onChange={v => setAba(v as Aba)} />

      {modalPerda && (
        <Modal title="Registrar Perda" onClose={() => setModalPerda(false)} onConfirm={handlePerda}>
          <label className="f-label">Bebida</label>
          <select className="f-select" value={pBebidaId} onChange={e => setPBebidaId(e.target.value)}>
            <option value="">Selecione...</option>
            {bebidas.map(b => <option key={b.id} value={b.id}>{b.nome}</option>)}
          </select>
          <label className="f-label">Quantidade</label>
          <input className="f-input" type="number" min="1" value={pQtd} onChange={e => setPQtd(e.target.value)} />
          <label className="f-label">Motivo</label>
          <select className="f-select" value={pMotivo} onChange={e => setPMotivo(e.target.value)}>
            <option value="">Selecione...</option>
            {MOTIVOS.map(m => <option key={m}>{m}</option>)}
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
