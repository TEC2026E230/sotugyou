const tbody = document.getElementById('reservation-tbody');
const filterShop = document.getElementById('filter-shop');
const filterStatus = document.getElementById('filter-status');
const reloadBtn = document.getElementById('reload-btn');
const maxLimitInput = document.getElementById('max-limit-input');
const saveLimitBtn = document.getElementById('save-limit-btn');

// テスト用：localStorageから全予約データを取得（本番はfetchに差し替え）
function loadReservations() {
    const raw = localStorage.getItem('reservation_history');
    return raw ? JSON.parse(raw) : [];
}

// テスト用：localStorageへ保存（本番はfetchのPATCH/PUTに差し替え）
function saveReservations(list) {
    localStorage.setItem('reservation_history', JSON.stringify(list));
}

// 画面の描画
function render() {
    const allList = loadReservations();
    const shopVal = filterShop.value;
    const statusVal = filterStatus.value;

    // サマリー集計
    const pendingCount = allList.filter(item => item.status !== 'done').length;
    const doneCount = allList.length - pendingCount;
    document.getElementById('count-total').textContent = allList.length;
    document.getElementById('count-pending').textContent = pendingCount;
    document.getElementById('count-done').textContent = doneCount;

    // 元のインデックスを保持したまま絞り込み
    const filtered = allList
        .map((data, index) => ({ data, index }))
        .filter(({ data }) => {
            const shopCode = data.rawData?.shop || '';
            const isDone = data.status === 'done';

            if (shopVal !== 'all' && shopCode !== shopVal) return false;
            if (statusVal === 'pending' && isDone) return false;
            if (statusVal === 'done' && !isDone) return false;
            return true;
        });

    tbody.innerHTML = '';

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-row">表示できる予約データがありません。</td></tr>';
        return;
    }

    filtered.forEach(({ data, index }) => {
        const raw = data.rawData || {};
        const isDone = data.status === 'done';
        const itemsText = (raw.items || [])
            .map(i => `${i.itemname} × ${i.quantity}`)
            .join('<br>');

        const tr = document.createElement('tr');
        if (isDone) tr.classList.add('row-done');

        tr.innerHTML = `
            <td><span class="num-badge">#${data.reservationNumber || '---'}</span></td>
            <td>${data.timeslottext || raw.timeslot || '-'}</td>
            <td>${data.shopName || raw.shop || '-'}</td>
            <td>${itemsText || '-'}</td>
            <td>${Number(raw.totalPrice || 0).toLocaleString()}円</td>
            <td>${data.reservedAt || '-'}</td>
            <td>
                <span class="status-badge ${isDone ? 'status-done' : 'status-pending'}">
                    ${isDone ? '受取済' : '未受取'}
                </span>
            </td>
            <td>
                <button type="button" class="${isDone ? 'btn-undo' : 'btn-complete'}" data-index="${index}">
                    ${isDone ? '未受取に戻す' : '受け渡し完了'}
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// 受け渡し完了 / 戻す ボタンのクリック処理
tbody.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-index]');
    if (!btn) return;

    const index = Number(btn.dataset.index);
    const list = loadReservations();
    if (!list[index]) return;

    list[index].status = list[index].status === 'done' ? 'pending' : 'done';
    saveReservations(list);
    render();
});

// 1商品の予約上限を保存（yoyaku.jsと連動）
function initMaxLimit() {
    const saved = Number(localStorage.getItem('maxReservationLimit')) || 10;
    maxLimitInput.value = saved;
}

saveLimitBtn.addEventListener('click', () => {
    const val = Number(maxLimitInput.value);
    if (!val || val < 1 || val > 50) {
        alert('1〜50の数字を入力してください。');
        return;
    }
    localStorage.setItem('maxReservationLimit', String(val));
    alert(`1商品の予約上限を ${val}個 に変更しました！`);
});

// フィルタ・更新ボタン
filterShop.addEventListener('change', render);
filterStatus.addEventListener('change', render);
reloadBtn.addEventListener('click', render);

// 別タブ（予約画面）で予約が追加されたら自動で最新化！
window.addEventListener('storage', (e) => {
    if (e.key === 'reservation_history') {
        render();
    }
});

// 初期表示
document.addEventListener('DOMContentLoaded', () => {
    initMaxLimit();
    render();
});
