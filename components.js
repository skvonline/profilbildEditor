const clubWebsite = new URL('https://www.skvonline.de/');

// Use the club site as the root for the shared navigation on any preview origin.
const clubRootPrefix = getRootPrefix;
getRootPrefix = (page) => page === 'profilbild' ? clubWebsite.href : clubRootPrefix(page);

async function mountComponent(name) {
  const source = new URL(`components/${name}.html`, clubWebsite);
  const response = await fetch(source, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`${name}.html konnte nicht geladen werden (HTTP ${response.status}).`);
  }

  const template = document.createElement('template');
  template.innerHTML = await response.text();

  for (const image of template.content.querySelectorAll('img[src]')) {
    image.src = new URL(image.getAttribute('src'), source).href;
  }

  document.getElementById(`${name}-component`).replaceChildren(template.content);
}

mountComponent('header').then(() => {
  const navigation = setupHeaderNavigation('profilbild');
  if (location.origin === clubWebsite.origin) {
    return Promise.all([navigation, setupHeaderNoticeBar('profilbild')]);
  }
  return navigation;
}).catch(console.error);

mountComponent('footer').catch(console.error);
