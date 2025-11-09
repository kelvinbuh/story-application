import { showFormattedDate } from './utils';

/* ======================
   LOADER
====================== */
export function generateLoaderTemplate() {
  return `<div class="loader"></div>`;
}

export function generateLoaderAbsoluteTemplate() {
  return `<div class="loader loader-absolute"></div>`;
}

/* ======================
   NAVIGATION
====================== */
export function generateMainNavigationListTemplate() {
  return `
    <li><a id="story-list-button" class="story-list-button" href="#/">Daftar Story</a></li>
    <li><a id="bookmark-button" class="bookmark-button" href="#/bookmark">Story Tersimpan</a></li>
  `;
}

export function generateUnauthenticatedNavigationListTemplate() {
  return `
    <li id="push-notification-tools" class="push-notification-tools"></li>
    <li><a id="login-button" href="#/login">Login</a></li>
    <li><a id="register-button" href="#/register">Register</a></li>
  `;
}

export function generateAuthenticatedNavigationListTemplate() {
  return `
    <li id="push-notification-tools" class="push-notification-tools"></li>
    <li><a id="new-story-button" class="btn new-story-button" href="#/new">Buat Story <i class="fas fa-plus"></i></a></li>
    <li><a id="logout-button" class="logout-button" href="#/logout"><i class="fas fa-sign-out-alt"></i> Logout</a></li>
  `;
}

/* ======================
   EMPTY & ERROR STATES
====================== */
export function generateStoriesListEmptyTemplate() {
  return `
    <div id="stories-list-empty" class="stories-list__empty">
      <h2>Tidak ada story yang tersedia</h2>
      <p>Saat ini belum ada story yang dapat ditampilkan.</p>
    </div>
  `;
}

export function generateStoriesListErrorTemplate(message) {
  return `
    <div id="stories-list-error" class="stories-list__error">
      <h2>Terjadi kesalahan saat memuat daftar story</h2>
      <p>${message || 'Periksa koneksi internet Anda atau coba lagi nanti.'}</p>
    </div>
  `;
}

export function generateStoryDetailErrorTemplate(message) {
  return `
    <div id="story-detail-error" class="story-detail__error">
      <h2>Terjadi kesalahan saat memuat detail story</h2>
      <p>${message || 'Gunakan jaringan lain atau laporkan error ini.'}</p>
    </div>
  `;
}

/* ======================
   STORY ITEM CARD
====================== */
export function generateStoryItemTemplate({
  id,
  name,
  description,
  photoUrl,
  createdAt,
  lat,
  lon,
  isDraft = false, // Tambahkan parameter isDraft
}) {
  return `
    <article tabindex="0" class="story-item" data-storyid="${id}">
      ${isDraft ? '<span class="story-item__badge">📝 Draft</span>' : ''}
      <img class="story-item__image" src="${photoUrl}" alt="Story dari ${name}">
      <div class="story-item__body">
        <h2 class="story-item__title">${name}</h2>
        <div class="story-item__info">
          <span class="story-item__date">
            <i class="fas fa-calendar-alt"></i> ${showFormattedDate(createdAt, 'id-ID')}
          </span>
          ${lat && lon ? `
            <span class="story-item__location">
              <i class="fas fa-map-marker-alt"></i> ${lat.toFixed(4)}, ${lon.toFixed(4)}
            </span>
          ` : ''}
        </div>
        <p class="story-item__description">${description}</p>
      </div>
    </article>
  `;
}

/* ======================
   STORY DETAIL
====================== */
export function generateStoryDetailTemplate({
  id,
  name,
  description,
  photoUrl,
  createdAt,
  lat,
  lon,
}) {
  return `
    <article id="story-detail" class="story-detail" data-storyid="${id}">
      <img class="story-detail__image" src="${photoUrl}" alt="Story dari ${name}">
      <div class="story-detail__content">
        <h1 class="story-detail__title">${name}</h1>
        <div class="story-detail__info">
          <span class="story-detail__date">
            <i class="fas fa-calendar-alt"></i> ${showFormattedDate(createdAt, 'id-ID')}
          </span>
          ${lat && lon ? `
            <span class="story-detail__location">
              <i class="fas fa-map-marker-alt"></i> ${lat.toFixed(4)}, ${lon.toFixed(4)}
            </span>
          ` : ''}
        </div>
        <p class="story-detail__description">${description}</p>
        <div class="story-detail__actions">
          ${generateSaveStoryButtonTemplate()}
          ${generateRemoveStoryButtonTemplate()}
        </div>
      </div>
    </article>
  `;
}

/* ======================
   ACTION BUTTONS
====================== */
export function generateSubscribeButtonTemplate() {
  return `
    <button id="subscribe-button" class="btn subscribe-button">
      Subscribe <i class="fas fa-bell"></i>
    </button>
  `;
}

export function generateUnsubscribeButtonTemplate() {
  return `
    <button id="unsubscribe-button" class="btn unsubscribe-button">
      Unsubscribe <i class="fas fa-bell-slash"></i>
    </button>
  `;
}

export function generateSaveStoryButtonTemplate() {
  return `
    <button id="story-detail-save" class="btn btn-transparent">
      Simpan Story <i class="far fa-bookmark"></i>
    </button>
  `;
}

export function generateRemoveStoryButtonTemplate() {
  return `
    <button id="story-detail-remove" class="btn btn-transparent">
      Hapus Story <i class="fas fa-bookmark"></i>
    </button>
  `;
}