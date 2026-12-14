/* eslint-disable react-refresh/only-export-components */
import React, { useMemo, useState } from 'react';
import ReactDOM from 'react-dom/client';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  DatabaseZap,
  FileSpreadsheet,
  Gauge,
  Lock,
  Megaphone,
  PackageCheck,
  PauseCircle,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Target,
  Upload,
  XCircle,
} from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import './styles.css';

type AdRow = {
  date: string;
  platform: string;
  campaign: string;
  product: string;
  keyword: string;
  spend: number;
  clicks: number;
  orders: number;
  revenue: number;
  stockDays: number;
  marginRate: number;
};

type Decision = {
  id: string;
  severity: 'critical' | 'growth' | 'guard' | 'ops';
  type: 'budget_down' | 'budget_up' | 'pause' | 'split' | 'stock_guard';
  title: string;
  target: string;
  reason: string;
  expectedImpact: string;
  confidence: number;
  before: string;
  after: string;
};

type DecisionState = 'pending' | 'approved' | 'held' | 'rejected';

type ScenarioKey = 'marketplace' | 'brand' | 'food';

const sampleRows: Record<ScenarioKey, AdRow[]> = {
  marketplace: [
    { date: '05-13', platform: 'Amazon Ads', campaign: 'SP_사과_선물세트', product: '프리미엄 사과 선물세트', keyword: '프리미엄 사과', spend: 138000, clicks: 920, orders: 62, revenue: 892000, stockDays: 19, marginRate: 0.32 },
    { date: '05-14', platform: 'Amazon Ads', campaign: 'SP_사과_선물세트', product: '프리미엄 사과 선물세트', keyword: '명절 과일', spend: 165000, clicks: 1034, orders: 79, revenue: 1123000, stockDays: 18, marginRate: 0.32 },
    { date: '05-15', platform: 'Coupang Ads', campaign: 'CPC_배즙_상시', product: '유기농 배즙 30포', keyword: '유기농 배즙', spend: 112000, clicks: 774, orders: 41, revenue: 518000, stockDays: 13, marginRate: 0.38 },
    { date: '05-16', platform: 'Naver SA', campaign: 'SA_혼합과일_확장', product: '혼합 과일 정기배송', keyword: '저가형 선물세트', spend: 208000, clicks: 1510, orders: 19, revenue: 358000, stockDays: 23, marginRate: 0.24 },
    { date: '05-17', platform: 'Amazon Ads', campaign: 'SP_대용량_테스트', product: '대용량 과일 세트', keyword: '대용량 세트', spend: 147000, clicks: 990, orders: 14, revenue: 286000, stockDays: 4, marginRate: 0.27 },
    { date: '05-18', platform: 'Coupang Ads', campaign: 'CPC_배즙_브랜드', product: '유기농 배즙 30포', keyword: '브랜드명 배즙', spend: 78000, clicks: 402, orders: 38, revenue: 486000, stockDays: 12, marginRate: 0.38 },
    { date: '05-19', platform: 'Naver SA', campaign: 'SA_사과_방어', product: '프리미엄 사과 선물세트', keyword: '농장명 사과', spend: 64000, clicks: 350, orders: 31, revenue: 446000, stockDays: 18, marginRate: 0.32 },
  ],
  brand: [
    { date: '05-13', platform: 'Naver SA', campaign: '브랜드_방어', product: '브랜드 대표 상품', keyword: '브랜드명', spend: 89000, clicks: 840, orders: 94, revenue: 1410000, stockDays: 28, marginRate: 0.42 },
    { date: '05-14', platform: 'Meta Ads', campaign: '리타겟팅_장바구니', product: '브랜드 대표 상품', keyword: '리타겟팅', spend: 176000, clicks: 1420, orders: 83, revenue: 1328000, stockDays: 25, marginRate: 0.42 },
    { date: '05-15', platform: 'Google Ads', campaign: '일반키워드_확장', product: '신규 세트 상품', keyword: '건강 선물', spend: 243000, clicks: 1880, orders: 30, revenue: 532000, stockDays: 30, marginRate: 0.3 },
    { date: '05-16', platform: 'Coupang Ads', campaign: '쿠폰_연계', product: '신규 세트 상품', keyword: '할인 선물세트', spend: 155000, clicks: 1010, orders: 48, revenue: 782000, stockDays: 16, marginRate: 0.3 },
  ],
  food: [
    { date: '05-13', platform: 'Coupang Ads', campaign: '즉석식품_ROAS', product: '간편식 10팩', keyword: '간편식', spend: 210000, clicks: 1620, orders: 106, revenue: 1650000, stockDays: 7, marginRate: 0.28 },
    { date: '05-14', platform: 'Amazon Ads', campaign: '글로벌_테스트', product: '간편식 10팩', keyword: 'k food meal', spend: 196000, clicks: 1120, orders: 34, revenue: 612000, stockDays: 6, marginRate: 0.28 },
    { date: '05-15', platform: 'Naver SA', campaign: '김치_키워드', product: '저염 김치', keyword: '저염 김치', spend: 98000, clicks: 650, orders: 42, revenue: 504000, stockDays: 22, marginRate: 0.35 },
    { date: '05-16', platform: 'Meta Ads', campaign: '신규고객_동영상', product: '저염 김치', keyword: '동영상 관심사', spend: 188000, clicks: 2380, orders: 21, revenue: 315000, stockDays: 22, marginRate: 0.35 },
  ],
};

