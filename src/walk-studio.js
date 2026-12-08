import { walkLayouts } from './walk-layouts.js';

let qualityPreference = 'instant';

export function populateLayoutSelect(select, catalog, room, currentKey, includeBaseline = false) {
  const options = catalog.filter((option) => option.room === room);
  const groups = [...new Set(options.map((option) => option.group || ''))];
  const nodes = [];
  if (includeBaseline && !currentKey) {
    nodes.push(new Option('Walkthrough baseline', '', true, true));
  }
  if (groups.length > 1) {
    for (const groupName of groups) {
      const group = document.createElement('optgroup');
      group.label = groupName || 'Layouts';
      for (const option of options) {
        if ((option.group || '') === groupName) group.append(new Option(option.name, option.key));
      }
      nodes.push(group);
    }
  } else {
    nodes.push(...options.map(({ key, name }) => new Option(name, key)));
  }
  select.replaceChildren(...nodes);
  select.value = currentKey;
  select.disabled = options.length <= 1;
  return options;
}

export function openWalkStudio({ room, roomName, getView, switchLayout: applyRoomLayout, currentLayout, standardPhoto, close, mobile }) {
  const byId = (id) => document.getElementById(id);
  const dialog = byId('walk-photo');
  const label = byId('photo-title');
  const select = byId('photo-layout');
  const quality = byId('photo-quality');
  const position = byId('photo-position');
  const status = byId('photo-status');
  const progressBar = byId('photo-progress');
  const preview = byId('photo-preview');
  const save = byId('save-photo');
  // A new studio context is allocated only while the phone is open.
  const canvas = byId('photo-render').cloneNode();
  byId('photo-render').replaceWith(canvas);
  let rayStudio;
  let rayAvailable = true;
  let job;
  let photoUrl;
  let options = [];
  let queue = Promise.resolve();

  function progress(text, amount) {
    status.textContent = text;
    progressBar.hidden = false;
    progressBar.max = 1;
    if (amount === undefined) progressBar.removeAttribute('value');
    else progressBar.value = amount;
  }

  function resetPreview() {
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = undefined;
    preview.removeAttribute('src');
    save.removeAttribute('href');
    canvas.hidden = preview.hidden = save.hidden = true;
  }

  function setOptions(catalog) {
    options = populateLayoutSelect(select, catalog, room, currentLayout(), room === 'bedroom');
  }

  function capture(option) {
    job?.abort();
    const next = new AbortController();
    job = next;
    const { signal } = next;
    resetPreview();
    position.hidden = true;
    progress(option ? 'Loading the selected layout…' : 'Preparing the photo…');
    queue = queue.then(async () => {
      if (signal.aborted) return;
      let moved = false;
      if (option && option.key !== currentLayout()) {
        moved = await applyRoomLayout(option, { silent: true });
        if (signal.aborted) return;
        setOptions(options);
      }
      const view = getView();
      if (moved) {
        position.textContent = 'Moved to a clear spot for this layout.';
        position.hidden = false;
      }
      const mode = quality.value;
      let photo;
      if (mode !== 'instant' && rayAvailable) {
        try {
          if (!rayStudio) {
            const { createRayStudio } = await import('./walk-raytrace.js');
            signal.throwIfAborted();
            rayStudio = createRayStudio(canvas, mobile);
          }
          const sceneKey = `${room}:${currentLayout()}:${view.version}`;
          photo = await rayStudio.render(view, sceneKey, mode === 'detail', signal, (text, amount) => {
            if (!signal.aborted) progress(text, amount);
          }, () => { if (!signal.aborted) canvas.hidden = false; });
        } catch (error) {
          if (signal.aborted) return;
          rayAvailable = false;
          rayStudio?.dispose();
          console.info('Path tracing unavailable:', error.message);
        }
      }
      signal.throwIfAborted();
      if (!photo) {
        progress(mode === 'instant' ? 'Capturing instant still…' : 'Rendering with enhanced lighting…');
        photo = await standardPhoto(view.camera);
      }
      if (signal.aborted) return;
      photoUrl = URL.createObjectURL(photo);
      preview.src = save.href = photoUrl;
      save.download = `apartment-study-${room}-${currentLayout() || 'baseline'}.jpg`;
      canvas.hidden = progressBar.hidden = true;
      preview.hidden = save.hidden = false;
      status.textContent = mode === 'instant'
        ? 'Photo ready.'
        : (rayAvailable ? 'Ray-traced photo ready.' : 'Photo ready with enhanced lighting.');
    }).catch((error) => {
      if (signal.aborted) return;
      select.value = currentLayout();
      canvas.hidden = progressBar.hidden = true;
      status.textContent = error.message || 'Could not render this photo.';
    });
  }

  function switchLayout() {
    const selected = options.find(({ key }) => key === select.value);
    if (selected) capture(selected);
  }

  label.textContent = 'Photo mode · ' + roomName;
  select.disabled = true;
  select.replaceChildren(new Option('Loading room layouts…', ''));
  select.addEventListener('change', switchLayout);
  quality.value = qualityPreference;
  const changeQuality = () => {
    qualityPreference = quality.value;
    capture(options.find(({ key }) => key === select.value));
  };
  quality.addEventListener('change', changeQuality);
  dialog.addEventListener('close', () => {
    job?.abort();
    resetPreview();
    select.removeEventListener('change', switchLayout);
    quality.removeEventListener('change', changeQuality);
    queue.finally(() => rayStudio?.dispose());
    close();
  }, { once: true });
  dialog.showModal();
  walkLayouts().then((catalog) => {
    if (dialog.open && !job?.signal.aborted) setOptions(catalog);
  }).catch(() => {
    if (dialog.open) select.replaceChildren(new Option('Room layouts unavailable', ''));
  });
  capture();
}
