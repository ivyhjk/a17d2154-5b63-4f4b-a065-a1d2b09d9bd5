import { createRoot } from 'react-dom/client';

import Root from './Root.js';
import { createAppStore } from './store/store.js';

import './index.css';

const rootElement = globalThis.document.querySelector('#root');

if (rootElement === null) {
  throw new Error('Root element #root was not found');
}

createRoot(rootElement).render(<Root store={createAppStore()} />);
