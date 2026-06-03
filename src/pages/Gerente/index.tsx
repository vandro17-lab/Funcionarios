import { useState } from 'react';
import { UserGear, PushPin, Bell, Table } from '@phosphor-icons/react';
import { Header } from '../../components/Header';
import { BottomNav } from '../../components/BottomNav';
import type { NavTab } from '../../components/BottomNav';
import { useDB } from '../../contexts/DBContext';
import { useAuth } from '../../contexts/AuthContext';
import { notif } from '../../components/Toast';

type Aba = 'visao' | 'chamados' | 'mural';

const TABS: NavTab[] = [
  { id: 'visao',    label: 'Visão Geral', Icon: UserGear },
  { id: 'chamados', label: 'Chamados',    Icon: Bell },
  { id: 'mural',    label: 'Mural',       Icon: PushPin },
];

export function GerentePage() {
  const { usuario } = useAuth();
  const { db, save, hoje } = useDB();
  const [aba, setAba] = useState<Aba>('visao');

  const mesas = Object.values(db.mesas);
  const pedidosPendentes = (db.pedidos || []).filter(p => p.status === 'pendente' || p.status === 'preparo');
  const chamados = (db.chamadosGerente || []).filter(c => !c.lido).slice().reverse();
  const mural = (db.mural || []).slice().reverse().slice(0, 20);
  const faltas = (db.faltas || []).filter(f => f.data === hoje());

  function marcarLido(id: string) {
    save({
      chamadosGerente: (db.chamadosGerente || []).map(c => c.id === id ? { ...c, lido: true } : c),
    });
    notif('Chamado marcado como resolvido');
  }

  function fmtHora(iso: string) {
    return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  return (
    <div className="app-screen">
      <Header title="Gerente" subtitle={usuario?.nome} />

      <div className="app-body">
        {aba === 'visao' && (
          <>
            <div className="stats">
              <div className="stat">
                <div className="n">{mesas.length}</div>
                <div className="l">Mesas Abertas</div>
              </div>
              <div className="stat">
                <div className="n">{pedidosPendentes.length}</div>
                <div className="l">Pedidos Ativos</div>
              </div>
            </div>
            <div className="stats">
              <div className="stat">
                <div className="n">{chamados.length}</div>
                <div className="l">Chamados</div>
              </div>
              <div className="stat">
                <div className="n">{faltas.length}</div>
                <div className="l">Faltas Hoje</div>
              </div>
            </div>

            <div className="sec">Mesas em aberto</div>
            {mesas.length === 0 ? (
              <div className="empty-state">
                <Table size={48} />
                <p>Nenhuma mesa aberta</p>
              </div>
            ) : mesas.map(m => (
              <div key={m.id} className="item">
                <div>
                  <div className="nm">Mesa {m.numero}</div>
                  <div className="mt">Garçom: {m.garcom}</div>
                </div>
                <div style={{ color: 'var(--gold3)', fontWeight: 700 }}>
                  {m.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </div>
              </div>
            ))}
          </>
        )}

        {aba === 'chamados' && (
          <>
            <div className="sec">Chamados pendentes ({chamados.length})</div>
            {chamados.length === 0 ? (
              <div className="empty-state">
                <Bell size={48} />
                <p>Nenhum chamado pendente</p>
              </div>
            ) : chamados.map(c => (
              <div key={c.id} className="card" style={{ marginBottom: 10, borderLeft: '3px solid var(--amber)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <div style={{ color: 'var(--gold2)', fontWeight: 700, fontSize: '.9rem' }}>{c.de}</div>
                  <span style={{ color: 'var(--text3)', fontSize: '.65rem' }}>{fmtHora(c.criadoEm)}</span>
                </div>
                <div style={{ color: 'var(--text)', fontSize: '.85rem' }}>{c.msg}</div>
                <div style={{ color: 'var(--text3)', fontSize: '.7rem', marginTop: 4 }}>Setor: {c.setor}</div>
                <button className="btn-g" onClick={() => marcarLido(c.id)} style={{ marginTop: 10, width: '100%' }}>
                  Marcar como Resolvido
                </button>
              </div>
            ))}

            <div className="sec" style={{ marginTop: 14 }}>Histórico</div>
            {(db.chamadosGerente || []).filter(c => c.lido).slice().reverse().slice(0, 10).map(c => (
              <div key={c.id} className="item">
                <div>
                  <div className="nm">{c.de}</div>
                  <div className="mt">{c.msg}</div>
                </div>
                <span className="badge bv">Resolvido</span>
              </div>
            ))}
          </>
        )}

        {aba === 'mural' && (
          <>
            <div className="sec">Mural geral</div>
            {mural.length === 0 ? (
              <div className="empty-state">
                <PushPin size={48} />
                <p>Mural vazio</p>
              </div>
            ) : mural.map((msg: any) => (
              <div key={msg.id} className="card" style={{ marginBottom: 10, borderLeft: msg.urgente ? '3px solid var(--amber)' : undefined }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ color: 'var(--gold2)', fontSize: '.75rem', fontWeight: 600 }}>{msg.autor}</span>
                  <span style={{ color: 'var(--text3)', fontSize: '.62rem' }}>{new Date(msg.criadoEm).toLocaleString('pt-BR', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}</span>
                </div>
                <div style={{ color: 'var(--text)', fontSize: '.88rem', lineHeight: 1.4 }}>
                  {msg.urgente ? '🔔 ' : ''}{msg.texto}
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      <BottomNav tabs={TABS} active={aba} onChange={v => setAba(v as Aba)} />
    </div>
  );
}
