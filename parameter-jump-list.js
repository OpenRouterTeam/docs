const JUMP_LIST_ID = 'parameter-jump-list';

function readParameterGroups() {
  return [...document.querySelectorAll('#content-area .api-section')]
    .map((section) => ({
      title: section.querySelector('.api-section-heading-title')?.textContent.trim() ?? '',
      parameters: [...section.querySelectorAll('.param-head[id]')]
        .filter((head) => !head.closest('details') && !/^(authorization|response)-/.test(head.id))
        .map((head) => ({
          id: head.id,
          name: head.querySelector('[data-component-part="field-name"]')?.textContent.trim() ?? '',
        }))
        .filter(({ name }) => name !== ''),
    }))
    .filter(({ parameters }) => parameters.length > 0);
}

/* invariant: Mintlify collapses the previously linked parameter after the browser scrolls, which moves the new target. */
function realignAfterCollapse(id) {
  requestAnimationFrame(() => {
    requestAnimationFrame(() =>
      document.querySelector(`[id="${CSS.escape(id)}"]`)?.scrollIntoView(),
    );
  });
}

function createParameterLink({ id, name }) {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.href = `#${encodeURIComponent(id)}`;
  link.textContent = name;
  link.addEventListener('click', (event) => {
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey) {
      realignAfterCollapse(id);
    }
  });
  item.append(link);
  return item;
}

function createJumpList(groups, signature) {
  const list = document.createElement('details');
  list.id = JUMP_LIST_ID;
  list.dataset.signature = signature;
  const summary = document.createElement('summary');
  const count = groups.reduce((total, { parameters }) => total + parameters.length, 0);
  summary.textContent = `Jump to a parameter (${count})`;
  list.append(summary);
  for (const { title, parameters } of groups) {
    const label = document.createElement('p');
    label.textContent = title;
    const links = document.createElement('ul');
    links.setAttribute('aria-label', title);
    links.append(...parameters.map(createParameterLink));
    list.append(label, links);
  }
  return list;
}

function syncJumpList() {
  const current = document.querySelector(`#${JUMP_LIST_ID}`);
  const endpointBar = document.querySelector('#content-area [id^="api-playground"] > :first-child');
  const groups = endpointBar ? readParameterGroups() : [];
  if (groups.length === 0) {
    current?.remove();
    return;
  }
  const signature = JSON.stringify([window.location.pathname, groups]);
  if (current?.dataset.signature === signature && current.parentElement === endpointBar) {
    return;
  }
  current?.remove();
  endpointBar.append(createJumpList(groups, signature));
}

function initParameterJumpList() {
  let isSyncQueued = false;
  function queueSync() {
    if (isSyncQueued) {
      return;
    }
    isSyncQueued = true;
    requestAnimationFrame(() => {
      isSyncQueued = false;
      syncJumpList();
    });
  }
  queueSync();
  new MutationObserver(queueSync).observe(document.body, { childList: true, subtree: true });
}

initParameterJumpList();
