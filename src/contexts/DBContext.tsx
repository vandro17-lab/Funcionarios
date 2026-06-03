import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type { DBState, Pedido, MuralMsg, Reserva, Funcionario, ChamadoGerente, PagamentoDia, Perda, Falta, SolicitacaoEstoque, Bebida, Musico, AberturaSetor } from '../types';

const DB_KEY = 'araca_db';
const DB_VERSION = '6.0';

const FUNCIONARIOS_DEFAULT: Funcionario[] = [
  { id: 'master',        nome: 'Master',         perfil: 'Master',         setor: 'Administração',  senha: '' },
  { id: 'admin',         nome: 'Admin',           perfil: 'Admin',          setor: 'Administração',  senha: '' },
  { id: 'gerente',       nome: 'Gerente',         perfil: 'Gerente',        setor: 'Operacional',    senha: '' },
  { id: 'suporte',       nome: 'Compras/RH',      perfil: 'Suporte',        setor: 'RH/Compras',     senha: '' },
  { id: 'garcom',        nome: 'Garcom',          perfil: 'Garcom',         setor: 'Salão',          senha: '' },
  { id: 'bar',           nome: 'Bar',             perfil: 'Bar',            setor: 'Bar',            senha: '' },
  { id: 'caixa',         nome: 'Caixa',           perfil: 'Caixa',          setor: 'Caixa',          senha: '' },
  { id: 'cozinha',       nome: 'Cozinheira',      perfil: 'Cozinheira',     setor: 'Cozinha',        senha: '' },
  { id: 'auxcozinha',    nome: 'Aux. Cozinha',    perfil: 'AuxCozinha',     setor: 'Cozinha',        senha: '' },
  { id: 'cumim',         nome: 'Cumim',           perfil: 'Cumim',          setor: 'Cumim',          senha: '' },
  { id: 'churrasqueiro', nome: 'Churrasqueiro',   perfil: 'Churrasqueiro',  setor: 'Churrasqueira',  senha: '' },
  { id: 'seguranca',     nome: 'Seguranca',       perfil: 'Seguranca',      setor: 'Segurança',      senha: '' },
  { id: 'faxineira',     nome: 'Faxineira',       perfil: 'Faxineira',      setor: 'Limpeza',        senha: '' },
  { id: 'estoque',       nome: 'Estoque',         perfil: 'Estoque',        setor: 'Estoque',        senha: '' },
];

const BEBIDAS_DEFAULT: Bebida[] = [
  { id: 'b1', nome: 'Cerveja Heineken', ativo: true },
  { id: 'b2', nome: 'Cerveja Brahma', ativo: true },
  { id: 'b3', nome: 'Cerveja Corona', ativo: true },
  { id: 'b4', nome: 'Vodka Absolut', ativo: true },
  { id: 'b5', nome: "Whisky Jack Daniel's", ativo: true },
  { id: 'b6', nome: 'Gin Tanqueray', ativo: true },
  { id: 'b7', nome: 'Vinho Tinto', ativo: true },
  { id: 'b8', nome: 'Vinho Branco', ativo: true },
  { id: 'b9', nome: 'Champagne', ativo: true },
  { id: 'b10', nome: 'Energético Red Bull', ativo: true },
  { id: 'b11', nome: 'Coca-Cola', ativo: true },
  { id: 'b12', nome: 'Água com Gás', ativo: true },
];

const EMPTY_DB: DBState = {
  funcionarios: FUNCIONARIOS_DEFAULT,
  mesas: {},
  pedidos: [],
  mural: [],
  reservas: [],
  chamadosGerente: [],
  chamaGarcom: [],
  bebidas: BEBIDAS_DEFAULT,
  produtosEstoque: [],
  perdas: [],
  quebras: [],
  faltas: [],
  solicitacoesEstoque: [],
  aberturasCozinha: [],
  aberturasSetor: {},
  pagamentosDia: [],
  musicos: [],
  config: {},
  notificacoesCaixa: [],
  bloqueiosFuncionarios: [],
  avisosCompras: [],
  promocoes: [],
  muralDispensados: [],
  presencaCozinha: {},
  escalaCozinhaFreelancers: {},
  logAlteracoes: [],
};

