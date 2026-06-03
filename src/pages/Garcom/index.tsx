import { useState } from 'react';
import { ForkKnife, Table, PushPin, CalendarCheck, Plus, CurrencyDollar, Trash, Bell } from '@phosphor-icons/react';
import { Header } from '../../components/Header';
import { BottomNav } from '../../components/BottomNav';
import type { NavTab } from '../../components/BottomNav';
import { Modal } from '../../components/Modal';
import { useDB } from '../../contexts/DBContext';
import { useAuth } from '../../contexts/AuthContext';
import { notif } from '../../components/Toast';
import type { Mesa, MuralMsg } from '../../types';
import styles from './Garcom.module.css';

type Aba = 'mesas' | 'mural' | 'reservas';

const TABS: NavTab[] = [
  { id: 'mesas',    label: 'Mesas',    Icon: Table },
  { id: 'mural',    label: 'Recados',  Icon: PushPin },
  { id: 'reservas', label: 'Reservas', Icon: CalendarCheck },
];

const FORMAS_PGTO = ['Dinheiro', 'Cartão Débito', 'Cartão Crédito', 'Pix', 'Outro'];

export function GarcomPage() {
  const { usuario } = useAuth();
  const { db, abrirMesa, fecharMesa, save, addMural, addChamadoGerente, uid, hoje, hora } = useDB();
  const [aba, setAba] = useState<Aba>('mesas');
  const [modalNovaMesa, setModalNovaMesa] = useState(false);
  const [modalMesa, setModalMesa] = useState<Mesa | null>(null);
  const [modalPgto, setModalPgto] = useState(false);
  const [modalMural, setModalMural] = useState(false);
  const [nrMesa, setNrMesa] = useState('');
  const [totalMesa, setTotalMesa] = useState('');
  const [formaPgto, setFormaPgto] = useState('');
  const [valorPgto, setValorPgto] = useState('');
  const [textoMural, setTextoMural] = useState('');
  const [urgente, setUrgente] = useState(false);

  const mesas = Object.values(db.mesas).filter(m => m.garcom === usuario?.nome);
  const todasMesas = Object.values(db.mesas);
  const muralGarcom = (db.mural || []).filter(m => {
    const dest = (m as any).destinatario || 'todos';
    return dest === 'todos' || dest === 'Garcom' || dest === usuario?.setor;
  }).slice().reverse();

  const reservasHoje = (db.reservas || []).filter(r => r.data === hoje());
  const chamadosBadge = (db.chamaGarcom || []).filter(c => !c.lido).length;

  function handleAbrirMesa() {
    if (!nrMesa) { notif('Informe o número da mesa'); return; }
    const num = parseInt(nrMesa);
    if (isNaN(num) || num < 1) { notif('Número inválido'); return; }
    const jaAberta = todasMesas.find(m => m.numero === num);
    if (jaAberta) { notif(`Mesa ${num} já está aberta`); return; }
    abrirMesa(num, usuario!.nome);
    notif(`Mesa ${num} aberta!`);
    setModalNovaMesa(false);
    setNrMesa('');
  }

  function handleAddPgto() {
    if (!modalMesa || !formaPgto || !valorPgto) { notif('Preencha forma e valor'); return; }
    const val = parseFloat(valorPgto.replace(',', '.'));
    if (isNaN(val) || val <= 0) { notif('Valor inválido'); return; }
    const pgto = { id: uid(), forma: formaPgto, valor: val, hora: hora() };
    const next = { ...db.mesas, [modalMesa.id]: { ...modalMesa, pagamentos: [...(modalMesa.pagamentos || []), pgto] } };
    save({ mesas: next });
    setModalMesa(prev => prev ? { ...prev, pagamentos: [...(prev.pagamentos || []), pgto] } : null);
    setValorPgto('');
    setFormaPgto('');
    setModalPgto(false);
    notif('Pagamento registrado!');
  }

  function handleUpdateTotal() {
    if (!modalMesa) return;
    const val = parseFloat(totalMesa.replace(',', '.'));
    if (isNaN(val) || val < 0) { notif('Valor inválido'); return; }
    const next = { ...db.mesas, [modalMesa.id]: { ...modalMesa, total: val } };
    save({ mesas: next });
    setModalMesa(prev => prev ? { ...prev, total: val } : null);
    notif('Total atualizado');
  }

  function handleFecharMesa(mesa: Mesa) {
    if (!confirm(`Encerrar Mesa ${mesa.numero}? Esta ação não pode ser desfeita.`)) return;
    fecharMesa(mesa.id);
    setModalMesa(null);
    notif(`Mesa ${mesa.numero} encerrada`);
  }

  function handleMural() {
    if (!textoMural.trim()) { notif('Digite o recado'); return; }
    addMural({
      texto: textoMural.trim(),
      autor: usuario!.nome,
      perfil: 'Garcom',
      destino: 'todos',
      lida: false,
      ...(urgente ? { urgente: true } as any : {}),
    });
    notif('Recado enviado!');
    setTextoMural('');
    setUrgente(false);
    setModalMural(false);
  }

  function handleChamadaGerente() {
    addChamadoGerente({ de: usuario!.nome, setor: 'Salão', msg: 'Garçom solicitando gerente no salão' });
    notif('Gerente chamado!');
  }

  function totalPago(mesa: Mesa) {
    return (mesa.pagamentos || []).reduce((s, p) => s + p.valor, 0);
  }

  function fmtVal(v: number) {
    return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  return (
    <div className="app-screen">
      <Header title="Araçá Grill" subtitle={`Garçom — ${usuario?.nome}`} />

      <div className="app-body">
        {aba === 'mesas' && (
          <>
            <div className="stats">
              <div className="stat">
                <div className="n">{mesas.length}</div>
                <div className="l">Minhas Mesas</div>
              </div>
              <div className="stat">
                <div className="n">{todasMesas.length}</div>
                <div className="l">Total Abertas</div>
              </div>
            </div>

            <button className="btn-gold" onClick={() => setModalNovaMesa(true)} style={{ marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Plus size={18} weight="bold" /> Abrir Mesa
            </button>

            <div className="sec">Minhas mesas</div>
            {mesas.length === 0 ? (
              <div className="empty-state">
                <ForkKnife size={48} />
                <p>Nenhuma mesa aberta</p>
              </div>
            ) : (
              mesas.map(mesa => {
                const pago = totalPago(mesa);
                const saldo = mesa.total - pago;
                return (
                  <div key={mesa.id} className="item" onClick={() => { setModalMesa(mesa); setTotalMesa(String(mesa.total)); }}>
                    <div>
                      <div className="nm">Mesa {mesa.numero}</div>
                      <div className="mt">Total: {fmtVal(mesa.total)} · Pago: {fmtVal(pago)}</div>
                      {saldo > 0 && <div style={{ color: 'var(--amber2)', fontSize: '.7rem', marginTop: 2 }}>Saldo: {fmtVal(saldo)}</div>}
                    </div>
                    <span className={`badge ${saldo > 0 ? 'br' : 'bv'}`}>{saldo > 0 ? 'Aberta' : 'Quitada'}</span>
                  </div>
                );
              })
            )}

            {todasMesas.filter(m => m.garcom !== usuario?.nome).length > 0 && (
              <>
                <div className="sec" style={{ marginTop: 14 }}>Outras mesas</div>
                {todasMesas.filter(m => m.garcom !== usuario?.nome).map(mesa => (
                  <div key={mesa.id} className="item">
                    <div>
                      <div className="nm">Mesa {mesa.numero}</div>
                      <div className="mt">{mesa.garcom} · {fmtVal(mesa.total)}</div>
                    </div>
                    <span className="badge ba">Aberta</span>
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
            {muralGarcom.length === 0 ? (
              <div className="empty-state">
                <PushPin size={48} />
                <p>Nenhum recado</p>
              </div>
            ) : muralGarcom.map((msg: MuralMsg) => (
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

        {aba === 'reservas' && (
          <>
            <div className="sec">Reservas de Hoje</div>
            {reservasHoje.length === 0 ? (
              <div className="empty-state">
                <CalendarCheck size={48} />
                <p>Nenhuma reserva para hoje</p>
              </div>
            ) : reservasHoje.map(r => (
              <div key={r.id} className="item">
                <div>
                  <div className="nm">{r.nomeCliente}</div>
                  <div className="mt">{r.hora} · {r.pessoas} pessoas{r.obs ? ` · ${r.obs}` : ''}</div>
                </div>
                <span className={`badge ${r.status === 'confirmada' ? 'bv' : r.status === 'cancelada' ? 'br' : 'ba'}`}>
                  {r.status}
                </span>
              </div>
            ))}
          </>
        )}
      </div>

      <BottomNav tabs={TABS} active={aba} onChange={v => setAba(v as Aba)} />

      {/* FAB Chamar Gerente */}
      <button
        className={styles.fab}
        onClick={() => handleChamadaGerente()}
        title="Chamar Gerente"
      >
        <Bell size={22} weight="fill" />
        {chamadosBadge > 0 && <span className={styles.fabBadge}>{chamadosBadge}</span>}
      </button>

      {/* Modal abrir mesa */}
      {modalNovaMesa && (
        <Modal title="Abrir Mesa" onClose={() => setModalNovaMesa(false)} onConfirm={handleAbrirMesa}>
          <label className="f-label">Número da Mesa</label>
          <input
            className="f-input"
            type="number"
            placeholder="Ex: 1, 2, 3..."
            value={nrMesa}
            onChange={e => setNrMesa(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAbrirMesa()}
            autoFocus
          />
        </Modal>
      )}

      {/* Modal mesa ativa */}
      {modalMesa && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setModalMesa(null); }}>
          <div className="modal-box" style={{ maxHeight: '90vh' }}>
            <div className="modal-title">Mesa {modalMesa.numero}</div>

            <div className="sec">Total da conta</div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              <input
                className="f-input"
                style={{ flex: 1, marginBottom: 0 }}
                type="number"
                value={totalMesa}
                onChange={e => setTotalMesa(e.target.value)}
                placeholder="R$ 0,00"
              />
              <button className="btn-g" onClick={handleUpdateTotal}>OK</button>
            </div>

            <div className="sec">Pagamentos</div>
            {(modalMesa.pagamentos || []).length === 0 ? (
              <div style={{ color: 'var(--text3)', fontSize: '.78rem', marginBottom: 10 }}>Nenhum pagamento registrado</div>
            ) : (modalMesa.pagamentos || []).map(p => (
              <div key={p.id} className="item" style={{ marginBottom: 6 }}>
                <div><div className="nm">{p.forma}</div><div className="mt">{p.hora}</div></div>
                <div style={{ color: 'var(--gold3)', fontWeight: 700 }}>{fmtVal(p.valor)}</div>
              </div>
            ))}

            <div style={{ background: 'var(--bg3)', borderRadius: 'var(--r-sm)', padding: '10px 14px', marginBottom: 14, display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text2)', fontSize: '.8rem' }}>Saldo restante:</span>
              <span style={{ color: totalPago(modalMesa) >= modalMesa.total && modalMesa.total > 0 ? '#5ce880' : 'var(--amber2)', fontWeight: 700 }}>
                {fmtVal(Math.max(0, modalMesa.total - totalPago(modalMesa)))}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn-g" onClick={() => setModalPgto(true)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <CurrencyDollar size={16} weight="bold" /> Registrar Pagamento
              </button>
              {modalMesa.garcom === usuario?.nome && (
                <button className="btn-r" onClick={() => handleFecharMesa(modalMesa)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <Trash size={14} weight="bold" /> Encerrar Mesa
                </button>
              )}
              <button className="btn-e" onClick={() => setModalMesa(null)}>Fechar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal pagamento */}
      {modalPgto && modalMesa && (
        <Modal title="Registrar Pagamento" onClose={() => setModalPgto(false)} onConfirm={handleAddPgto}>
          <label className="f-label">Forma de Pagamento</label>
          <select className="f-select" value={formaPgto} onChange={e => setFormaPgto(e.target.value)}>
            <option value="">Selecione...</option>
            {FORMAS_PGTO.map(f => <option key={f} value={f}>{f}</option>)}
          </select>
          <label className="f-label">Valor (R$)</label>
          <input
            className="f-input"
            type="number"
            step="0.01"
            placeholder="0,00"
            value={valorPgto}
            onChange={e => setValorPgto(e.target.value)}
          />
        </Modal>
      )}

      {/* Modal mural */}
      {modalMural && (
        <Modal title="Novo Recado" onClose={() => setModalMural(false)} onConfirm={handleMural} confirmLabel="Enviar">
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
            <span style={{ color: 'var(--amber2)', fontSize: '.8rem', fontWeight: 600 }}>🔔 Marcar como urgente</span>
          </label>
        </Modal>
      )}
    </div>
  );
}
