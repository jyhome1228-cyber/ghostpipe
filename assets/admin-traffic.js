import { analytics } from './analytics-config.js';

const find = id => document.getElementById(id);
const panel = find('visitor-stats');
const status = find('visitor-status');
const controls = panel.querySelector('.admin-traffic-controls');
const period = find('visitor-period');
const connect = find('visitor-connect');
const results = find('visitor-results');
const format = new Intl.NumberFormat('ko-KR');
const scope = 'https://www.googleapis.com/auth/analytics.readonly';
const metric = name => ({ name });
let accessToken = '';
let loading = false;

function filter(fieldName, value) {
  return { filter: { fieldName, stringFilter: { matchType: 'EXACT', value } } };
}

function renderList(id, rows, suffix) {
  const list = find(id);
  list.replaceChildren();
  for (const row of rows) {
    const item = document.createElement('li');
    const label = document.createElement('span');
    label.textContent = row.dimensionValues[0].value;
    const count = document.createElement('strong');
    count.textContent = format.format(Number(row.metricValues[0].value)) + suffix;
    item.append(label, count);
    list.append(item);
  }
  if (!rows.length) {
    const empty = document.createElement('li');
    empty.textContent = '집계된 항목이 없습니다.';
    list.append(empty);
  }
}

async function loadReport() {
  if (!accessToken || loading) return;
  loading = true;
  period.disabled = connect.disabled = true;
  results.hidden = true;
  status.textContent = '방문자 통계를 불러오는 중입니다.';
  const options = {
    dateRanges: [{ startDate: period.value, endDate: 'today' }],
    dimensionFilter: filter('hostName', 'pipeghost.co.kr'),
  };
  const breakdown = (dimension, measurement) => ({
    ...options,
    dimensions: [{ name: dimension }],
    metrics: [metric(measurement)],
    orderBys: [{ metric: { metricName: measurement }, desc: true }],
    limit: '5',
  });
  try {
    const response = await fetch(
      'https://analyticsdata.googleapis.com/v1beta/properties/' + analytics.propertyId + ':batchRunReports',
      {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + accessToken, 'Content-Type': 'application/json' },
        body: JSON.stringify({ requests: [
          { ...options, metrics: ['totalUsers', 'sessions', 'screenPageViews'].map(metric) },
          breakdown('pagePath', 'screenPageViews'),
          breakdown('sessionDefaultChannelGroup', 'sessions'),
          { ...options, metrics: [metric('eventCount')], dimensionFilter: {
            andGroup: { expressions: [options.dimensionFilter, filter('eventName', 'phone_click')] },
          } },
        ] }),
      },
    );
    if (response.status === 401) {
      accessToken = '';
      status.textContent = '조회 권한이 만료됐습니다. Google 계정으로 다시 연결해 주세요.';
      return;
    }
    if (response.status === 403) {
      accessToken = '';
      status.textContent = 'GA4 속성의 조회 권한과 Google Analytics Data API 설정을 확인해 주세요.';
      return;
    }
    if (!response.ok) throw Error('report');
    const { reports } = await response.json();
    const [totals, pages, channels, calls] = reports;
    const values = totals.rows?.[0]?.metricValues ?? [];
    ['visitor-users', 'visitor-sessions', 'visitor-views'].forEach((id, index) => {
      find(id).textContent = format.format(Number(values[index]?.value ?? 0));
    });
    find('visitor-calls').textContent = format.format(Number(calls.rows?.[0]?.metricValues[0]?.value ?? 0));
    renderList('visitor-pages', pages.rows ?? [], '회');
    renderList('visitor-channels', channels.rows ?? [], '회');
    results.hidden = false;
    status.textContent = period.selectedOptions[0].textContent + ' 집계 · GA4 속성 시간대 기준';
  } catch {
    status.textContent = '통계를 불러오지 못했습니다. 다시 조회해 주세요.';
  } finally {
    loading = false;
    period.disabled = connect.disabled = false;
  }
}

if (!/^G-[A-Z0-9]+$/.test(analytics.measurementId) ||
    !/^\d+$/.test(analytics.propertyId) ||
    !/^[\w-]+\.apps\.googleusercontent\.com$/.test(analytics.oauthClientId)) {
  status.textContent = 'GA4 연결 대기 중입니다. 연결이 완료되면 실제 방문자 통계가 표시됩니다.';
} else {
  controls.hidden = false;
  status.textContent = 'GA4 조회 권한이 있는 Google 계정으로 연결해 주세요.';
  const script = document.createElement('script');
  script.src = 'https://accounts.google.com/gsi/client';
  script.async = true;
  script.addEventListener('load', () => {
    const oauth = window.google?.accounts?.oauth2;
    if (!oauth) {
      status.textContent = 'Google 인증을 시작할 수 없습니다.';
      return;
    }
    const client = oauth.initTokenClient({
      client_id: analytics.oauthClientId,
      scope,
      include_granted_scopes: false,
      callback: token => {
        if (token.error || !oauth.hasGrantedAllScopes(token, scope)) {
          status.textContent = 'Google Analytics 읽기 권한이 필요합니다.';
          return;
        }
        accessToken = token.access_token;
        loadReport();
      },
      error_callback: () => { status.textContent = 'Google 계정 연결이 완료되지 않았습니다.'; },
    });
    connect.addEventListener('click', () => accessToken ? loadReport() : client.requestAccessToken());
    period.addEventListener('change', loadReport);
    connect.disabled = false;
  }, { once: true });
  script.addEventListener('error', () => {
    status.textContent = 'Google 인증을 불러오지 못했습니다. 잠시 후 새로고침해 주세요.';
  }, { once: true });
  document.head.append(script);
}
