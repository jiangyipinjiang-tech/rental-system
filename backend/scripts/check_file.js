const axios = require('axios');
const url = process.argv[2];
if (!url) {
  console.error('Usage: node check_file.js <URL>');
  process.exit(1);
}
(async () => {
  try {
    const res = await axios.head(url, { timeout: 5000 });
    console.log('status:', res.status);
    console.log('content-type:', res.headers['content-type']);
  } catch (err) {
    if (err.response) {
      console.error('response status:', err.response.status);
    } else {
      console.error('error:', err.message);
    }
    process.exit(1);
  }
})();
