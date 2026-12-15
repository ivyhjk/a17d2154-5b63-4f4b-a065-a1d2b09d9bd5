import { type FC, StrictMode } from 'react';
import { Provider } from 'react-redux';

import App from './App.js';
import type { AppStore } from './store/store.js';

interface RootProps {
  store: AppStore;
}

const Root: FC<RootProps> = ({ store }) => (
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>
);

export default Root;