const currency = new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW', maximumFractionDigits: 0 });
const number = new Intl.NumberFormat('ko-KR');

function parseNumber(value: string | undefined) {
  return Number(String(value || '').replace(/[^0-9.-]/g, '')) || 0;
}

function parseCsv(text: string): AdRow[] {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const cols = line.split(',').map((c) => c.trim());
    const row = Object.fromEntries(headers.map((h, i) => [h, cols[i] || '']));
    return {
      date: row.date || row.날짜 || '업로드',
      platform: row.platform || row.플랫폼 || 'Uploaded',
      campaign: row.campaign || row.캠페인 || '업로드 캠페인',
      product: row.product || row.상품 || '업로드 상품',
      keyword: row.keyword || row.키워드 || '업로드 키워드',
      spend: parseNumber(row.spend || row.광고비),
      clicks: parseNumber(row.clicks || row.클릭),
      orders: parseNumber(row.orders || row.주문),
      revenue: parseNumber(row.revenue || row.매출),
      stockDays: parseNumber(row.stockDays || row.stock_days || row.재고일수) || 14,
      marginRate: (parseNumber(row.marginRate || row.margin_rate || row.마진율) || 30) / (parseNumber(row.marginRate || row.margin_rate || row.마진율) > 1 ? 100 : 1),
    } satisfies AdRow;
  }).filter((row) => row.spend + row.clicks + row.revenue > 0);
}

function groupBy<T>(items: T[], keyFn: (item: T) => string) {
  return items.reduce<Record<string, T[]>>((acc, item) => {
    const key = keyFn(item);
    acc[key] = acc[key] || [];
    acc[key].push(item);
    return acc;
  }, {});
}

function sum(rows: AdRow[], key: keyof Pick<AdRow, 'spend' | 'clicks' | 'orders' | 'revenue'>) {
  return rows.reduce((total, row) => total + row[key], 0);
}

function metrics(rows: AdRow[]) {
  const spend = sum(rows, 'spend');
  const revenue = sum(rows, 'revenue');
  const clicks = sum(rows, 'clicks');
  const orders = sum(rows, 'orders');
  const grossProfit = rows.reduce((total, row) => total + row.revenue * row.marginRate - row.spend, 0);
  return {
    spend,
    revenue,
    clicks,
    orders,
    roas: spend ? revenue / spend : 0,
    acos: revenue ? spend / revenue : 0,
    cvr: clicks ? orders / clicks : 0,
    cpc: clicks ? spend / clicks : 0,
    grossProfit,
  };
}

