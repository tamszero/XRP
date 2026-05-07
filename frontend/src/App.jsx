import { useState, useEffect } from 'react'
import * as api from './api'
import './App.css'

// ── 공통 컴포넌트 ──────────────────────────────────────────────────────────

function Spinner({ dark = false }) {
  return <span className={dark ? 'spinner spinner-dark' : 'spinner'} />
}

function Alert({ ok, children }) {
  return <div className={`alert ${ok ? 'alert-ok' : 'alert-error'}`}>{children}</div>
}

function Badge({ success }) {
  return <span className={`badge ${success ? 'badge-ok' : 'badge-fail'}`}>{success ? 'success' : 'failed'}</span>
}

// ── ① 유저 생성 ────────────────────────────────────────────────────────────

function UserTab({ userId, onSuccess }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '' })
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState(null)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const handle = async () => {
    setLoading(true)
    setMsg(null)
    try {
      const data = await api.createUser(form.name, form.email, form.phone || undefined)
      onSuccess(data.id)
      setMsg({ ok: true, text: `유저 생성 완료! 지갑 탭으로 이동하세요.` })
    } catch (e) {
      setMsg({ ok: false, text: e.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="card">
        <h2>유저 생성</h2>
        <div className="field">
          <label>이름</label>
          <input value={form.name} onChange={set('name')} placeholder="홍길동" />
        </div>
        <div className="field">
          <label>이메일</label>
          <input type="email" value={form.email} onChange={set('email')} placeholder="student@example.com" />
        </div>
        <div className="field">
          <label>연락처 (선택)</label>
          <input value={form.phone} onChange={set('phone')} placeholder="010-0000-0000" />
        </div>
        <button className="btn btn-primary" onClick={handle} disabled={loading || !form.name || !form.email}>
          {loading ? <><Spinner /> 처리 중...</> : '유저 생성'}
        </button>
        {msg && <Alert ok={msg.ok}>{msg.text}</Alert>}
      </div>

      {userId && (
        <div className="card">
          <h2>현재 유저</h2>
          <div className="info-grid">
            <span className="lbl">User ID</span>
            <span className="val">{userId}</span>
          </div>
        </div>
      )}
    </>
  )
}

// ── ② 지갑 ────────────────────────────────────────────────────────────────

function WalletTab({ userId, walletData, onSuccess }) {
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState(null)

  const create = async () => {
    setLoading(true)
    setMsg(null)
    try {
      const data = await api.createWallet(userId)
      onSuccess(data)
      setMsg({ ok: true, text: '지갑 생성 완료!' })
    } catch (e) {
      setMsg({ ok: false, text: e.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="card">
        <h2>XRPL 지갑 생성</h2>
        <p className="hint">
          Testnet Faucet에서 지갑을 생성하고 USD / EUR / KRW TrustLine을 설정합니다.
          <br />약 15~30초 소요됩니다.
        </p>
        <button className="btn btn-primary" onClick={create} disabled={loading || !!walletData}>
          {loading
            ? <><Spinner /> 생성 중 (15~30초)...</>
            : walletData ? '생성 완료' : '지갑 생성'}
        </button>
        {msg && <Alert ok={msg.ok}>{msg.text}</Alert>}
      </div>

      {walletData && (
        <div className="card">
          <h2>지갑 정보</h2>
          <div className="info-grid">
            <span className="lbl">Wallet ID</span>
            <span className="val">{walletData.id}</span>
            <span className="lbl">XRPL 주소</span>
            <span className="val">{walletData.xrpl_address}</span>
          </div>
          <h3 style={{ marginTop: 16, marginBottom: 6 }}>초기 잔액</h3>
          <div className="balance-list">
            {walletData.balances.map((b) => (
              <div className="balance-item" key={b.currency}>
                <div className="cur">{b.currency}</div>
                <div className="amt">{Number(b.amount).toFixed(2)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  )
}

// ── ③ 충전 ────────────────────────────────────────────────────────────────

function ChargeTab({ walletId }) {
  const [form, setForm] = useState({ senderSeed: '', amount: '10', currency: 'XRP' })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [msg, setMsg] = useState(null)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const handle = async () => {
    setLoading(true)
    setMsg(null)
    setResult(null)
    try {
      const data = await api.charge({
        recipientWalletId: walletId,
        senderSeed: form.senderSeed,
        amount: form.amount,
        currency: form.currency,
      })
      setResult(data)
      setMsg({ ok: data.status === 'success', text: data.status === 'success' ? '충전 완료!' : '충전 실패' })
    } catch (e) {
      setMsg({ ok: false, text: e.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="card">
        <h2>생활비 충전</h2>
        <p className="hint">
          부모 또는 이슈어의 Seed Key로 XRPL Payment를 제출합니다.
          <br />테스트 시 <code>backend/.env</code>의 <code>XRPL_ISSUER_SEED</code>를 사용하세요.
        </p>
        <div className="field" style={{ marginTop: 12 }}>
          <label>송금자 Seed Key</label>
          <input type="password" value={form.senderSeed} onChange={set('senderSeed')} placeholder="sEd..." />
        </div>
        <div className="row">
          <div className="field">
            <label>금액</label>
            <input value={form.amount} onChange={set('amount')} placeholder="10" />
          </div>
          <div className="field">
            <label>통화</label>
            <select value={form.currency} onChange={set('currency')}>
              <option>XRP</option>
              <option>USD</option>
              <option>EUR</option>
              <option>KRW</option>
            </select>
          </div>
        </div>
        <button className="btn btn-primary" onClick={handle} disabled={loading || !form.senderSeed || !form.amount}>
          {loading ? <><Spinner /> 처리 중...</> : '충전'}
        </button>
        {msg && <Alert ok={msg.ok}>{msg.text}</Alert>}
      </div>

      {result && (
        <div className="card">
          <h2>충전 결과</h2>
          <div className="info-grid">
            <span className="lbl">상태</span>
            <span><Badge success={result.status === 'success'} /></span>
            <span className="lbl">TX Hash</span>
            <span className="val">{result.xrpl_tx_hash}</span>
            <span className="lbl">금액</span>
            <span className="val">{result.amount} {result.currency}</span>
          </div>
        </div>
      )}
    </>
  )
}

// ── ④ 환전 ────────────────────────────────────────────────────────────────

const CURRENCIES = ['XRP', 'USD', 'EUR', 'KRW']

function ExchangeTab({ walletId }) {
  const [form, setForm] = useState({ fromCurrency: 'XRP', toCurrency: 'USD', fromMax: '1', slippagePct: '1' })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [msg, setMsg] = useState(null)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const handle = async () => {
    setLoading(true)
    setMsg(null)
    setResult(null)
    try {
      const data = await api.exchange({
        walletId,
        fromCurrency: form.fromCurrency,
        toCurrency: form.toCurrency,
        fromMax: form.fromMax,
        slippagePct: Number(form.slippagePct),
      })
      setResult(data)
      setMsg({ ok: true, text: '환전 완료!' })
    } catch (e) {
      setMsg({ ok: false, text: e.message })
    } finally {
      setLoading(false)
    }
  }

  const isSameCurrency = form.fromCurrency === form.toCurrency

  return (
    <>
      <div className="card">
        <h2>자동 환전</h2>
        <p className="hint">
          XRPL DEX에서 즉시 환전합니다. 수령 금액은 현재 오더북 환율로 자동 계산됩니다.
        </p>
        <div className="row" style={{ marginTop: 12 }}>
          <div className="field">
            <label>FROM</label>
            <select value={form.fromCurrency} onChange={set('fromCurrency')}>
              {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="field">
            <label>TO</label>
            <select value={form.toCurrency} onChange={set('toCurrency')}>
              {CURRENCIES.filter((c) => c !== form.fromCurrency).map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div className="row">
          <div className="field" style={{ flex: 2 }}>
            <label>최대 사용량 (from_max)</label>
            <input value={form.fromMax} onChange={set('fromMax')} placeholder="1" />
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label>슬리피지 %</label>
            <input type="number" value={form.slippagePct} onChange={set('slippagePct')} min="0.1" max="10" step="0.1" />
          </div>
        </div>
        <button className="btn btn-primary" onClick={handle} disabled={loading || isSameCurrency || !form.fromMax}>
          {loading ? <><Spinner /> 처리 중...</> : '환전'}
        </button>
        {isSameCurrency && <p style={{ fontSize: 12, color: 'var(--error)', marginTop: 8 }}>FROM과 TO가 같습니다.</p>}
        {msg && <Alert ok={msg.ok}>{msg.text}</Alert>}
      </div>

      {result && (
        <div className="card">
          <h2>환전 결과</h2>
          <div className="info-grid">
            <span className="lbl">TX Hash</span>
            <span className="val">{result.transaction.xrpl_tx_hash}</span>
            <span className="lbl">수령 금액</span>
            <span className="val">{result.exchanged_amount} {form.toCurrency}</span>
            {result.rate && (
              <>
                <span className="lbl">환율</span>
                <span className="val">1 {form.fromCurrency} = {Number(result.rate).toFixed(6)} {form.toCurrency}</span>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}

// ── ⑤ 잔액 & 내역 ─────────────────────────────────────────────────────────

function HistoryTab({ walletId }) {
  const [balances, setBalances] = useState([])
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState(null)

  const load = async () => {
    setLoading(true)
    setMsg(null)
    try {
      const [wallet, txs] = await Promise.all([
        api.getWallet(walletId),
        api.getTransactions(walletId),
      ])
      setBalances(wallet.balances)
      setTransactions(txs)
    } catch (e) {
      setMsg({ ok: false, text: e.message })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [walletId])

  return (
    <>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0 }}>잔액 (XRPL 실시간)</h2>
          <button className="btn btn-primary btn-sm" onClick={load} disabled={loading}>
            {loading ? <Spinner /> : '새로고침'}
          </button>
        </div>
        {msg && <Alert ok={msg.ok}>{msg.text}</Alert>}
        <div className="balance-list">
          {balances.map((b) => (
            <div className="balance-item" key={b.currency}>
              <div className="cur">{b.currency}</div>
              <div className="amt">{Number(b.amount).toFixed(4)}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2>트랜잭션 내역 ({transactions.length}건)</h2>
        {transactions.length === 0
          ? <p className="hint">내역이 없습니다.</p>
          : (
            <div className="tx-list">
              {transactions.map((tx) => (
                <div className="tx-item" key={tx.id}>
                  <div>
                    <div className="tx-type">{tx.tx_type}</div>
                    <div className="tx-hash">{tx.xrpl_tx_hash.slice(0, 20)}...</div>
                  </div>
                  <div>
                    <div className="tx-amt">{tx.amount} {tx.currency}</div>
                    {tx.memo && <div className="tx-memo">{tx.memo}</div>}
                    <div style={{ textAlign: 'right', marginTop: 4 }}>
                      <Badge success={tx.status === 'success'} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        }
      </div>
    </>
  )
}

// ── App ────────────────────────────────────────────────────────────────────

const TABS = [
  { key: 'user',     label: '① 유저 생성',    needs: null },
  { key: 'wallet',   label: '② 지갑',          needs: 'userId' },
  { key: 'charge',   label: '③ 충전',          needs: 'walletId' },
  { key: 'exchange', label: '④ 환전',          needs: 'walletId' },
  { key: 'history',  label: '⑤ 잔액 & 내역',  needs: 'walletId' },
]

export default function App() {
  const [userId, setUserId] = useState('')
  const [walletData, setWalletData] = useState(null)
  const [tab, setTab] = useState('user')

  const walletId = walletData?.id

  const disabled = (needs) => {
    if (needs === 'userId')   return !userId
    if (needs === 'walletId') return !walletId
    return false
  }

  const handleUserSuccess = (id) => { setUserId(id); setTab('wallet') }
  const handleWalletSuccess = (data) => { setWalletData(data); setTab('charge') }

  return (
    <div>
      <header className="header">
        <h1>LivingFund</h1>
        <p>유학생 생활비 금융 서비스 — XRPL Testnet</p>
      </header>

      <div className="layout">
        <nav className="sidebar">
          {TABS.map((t) => (
            <div
              key={t.key}
              className={`nav-item ${tab === t.key ? 'active' : ''} ${disabled(t.needs) ? 'disabled' : ''}`}
              onClick={() => !disabled(t.needs) && setTab(t.key)}
            >
              {t.label}
            </div>
          ))}

          {(userId || walletId) && (
            <div className="nav-context">
              {userId && <div><span>User</span><br />{userId.slice(0, 8)}…</div>}
              {walletId && <div style={{ marginTop: 8 }}><span>Wallet</span><br />{walletId.slice(0, 8)}…</div>}
            </div>
          )}
        </nav>

        <main className="main">
          {tab === 'user'     && <UserTab     userId={userId}       onSuccess={handleUserSuccess} />}
          {tab === 'wallet'   && <WalletTab   userId={userId}       walletData={walletData} onSuccess={handleWalletSuccess} />}
          {tab === 'charge'   && <ChargeTab   walletId={walletId} />}
          {tab === 'exchange' && <ExchangeTab walletId={walletId} />}
          {tab === 'history'  && <HistoryTab  walletId={walletId} />}
        </main>
      </div>
    </div>
  )
}
