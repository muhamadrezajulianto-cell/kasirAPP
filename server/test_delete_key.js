const API_URL = 'http://localhost:5000/api';
const SUPER_ADMIN_KEY = 'kasirzet-master-2026';

const getHeaders = () => ({ 'x-super-admin-key': SUPER_ADMIN_KEY, 'Content-Type': 'application/json' });

async function testDeleteKey() {
  try {
    const res = await fetch(`${API_URL}/cpanel/outlets`, { headers: getHeaders() });
    const resData = await res.json();
    const outlets = resData.data;
    
    let keyIdToDelete = null;
    for (const outlet of outlets) {
      if (outlet.deviceKeys && outlet.deviceKeys.length > 0) {
        keyIdToDelete = outlet.deviceKeys[0].id;
        break;
      }
    }
    
    if (!keyIdToDelete) {
      console.log("No device keys found.");
      return;
    }
    
    console.log("Attempting to delete key:", keyIdToDelete);
    const delRes = await fetch(`${API_URL}/cpanel/device-key/${keyIdToDelete}`, { method: 'DELETE', headers: getHeaders() });
    const delData = await delRes.json();
    console.log("Delete result:", delData);

  } catch (error) {
    console.error("Script error:", error.message);
  }
}

testDeleteKey();
