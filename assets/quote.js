(() => {
  const form = document.getElementById('quote-form');
  const result = document.querySelector('.quote-result');
  const name = document.getElementById('quote-name');
  const price = document.getElementById('quote-price');
  const note = document.getElementById('quote-note');
  const copy = document.getElementById('quote-copy');
  const status = document.getElementById('copy-status');

  if (!form || !result || !name || !price || !note || !copy || !status) return;
  const requestedSymptom = new URLSearchParams(location.search).get('symptom');
  const symptomOption = Array.from(form.querySelectorAll('input[name="symptom"]'))
    .find(input => input.value === requestedSymptom);
  if (symptomOption) symptomOption.checked = true;

  let summary = '';
  let revision = 0;
  form.addEventListener('change', () => {
    revision++;
    name.textContent = '선택한 내용으로 다시 조회해 주세요.';
    price.hidden = true;
    note.hidden = true;
    copy.disabled = true;
    summary = '';
    status.textContent = '';
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const data = new FormData(form);
    const symptom = data.get('symptom');
    const condition = data.get('condition');
    const building = data.get('building');

    const request = ++revision;
    summary = '';
    copy.disabled = true;
    status.textContent = '';
    name.textContent = '안내 가격을 확인하고 있습니다.';
    price.hidden = true;
    note.hidden = true;
    const prices = await window.gpPrices;
    if (request !== revision) return;
    let estimate;
    if (symptom === 'pipe' && condition !== 'unknown') {
      estimate = prices?.[building];
    } else if (condition === 'simple' && ['sink','toilet','drain'].includes(symptom)) {
      estimate = prices?.[symptom];
    }

    name.textContent = estimate?.name ?? '현장 확인이 필요한 유형';
    price.textContent = estimate ? estimate.amount.toLocaleString('ko-KR') + '원' : '상담 후 안내';
    note.textContent = estimate
      ? '안내 기준가입니다. 실제 비용은 현장 상태와 작업 범위에 따라 달라질 수 있습니다.'
      : '증상만으로 비용을 확정하기 어렵습니다. 전화로 현재 상황을 알려주세요.';
    price.hidden = false;
    note.hidden = false;
    const labels = Array.from(form.querySelectorAll('input:checked'), input => input.nextElementSibling.textContent);
    summary = ['배관고스트 상담 요청', labels.join(' / '), name.textContent + ' · ' + price.textContent].join('\n');
    copy.disabled = false;
    status.textContent = '';

    if (getComputedStyle(result).position === 'static') {
      result.scrollIntoView({ block: 'start' });
    }
  });

  copy.addEventListener('click', async () => {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(summary);
      status.textContent = '상담 내용이 복사되었습니다.';
    } catch {
      status.textContent = '복사할 수 없습니다. 전화로 선택 내용을 알려주세요.';
    }
  });
})();
