import './keids/styles.css';
import './guide.css';
import './web/component-page.css';
import './web/filtered-list-pattern.css';
import './lab/controls.css';
import './web/transaction-lab.css';
import { mountGuide } from './web/app';

const root = document.getElementById('root');
if (root) {
  const dispose = mountGuide(root);
  import.meta.hot?.dispose(dispose);
}
