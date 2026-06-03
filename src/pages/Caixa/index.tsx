import { useState } from 'react';
import { Money, CalendarCheck, PushPin, Plus, Check, X } from '@phosphor-icons/react';
import { Header } from '../../components/Header';
import { BottomNav } from '../../components/BottomNav';
import type { NavTab } from '../../components/BottomNav';
import { Modal } from '../../components/Modal';
import { useDB } from '../../contexts/DBContext';
import { useAuth } from '../../contexts/AuthContext';
import { notif } from '../../components/Toast';
import type { Reserva } from '../../types';

type Aba = 'pagamentos' | 'reservas' | 'mural';

const TABS: NavTab[] = [
  { id: 'pagamentos', label: 'Pagamentos', Icon: Money },
  { id: 'reservas',   label: 'Reservas',   Icon: CalendarCheck },
  { id: 'mural',      label: 'Mural',      Icon: PushPin },
];

const FORMAS_PGTO = ['Dinheiro', 'Cartão Débito', 'Cartão Crédito', 'Pix', 'Vale'];

export function CaixaPage() {
  const { usuario } = useAuth();
  const { db, addPagamentoDia, addReserva, updateReserva, addMural, hoje } = useDB();
  const [aba, setAba] = useState<Aba>('pagamentos');

  // pagamentos
  const [modalPgto, setModalPgto] = useState(false);
  const [pgtoFunc, setPgtoFunc] = useState('');
  const [pgtoValor, setPgtoValor] = useState('');
  const [pgtoForma, setPgtoForma] = useState('');
  const [pgtoTipo, setPgtoTipo] = useState('Salário');

  // reservas
  const [modalReserva, setModalReserva] = useState(false);
  const [resNome, setResNome] = useState('');
  const [resTel, setResTel] = useState('');
  const [resData, setResData] = useState(hoje());
  const [resHora, setResHora] = useState('');
  const [resPessoas, setResPessoas] = useState('');
  const [resObs, setResObs] = useState('');

  // mural
  const [modalMural, setModalMural] = useState(false);
  const [textoMural, setTextoMural] = useState('');

  const pagamentosHoje = (db.pagamentosDia || []).filter(p => p.data === hoje());
  const totalPago = pagamentosHoje.reduce((s, p) => s + p.valor, 0);
  const reservas = (db.reservas || []).sort((a, b) => (b.criadoEm || '').localeCompare(a.criadoEm || ''));
  const mural = (db.mural || []).filter((m: any) => {
    const dest = m.destinatario || 'todos';
    return dest === 'todos' || dest === 'Caixa';
  }).slice().reverse();

  function fmtVal(v: number) {
    return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function handlePgto() {
    if (!pgtoFunc || !pgtoValor || !pgtoForma) { notif('Preencha todos os campos'); return; }
    const val = parseFloat(pgtoValor.replace(',', '.'));
    if (isNaN(val) || val <= 0) { notif('Valor inválido'); return; }
    addPagamentoDia({
      funcionarioId: '',
      funcionarioNome: pgtoFunc,
      valor: val,
      forma: pgtoForma,
      data: hoje(),
      status: 'confirmado',
      tipo: pgtoTipo,
    });
    notif('Pagamento registrado!');
    setPgtoFunc(''); setPgtoValor(''); setPgtoForma(''); setPgtoTipo('Salário');
    setModalPgto(false);
  }

  function handleReserva() {
    if (!resNome || !resData || !resHora) { notif('Preencha nome, data e hora'); return; }
    addReserva({
      nomeCliente: resNome,
      telefone: resTel,
      data: resData,
      hora: resHora,
      pessoas: parseInt(resPessoas) || 1,
      obs: resObs,
      status: 'pendente',
      funcionarioNome: usuario?.nome,
    });
    notif('Reserva criada!');
    setResNome(''); setResTel(''); setResHora(''); setResPessoas(''); setResObs('');
    setModalReserva(false);
  }

  function handleMural() {
    if (!textoMural.trim()) { notif('Digite o recado'); return; }
    addMural({ texto: textoMural.trim(), autor: usuario!.nome, perfil: 'Caixa', destino: 'todos', lida: false });
    notif('Recado enviado!');
    setTextoMural('');
    setModalMural(false);
  }

  function badgeCls(status: Reserva['status']) {
    if (status === 'confirmada') return 'bv';
    if (status === 'cancelada') return 'br';
    return 'ba';
  }

  return (
    <div className="app-screen">
      <Header title="Caixa" subtitle={usuario?.nome} />

      <div className="app-body">
        {aba === 'pagamentos' && (
          <>
            <div className="stats">
              <div className="stat">
                <div className="n">{pagamentosHoje.length}</div>
                <div className="l">Pagamentos Hoje</div>
              </div>
              <div className="stat">
                <div className="n">{fmtVal(totalPago)}</div>
                <div className="l">Total Saídas</div>
              </div>
            </div>

            <button className="btn-gold" onClick={() => setModalPgto(true)} style={{ marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Plus size={18} weight="bold" /> Registrar Pagamento
            </button>

            <div className="sec">Pagamentos do dia</div>
            {pagamentosHoje.length === 0 ? (
              <div className="empty-state">
                <Money size={48} />
                <p>Nenhum pagamento hoje</p>
              </div>
            ) : pagamentosHoje.map(p => (
              <div key={p.id} className="item">
                <div>
                  <div className="nm">{p.funcionarioNome}</div>
                  <div className="mt">{p.tipo} · {p.forma}</div>
                </div>
                <div>
                  <div style={{ color: 'var(--gold3)', fontWeight: 700, textAlign: 'right' }}>{fmtVal(p.valor)}</div>
                  <span className={`badge ${p.status === 'confirmado' ? 'bv' : 'ba'}`} style={{ display: 'block', marginTop: 4 }}>{p.status}</span>
                </div>
              </div>
            ))}
          </>
        )}

        {aba === 'reservas' && (
          <>
            <button className="btn-gold" onClick={() => setModalReserva(true)} style={{ marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Plus size={18} weight="bold" /> Nova Reserva
            </button>

            <div className="sec">Reservas</div>
            {reservas.length === 0 ? (
              <div className="empty-state">
                <CalendarCheck size={48} />
                <p>Nenhuma reserva cadastrada</p>
              </div>
            ) : reservas.map(r => (
              <div key={r.id} className="item">
                <div>
                  <div className="nm">{r.nomeCliente}</div>
                  <div className="mt">{r.data} às {r.hora} · {r.pessoas} pessoa(s)</div>
                  {r.obs && <div style={{ color: 'var(--text3)', fontSize: '.68rem', marginTop: 2 }}>{r.obs}</div>}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-end' }}>
                  <span className={`badge ${badgeCls(r.status)}`}>{r.status}</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {r.status === 'pendente' && (
                      <button className="btn-g" style={{ padding: '4px 8px', fontSize: '.6rem' }} onClick={() => updateReserva(r.id, { status: 'confirmada' })}>
                        <Check size={10} weight="bold" />
                      </button>
                    )}
                    {r.status !== 'cancelada' && r.status !== 'concluida' && (
                      <button className="btn-r" style={{ padding: '4px 8px', fontSize: '.6rem' }} onClick={() => updateReserva(r.id, { status: 'cancelada' })}>
                        <X size={10} weight="bold" />
                      </button>
                    )}
                  </div>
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
              <div className="empty-state">
                <PushPin size={48} />
                <p>Nenhum recado</p>
              </div>
            ) : mural.map((msg: any) => (
              <div key={msg.id} className="card" style={{ marginBottom: 10, borderLeft: msg.urgente ? '3px solid var(--amber)' : undefined }}>
                <div style={{ color: 'var(--text)', fontSize: '.88rem', lineHeight: 1.4 }}>
                  {msg.urgente ? '🔔 ' : '📋 '}{msg.texto}
                </div>
                <div style={{ color: 'var(--text3)', fontSize: '.65rem', marginTop: 6 }}>
                  Por {msg.autor} · {new Date(msg.criadoEm).toLocaleString('pt-BR', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      <BottomNav tabs={TABS} active={aba} onChange={v => setAba(v as Aba)} />

      {modalPgto && (
        <Modal title="Registrar Pagamento" onClose={() => setModalPgto(false)} onConfirm={handlePgto}>
          <label className="f-label">Funcionário / Descrição</label>
          <input className="f-input" placeholder="Nome ou descrição" value={pgtoFunc} onChange={e => setPgtoFunc(e.target.value)} />
          <label className="f-label">Tipo</label>
          <select className="f-select" value={pgtoTipo} onChange={e => setPgtoTipo(e.target.value)}>
            {['Salário', 'Adiantamento', 'Sangria', 'Fornecedor', 'Despesa', 'Outro'].map(t => <option key={t}>{t}</option>)}
          </select>
          <label className="f-label">Forma</label>
          <select className="f-select" value={pgtoForma} onChange={e => setPgtoForma(e.target.value)}>
            <option value="">Selecione...</option>
            {FORMAS_PGTO.map(f => <option key={f}>{f}</option>)}
          </select>
          <label className="f-label">Valor (R$)</label>
          <input className="f-input" type="number" step="0.01" placeholder="0,00" value={pgtoValor} onChange={e => setPgtoValor(e.target.value)} />
        </Modal>
      )}

      {modalReserva && (
        <Modal title="Nova Reserva" onClose={() => setModalReserva(false)} onConfirm={handleReserva}>
          <label className="f-label">Nome do Cliente</label>
          <input className="f-input" placeholder="Nome completo" value={resNome} onChange={e => setResNome(e.target.value)} autoFocus />
          <label className="f-label">Telefone</label>
          <input className="f-input" type="tel" placeholder="(00) 00000-0000" value={resTel} onChange={e => setResTel(e.target.value)} />
          <label className="f-label">Data</label>
          <input className="f-input" type="date" value={resData} onChange={e => setResData(e.target.value)} />
          <label className="f-label">Hora</label>
          <input className="f-input" type="time" value={resHora} onChange={e => setResHora(e.target.value)} />
          <label className="f-label">Nº de Pessoas</label>
          <input className="f-input" type="number" min="1" placeholder="1" value={resPessoas} onChange={e => setResPessoas(e.target.value)} />
          <label className="f-label">Observações</label>
          <textarea className="f-input" style={{ height: 70, resize: 'none' }} placeholder="Mesa especial, aniversário..." value={resObs} onChange={e => setResObs(e.target.value)} />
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
