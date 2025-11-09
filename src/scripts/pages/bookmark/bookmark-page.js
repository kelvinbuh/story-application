// Di file bookmark-page.js atau saved-stories-page.js
import Database from '../../data/database';
import { generateStoryItemTemplate } from '../../templates';

export default class BookmarkPage {
  async render() {
    return `
      <section>
        <div class="bookmark__header">
          <div class="container">
            <h1>Story Tersimpan</h1>
            <p>Daftar story yang Anda simpan secara lokal</p>
          </div>
        </div>
      </section>
      
      <section class="container">
        <div id="saved-stories-container" class="stories-list"></div>
      </section>
    `;
  }

  async afterRender() {
    await this.loadSavedStories();
  }

  // 📖 FUNGSI WAJIB UNTUK READ dari IndexedDB
  async loadSavedStories() {
    const container = document.getElementById('saved-stories-container');
    
    try {
      container.innerHTML = '<div class="loader"></div>'; // Loading state
      
      const savedStories = await Database.getAllReports();
      
      if (savedStories.length === 0) {
        container.innerHTML = `
          <div class="stories-list__empty">
            <h2>Belum ada story tersimpan</h2>
            <p>Simpan story dari halaman buat story baru</p>
          </div>
        `;
        return;
      }

      // Render semua saved stories
      container.innerHTML = savedStories
        .map(story => this.#generateSavedStoryItemTemplate(story))
        .join('');
      
      // Setup tombol delete untuk setiap story
      this.#setupDeleteButtons();
      
    } catch (error) {
      console.error('Error loading saved stories:', error);
      container.innerHTML = `
        <div class="stories-list__error">
          <h2>Gagal memuat story tersimpan</h2>
          <p>${error.message}</p>
        </div>
      `;
    }
  }

  // Template untuk saved story dengan tombol delete
  #generateSavedStoryItemTemplate(story) {
    return `
      <article class="story-item saved-story-item" data-storyid="${story.id}">
        <span class="story-item__badge">📝 Draft</span>
        <img class="story-item__image" src="${story.photoUrl}" alt="${story.name}">
        <div class="story-item__body">
          <h2 class="story-item__title">${story.name}</h2>
          <p class="story-item__description">${story.description || 'Tidak ada deskripsi'}</p>
          <div class="story-item__actions">
            <button class="btn btn-outline btn-delete-saved" data-deleteid="${story.id}">
              🗑️ Hapus dari Penyimpanan
            </button>
          </div>
        </div>
      </article>
    `;
  }

  // 🗑️ FUNGSI WAJIB UNTUK DELETE dari IndexedDB
  #setupDeleteButtons() {
    const deleteButtons = document.querySelectorAll('.btn-delete-saved');
    
    deleteButtons.forEach(button => {
      button.addEventListener('click', async (e) => {
        const storyId = e.currentTarget.dataset.deleteid;
        
        if (confirm('Yakin ingin menghapus story ini dari penyimpanan lokal?')) {
          try {
            await Database.deleteReport(storyId);
            alert('✅ Story berhasil dihapus!');
            await this.loadSavedStories(); // Reload list
          } catch (error) {
            console.error('Error deleting story:', error);
            alert('❌ Gagal menghapus story: ' + error.message);
          }
        }
      });
    });
  }
}