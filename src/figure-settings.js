const fields = ['width', 'dpi', 'columns', 'labels', 'format'];

function canonicalValue(control, raw) {
  if (control instanceof HTMLSelectElement)
    return [...control.options].some((o) => o.value === raw) ? raw : null;
  const probe = control.cloneNode(false);
  probe.value = raw;
  return probe.checkValidity() && Number.isFinite(probe.valueAsNumber) ? String(probe.valueAsNumber) : null;
}

export function enableFigureSettings(editor, t, say, onApply) {
  const button = document.querySelector('#share-settings');
  if (!button) return;
  const box = document.querySelector('#share-box');
  const input = document.querySelector('#share-url');
  const controls = fields.map((key) => editor.elements.namedItem(key)).filter(Boolean);
  const hide = () => {
    box.hidden = true;
    input.value = '';
  };
  const alternate = document.querySelector('nav .lang');
  function defaultValue(control) {
    if (control instanceof HTMLSelectElement)
      return ([...control.options].find((option) => option.defaultSelected) || control.options[0]).value;
    return control.defaultValue;
  }
  function syncLanguage() {
    if (!alternate) return;
    const url = new URL(alternate.href);
    const settings = new URLSearchParams();
    for (const control of controls) {
      const value = canonicalValue(control, control.value);
      if (value !== null) settings.set(control.name, value);
    }
    url.hash = settings.toString();
    alternate.href = url.href;
  }
  function readFragment() {
    const params = new URLSearchParams(location.hash.slice(1));
    let changed = false;
    if (controls.some((control) => params.has(control.name))) {
      for (const control of controls) {
        const entries = params.getAll(control.name);
        const value =
          (entries.length === 1 ? canonicalValue(control, entries[0]) : null) ?? defaultValue(control);
        if (control.value !== value) {
          control.value = value;
          changed = true;
        }
      }
    }
    if (changed) onApply();
    hide();
    syncLanguage();
  }
  function settingsChanged() {
    hide();
    syncLanguage();
  }
  editor.addEventListener('input', settingsChanged);
  editor.addEventListener('change', settingsChanged);
  document.querySelector('#clear').addEventListener('click', settingsChanged);
  window.addEventListener('hashchange', readFragment);
  readFragment();
  button.addEventListener('click', async () => {
    const url = new URL(location.pathname, location.origin);
    const params = new URLSearchParams();
    for (const control of controls) {
      const value = canonicalValue(control, control.value);
      if (value === null) {
        hide();
        control.reportValidity();
        say(t('请先检查规格数值。', 'Check the settings first.'), true);
        return;
      }
      params.set(control.name, value);
    }
    url.hash = params.toString();
    input.value = url.href;
    box.hidden = false;
    try {
      await navigator.clipboard.writeText(url.href);
      say(t('已复制规格链接。', 'Settings link copied.'));
    } catch {
      input.focus();
      input.select();
      say(t('可直接复制已选中的链接。', 'Copy the selected link.'));
    }
  });
}
