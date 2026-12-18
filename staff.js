const SHOP_NAMES = {
    yakisoba: '焼きそば',
    popcorn: 'ポップコーン',
    hamburger: 'ハンバーガー',
    takoyaki: 'たこ焼き'
};

function getCurrentShop() {
    const params = new URLSearchParams(window.location.search);
    const urlShop = params.get('shop');
    if (urlShop && SHOP_NAMES[urlShop]) return urlShop;

    const loggedInShop = sessionStorage.getItem('staff_shop');
    if (loggedInShop && SHOP_NAMES[loggedInShop]) return loggedInShop;

    return null;
}

const currentShop = getCurrentShop();
if (!currentShop) {
    window.location.href = './staff_login.html';
}

const tbody = document.getElementById('reservation-tbody');
const filterShop = document.getElementById('filter-shop');
const filterStatus = document.getElementById('filter-status');
const reloadBtn = document.getElementById('reload-btn');
const maxLimitInput = document.getElementById('max-limit-input');
const saveLimitBtn = document.getElementById('save-limit-btn');

// テスト用：localStorageから取得（本番はfetchに差し替え）
const shopList = allList.filter(item => item.rawData?.shop === currentShop);
const pendingCount = shopList.filter(item => item.status !== 'done').length;
const doneCount = shopList.length - pendingCount;
document.getElementById('count-total').textContent = shopList.length;
document.getElementById('count-pending').textContent = pendingCount;
document.getElementById('count-done').textContent = doneCount;


// テスト用：localStorageへ保存（本番はfetchに差し替え）
function saveReservations(list) {
    localStorage.setItem('reservation_history', JSON.stringify(list));
}

// ステータスごとの表示設定
const STATUS_CONFIG = {
    pending: { label: '🕒 準備中', badgeClass: 'status-pending', btnText: '受取OKにする', btnClass: 'btn-ready', next: 'ready' },
    ready:   { label: '🔔 受取OK', badgeClass: 'status-ready',   btnText: '受け渡し完了', btnClass: 'btn-complete', next: 'done' },
    done:    { label: '✅ 受取済', badgeClass: 'status-done',    btnText: '準備中に戻す', btnClass: 'btn-undo', next: 'pending' }
};

function render() {
    const allList = loadReservations();
    const shopVal = filterShop.value;
    const statusVal = filterStatus.value;

    const pendingCount = allList.filter(item => item.status !== 'done').length;
    const doneCount = allList.length - pendingCount;
    document.getElementById('count-total').textContent = allList.length;
    document.getElementById('count-pending').textContent = pendingCount;
    document.getElementById('count-done').textContent = doneCount;

    const filtered = allList
        .map((data, index) => ({ data, index }))
        .filter(({ data }) => {
            const shopCode = data.rawData?.shop || '';
            const st = data.status || 'pending';

            if (shopVal !== 'all' && shopCode !== shopVal) return false;
            if (statusVal !== 'all' && st !== statusVal) return false;
            return true;
        });

    tbody.innerHTML = '';

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-row">表示できる予約データがありません。</td></tr>';
        return;
    }

    filtered.forEach(({ data, index }) => {
        const raw = data.rawData || {};
        const st = data.status || 'pending';
        const cfg = STATUS_CONFIG[st] || STATUS_CONFIG.pending;
        const itemsText = (raw.items || [])
            .map(i => `${i.itemname} × ${i.quantity}`)
            .join('<br>');

        const tr = document.createElement('tr');
        if (st === 'done') tr.classList.add('row-done');

        tr.innerHTML = `
            <td><span class="num-badge">#${data.reservationNumber || '---'}</span></td>
            <td>${data.timeslottext || raw.timeslot || '-'}</td>
            <td>${data.shopName || raw.shop || '-'}</td>
            <td>${itemsText || '-'}</td>
            <td>${Number(raw.totalPrice || 0).toLocaleString()}円</td>
            <td>${data.reservedAt || '-'}</td>
            <td><span class="status-badge ${cfg.badgeClass}">${cfg.label}</span></td>
            <td>
                <button type="button" class="${cfg.btnClass}" data-index="${index}">
                    ${cfg.btnText}
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// ボタンクリックで 準備中 → 受取OK → 受取済 と順番に切り替え
tbody.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-index]');
    if (!btn) return;

    const index = Number(btn.dataset.index);
    const list = loadReservations();
    if (!list[index]) return;

    const currentStatus = list[index].status || 'pending';
    list[index].status = (STATUS_CONFIG[currentStatus] || STATUS_CONFIG.pending).next;
    saveReservations(list);
    render();
});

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

filterShop.addEventListener('change', render);
filterStatus.addEventListener('change', render);
reloadBtn.addEventListener('click', render);

window.addEventListener('storage', (e) => {
    if (e.key === 'reservation_history') render();
});

document.addEventListener('DOMContentLoaded', () => {
    const titleEl = document.getElementById('staff-title');
    if (titleEl && currentShop) {
        titleEl.textContent = `${SHOP_NAMES[currentShop]} 予約管理ダッシュボード`;
    }
    filterShop.value = currentShop;
    filterShop.disabled = true;

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem('staff_shop');
            window.location.href = './staff_login.html';
        });
    }

    initMaxLimit();
    render();
});

