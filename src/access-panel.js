import { inch, makeDryingRack, measureChairTuck } from './bedroom-setup.js';
import { auditFurnitureAccess, buildAccessPreview, openingSummary } from './furniture-access.js';

export function furnitureAccessPanel(container, onChange) {
  container.innerHTML = `
    <summary>Furniture access</summary>
    <div class="access-panel-inner">
      <div data-bedroom-checks>
        <label><input type="checkbox" data-chair> Half-tuck desk chair</label>
        <label><input type="checkbox" data-rack> Drying rack out</label>
        <p data-setup role="status"></p>
      </div>
      <label data-opening>Opening preview
        <select data-furniture-opening aria-label="Opening to check"></select>
      </label>
      <ul data-results aria-label="Furniture opening results"></ul>
      <p class="fit-note">Modeled travel. Leave extra room to stand and check the real hardware.</p>
    </div>`;
  const bedroomChecks = container.querySelector('[data-bedroom-checks]');
  const chairControl = container.querySelector('[data-chair]');
  const rackControl = container.querySelector('[data-rack]');
  const setup = container.querySelector('[data-setup]');
  const select = container.querySelector('select');
  const opening = container.querySelector('[data-opening]');
  const results = container.querySelector('[data-results]');
  const rack = makeDryingRack();
  let context;
  let preview;
  let base;
  let checks = [];

  function clearPreview() {
    if (!preview) return;
    preview.removeFromParent();
    preview.traverse((object) => {
      object.geometry?.dispose();
      object.material?.dispose();
    });
    preview = undefined;
  }

  function restore() {
    clearPreview();
    if (base) base.chair.position.copy(base.position);
    base = undefined;
    rack.removeFromParent();
  }

  function showPreview(geometryChanged = false) {
    clearPreview();
    const selected = checks[Number(select.value)];
    if (context && container.open && select.value && selected) {
      preview = buildAccessPreview(selected);
      context.scene.add(preview);
    }
    onChange(geometryChanged === true);
  }

  function refresh() {
    restore();
    if (!context) return;
    const { room, root, fixed, getEntries, rackContacts } = context;
    const before = select.value;
    const messages = [];
    if (room === 'bedroom') {
      if (rackControl.checked) root.add(rack);
      const move = measureChairTuck(root, getEntries());
      chairControl.disabled = !move;
      if (move) {
        base = { chair: move.chair, position: move.chair.position.clone() };
        if (chairControl.checked) {
          move.chair.position.copy(move.position);
          const overlap = Math.round(move.overlap / inch);
          messages.push(move.blocker ? `Chair tucks ~${overlap} in. Limited by ${move.blocker}.` : `Chair tucks ~${overlap} in under the desk.`);
        }
      }
      if (rackControl.checked) {
        const contacts = rackContacts();
        messages.push(contacts.length ? `Drying rack overlaps ${contacts.join(', ')}.` : 'Drying rack shown at its estimated footprint.');
      }
    }
    setup.textContent = messages.join(' ');
    checks = auditFurnitureAccess([root, ...fixed], getEntries());
    opening.hidden = !checks.length;
    select.replaceChildren(new Option('Choose drawers or doors', ''),
      ...checks.map(({ label }, i) => new Option(label, String(i))));
    if (before && select.options[Number(before) + 1]) select.value = before;
    results.replaceChildren(...checks.map((check) => {
      const row = document.createElement('li');
      const name = document.createElement('strong');
      const result = document.createElement('span');
      name.textContent = check.label;
      result.textContent = openingSummary(check);
      row.dataset.blocked = String(Boolean(check.obstacle));
      row.append(name, result);
      return row;
    }));
    if (!checks.length) {
      const note = document.createElement('li');
      note.textContent = 'This layout has no modeled drawers or cabinet doors to test.';
      results.append(note);
    }
    showPreview(true);
  }

  function update(next) {
    restore();
    context = next;
    container.hidden = !context;
    if (context) {
      bedroomChecks.hidden = context.room !== 'bedroom';
      select.value = '';
      refresh();
    }
  }

  chairControl.addEventListener('change', refresh);
  rackControl.addEventListener('change', refresh);
  select.addEventListener('change', showPreview);
  container.addEventListener('toggle', showPreview);
  return { update, refresh };
}
