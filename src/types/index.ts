export type PerfilId =
  | 'master' | 'admin' | 'gerente' | 'suporte'
  | 'garcom' | 'bar' | 'caixa' | 'cozinha'
  | 'auxcozinha' | 'cumim' | 'churrasqueiro'
  | 'seguranca' | 'faxineira' | 'estoque';

export interface Funcionario {
  id: string;
  nome: string;
  perfil: string;
  perfis?: string[];
  setor: string;
  senha: string;
  folga?: string;
  telefone?: string;
  cargo?: string;
  ativo?: boolean;
}

export interface Mesa {
  id: string;
  numero: number;
  total: number;
  pagamentos: Pagamento[];
  garcom: string;
  abertaEm?: string;
  status?: 'aberta' | 'fechada';
}

export interface Pagamento {
  id: string;
  forma: string;
  valor: number;
  hora: string;
}

export interface ItemPedido {
  id: string;
  nome: string;
  quantidade: number;
  obs?: string;
  status?: 'pendente' | 'pronto' | 'entregue';
}

export interface Pedido {
  id: string;
  mesaId: string;
  mesaNumero: number;
  garcom: string;
  itens: ItemPedido[];
  status: 'pendente' | 'preparo' | 'pronto' | 'entregue';
  criadoEm: string;
  atualizadoEm?: string;
  obs?: string;
}

export interface MuralMsg {
  id: string;
  texto: string;
  autor: string;
  perfil: string;
  destino?: string;
  criadoEm: string;
  lida?: boolean;
}

export interface Reserva {
  id: string;
  nomeCliente: string;
  telefone: string;
  data: string;
  hora: string;
  pessoas: number;
  obs?: string;
  status: 'pendente' | 'confirmada' | 'cancelada' | 'concluida';
  funcionarioNome?: string;
  criadoEm: string;
}

export interface ChamadoGerente {
  id: string;
  de: string;
  setor: string;
  msg: string;
  criadoEm: string;
  lido?: boolean;
}

export interface Bebida {
  id: string;
  nome: string;
  codigo?: string;
  ativo: boolean;
}

export interface ProdutoEstoque {
  id: string;
  nome: string;
  categoria: string;
  unidade: string;
  ativo: boolean;
}

export interface Perda {
  id: string;
  bebidaId: string;
  bebidaNome: string;
  quantidade: number;
  motivo: string;
  funcionarioNome: string;
  data: string;
}

export interface Falta {
  id: string;
  funcionarioId: string;
  funcionarioNome: string;
  data: string;
  justificativa?: string;
}

export interface SolicitacaoEstoque {
  id: string;
  produto: string;
  quantidade: string;
  urgencia: 'normal' | 'urgente';
  setor: string;
  solicitanteNome: string;
  criadoEm: string;
  status: 'pendente' | 'atendida' | 'rejeitada';
}

export interface AberturaSetor {
  id: string;
  setor: string;
  funcionarioNome: string;
  data: string;
  hora: string;
  obs?: string;
}

export interface PagamentoDia {
  id: string;
  funcionarioId: string;
  funcionarioNome: string;
  valor: number;
  forma: string;
  data: string;
  status: 'pendente' | 'confirmado';
  tipo: string;
}

export interface Musico {
  id: string;
  nome: string;
  telefone?: string;
  instrumento?: string;
  cacheDia?: number;
}

export interface ConfigApp {
  nomeRestaurante?: string;
  telefoneRestaurante?: string;
  capacidadeMesas?: number;
}

export interface DBState {
  funcionarios: Funcionario[];
  mesas: Record<string, Mesa>;
  pedidos: Pedido[];
  mural: MuralMsg[];
  reservas: Reserva[];
  chamadosGerente: ChamadoGerente[];
  chamaGarcom: ChamadoGerente[];
  bebidas: Bebida[];
  produtosEstoque: ProdutoEstoque[];
  perdas: Perda[];
  quebras: Perda[];
  faltas: Falta[];
  solicitacoesEstoque: SolicitacaoEstoque[];
  aberturasCozinha: AberturaSetor[];
  aberturasSetor: Record<string, AberturaSetor>;
  pagamentosDia: PagamentoDia[];
  musicos: Musico[];
  config: ConfigApp;
  notificacoesCaixa: MuralMsg[];
  bloqueiosFuncionarios: string[];
  avisosCompras: MuralMsg[];
  promocoes: string[];
  muralDispensados: string[];
  presencaCozinha: Record<string, boolean>;
  escalaCozinhaFreelancers: Record<string, string[]>;
  logAlteracoes: string[];
}

export const PERFIS_CONFIG: Record<string, { label: string; icon: string; setor: string }> = {
  master:        { label: 'Master',         icon: 'Crown',         setor: 'Administração' },
  admin:         { label: 'Admin',           icon: 'ShieldCheck',   setor: 'Administração' },
  gerente:       { label: 'Gerente',         icon: 'UserGear',      setor: 'Operacional' },
  suporte:       { label: 'Compras/RH',      icon: 'Briefcase',     setor: 'RH/Compras' },
  garcom:        { label: 'Garçom',          icon: 'ForkKnife',     setor: 'Salão' },
  bar:           { label: 'Bar',             icon: 'Wine',          setor: 'Bar' },
  caixa:         { label: 'Caixa',           icon: 'Money',         setor: 'Caixa' },
  cozinha:       { label: 'Cozinheira',      icon: 'CookingPot',    setor: 'Cozinha' },
  auxcozinha:    { label: 'Aux. Cozinha',    icon: 'HandFist',      setor: 'Cozinha' },
  cumim:         { label: 'Cumim',           icon: 'Person',        setor: 'Cumim' },
  churrasqueiro: { label: 'Churrasqueiro',   icon: 'Fire',          setor: 'Churrasqueira' },
  seguranca:     { label: 'Segurança',       icon: 'Shield',        setor: 'Segurança' },
  faxineira:     { label: 'Faxineira',       icon: 'Broom',         setor: 'Limpeza' },
  estoque:       { label: 'Estoque',         icon: 'Package',       setor: 'Estoque' },
};
