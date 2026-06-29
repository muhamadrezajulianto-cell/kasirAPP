const API_URL = 'http://localhost:5000/api';
const SUPER_ADMIN_KEY = 'kasirzet-master-2026';

const getHeaders = () => ({ 'x-super-admin-key': SUPER_ADMIN_KEY, 'Content-Type': 'application/json' });

async function testDelete() {
  try {
    // 1. Get outlets
    console.log("Fetching outlets...");
    const res = await fetch(`${API_URL}/cpanel/outlets`, { headers: getHeaders() });
    const resData = await res.json();
    const outlets = resData.data;
    
    if (!outlets || outlets.length === 0) {
      console.log("No outlets found. Create one manually or run client.");
      return;
    }
    
    const outletId = outlets[0].id;
    console.log("Attempting to delete outlet:", outletId);
    const delRes = await fetch(`${API_URL}/cpanel/outlets/${outletId}`, { method: 'DELETE', headers: getHeaders() });
    const delData = await delRes.json();
    console.log("Delete result:", delData);

  } catch (error) {
    console.error("Script error:", error.message);
  }
}

testDelete();
