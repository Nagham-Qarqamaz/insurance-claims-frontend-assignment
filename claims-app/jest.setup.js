require('@testing-library/jest-dom');

// Polyfill for TextEncoder/TextDecoder needed by react-router in tests
if (typeof TextEncoder === 'undefined') {
  const { TextEncoder, TextDecoder } = require('util');
  global.TextEncoder = TextEncoder;
  global.TextDecoder = TextDecoder;
}

// Mock import.meta for tests
global.importMeta = {
  env: {
    VITE_API_BASE_URL: 'http://localhost:8001/api/v1'
  }
};

