import { useState } from 'react';
import { Users, Gear, PushPin, Plus, Pencil, Trash } from '@phosphor-icons/react';
import { Header } from '../../components/Header';
import { BottomNav } from '../../components/BottomNav';
import type { NavTab } from '../../components/BottomNav';
import { Modal } from '../../components/Modal';
import { useDB } from '../../contexts/DBContext';
import { useAuth } from '../../contexts/AuthContext';
import { notif } from '../../components/Toast';
import type { Funcionario } from '../../types';
import { PERFIS_CONFIG } from '../../types';

type Aba = 'funcionarios' | 'config' | 'mural';

const TABS: NavTab[] = [
  { id: 'funcionarios', label: 'Funcionários', Icon: Users },
  { id: 'config',       label: 'Config',       Icon: Gear },
  { id: 'mural',        label: 'Mural',        Icon: PushPin },
];

const PERFIS_LIST = Object.keys(PERFIS_CONFIG);

export function AdminPage({ isMaster = false }: { isMaster?: boolean }) {
  const { usuario } = useAuth();
  const { db, updateFuncionario, addFuncionario, save, addMural } = useDB();
  const [aba, setAba] = useState<Aba>('funcionarios');
  const [modalFunc, setModalFunc] = useState<Funcionario | null | 'novo'>(null);
  const [modalMural, setModalMural] = useState(false);

  // form funcionário
  const [fNome, setFNome] = useState('');
  const [fPerfil, setFPerfil] = useState('garcom');
  const [fSetor, setFSetor] = useState('Salão');
  const [fSenha, setFSenha] = useState('');
  const [textoMural, setTextoMural] = useState('');
  const [urgente, setUrgente] = useState(false);

  const funcionarios = [...db.funcionarios].sort((a, b) => a.nome.localeCompare(b.nome));
  const mural = (db.mural || []).slice().reverse().slice(0, 30);

  function abrirNovo() {
    setFNome(''); setFPerfil('garcom'); setFSetor('Salão'); setFSenha('');
    setModalFunc('novo');
  }

  function abrirEditar(f: Funcionario) {
    setFNome(f.nome); setFPerfil(f.perfil.toLowerCase()); setFSetor(f.setor); setFSenha(f.senha || '');
    setModalFunc(f);
  }

  function handleSalvarFunc() {
    if (!fNome.trim()) { notif('Nome obrigatório'); return; }
    if (modalFunc === 'novo') {
      addFuncionario({ nome: fNome, perfil: fPerfil, setor: fSetor, senha: fSenha, ativo: true });
      notif('Funcionário adicionado!');
    } else if (modalFunc) {
      updateFuncionario(modalFunc.id, { nome: fNome, perfil: fPerfil, setor: fSetor, senha: fSenha });
      notif('Funcionário atualizado!');
    }
    setModalFunc(null);
  }

  function handleRemover(f: Funcionario) {
    if (!confirm(`Remover ${f.nome}?`)) return;
    save({ funcionarios: db.funcionarios.filter(x => x.id !== f.id) });
    notif('Removido');
  }

  function handleMural() {
    if (!textoMural.trim()) { notif('Digite o recado'); return; }
    addMural({ texto: textoMural.trim(), autor: usuario!.nome, perfil: usuario!.perfil, destino: 'todos', lida: false, ...(urgente ? { urgente: true } as any : {}) });
    notif('Recado enviado!');
    setTextoMural(''); setUrgente(false); setModalMural(false);
  }

  function handleResetDB() {
    if (!confirm('ATENÇÃO: Isso apagará TODOS os dados e recarregará o sistema. Continuar?')) return;
    localStorage.removeItem('araca_db');
    location.reload();
  }

  return (
    <div className="app-screen">
      <Header title={isMaster ? 'Master' : 'Admin'} subtitle={usuario?.nome} />

      <div className="app-body">
        {aba === 'funcionarios' && (
          <>
            <button className="btn-gold" onClick={abrirNovo} style={{ marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Plus size={18} weight="bold" /> Novo Funcionário
            </button>
            <div className="sec">{funcionarios.length} funcionários</div>
            {funcionarios.map(f => (
              <div key={f.id} className="item">
                <div>
                  <div className="nm">{f.nome}</div>
                  <div className="mt">{PERFIS_CONFIG[f.perfil.toLowerCase()]?.label || f.perfil} · {f.setor}</div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn-e" style={{ padding: '6px 8px' }} onClick={() => abrirEditar(f)}>
                    <Pencil size={14} weight="bold" />
                  </button>
                  <button className="btn-r" style={{ padding: '6px 8px' }} onClick={() => handleRemover(f)}>
                    <Trash size={14} weight="bold" />
                  </button>
                </div>
              </div>
            ))}
          </>
        )}

        {aba === 'config' && (
          <>
            <div className="card">
              <div className="card-title"><Gear size={18} weight="fill" style={{ color: 'var(--gold2)' }} /> Configurações Gerais</div>
              <div style={{ color: 'var(--text2)', fontSize: '.82rem', marginBottom: 12 }}>
                Araçá Grill v6.0 — Sistema de Gestão
              </div>
              <div className="divider" />
              {isMaster && (
                <button className="btn-r" onClick={handleResetDB} style={{ width: '100%', marginTop: 12 }}>
                  ⚠️ Resetar Todos os Dados
                </button>
              )}
            </div>

            <div className="card">
              <div className="card-title">📊 Estatísticas</div>
              <div className="item" style={{ marginBottom: 6 }}>
                <div className="nm">Funcionários</div>
                <span className="badge ba">{db.funcionarios.length}</span>
              </div>
              <div className="item" style={{ marginBottom: 6 }}>
                <div className="nm">Mesas abertas</div>
                <span className="badge ba">{Object.keys(db.mesas).length}</span>
              </div>
              <div className="item" style={{ marginBottom: 6 }}>
                <div className="nm">Pedidos</div>
                <span className="badge ba">{(db.pedidos || []).length}</span>
              </div>
              <div className="item" style={{ marginBottom: 6 }}>
                <div className="nm">Reservas</div>
                <span className="badge ba">{(db.reservas || []).length}</span>
              </div>
            </div>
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
                <p>Mural vazio</p>
              </div>
            ) : mural.map((msg: any) => (
              <div key={msg.id} className="card" style={{ marginBottom: 10, borderLeft: msg.urgente ? '3px solid var(--amber)' : undefined }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ color: 'var(--gold2)', fontSize: '.75rem', fontWeight: 600 }}>{msg.autor}</span>
                  <span style={{ color: 'var(--text3)', fontSize: '.62rem' }}>{new Date(msg.criadoEm).toLocaleString('pt-BR', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}</span>
                </div>
                <div style={{ color: 'var(--text)', fontSize: '.88rem', lineHeight: 1.4 }}>{msg.urgente ? '🔔 ' : ''}{msg.texto}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                  <span style={{ color: 'var(--text3)', fontSize: '.62rem' }}>Para: {(msg as any).destinatario || 'Todos'}</span>
                  <button className="btn-r" style={{ padding: '3px 8px', fontSize: '.6rem' }} onClick={() => {
                    save({ mural: db.mural.filter((m: any) => m.id !== msg.id) });
                  }}>
                    <Trash size={10} />
                  </button>
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      <BottomNav tabs={TABS} active={aba} onChange={v => setAba(v as Aba)} />

      {(modalFunc === 'novo' || (modalFunc && typeof modalFunc === 'object')) && (
        <Modal
          title={modalFunc === 'novo' ? 'Novo Funcionário' : `Editar: ${(modalFunc as Funcionario).nome}`}
          onClose={() => setModalFunc(null)}
          onConfirm={handleSalvarFunc}
          confirmLabel="Salvar"
        >
          <label className="f-label">Nome</label>
          <input className="f-input" placeholder="Nome completo" value={fNome} onChange={e => setFNome(e.target.value)} autoFocus />
          <label className="f-label">Perfil</label>
          <select className="f-select" value={fPerfil} onChange={e => setFPerfil(e.target.value)}>
            {PERFIS_LIST.map(p => <option key={p} value={p}>{PERFIS_CONFIG[p].label}</option>)}
          </select>
          <label className="f-label">Setor</label>
          <input className="f-input" placeholder="Ex: Salão, Cozinha..." value={fSetor} onChange={e => setFSetor(e.target.value)} />
          <label className="f-label">Senha {modalFunc !== 'novo' && '(em branco = não alterar)'}</label>
          <input className="f-input" type="password" placeholder="Senha de acesso" value={fSenha} onChange={e => setFSenha(e.target.value)} />
        </Modal>
      )}

      {modalMural && (
        <Modal title="Novo Recado" onClose={() => setModalMural(false)} onConfirm={handleMural} confirmLabel="Enviar">
          <textarea className="f-input" style={{ height: 100, resize: 'none' }} placeholder="Digite o recado..." value={textoMural} onChange={e => setTextoMural(e.target.value)} autoFocus />
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginTop: 8 }}>
            <input type="checkbox" checked={urgente} onChange={e => setUrgente(e.target.checked)} />
            <span style={{ color: 'var(--amber2)', fontSize: '.8rem', fontWeight: 600 }}>🔔 Urgente</span>
          </label>
        </Modal>
      )}
    </div>
  );
}
