const SIGN_IN_HREF = 'https://openrouter.ai/sign-in';
// invariant: The label must match navbar.primary.label in docs.json.
const SIGN_IN_LABEL = 'Sign In';
const HOME_HREF = 'https://openrouter.ai/workspaces';
const HOME_LABEL = 'Home';

function isSignedIn() {
  return document.cookie.split('; ').some((cookie) => {
    const [name, value] = cookie.split('=');
    return name?.startsWith('__client_uat') && value !== undefined && value !== '' && value !== '0';
  });
}

function signInHref() {
  const url = new URL(SIGN_IN_HREF);
  url.searchParams.set('redirect_url', window.location.href);
  return url.href;
}

function setLabel(link, text) {
  const label = [...link.querySelectorAll('*')].findLast(
    (el) => !(el instanceof SVGElement) && el.childElementCount === 0,
  );
  (label ?? link).textContent = text;
}

function applyCta() {
  const cta = document.querySelector('#topbar-cta-button');
  if (!cta) {
    return;
  }
  const link = cta.matches('a') ? cta : cta.querySelector('a');
  if (!link) {
    return;
  }
  const signedIn = isSignedIn();
  const href = signedIn ? HOME_HREF : signInHref();
  if (link.getAttribute('href') === href) {
    return;
  }
  link.setAttribute('href', href);
  setLabel(link, signedIn ? HOME_LABEL : SIGN_IN_LABEL);
}

function initAuthCta() {
  applyCta();
  new MutationObserver(applyCta).observe(document.body, {
    childList: true,
    subtree: true,
  });
  window.addEventListener('focus', applyCta);
  document.addEventListener('visibilitychange', applyCta);
}

initAuthCta();
