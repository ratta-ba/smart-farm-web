const SUPABASE_URL = 'https://elxbbgoefsshgevjfztw.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_gSedYNmPU89LeDAD5Rkl8w_ViHdqIE4';

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ป้องกันคนที่ยังไม่ล็อกอินเข้าหน้า index.html และ manage.html
async function requireAuth() {
    const { data: { session } } = await db.auth.getSession();
    if (!session) {
        window.location.href = 'login.html';
        return null;
    }
    const emailDisplay = document.getElementById('userEmailDisplay');
    if (emailDisplay) {
        emailDisplay.textContent = '👤 ' + session.user.email;
    }
    return session;
}

// ถ้าล็อกอินแล้วและเปิดหน้า login.html ให้ส่งไปหน้า index.html
async function redirectIfLoggedIn() {
    const { data: { session } } = await db.auth.getSession();
    if (session) {
        window.location.href = 'index.html';
    }
}

// ออกจากระบบ
async function logout() {
    await db.auth.signOut();
    window.location.href = 'login.html';
}