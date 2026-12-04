document.addEventListener('DOMContentLoaded', () => {
    // //fetch('http://[JavaのIP]:8080/api/reservations/history')//実際のapiエンドポイントに合わせる
    //     .then(response => response.json())
    //     .then(data => {
    //         const rirekiList = document.getElementById('rireki-list');
    //         rirekiList.innerHTML = ' ';

    //         if(!data || data.length === 0){
    //             rirekiList.innerHTML = '<li>予約履歴はありません。</li>';
    //             return;
    //         }

    //         data.forEach(reservation => {
    //             const li = document.createElement('li');
    //             li.textContent = `店舗: ${reservation.shop} / 時間枠: ${reservation.timeslot} (商品数: ${reservation.items.length}件)`;
    //             rirekiList.appendChild(li);
    //         });
    //     })
    //     .catch(error => {
    //         console.error('履歴の取得に失敗しました:', error);
    //         const rirekiList = document.getElementById('rireki-list');
    //         rirekiList.innerHTML = '<li>履歴の読み込みに失敗しました</li>';
    //     })


    //テスト用/////////////////////////////////////////////////
    const listEl = document.getElementById('rireki-list');
    const rireki = localStorage.getItem('reservation_history');
    const rirekiList = rireki ? JSON.parse(rireki) : [];

    listEl.innerHTML = '';

    if (rirekiList.length === 0) {
        listEl.innerHTML = '<li>予約履歴はありません。</li>';
        return;
    }

    rirekiList.forEach(data => {
        const raw = data.rawData || {};
        const itemsText = (raw.items || [])
            .map(item => `${item.itemname} × ${item.quantity}個`)
            .join(' / ');

        const li = document.createElement('li');
        li.innerHTML = `
            <div style="font-size: 1.2em; font-weight: bold;">予約番号：#${data.reservationNumber || '----'}</div>
            <strong>${data.shopName || raw.shop}</strong>（受取：${data.timeslottext || raw.timeslot}）<br>
            商品：${itemsText}<br>
            合計：${Number(raw.totalPrice || 0).toLocaleString()}円<br>
            <small>予約日時：${data.reservedAt || '-'}</small>
            <hr>
            `;
        listEl.appendChild(li);
    });
})