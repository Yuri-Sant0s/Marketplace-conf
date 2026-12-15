// Quick syntax check
try {
  require('./server.js');
  console.log('Server loads OK');
} catch(e) {
  console.log('Error:', e.message);
  console.log('Stack:', e.stack);
}