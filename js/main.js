function readStored(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function store(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is optional.
  }
}
const saved = new Set(readStored('travel-saved', []));
const themeButton = document.querySelector('#theme-toggle');

function applyTheme(theme) {
  document.documentElement.dataset.bsTheme = theme;
  themeButton.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
  themeButton.setAttribute('aria-pressed', String(theme === 'dark'));
  store('travel-theme', theme);
}
applyTheme(readStored('travel-theme', 'light'));
themeButton.addEventListener('click', () => {
  applyTheme(document.documentElement.dataset.bsTheme === 'dark' ? 'light' : 'dark');
});

function updateSaved() {
  document.querySelector('#saved-count').textContent = saved.size;
  document.querySelectorAll('[data-save]').forEach(button => {
    const active = saved.has(button.dataset.save);
    button.textContent = active ? 'Saved ✓' : 'Save';
    button.setAttribute('aria-pressed', String(active));
    button.classList.toggle('btn-solid', active);
    button.classList.toggle('btn-outline', !active);
  });
  store('travel-saved', [...saved]);
}

function renderCards() {
  const list = document.querySelector('#destination-list');
  if (!list) return;
  destinations.forEach(item => {
    const column = document.createElement('div');
    column.className = 'col-12 md:col-6 lg:col-3';
    column.innerHTML = `
      <article class="card destination-card">
        <img class="card-image" src="${item.image}" alt="${item.alt}">
        <div class="card-body">
          <span class="category">${item.category} · ${item.country}</span>
          <h3>${item.title}</h3>
          <p>${item.description}</p>
          <div class="card-actions">
            <a class="btn-solid theme-primary" href="detail.html?id=${item.id}" aria-label="Details about ${item.title}">Details</a>
            <button type="button" class="btn-outline theme-primary" data-save="${item.id}" aria-label="Save or remove ${item.title}" aria-pressed="false">Save</button>
          </div>
        </div>
      </article>
    `;
    list.append(column);
    column.querySelector('[data-save]').addEventListener('click', () => {
      if (saved.has(item.id)) {
        saved.delete(item.id);
      } else {
        saved.add(item.id);
      }
      updateSaved();
    });
  });
}

function renderDetail() {
  if (!document.querySelector('#detail-title')) return;
  const id = new URLSearchParams(location.search).get('id');
  const item = destinations.find(city => city.id === id) || destinations[0];
  document.title = `${item.title} | Explore the World`;
  document.querySelector('#detail-title').textContent = item.title;
  document.querySelector('#detail-lead').textContent = `${item.country} · ${item.category}`;
  const image = document.querySelector('#detail-image');
  image.src = item.image;
  image.alt = item.alt;
  document.querySelector('#overview').textContent = item.description;
  document.querySelector('#extra').textContent = `A great starting point is ${item.attraction}. Leave time to explore nearby streets, sample local dishes and enjoy the scenery at your own pace.`;
  document.querySelector('#detail-country').textContent = item.country;
  document.querySelector('#detail-category').textContent = item.category;
  document.querySelector('#detail-attraction').textContent = item.attraction;
  document.querySelector('#faq-attraction').textContent = `Consider visiting ${item.attraction}, one of the city's notable attractions.`;
  const button = document.querySelector('#read-more');
  const extra = document.querySelector('#extra');
  button.addEventListener('click', () => {
    extra.hidden = !extra.hidden;
    button.textContent = extra.hidden ? 'Read more' : 'Show less';
    button.setAttribute('aria-expanded', String(!extra.hidden));
  });
}

function setupContact() {
  const message = document.querySelector('#message');
  if (!message) return;
  message.addEventListener('input', () => {
    document.querySelector('#character-count').textContent = `${message.value.length} / 500 characters`;
  });
  document.querySelector('#contact-form').addEventListener('submit', event => {
    event.preventDefault();
    document.querySelector('#form-status').textContent = 'Thank you! This demo does not send or store your message.';
  });
}

function setupDrawer() {
  const drawer = document.querySelector('#menu-dialog');
  const open = document.querySelector('#menu-open');
  open.addEventListener('click', () => {
    drawer.showModal();
    open.setAttribute('aria-expanded', 'true');
  });
  document.querySelector('#menu-close').addEventListener('click', () => drawer.close());
  drawer.addEventListener('close', () => {
    open.setAttribute('aria-expanded', 'false');
    open.focus();
  });
}
renderCards();
updateSaved();
renderDetail();
setupContact();
setupDrawer();
