<script>
  import { app, updateSettings } from '../lib/storage/app.svelte.js';
  import Segmented from './Segmented.svelte';

  const OPTIONS = [
    { value: 'vni', label: 'VNI' },
    { value: 'telex', label: 'Telex' },
  ];
</script>

<Segmented
  legend="Kiểu gõ"
  options={OPTIONS}
  value={app.settings.method}
  onchange={(method) => updateSettings({ method: /** @type {'vni' | 'telex'} */ (method) })}
/>
