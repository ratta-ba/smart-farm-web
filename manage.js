document.addEventListener('DOMContentLoaded', async () => {
    const session = await requireAuth();
    if (!session) return;

    // ตั้งค่าวันที่ติดตั้งเริ่มต้นเป็นวันนี้
    document.getElementById('devDate').valueAsDate = new Date();

    await loadAllManagementData();

    document.getElementById('addGreenhouseForm').addEventListener('submit', handleAddGreenhouse);
    document.getElementById('addDeviceForm').addEventListener('submit', handleAddDevice);
});

async function loadAllManagementData() {
    // 1. โหลดข้อมูลโรงเรือน
    const { data: greenhouses } = await db
        .from('greenhouses')
        .select('*')
        .order('greenhouse_id', { ascending: true });

    const ghList = greenhouses || [];

    // เติม Dropdown สำหรับฟอร์มเพิ่มอุปกรณ์
    const devGhSelect = document.getElementById('devGreenhouseSelect');
    devGhSelect.innerHTML = ghList.map((g) =>
        `<option value="${g.greenhouse_id}">${g.greenhouse_name}</option>`
    ).join('');

    // แสดงในตารางโรงเรือน
    document.getElementById('greenhouseTableBody').innerHTML = ghList.map((g) => `
        <tr>
            <td>${g.greenhouse_id}</td>
            <td><strong>${g.greenhouse_name}</strong></td>
            <td>${g.crop_type}</td>
            <td>${g.area_sqm}</td>
            <td>
                <span class="badge ${g.status === 'ACTIVE' ? 'badge-on' : 'badge-off'}">
                    ${g.status === 'ACTIVE' ? 'กำลังใช้งาน' : 'ปิดปรับปรุง'}
                </span>
            </td>
            <td>
                <button class="btn btn-sm btn-off" onclick="deleteGreenhouse(${g.greenhouse_id})">ลบ</button>
            </td>
        </tr>
    `).join('');

    // 2. โหลดข้อมูลอุปกรณ์ทั้งหมดพร้อมชื่อโรงเรือน
    const { data: devices } = await db
        .from('devices')
        .select('*, greenhouses(greenhouse_name)')
        .order('device_id', { ascending: true });

    document.getElementById('deviceTableBody').innerHTML = (devices || []).map((d) => `
        <tr>
            <td>${d.device_id}</td>
            <td>${d.greenhouses?.greenhouse_name || '-'}</td>
            <td><strong>${d.device_name}</strong></td>
            <td>${d.device_type}</td>
            <td>${d.gpio_pin}</td>
            <td>${d.installed_date}</td>
            <td>
                <button class="btn btn-sm btn-off" onclick="deleteDevice(${d.device_id})">ลบ</button>
            </td>
        </tr>
    `).join('');
}

async function handleAddGreenhouse(e) {
    e.preventDefault();
    const payload = {
        greenhouse_name: document.getElementById('ghName').value.trim(),
        crop_type: document.getElementById('ghCrop').value.trim(),
        area_sqm: parseFloat(document.getElementById('ghArea').value),
        status: document.getElementById('ghStatus').value
    };

    const { error } = await db.from('greenhouses').insert([payload]);
    if (error) {
        alert('เพิ่มโรงเรือนไม่สำเร็จ: ' + error.message);
        return;
    }

    alert('เพิ่มโรงเรือนเรียบร้อย!');
    e.target.reset();
    await loadAllManagementData();
}

async function handleAddDevice(e) {
    e.preventDefault();
    const payload = {
        greenhouse_id: Number(document.getElementById('devGreenhouseSelect').value),
        device_name: document.getElementById('devName').value.trim(),
        device_type: document.getElementById('devType').value,
        gpio_pin: document.getElementById('devPin').value.trim(),
        installed_date: document.getElementById('devDate').value
    };

    const { error } = await db.from('devices').insert([payload]);
    if (error) {
        alert('เพิ่มอุปกรณ์ไม่สำเร็จ: ' + error.message);
        return;
    }

    alert('เพิ่มอุปกรณ์เรียบร้อย!');
    e.target.reset();
    document.getElementById('devDate').valueAsDate = new Date();
    await loadAllManagementData();
}

async function deleteGreenhouse(id) {
    if (!confirm('ยืนยันการลบโรงเรือนนี้? (หากมีอุปกรณ์ติดตั้งอยู่จะลบไม่ได้ตามกฎ ON DELETE RESTRICT)')) return;
    const { error } = await db.from('greenhouses').delete().eq('greenhouse_id', id);
    if (error) {
        alert('ไม่สามารถลบโรงเรือนได้: ' + error.message);
        return;
    }
    await loadAllManagementData();
}

async function deleteDevice(id) {
    if (!confirm('ยืนยันการลบอุปกรณ์นี้? ประวัติค่าของอุปกรณ์นี้จะถูกลบทั้งหมด (ON DELETE CASCADE)')) return;
    const { error } = await db.from('devices').delete().eq('device_id', id);
    if (error) {
        alert('ลบอุปกรณ์ไม่สำเร็จ: ' + error.message);
        return;
    }
    await loadAllManagementData();
}