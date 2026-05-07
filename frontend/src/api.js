/**
 * LivingFund API 클라이언트
 *
 * 팀원이 UI를 교체할 때 이 파일의 함수만 그대로 사용하면 됩니다.
 * BASE_URL만 환경에 맞게 바꾸세요.
 */

const BASE_URL = 'http://localhost:8000'

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.detail ?? '요청 실패')
  return data
}

// ── 유저 ──────────────────────────────────────────────────────────────────

/** 유저 생성 → { id, name, email, phone, created_at } */
export const createUser = (name, email, phone) =>
  request('/api/users/', {
    method: 'POST',
    body: JSON.stringify({ name, email, phone }),
  })

/** 유저 조회 */
export const getUser = (userId) =>
  request(`/api/users/${userId}`)

// ── 지갑 ──────────────────────────────────────────────────────────────────

/** XRPL 지갑 생성 (faucet + TrustLine) → { id, xrpl_address, balances[] } */
export const createWallet = (userId, currencies = ['USD', 'EUR', 'KRW']) =>
  request('/api/wallets/', {
    method: 'POST',
    body: JSON.stringify({ user_id: userId, currencies }),
  })

/** 지갑 조회 (XRPL 잔액 실시간 동기화) */
export const getWallet = (walletId) =>
  request(`/api/wallets/${walletId}`)

// ── 트랜잭션 ──────────────────────────────────────────────────────────────

/** F02: 생활비 충전 (XRPL Payment) → { id, xrpl_tx_hash, status, amount, currency } */
export const charge = ({ recipientWalletId, senderSeed, amount, currency, issuer = null }) =>
  request('/api/transactions/charge', {
    method: 'POST',
    body: JSON.stringify({
      recipient_wallet_id: recipientWalletId,
      sender_seed: senderSeed,
      amount,
      currency,
      issuer,
    }),
  })

/** F03: 자동 환전 (DEX OfferCreate) → { transaction, exchanged_amount, rate } */
export const exchange = ({ walletId, fromCurrency, toCurrency, fromMax, slippagePct = 1 }) =>
  request('/api/transactions/exchange', {
    method: 'POST',
    body: JSON.stringify({
      wallet_id: walletId,
      from_currency: fromCurrency,
      to_currency: toCurrency,
      from_max: fromMax,
      to_amount: null,   // null → DEX 환율 자동 계산
      slippage_pct: slippagePct,
    }),
  })

/** 트랜잭션 내역 조회 */
export const getTransactions = (walletId) =>
  request(`/api/transactions/wallet/${walletId}`)