function loadDB(): DBState {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return { ...EMPTY_DB };
    const saved = JSON.parse(raw);
    return {
      ...EMPTY_DB,
      ...saved,
      funcionarios: saved.funcionarios?.length ? saved.funcionarios : FUNCIONARIOS_DEFAULT,
      mesas: saved.mesas || {},
    };
  } catch {
    return { ...EMPTY_DB };
  }
}

interface DBContextValue {
  db: DBState;
  save: (patch: Partial<DBState>) => void;
  uid: () => string;
  hoje: () => string;
  agora: () => string;
  hora: () => string;
  // Mesa helpers
  abrirMesa: (numero: number, garcom: string) => string;
  fecharMesa: (mesaId: string) => void;
  // Pedido helpers
  addPedido: (pedido: Omit<Pedido, 'id' | 'criadoEm'>) => string;
  updatePedido: (id: string, patch: Partial<Pedido>) => void;
  // Mural helpers
  addMural: (msg: Omit<MuralMsg, 'id' | 'criadoEm'>) => void;
  // Funcionario helpers
  updateFuncionario: (id: string, patch: Partial<Funcionario>) => void;
  addFuncionario: (f: Omit<Funcionario, 'id'>) => string;
  // Reserva helpers
  addReserva: (r: Omit<Reserva, 'id' | 'criadoEm'>) => string;
  updateReserva: (id: string, patch: Partial<Reserva>) => void;
  // Chamado helpers
  addChamadoGerente: (c: Omit<ChamadoGerente, 'id' | 'criadoEm'>) => void;
  addChamaGarcom: (c: Omit<ChamadoGerente, 'id' | 'criadoEm'>) => void;
  // Pagamento dia
  addPagamentoDia: (p: Omit<PagamentoDia, 'id'>) => void;
  updatePagamentoDia: (id: string, patch: Partial<PagamentoDia>) => void;
  // Perda
  addPerda: (p: Omit<Perda, 'id'>) => void;
  // Falta
  addFalta: (f: Omit<Falta, 'id'>) => void;
  // Solicitação estoque
  addSolicitacaoEstoque: (s: Omit<SolicitacaoEstoque, 'id' | 'criadoEm'>) => void;
  // Músico
  addMusico: (m: Omit<Musico, 'id'>) => void;
  removeMusico: (id: string) => void;
  // Abertura setor
  registrarAberturaSetor: (setor: string, funcionarioNome: string, obs?: string) => void;
  // Notif caixa
  addNotifCaixa: (msg: Omit<MuralMsg, 'id' | 'criadoEm'>) => void;
}

const DBContext = createContext<DBContextValue | null>(null);