function generateDecisions(rows: AdRow[]): Decision[] {
  const decisions: Decision[] = [];
  const byKeyword = groupBy(rows, (row) => `${row.platform} · ${row.keyword}`);
  Object.entries(byKeyword).forEach(([target, targetRows], index) => {
    const m = metrics(targetRows);
    const avgStock = targetRows.reduce((v, row) => v + row.stockDays, 0) / targetRows.length;
    if (m.spend > 100000 && m.acos > 0.38) {
      decisions.push({
        id: `kw-down-${index}`,
        severity: 'critical',
        type: 'budget_down',
        title: '고비용 저효율 키워드 예산 감액',
        target,
        reason: `ACOS ${(m.acos * 100).toFixed(1)}%로 목표 30%를 초과했고 ROAS는 ${m.roas.toFixed(1)}x입니다.`,
        expectedImpact: `주간 ${currency.format(Math.round(m.spend * 0.28))} 낭비 예산 절감 예상`,
        confidence: 86,
        before: '현재 예산 유지',
        after: '예산 25~35% 감액 또는 입찰가 하향',
      });
    }
    if (m.spend > 50000 && m.roas > 5.5 && avgStock >= 10) {
      decisions.push({
        id: `kw-up-${index}`,
        severity: 'growth',
        type: 'budget_up',
        title: '고ROAS 키워드 예산 증액',
        target,
        reason: `ROAS ${m.roas.toFixed(1)}x이고 재고가 평균 ${avgStock.toFixed(0)}일 남아 확장 여력이 있습니다.`,
        expectedImpact: `예산 20% 증액 시 매출 ${currency.format(Math.round(m.revenue * 0.16))} 추가 기대`,
        confidence: 81,
        before: '학습 예산 유지',
        after: '예산 15~20% 증액, 일 예산 상한 조정',
      });
    }
    if (avgStock < 7 && m.spend > 70000) {
      decisions.push({
        id: `stock-${index}`,
        severity: 'guard',
        type: 'stock_guard',
        title: '재고 부족 상품 광고 노출 제한',
        target,
        reason: `평균 재고가 ${avgStock.toFixed(0)}일분으로 낮아 광고 확대 시 품절 리스크가 큽니다.`,
        expectedImpact: '품절 전환 손실과 리뷰 악화 리스크 방지',
        confidence: 78,
        before: '일반 노출 유지',
        after: '재고 회복 전까지 예산 40% 제한',
      });
    }
  });

  const byProduct = groupBy(rows, (row) => row.product);
  Object.entries(byProduct).forEach(([product, productRows], index) => {
    const platformCount = new Set(productRows.map((row) => row.platform)).size;
    const m = metrics(productRows);
    if (platformCount >= 2 && m.roas > 4.5) {
      decisions.push({
        id: `split-${index}`,
        severity: 'ops',
        type: 'split',
        title: '성과 상품 캠페인 구조 분리',
        target: product,
        reason: `${platformCount}개 플랫폼에서 성과가 확인되어 브랜드/일반/리타겟팅을 분리하면 예산 통제가 쉬워집니다.`,
        expectedImpact: '검색어별 예산 회수율과 리포트 해상도 개선',
        confidence: 73,
        before: '상품 단위 혼합 운영',
        after: '브랜드 방어 · 일반 확장 · 리타겟팅 캠페인 분리',
      });
    }
  });

  return decisions.sort((a, b) => b.confidence - a.confidence).slice(0, 8);
}

function statusLabel(state: DecisionState) {
  return { pending: '검토 대기', approved: '승인됨', held: '보류', rejected: '반려' }[state];
}

function MetricCard({ icon, label, value, delta, positive }: { icon: React.ReactNode; label: string; value: string; delta: string; positive?: boolean }) {
  return (
    <article className="metric-card">
      <div className="metric-icon">{icon}</div>
      <p>{label}</p>
      <strong>{value}</strong>
      <span className={positive ? 'delta positive' : 'delta'}>{positive ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}{delta}</span>
    </article>
  );
}

