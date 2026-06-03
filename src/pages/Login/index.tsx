import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useDB } from '../../contexts/DBContext';
import { notif } from '../../components/Toast';
import { PERFIS_CONFIG } from '../../types';
import styles from './Login.module.css';

type Step = 'select' | 'senha' | 'pick-perfil' | 'set-senha';

export function LoginPage() {
  const { login } = useAuth();
  const { db, updateFuncionario } = useDB();
  const [step, setStep] = useState<Step>('select');
  const [selectedNome, setSelectedNome] = useState('');
  const [senha, setSenha] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [perfilSelecionado] = useState('');

  const sorted = [...db.funcionarios].sort((a, b) => a.nome.localeCompare(b.nome));

  const funcionario = db.funcionarios.find(f => f.nome === selectedNome);

  function handleEntrar() {
    if (!selectedNome) { notif('Selecione um funcionário'); return; }
    if (!funcionario) { notif('Funcionário não encontrado'); return; }
    setStep('senha');
    setSenha('');
  }

  function handleSenha() {
    if (!funcionario) return;

    if (!funcionario.senha) {
      // Sem senha cadastrada → definir nova
      setStep('set-senha');
      return;
    }

    if (senha !== funcionario.senha) {
      notif('Senha incorreta');
      return;
    }

    const perfis = funcionario.perfis?.length ? funcionario.perfis : [funcionario.perfil];
    if (perfis.length === 1) {
      login(funcionario, perfis[0]);
    } else {
      setStep('pick-perfil');
    }
  }

  function handleSetSenha() {
    if (!funcionario) return;
    if (!novaSenha || novaSenha.length < 4) { notif('Senha deve ter ao menos 4 dígitos'); return; }
    if (novaSenha !== confirmarSenha) { notif('Senhas não conferem'); return; }
    updateFuncionario(funcionario.id, { senha: novaSenha });
    notif('Senha cadastrada com sucesso!');
    const perfis = funcionario.perfis?.length ? funcionario.perfis : [funcionario.perfil];
    if (perfis.length === 1) {
      login({ ...funcionario, senha: novaSenha }, perfis[0]);
    } else {
      setStep('pick-perfil');
    }
  }

  function handlePickPerfil(perfil: string) {
    if (!funcionario) return;
    login(funcionario, perfil);
  }

  const hour = new Date().getHours();
  const saudacao = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';

  if (step === 'pick-perfil' && funcionario) {
    const perfis = funcionario.perfis?.length ? funcionario.perfis : [funcionario.perfil];
    return (
      <div className={styles.loginScreen}>
        <div className={styles.loginCard}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div style={{ fontSize: '2rem', marginBottom: 8 }}>
              {hour < 12 ? '☀️' : hour < 18 ? '🌤️' : '🌙'}
            </div>
            <div style={{ fontFamily: 'Cormorant Garamond, serif', color: 'var(--gold2)', fontSize: '1.6rem', fontWeight: 700 }}>
              {saudacao}, {funcionario.nome.split(' ')[0]}!
            </div>
            <div style={{ color: 'var(--text2)', fontSize: '.75rem', letterSpacing: '1.5px', textTransform: 'uppercase', marginTop: 8 }}>
              Em qual setor vai trabalhar hoje?
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {perfis.map(p => {
              const info = PERFIS_CONFIG[p.toLowerCase()] || { label: p, icon: 'User' };
              return (
                <button
                  key={p}
                  onClick={() => handlePickPerfil(p)}
                  className={styles.perfilBtn}
                >
                  <div className={styles.perfilIcon}>
                    <span style={{ color: 'var(--gold3)', fontSize: '1.2rem' }}>⭐</span>
                  </div>
                  <div style={{ flex: 1, textAlign: 'left' }}>
                    <div style={{ fontSize: '.95rem', fontWeight: 600, color: 'var(--text)' }}>{info.label}</div>
                    <div style={{ fontSize: '.68rem', color: 'var(--text2)', marginTop: 2 }}>Acessar como {info.label}</div>
                  </div>
                  <span style={{ color: 'var(--text3)', fontSize: '1rem' }}>›</span>
                </button>
              );
            })}
          </div>
          <button onClick={() => { setStep('select'); setSelectedNome(''); }} className={styles.voltarBtn}>
            ↩ Voltar ao login
          </button>
        </div>
      </div>
    );
  }

  if (step === 'set-senha' && funcionario) {
    return (
      <div className={styles.loginScreen}>
        <div className={styles.loginCard}>
          <div className={styles.logoArea}>
            <div style={{ fontFamily: 'Cormorant Garamond, serif', color: 'var(--gold2)', fontSize: '1.4rem', fontWeight: 700, marginBottom: 8 }}>
              Cadastrar Senha
            </div>
            <div style={{ color: 'var(--text2)', fontSize: '.78rem' }}>
              Olá, <strong style={{ color: 'var(--gold3)' }}>{funcionario.nome}</strong>!<br />
              Defina sua senha de acesso.
            </div>
          </div>
          <label className="f-label">Nova Senha</label>
          <input
            className="f-input"
            type="password"
            placeholder="Mínimo 4 dígitos"
            value={novaSenha}
            onChange={e => setNovaSenha(e.target.value)}
            autoFocus
          />
          <label className="f-label">Confirmar Senha</label>
          <input
            className="f-input"
            type="password"
            placeholder="Repita a senha"
            value={confirmarSenha}
            onChange={e => setConfirmarSenha(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSetSenha()}
          />
          <button className="btn-entrar" onClick={handleSetSenha} style={{ width: '100%' }}>
            Cadastrar e Entrar
          </button>
          <button onClick={() => setStep('select')} className={styles.voltarBtn}>
            ↩ Voltar
          </button>
        </div>
      </div>
    );
  }

  if (step === 'senha' && funcionario) {
    return (
      <div className={styles.loginScreen}>
        <div className={styles.loginCard}>
          <div className={styles.logoArea}>
            <div style={{ fontFamily: 'Cormorant Garamond, serif', color: 'var(--gold2)', fontSize: '1.4rem', fontWeight: 700, marginBottom: 8 }}>
              {saudacao}!
            </div>
            <div style={{ color: 'var(--text2)', fontSize: '.82rem' }}>
              <strong style={{ color: 'var(--gold3)' }}>{funcionario.nome}</strong>
            </div>
          </div>
          <label className="f-label">Senha</label>
          <input
            className="f-input"
            type="password"
            placeholder="Digite sua senha"
            value={senha}
            onChange={e => setSenha(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSenha()}
            autoFocus
          />
          <button className="btn-entrar" onClick={handleSenha} style={{ width: '100%', padding: 15, fontFamily: "'DM Sans', sans-serif", fontSize: '.95rem', fontWeight: 700, letterSpacing: '.8px', cursor: 'pointer', borderRadius: 'var(--r-md)', color: '#1e0e00', textShadow: '0 1px 0 rgba(255,230,150,0.45)', background: 'linear-gradient(180deg, #f8da7a 0%, #e4a830 18%, #c48020 50%, #a86018 75%, #8a4c10 100%)', border: 'none', borderTop: '1px solid rgba(255,230,140,0.55)', borderBottom: '2px solid rgba(80,40,0,0.65)', boxShadow: '0 1px 0 rgba(255,235,150,0.25) inset, 0 8px 30px rgba(180,100,0,0.45), 0 3px 8px rgba(0,0,0,0.55)', position: 'relative', overflow: 'hidden' }}>
            Entrar
          </button>
          <button onClick={() => setStep('select')} className={styles.voltarBtn}>
            ↩ Voltar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.loginScreen}>
      <div className={styles.loginCard}>
        <div className={styles.logoArea}>
          <img src="/icons/icon-192x192.png" alt="Araçá Grill" />
          <div style={{ fontFamily: 'Cormorant Garamond, serif', color: 'var(--gold3)', fontSize: '1.6rem', fontWeight: 700, letterSpacing: '3px', marginTop: 12 }}>
            Araçá Grill
          </div>
          <div className={styles.eva}>Sistema de Gestão</div>
        </div>

        <label className="f-label">Funcionário</label>
        <select
          className="f-select"
          value={selectedNome}
          onChange={e => setSelectedNome(e.target.value)}
        >
          <option value="">Selecione...</option>
          {sorted.map(f => (
            <option key={f.id} value={f.nome}>{f.nome}</option>
          ))}
        </select>

        <button
          onClick={handleEntrar}
          style={{
            width: '100%', padding: 15,
            fontFamily: "'DM Sans', sans-serif",
            fontSize: '.95rem', fontWeight: 700, letterSpacing: '.8px',
            cursor: 'pointer', borderRadius: 'var(--r-md)',
            color: '#1e0e00',
            textShadow: '0 1px 0 rgba(255,230,150,0.45)',
            background: 'linear-gradient(180deg, #f8da7a 0%, #e4a830 18%, #c48020 50%, #a86018 75%, #8a4c10 100%)',
            border: 'none',
            borderTop: '1px solid rgba(255,230,140,0.55)',
            borderBottom: '2px solid rgba(80,40,0,0.65)',
            boxShadow: '0 1px 0 rgba(255,235,150,0.25) inset, 0 8px 30px rgba(180,100,0,0.45), 0 3px 8px rgba(0,0,0,0.55)',
            position: 'relative', overflow: 'hidden',
          }}
        >
          Entrar
        </button>

        {perfilSelecionado && <div style={{ color: 'var(--text2)', fontSize: '.7rem', textAlign: 'center', marginTop: 12 }}>{perfilSelecionado}</div>}
      </div>
    </div>
  );
}