export function DBProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<DBState>(loadDB);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const persist = useCallback((state: DBState) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        localStorage.setItem(DB_KEY, JSON.stringify({ ...state, _version: DB_VERSION }));
      } catch {}
    }, 300);
  }, []);

  const save = useCallback((patch: Partial<DBState>) => {
    setDb(prev => {
      const next = { ...prev, ...patch };
      persist(next);
      return next;
    });
  }, [persist]);

  useEffect(() => {
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current); };
  }, []);

  const uid = () => '_' + Math.random().toString(36).slice(2, 9);

  const hoje = () => {
    const p = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date()).reduce((acc: Record<string, string>, p) => { acc[p.type] = p.value; return acc; }, {});
    return `${p.year}-${p.month}-${p.day}`;
  };

  const agora = () => new Date().toISOString();
  const hora = () => new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  const abrirMesa = (numero: number, garcom: string): string => {
    const id = uid();
    save({
      mesas: {
        ...db.mesas,
        [id]: { id, numero, total: 0, pagamentos: [], garcom, abertaEm: agora(), status: 'aberta' },
      },
    });
    return id;
  };

  const fecharMesa = (mesaId: string) => {
    const next = { ...db.mesas };
    delete next[mesaId];
    save({ mesas: next });
  };

  const addPedido = (pedido: Omit<Pedido, 'id' | 'criadoEm'>): string => {
    const id = uid();
    const novo: Pedido = { ...pedido, id, criadoEm: agora() };
    save({ pedidos: [...db.pedidos, novo] });
    return id;
  };

  const updatePedido = (id: string, patch: Partial<Pedido>) => {
    save({
      pedidos: db.pedidos.map(p => p.id === id ? { ...p, ...patch, atualizadoEm: agora() } : p),
    });
  };

  const addMural = (msg: Omit<MuralMsg, 'id' | 'criadoEm'>) => {
    save({ mural: [...db.mural, { ...msg, id: uid(), criadoEm: agora() }] });
  };

  const updateFuncionario = (id: string, patch: Partial<Funcionario>) => {
    save({ funcionarios: db.funcionarios.map(f => f.id === id ? { ...f, ...patch } : f) });
  };

  const addFuncionario = (f: Omit<Funcionario, 'id'>): string => {
    const id = uid();
    save({ funcionarios: [...db.funcionarios, { ...f, id }] });
    return id;
  };

  const addReserva = (r: Omit<Reserva, 'id' | 'criadoEm'>): string => {
    const id = uid();
    save({ reservas: [...db.reservas, { ...r, id, criadoEm: agora() }] });
    return id;
  };

  const updateReserva = (id: string, patch: Partial<Reserva>) => {
    save({ reservas: db.reservas.map(r => r.id === id ? { ...r, ...patch } : r) });
  };

  const addChamadoGerente = (c: Omit<ChamadoGerente, 'id' | 'criadoEm'>) => {
    save({ chamadosGerente: [...(db.chamadosGerente || []), { ...c, id: uid(), criadoEm: agora() }] });
  };

  const addChamaGarcom = (c: Omit<ChamadoGerente, 'id' | 'criadoEm'>) => {
    save({ chamaGarcom: [...(db.chamaGarcom || []), { ...c, id: uid(), criadoEm: agora() }] });
  };

  const addPagamentoDia = (p: Omit<PagamentoDia, 'id'>) => {
    save({ pagamentosDia: [...(db.pagamentosDia || []), { ...p, id: uid() }] });
  };

  const updatePagamentoDia = (id: string, patch: Partial<PagamentoDia>) => {
    save({ pagamentosDia: (db.pagamentosDia || []).map(p => p.id === id ? { ...p, ...patch } : p) });
  };

  const addPerda = (p: Omit<Perda, 'id'>) => {
    save({ perdas: [...(db.perdas || []), { ...p, id: uid() }] });
  };

  const addFalta = (f: Omit<Falta, 'id'>) => {
    save({ faltas: [...(db.faltas || []), { ...f, id: uid() }] });
  };

  const addSolicitacaoEstoque = (s: Omit<SolicitacaoEstoque, 'id' | 'criadoEm'>) => {
    save({ solicitacoesEstoque: [...(db.solicitacoesEstoque || []), { ...s, id: uid(), criadoEm: agora() }] });
  };

  const addMusico = (m: Omit<Musico, 'id'>) => {
    save({ musicos: [...(db.musicos || []), { ...m, id: uid() }] });
  };

  const removeMusico = (id: string) => {
    save({ musicos: (db.musicos || []).filter(m => m.id !== id) });
  };

  const registrarAberturaSetor = (setor: string, funcionarioNome: string, obs?: string) => {
    const registro: AberturaSetor = { id: uid(), setor, funcionarioNome, data: hoje(), hora: hora(), obs };
    save({
      aberturasCozinha: [...(db.aberturasCozinha || []), registro],
      aberturasSetor: { ...(db.aberturasSetor || {}), [setor]: registro },
    });
  };

  const addNotifCaixa = (msg: Omit<MuralMsg, 'id' | 'criadoEm'>) => {
    save({ notificacoesCaixa: [...(db.notificacoesCaixa || []), { ...msg, id: uid(), criadoEm: agora() }] });
  };

  return (
    <DBContext.Provider value={{
      db, save, uid, hoje, agora, hora,
      abrirMesa, fecharMesa,
      addPedido, updatePedido,
      addMural,
      updateFuncionario, addFuncionario,
      addReserva, updateReserva,
      addChamadoGerente, addChamaGarcom,
      addPagamentoDia, updatePagamentoDia,
      addPerda,
      addFalta,
      addSolicitacaoEstoque,
      addMusico, removeMusico,
      registrarAberturaSetor,
      addNotifCaixa,
    }}>
      {children}
    </DBContext.Provider>
  );
}

export function useDB() {
  const ctx = useContext(DBContext);
  if (!ctx) throw new Error('useDB must be used within DBProvider');
  return ctx;
}