function App() {
  const [scenario, setScenario] = useState<ScenarioKey>('marketplace');
  const [uploadedRows, setUploadedRows] = useState<AdRow[] | null>(null);
  const rows = uploadedRows || sampleRows[scenario];
  const [decisionStates, setDecisionStates] = useState<Record<string, DecisionState>>({});
  const m = useMemo(() => metrics(rows), [rows]);
  const decisions = useMemo(() => generateDecisions(rows), [rows]);
  const daily = useMemo(() => Object.entries(groupBy(rows, (row) => row.date)).map(([date, dayRows]) => ({ date, spend: sum(dayRows, 'spend'), revenue: sum(dayRows, 'revenue'), roas: metrics(dayRows).roas })), [rows]);
  const keywordBars = useMemo(() => Object.entries(groupBy(rows, (row) => row.keyword)).map(([keyword, keywordRows]) => ({ keyword, spend: sum(keywordRows, 'spend'), acos: metrics(keywordRows).acos })).sort((a, b) => b.spend - a.spend).slice(0, 7), [rows]);
  const products = useMemo(() => Object.entries(groupBy(rows, (row) => row.product)).map(([product, productRows]) => ({ product, ...metrics(productRows), stockDays: Math.round(productRows.reduce((v, row) => v + row.stockDays, 0) / productRows.length) })).sort((a, b) => b.revenue - a.revenue), [rows]);

  const approvedCount = Object.values(decisionStates).filter((state) => state === 'approved').length;
  const pendingCount = decisions.length - Object.values(decisionStates).filter((state) => state !== 'pending').length;

  const setDecision = (id: string, state: DecisionState) => {
    setDecisionStates((prev) => ({ ...prev, [id]: state }));
  };
  const resetScenario = (next: ScenarioKey) => {
    setScenario(next);
    setUploadedRows(null);
    setDecisionStates({});
  };

  return (
    <main className="app-shell">
      <nav className="top-nav">
        <div className="brand-mark"><Sparkles size={20} /> AdPilot KR</div>
        <div className="nav-links"><a href="#decision">의사결정</a><a href="#diagnosis">진단</a><a href="#approval">승인함</a><a href="#data">데이터</a></div>
        <button className="nav-cta" onClick={() => document.getElementById('data')?.scrollIntoView({ behavior: 'smooth' })}>데이터 넣기</button>
      </nav>

      <section className="hero" id="decision">
        <div className="hero-copy">
          <span className="eyebrow"><ShieldCheck size={16} /> 광고 의사결정 지원 시스템</span>
          <h1>광고비를 보여주는 화면이 아니라, 다음 결정을 계산합니다.</h1>
          <p>플랫폼별 광고 리포트와 재고·마진 정보를 넣으면 ROAS, ACOS, 전환율, 재고 리스크를 함께 판단해 예산 증액·감액·중단·분리 액션을 추천합니다. 실행은 사람이 승인한 항목만 남기는 안전 모드입니다.</p>
          <div className="scenario-tabs" aria-label="샘플 사업 유형 선택">
            <button className={scenario === 'marketplace' && !uploadedRows ? 'active' : ''} onClick={() => resetScenario('marketplace')}>농식품 마켓플레이스</button>
            <button className={scenario === 'brand' && !uploadedRows ? 'active' : ''} onClick={() => resetScenario('brand')}>브랜드몰</button>
            <button className={scenario === 'food' && !uploadedRows ? 'active' : ''} onClick={() => resetScenario('food')}>식품 D2C</button>
          </div>
        </div>
        <div className="hero-panel" aria-label="의사결정 요약">
          <div className="panel-header"><span>이번 분석 결과</span><b>{uploadedRows ? 'Uploaded CSV' : 'Sample Data'}</b></div>
          <div className="hero-score"><Gauge size={34} /><div><strong>{m.roas.toFixed(1)}x</strong><span>평균 ROAS</span></div></div>
          <div className="hero-grid">
            <span>광고비 <b>{currency.format(m.spend)}</b></span>
            <span>광고 매출 <b>{currency.format(m.revenue)}</b></span>
            <span>ACOS <b>{(m.acos * 100).toFixed(1)}%</b></span>
            <span>추천 액션 <b>{decisions.length}건</b></span>
          </div>
        </div>
      </section>

      <section className="metrics" id="diagnosis">
        <MetricCard icon={<CircleDollarSign />} label="광고 매출" value={currency.format(m.revenue)} delta={`${number.format(m.orders)}건 주문`} positive />
        <MetricCard icon={<Target />} label="광고비" value={currency.format(m.spend)} delta={`CPC ${currency.format(Math.round(m.cpc))}`} />
        <MetricCard icon={<BarChart3 />} label="전환율" value={`${(m.cvr * 100).toFixed(1)}%`} delta={`${number.format(m.clicks)} 클릭`} positive={m.cvr >= 0.04} />
        <MetricCard icon={<PackageCheck />} label="추정 공헌이익" value={currency.format(Math.round(m.grossProfit))} delta="마진율·광고비 반영" positive={m.grossProfit > 0} />
      </section>

      <section className="decision-board">
        <article className="decision-summary">
          <div className="section-title"><Megaphone /><div><h2>오늘의 의사결정 큐</h2><p>규칙 기반 엔진이 비용·성과·재고·마진을 함께 보고 액션을 산출합니다.</p></div></div>
          <div className="queue-stats">
            <span><Clock3 /> 검토 대기 <b>{Math.max(0, pendingCount)}</b></span>
            <span><CheckCircle2 /> 승인 <b>{approvedCount}</b></span>
            <span><AlertTriangle /> 고위험 <b>{decisions.filter((d) => d.severity === 'critical').length}</b></span>
          </div>
          <div className="action-list" id="approval">
            {decisions.map((decision) => {
              const state = decisionStates[decision.id] || 'pending';
              return (
                <article className={`action-card ${decision.severity}`} key={decision.id}>
                  <div className="action-icon">{decision.severity === 'critical' ? <AlertTriangle /> : decision.severity === 'growth' ? <ArrowUpRight /> : decision.severity === 'guard' ? <ShieldCheck /> : <DatabaseZap />}</div>
                  <div className="action-body">
                    <span className="action-status">{statusLabel(state)} · 신뢰도 {decision.confidence}%</span>
                    <strong>{decision.title}</strong>
                    <em>{decision.target}</em>
                    <p>{decision.reason}</p>
                    <dl>
                      <div><dt>현재</dt><dd>{decision.before}</dd></div>
                      <div><dt>권고</dt><dd>{decision.after}</dd></div>
                      <div><dt>효과</dt><dd>{decision.expectedImpact}</dd></div>
                    </dl>
                  </div>
                  <div className="decision-buttons">
                    <button onClick={() => setDecision(decision.id, 'approved')}><PlayCircle size={15} />승인</button>
                    <button onClick={() => setDecision(decision.id, 'held')}><PauseCircle size={15} />보류</button>
                    <button onClick={() => setDecision(decision.id, 'rejected')}><XCircle size={15} />반려</button>
                  </div>
                </article>
              );
            })}
          </div>
        </article>
      </section>

      <section className="dashboard-grid">
        <article className="chart-card wide">
          <div className="section-title"><BarChart3 /><div><h2>일별 광고 성과</h2><p>광고비와 매출 흐름, ROAS 변화를 함께 봅니다.</p></div></div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={daily} margin={{ left: -20, right: 10, top: 10, bottom: 0 }}>
              <defs><linearGradient id="revenue" x1="0" x2="0" y1="0" y2="1"><stop offset="5%" stopColor="#16a34a" stopOpacity={0.35}/><stop offset="95%" stopColor="#16a34a" stopOpacity={0}/></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#dbe7dc" />
              <XAxis dataKey="date" />
              <YAxis tickFormatter={(v) => `${Math.round(Number(v) / 10000)}만`} />
              <Tooltip formatter={(value) => currency.format(Number(value))} />
              <Area type="monotone" dataKey="revenue" stroke="#16a34a" fill="url(#revenue)" name="광고 매출" />
              <Area type="monotone" dataKey="spend" stroke="#f97316" fill="#fed7aa" name="광고비" />
            </AreaChart>
          </ResponsiveContainer>
        </article>
        <article className="chart-card">
          <div className="section-title"><Target /><div><h2>키워드 비용 압력</h2><p>지출이 큰 키워드부터 감액/확대 후보를 찾습니다.</p></div></div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={keywordBars} layout="vertical" margin={{ left: 16, right: 10 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="keyword" width={94} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(value) => currency.format(Number(value))} />
              <Bar dataKey="spend" radius={[0, 10, 10, 0]}>
                {keywordBars.map((entry) => <Cell key={entry.keyword} fill={entry.acos > 0.38 ? '#ef4444' : entry.acos < 0.2 ? '#16a34a' : '#0ea5e9'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </article>
      </section>

      <section className="products-connectors" id="data">
        <article className="table-card">
          <h2>상품별 광고 우선순위</h2>
          {products.map((product) => (
            <div className="product-row" key={product.product}>
              <span>{product.product}</span><b>{product.roas.toFixed(1)}x</b><em>{(product.acos * 100).toFixed(1)}%</em><strong>{product.stockDays}일 재고</strong>
            </div>
          ))}
        </article>
        <article className="connector-card">
          <Upload size={22} />
          <h2>광고 리포트 CSV 입력</h2>
          <p>아래 컬럼을 가진 CSV를 올리면 이 브라우저 안에서 즉시 다시 계산합니다. 서버 전송 없이 첫 MVP 의사결정 엔진을 검증합니다.</p>
          <code>date,platform,campaign,product,keyword,spend,clicks,orders,revenue,stockDays,marginRate</code>
          <label className="upload-box">
            <FileSpreadsheet /> CSV 업로드
            <input type="file" accept=".csv,text/csv" onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              const parsed = parseCsv(await file.text());
              if (parsed.length) {
                setUploadedRows(parsed);
                setDecisionStates({});
              }
            }} />
          </label>
          <div className="safe-mode"><Lock size={16} /> 실제 API 연결 전까지는 예산·입찰을 자동 변경하지 않고 승인 기록만 남깁니다.</div>
        </article>
      </section>
    </main>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);
