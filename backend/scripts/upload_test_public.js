const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

// 用法: node upload_test_public.js <LOCAL_FILE_PATH>
// 示例: node upload_test_public.js uploads/1765205334161-site_photo.png

async function main() {
  const [, , filePath] = process.argv;
  if (!filePath) {
    console.error('Usage: node upload_test_public.js <LOCAL_FILE_PATH>');
    process.exit(1);
  }
  if (!fs.existsSync(filePath)) {
    console.error('File not found:', filePath);
    process.exit(1);
  }

  const form = new FormData();
  form.append('sitePhotos', fs.createReadStream(filePath));

  try {
    const res = await axios.post('http://localhost:5007/api/houses/test-upload', form, {
      headers: form.getHeaders(),
      maxBodyLength: Infinity
    });
    console.log('Response status:', res.status);
    console.log('Response data:', res.data);
  } catch (err) {
    if (err.response) {
      console.error('Server responded:', err.response.status, err.response.data);
    } else {
      console.error('Request error:', err.message);
    }
    process.exit(1);
  }
}

main();
